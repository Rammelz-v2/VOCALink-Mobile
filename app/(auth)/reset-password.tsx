import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useEffect } from "react";
import {
  ActivityIndicator, KeyboardAvoidingView,
  Platform, ScrollView, Text,
  TextInput, TouchableOpacity, View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { authInputStyles } from "../../styles/loginStyles";
import { useResetPasswordForm } from "../../hooks/useAuthForm";

export default function ResetPasswordScreen() {
  const { email } = useLocalSearchParams<{ email: string }>();

  const {
    code, setCode,
    newPass, setNewPass,
    showPass, toggleShowPass,
    loading, resending, error, cooldown,
    tickCooldown, handleReset, handleResend,
  } = useResetPasswordForm(email ?? "");

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(tickCooldown, 1000);
    return () => clearTimeout(t);
  }, [cooldown, tickCooldown]);

  return (
    <SafeAreaView style={s.safe}>
      <StatusBar style="light" />
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">

          <LinearGradient
            colors={["#070F1E", "#0B1526", "#12213A"]}
            start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
            style={s.header}
          >
            <TouchableOpacity onPress={() => router.back()} style={s.backBtn}>
              <Ionicons name="arrow-back" size={22} color="#FFFFFF" />
            </TouchableOpacity>
            <Text style={s.icon}>🔑</Text>
            <Text style={s.title}>Reset Password</Text>
            <Text style={s.sub}>
              Enter the code we sent to{"\n"}
              <Text style={s.emailText}>{email}</Text>
            </Text>
          </LinearGradient>

          <View style={s.form}>
            {error ? (
              <View style={s.errorBox}>
                <Text style={s.errorBoxText}>{error}</Text>
              </View>
            ) : null}

            <Text style={authInputStyles.label}>Reset Code</Text>
            <TextInput
              style={s.codeInput}
              value={code}
              onChangeText={t => setCode(t.replace(/\D/g, "").slice(0, 6))}
              placeholder="0 0 0 0 0 0"
              keyboardType="number-pad"
              maxLength={6}
              autoFocus
            />
            <Text style={s.hint}>Code expires in 30 minutes. Check spam if not received.</Text>

            <Text style={[authInputStyles.label, { marginTop: 16 }]}>New Password</Text>
            <View style={authInputStyles.inputWrap}>
              <TextInput
                style={authInputStyles.inputInner}
                value={newPass}
                onChangeText={setNewPass}
                placeholder="At least 6 characters"
                secureTextEntry={!showPass}
                autoComplete="new-password"
              />
              <TouchableOpacity onPress={toggleShowPass} style={authInputStyles.eyeBtn} activeOpacity={0.7}>
                <Ionicons name={showPass ? "eye-off-outline" : "eye-outline"} size={20} color="#64748B" />
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              onPress={handleReset}
              disabled={loading || code.length < 6}
              activeOpacity={0.85}
              style={{ marginTop: 24, opacity: loading ? 0.65 : 1 }}
            >
              <LinearGradient
                colors={["#2DD4E6", "#14B8B0"]}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                style={authInputStyles.button}
              >
                {loading
                  ? <ActivityIndicator color="#ffffff" />
                  : <Text style={authInputStyles.buttonText}>Reset Password</Text>
                }
              </LinearGradient>
            </TouchableOpacity>

            <View style={s.resendRow}>
              {cooldown > 0 ? (
                <Text style={s.cooldownText}>Resend available in {cooldown}s</Text>
              ) : (
                <TouchableOpacity onPress={handleResend} disabled={resending} activeOpacity={0.7}>
                  <Text style={s.resendLink}>{resending ? "Sending…" : "↻ Resend Code"}</Text>
                </TouchableOpacity>
              )}
            </View>

            <TouchableOpacity
              style={{ alignItems: "center", marginTop: 8 }}
              onPress={() => router.replace("/(auth)/login" as any)}
            >
              <Text style={[s.resendLink, { color: "#94A3B8" }]}>← Back to Sign In</Text>
            </TouchableOpacity>
          </View>

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

import { StyleSheet } from "react-native";

const s = StyleSheet.create({
  safe:         { flex: 1, backgroundColor: "#F0F5F9" },
  header:       { padding: 40, paddingTop: 56, alignItems: "center" },
  backBtn:      { position: "absolute", top: 56, left: 20 },
  icon:         { fontSize: 52, marginBottom: 14 },
  title:        { fontSize: 26, fontWeight: "800", color: "#fff", letterSpacing: -0.5 },
  sub:          { fontSize: 14, color: "rgba(255,255,255,0.8)", marginTop: 10, textAlign: "center", lineHeight: 22 },
  emailText:    { fontWeight: "700", color: "#fff" },
  form: {
    flex: 1, backgroundColor: "#fff", borderTopLeftRadius: 28,
    borderTopRightRadius: 28, padding: 28, paddingTop: 32, marginTop: -20,
  },
  errorBox:     { backgroundColor: "#FEF2F2", borderWidth: 1, borderColor: "#FECACA", borderRadius: 9, padding: 12, marginBottom: 14 },
  errorBoxText: { color: "#B91C1C", fontSize: 13, fontWeight: "600" },
  codeInput:    { backgroundColor: "#EEF2F8", borderWidth: 2, borderColor: "#1AADDC", borderRadius: 14, padding: 18, fontSize: 28, fontWeight: "800", color: "#0F172A", textAlign: "center", letterSpacing: 12, marginBottom: 6 },
  hint:         { fontSize: 11, color: "#9CA3AF", textAlign: "center", marginBottom: 4 },
  resendRow:    { alignItems: "center", marginTop: 16 },
  resendLink:   { color: "#1AADDC", fontSize: 14, fontWeight: "600" },
  cooldownText: { fontSize: 13, color: "#94A3B8" },
});
