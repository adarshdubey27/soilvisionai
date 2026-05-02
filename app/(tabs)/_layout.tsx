import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { Platform, useWindowDimensions } from "react-native";

/* ---------- Responsive Helpers ---------- */

const scale = (size: number, width: number) => (width / 375) * size;

export default function TabLayout() {
  const { width } = useWindowDimensions();

  /* ---------- Breakpoints ---------- */

  const isSmall = width < 360;
  const isTablet = width >= 768;

  /* ---------- Sizes ---------- */

  const tabHeight = isSmall ? 60 : isTablet ? 85 : 70;
  const iconSize = isSmall ? 22 : isTablet ? 28 : 24;
  const labelSize = isSmall ? 10 : 11;

  const radius = Math.min(scale(36, width), width * 0.08);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,

        tabBarActiveTintColor: "#1b5e20",
        tabBarInactiveTintColor: "#8b9a8b",

        tabBarStyle: {
          backgroundColor: "#ffffff",

          height: tabHeight,

          borderTopLeftRadius: radius,
          borderTopRightRadius: radius,

          borderTopWidth: 0,

          paddingTop: 6,
          paddingBottom: Platform.OS === "ios" ? 20 : 10,

          shadowColor: "#000",
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.06,
          shadowRadius: 10,
          elevation: 8,

          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
        },

        tabBarLabelStyle: {
          fontSize: labelSize,
          fontWeight: "600",
        },
      }}
    >
      {/* HOME */}
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
          tabBarIcon: ({ color }) => (
            <MaterialCommunityIcons name="home" size={iconSize} color={color} />
          ),
        }}
      />

      {/* ANALYSIS */}
      <Tabs.Screen
        name="analysis"
        options={{
          title: "Analysis",
          tabBarIcon: ({ color }) => (
            <MaterialCommunityIcons
              name="flask"
              size={iconSize}
              color={color}
            />
          ),
        }}
      />

      {/* HISTORY */}
      <Tabs.Screen
        name="history"
        options={{
          title: "History",
          tabBarIcon: ({ color }) => (
            <MaterialCommunityIcons
              name="history"
              size={iconSize}
              color={color}
            />
          ),
        }}
      />

      {/* PROFILE */}
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          tabBarIcon: ({ color }) => (
            <MaterialCommunityIcons
              name="account"
              size={iconSize}
              color={color}
            />
          ),
        }}
      />
    </Tabs>
  );
}
