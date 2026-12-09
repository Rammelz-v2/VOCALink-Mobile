import React, { useRef, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import Animated, { FadeIn, FadeInDown } from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "../contexts/AuthContext";

const TEAL  = "#1AADDC";
const NAVY  = "#0F172A";
const SLATE = "#64748B";

export default function JoinScreen() {
  const { joinAnonymous } = useAuth();
  const [code,    setCode]    = useState("");
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState<string | null>(null);
  const inputRef = useRef<TextInput>(null);

  const handleJoin = async () => {
    const trimmed = code.trim().toUpperCase();
    if (trimmed.length < 4) {
      setError("Please enter the class code your teacher gave you.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await joinAnonymous(trimmed);
      // _layout.tsx sees the new token and redirects to /(tabs) automatically
    } catch (e: any) {
      const status = e?.response?.status;
      setError(
        status === 404
          ? "Class not found. Double-check the code with your teacher."
          : status === 400
          ? "That session is no longer active."
          : "Could not connect. Check your internet and try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={s.safe}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={s.flex}
      >
        {/* Decorative rings */}
        <View style={[s.ring, { width: 320, height: 320, bottom: -100, right: -100 }]} />
        <View style={[s.ring, { width: 220, height: 220, top: -80, left: -60 }]} />

        <View style={s.inner}>
          {/* Logo */}
          <Animated.View entering={FadeIn.duration(400)} style={s.logoWrap}>
            <View style={s.logoInner}>
              <View style={s.orbit3} />
              <View style={s.orbit2} />
              <View style={s.orbit1} />
              <View style={s.core} />
            </View>
          </Animated.View>

          <Animated.Text entering={FadeInDown.delay(80).duration(400)} style={s.appName}>
            VocaLink
          </Animated.Text>
          <Animated.Text entering={FadeInDown.delay(150).duration(400)} style={s.tagline}>
            Your voice matters
          </Animated.Text>

          {/* Entry card */}
          <Animated.View entering={FadeInDown.delay(240).duration(450)} style={s.card}>
            <Text style={s.cardTitle}>Enter Class Code</Text>
            <Text style={s.cardSub}>Ask your teacher for today's code</Text>

            <TextInput
              ref={inputRef}
              style={[s.codeInput, error ? s.codeInputError : null]}
              value={code}
              onChangeText={t => { setCode(t.toUpperCase()); setError(null); }}
              placeholder="e.g.  ABC123"
              placeholderTextColor="#94A3B8"
              autoCapitalize="characters"
              autoCorrect={false}
              maxLength={8}
              returnKeyType="go"
              onSubmitEditing={handleJoin}
              editable={!loading}
            />

            {error ? <Text style={s.errorText}>{error}</Text> : null}

            <TouchableOpacity
              style={[s.joinBtn, loading && s.joinBtnDisabled]}
              onPress={handleJoin}
              disabled={loading}
              activeOpacity={0.85}
            >
              {loading
                ? <ActivityIndicator color="#fff" size="small" />
                : <Text style={s.joinBtnText}>Join Class</Text>
              }
            </TouchableOpacity>
          </Animated.View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe:  { flex: 1, backgroundColor: NAVY, overflow: "hidden" },
  flex:  { flex: 1 },
  ring: {
    position: "absolute",
    borderRadius: 9999,
    borderWidth: 1,
    borderColor: "rgba(26,173,220,0.12)",
  },

  inner: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 28,
  },

  // ── Logo (matches splash) ──────────────────────────────────────────────────
  logoWrap: {
    width: 80, height: 80,
    borderRadius: 24,
    backgroundColor: TEAL,
    alignItems: "center", justifyContent: "center",
    marginBottom: 18,
    shadowColor: TEAL,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.5,
    shadowRadius: 28,
    elevation: 14,
  },
  logoInner: { width: 42, height: 42, alignItems: "center", justifyContent: "center" },
  core:   { position: "absolute", width: 9,  height: 9,  borderRadius: 5,  backgroundColor: "#fff" },
  orbit1: { position: "absolute", width: 20, height: 20, borderRadius: 10, borderWidth: 2,   borderColor: "#fff" },
  orbit2: { position: "absolute", width: 30, height: 30, borderRadius: 15, borderWidth: 1.5, borderColor: "rgba(255,255,255,0.55)" },
  orbit3: { position: "absolute", width: 42, height: 42, borderRadius: 21, borderWidth: 1,   borderColor: "rgba(255,255,255,0.25)" },

  appName: {
    fontSize: 32, fontWeight: "800", color: "#fff",
    letterSpacing: -0.5, marginBottom: 6,
  },
  tagline: {
    fontSize: 14, fontWeight: "500", color: "rgba(255,255,255,0.45)",
    letterSpacing: 0.3, marginBottom: 44,
  },

  // ── Card ──────────────────────────────────────────────────────────────────
  card: {
    width: "100%",
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 28,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 24,
    elevation: 10,
  },
  cardTitle: {
    fontSize: 20, fontWeight: "800", color: NAVY,
    marginBottom: 4, letterSpacing: -0.3,
  },
  cardSub: {
    fontSize: 14, color: SLATE, fontWeight: "500", marginBottom: 22,
  },

  codeInput: {
    backgroundColor: "#F1F5F9",
    borderWidth: 1.5,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 18,
    fontSize: 22,
    fontWeight: "700",
    color: NAVY,
    letterSpacing: 4,
    textAlign: "center",
    marginBottom: 10,
  },
  codeInputError: {
    borderColor: "#EF4444",
    backgroundColor: "#FEF2F2",
  },

  errorText: {
    fontSize: 13, color: "#EF4444", fontWeight: "500",
    marginBottom: 12, textAlign: "center",
  },

  joinBtn: {
    backgroundColor: TEAL,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: "center",
    marginTop: 4,
    shadowColor: TEAL,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 6,
  },
  joinBtnDisabled: { opacity: 0.65 },
  joinBtnText: {
    color: "#fff", fontSize: 16, fontWeight: "700", letterSpacing: 0.3,
  },
});
