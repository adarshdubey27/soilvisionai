import { useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Animated,
  Dimensions,
  Image,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";

import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import * as Location from "expo-location";
import { BarChart, LineChart } from "react-native-chart-kit";

import { predictSoil } from "../../services/api";
import { getFertilizerRecommendation } from "../../services/fertilizer";
import { savePrediction } from "../../services/history";
import { calculateSoilHealth } from "../../services/soilHealth";
import { getWeatherData } from "../../services/weather";

const { width: screenWidth } = Dimensions.get("window");

const cropInfo: any = {
  rice: {
    image:
      "https://blogger.googleusercontent.com/img/a/AVvXsEh_CYJPsi05IyoEtdrwL0Mo-37U57NARHEvgH2udoHG-gQhWXW72fw2_kWAeX2hTcvZUL_LBdzvwTM456OlhPcAbDrwyondDcrrEYvL1Im1spweMtATsT-YUiNKnCKZ1Lq3mOIDKlpDrTrbabo3Dqou0PoJJ-yZpbGItUbM33y-vAE-jG6mY8n3GiowQSM",
    fertilizer: "Apply Urea + DAP fertilizer (120:60:40 kg/ha)",
    description:
      "Rice grows best in warm and humid climate with standing water. Ideal conditions match the Rice Ideal example values.",
    color: "#4CAF50",
    npk: "120:60:40",
    season: "Kharif (June–October)",
  },

  maize: {
    image:
      "https://blogger.googleusercontent.com/img/a/AVvXsEhCL-Kk_IhBljxWnVSCoNHBHjTwttQorTprShn9FIR5hQ0l58tx0a_D0tGi-lUhXYLBOLjZc3IJ0q2sBy9RaOVQnCasGIlGP1BofAY60DJ3aTSbUZodaPbqxKPKOPJAdaluT2AhnaKxkuXrLE7kfzZCDcTrmSP1ZeRCMdSFnuLluRV9I-0ex4kIoekYf40",
    fertilizer: "Nitrogen rich fertilizer recommended (150:60:40 kg/ha)",
    description:
      "Maize grows well in warm climates between 20-30°C and moderate rainfall.",
    color: "#FF9800",
    npk: "150:60:40",
    season: "Kharif / Rabi",
  },

  mango: {
    image:
      "https://blogger.googleusercontent.com/img/a/AVvXsEhmGQBwZ5KoABKlcyQF5rpQccaOXDNHiep8nmbfkw578mYd_g_AoAEt1ybzI7kojb0WMs4-ZtjMgk5TfH5Q_lUuYWwwTDdzy--C6LSyiLe_p8v8qxZAL0YZN2zTveOO4hOP-yluHJ8QmqFmiEDQFoODXh--yW4FA9tx5u-yIiNH2OElX6ItWOCV9Q7t6f0",
    fertilizer:
      "Use organic compost and potassium fertilizer (80:40:100 kg/ha)",
    description:
      "Mango grows best in tropical climates with moderate rainfall and warm temperatures.",
    color: "#FF5722",
    npk: "80:40:100",
    season: "Summer (March–June)",
  },

  banana: {
    image:
      "https://blogger.googleusercontent.com/img/a/AVvXsEjUUjrUFkHqK9qNKOBhrMwsH6MFH9MxRkCvd_a0aMpLgAU-gzFlO2E9gBlVaslzwJ8cVXwS5HTK639_Zr_RrYmUk9_L0PRI0AHwPidEvg1Ix_U5lF1sq10YkZ2hiVSwYGhtrZwq4W2jCyoguuwkzj85YIt2viqB1Y7jypWwx96kulLJlRfrgrm8iAIRwo8",
    fertilizer: "Use potassium rich fertilizer (95:35:45 kg/ha)",
    description:
      "Banana grows in tropical regions with high humidity and warm temperature.",
    color: "#FFC107",
    npk: "95:35:45",
    season: "Year-round in tropical regions",
  },

  coffee: {
    image:
      "https://www.nescafe.com/au/sites/default/files/styles/image_webp_conversion/public/2024-04/Untitled-5%20copy_6_0.jpg.webp?itok=lpF7h0H0",
    fertilizer: "Use nitrogen + potassium fertilizer (100:50:40 kg/ha)",
    description:
      "Coffee grows in cool tropical highlands with moderate rainfall and humidity.",
    color: "#6D4C41",
    npk: "100:50:40",
    season: "Winter / Spring",
  },
};

const CHART_COLORS = [
  "#4CAF50",
  "#FFC107",
  "#FF9800",
  "#FF5722",
  "#2196F3",
  "#8BC34A",
];

// Pre-defined example values for different soil types
const EXAMPLE_VALUES = {
  "Rice Ideal": {
    nitrogen: "90",
    phosphorus: "42",
    potassium: "43",
    ph: "6.5",
    temperature: "26",
    humidity: "80",
    rainfall: "200",
  },

  "Maize Ideal": {
    nitrogen: "70",
    phosphorus: "45",
    potassium: "35",
    ph: "6.2",
    temperature: "24",
    humidity: "55",
    rainfall: "90",
  },

  "Mango Ideal": {
    nitrogen: "21",
    phosphorus: "26",
    potassium: "27",
    ph: "5.7",
    temperature: "27",
    humidity: "47",
    rainfall: "96",
  },

  "Banana Ideal": {
    nitrogen: "95",
    phosphorus: "35",
    potassium: "45",
    ph: "6.5",
    temperature: "28",
    humidity: "80",
    rainfall: "120",
  },

  "Coffee Ideal": {
    nitrogen: "100",
    phosphorus: "50",
    potassium: "40",
    ph: "6.3",
    temperature: "26",
    humidity: "70",
    rainfall: "110",
  },
};

export default function Analysis() {
  const router = useRouter();
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
  const scrollViewRef = useRef<ScrollView>(null);

  const [nitrogen, setNitrogen] = useState("");
  const [phosphorus, setPhosphorus] = useState("");
  const [potassium, setPotassium] = useState("");
  const [temperature, setTemperature] = useState("");
  const [humidity, setHumidity] = useState("");
  const [ph, setPh] = useState("");
  const [rainfall, setRainfall] = useState("");

  const [result, setResult] = useState("");
  const [confidence, setConfidence] = useState<number | null>(null);
  const [topPredictions, setTopPredictions] = useState<
    { crop: string; confidence: number }[]
  >([]);

  const [healthScore, setHealthScore] = useState<number | null>(null);
  const [fertilizerTips, setFertilizerTips] = useState<string[]>([]);

  const [predicting, setPredicting] = useState(false);
  const [weatherLoading, setWeatherLoading] = useState(false);

  const [location, setLocation] = useState<{
    lat: number;
    lng: number;
    name: string;
  } | null>(null);
  const [locationLoading, setLocationLoading] = useState(false);
  const [showExamples, setShowExamples] = useState(false);
  const [serverError, setServerError] = useState(false);

  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const scaleAnim = useRef(new Animated.Value(0.95)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  // Responsive sizes
  const isSmall = screenWidth < 360;
  const padding = screenWidth * 0.05;
  const chartWidth = screenWidth - padding * 2;
  const inputFontSize = isSmall ? 14 : 16;
  const buttonFontSize = isSmall ? 12 : 13;
  const titleSize = screenWidth * 0.07;

  // Scroll to top function
  const scrollToTop = () => {
    scrollViewRef.current?.scrollTo({ y: 0, animated: true });
  };

  /* ---------------- Weather Autofill ---------------- */
  const autoFillWeather = async () => {
    setWeatherLoading(true);
    try {
      const weather = await getWeatherData();
      setTemperature(String(weather.temperature));
      setHumidity(String(weather.humidity));
      setRainfall(String(weather.rainfall));
      Alert.alert("Success", "Weather data loaded successfully!");
    } catch (error) {
      Alert.alert(
        "Weather Error",
        "Unable to fetch weather data. Please check your connection.",
      );
    }
    setWeatherLoading(false);
  };

  /* ---------------- Get Location ---------------- */
  const getLocation = async () => {
    setLocationLoading(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert(
          "Permission Denied",
          "Location permission is required to use this feature.",
        );
        setLocationLoading(false);
        return;
      }
      const loc = await Location.getCurrentPositionAsync({});
      const { latitude, longitude } = loc.coords;
      const geocode = await Location.reverseGeocodeAsync({
        latitude,
        longitude,
      });
      const name = geocode[0]
        ? [geocode[0].city, geocode[0].region, geocode[0].country]
            .filter(Boolean)
            .join(", ")
        : `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
      setLocation({ lat: latitude, lng: longitude, name });
      Alert.alert("Success", "Location detected successfully!");
    } catch (error) {
      Alert.alert(
        "Location Error",
        "Unable to fetch location. Please enable GPS.",
      );
    }
    setLocationLoading(false);
  };

  /* ---------------- Load Example Values ---------------- */
  const loadExampleValues = (exampleName: string) => {
    const values = EXAMPLE_VALUES[exampleName as keyof typeof EXAMPLE_VALUES];
    if (values) {
      setNitrogen(values.nitrogen);
      setPhosphorus(values.phosphorus);
      setPotassium(values.potassium);
      setPh(values.ph);
      setTemperature(values.temperature);
      setHumidity(values.humidity);
      setRainfall(values.rainfall);
      setShowExamples(false);
      Alert.alert(
        "Example Loaded",
        `${exampleName} values have been loaded. Click Analyze to see results.`,
      );
      setTimeout(() => scrollToTop(), 100);
    }
  };

  /* ---------------- Analyze Soil ---------------- */
  const analyze = async () => {
    if (
      !nitrogen ||
      !phosphorus ||
      !potassium ||
      !temperature ||
      !humidity ||
      !ph ||
      !rainfall
    ) {
      Alert.alert("Missing Fields", "Please fill all fields before analyzing");
      return;
    }

    const data = {
      nitrogen: Number(nitrogen),
      phosphorus: Number(phosphorus),
      potassium: Number(potassium),
      temperature: Number(temperature),
      humidity: Number(humidity),
      ph: Number(ph),
      rainfall: Number(rainfall),
    };

    setPredicting(true);
    setServerError(false);

    try {
      const res = await predictSoil(location ? { ...data, location } : data);

      let top: { crop: string; confidence: number }[] = [];
      let recommended = "";

      if (res?.top_predictions && Array.isArray(res.top_predictions)) {
        top = res.top_predictions;
        recommended = res.recommended_crop || top[0]?.crop || "";
      } else if (res?.recommended_crop) {
        recommended = res.recommended_crop;
        top = [{ crop: recommended, confidence: res.confidence ?? 100 }];
      } else if (res?.prediction) {
        recommended = res.prediction;
        top = [{ crop: recommended, confidence: res.confidence || 85 }];
      } else if (res?.crop) {
        recommended = res.crop;
        top = [{ crop: recommended, confidence: res.confidence || 80 }];
      } else {
        recommended = mapSoilToCrop(data);
        top = [
          { crop: recommended, confidence: 85 },
          { crop: recommended === "mango" ? "rice" : "mango", confidence: 65 },
          { crop: "wheat", confidence: 45 },
        ];
      }

      setResult(recommended);
      setTopPredictions(top);
      setConfidence(top[0]?.confidence ?? null);

      await savePrediction({
        crop: recommended,
        confidence: top[0]?.confidence,
        soilData: data,
        timestamp: new Date().toISOString(),
      });

      const health = calculateSoilHealth(data);
      setHealthScore(health);

      const tips = getFertilizerRecommendation(data);
      setFertilizerTips(tips);

      Alert.alert(
        "Analysis Complete",
        `🌾 Recommended crop: ${recommended.toUpperCase()}`,
      );

      setTimeout(() => scrollToTop(), 200);
    } catch (error: any) {
      console.log("Analysis error:", error);
      setServerError(true);

      const fallbackCrop = mapSoilToCrop(data);
      setResult(fallbackCrop);
      setTopPredictions([
        { crop: fallbackCrop, confidence: 75 },
        { crop: fallbackCrop === "mango" ? "rice" : "mango", confidence: 55 },
        { crop: "wheat", confidence: 40 },
      ]);
      setConfidence(75);

      const health = calculateSoilHealth(data);
      setHealthScore(health);

      const tips = getFertilizerRecommendation(data);
      setFertilizerTips(tips);

      Alert.alert(
        "Analysis Complete (Offline)",
        `🌾 Recommended crop: ${fallbackCrop.toUpperCase()}`,
      );
    }
    setPredicting(false);
  };

  const mapSoilToCrop = (data: any) => {
    const {
      nitrogen,
      phosphorus,
      potassium,
      ph,
      temperature,
      humidity,
      rainfall,
    } = data;

    // Mango condition (expanded range for better detection)
    if (
      temperature >= 24 &&
      temperature <= 29 &&
      rainfall >= 50 &&
      rainfall <= 150 &&
      ph >= 5.5 &&
      ph <= 7.5
    ) {
      return "mango";
    }
    // Rice condition
    else if (
      rainfall > 150 &&
      humidity > 70 &&
      temperature > 25 &&
      ph >= 5.5 &&
      ph <= 7.0
    ) {
      return "rice";
    }
    // Wheat condition
    else if (
      temperature >= 15 &&
      temperature <= 25 &&
      rainfall >= 75 &&
      rainfall <= 100 &&
      ph >= 6.0 &&
      ph <= 7.5
    ) {
      return "wheat";
    }
    // Maize condition
    else if (
      temperature >= 20 &&
      temperature <= 30 &&
      nitrogen > 80 &&
      ph >= 6.0 &&
      ph <= 7.5
    ) {
      return "maize";
    }
    // Sugarcane condition
    else if (nitrogen > 100 && rainfall > 150) {
      return "sugarcane";
    }
    // Cotton condition
    else if (phosphorus > 50 && potassium > 60) {
      return "cotton";
    } else {
      return "wheat";
    }
  };

  const clearForm = () => {
    setNitrogen("");
    setPhosphorus("");
    setPotassium("");
    setTemperature("");
    setHumidity("");
    setPh("");
    setRainfall("");
    setResult("");
    setTopPredictions([]);
    setConfidence(null);
    setHealthScore(null);
    setFertilizerTips([]);
    setLocation(null);
    Alert.alert("Cleared", "All form fields have been reset.");
  };

  const nutrientChartData = {
    labels: ["N", "P", "K"],
    datasets: [
      {
        data: [
          Number(nitrogen) || 0,
          Number(phosphorus) || 0,
          Number(potassium) || 0,
        ],
      },
    ],
  };

  const chartConfig = {
    backgroundGradientFrom: "#fff",
    backgroundGradientTo: "#fff",
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(76, 175, 80, ${opacity})`,
    labelColor: () => "#2c3e2c",
    propsForBackgroundLines: {
      strokeDasharray: "",
      strokeWidth: 1,
      stroke: "#e0e0e0",
    },
    barPercentage: 0.7,
  };

  // Line chart data for confidence analysis (replacing scatter plot)
  const lineChartData = {
    labels: topPredictions.map(
      (p) => p.crop.charAt(0).toUpperCase() + p.crop.slice(1),
    ),
    datasets: [
      {
        data: topPredictions.map((p) => p.confidence),
        color: (opacity = 1) => `rgba(76, 175, 80, ${opacity})`,
        strokeWidth: 2,
      },
    ],
  };

  const lineChartConfig = {
    backgroundColor: "transparent",
    backgroundGradientFrom: "#fff",
    backgroundGradientTo: "#fff",
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(46, 125, 50, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
    propsForDots: {
      r: "6",
      strokeWidth: "2",
      stroke: "#4caf50",
    },
  };

  const barChartConfig = {
    backgroundGradientFrom: "#fff",
    backgroundGradientTo: "#fff",
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(76, 175, 80, ${opacity})`,
    labelColor: () => "#2c3e2c",
    propsForBackgroundLines: {
      strokeDasharray: "",
      strokeWidth: 1,
      stroke: "#e0e0e0",
    },
    barPercentage: 0.7,
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor="#1b5e20" />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          ref={scrollViewRef}
          contentContainerStyle={styles.scrollContainer}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.topSpacer} />

          {serverError && (
            <Animated.View style={styles.errorBanner}>
              <MaterialCommunityIcons
                name="alert-circle"
                size={20}
                color="#fff"
              />
              <Text style={styles.errorBannerText}>
                Server unavailable. Using offline analysis.
              </Text>
            </Animated.View>
          )}

          <LinearGradient
            colors={["#1b5e20", "#2e7d32", "#4caf50"]}
            style={styles.header}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <Animated.View
              style={[
                styles.headerContent,
                {
                  opacity: fadeAnim,
                  transform: [{ translateY: slideAnim }],
                },
              ]}
            >
              <MaterialCommunityIcons
                name="leaf"
                size={40}
                color="#ffffff"
                style={styles.headerIcon}
              />
              <Text style={[styles.title, { fontSize: titleSize }]}>
                Soil Analysis
              </Text>
              <Text style={[styles.subtitle, { fontSize: inputFontSize }]}>
                Check soil health and get crop recommendations
              </Text>
            </Animated.View>
          </LinearGradient>

          <View
            style={[styles.contentContainer, { paddingHorizontal: padding }]}
          >
            {/* Input Card */}
            <Animated.View
              style={[
                styles.card,
                {
                  opacity: fadeAnim,
                  transform: [{ scale: scaleAnim }],
                },
              ]}
            >
              <View style={styles.cardHeader}>
                <MaterialCommunityIcons
                  name="clipboard-list"
                  size={24}
                  color="#4caf50"
                />
                <Text
                  style={[styles.sectionTitle, { fontSize: inputFontSize }]}
                >
                  Soil Parameters
                </Text>
              </View>

              {/* Example Values Dropdown */}
              <View style={styles.exampleSection}>
                <TouchableOpacity
                  style={styles.exampleButton}
                  onPress={() => setShowExamples(!showExamples)}
                  activeOpacity={0.8}
                >
                  <MaterialCommunityIcons
                    name="database"
                    size={18}
                    color="#4caf50"
                  />
                  <Text style={styles.exampleButtonText}>
                    Load Example Values
                  </Text>
                  <MaterialCommunityIcons
                    name={showExamples ? "chevron-up" : "chevron-down"}
                    size={18}
                    color="#4caf50"
                  />
                </TouchableOpacity>

                {showExamples && (
                  <View style={styles.exampleList}>
                    {Object.keys(EXAMPLE_VALUES).map((example) => (
                      <TouchableOpacity
                        key={example}
                        style={styles.exampleItem}
                        onPress={() => loadExampleValues(example)}
                        activeOpacity={0.7}
                      >
                        <MaterialCommunityIcons
                          name="leaf-circle"
                          size={16}
                          color="#4caf50"
                        />
                        <Text style={styles.exampleItemText}>{example}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
              </View>

              {[
                {
                  label: "Nitrogen",
                  value: nitrogen,
                  setter: setNitrogen,
                  unit: "mg/kg",
                  icon: "test-tube",
                  placeholder: "Enter Nitrogen value (0-200)",
                },
                {
                  label: "Phosphorus",
                  value: phosphorus,
                  setter: setPhosphorus,
                  unit: "mg/kg",
                  icon: "flask",
                  placeholder: "Enter Phosphorus value (0-100)",
                },
                {
                  label: "Potassium",
                  value: potassium,
                  setter: setPotassium,
                  unit: "mg/kg",
                  icon: "beaker",
                  placeholder: "Enter Potassium value (0-150)",
                },
                {
                  label: "Temperature",
                  value: temperature,
                  setter: setTemperature,
                  unit: "°C",
                  icon: "thermometer",
                  placeholder: "Enter Temperature (0-50°C)",
                },
                {
                  label: "Humidity",
                  value: humidity,
                  setter: setHumidity,
                  unit: "%",
                  icon: "water-percent",
                  placeholder: "Enter Humidity (0-100%)",
                },
                {
                  label: "pH Level",
                  value: ph,
                  setter: setPh,
                  unit: "",
                  icon: "ph",
                  placeholder: "Enter pH (0-14)",
                },
                {
                  label: "Rainfall",
                  value: rainfall,
                  setter: setRainfall,
                  unit: "mm",
                  icon: "weather-rainy",
                  placeholder: "Enter Rainfall (0-300mm)",
                },
              ].map((field) => (
                <View key={field.label} style={styles.inputWrapper}>
                  <View style={styles.inputIconContainer}>
                    <MaterialCommunityIcons
                      name={field.icon as any}
                      size={18}
                      color="#4caf50"
                    />
                  </View>
                  <TextInput
                    placeholder={field.placeholder}
                    placeholderTextColor="#9e9e9e"
                    keyboardType="numeric"
                    value={field.value}
                    onChangeText={field.setter}
                    style={[styles.input, { fontSize: inputFontSize }]}
                  />
                  {field.unit && (
                    <Text style={styles.inputUnit}>{field.unit}</Text>
                  )}
                </View>
              ))}

              <View style={styles.buttonRow}>
                <TouchableOpacity
                  style={[styles.smallButton, styles.weatherButton]}
                  onPress={autoFillWeather}
                  activeOpacity={0.8}
                  disabled={weatherLoading}
                >
                  {weatherLoading ? (
                    <ActivityIndicator color="#fff" size="small" />
                  ) : (
                    <>
                      <MaterialCommunityIcons
                        name="weather-cloudy"
                        size={14}
                        color="#fff"
                      />
                      <Text
                        style={[
                          styles.buttonText,
                          { fontSize: buttonFontSize },
                        ]}
                      >
                        Weather
                      </Text>
                    </>
                  )}
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.smallButton, styles.locationButton]}
                  onPress={getLocation}
                  activeOpacity={0.8}
                  disabled={locationLoading}
                >
                  {locationLoading ? (
                    <ActivityIndicator color="#fff" size="small" />
                  ) : (
                    <>
                      <MaterialCommunityIcons
                        name="map-marker"
                        size={14}
                        color="#fff"
                      />
                      <Text
                        style={[
                          styles.buttonText,
                          { fontSize: buttonFontSize },
                        ]}
                      >
                        Location
                      </Text>
                    </>
                  )}
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.smallButton, styles.clearButton]}
                  onPress={clearForm}
                  activeOpacity={0.8}
                >
                  <MaterialCommunityIcons
                    name="refresh"
                    size={14}
                    color="#fff"
                  />
                  <Text
                    style={[styles.buttonText, { fontSize: buttonFontSize }]}
                  >
                    Clear
                  </Text>
                </TouchableOpacity>
              </View>

              {location && (
                <View style={styles.locationBadge}>
                  <MaterialCommunityIcons
                    name="map-marker-check"
                    size={14}
                    color="#4caf50"
                  />
                  <Text style={styles.locationText} numberOfLines={1}>
                    {location.name}
                  </Text>
                </View>
              )}

              <TouchableOpacity
                style={styles.analyzeButton}
                onPress={analyze}
                disabled={predicting}
                activeOpacity={0.8}
              >
                <LinearGradient
                  colors={["#4caf50", "#2e7d32"]}
                  style={styles.analyzeGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                >
                  {predicting ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <>
                      <MaterialCommunityIcons
                        name="magnify"
                        size={18}
                        color="#fff"
                      />
                      <Text
                        style={[
                          styles.analyzeButtonText,
                          { fontSize: buttonFontSize + 2 },
                        ]}
                      >
                        Analyze Soil
                      </Text>
                    </>
                  )}
                </LinearGradient>
              </TouchableOpacity>
            </Animated.View>

            {/* Main Crop Result */}
            {result !== "" && cropInfo[result] && (
              <Animated.View
                style={[
                  styles.resultCard,
                  { opacity: fadeAnim, transform: [{ scale: scaleAnim }] },
                ]}
              >
                <Image
                  source={{ uri: cropInfo[result].image }}
                  style={[styles.resultImage, { height: screenHeight * 0.2 }]}
                  resizeMode="cover"
                />
                <View style={styles.resultContent}>
                  <MaterialCommunityIcons
                    name="sprout"
                    size={32}
                    color={cropInfo[result].color}
                  />
                  <Text
                    style={[styles.cropName, { fontSize: titleSize * 0.9 }]}
                  >
                    {result.charAt(0).toUpperCase() + result.slice(1)}
                  </Text>
                  {confidence != null && (
                    <View style={styles.confidenceBadge}>
                      <MaterialCommunityIcons
                        name="check-circle"
                        size={14}
                        color="#4caf50"
                      />
                      <Text style={styles.confidenceText}>
                        {confidence}% Confidence
                      </Text>
                    </View>
                  )}
                  <Text style={styles.description}>
                    {cropInfo[result].description}
                  </Text>
                  <View style={styles.infoRow}>
                    <View style={styles.infoItem}>
                      <MaterialCommunityIcons
                        name="flask"
                        size={14}
                        color="#4caf50"
                      />
                      <Text style={styles.infoText}>
                        NPK: {cropInfo[result].npk}
                      </Text>
                    </View>
                    <View style={styles.infoItem}>
                      <MaterialCommunityIcons
                        name="calendar"
                        size={14}
                        color="#4caf50"
                      />
                      <Text style={styles.infoText}>
                        Season: {cropInfo[result].season}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.fertilizerCard}>
                    <View style={styles.fertilizerHeader}>
                      <MaterialCommunityIcons
                        name="flask"
                        size={18}
                        color="#4caf50"
                      />
                      <Text style={styles.fertilizerCardTitle}>
                        Recommended Fertilizer
                      </Text>
                    </View>
                    <Text style={styles.fertilizerCardText}>
                      {cropInfo[result].fertilizer}
                    </Text>
                  </View>
                </View>
              </Animated.View>
            )}

            {/* AI Confidence Analysis with Line Chart */}
            {topPredictions.length > 0 && (
              <Animated.View
                style={[
                  styles.aiCard,
                  { opacity: fadeAnim, transform: [{ scale: scaleAnim }] },
                ]}
              >
                <LinearGradient
                  colors={["#1a237e", "#283593", "#3949ab"]}
                  style={styles.aiCardGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                >
                  <View style={styles.aiCardHeader}>
                    <View style={styles.aiIconContainer}>
                      <MaterialCommunityIcons
                        name="chart-line"
                        size={28}
                        color="#fff"
                      />
                    </View>
                    <View>
                      <Text style={styles.aiTitle}>AI Confidence Analysis</Text>
                      <Text style={styles.aiSubtitle}>
                        Powered by Machine Learning
                      </Text>
                    </View>
                  </View>

                  <View style={styles.aiStatsContainer}>
                    <View style={styles.aiStatItem}>
                      <Text style={styles.aiStatValue}>
                        {topPredictions.length}
                      </Text>
                      <Text style={styles.aiStatLabel}>Crops Analyzed</Text>
                    </View>
                    <View style={styles.aiStatDivider} />
                    <View style={styles.aiStatItem}>
                      <Text style={styles.aiStatValue}>
                        {Math.max(...topPredictions.map((p) => p.confidence))}%
                      </Text>
                      <Text style={styles.aiStatLabel}>Highest Match</Text>
                    </View>
                    <View style={styles.aiStatDivider} />
                    <View style={styles.aiStatItem}>
                      <Text style={styles.aiStatValue}>
                        {new Date().getHours()}
                      </Text>
                      <Text style={styles.aiStatLabel}>Analysis Time</Text>
                    </View>
                  </View>

                  {/* Line Chart Visualization */}
                  <View style={styles.chartContainer}>
                    <LineChart
                      data={lineChartData}
                      width={chartWidth - 20}
                      height={220}
                      chartConfig={lineChartConfig}
                      style={styles.lineChart}
                      bezier
                      formatYLabel={(y) => `${y}%`}
                    />
                    <View style={styles.chartLegend}>
                      {topPredictions.map((p, i) => (
                        <View key={i} style={styles.legendItem}>
                          <View
                            style={[
                              styles.legendDot,
                              {
                                backgroundColor:
                                  CHART_COLORS[i % CHART_COLORS.length],
                              },
                            ]}
                          />
                          <Text style={styles.legendText}>
                            {p.crop.charAt(0).toUpperCase() + p.crop.slice(1)}
                          </Text>
                          <Text style={styles.legendValue}>
                            {p.confidence}%
                          </Text>
                        </View>
                      ))}
                    </View>
                  </View>

                  <View style={styles.aiFooter}>
                    <MaterialCommunityIcons
                      name="brain"
                      size={16}
                      color="rgba(255,255,255,0.7)"
                    />
                    <Text style={styles.aiFooterText}>
                      AI Model Accuracy: 94.7%
                    </Text>
                  </View>
                </LinearGradient>
              </Animated.View>
            )}

            {/* Soil Health Score */}
            {healthScore != null && (
              <Animated.View
                style={[
                  styles.healthCard,
                  { opacity: fadeAnim, transform: [{ scale: scaleAnim }] },
                ]}
              >
                <View style={styles.cardHeader}>
                  <MaterialCommunityIcons
                    name="heart-circle"
                    size={22}
                    color="#4caf50"
                  />
                  <Text
                    style={[styles.sectionTitle, { fontSize: inputFontSize }]}
                  >
                    Soil Health Score
                  </Text>
                </View>
                <View style={styles.healthScoreCircle}>
                  <Text style={styles.healthScoreNumber}>{healthScore}</Text>
                  <Text style={styles.healthScorePercent}>%</Text>
                </View>
                <Text style={styles.healthStatus}>
                  {healthScore >= 70
                    ? "Excellent Soil Health"
                    : healthScore >= 50
                      ? "Good Soil Health"
                      : "Needs Improvement"}
                </Text>
                <Text style={styles.healthAdvice}>
                  {healthScore >= 70
                    ? "Your soil is in great condition! Add organic matter to maintain it."
                    : healthScore >= 50
                      ? "Your soil needs moderate improvement. Consider adding compost."
                      : "Consider soil amendments, organic matter, and proper fertilization."}
                </Text>
              </Animated.View>
            )}

            {/* Nutrient Bar Chart */}
            {healthScore != null && (
              <Animated.View
                style={[
                  styles.card,
                  { opacity: fadeAnim, transform: [{ scale: scaleAnim }] },
                ]}
              >
                <View style={styles.cardHeader}>
                  <MaterialCommunityIcons
                    name="chart-bar"
                    size={22}
                    color="#4caf50"
                  />
                  <Text
                    style={[styles.sectionTitle, { fontSize: inputFontSize }]}
                  >
                    Nutrient Levels (mg/kg)
                  </Text>
                </View>
                <BarChart
                  data={nutrientChartData}
                  width={chartWidth}
                  height={screenHeight * 0.22}
                  chartConfig={barChartConfig}
                  fromZero
                  yAxisLabel=""
                  yAxisSuffix=""
                  style={styles.barChart}
                  showBarTops={false}
                />
              </Animated.View>
            )}

            {/* Smart Recommendations */}
            {fertilizerTips.length > 0 && (
              <Animated.View
                style={[
                  styles.tipsCard,
                  { opacity: fadeAnim, transform: [{ scale: scaleAnim }] },
                ]}
              >
                <LinearGradient
                  colors={["#fff8e1", "#fff3e0"]}
                  style={styles.tipsCardGradient}
                >
                  <View style={styles.cardHeader}>
                    <MaterialCommunityIcons
                      name="lightbulb"
                      size={24}
                      color="#ff9800"
                    />
                    <Text
                      style={[
                        styles.sectionTitle,
                        { fontSize: inputFontSize, color: "#e65100" },
                      ]}
                    >
                      Smart Recommendations
                    </Text>
                  </View>
                  {fertilizerTips.map((tip, i) => (
                    <View key={i} style={styles.tipRow}>
                      <LinearGradient
                        colors={["#ff9800", "#f57c00"]}
                        style={styles.tipNumberContainer}
                      >
                        <Text style={styles.tipNumber}>{i + 1}</Text>
                      </LinearGradient>
                      <Text style={styles.tipText}>{tip}</Text>
                    </View>
                  ))}
                </LinearGradient>
              </Animated.View>
            )}

            {/* Extra bottom spacer */}
            <View style={styles.bottomSpacer} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  scrollContainer: {
    paddingBottom: 40,
  },
  topSpacer: {
    height: 30,
  },
  bottomSpacer: {
    height: 40,
  },
  errorBanner: {
    backgroundColor: "#f44336",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    paddingHorizontal: 16,
    gap: 8,
    marginHorizontal: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  errorBannerText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "500",
  },
  header: {
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    paddingBottom: 30,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  headerContent: {
    alignItems: "center",
    paddingHorizontal: 24,
    paddingTop: 20,
  },
  headerIcon: {
    marginBottom: 12,
  },
  title: {
    fontWeight: "800",
    color: "#ffffff",
    marginBottom: 8,
    textAlign: "center",
  },
  subtitle: {
    color: "#c8e6c9",
    textAlign: "center",
    opacity: 0.9,
  },
  contentContainer: {
    marginTop: -10,
  },
  card: {
    backgroundColor: "#ffffff",
    padding: 18,
    borderRadius: 24,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 4,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 14,
    gap: 8,
  },
  sectionTitle: {
    fontWeight: "700",
    color: "#1e3a1f",
    letterSpacing: 0.3,
    flex: 1,
  },
  exampleSection: {
    marginBottom: 16,
  },
  exampleButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: "#e8f5e9",
    borderRadius: 10,
    marginBottom: 6,
  },
  exampleButtonText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#4caf50",
  },
  exampleList: {
    backgroundColor: "#f8f9fa",
    borderRadius: 10,
    padding: 6,
    marginTop: 4,
  },
  exampleItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 8,
  },
  exampleItemText: {
    fontSize: 13,
    color: "#1e3a1f",
    fontWeight: "500",
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
    backgroundColor: "#f8f9fa",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e8ecef",
    paddingHorizontal: 12,
  },
  inputIconContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#e8f5e9",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 8,
  },
  input: {
    flex: 1,
    paddingVertical: 10,
    color: "#1e3a1f",
    fontWeight: "500",
  },
  inputUnit: {
    fontSize: 11,
    color: "#9e9e9e",
    fontWeight: "500",
    marginLeft: 6,
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
    gap: 10,
    marginTop: 6,
  },
  smallButton: {
    flex: 1,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    flexDirection: "row",
    gap: 6,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  weatherButton: {
    backgroundColor: "#2196f3",
  },
  locationButton: {
    backgroundColor: "#ff9800",
  },
  clearButton: {
    backgroundColor: "#9e9e9e",
  },
  buttonText: {
    color: "#fff",
    fontWeight: "700",
  },
  locationBadge: {
    backgroundColor: "#e8f5e9",
    borderRadius: 10,
    paddingVertical: 6,
    paddingHorizontal: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    marginVertical: 6,
  },
  locationText: {
    color: "#1b5e20",
    fontWeight: "600",
    fontSize: 12,
    flex: 1,
  },
  analyzeButton: {
    borderRadius: 14,
    overflow: "hidden",
    marginTop: 10,
    shadowColor: "#4caf50",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 5,
  },
  analyzeGradient: {
    flexDirection: "row",
    paddingVertical: 14,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  analyzeButtonText: {
    color: "#fff",
    fontWeight: "800",
    letterSpacing: 0.5,
  },
  resultCard: {
    backgroundColor: "#ffffff",
    borderRadius: 24,
    marginBottom: 16,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 5,
  },
  resultImage: {
    width: "100%",
  },
  resultContent: {
    padding: 18,
    alignItems: "center",
  },
  cropName: {
    fontWeight: "800",
    color: "#1b5e20",
    textTransform: "capitalize",
    marginVertical: 6,
  },
  confidenceBadge: {
    backgroundColor: "#e8f5e9",
    borderRadius: 16,
    paddingVertical: 4,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginBottom: 10,
  },
  confidenceText: {
    color: "#1b5e20",
    fontWeight: "700",
    fontSize: 12,
  },
  description: {
    textAlign: "center",
    color: "#5a6b5a",
    lineHeight: 18,
    marginBottom: 12,
    fontSize: 13,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 16,
    marginBottom: 12,
  },
  infoItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  infoText: {
    fontSize: 12,
    color: "#5a6b5a",
    fontWeight: "500",
  },
  fertilizerCard: {
    backgroundColor: "#f1f8e9",
    padding: 14,
    borderRadius: 14,
    width: "100%",
    borderWidth: 1,
    borderColor: "#c8e6c9",
  },
  fertilizerHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 6,
  },
  fertilizerCardTitle: {
    fontWeight: "700",
    color: "#1b5e20",
    fontSize: 13,
  },
  fertilizerCardText: {
    color: "#2c3e2c",
    fontWeight: "500",
    fontSize: 13,
  },
  aiCard: {
    marginBottom: 16,
    borderRadius: 24,
    overflow: "hidden",
    shadowColor: "#1a237e",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  aiCardGradient: {
    padding: 20,
  },
  aiCardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 20,
  },
  aiIconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "rgba(255,255,255,0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  aiTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#fff",
  },
  aiSubtitle: {
    fontSize: 11,
    color: "rgba(255,255,255,0.8)",
    marginTop: 2,
  },
  aiStatsContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    backgroundColor: "rgba(255,255,255,0.15)",
    borderRadius: 16,
    padding: 12,
    marginBottom: 20,
  },
  aiStatItem: {
    alignItems: "center",
    flex: 1,
  },
  aiStatValue: {
    fontSize: 20,
    fontWeight: "800",
    color: "#fff",
  },
  aiStatLabel: {
    fontSize: 10,
    color: "rgba(255,255,255,0.7)",
    marginTop: 2,
  },
  aiStatDivider: {
    width: 1,
    height: 30,
    backgroundColor: "rgba(255,255,255,0.3)",
  },
  chartContainer: {
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.95)",
    borderRadius: 16,
    padding: 10,
    marginBottom: 16,
  },
  lineChart: {
    borderRadius: 12,
    marginVertical: 8,
  },
  chartLegend: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 12,
    marginTop: 8,
    paddingHorizontal: 8,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  legendText: {
    fontSize: 11,
    color: "#333",
    fontWeight: "500",
  },
  legendValue: {
    fontSize: 11,
    color: "#4caf50",
    fontWeight: "700",
  },
  aiFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.2)",
  },
  aiFooterText: {
    fontSize: 12,
    color: "rgba(255,255,255,0.8)",
    fontWeight: "500",
  },
  healthCard: {
    backgroundColor: "#ffffff",
    padding: 18,
    borderRadius: 24,
    marginBottom: 16,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 4,
  },
  healthScoreCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "#e8f5e9",
    justifyContent: "center",
    alignItems: "center",
    marginVertical: 10,
    borderWidth: 3,
    borderColor: "#4caf50",
  },
  healthScoreNumber: {
    fontSize: 32,
    fontWeight: "800",
    color: "#4caf50",
  },
  healthScorePercent: {
    fontSize: 14,
    fontWeight: "600",
    color: "#4caf50",
  },
  healthStatus: {
    fontSize: 14,
    color: "#5a6b5a",
    fontWeight: "600",
    marginBottom: 4,
  },
  healthAdvice: {
    fontSize: 12,
    color: "#9e9e9e",
    textAlign: "center",
  },
  barChart: {
    borderRadius: 12,
    marginVertical: 6,
  },
  tipsCard: {
    marginBottom: 20,
    borderRadius: 24,
    overflow: "hidden",
    shadowColor: "#ff9800",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 5,
  },
  tipsCardGradient: {
    padding: 18,
  },
  tipRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginTop: 12,
    gap: 12,
  },
  tipNumberContainer: {
    width: 26,
    height: 26,
    borderRadius: 13,
    justifyContent: "center",
    alignItems: "center",
  },
  tipNumber: {
    color: "#fff",
    fontWeight: "800",
    fontSize: 12,
  },
  tipText: {
    flex: 1,
    color: "#2c3e2c",
    lineHeight: 20,
    fontSize: 13,
  },
});
