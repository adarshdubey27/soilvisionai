import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { Stack, useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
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

import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";

import { auth, db } from "../services/firebase";

// Responsive scaling (base design width = 375)
const scale = (size: number, width: number) => (width / 375) * size;
const moderateScale = (size: number, factor = 0.5, width: number) =>
  size + (scale(size, width) - size) * factor;

export default function Signup() {
  const router = useRouter();
  const { width } = useWindowDimensions();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [location, setLocation] = useState("");
  const [loading, setLoading] = useState(false);
  const [focusedInput, setFocusedInput] = useState<string | null>(null);

  const signup = async () => {
    if (!name || !email || !password || !location) {
      alert("Please fill all fields");
      return;
    }

    if (password.length < 6) {
      alert("Password must be at least 6 characters");
      return;
    }

    try {
      setLoading(true);

      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password,
      );

      const user = userCredential.user;

      await setDoc(doc(db, "users", user.uid), {
        name,
        email,
        location,
      });

      alert("Signup Successful");

      router.replace("/(tabs)");
    } catch (error: any) {
      console.log("Signup error:", error);
      alert(error.message);
    }

    setLoading(false);
  };

  const dynamicStyles = getStyles(width);

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <LinearGradient
        colors={["#f0faf4", "#e8f5e9"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={{ flex: 1 }}
      >
        <SafeAreaView style={dynamicStyles.safeArea}>
          <StatusBar barStyle="dark-content" backgroundColor="#f0faf4" />
          <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
          >
            <ScrollView
              contentContainerStyle={dynamicStyles.scrollContainer}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              {/* Branding */}
              <View style={dynamicStyles.brandingContainer}>
                <MaterialCommunityIcons
                  name="sprout"
                  size={moderateScale(48, 0.3, width)}
                  color="#1b5e20"
                />
                <Text style={dynamicStyles.appName}>Soil Vision AI</Text>
                <Text style={dynamicStyles.tagline}>
                  Smart Farming Assistant
                </Text>
              </View>

              {/* Signup Card */}
              <View style={dynamicStyles.card}>
                <Text style={dynamicStyles.title}>Create Account</Text>

                {/* Full Name */}
                <View
                  style={[
                    dynamicStyles.inputRow,
                    focusedInput === "name" && dynamicStyles.inputFocused,
                  ]}
                >
                  <MaterialCommunityIcons
                    name="account-outline"
                    size={moderateScale(20, 0.2, width)}
                    color={focusedInput === "name" ? "#2e7d32" : "#9e9e9e"}
                    style={dynamicStyles.inputIcon}
                  />
                  <TextInput
                    placeholder="Full Name"
                    placeholderTextColor="#bdbdbd"
                    style={dynamicStyles.input}
                    onChangeText={setName}
                    value={name}
                    returnKeyType="next"
                    onFocus={() => setFocusedInput("name")}
                    onBlur={() => setFocusedInput(null)}
                  />
                </View>

                {/* Email */}
                <View
                  style={[
                    dynamicStyles.inputRow,
                    focusedInput === "email" && dynamicStyles.inputFocused,
                  ]}
                >
                  <MaterialCommunityIcons
                    name="email-outline"
                    size={moderateScale(20, 0.2, width)}
                    color={focusedInput === "email" ? "#2e7d32" : "#9e9e9e"}
                    style={dynamicStyles.inputIcon}
                  />
                  <TextInput
                    placeholder="Email Address"
                    placeholderTextColor="#bdbdbd"
                    style={dynamicStyles.input}
                    onChangeText={setEmail}
                    autoCapitalize="none"
                    keyboardType="email-address"
                    value={email}
                    returnKeyType="next"
                    onFocus={() => setFocusedInput("email")}
                    onBlur={() => setFocusedInput(null)}
                  />
                </View>

                {/* Password */}
                <View
                  style={[
                    dynamicStyles.inputRow,
                    focusedInput === "password" && dynamicStyles.inputFocused,
                  ]}
                >
                  <MaterialCommunityIcons
                    name="lock-outline"
                    size={moderateScale(20, 0.2, width)}
                    color={focusedInput === "password" ? "#2e7d32" : "#9e9e9e"}
                    style={dynamicStyles.inputIcon}
                  />
                  <TextInput
                    placeholder="Password (min. 6 characters)"
                    placeholderTextColor="#bdbdbd"
                    secureTextEntry
                    style={dynamicStyles.input}
                    onChangeText={setPassword}
                    value={password}
                    returnKeyType="next"
                    onFocus={() => setFocusedInput("password")}
                    onBlur={() => setFocusedInput(null)}
                  />
                </View>

                {/* Farm Location */}
                <View
                  style={[
                    dynamicStyles.inputRow,
                    focusedInput === "location" && dynamicStyles.inputFocused,
                  ]}
                >
                  <MaterialCommunityIcons
                    name="map-marker-outline"
                    size={moderateScale(20, 0.2, width)}
                    color={focusedInput === "location" ? "#2e7d32" : "#9e9e9e"}
                    style={dynamicStyles.inputIcon}
                  />
                  <TextInput
                    placeholder="Farm Location"
                    placeholderTextColor="#bdbdbd"
                    style={dynamicStyles.input}
                    onChangeText={setLocation}
                    value={location}
                    returnKeyType="done"
                    onSubmitEditing={signup}
                    onFocus={() => setFocusedInput("location")}
                    onBlur={() => setFocusedInput(null)}
                  />
                </View>

                {/* Signup Button */}
                <TouchableOpacity
                  style={[
                    dynamicStyles.button,
                    loading && dynamicStyles.buttonDisabled,
                  ]}
                  onPress={signup}
                  activeOpacity={0.85}
                  disabled={loading}
                >
                  {loading ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <Text style={dynamicStyles.buttonText}>Create Account</Text>
                  )}
                </TouchableOpacity>
              </View>

              {/* Login Link */}
              <View style={dynamicStyles.loginContainer}>
                <Text style={dynamicStyles.loginText}>
                  Already have an account?{" "}
                </Text>
                <TouchableOpacity onPress={() => router.push("/login")}>
                  <Text style={dynamicStyles.loginHighlight}>Log in</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </LinearGradient>
    </>
  );
}

const getStyles = (width: number) =>
  StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: "transparent",
    },
    scrollContainer: {
      flexGrow: 1,
      justifyContent: "center",
      paddingHorizontal: scale(24, width),
      paddingVertical: scale(30, width),
    },
    brandingContainer: {
      alignItems: "center",
      marginBottom: scale(40, width),
    },
    appName: {
      fontSize: moderateScale(30, 0.4, width),
      fontWeight: "700",
      color: "#1b5e20",
      letterSpacing: -0.3,
      marginTop: scale(12, width),
    },
    tagline: {
      fontSize: moderateScale(14, 0.3, width),
      color: "#5a6b5a",
      marginTop: 4,
      fontWeight: "400",
    },
    card: {
      backgroundColor: "#ffffff",
      borderRadius: moderateScale(20, 0.2, width),
      padding: scale(26, width),
      marginBottom: scale(16, width),
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.05,
      shadowRadius: 12,
      elevation: 4,
    },
    title: {
      fontSize: moderateScale(22, 0.3, width),
      fontWeight: "600",
      color: "#1b3b1b",
      textAlign: "center",
      marginBottom: scale(28, width),
      letterSpacing: -0.2,
    },
    inputRow: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: "#fafdfa",
      borderWidth: 1,
      borderColor: "#e0e0e0",
      borderRadius: moderateScale(12, 0.2, width),
      marginBottom: scale(16, width),
      paddingHorizontal: scale(14, width),
    },
    inputFocused: {
      borderColor: "#2e7d32",
      borderWidth: 1.5,
      backgroundColor: "#ffffff",
    },
    inputIcon: {
      marginRight: scale(10, width),
    },
    input: {
      flex: 1,
      paddingVertical: scale(14, width),
      fontSize: moderateScale(15, 0.3, width),
      color: "#1b3b1b",
    },
    button: {
      backgroundColor: "#2e7d32",
      paddingVertical: scale(15, width),
      borderRadius: moderateScale(12, 0.2, width),
      alignItems: "center",
      marginTop: scale(8, width),
    },
    buttonDisabled: {
      opacity: 0.7,
    },
    buttonText: {
      color: "#fff",
      fontSize: moderateScale(16, 0.3, width),
      fontWeight: "600",
      letterSpacing: 0.3,
    },
    loginContainer: {
      flexDirection: "row",
      justifyContent: "center",
      alignItems: "center",
      marginTop: scale(8, width),
    },
    loginText: {
      fontSize: moderateScale(14, 0.3, width),
      color: "#5a6b5a",
    },
    loginHighlight: {
      color: "#2e7d32",
      fontWeight: "600",
    },
  });
