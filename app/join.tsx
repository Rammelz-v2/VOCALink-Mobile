import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import Animated, { FadeIn, FadeInDown, FadeInUp, SlideInRight } from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialIcons } from "@expo/vector-icons";
import axios from "axios";
import { useAuth } from "../contexts/AuthContext";
import { useTheme } from "../contexts/ThemeContext";
import { useAppSettings, SizeOption } from "../contexts/AppSettingsContext";
import { API_BASE_URL } from "../constants/api";

const TEAL  = "#1AADDC";
const NAVY  = "#0F172A";
const NAVY2 = "#1E293B";
const CODE_LEN = 6;

type Step = "home" | "code" | "name" | "settings";

// ── OTP box ───────────────────────────────────────────────────────────────────
function CodeBox({ char, active }: { char: string; active: boolean }) {
  return (
    <View style={[cb.box, active && cb.boxActive, !!char && cb.boxFilled]}>
      {char
        ? <Text style={cb.char}>{char}</Text>
        : active ? <View style={cb.cursor} /> : null}
    </View>
  );
}

const cb = StyleSheet.create({
  box: {
    width: 50, height: 62, borderRadius: 14,
    borderWidth: 1.5, borderColor: "rgba(255,255,255,0.1)",
    backgroundColor: "rgba(255,255,255,0.04)",
    alignItems: "center", justifyContent: "center",
  },
  boxActive: {
    borderColor: TEAL, backgroundColor: "rgba(26,173,220,0.1)",
    shadowColor: TEAL, shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5, shadowRadius: 8, elevation: 4,
  },
  boxFilled: {
    borderColor: "rgba(255,255,255,0.22)",
    backgroundColor: "rgba(255,255,255,0.09)",
  },
  char:   { fontSize: 24, fontWeight: "800", color: "#fff" },
  cursor: { width: 2, height: 24, borderRadius: 1, backgroundColor: TEAL },
});

// ── Segmented control ─────────────────────────────────────────────────────────
function Segments({
  options, value, onChange,
}: {
  options: { value: string; label: string }[];
  value: string;
  onChange: (v: any) => void;
}) {
  return (
    <View style={sg.row}>
      {options.map(opt => (
        <TouchableOpacity
          key={opt.value}
          style={[sg.seg, value === opt.value && sg.segOn]}
          onPress={() => onChange(opt.value)}
          activeOpacity={0.7}
        >
          <Text style={[sg.txt, value === opt.value && sg.txtOn]}>{opt.label}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const sg = StyleSheet.create({
  row: { flexDirection: "row", backgroundColor: "rgba(255,255,255,0.06)", borderRadius: 10, padding: 3, gap: 3 },
  seg: { flex: 1, paddingVertical: 9, borderRadius: 8, alignItems: "center" },
  segOn: { backgroundColor: TEAL },
  txt:   { fontSize: 13, fontWeight: "600", color: "rgba(255,255,255,0.45)" },
  txtOn: { color: "#fff" },
});

// ── Setting row ───────────────────────────────────────────────────────────────
function SettingRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={sr.row}>
      <Text style={sr.label}>{label}</Text>
      {children}
    </View>
  );
}

const sr = StyleSheet.create({
  row:   { marginBottom: 22 },
  label: { fontSize: 13, fontWeight: "600", color: "rgba(255,255,255,0.5)", marginBottom: 10, letterSpacing: 0.3 },
});

// ── Main screen ───────────────────────────────────────────────────────────────
export default function JoinScreen() {
  const { joinAnonymous }                                   = useAuth();
  const { isDark, toggleTheme }                             = useTheme();
  const { textSize, iconSize, showText, setTextSize, setIconSize, setShowText } = useAppSettings();

  const [step,        setStep]        = useState<Step>("home");
  const [code,        setCode]        = useState("");
  const [name,        setName]        = useState("");
  const [teacherName, setTeacherName] = useState("");
  const [loading,     setLoading]     = useState(false);
  const [slowConn,    setSlowConn]    = useState(false);
  const [error,       setError]       = useState<string | null>(null);
  const [otpFocused,  setOtpFocused]  = useState(false);

  const hiddenRef = useRef<TextInput>(null);
  const nameRef   = useRef<TextInput>(null);
  const slowTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (step === "code") setTimeout(() => hiddenRef.current?.focus(), 300);
    if (step === "name") setTimeout(() => nameRef.current?.focus(), 150);
  }, [step]);

  const startSlow = () => { slowTimer.current = setTimeout(() => setSlowConn(true), 4000); };
  const stopSlow  = () => { if (slowTimer.current) clearTimeout(slowTimer.current); setSlowConn(false); };

  const handleCodeChange = (text: string) => {
    const upper = text.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, CODE_LEN);
    setCode(upper);
    setError(null);
    if (upper.length === CODE_LEN) submitCode(upper);
  };

  const submitCode = async (codeVal: string) => {
    if (codeVal.length < 4) { setError("Enter the class code from your teacher."); return; }
    setLoading(true); setError(null); startSlow();
    try {
      const res = await axios.get(`${API_BASE_URL}/sessions/check/${codeVal}`, { timeout: 90000 });
      setTeacherName(res.data.teacher_name || "Teacher");
      setStep("name");
    } catch (e: any) {
      const status = e?.response?.status;
      setError(
        status === 404 ? "Class not found. Check the code with your teacher." :
        (e.code === "ECONNABORTED" || e.code === "ERR_NETWORK") ? "Connection timed out. Try again." :
        (e?.response?.data?.detail ?? "Could not connect. Try again.")
      );
    } finally { setLoading(false); stopSlow(); }
  };

  const handleJoin = async () => {
    const trimmedName = name.trim();
    if (!trimmedName) { setError("Enter your name so your teacher knows it's you."); return; }
    setLoading(true); setError(null); startSlow();
    try {
      await joinAnonymous(code.trim().toUpperCase(), trimmedName);
    } catch (e: any) {
      const status = e?.response?.status;
      if (status === 404) { setError("Session ended. Ask your teacher for a new code."); setStep("code"); setCode(""); }
      else setError(
        (e.code === "ECONNABORTED" || e.code === "ERR_NETWORK") ? "Connection timed out. Try again." :
        (e?.response?.data?.detail ?? "Could not connect. Try again.")
      );
    } finally { setLoading(false); stopSlow(); }
  };

  const goToCode = () => { setStep("code"); setError(null); };

  const SIZE_OPTS = [
    { value: "small",  label: "Small"  },
    { value: "medium", label: "Medium" },
    { value: "large",  label: "Large"  },
  ];

  return (
    <View style={s.root}>
      <SafeAreaView style={s.safe}>
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={s.kav}>

          {/* ── Brand ── */}
          <Animated.View entering={FadeIn.duration(500)} style={s.brand}>
            <View style={s.logoWrap}>
              <View style={s.logoInner}>
                <View style={s.orbit3} />
                <View style={s.orbit2} />
                <View style={s.orbit1} />
                <View style={s.core} />
              </View>
            </View>
            <Text style={s.appName}>VocaLink</Text>
            <Text style={s.appSub}>Classroom communication</Text>
          </Animated.View>

          {/* ── Bottom sheet ── */}
          <Animated.View entering={FadeInUp.delay(180).duration(500)} style={s.sheet}>

            {/* Pills — only on code / name steps */}
            {(step === "code" || step === "name") && (
              <View style={s.pills}>
                <View style={[s.pill, s.pillActive]} />
                <View style={[s.pill, step === "name" && s.pillActive]} />
              </View>
            )}

            {/* ── Home ── */}
            {step === "home" && (
              <Animated.View key="home" entering={FadeIn.duration(300)}>
                <Text style={s.homeTitle}>Welcome back</Text>
                <Text style={s.homeSub}>What would you like to do?</Text>

                <TouchableOpacity style={s.homeBtn} onPress={goToCode} activeOpacity={0.85}>
                  <View style={[s.homeBtnIcon, { backgroundColor: "rgba(26,173,220,0.15)" }]}>
                    <MaterialIcons name="school" size={22} color={TEAL} />
                  </View>
                  <View style={s.homeBtnText}>
                    <Text style={s.homeBtnTitle}>Join a Class</Text>
                    <Text style={s.homeBtnSub}>Enter your session code</Text>
                  </View>
                  <MaterialIcons name="chevron-right" size={22} color="rgba(255,255,255,0.3)" />
                </TouchableOpacity>

                <TouchableOpacity style={[s.homeBtn, s.homeBtnSecondary]} onPress={() => setStep("settings")} activeOpacity={0.85}>
                  <View style={[s.homeBtnIcon, { backgroundColor: "rgba(255,255,255,0.08)" }]}>
                    <MaterialIcons name="settings" size={22} color="rgba(255,255,255,0.7)" />
                  </View>
                  <View style={s.homeBtnText}>
                    <Text style={s.homeBtnTitle}>Settings</Text>
                    <Text style={s.homeBtnSub}>Text size, icons, appearance</Text>
                  </View>
                  <MaterialIcons name="chevron-right" size={22} color="rgba(255,255,255,0.3)" />
                </TouchableOpacity>
              </Animated.View>
            )}

            {/* ── Code ── */}
            {step === "code" && (
              <Animated.View key="code" entering={FadeIn.duration(250)}>
                <TouchableOpacity onPress={() => { setStep("home"); setError(null); setCode(""); }} style={s.back}>
                  <Text style={s.backText}>← Back</Text>
                </TouchableOpacity>
                <Text style={s.stepTag}>Step 1 of 2</Text>
                <Text style={s.heading}>Enter class code</Text>
                <Text style={s.sub}>Get today's code from your teacher</Text>

                <TouchableOpacity activeOpacity={1} onPress={() => hiddenRef.current?.focus()} style={s.otpRow}>
                  {Array.from({ length: CODE_LEN }).map((_, i) => (
                    <CodeBox key={i} char={code[i] ?? ""} active={otpFocused && code.length === i} />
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
                  {loading ? <ActivityIndicator color="#fff" size="small" /> : <Text style={s.btnText}>Continue</Text>}
                </TouchableOpacity>
              </Animated.View>
            )}

            {/* ── Name ── */}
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
                  {loading ? <ActivityIndicator color="#fff" size="small" /> : <Text style={s.btnText}>Join Class</Text>}
                </TouchableOpacity>
              </Animated.View>
            )}

            {/* ── Settings ── */}
            {step === "settings" && (
              <Animated.View key="settings" entering={SlideInRight.duration(280)}>
                <TouchableOpacity onPress={() => setStep("home")} style={s.back}>
                  <Text style={s.backText}>← Back</Text>
                </TouchableOpacity>
                <Text style={s.heading}>Settings</Text>
                <Text style={[s.sub, { marginBottom: 24 }]}>Customize your experience</Text>

                <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 320 }}>
                  <SettingRow label="TEXT SIZE">
                    <Segments options={SIZE_OPTS} value={textSize} onChange={(v: SizeOption) => setTextSize(v)} />
                  </SettingRow>

                  <SettingRow label="ICON SIZE">
                    <Segments options={SIZE_OPTS} value={iconSize} onChange={(v: SizeOption) => setIconSize(v)} />
                  </SettingRow>

                  <SettingRow label="SHOW TEXT LABELS">
                    <View style={s.toggleRow}>
                      <Text style={s.toggleDesc}>{showText ? "Labels visible on board tiles" : "Labels hidden on board tiles"}</Text>
                      <Switch
                        value={showText}
                        onValueChange={setShowText}
                        trackColor={{ false: "rgba(255,255,255,0.1)", true: TEAL }}
                        thumbColor="#fff"
                      />
                    </View>
                  </SettingRow>

                  <SettingRow label="APPEARANCE">
                    <Segments
                      options={[{ value: "dark", label: "Dark" }, { value: "light", label: "Light" }]}
                      value={isDark ? "dark" : "light"}
                      onChange={(v: string) => { if ((v === "dark") !== isDark) toggleTheme(); }}
                    />
                  </SettingRow>
                </ScrollView>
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
  brand: { flex: 1, alignItems: "center", justifyContent: "center", paddingBottom: 16 },
  logoWrap: {
    width: 88, height: 88, borderRadius: 26, backgroundColor: TEAL,
    alignItems: "center", justifyContent: "center", marginBottom: 20,
    shadowColor: TEAL, shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.6, shadowRadius: 32, elevation: 16,
  },
  logoInner: { width: 46, height: 46, alignItems: "center", justifyContent: "center" },
  core:   { position: "absolute", width: 10, height: 10, borderRadius: 5,  backgroundColor: "#fff" },
  orbit1: { position: "absolute", width: 22, height: 22, borderRadius: 11, borderWidth: 2,   borderColor: "#fff" },
  orbit2: { position: "absolute", width: 34, height: 34, borderRadius: 17, borderWidth: 1.5, borderColor: "rgba(255,255,255,0.55)" },
  orbit3: { position: "absolute", width: 46, height: 46, borderRadius: 23, borderWidth: 1,   borderColor: "rgba(255,255,255,0.25)" },
  appName: { fontSize: 32, fontWeight: "800", color: "#fff", letterSpacing: -0.5 },
  appSub:  { fontSize: 13, color: "rgba(255,255,255,0.38)", marginTop: 5, letterSpacing: 0.2 },

  // Sheet
  sheet: {
    backgroundColor: NAVY2,
    borderTopLeftRadius: 28, borderTopRightRadius: 28,
    paddingHorizontal: 24, paddingTop: 24, paddingBottom: 44,
    borderTopWidth: 1, borderColor: "rgba(255,255,255,0.06)",
  },

  // Pills
  pills:     { flexDirection: "row", gap: 6, marginBottom: 22 },
  pill:      { height: 4, borderRadius: 2, flex: 1, backgroundColor: "rgba(255,255,255,0.1)" },
  pillActive:{ backgroundColor: TEAL },

  // Home buttons
  homeTitle: { fontSize: 22, fontWeight: "800", color: "#fff", letterSpacing: -0.4, marginBottom: 4 },
  homeSub:   { fontSize: 14, color: "rgba(255,255,255,0.4)", marginBottom: 20 },
  homeBtn: {
    flexDirection: "row", alignItems: "center", gap: 14,
    backgroundColor: "rgba(26,173,220,0.08)",
    borderWidth: 1.5, borderColor: "rgba(26,173,220,0.25)",
    borderRadius: 16, padding: 16, marginBottom: 12,
  },
  homeBtnSecondary: {
    backgroundColor: "rgba(255,255,255,0.04)",
    borderColor: "rgba(255,255,255,0.1)",
  },
  homeBtnIcon: {
    width: 44, height: 44, borderRadius: 12,
    alignItems: "center", justifyContent: "center",
  },
  homeBtnText: { flex: 1 },
  homeBtnTitle: { fontSize: 15, fontWeight: "700", color: "#fff", marginBottom: 2 },
  homeBtnSub:   { fontSize: 12, color: "rgba(255,255,255,0.4)" },

  // Typography
  stepTag: {
    fontSize: 11, fontWeight: "700", color: TEAL,
    letterSpacing: 1.4, textTransform: "uppercase", marginBottom: 8,
  },
  heading: { fontSize: 28, fontWeight: "800", color: "#fff", letterSpacing: -0.5, marginBottom: 6 },
  sub:     { fontSize: 14, color: "rgba(255,255,255,0.45)", marginBottom: 28 },
  hl:      { color: TEAL, fontWeight: "700" },

  // OTP
  otpRow: {
    flexDirection: "row", justifyContent: "space-between",
    marginBottom: 18, position: "relative",
  },
  hidden: { position: "absolute", width: "100%", height: "100%", opacity: 0 },

  // Name input
  nameInput: {
    backgroundColor: "rgba(255,255,255,0.06)",
    borderWidth: 1.5, borderColor: "rgba(255,255,255,0.12)",
    borderRadius: 14, paddingVertical: 16, paddingHorizontal: 18,
    fontSize: 18, fontWeight: "600", color: "#fff", marginBottom: 16,
  },
  nameInputErr: { borderColor: "#EF4444", backgroundColor: "rgba(239,68,68,0.07)" },

  // Feedback
  error: { fontSize: 13, color: "#F87171", fontWeight: "500", marginBottom: 12 },
  slow:  { fontSize: 12, color: "rgba(255,255,255,0.35)", marginBottom: 12 },

  // Button
  btn: {
    backgroundColor: TEAL, borderRadius: 14, paddingVertical: 16, alignItems: "center",
    shadowColor: TEAL, shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4, shadowRadius: 12, elevation: 8,
  },
  btnOff:  { opacity: 0.4 },
  btnText: { color: "#fff", fontSize: 16, fontWeight: "700", letterSpacing: 0.3 },

  // Back
  back:     { marginBottom: 14 },
  backText: { fontSize: 13, color: "rgba(255,255,255,0.45)", fontWeight: "600" },

  // Settings
  toggleRow: {
    flexDirection: "row", alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "rgba(255,255,255,0.06)",
    borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10,
  },
  toggleDesc: { fontSize: 13, color: "rgba(255,255,255,0.55)", flex: 1 },
});
