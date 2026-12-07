import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React from "react";
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { loginStyles as styles, authInputStyles } from "../../styles/loginStyles";
import { useSignupForm } from "../../hooks/useAuthForm";

const PHOTOS = [
  { source: require("../../assets/images/hero-1.jpg"), style: styles.photoTopLeft  },
  { source: require("../../assets/images/hero-2.jpg"), style: styles.photoTopRight },
  { source: require("../../assets/images/hero-3.jpg"), style: styles.photoBottomLeft  },
  { source: require("../../assets/images/hero-4.jpg"), style: styles.photoBottomRight },
];

export default function SignupScreen() {
  const {
    fullName, setFullName,
    username, setUsername,
    email,    setEmail,
    password, setPassword,
    loading, showPass, toggleShowPass,
    handleSignup,
  } = useSignupForm();

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.flex}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <LinearGradient
            colors={["#070F1E", "#0B1526", "#12213A"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.bluePanel}
          >
            <View style={styles.tealGlow} />
            <View style={styles.photosContainer}>
              {PHOTOS.map((photo, i) => (
                <Image key={i} source={photo.source} style={photo.style} />
              ))}
            </View>
            <View style={styles.centerBrand}>
              <View style={styles.logoIconWrapper}>
                <View style={styles.logoOuter}>
                  <View style={styles.logoMiddle}>
                    <View style={styles.logoDot} />
                  </View>
                </View>
              </View>
              <Text style={styles.brandName}>VocaLink</Text>
              <Text style={styles.brandTagline}>
                Join our community and start communicating seamlessly today.
              </Text>
            </View>
          </LinearGradient>

          <View style={styles.formPanel}>
            <Text style={styles.welcomeTitle}>Create Account</Text>
            <Text style={styles.welcomeSubtitle}>Join VocaLink today</Text>

            <Text style={authInputStyles.label}>Full Name</Text>
            <TextInput
              style={authInputStyles.input}
              value={fullName}
              onChangeText={setFullName}
              placeholder="Enter your full name"
              autoCapitalize="words"
            />

            <Text style={authInputStyles.label}>Username</Text>
            <TextInput
              style={authInputStyles.input}
              value={username}
              onChangeText={setUsername}
              placeholder="Enter your username"
              autoCapitalize="none"
            />

            <Text style={authInputStyles.label}>Email Address</Text>
            <TextInput
              style={authInputStyles.input}
              value={email}
              onChangeText={setEmail}
              placeholder="Enter your email address"
              autoCapitalize="none"
              keyboardType="email-address"
            />

            <Text style={authInputStyles.label}>Password</Text>
            <View style={authInputStyles.inputWrap}>
              <TextInput
                style={authInputStyles.inputInner}
                value={password}
                onChangeText={setPassword}
                placeholder="Enter your password"
                secureTextEntry={!showPass}
              />
              <TouchableOpacity
                onPress={toggleShowPass}
                style={authInputStyles.eyeBtn}
                activeOpacity={0.7}
              >
                <Ionicons
                  name={showPass ? "eye-off-outline" : "eye-outline"}
                  size={20}
                  color="#64748B"
                />
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              onPress={handleSignup}
              disabled={loading}
              activeOpacity={0.85}
              style={{ marginTop: 22, opacity: loading ? 0.65 : 1 }}
            >
              <LinearGradient
                colors={["#2DD4E6", "#14B8B0"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={authInputStyles.button}
              >
                {loading
                  ? <ActivityIndicator color="#ffffff" />
                  : <Text style={authInputStyles.buttonText}>Sign Up</Text>
                }
              </LinearGradient>
            </TouchableOpacity>

            <View style={styles.signupRow}>
              <Text style={styles.signupText}>Already have an account? </Text>
              <TouchableOpacity onPress={() => router.push("/(auth)/login" as any)}>
                <Text style={styles.signupLink}>Sign In</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
