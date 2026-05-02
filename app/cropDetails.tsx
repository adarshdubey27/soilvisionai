import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useRef } from "react";
import {
  Animated,
  Image,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";
import { cropDetails } from "../constants/cropDetails";

// Responsive scaling helpers (base design width = 375)
const scale = (size: number, width: number) => (width / 375) * size;
const moderateScale = (size: number, factor = 0.5, width: number) =>
  size + (scale(size, width) - size) * factor;

type IconName = React.ComponentProps<typeof MaterialCommunityIcons>["name"];

export default function CropDetails() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { crop } = useLocalSearchParams();

  const data = cropDetails[crop as string];

  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const scaleAnim = useRef(new Animated.Value(0.95)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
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

  const dynamicStyles = getStyles(width);

  if (!data) {
    return (
      <SafeAreaView style={dynamicStyles.safeArea}>
        <StatusBar barStyle="dark-content" backgroundColor="#f0faf4" />
        <View style={dynamicStyles.emptyContainer}>
          <LinearGradient
            colors={["#e8f5e9", "#c8e6c9"]}
            style={dynamicStyles.emptyIconBg}
          >
            <MaterialCommunityIcons
              name="file-alert-outline"
              size={moderateScale(48, 0.3, width)}
              color="#4caf50"
            />
          </LinearGradient>
          <Text style={dynamicStyles.emptyText}>No data available</Text>
          <Text style={dynamicStyles.emptySubtext}>
            Please check back later for crop information.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  const getCropIcon = (): IconName => {
    const cropLower = crop as string;
    if (cropLower.includes("rice")) return "rice";
    if (cropLower.includes("wheat")) return "grain";
    if (cropLower.includes("maize") || cropLower.includes("corn"))
      return "corn";
    if (cropLower.includes("mango")) return "fruit-cherries";
    if (cropLower.includes("cotton")) return "tshirt-crew";
    if (cropLower.includes("sugarcane")) return "sprout";
    return "sprout";
  };

  const getCropColors = (): [string, string] => {
    const cropLower = crop as string;
    if (cropLower.includes("rice")) return ["#4CAF50", "#2E7D32"];
    if (cropLower.includes("wheat")) return ["#FFC107", "#F57C00"];
    if (cropLower.includes("maize")) return ["#FF9800", "#E65100"];
    if (cropLower.includes("mango")) return ["#FF5722", "#D84315"];
    if (cropLower.includes("cotton")) return ["#2196F3", "#1976D2"];
    if (cropLower.includes("sugarcane")) return ["#8BC34A", "#558B2F"];
    return ["#4CAF50", "#2E7D32"];
  };

  return (
    <SafeAreaView style={dynamicStyles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor="#1b5e20" />

      {/* Header with Gradient */}
      <LinearGradient
        colors={["#1b5e20", "#2e7d32", "#4caf50"] as [string, string, string]}
        style={dynamicStyles.headerWrapper}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <Animated.View
          style={[
            dynamicStyles.header,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          <TouchableOpacity
            onPress={() => router.back()}
            style={dynamicStyles.backButton}
            activeOpacity={0.7}
          >
            <LinearGradient
              colors={
                ["rgba(255,255,255,0.2)", "rgba(255,255,255,0.1)"] as [
                  string,
                  string,
                ]
              }
              style={dynamicStyles.backButtonGradient}
            >
              <MaterialCommunityIcons
                name="arrow-left"
                size={moderateScale(22, 0.2, width)}
                color="#fff"
              />
            </LinearGradient>
          </TouchableOpacity>
          <View style={dynamicStyles.titleContainer}>
            <Text style={dynamicStyles.title} numberOfLines={1}>
              {(crop as string).charAt(0).toUpperCase() +
                (crop as string).slice(1)}
            </Text>
          </View>
          <View style={dynamicStyles.placeholder} />
        </Animated.View>
      </LinearGradient>

      <ScrollView
        style={dynamicStyles.container}
        contentContainerStyle={[
          dynamicStyles.contentContainer,
          { paddingBottom: scale(40, width) },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Crop Image Banner */}
        <Animated.View
          style={[
            dynamicStyles.imageBanner,
            {
              opacity: fadeAnim,
              transform: [{ scale: scaleAnim }],
            },
          ]}
        >
          <Image
            source={{ uri: data.image }}
            style={dynamicStyles.cropImage}
            resizeMode="cover"
          />
          <LinearGradient
            colors={["transparent", "rgba(0,0,0,0.7)"] as [string, string]}
            style={dynamicStyles.imageOverlay}
          >
            <View style={dynamicStyles.iconContainer}>
              <LinearGradient
                colors={getCropColors()}
                style={dynamicStyles.cropIconBg}
              >
                <MaterialCommunityIcons
                  name={getCropIcon()}
                  size={moderateScale(40, 0.2, width)}
                  color="#fff"
                />
              </LinearGradient>
              <Text style={dynamicStyles.cropName}>
                {(crop as string).charAt(0).toUpperCase() +
                  (crop as string).slice(1)}
              </Text>
            </View>
          </LinearGradient>
        </Animated.View>

        {/* Info Cards */}
        <Animated.View
          style={[
            dynamicStyles.card,
            {
              opacity: fadeAnim,
              transform: [{ scale: scaleAnim }],
            },
          ]}
        >
          <View style={dynamicStyles.cardHeader}>
            <LinearGradient
              colors={["#4CAF50", "#2E7D32"] as [string, string]}
              style={dynamicStyles.cardHeaderIcon}
            >
              <MaterialCommunityIcons
                name="information"
                size={20}
                color="#fff"
              />
            </LinearGradient>
            <Text style={dynamicStyles.cardTitle}>Basic Information</Text>
          </View>

          <View style={dynamicStyles.infoRow}>
            <LinearGradient
              colors={["#e8f5e9", "#c8e6c9"] as [string, string]}
              style={dynamicStyles.infoIconBg}
            >
              <MaterialCommunityIcons
                name="calendar-month"
                size={moderateScale(18, 0.2, width)}
                color="#4caf50"
              />
            </LinearGradient>
            <View style={dynamicStyles.infoTextContainer}>
              <Text style={dynamicStyles.label}>Season</Text>
              <Text style={dynamicStyles.value}>{data.season}</Text>
            </View>
          </View>

          <View style={dynamicStyles.divider} />

          <View style={dynamicStyles.infoRow}>
            <LinearGradient
              colors={["#e8f5e9", "#c8e6c9"] as [string, string]}
              style={dynamicStyles.infoIconBg}
            >
              <MaterialCommunityIcons
                name="weather-sunny"
                size={moderateScale(18, 0.2, width)}
                color="#4caf50"
              />
            </LinearGradient>
            <View style={dynamicStyles.infoTextContainer}>
              <Text style={dynamicStyles.label}>Temperature</Text>
              <Text style={dynamicStyles.value}>{data.temperature}</Text>
            </View>
          </View>

          <View style={dynamicStyles.divider} />

          <View style={dynamicStyles.infoRow}>
            <LinearGradient
              colors={["#e8f5e9", "#c8e6c9"] as [string, string]}
              style={dynamicStyles.infoIconBg}
            >
              <MaterialCommunityIcons
                name="weather-rainy"
                size={moderateScale(18, 0.2, width)}
                color="#4caf50"
              />
            </LinearGradient>
            <View style={dynamicStyles.infoTextContainer}>
              <Text style={dynamicStyles.label}>Rainfall</Text>
              <Text style={dynamicStyles.value}>{data.rainfall}</Text>
            </View>
          </View>

          <View style={dynamicStyles.divider} />

          <View style={dynamicStyles.infoRow}>
            <LinearGradient
              colors={["#e8f5e9", "#c8e6c9"] as [string, string]}
              style={dynamicStyles.infoIconBg}
            >
              <MaterialCommunityIcons
                name="clock-outline"
                size={moderateScale(18, 0.2, width)}
                color="#4caf50"
              />
            </LinearGradient>
            <View style={dynamicStyles.infoTextContainer}>
              <Text style={dynamicStyles.label}>Growing Duration</Text>
              <Text style={dynamicStyles.value}>{data.duration}</Text>
            </View>
          </View>
        </Animated.View>

        {/* Soil and Fertilizer Card */}
        <Animated.View
          style={[
            dynamicStyles.card,
            {
              opacity: fadeAnim,
              transform: [{ scale: scaleAnim }],
            },
          ]}
        >
          <View style={dynamicStyles.cardHeader}>
            <LinearGradient
              colors={["#FF9800", "#F57C00"] as [string, string]}
              style={dynamicStyles.cardHeaderIcon}
            >
              <MaterialCommunityIcons name="terrain" size={20} color="#fff" />
            </LinearGradient>
            <Text style={dynamicStyles.cardTitle}>Soil & Fertilizer</Text>
          </View>

          <View style={dynamicStyles.infoRow}>
            <LinearGradient
              colors={["#fff3e0", "#ffe0b2"] as [string, string]}
              style={dynamicStyles.infoIconBgOrange}
            >
              <MaterialCommunityIcons
                name="terrain"
                size={moderateScale(18, 0.2, width)}
                color="#ff9800"
              />
            </LinearGradient>
            <View style={dynamicStyles.infoTextContainer}>
              <Text style={dynamicStyles.label}>Soil Type</Text>
              <Text style={dynamicStyles.value}>{data.soil}</Text>
            </View>
          </View>

          <View style={dynamicStyles.divider} />

          <View style={dynamicStyles.infoRow}>
            <LinearGradient
              colors={["#fff3e0", "#ffe0b2"] as [string, string]}
              style={dynamicStyles.infoIconBgOrange}
            >
              <MaterialCommunityIcons
                name="water"
                size={moderateScale(18, 0.2, width)}
                color="#ff9800"
              />
            </LinearGradient>
            <View style={dynamicStyles.infoTextContainer}>
              <Text style={dynamicStyles.label}>Water Requirement</Text>
              <Text style={dynamicStyles.value}>{data.water}</Text>
            </View>
          </View>

          <View style={dynamicStyles.divider} />

          <View style={dynamicStyles.infoRow}>
            <LinearGradient
              colors={["#fff3e0", "#ffe0b2"] as [string, string]}
              style={dynamicStyles.infoIconBgOrange}
            >
              <MaterialCommunityIcons
                name="flask"
                size={moderateScale(18, 0.2, width)}
                color="#ff9800"
              />
            </LinearGradient>
            <View style={dynamicStyles.infoTextContainer}>
              <Text style={dynamicStyles.label}>Fertilizer</Text>
              <Text style={dynamicStyles.value}>{data.fertilizer}</Text>
            </View>
          </View>
        </Animated.View>

        {/* Farming Tips Card */}
        <Animated.View
          style={[
            dynamicStyles.tipsCard,
            {
              opacity: fadeAnim,
              transform: [{ scale: scaleAnim }],
            },
          ]}
        >
          <LinearGradient
            colors={["#e8eaf6", "#c5cae9"] as [string, string]}
            style={dynamicStyles.tipsCardGradient}
          >
            <View style={dynamicStyles.cardHeader}>
              <LinearGradient
                colors={["#3F51B5", "#283593"] as [string, string]}
                style={dynamicStyles.cardHeaderIcon}
              >
                <MaterialCommunityIcons
                  name="lightbulb"
                  size={20}
                  color="#fff"
                />
              </LinearGradient>
              <Text style={dynamicStyles.tipsCardTitle}>Farming Tips</Text>
            </View>
            {data.tips.map((tip: string, index: number) => (
              <Animated.View
                key={index}
                style={[
                  dynamicStyles.tipRow,
                  {
                    opacity: fadeAnim,
                  },
                ]}
              >
                <LinearGradient
                  colors={["#3F51B5", "#283593"] as [string, string]}
                  style={dynamicStyles.tipNumberContainer}
                >
                  <Text style={dynamicStyles.tipNumber}>{index + 1}</Text>
                </LinearGradient>
                <Text style={dynamicStyles.tipText}>{tip}</Text>
              </Animated.View>
            ))}
          </LinearGradient>
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}

const getStyles = (width: number) =>
  StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: "#f0faf4",
    },
    container: {
      flex: 1,
    },
    contentContainer: {
      paddingBottom: scale(20, width),
    },
    emptyContainer: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      backgroundColor: "#f0faf4",
    },
    emptyIconBg: {
      width: scale(100, width),
      height: scale(100, width),
      borderRadius: scale(50, width),
      justifyContent: "center",
      alignItems: "center",
      marginBottom: scale(20, width),
    },
    emptyText: {
      marginTop: scale(12, width),
      fontSize: moderateScale(18, 0.3, width),
      color: "#1b5e20",
      fontWeight: "700",
    },
    emptySubtext: {
      fontSize: moderateScale(14, 0.3, width),
      color: "#8b9a8b",
      marginTop: 4,
      textAlign: "center",
    },
    // Header
    headerWrapper: {
      borderBottomLeftRadius: 24,
      borderBottomRightRadius: 24,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.1,
      shadowRadius: 8,
      elevation: 5,
    },
    header: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingHorizontal: scale(16, width),
      paddingVertical: scale(20, width),
    },
    backButton: {
      width: scale(40, width),
      height: scale(40, width),
      borderRadius: scale(20, width),
      overflow: "hidden",
    },
    backButtonGradient: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
    },
    titleContainer: {
      flex: 1,
      alignItems: "center",
    },
    placeholder: {
      width: scale(40, width),
    },
    title: {
      fontSize: moderateScale(24, 0.4, width),
      fontWeight: "800",
      color: "#ffffff",
      letterSpacing: -0.5,
    },
    // Image Banner
    imageBanner: {
      marginTop: -10,
      marginHorizontal: scale(16, width),
      borderRadius: moderateScale(24, 0.2, width),
      overflow: "hidden",
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.15,
      shadowRadius: 12,
      elevation: 6,
    },
    cropImage: {
      width: "100%",
      height: scale(200, width),
    },
    imageOverlay: {
      position: "absolute",
      bottom: 0,
      left: 0,
      right: 0,
      height: "50%",
      justifyContent: "flex-end",
      padding: scale(16, width),
    },
    iconContainer: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
    },
    cropIconBg: {
      width: scale(56, width),
      height: scale(56, width),
      borderRadius: scale(28, width),
      justifyContent: "center",
      alignItems: "center",
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.2,
      shadowRadius: 4,
      elevation: 3,
    },
    cropName: {
      fontSize: moderateScale(24, 0.4, width),
      fontWeight: "800",
      color: "#fff",
      textShadowColor: "rgba(0,0,0,0.3)",
      textShadowOffset: { width: 1, height: 1 },
      textShadowRadius: 3,
    },
    // Cards
    card: {
      backgroundColor: "#ffffff",
      borderRadius: moderateScale(20, 0.2, width),
      padding: scale(18, width),
      marginHorizontal: scale(16, width),
      marginBottom: scale(16, width),
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.06,
      shadowRadius: 10,
      elevation: 4,
      borderWidth: 1,
      borderColor: "#e8f5e9",
    },
    cardHeader: {
      flexDirection: "row",
      alignItems: "center",
      marginBottom: scale(16, width),
      gap: 10,
    },
    cardHeaderIcon: {
      width: scale(36, width),
      height: scale(36, width),
      borderRadius: scale(18, width),
      justifyContent: "center",
      alignItems: "center",
    },
    cardTitle: {
      fontSize: moderateScale(17, 0.3, width),
      fontWeight: "700",
      color: "#1b3b1b",
    },
    infoRow: {
      flexDirection: "row",
      alignItems: "center",
    },
    infoIconBg: {
      width: scale(40, width),
      height: scale(40, width),
      borderRadius: scale(20, width),
      justifyContent: "center",
      alignItems: "center",
    },
    infoIconBgOrange: {
      width: scale(40, width),
      height: scale(40, width),
      borderRadius: scale(20, width),
      justifyContent: "center",
      alignItems: "center",
    },
    infoTextContainer: {
      marginLeft: scale(14, width),
      flex: 1,
    },
    label: {
      fontSize: moderateScale(12, 0.3, width),
      color: "#8b9a8b",
      marginBottom: 2,
      fontWeight: "500",
    },
    value: {
      fontSize: moderateScale(15, 0.3, width),
      fontWeight: "600",
      color: "#1b3b1b",
    },
    divider: {
      height: 1,
      backgroundColor: "#e0f2e0",
      marginVertical: scale(12, width),
    },
    // Tips Card
    tipsCard: {
      marginHorizontal: scale(16, width),
      marginBottom: scale(20, width),
      borderRadius: moderateScale(20, 0.2, width),
      overflow: "hidden",
      shadowColor: "#3F51B5",
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.15,
      shadowRadius: 10,
      elevation: 5,
    },
    tipsCardGradient: {
      padding: scale(18, width),
    },
    tipsCardTitle: {
      fontSize: moderateScale(17, 0.3, width),
      fontWeight: "700",
      color: "#283593",
    },
    tipRow: {
      flexDirection: "row",
      alignItems: "flex-start",
      marginBottom: scale(12, width),
      gap: 12,
    },
    tipNumberContainer: {
      width: scale(26, width),
      height: scale(26, width),
      borderRadius: scale(13, width),
      justifyContent: "center",
      alignItems: "center",
    },
    tipNumber: {
      color: "#fff",
      fontWeight: "800",
      fontSize: moderateScale(11, 0.2, width),
    },
    tipText: {
      flex: 1,
      color: "#1b3b1b",
      lineHeight: moderateScale(20, 0.3, width),
      fontSize: moderateScale(13, 0.3, width),
    },
  });
