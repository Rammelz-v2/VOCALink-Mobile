import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import Animated, { FadeIn, FadeInDown, SlideInRight } from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import axios from "axios";
import { useAuth } from "../contexts/AuthContext";
import { API_BASE_URL } from "../constants/api";

const TEAL  = "#1AADDC";
const NAVY  = "#0F172A";
const SLATE = "#64748B";

type Step = "code" | "name";

export default function JoinScreen() {
  const { joinAnonymous } = useAuth();

  const [step,        setStep]        = useState<Step>("code");
  const [code,        setCode]        = useState("");
  const [name,        setName]        = useState("");
  const [teacherName, setTeacherName] = useState("");
  const [loading,     setLoading]     = useState(false);
  const [slowConn,    setSlowConn]    = useState(false);   // show "waking server" notice
  const [error,       setError]       = useState<string | null>(null);

  const codeRef = useRef<TextInput>(null);
  const nameRef = useRef<TextInput>(null);
  const slowTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Auto-focus the name input when step changes
  useEffect(() => {
    if (step === "name") setTimeout(() => nameRef.current?.focus(), 150);
  }, [step]);

  const startSlow = () => {
    slowTimer.current = setTimeout(() => setSlowConn(true), 4000);
  };
  const stopSlow = () => {
    if (slowTimer.current) clearTimeout(slowTimer.current);
    setSlowConn(false);
  };

  // ── Step 1: validate the code against the backend ─────────────────────────
  const handleCodeNext = async () => {
    const trimmed = code.trim().toUpperCase();
    if (trimmed.length < 4) {
      setError("Please enter the class code your teacher gave you.");
      return;
    }
    setLoading(true);
    setError(null);
    startSlow();
    try {
      const res = await axios.get(
        `${API_BASE_URL}/sessions/check/${trimmed}`,
        { timeout: 90000 },
      );
      setTeacherName(res.data.teacher_name || "your teacher");
      setStep("name");
    } catch (e: any) {
      const status = e?.response?.status;
      const detail = e?.response?.data?.detail;
      if (status === 404) {
        setError("Class not found. Double-check the code with your teacher.");
      } else if (e.code === "ECONNABORTED" || e.code === "ERR_NETWORK") {
        setError("Connection timed out. Check your internet and try again.");
      } else if (detail) {
        setError(detail);
      } else {
        setError(`Error ${status ?? "unknown"}: ${e?.message ?? "Could not connect."}`);
      }
    } finally {
      setLoading(false);
      stopSlow();
    }
  };

  // ── Step 2: submit name + join ─────────────────────────────────────────────
  const handleJoin = async () => {
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError("Please enter your name so your teacher knows it's you.");
      return;
    }
    setLoading(true);
    setError(null);
    startSlow();
    try {
      await joinAnonymous(code.trim().toUpperCase(), trimmedName);
      // _layout.tsx sees the new token and redirects to /(tabs) automatically
    } catch (e: any) {
      const status = e?.response?.status;
      const detail = e?.response?.data?.detail;
      if (status === 404) {
        setError("Session ended. Ask your teacher for a new code.");
        setStep("code");
        setCode("");
      } else if (e.code === "ECONNABORTED" || e.code === "ERR_NETWORK") {
        setError("Connection timed out. Check your internet and try again.");
      } else if (detail) {
        setError(detail);
      } else {
        setError(`Error ${status ?? "unknown"}: ${e?.message ?? "Could not connect."}`);
      }
    } finally {
      setLoading(false);
      stopSlow();
    }
  };

  return (
    <View style={s.root}>
      {/* Decorative rings — outside the layout tree so they never affect flex widths */}
      <View style={[s.ring, { width: 320, height: 320, bottom: -100, right: -100 }]} />
      <View style={[s.ring, { width: 220, height: 220, top: -80, left: -60 }]} />

      <SafeAreaView style={s.safe}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={s.kav}
        >
          <ScrollView
            contentContainerStyle={s.scroll}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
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

            {/* ── Step 1: Code ── */}
            {step === "code" && (
              <Animated.View key="code-card" entering={FadeInDown.delay(240).duration(400)} style={s.card}>
                <Text style={s.cardTitle}>Enter Class Code</Text>
                <Text style={s.cardSub}>Ask your teacher for today's code</Text>

                <TextInput
                  ref={codeRef}
                  style={[s.codeInput, error ? s.inputError : null]}
                  value={code}
                  onChangeText={t => { setCode(t.toUpperCase()); setError(null); }}
                  placeholder="e.g.  ABC123"
                  placeholderTextColor="#94A3B8"
                  autoCapitalize="characters"
                  autoCorrect={false}
                  maxLength={8}
                  returnKeyType="next"
                  onSubmitEditing={handleCodeNext}
                  editable={!loading}
                />

                {error    ? <Text style={s.errorText}>{error}</Text>    : null}
                {slowConn ? <Text style={s.slowText}>⏳ Waking up server…</Text> : null}

                <TouchableOpacity style={[s.btn, loading && s.btnDisabled]} onPress={handleCodeNext} disabled={loading} activeOpacity={0.85}>
                  {loading ? <ActivityIndicator color="#fff" size="small" /> : <Text style={s.btnText}>Next →</Text>}
                </TouchableOpacity>
              </Animated.View>
            )}

            {/* ── Step 2: Name ── */}
            {step === "name" && (
              <Animated.View key="name-card" entering={SlideInRight.duration(300)} style={s.card}>
                <TouchableOpacity onPress={() => { setStep("code"); setError(null); }} style={s.backBtn}>
                  <Text style={s.backBtnText}>← Change code</Text>
                </TouchableOpacity>

                <Text style={s.cardTitle}>What's your name?</Text>
                <Text style={s.cardSub}>
                  So <Text style={s.teacherHighlight}>{teacherName}</Text> knows it's you
                </Text>

                <TextInput
                  ref={nameRef}
                  style={[s.nameInput, error ? s.inputError : null]}
                  value={name}
                  onChangeText={t => { setName(t); setError(null); }}
                  placeholder="Your first name"
                  placeholderTextColor="#94A3B8"
                  autoCapitalize="words"
                  autoCorrect={false}
                  maxLength={40}
                  returnKeyType="go"
                  onSubmitEditing={handleJoin}
                  editable={!loading}
                />

                {error    ? <Text style={s.errorText}>{error}</Text>    : null}
                {slowConn ? <Text style={s.slowText}>⏳ Waking up server…</Text> : null}

                <TouchableOpacity style={[s.btn, loading && s.btnDisabled]} onPress={handleJoin} disabled={loading} activeOpacity={0.85}>
                  {loading ? <ActivityIndicator color="#fff" size="small" /> : <Text style={s.btnText}>Join Class</Text>}
                </TouchableOpacity>
              </Animated.View>
            )}
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: NAVY },
  safe: { flex: 1 },
  kav:  { flex: 1 },
  scroll: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingVertical: 40,
  },
  ring: {
    position: "absolute",
    borderRadius: 9999,
    borderWidth: 1,
    borderColor: "rgba(26,173,220,0.12)",
  },

  // ── Logo ──────────────────────────────────────────────────────────────────
  logoWrap: {
    width: 80, height: 80,
    borderRadius: 24,
    backgroundColor: TEAL,
    alignItems: "center", justifyContent: "center",
    alignSelf: "center",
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
    letterSpacing: -0.5, marginBottom: 6, textAlign: "center",
  },
  tagline: {
    fontSize: 14, fontWeight: "500", color: "rgba(255,255,255,0.45)",
    letterSpacing: 0.3, marginBottom: 44, textAlign: "center",
  },

  // ── Card ──────────────────────────────────────────────────────────────────
  card: {
    alignSelf: "stretch",
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 28,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 24,
    elevation: 10,
  },

  backBtn:     { marginBottom: 10 },
  backBtnText: { fontSize: 13, color: TEAL, fontWeight: "600" },

  cardTitle: {
    fontSize: 20, fontWeight: "800", color: NAVY,
    marginBottom: 4, letterSpacing: -0.3,
  },
  cardSub: {
    fontSize: 14, color: SLATE, fontWeight: "500", marginBottom: 22,
  },
  teacherHighlight: { color: TEAL, fontWeight: "700" },

  codeInput: {
    backgroundColor: "#F1F5F9",
    borderWidth: 1.5, borderColor: "#E2E8F0",
    borderRadius: 12,
    paddingVertical: 16, paddingHorizontal: 18,
    fontSize: 24, fontWeight: "700",
    color: NAVY, letterSpacing: 5,
    textAlign: "center",
    marginBottom: 10,
  },
  nameInput: {
    backgroundColor: "#F1F5F9",
    borderWidth: 1.5, borderColor: "#E2E8F0",
    borderRadius: 12,
    paddingVertical: 16, paddingHorizontal: 18,
    fontSize: 18, fontWeight: "600",
    color: NAVY,
    marginBottom: 10,
  },
  inputError: {
    borderColor: "#EF4444",
    backgroundColor: "#FEF2F2",
  },

  errorText: {
    fontSize: 13, color: "#EF4444", fontWeight: "500",
    marginBottom: 8, textAlign: "center",
  },
  slowText: {
    fontSize: 12, color: SLATE, fontWeight: "500",
    marginBottom: 8, textAlign: "center",
  },

  btn: {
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
  btnDisabled: { opacity: 0.65 },
  btnText: {
    color: "#fff", fontSize: 16, fontWeight: "700", letterSpacing: 0.3,
  },
});
