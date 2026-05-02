import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";

import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "../../services/firebase";

// Responsive scaling helpers (based on 375 design width)
const scale = (size: number, width: number) => (width / 375) * size;
const moderateScale = (size: number, factor = 0.5, width: number) =>
  size + (scale(size, width) - size) * factor;

export default function ProfileScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();

  const [userData, setUserData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadProfile = async () => {
      const user = auth.currentUser;
      if (!user) {
        router.replace("/login");
        return;
      }
      try {
        const docRef = doc(db, "users", user.uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setUserData(docSnap.data());
        }
      } catch (error) {
        console.log("Profile error:", error);
      }
      setLoading(false);
    };
    loadProfile();
  }, []);

  const logout = async () => {
    Alert.alert("Logout", "Are you sure you want to logout?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Logout",
        style: "destructive",
        onPress: async () => {
          await auth.signOut();
          router.replace("/login");
        },
      },
    ]);
  };

  const dynamicStyles = getStyles(width);

  if (loading) {
    return (
      <LinearGradient
        colors={["#f0faf4", "#e8f5e9"]}
        style={dynamicStyles.loader}
      >
        <StatusBar barStyle="dark-content" backgroundColor="#f0faf4" />
        <ActivityIndicator size="large" color="#2e7d32" />
        <Text style={dynamicStyles.loaderText}>Loading profile...</Text>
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
        <View style={dynamicStyles.header}>
          <View style={dynamicStyles.titleContainer}>
            <LinearGradient
              colors={["#4CAF50", "#2E7D32"]}
              style={dynamicStyles.titleIconBg}
            >
              <MaterialCommunityIcons
                name="account"
                size={moderateScale(24, 0.3, width)}
                color="#fff"
              />
            </LinearGradient>
            <View>
              <Text style={dynamicStyles.title}>Profile</Text>
              <Text style={dynamicStyles.subtitle}>Manage your account</Text>
            </View>
          </View>
          <TouchableOpacity
            style={dynamicStyles.logoutButton}
            onPress={logout}
            activeOpacity={0.7}
          >
            <LinearGradient
              colors={["#ffebee", "#ffcdd2"]}
              style={dynamicStyles.logoutGradient}
            >
              <MaterialCommunityIcons name="logout" size={18} color="#d32f2f" />
              <Text style={dynamicStyles.logoutText}>Logout</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <ScrollView
        style={dynamicStyles.container}
        contentContainerStyle={[
          dynamicStyles.contentContainer,
          { paddingBottom: scale(100, width) },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {userData ? (
          <>
            {/* Profile Avatar & Name */}
            <View style={dynamicStyles.avatarSection}>
              <LinearGradient
                colors={["#e8f5e9", "#c8e6c9"]}
                style={dynamicStyles.avatarBorder}
              >
                <LinearGradient
                  colors={["#4CAF50", "#2E7D32"]}
                  style={dynamicStyles.avatarCircle}
                >
                  <Text style={dynamicStyles.avatarText}>
                    {userData.name
                      ? userData.name.charAt(0).toUpperCase()
                      : "F"}
                  </Text>
                </LinearGradient>
              </LinearGradient>
              <Text style={dynamicStyles.userName}>
                {userData.name || "Farmer"}
              </Text>
              <View style={dynamicStyles.userRoleBadge}>
                <MaterialCommunityIcons name="leaf" size={14} color="#4caf50" />
                <Text style={dynamicStyles.userRole}>Verified Farmer</Text>
              </View>
            </View>

            {/* Stats Cards */}
            <View style={dynamicStyles.statsRow}>
              <LinearGradient
                colors={["#ffffff", "#fafdfa"]}
                style={dynamicStyles.statCard}
              >
                <MaterialCommunityIcons
                  name="sprout"
                  size={24}
                  color="#4CAF50"
                />
                <Text style={dynamicStyles.statNumber}>12</Text>
                <Text style={dynamicStyles.statLabel}>Analyses</Text>
              </LinearGradient>
              <LinearGradient
                colors={["#ffffff", "#fafdfa"]}
                style={dynamicStyles.statCard}
              >
                <MaterialCommunityIcons
                  name="calendar-check"
                  size={24}
                  color="#FF9800"
                />
                <Text style={dynamicStyles.statNumber}>5</Text>
                <Text style={dynamicStyles.statLabel}>This Month</Text>
              </LinearGradient>
              <LinearGradient
                colors={["#ffffff", "#fafdfa"]}
                style={dynamicStyles.statCard}
              >
                <MaterialCommunityIcons
                  name="trophy"
                  size={24}
                  color="#FFC107"
                />
                <Text style={dynamicStyles.statNumber}>85%</Text>
                <Text style={dynamicStyles.statLabel}>Success Rate</Text>
              </LinearGradient>
            </View>

            {/* Details Card */}
            <LinearGradient
              colors={["#ffffff", "#fafdfa"]}
              style={dynamicStyles.card}
            >
              <View style={dynamicStyles.cardHeader}>
                <MaterialCommunityIcons
                  name="account-details"
                  size={22}
                  color="#4CAF50"
                />
                <Text style={dynamicStyles.sectionTitle}>
                  Personal Information
                </Text>
              </View>

              <View style={dynamicStyles.infoRow}>
                <LinearGradient
                  colors={["#e8f5e9", "#c8e6c9"]}
                  style={dynamicStyles.infoIconBg}
                >
                  <MaterialCommunityIcons
                    name="email"
                    size={moderateScale(18, 0.2, width)}
                    color="#4CAF50"
                  />
                </LinearGradient>
                <View style={dynamicStyles.infoTextContainer}>
                  <Text style={dynamicStyles.label}>Email Address</Text>
                  <Text style={dynamicStyles.value}>{userData.email}</Text>
                </View>
              </View>

              <View style={dynamicStyles.divider} />

              <View style={dynamicStyles.infoRow}>
                <LinearGradient
                  colors={["#e8f5e9", "#c8e6c9"]}
                  style={dynamicStyles.infoIconBg}
                >
                  <MaterialCommunityIcons
                    name="map-marker"
                    size={moderateScale(18, 0.2, width)}
                    color="#4CAF50"
                  />
                </LinearGradient>
                <View style={dynamicStyles.infoTextContainer}>
                  <Text style={dynamicStyles.label}>Location</Text>
                  <Text style={dynamicStyles.value}>
                    {userData.location || "Not set"}
                  </Text>
                </View>
              </View>

              <View style={dynamicStyles.divider} />

              <View style={dynamicStyles.infoRow}>
                <LinearGradient
                  colors={["#e8f5e9", "#c8e6c9"]}
                  style={dynamicStyles.infoIconBg}
                >
                  <MaterialCommunityIcons
                    name="phone"
                    size={moderateScale(18, 0.2, width)}
                    color="#4CAF50"
                  />
                </LinearGradient>
                <View style={dynamicStyles.infoTextContainer}>
                  <Text style={dynamicStyles.label}>Phone Number</Text>
                  <Text style={dynamicStyles.value}>
                    {userData.phone || "Not provided"}
                  </Text>
                </View>
              </View>

              <View style={dynamicStyles.divider} />

              <View style={dynamicStyles.infoRow}>
                <LinearGradient
                  colors={["#e8f5e9", "#c8e6c9"]}
                  style={dynamicStyles.infoIconBg}
                >
                  <MaterialCommunityIcons
                    name="calendar"
                    size={moderateScale(18, 0.2, width)}
                    color="#4CAF50"
                  />
                </LinearGradient>
                <View style={dynamicStyles.infoTextContainer}>
                  <Text style={dynamicStyles.label}>Member Since</Text>
                  <Text style={dynamicStyles.value}>
                    {new Date().toLocaleDateString()}
                  </Text>
                </View>
              </View>
            </LinearGradient>

            {/* Action Buttons */}
            <TouchableOpacity
              style={dynamicStyles.actionButton}
              activeOpacity={0.85}
              onPress={() =>
                Alert.alert(
                  "Coming Soon",
                  "Edit profile feature will be available soon!",
                )
              }
            >
              <LinearGradient
                colors={["#4CAF50", "#2E7D32"]}
                style={dynamicStyles.editButtonGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                <MaterialCommunityIcons
                  name="pencil"
                  size={moderateScale(18, 0.2, width)}
                  color="#fff"
                />
                <Text style={dynamicStyles.actionButtonText}>Edit Profile</Text>
              </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity
              style={dynamicStyles.supportButton}
              activeOpacity={0.85}
              onPress={() =>
                Alert.alert(
                  "Support",
                  "Contact support: support@soilvision.com",
                )
              }
            >
              <LinearGradient
                colors={["#fff", "#fafdfa"]}
                style={dynamicStyles.supportButtonGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                <MaterialCommunityIcons
                  name="headphones"
                  size={moderateScale(18, 0.2, width)}
                  color="#4CAF50"
                />
                <Text style={dynamicStyles.supportButtonText}>Get Support</Text>
              </LinearGradient>
            </TouchableOpacity>
          </>
        ) : (
          <View style={dynamicStyles.emptyState}>
            <LinearGradient
              colors={["#e8f5e9", "#c8e6c9"]}
              style={dynamicStyles.emptyIconBg}
            >
              <MaterialCommunityIcons
                name="account-alert"
                size={moderateScale(48, 0.3, width)}
                color="#4caf50"
              />
            </LinearGradient>
            <Text style={dynamicStyles.emptyText}>No profile data found</Text>
            <Text style={dynamicStyles.emptySubtext}>
              Please complete your profile setup
            </Text>
          </View>
        )}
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
    topSpacer: {
      height: 30, // Increased from 10 to 30 for more downward positioning
    },
    container: {
      flex: 1,
    },
    contentContainer: {
      paddingHorizontal: scale(20, width),
      paddingTop: scale(10, width),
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

    // Header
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
    logoutButton: {
      borderRadius: moderateScale(20, 0.3, width),
      overflow: "hidden",
    },
    logoutGradient: {
      flexDirection: "row",
      alignItems: "center",
      paddingHorizontal: scale(16, width),
      paddingVertical: scale(8, width),
      gap: 6,
    },
    logoutText: {
      color: "#d32f2f",
      fontWeight: "700",
      fontSize: moderateScale(14, 0.3, width),
    },

    // Avatar section
    avatarSection: {
      alignItems: "center",
      marginBottom: scale(24, width),
    },
    avatarBorder: {
      width: scale(110, width),
      height: scale(110, width),
      borderRadius: scale(55, width),
      justifyContent: "center",
      alignItems: "center",
      marginBottom: scale(12, width),
    },
    avatarCircle: {
      width: scale(100, width),
      height: scale(100, width),
      borderRadius: scale(50, width),
      justifyContent: "center",
      alignItems: "center",
      shadowColor: "#4CAF50",
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.2,
      shadowRadius: 8,
      elevation: 5,
    },
    avatarText: {
      fontSize: moderateScale(40, 0.3, width),
      fontWeight: "800",
      color: "#fff",
    },
    userName: {
      fontSize: moderateScale(24, 0.3, width),
      fontWeight: "800",
      color: "#1b3b1b",
      marginTop: 8,
    },
    userRoleBadge: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: "#e8f5e9",
      paddingHorizontal: scale(12, width),
      paddingVertical: scale(4, width),
      borderRadius: scale(12, width),
      gap: 6,
      marginTop: 8,
    },
    userRole: {
      fontSize: moderateScale(12, 0.3, width),
      color: "#4caf50",
      fontWeight: "600",
    },

    // Stats Row
    statsRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      marginBottom: scale(20, width),
      gap: 10,
    },
    statCard: {
      flex: 1,
      alignItems: "center",
      padding: scale(12, width),
      borderRadius: moderateScale(16, 0.2, width),
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.04,
      shadowRadius: 6,
      elevation: 2,
      borderWidth: 1,
      borderColor: "#e8f5e9",
    },
    statNumber: {
      fontSize: moderateScale(20, 0.3, width),
      fontWeight: "800",
      color: "#1b5e20",
      marginTop: 6,
    },
    statLabel: {
      fontSize: moderateScale(11, 0.3, width),
      color: "#8b9a8b",
      marginTop: 2,
      fontWeight: "500",
    },

    // Card
    card: {
      borderRadius: moderateScale(20, 0.2, width),
      padding: scale(20, width),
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
      gap: 8,
      marginBottom: scale(16, width),
    },
    sectionTitle: {
      fontSize: moderateScale(16, 0.3, width),
      fontWeight: "700",
      color: "#2e3a2c",
    },
    infoRow: {
      flexDirection: "row",
      alignItems: "center",
      marginBottom: scale(4, width),
    },
    infoIconBg: {
      width: scale(36, width),
      height: scale(36, width),
      borderRadius: scale(18, width),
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

    // Action buttons
    actionButton: {
      borderRadius: moderateScale(18, 0.2, width),
      overflow: "hidden",
      marginBottom: scale(12, width),
      shadowColor: "#4CAF50",
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 8,
      elevation: 5,
    },
    editButtonGradient: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      paddingVertical: scale(16, width),
      gap: 8,
    },
    actionButtonText: {
      color: "#fff",
      fontSize: moderateScale(16, 0.3, width),
      fontWeight: "700",
      letterSpacing: 0.5,
    },
    supportButton: {
      borderRadius: moderateScale(18, 0.2, width),
      overflow: "hidden",
      marginBottom: scale(20, width),
      borderWidth: 1,
      borderColor: "#e8f5e9",
    },
    supportButtonGradient: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      paddingVertical: scale(14, width),
      gap: 8,
    },
    supportButtonText: {
      color: "#4caf50",
      fontSize: moderateScale(15, 0.3, width),
      fontWeight: "600",
    },

    // Empty state
    emptyState: {
      alignItems: "center",
      justifyContent: "center",
      marginTop: scale(60, width),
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
      fontSize: moderateScale(18, 0.3, width),
      fontWeight: "600",
      color: "#5a6b5a",
      marginTop: scale(16, width),
    },
    emptySubtext: {
      fontSize: moderateScale(14, 0.3, width),
      color: "#8b9a8b",
      marginTop: 4,
      textAlign: "center",
    },
  });
