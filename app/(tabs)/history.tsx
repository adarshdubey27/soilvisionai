import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Animated,
  FlatList,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";

import { auth } from "../../services/firebase";
import {
  clearHistory,
  deletePrediction,
  getHistory,
  getPredictionCount,
} from "../../services/history";

// Responsive scaling (base design width = 375)
const scale = (size: number, width: number) => (width / 375) * size;
const moderateScale = (size: number, factor = 0.5, width: number) =>
  size + (scale(size, width) - size) * factor;

export default function HistoryScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();

  const [predictions, setPredictions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [predictionCount, setPredictionCount] = useState(0);

  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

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
    ]).start();
  }, []);

  const loadHistory = async () => {
    try {
      const stored = await getHistory();
      setPredictions(stored.reverse()); // Show latest first
      const count = await getPredictionCount();
      setPredictionCount(count);
    } catch (error) {
      console.log("History fetch error:", error);
      Alert.alert("Error", "Failed to load history");
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadHistory();
    setRefreshing(false);
  };

  const handleClearHistory = () => {
    Alert.alert(
      "Clear History",
      "Are you sure you want to clear all analysis history? This action cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Clear All",
          style: "destructive",
          onPress: async () => {
            await clearHistory();
            setPredictions([]);
            setPredictionCount(0);
            Alert.alert("Success", "History cleared successfully");
          },
        },
      ],
    );
  };

  const handleDeleteItem = (index: number, cropName: string) => {
    Alert.alert(
      "Delete Record",
      `Are you sure you want to delete ${cropName} analysis?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            await deletePrediction(index);
            await loadHistory();
            Alert.alert("Success", "Record deleted successfully");
          },
        },
      ],
    );
  };

  useEffect(() => {
    const init = async () => {
      const user = auth.currentUser;
      if (!user) {
        router.replace("/login");
        return;
      }
      await loadHistory();
      setLoading(false);
    };
    init();
  }, [router]);

  const dynamicStyles = getStyles(width);

  const formatDate = (dateString: string) => {
    if (!dateString) return "Unknown date";

    try {
      const date = new Date(dateString);

      // Check if date is valid
      if (isNaN(date.getTime())) {
        return "Recent";
      }

      const now = new Date();
      const diffTime = Math.abs(now.getTime() - date.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays === 0) return "Today";
      if (diffDays === 1) return "Yesterday";
      if (diffDays < 7) return `${diffDays} days ago`;
      if (diffDays < 30)
        return `${Math.floor(diffDays / 7)} week${Math.floor(diffDays / 7) > 1 ? "s" : ""} ago`;

      return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    } catch (error) {
      console.log("Date parsing error:", error);
      return "Recent";
    }
  };

  const getCropIcon = (crop: string) => {
    const cropLower = crop?.toLowerCase() || "";
    if (cropLower.includes("rice")) return "rice";
    if (cropLower.includes("wheat")) return "grain";
    if (cropLower.includes("maize") || cropLower.includes("corn"))
      return "corn";
    if (cropLower.includes("mango")) return "fruit-cherries";
    if (cropLower.includes("cotton")) return "tshirt-crew";
    if (cropLower.includes("sugarcane")) return "leaf";
    return "sprout";
  };

  const getCropColor = (crop: string) => {
    const cropLower = crop?.toLowerCase() || "";
    if (cropLower.includes("rice")) return "#4CAF50";
    if (cropLower.includes("wheat")) return "#FFC107";
    if (cropLower.includes("maize")) return "#FF9800";
    if (cropLower.includes("mango")) return "#FF5722";
    if (cropLower.includes("cotton")) return "#2196F3";
    if (cropLower.includes("sugarcane")) return "#8BC34A";
    return "#2e7d32";
  };

  if (loading) {
    return (
      <LinearGradient
        colors={["#f0faf4", "#e8f5e9"]}
        style={dynamicStyles.loader}
      >
        <StatusBar barStyle="dark-content" backgroundColor="#f0faf4" />
        <ActivityIndicator size="large" color="#2e7d32" />
        <Text style={dynamicStyles.loaderText}>Loading history...</Text>
      </LinearGradient>
    );
  }

  return (
    <SafeAreaView style={dynamicStyles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#f0faf4" />

      {/* Large Top Spacer - pushes header significantly downward */}
      <View style={dynamicStyles.topSpacer} />

      {/* Header with Gradient */}
      <LinearGradient
        colors={["#f0faf4", "#e8f5e9"]}
        style={dynamicStyles.headerWrapper}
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
          <View style={dynamicStyles.titleContainer}>
            <LinearGradient
              colors={["#4CAF50", "#2E7D32"]}
              style={dynamicStyles.titleIconBg}
            >
              <MaterialCommunityIcons
                name="history"
                size={moderateScale(24, 0.3, width)}
                color="#fff"
              />
            </LinearGradient>
            <View>
              <Text style={dynamicStyles.title}>History</Text>
              <Text style={dynamicStyles.subtitle}>
                {predictionCount}{" "}
                {predictionCount === 1 ? "analysis" : "analyses"} recorded
              </Text>
            </View>
          </View>

          {predictions.length > 0 && (
            <TouchableOpacity
              style={dynamicStyles.clearButton}
              onPress={handleClearHistory}
              activeOpacity={0.7}
            >
              <LinearGradient
                colors={["#ffebee", "#ffcdd2"]}
                style={dynamicStyles.clearButtonGradient}
              >
                <MaterialCommunityIcons
                  name="delete-outline"
                  size={22}
                  color="#f44336"
                />
              </LinearGradient>
            </TouchableOpacity>
          )}
        </Animated.View>
      </LinearGradient>

      {predictions.length === 0 ? (
        <Animated.View
          style={[
            dynamicStyles.emptyState,
            {
              opacity: fadeAnim,
              transform: [
                {
                  scale: slideAnim.interpolate({
                    inputRange: [0, 30],
                    outputRange: [0.9, 1],
                  }),
                },
              ],
            },
          ]}
        >
          <LinearGradient
            colors={["#e8f5e9", "#c8e6c9"]}
            style={dynamicStyles.emptyIconBg}
          >
            <MaterialCommunityIcons
              name="leaf-off"
              size={moderateScale(48, 0.3, width)}
              color="#4caf50"
            />
          </LinearGradient>
          <Text style={dynamicStyles.emptyText}>No analyses yet</Text>
          <Text style={dynamicStyles.emptySubtext}>
            Your analyzed crops will appear here
          </Text>
          <TouchableOpacity
            style={dynamicStyles.startButton}
            onPress={() => router.push("/analysis")}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={["#4CAF50", "#2E7D32"]}
              style={dynamicStyles.startButtonGradient}
            >
              <MaterialCommunityIcons name="leaf" size={18} color="#fff" />
              <Text style={dynamicStyles.startButtonText}>Start Analysis</Text>
            </LinearGradient>
          </TouchableOpacity>
        </Animated.View>
      ) : (
        <FlatList
          data={predictions}
          keyExtractor={(item, index) => `${item.date}-${index}-${item.crop}`}
          contentContainerStyle={dynamicStyles.listContainer}
          showsVerticalScrollIndicator={false}
          refreshing={refreshing}
          onRefresh={handleRefresh}
          renderItem={({ item, index }) => (
            <Animated.View
              style={[
                dynamicStyles.card,
                {
                  opacity: fadeAnim,
                  transform: [
                    {
                      translateX: fadeAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [50, 0],
                      }),
                    },
                  ],
                },
              ]}
            >
              <LinearGradient
                colors={["#ffffff", "#fafdfa"]}
                style={dynamicStyles.cardContent}
              >
                <View style={dynamicStyles.cardLeft}>
                  <LinearGradient
                    colors={[
                      getCropColor(item.crop),
                      getCropColor(item.crop) + "cc",
                    ]}
                    style={dynamicStyles.cropIconBg}
                  >
                    <MaterialCommunityIcons
                      name={getCropIcon(item.crop)}
                      size={moderateScale(26, 0.2, width)}
                      color="#fff"
                    />
                  </LinearGradient>
                  <View style={dynamicStyles.cardTextContainer}>
                    <Text style={dynamicStyles.cropName}>
                      {item.crop
                        ? item.crop.charAt(0).toUpperCase() + item.crop.slice(1)
                        : "Unknown Crop"}
                    </Text>
                    <View style={dynamicStyles.dateContainer}>
                      <MaterialCommunityIcons
                        name="calendar"
                        size={12}
                        color="#8b9a8b"
                      />
                      <Text style={dynamicStyles.date}>
                        {formatDate(item.date)}
                      </Text>
                    </View>
                    {item.confidence && (
                      <View style={dynamicStyles.confidenceContainer}>
                        <View style={dynamicStyles.confidenceBar}>
                          <View
                            style={[
                              dynamicStyles.confidenceFill,
                              { width: `${item.confidence}%` },
                            ]}
                          />
                        </View>
                        <Text style={dynamicStyles.confidenceText}>
                          {item.confidence}% confidence
                        </Text>
                      </View>
                    )}
                    {item.soilData && (
                      <View style={dynamicStyles.soilDataContainer}>
                        <View style={dynamicStyles.soilDataRow}>
                          <MaterialCommunityIcons
                            name="test-tube"
                            size={10}
                            color="#8b9a8b"
                          />
                          <Text style={dynamicStyles.soilDataText}>
                            N:{item.soilData?.nitrogen || "N/A"} P:
                            {item.soilData?.phosphorus || "N/A"} K:
                            {item.soilData?.potassium || "N/A"}
                          </Text>
                        </View>
                      </View>
                    )}
                  </View>
                </View>
                <View style={dynamicStyles.actionButtons}>
                  <TouchableOpacity
                    onPress={() =>
                      router.push(`/cropDetails?crop=${item.crop}`)
                    }
                    style={dynamicStyles.viewButton}
                    activeOpacity={0.7}
                  >
                    <LinearGradient
                      colors={["#e8f5e9", "#c8e6c9"]}
                      style={dynamicStyles.viewButtonGradient}
                    >
                      <MaterialCommunityIcons
                        name="arrow-right"
                        size={moderateScale(20, 0.2, width)}
                        color="#2e7d32"
                      />
                    </LinearGradient>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => handleDeleteItem(index, item.crop)}
                    style={dynamicStyles.deleteButton}
                    activeOpacity={0.7}
                  >
                    <LinearGradient
                      colors={["#ffebee", "#ffcdd2"]}
                      style={dynamicStyles.deleteButtonGradient}
                    >
                      <MaterialCommunityIcons
                        name="delete"
                        size={moderateScale(18, 0.2, width)}
                        color="#f44336"
                      />
                    </LinearGradient>
                  </TouchableOpacity>
                </View>
              </LinearGradient>
            </Animated.View>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const getStyles = (width: number) =>
  StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: "#f0faf4",
    },
    topSpacer: {
      height: 30,
    },
    loader: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
    },
    loaderText: {
      marginTop: scale(12, width),
      fontSize: moderateScale(15, 0.3, width),
      color: "#2e7d32",
      fontWeight: "500",
    },
    headerWrapper: {
      borderBottomLeftRadius: 24,
      borderBottomRightRadius: 24,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.04,
      shadowRadius: 6,
      elevation: 3,
      marginBottom: 8,
    },
    header: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingHorizontal: scale(20, width),
      paddingVertical: scale(16, width),
    },
    titleContainer: {
      flexDirection: "row",
      alignItems: "center",
      flex: 1,
      gap: 12,
    },
    titleIconBg: {
      width: scale(44, width),
      height: scale(44, width),
      borderRadius: scale(22, width),
      justifyContent: "center",
      alignItems: "center",
      shadowColor: "#4CAF50",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.2,
      shadowRadius: 4,
      elevation: 3,
    },
    title: {
      fontSize: moderateScale(28, 0.4, width),
      fontWeight: "800",
      color: "#1b5e20",
      letterSpacing: -0.5,
    },
    subtitle: {
      fontSize: moderateScale(13, 0.3, width),
      color: "#4caf50",
      marginTop: 2,
      fontWeight: "500",
    },
    clearButton: {
      width: scale(42, width),
      height: scale(42, width),
      borderRadius: scale(21, width),
      overflow: "hidden",
    },
    clearButtonGradient: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
    },
    listContainer: {
      padding: scale(18, width),
      paddingBottom: scale(100, width),
    },
    card: {
      marginBottom: scale(12, width),
      borderRadius: moderateScale(20, 0.2, width),
      shadowColor: "#1b5e20",
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.08,
      shadowRadius: 10,
      elevation: 4,
    },
    cardContent: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      padding: scale(14, width),
      borderRadius: moderateScale(20, 0.2, width),
    },
    cardLeft: {
      flexDirection: "row",
      alignItems: "center",
      flex: 1,
    },
    cropIconBg: {
      width: scale(50, width),
      height: scale(50, width),
      borderRadius: scale(25, width),
      justifyContent: "center",
      alignItems: "center",
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 2,
    },
    cardTextContainer: {
      flex: 1,
      marginLeft: scale(14, width),
    },
    cropName: {
      fontSize: moderateScale(17, 0.3, width),
      fontWeight: "700",
      color: "#1b3b1b",
      marginBottom: 4,
    },
    dateContainer: {
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
      marginBottom: 4,
    },
    date: {
      fontSize: moderateScale(12, 0.3, width),
      color: "#8b9a8b",
    },
    confidenceContainer: {
      marginTop: 2,
    },
    confidenceBar: {
      height: 4,
      backgroundColor: "#e8ecef",
      borderRadius: 2,
      overflow: "hidden",
      marginBottom: 2,
      width: "80%",
    },
    confidenceFill: {
      height: "100%",
      backgroundColor: "#4caf50",
      borderRadius: 2,
    },
    confidenceText: {
      fontSize: moderateScale(10, 0.3, width),
      color: "#4caf50",
      fontWeight: "600",
    },
    soilDataContainer: {
      marginTop: 4,
    },
    soilDataRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
    },
    soilDataText: {
      fontSize: moderateScale(10, 0.3, width),
      color: "#8b9a8b",
    },
    actionButtons: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
    },
    viewButton: {
      width: scale(38, width),
      height: scale(38, width),
      borderRadius: scale(19, width),
      overflow: "hidden",
    },
    viewButtonGradient: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
    },
    deleteButton: {
      width: scale(38, width),
      height: scale(38, width),
      borderRadius: scale(19, width),
      overflow: "hidden",
    },
    deleteButtonGradient: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
    },
    emptyState: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      paddingHorizontal: scale(20, width),
    },
    emptyIconBg: {
      width: scale(100, width),
      height: scale(100, width),
      borderRadius: scale(50, width),
      justifyContent: "center",
      alignItems: "center",
      marginBottom: scale(24, width),
    },
    emptyText: {
      fontSize: moderateScale(20, 0.3, width),
      fontWeight: "700",
      color: "#1b5e20",
      marginTop: scale(16, width),
    },
    emptySubtext: {
      fontSize: moderateScale(14, 0.3, width),
      color: "#8b9a8b",
      marginTop: 4,
      textAlign: "center",
    },
    startButton: {
      marginTop: scale(24, width),
      borderRadius: moderateScale(30, 0.2, width),
      overflow: "hidden",
      shadowColor: "#4CAF50",
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 8,
      elevation: 5,
    },
    startButtonGradient: {
      flexDirection: "row",
      alignItems: "center",
      paddingHorizontal: scale(24, width),
      paddingVertical: scale(12, width),
      gap: 8,
    },
    startButtonText: {
      color: "#fff",
      fontSize: moderateScale(15, 0.3, width),
      fontWeight: "700",
    },
  });
