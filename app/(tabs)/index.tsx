import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Dimensions,
  Platform,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";

import { auth } from "../../services/firebase";
import { registerForPushNotifications } from "../../services/notifications";
import { getForecast, getWeatherData } from "../../services/weather";

const { width: screenWidth } = Dimensions.get("window");
const scale = (size: number, width: number) => (width / 375) * size;

const moderateScale = (size: number, factor = 0.5, width: number) =>
  size + (scale(size, width) - size) * factor;

export default function HomeScreen() {
  const router = useRouter();
  const { width, height } = useWindowDimensions();
  const [isMounted, setIsMounted] = useState(false);

  const [loading, setLoading] = useState(true);
  const [temperature, setTemperature] = useState("");
  const [humidity, setHumidity] = useState("");
  const [rainfall, setRainfall] = useState("");
  const [forecast, setForecast] = useState<any[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;
  const buttonScaleAnim = useRef(new Animated.Value(1)).current;
  const weatherCardAnim = useRef(new Animated.Value(0)).current;
  const refreshRotateAnim = useRef(new Animated.Value(0)).current;
  const floatingAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;

  // Update current time every minute
  useEffect(() => {
    const timer = setInterval(() => {
      if (isMounted) {
        setCurrentTime(new Date());
      }
    }, 60000);
    return () => clearInterval(timer);
  }, [isMounted]);

  useEffect(() => {
    setIsMounted(true);

    // Start entrance animations
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1200,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 6,
        tension: 50,
        useNativeDriver: true,
      }),
      Animated.timing(weatherCardAnim, {
        toValue: 1,
        duration: 1500,
        delay: 200,
        useNativeDriver: true,
      }),
      // Floating animation for weather icon
      Animated.loop(
        Animated.sequence([
          Animated.timing(floatingAnim, {
            toValue: 1,
            duration: 2500,
            useNativeDriver: true,
          }),
          Animated.timing(floatingAnim, {
            toValue: 0,
            duration: 2500,
            useNativeDriver: true,
          }),
        ]),
      ),
      // Pulse animation for temperature
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.08,
            duration: 1500,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1500,
            useNativeDriver: true,
          }),
        ]),
      ),
      // Glow animation
      Animated.loop(
        Animated.sequence([
          Animated.timing(glowAnim, {
            toValue: 1,
            duration: 2000,
            useNativeDriver: false,
          }),
          Animated.timing(glowAnim, {
            toValue: 0,
            duration: 2000,
            useNativeDriver: false,
          }),
        ]),
      ),
      // Rotation animation for decorative elements
      Animated.loop(
        Animated.timing(rotateAnim, {
          toValue: 1,
          duration: 20000,
          useNativeDriver: true,
        }),
      ),
    ]).start();

    return () => {
      setIsMounted(false);
    };
  }, []);

  const loadWeather = async () => {
    setRefreshing(true);
    Animated.loop(
      Animated.timing(refreshRotateAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
    ).start();

    try {
      const weather = await getWeatherData();
      if (isMounted) {
        setTemperature(String(weather.temperature));
        setHumidity(String(weather.humidity));
        setRainfall(String(weather.rainfall));
      }

      Animated.sequence([
        Animated.timing(weatherCardAnim, {
          toValue: 0.95,
          duration: 100,
          useNativeDriver: true,
        }),
        Animated.spring(weatherCardAnim, {
          toValue: 1,
          friction: 3,
          tension: 40,
          useNativeDriver: true,
        }),
      ]).start();
    } catch (err) {
      console.log("Weather error:", err);
    } finally {
      setTimeout(() => {
        if (isMounted) {
          setRefreshing(false);
        }
        refreshRotateAnim.stopAnimation();
        refreshRotateAnim.setValue(0);
      }, 1000);
    }
  };

  const loadForecast = async () => {
    try {
      const data = await getForecast();
      if (isMounted) {
        setForecast(data);
      }
    } catch (err) {
      console.log("Forecast error:", err);
    }
  };

  useEffect(() => {
    registerForPushNotifications();
  }, []);

  useEffect(() => {
    const init = async () => {
      try {
        const user = auth.currentUser;

        if (!user) {
          // Wait a bit to ensure router is ready
          setTimeout(() => {
            if (isMounted && router) {
              router.replace("/login");
            }
          }, 100);
          return;
        }

        await loadWeather();
        await loadForecast();
        if (isMounted) {
          setLoading(false);
        }
      } catch (error) {
        console.log("Init error:", error);
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    init();
  }, [isMounted]);

  const styles = getStyles(width, height);

  if (loading) {
    return (
      <LinearGradient colors={["#f4faf4", "#e8f5e9"]} style={styles.loader}>
        <StatusBar barStyle="dark-content" backgroundColor="#f4faf4" />
        <ActivityIndicator size="large" color="#4CAF50" />
        <Text style={styles.loaderText}>Loading farm dashboard...</Text>
      </LinearGradient>
    );
  }

  const getWeatherIcon = () => {
    const temp = parseFloat(temperature);
    const rain = parseFloat(rainfall);

    if (rain > 0) return "weather-pouring";
    if (temp > 28) return "weather-sunny";
    if (temp < 12) return "weather-snowy";
    return "weather-partly-cloudy";
  };

  const getGreeting = () => {
    const hour = currentTime.getHours();
    if (hour < 12) return "Good Morning";
    if (hour < 17) return "Good Afternoon";
    return "Good Evening";
  };

  const spin = refreshRotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });

  const floatingTranslate = floatingAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -15],
  });

  const rotateInterpolate = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });

  const glowOpacity = glowAnim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0.3, 0.6, 0.3],
  });

  const handleButtonPress = () => {
    Animated.sequence([
      Animated.timing(buttonScaleAnim, {
        toValue: 0.92,
        duration: 80,
        useNativeDriver: true,
      }),
      Animated.spring(buttonScaleAnim, {
        toValue: 1,
        friction: 3,
        tension: 40,
        useNativeDriver: true,
      }),
    ]).start();

    setTimeout(() => {
      if (isMounted && router) {
        router.push("/analysis");
      }
    }, 150);
  };

  const handleProfilePress = () => {
    if (isMounted && router) {
      router.push("/profile");
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#f4faf4" />

      {/* Animated Background */}
      <Animated.View
        style={[styles.animatedBackground, { opacity: glowOpacity }]}
      >
        <LinearGradient
          colors={["#4CAF50", "#81C784", "#C8E6C9"]}
          style={styles.glowBackground}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        />
      </Animated.View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        bounces={true}
      >
        {/* Decorative Rotating Elements */}
        <Animated.View
          style={[
            styles.decorativeCircle1,
            { transform: [{ rotate: rotateInterpolate }] },
          ]}
        />
        <Animated.View
          style={[
            styles.decorativeCircle2,
            { transform: [{ rotate: rotateInterpolate }] },
          ]}
        />

        {/* HEADER */}
        <Animated.View
          style={[
            styles.header,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          <View style={styles.headerTextContainer}>
            <Text style={styles.greeting}>{getGreeting()}! 👋</Text>
            <Text style={styles.title}>Hello Farmer</Text>
            <Text style={styles.subtitle}>Weather & Farm Insights</Text>
          </View>

          <TouchableOpacity
            onPress={handleProfilePress}
            style={styles.profileIcon}
            activeOpacity={0.7}
          >
            <LinearGradient
              colors={["#FF9800", "#F57C00", "#E65100"]}
              style={styles.profileGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <MaterialCommunityIcons
                name="account-circle"
                size={44}
                color="#fff"
              />
            </LinearGradient>
          </TouchableOpacity>
        </Animated.View>

        {/* WEATHER CARD */}
        <Animated.View
          style={[
            styles.weatherCardWrapper,
            {
              opacity: weatherCardAnim,
              transform: [{ scale: weatherCardAnim }],
            },
          ]}
        >
          <LinearGradient
            colors={["#FF6B35", "#F7931E", "#FBB117"]}
            style={styles.weatherCard}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <Animated.View
              style={{
                transform: [{ translateY: floatingTranslate }],
              }}
            >
              <View style={styles.weatherIconContainer}>
                <MaterialCommunityIcons
                  name={getWeatherIcon()}
                  size={90}
                  color="#fff"
                />
              </View>
            </Animated.View>

            <Animated.Text
              style={[
                styles.temperature,
                {
                  transform: [{ scale: pulseAnim }],
                },
              ]}
            >
              {temperature}°
            </Animated.Text>
            <Text style={styles.temperatureUnit}>Celsius</Text>
            <Text style={styles.feelsLike}>
              🌡️ Real feel {Math.round(parseFloat(temperature) - 2)}°C
            </Text>

            <TouchableOpacity
              style={styles.refreshBtn}
              onPress={loadWeather}
              activeOpacity={0.7}
              disabled={refreshing}
            >
              <LinearGradient
                colors={["rgba(255,255,255,0.3)", "rgba(255,255,255,0.1)"]}
                style={styles.refreshGradient}
              >
                <Animated.View style={{ transform: [{ rotate: spin }] }}>
                  <MaterialCommunityIcons
                    name="refresh"
                    size={18}
                    color="#fff"
                  />
                </Animated.View>
                <Text style={styles.refreshText}>
                  {refreshing ? "Updating..." : "Refresh Weather"}
                </Text>
              </LinearGradient>
            </TouchableOpacity>
          </LinearGradient>
        </Animated.View>

        {/* WEATHER DETAILS */}
        <View style={styles.detailsRow}>
          {[
            {
              icon: "water-percent",
              value: humidity,
              label: "Humidity",
              unit: "%",
              gradient: ["#00BCD4", "#0097A7"],
              description: "Air Moisture",
            },
            {
              icon: "weather-rainy",
              value: rainfall,
              label: "Rainfall",
              unit: " mm",
              gradient: ["#3F51B5", "#303F9F"],
              description: "Precipitation",
            },
          ].map((item, index) => (
            <Animated.View
              key={index}
              style={[
                styles.detailCard,
                {
                  opacity: fadeAnim,
                  transform: [{ scale: scaleAnim }],
                },
              ]}
            >
              <LinearGradient
                colors={item.gradient as [string, string]}
                style={styles.detailIconBg}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <MaterialCommunityIcons
                  name={item.icon as any}
                  size={30}
                  color="#fff"
                />
              </LinearGradient>
              <Text style={styles.detailValue}>
                {item.value}
                {item.unit === "%"
                  ? "%"
                  : item.unit === " mm"
                    ? " mm"
                    : " km/h"}
              </Text>
              <Text style={styles.detailLabel}>{item.label}</Text>
              <Text style={styles.detailDescription}>{item.description}</Text>
            </Animated.View>
          ))}
        </View>

        {/* FORECAST SECTION */}
        <View style={styles.forecastSection}>
          <Animated.View
            style={[
              styles.sectionHeader,
              {
                opacity: fadeAnim,
                transform: [{ translateX: slideAnim }],
              },
            ]}
          >
            <LinearGradient
              colors={["#4CAF50", "#2E7D32"]}
              style={styles.sectionIconBg}
            >
              <MaterialCommunityIcons
                name="calendar-week"
                size={22}
                color="#fff"
              />
            </LinearGradient>
            <Text style={styles.sectionTitle}>Weather Forecast</Text>
            <Text style={styles.sectionSubtitle}>Next 5 days</Text>
          </Animated.View>

          <Animated.View
            style={[
              styles.forecastCard,
              {
                opacity: fadeAnim,
                transform: [{ scale: scaleAnim }],
              },
            ]}
          >
            {forecast.length === 0 ? (
              <View style={styles.noDataContainer}>
                <MaterialCommunityIcons
                  name="weather-cloudy-alert"
                  size={60}
                  color="#ccc"
                />
                <Text style={styles.noData}>No forecast data available</Text>
              </View>
            ) : (
              forecast.slice(0, 5).map((item, index) => {
                const temp = Math.round(item.main.temp);
                const day = new Date(item.dt_txt).toLocaleDateString("en-US", {
                  weekday: "short",
                });
                const fullDate = new Date(item.dt_txt).toLocaleDateString(
                  "en-US",
                  {
                    month: "short",
                    day: "numeric",
                  },
                );
                const isToday = index === 0;

                const getForecastIcon = () => {
                  const weatherMain = item.weather[0].main;
                  if (weatherMain === "Rain") return "weather-pouring";
                  if (weatherMain === "Clouds") return "weather-partly-cloudy";
                  if (weatherMain === "Clear") return "weather-sunny";
                  return "weather-cloudy";
                };

                return (
                  <Animated.View
                    key={index}
                    style={[
                      styles.forecastItem,
                      index === forecast.slice(0, 5).length - 1 &&
                        styles.lastForecastItem,
                      isToday && styles.todayForecastItem,
                    ]}
                  >
                    <View style={styles.forecastDayContainer}>
                      <Text style={[styles.day, isToday && styles.todayText]}>
                        {day}
                      </Text>
                      <Text style={styles.forecastDate}>{fullDate}</Text>
                      {isToday && (
                        <View style={styles.todayBadge}>
                          <Text style={styles.todayBadgeText}>TODAY</Text>
                        </View>
                      )}
                    </View>
                    <View style={styles.forecastIconContainer}>
                      <MaterialCommunityIcons
                        name={getForecastIcon()}
                        size={34}
                        color={isToday ? "#FF9800" : "#4CAF50"}
                      />
                    </View>
                    <View style={styles.forecastTempContainer}>
                      <Text
                        style={[
                          styles.forecastTemp,
                          isToday && styles.todayTemp,
                        ]}
                      >
                        {temp}°
                      </Text>
                      <Text style={styles.forecastTempUnit}>C</Text>
                    </View>
                  </Animated.View>
                );
              })
            )}
          </Animated.View>
        </View>

        {/* ANALYSIS BUTTON */}
        <View style={styles.analyzeWrapper}>
          <Animated.View
            style={{
              transform: [{ scale: buttonScaleAnim }],
            }}
          >
            <TouchableOpacity
              style={styles.analyzeButton}
              onPress={handleButtonPress}
              activeOpacity={0.9}
            >
              <LinearGradient
                colors={["#FF9800", "#F57C00", "#E65100"]}
                style={styles.analyzeGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <View style={styles.analyzeIconContainer}>
                  <MaterialCommunityIcons name="flask" size={24} color="#fff" />
                </View>
                <Text style={styles.analyzeText}>Analyze Soil & Crops</Text>
                <View style={styles.analyzeArrowContainer}>
                  <MaterialCommunityIcons
                    name="arrow-right"
                    size={24}
                    color="#fff"
                  />
                </View>
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>

          {/* Extra bottom spacer */}
          <View style={styles.extraBottomSpacer} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const getStyles = (width: number, height: number) =>
  StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: "#f4faf4",
    },

    animatedBackground: {
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      height: height * 0.5,
    },

    glowBackground: {
      flex: 1,
      opacity: 0.3,
    },

    decorativeCircle1: {
      position: "absolute",
      top: -50,
      right: -50,
      width: 200,
      height: 200,
      borderRadius: 100,
      backgroundColor: "rgba(76, 175, 80, 0.1)",
    },

    decorativeCircle2: {
      position: "absolute",
      bottom: -50,
      left: -50,
      width: 150,
      height: 150,
      borderRadius: 75,
      backgroundColor: "rgba(255, 152, 0, 0.1)",
    },

    scrollContent: {
      paddingBottom: Platform.OS === "ios" ? 40 : 30,
      paddingTop: Platform.OS === "ios" ? 10 : 20,
    },

    loader: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
    },

    loaderText: {
      marginTop: 10,
      color: "#4CAF50",
      fontSize: 14,
      fontWeight: "500",
    },

    header: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingHorizontal: scale(20, width),
      marginBottom: 20,
      marginTop: Platform.OS === "ios" ? 10 : 20,
    },

    headerTextContainer: {
      flex: 1,
    },

    greeting: {
      fontSize: 14,
      color: "#FF9800",
      fontWeight: "700",
      marginBottom: 4,
      letterSpacing: 0.5,
    },

    title: {
      fontSize: moderateScale(32, 0.3, width),
      fontWeight: "800",
      color: "#1b5e20",
      letterSpacing: -0.5,
    },

    subtitle: {
      color: "#666",
      fontSize: 13,
      marginTop: 4,
      fontWeight: "500",
    },

    profileIcon: {
      borderRadius: 35,
      overflow: "hidden",
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.2,
      shadowRadius: 8,
      elevation: 6,
    },

    profileGradient: {
      padding: 6,
      borderRadius: 35,
    },

    weatherCardWrapper: {
      marginHorizontal: scale(20, width),
      marginBottom: 24,
    },

    weatherCard: {
      borderRadius: 40,
      padding: Platform.OS === "ios" ? 32 : 28,
      alignItems: "center",
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.25,
      shadowRadius: 20,
      elevation: 15,
    },

    weatherIconContainer: {
      marginBottom: 20,
    },

    temperature: {
      fontSize: moderateScale(72, 0.4, width),
      fontWeight: "800",
      color: "#fff",
      marginVertical: 4,
      letterSpacing: -2,
    },

    temperatureUnit: {
      fontSize: 16,
      color: "rgba(255,255,255,0.9)",
      fontWeight: "500",
      marginBottom: 8,
    },

    feelsLike: {
      fontSize: 14,
      color: "rgba(255,255,255,0.95)",
      marginBottom: 20,
      fontWeight: "600",
    },

    refreshBtn: {
      borderRadius: 30,
      overflow: "hidden",
    },

    refreshGradient: {
      flexDirection: "row",
      paddingHorizontal: 22,
      paddingVertical: 10,
      alignItems: "center",
      gap: 8,
    },

    refreshText: {
      color: "#fff",
      fontSize: 14,
      fontWeight: "600",
    },

    detailsRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      marginBottom: 28,
      paddingHorizontal: scale(20, width),
      gap: 12,
    },

    detailCard: {
      flex: 1,
      backgroundColor: "#fff",
      padding: 16,
      borderRadius: 28,
      alignItems: "center",
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.08,
      shadowRadius: 12,
      elevation: 6,
    },

    detailIconBg: {
      width: 56,
      height: 56,
      borderRadius: 28,
      justifyContent: "center",
      alignItems: "center",
      marginBottom: 12,
    },

    detailValue: {
      fontSize: 22,
      fontWeight: "800",
      color: "#2E7D32",
      marginBottom: 4,
    },

    detailLabel: {
      fontSize: 12,
      color: "#777",
      fontWeight: "700",
      textTransform: "uppercase",
      letterSpacing: 0.5,
    },

    detailDescription: {
      fontSize: 10,
      color: "#999",
      marginTop: 4,
      fontWeight: "500",
    },

    forecastSection: {
      paddingHorizontal: scale(20, width),
    },

    sectionHeader: {
      flexDirection: "row",
      alignItems: "baseline",
      marginBottom: 16,
      gap: 10,
    },

    sectionIconBg: {
      width: 40,
      height: 40,
      borderRadius: 20,
      justifyContent: "center",
      alignItems: "center",
    },

    sectionTitle: {
      fontSize: 20,
      fontWeight: "800",
      color: "#2E7D32",
    },

    sectionSubtitle: {
      fontSize: 12,
      color: "#999",
      fontWeight: "500",
      marginLeft: "auto",
    },

    forecastCard: {
      backgroundColor: "#fff",
      borderRadius: 28,
      paddingVertical: 8,
      marginBottom: 24,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.08,
      shadowRadius: 12,
      elevation: 6,
    },

    forecastItem: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      padding: 16,
      borderBottomWidth: 1,
      borderBottomColor: "#f0f0f0",
    },

    todayForecastItem: {
      backgroundColor: "#FFF8E1",
      borderRadius: 20,
      margin: 8,
      borderBottomWidth: 0,
      shadowColor: "#FF9800",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 3,
    },

    lastForecastItem: {
      borderBottomWidth: 0,
    },

    forecastDayContainer: {
      flex: 1,
    },

    day: {
      fontWeight: "700",
      fontSize: 15,
      color: "#333",
    },

    todayText: {
      color: "#FF9800",
      fontSize: 16,
    },

    forecastDate: {
      fontSize: 11,
      color: "#999",
      marginTop: 2,
    },

    todayBadge: {
      position: "absolute",
      top: -2,
      right: 0,
      backgroundColor: "#FF9800",
      paddingHorizontal: 6,
      paddingVertical: 2,
      borderRadius: 8,
    },

    todayBadgeText: {
      color: "#fff",
      fontSize: 8,
      fontWeight: "700",
    },

    forecastIconContainer: {
      width: 50,
      alignItems: "center",
    },

    forecastTempContainer: {
      flexDirection: "row",
      alignItems: "baseline",
      gap: 2,
    },

    forecastTemp: {
      fontWeight: "800",
      color: "#4CAF50",
      fontSize: 18,
    },

    todayTemp: {
      color: "#FF9800",
      fontSize: 20,
    },

    forecastTempUnit: {
      fontSize: 12,
      color: "#999",
      fontWeight: "600",
    },

    noDataContainer: {
      alignItems: "center",
      padding: 40,
    },

    noData: {
      textAlign: "center",
      marginTop: 12,
      color: "#999",
      fontSize: 14,
      fontWeight: "500",
    },

    analyzeWrapper: {
      paddingHorizontal: scale(20, width),
      marginBottom: 20,
    },

    analyzeButton: {
      borderRadius: 60,
      overflow: "hidden",
      shadowColor: "#FF9800",
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.35,
      shadowRadius: 16,
      elevation: 10,
    },

    analyzeGradient: {
      flexDirection: "row",
      justifyContent: "center",
      alignItems: "center",
      padding: 18,
      gap: 12,
    },

    analyzeIconContainer: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: "rgba(255,255,255,0.25)",
      justifyContent: "center",
      alignItems: "center",
    },

    analyzeText: {
      color: "#fff",
      fontWeight: "800",
      fontSize: 17,
      letterSpacing: 0.5,
    },

    analyzeArrowContainer: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: "rgba(255,255,255,0.25)",
      justifyContent: "center",
      alignItems: "center",
    },

    extraBottomSpacer: {
      height: 100,
    },
  });
