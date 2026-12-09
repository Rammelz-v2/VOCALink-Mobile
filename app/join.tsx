import React, { useEffect, useRef, useState } from "react";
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
import Animated, { FadeIn, FadeInDown, SlideInRight } from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import axios from "axios";
import { useAuth } from "../contexts/AuthContext";
import { API_BASE_URL } from "../constants/api";

const TEAL  = "#1AADDC";
const NAVY  = "#0F172A";
const NAVY2 = "#1E293B";
const CODE_LEN = 6;

type Step = "code" | "name";

function CodeBox({ char, active }: { char: string; active: boolean }) {
  return (
    <View style={[cb.box, active && cb.boxActive, !!char && cb.boxFilled]}>
      {char
        ? <Text style={cb.char}>{char}</Text>
        : active
          ? <View style={cb.cursor} />
          : null
      }
    </View>
  );
}

const cb = StyleSheet.create({
  box: {
    width: 46, height: 56, borderRadius: 12,
    borderWidth: 1.5, borderColor: "rgba(255,255,255,0.1)",
    backgroundColor: "rgba(255,255,255,0.04)",
    alignItems: "center", justifyContent: "center",
  },
  boxActive: {
    borderColor: TEAL,
    backgroundColor: "rgba(26,173,220,0.08)",
  },
  boxFilled: {
    borderColor: "rgba(255,255,255,0.18)",
    backgroundColor: "rgba(255,255,255,0.07)",
  },
  char: { fontSize: 22, fontWeight: "700", color: "#fff" },
  cursor: { width: 2, height: 22, borderRadius: 1, backgroundColor: TEAL },
});

export default function JoinScreen() {
  const { joinAnonymous } = useAuth();

  const [step,        setStep]        = useState<Step>("code");
  const [code,        setCode]        = useState("");
  const [name,        setName]        = useState("");
  const [teacherName, setTeacherName] = useState("");
  const [loading,     setLoading]     = useState(false);
  const [slowConn,    setSlowConn]    = useState(false);
  const [error,       setError]       = useState<string | null>(null);
  const [otpFocused,  setOtpFocused]  = useState(false);

  const hiddenRef  = useRef<TextInput>(null);
  const nameRef    = useRef<TextInput>(null);
  const slowTimer  = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setTimeout(() => hiddenRef.current?.focus(), 400);
  }, []);

  useEffect(() => {
    if (step === "name") setTimeout(() => nameRef.current?.focus(), 150);
  }, [step]);

  const startSlow = () => { slowTimer.current = setTimeout(() => setSlowConn(true), 4000); };
  const stopSlow  = () => {
    if (slowTimer.current) clearTimeout(slowTimer.current);
    setSlowConn(false);
  };

  const handleCodeChange = (text: string) => {
    const upper = text.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, CODE_LEN);
    setCode(upper);
    setError(null);
    if (upper.length === CODE_LEN) submitCode(upper);
  };

  const submitCode = async (codeVal: string) => {
    if (codeVal.length < 4) { setError("Enter the class code from your teacher."); return; }
    setLoading(true);
    setError(null);
    startSlow();
    try {
      const res = await axios.get(`${API_BASE_URL}/sessions/check/${codeVal}`, { timeout: 90000 });
      setTeacherName(res.data.teacher_name || "your teacher");
      setStep("name");
    } catch (e: any) {
      const status = e?.response?.status;
      if (status === 404) {
        setError("Class not found. Check the code with your teacher.");
      } else if (e.code === "ECONNABORTED" || e.code === "ERR_NETWORK") {
        setError("Connection timed out. Try again.");
      } else {
        setError(e?.response?.data?.detail ?? "Could not connect. Try again.");
      }
    } finally {
      setLoading(false);
      stopSlow();
    }
  };

  const handleJoin = async () => {
    const trimmedName = name.trim();
    if (!trimmedName) { setError("Enter your name so your teacher knows it's you."); return; }
    setLoading(true);
    setError(null);
    startSlow();
    try {
      await joinAnonymous(code.trim().toUpperCase(), trimmedName);
    } catch (e: any) {
      const status = e?.response?.status;
      if (status === 404) {
        setError("Session ended. Ask your teacher for a new code.");
        setStep("code");
        setCode("");
      } else if (e.code === "ECONNABORTED" || e.code === "ERR_NETWORK") {
        setError("Connection timed out. Try again.");
      } else {
        setError(e?.response?.data?.detail ?? "Could not connect. Try again.");
      }
    } finally {
      setLoading(false);
      stopSlow();
    }
  };

  return (
    <View style={s.root}>
      <SafeAreaView style={s.safe}>
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={s.kav}>

          {/* ── Brand ── */}
          <Animated.View entering={FadeIn.duration(500)} style={s.brand}>
            <View style={s.mark}>
              <Text style={s.markText}>VL</Text>
            </View>
            <Text style={s.appName}>VocaLink</Text>
            <Text style={s.appSub}>Classroom communication</Text>
          </Animated.View>

          {/* ── Bottom sheet ── */}
          <Animated.View entering={FadeInDown.delay(180).duration(500)} style={s.sheet}>

            {/* Step pill */}
            <View style={s.pills}>
              <View style={[s.pill, s.pillActive]} />
              <View style={[s.pill, step === "name" && s.pillActive]} />
            </View>

            {/* ── Step 1: Code ── */}
            {step === "code" && (
              <Animated.View key="code" entering={FadeIn.duration(250)}>
                <Text style={s.stepTag}>Step 1 of 2</Text>
                <Text style={s.heading}>Enter class code</Text>
                <Text style={s.sub}>Get today's code from your teacher</Text>

                <TouchableOpacity
                  activeOpacity={1}
                  onPress={() => hiddenRef.current?.focus()}
                  style={s.otpRow}
                >
                  {Array.from({ length: CODE_LEN }).map((_, i) => (
                    <CodeBox
                      key={i}
                      char={code[i] ?? ""}
                      active={otpFocused && code.length === i}
                    />
                  ))}
                  <TextInput
                    ref={hiddenRef}
                    value={code}
                    onChangeText={handleCodeChange}
                    onFocus={() => setOtpFocused(true)}
                    onBlur={() => setOtpFocused(false)}
                    style={s.hidden}
                    autoCapitalize="characters"
                    autoCorrect={false}
                    maxLength={CODE_LEN}
                    editable={!loading}
                    caretHidden
                    selection={{ start: code.length, end: code.length }}
                  />
                </TouchableOpacity>

                {error    ? <Text style={s.error}>{error}</Text>   : null}
                {slowConn ? <Text style={s.slow}>Waking up server, please wait…</Text> : null}

                <TouchableOpacity
                  style={[s.btn, (loading || code.length < 4) && s.btnOff]}
                  onPress={() => submitCode(code)}
                  disabled={loading || code.length < 4}
                  activeOpacity={0.85}
                >
                  {loading
                    ? <ActivityIndicator color="#fff" size="small" />
                    : <Text style={s.btnText}>Continue</Text>}
                </TouchableOpacity>
              </Animated.View>
            )}

            {/* ── Step 2: Name ── */}
            {step === "name" && (
              <Animated.View key="name" entering={SlideInRight.duration(280)}>
                <TouchableOpacity onPress={() => { setStep("code"); setError(null); }} style={s.back}>
                  <Text style={s.backText}>← Back</Text>
                </TouchableOpacity>

                <Text style={s.stepTag}>Step 2 of 2</Text>
                <Text style={s.heading}>What's your name?</Text>
                <Text style={s.sub}>
                  Joining <Text style={s.hl}>{teacherName}</Text>'s class
                </Text>

                <TextInput
                  ref={nameRef}
                  style={[s.nameInput, error ? s.nameInputErr : null]}
                  value={name}
                  onChangeText={t => { setName(t); setError(null); }}
                  placeholder="Your first name"
                  placeholderTextColor="rgba(255,255,255,0.28)"
                  autoCapitalize="words"
                  autoCorrect={false}
                  maxLength={40}
                  returnKeyType="go"
                  onSubmitEditing={handleJoin}
                  editable={!loading}
                />

                {error    ? <Text style={s.error}>{error}</Text>   : null}
                {slowConn ? <Text style={s.slow}>Waking up server, please wait…</Text> : null}

                <TouchableOpacity
                  style={[s.btn, loading && s.btnOff]}
                  onPress={handleJoin}
                  disabled={loading}
                  activeOpacity={0.85}
                >
                  {loading
                    ? <ActivityIndicator color="#fff" size="small" />
                    : <Text style={s.btnText}>Join Class</Text>}
                </TouchableOpacity>
              </Animated.View>
            )}

          </Animated.View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: NAVY },
  safe: { flex: 1 },
  kav:  { flex: 1, justifyContent: "flex-end" },

  // Brand
  brand: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingBottom: 16,
  },
  mark: {
    width: 68, height: 68, borderRadius: 20,
    backgroundColor: TEAL,
    alignItems: "center", justifyContent: "center",
    marginBottom: 14,
    shadowColor: TEAL,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.5, shadowRadius: 22,
    elevation: 10,
  },
  markText: { fontSize: 24, fontWeight: "900", color: "#fff", letterSpacing: -0.5 },
  appName:  { fontSize: 26, fontWeight: "800", color: "#fff", letterSpacing: -0.4 },
  appSub:   { fontSize: 13, color: "rgba(255,255,255,0.38)", marginTop: 5, letterSpacing: 0.2 },

  // Sheet
  sheet: {
    backgroundColor: NAVY2,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 28,
    paddingTop: 28,
    paddingBottom: 44,
    borderTopWidth: 1,
    borderColor: "rgba(255,255,255,0.06)",
  },

  // Pills
  pills: { flexDirection: "row", gap: 6, marginBottom: 26 },
  pill: {
    height: 4, borderRadius: 2, flex: 1,
    backgroundColor: "rgba(255,255,255,0.1)",
  },
  pillActive: { backgroundColor: TEAL },

  // Typography
  stepTag: {
    fontSize: 11, fontWeight: "700", color: TEAL,
    letterSpacing: 1.2, textTransform: "uppercase", marginBottom: 6,
  },
  heading: {
    fontSize: 24, fontWeight: "800", color: "#fff",
    letterSpacing: -0.4, marginBottom: 5,
  },
  sub: { fontSize: 14, color: "rgba(255,255,255,0.45)", marginBottom: 26 },
  hl:  { color: TEAL, fontWeight: "700" },

  // OTP
  otpRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 18,
    position: "relative",
  },
  hidden: {
    position: "absolute",
    width: "100%", height: "100%",
    opacity: 0,
  },

  // Name input
  nameInput: {
    backgroundColor: "rgba(255,255,255,0.06)",
    borderWidth: 1.5, borderColor: "rgba(255,255,255,0.12)",
    borderRadius: 14,
    paddingVertical: 16, paddingHorizontal: 18,
    fontSize: 18, fontWeight: "600", color: "#fff",
    marginBottom: 16,
  },
  nameInputErr: {
    borderColor: "#EF4444",
    backgroundColor: "rgba(239,68,68,0.07)",
  },

  // Feedback
  error: { fontSize: 13, color: "#F87171", fontWeight: "500", marginBottom: 12 },
  slow:  { fontSize: 12, color: "rgba(255,255,255,0.35)", marginBottom: 12 },

  // Button
  btn: {
    backgroundColor: TEAL,
    borderRadius: 14, paddingVertical: 16,
    alignItems: "center",
    shadowColor: TEAL,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4, shadowRadius: 12,
    elevation: 8,
  },
  btnOff:  { opacity: 0.4 },
  btnText: { color: "#fff", fontSize: 16, fontWeight: "700", letterSpacing: 0.3 },

  // Back
  back:     { marginBottom: 14 },
  backText: { fontSize: 13, color: "rgba(255,255,255,0.45)", fontWeight: "600" },
});
