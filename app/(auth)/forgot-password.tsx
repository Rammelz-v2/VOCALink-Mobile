import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React from "react";
import {
  ActivityIndicator, KeyboardAvoidingView,
  Platform, Text, TextInput, TouchableOpacity, View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { forgotPasswordStyles as styles } from "../../styles/forgotPasswordStyles";
import { authInputStyles } from "../../styles/loginStyles";
import { useForgotPasswordForm } from "../../hooks/useAuthForm";

export default function ForgotPasswordScreen() {
  const { email, setEmail, loading, error, handleSend } = useForgotPasswordForm();

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />

      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.topBarTitle}>Reset Password</Text>
        <View style={{ width: 36 }} />
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.formPanel}
      >
        <View>
          <Text style={styles.title}>Forgot Password?</Text>
          <Text style={styles.subtitle}>
            Enter your email and we'll send you a 6-digit reset code.
          </Text>

          <Text style={authInputStyles.label}>Email Address</Text>
          <TextInput
            style={[authInputStyles.input, error ? { borderColor: "#EF4444" } : null]}
            value={email}
            onChangeText={setEmail}
            placeholder="Enter your email"
            autoCapitalize="none"
            keyboardType="email-address"
            autoComplete="email"
          />
          {error ? <Text style={authInputStyles.errorText}>{error}</Text> : null}

          <TouchableOpacity
            onPress={handleSend}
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
                : <Text style={authInputStyles.buttonText}>Send Reset Code</Text>
              }
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity
            style={{ alignItems: "center", marginTop: 14 }}
            onPress={() => router.push("/(auth)/login" as any)}
          >
            <Text style={authInputStyles.backLink}>Back to Sign In</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
