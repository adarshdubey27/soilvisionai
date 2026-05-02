import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from "@react-navigation/native";

import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";

import { Platform, useWindowDimensions } from "react-native";

import "react-native-reanimated";

import { useColorScheme } from "@/hooks/use-color-scheme";

export const unstable_settings = {
  anchor: "(tabs)",
};

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const { width } = useWindowDimensions();

  /* ---------- Breakpoints ---------- */

  const isSmall = width < 360;
  const isTablet = width >= 768;

  /* ---------- Responsive Fonts ---------- */

  const headerFont = isSmall ? 16 : isTablet ? 20 : 18;

  /* ---------- Animations ---------- */

  const screenAnimation = width < 768 ? "slide_from_right" : "fade";

  const modalPresentation = isTablet ? "formSheet" : "modal";

  const modalAnimation =
    Platform.OS === "ios"
      ? isTablet
        ? "fade"
        : "slide_from_bottom"
      : "slide_from_right";

  return (
    <ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
      <Stack
        screenOptions={{
          headerStyle: {
            backgroundColor: colorScheme === "dark" ? "#1b5e20" : "#f0faf4",
          },

          headerTintColor: colorScheme === "dark" ? "#ffffff" : "#1b5e20",

          headerTitleStyle: {
            fontWeight: "700",
            fontSize: headerFont,
          },

          headerTitleAlign: "center",

          headerShadowVisible: false,

          animation: screenAnimation,
        }}
      >
        {/* TABS */}
        <Stack.Screen
          name="(tabs)"
          options={{
            headerShown: false,
          }}
        />

        {/* MODAL */}
        <Stack.Screen
          name="modal"
          options={{
            presentation: modalPresentation,
            animation: modalAnimation,
            title: "Details",
          }}
        />
      </Stack>

      <StatusBar style={colorScheme === "dark" ? "light" : "dark"} />
    </ThemeProvider>
  );
}
