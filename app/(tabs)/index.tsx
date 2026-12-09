import React, { useEffect, useRef, useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View, SafeAreaView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { MaterialIcons } from "@expo/vector-icons";
import Animated, {
  FadeIn,
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";

import { useLiveCC }         from "../../contexts/LiveCCContext";
import { useAuth }           from "../../contexts/AuthContext";
import { useSessionManager } from "../../hooks/useSessionManager";
import { useTeacherNotif }   from "../../hooks/useTeacherNotif";
import { appendSentMessage } from "../../utils/sentMessages";
import AACBoard              from "../../components/screens/board";
import LiveCC                from "../../components/screens/livecc";
import BottomNav, { TabName } from "../../components/ui/BottomNav";
import TeacherNotifBanner    from "../../components/ui/TeacherNotifBanner";
import SettingsPanel         from "../../components/ui/SettingsPanel";
import { Colors as C }       from "../../constants/tokens";

const TEAL = "#1AADDC";
const NAVY = "#0F172A";

// ── Joining splash — shown while session code is being restored from storage ──
function JoiningSplash() {
  const pulse = useSharedValue(1);
  useEffect(() => {
    pulse.value = withRepeat(
      withSequence(withTiming(0.6, { duration: 800 }), withTiming(1, { duration: 800 })),
      -1, true,
    );
  }, []);
  const pulseStyle = useAnimatedStyle(() => ({ opacity: pulse.value }));

  return (
    <View style={ss.splashRoot}>
      <Animated.View entering={FadeIn.duration(300)} style={ss.splashLogoWrap}>
        <View style={ss.splashLogoInner}>
          <View style={ss.splashOrbit3} />
          <View style={ss.splashOrbit2} />
          <View style={ss.splashOrbit1} />
          <View style={ss.splashCore} />
        </View>
      </Animated.View>
      <Animated.Text entering={FadeInDown.delay(80).duration(300)} style={ss.splashTitle}>
        VocaLink
      </Animated.Text>
      <Animated.View entering={FadeInDown.delay(160).duration(300)} style={ss.splashSubRow}>
        <Animated.View style={[ss.splashDot, pulseStyle]} />
        <Text style={ss.splashSub}>Joining your class…</Text>
      </Animated.View>
    </View>
  );
}

// ── Pulsing live dot ──────────────────────────────────────────────────────────
function LiveDot() {
  const opacity = useSharedValue(1);
  useEffect(() => {
    opacity.value = withRepeat(
      withSequence(withTiming(0.3, { duration: 700 }), withTiming(1, { duration: 700 })),
      -1, true,
    );
  }, []);
  const animStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));
  return <Animated.View style={[ss.liveDot, animStyle]} />;
}

// ── Top session bar ───────────────────────────────────────────────────────────
function SessionBar({
  sessionCode,
  onLeave,
  onSettings,
  topInset,
}: {
  sessionCode: string | null;
  onLeave: () => void;
  onSettings: () => void;
  topInset: number;
}) {
  return (
    <View style={[ss.bar, { paddingTop: topInset + 10 }]}>
      <View style={ss.barLeft}>
        <LiveDot />
        <Text style={ss.barLabel}>Session Live</Text>
        {sessionCode ? (
          <View style={ss.codeChip}>
            <Text style={ss.codeText}>{sessionCode}</Text>
          </View>
        ) : null}
      </View>

      <View style={ss.barRight}>
        <TouchableOpacity style={ss.gearBtn} onPress={onSettings} activeOpacity={0.8}>
          <MaterialIcons name="settings" size={18} color="rgba(255,255,255,0.7)" />
        </TouchableOpacity>
        <TouchableOpacity style={ss.leaveBtn} onPress={onLeave} activeOpacity={0.8}>
          <MaterialIcons name="call-end" size={20} color="#fff" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

// ── Root session app ──────────────────────────────────────────────────────────
export default function SessionApp() {
  const { lines }  = useLiveCC();
  const { logout } = useAuth();
  const insets     = useSafeAreaInsets();
  const router     = useRouter();

  const [active,        setActive]       = useState<TabName>("board");
  const [confirmLeave,  setConfirmLeave] = useState(false);
  const [splashDone,    setSplashDone]   = useState(false);
  const [boardMounted,  setBoardMounted] = useState(false);
  const [showSettings,  setShowSettings] = useState(false);

  const { sessionCode, leaveSession, sessionLoading } = useSessionManager();
  const { notif, dismissNotif }                       = useTeacherNotif(lines);
  const mountTimeRef  = useRef(Date.now());
  const hadSessionRef = useRef(false);

  // Keep the joining splash up for at least 1.2 s after mount.
  useEffect(() => {
    if (sessionLoading) return;
    const elapsed   = Date.now() - mountTimeRef.current;
    const remaining = Math.max(0, 1200 - elapsed);
    const t = setTimeout(() => setSplashDone(true), remaining);
    return () => clearTimeout(t);
  }, [sessionLoading]);

  // Keep board mounted after first visit to avoid Reanimated remount lag.
  useEffect(() => {
    if (active === "board") setBoardMounted(true);
  }, [active]);

  // Auto-redirect to /join when the session ends while the student is in-app.
  useEffect(() => {
    if (sessionCode) {
      hadSessionRef.current = true;
    } else if (hadSessionRef.current) {
      hadSessionRef.current = false;
      leaveSession();
      logout().then(() => router.replace("/join"));
    }
  }, [sessionCode]);

  const handleLeave = () => setConfirmLeave(true);

  const confirmLeaveNow = () => {
    setConfirmLeave(false);
    hadSessionRef.current = false;
    leaveSession();
    logout().then(() => router.replace("/join"));
  };

  if (!splashDone) return <JoiningSplash />;

  return (
    <View style={ss.root}>
      <SessionBar
        sessionCode={sessionCode}
        onLeave={handleLeave}
        onSettings={() => setShowSettings(true)}
        topInset={insets.top}
      />

      <View style={ss.screen}>
        {boardMounted && (
          <View
            style={active === "board" ? ss.show : ss.hide}
            pointerEvents={active === "board" ? "auto" : "none"}
          >
            <AACBoard
              onSendToTeacher={(msg) => appendSentMessage(msg)}
              sessionCode={sessionCode}
            />
          </View>
        )}

        {active === "livecc" && (
          <Animated.View entering={FadeIn.duration(200)} style={ss.show}>
            <LiveCC sessionCode={sessionCode} />
          </Animated.View>
        )}
      </View>

      <BottomNav active={active} setActive={setActive} />

      {notif && (
        <TeacherNotifBanner
          notif={notif}
          topOffset={insets.top + 8}
          onDismiss={dismissNotif}
          onOpenLiveCC={() => setActive("livecc")}
        />
      )}

      {showSettings && (
        <View style={ss.settingsOverlay}>
          <SafeAreaView style={ss.settingsSheet}>
            <View style={ss.settingsHeader}>
              <Text style={ss.settingsTitle}>Settings</Text>
              <TouchableOpacity onPress={() => setShowSettings(false)} style={ss.settingsClose} activeOpacity={0.7}>
                <MaterialIcons name="close" size={22} color="rgba(255,255,255,0.6)" />
              </TouchableOpacity>
            </View>
            <Text style={ss.settingsSub}>Changes apply to the board instantly</Text>
            <SettingsPanel />
          </SafeAreaView>
        </View>
      )}

      {confirmLeave && (
        <View style={ss.overlay}>
          <View style={ss.dialog}>
            <Text style={ss.dialogTitle}>Leave Session?</Text>
            <Text style={ss.dialogBody}>
              You'll be removed and your teacher will be notified.
            </Text>
            <View style={ss.dialogBtns}>
              <TouchableOpacity style={ss.stayBtn} onPress={() => setConfirmLeave(false)} activeOpacity={0.8}>
                <Text style={ss.stayText}>Stay</Text>
              </TouchableOpacity>
              <TouchableOpacity style={ss.leaveConfirmBtn} onPress={confirmLeaveNow} activeOpacity={0.8}>
                <Text style={ss.leaveConfirmText}>Leave</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}
    </View>
  );
}

const ss = StyleSheet.create({
  // ── Joining splash ─────────────────────────────────────────────────────────
  splashRoot: {
    flex: 1, backgroundColor: NAVY,
    alignItems: "center", justifyContent: "center",
  },
  splashLogoWrap: {
    width: 88, height: 88, borderRadius: 26,
    backgroundColor: TEAL,
    alignItems: "center", justifyContent: "center",
    marginBottom: 22,
    shadowColor: TEAL,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.55, shadowRadius: 30,
    elevation: 16,
  },
  splashLogoInner: { width: 46, height: 46, alignItems: "center", justifyContent: "center" },
  splashCore:   { position: "absolute", width: 10, height: 10, borderRadius: 5, backgroundColor: "#fff" },
  splashOrbit1: { position: "absolute", width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: "#fff" },
  splashOrbit2: { position: "absolute", width: 34, height: 34, borderRadius: 17, borderWidth: 1.5, borderColor: "rgba(255,255,255,0.55)" },
  splashOrbit3: { position: "absolute", width: 46, height: 46, borderRadius: 23, borderWidth: 1,   borderColor: "rgba(255,255,255,0.25)" },
  splashTitle: {
    fontSize: 32, fontWeight: "800", color: "#fff", letterSpacing: -0.5,
  },
  splashSubRow: {
    flexDirection: "row", alignItems: "center", gap: 7, marginTop: 10,
  },
  splashDot: {
    width: 7, height: 7, borderRadius: 4, backgroundColor: TEAL,
  },
  splashSub: {
    fontSize: 14, color: "rgba(255,255,255,0.5)", fontWeight: "500",
  },

  root:   { flex: 1, backgroundColor: C.bg },
  screen: { flex: 1 },
  show:   { flex: 1 },
  hide:   { display: "none" },

  // ── Session bar ────────────────────────────────────────────────────────────
  bar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#0F172A",
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  barLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  barRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  gearBtn: {
    width: 38, height: 38, borderRadius: 19,
    backgroundColor: "rgba(255,255,255,0.08)",
    alignItems: "center", justifyContent: "center",
  },
  liveDot: {
    width: 8, height: 8, borderRadius: 4,
    backgroundColor: "#22C55E",
  },
  barLabel: {
    color: "#fff", fontSize: 13, fontWeight: "700", letterSpacing: 0.2,
  },
  codeChip: {
    backgroundColor: "rgba(255,255,255,0.12)",
    borderRadius: 6, paddingHorizontal: 8, paddingVertical: 2,
  },
  codeText: {
    color: "#1AADDC", fontSize: 12, fontWeight: "800", letterSpacing: 1.5,
  },

  // ── Leave button ───────────────────────────────────────────────────────────
  leaveBtn: {
    backgroundColor: "#EF4444",
    width: 38, height: 38, borderRadius: 19,
    alignItems: "center", justifyContent: "center",
    shadowColor: "#EF4444",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.5, shadowRadius: 6, elevation: 4,
  },

  // ── Settings overlay ───────────────────────────────────────────────────────
  settingsOverlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 999,
  },
  settingsSheet: {
    flex: 1,
    backgroundColor: "#0F172A",
    paddingHorizontal: 24,
    paddingTop: 8,
  },
  settingsHeader: {
    flexDirection: "row", alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 4, paddingVertical: 8,
  },
  settingsTitle: {
    fontSize: 24, fontWeight: "800", color: "#fff", letterSpacing: -0.4,
  },
  settingsClose: {
    width: 38, height: 38, borderRadius: 19,
    backgroundColor: "rgba(255,255,255,0.08)",
    alignItems: "center", justifyContent: "center",
  },
  settingsSub: {
    fontSize: 13, color: "rgba(255,255,255,0.4)", marginBottom: 28,
  },

  // ── Confirm overlay ────────────────────────────────────────────────────────
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.6)",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 999,
  },
  dialog: {
    backgroundColor: "#1E293B",
    borderRadius: 20,
    padding: 24,
    width: "80%",
    maxWidth: 320,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
  },
  dialogTitle: {
    fontSize: 18, fontWeight: "800", color: "#fff",
    marginBottom: 8, letterSpacing: -0.3,
  },
  dialogBody: {
    fontSize: 14, color: "rgba(255,255,255,0.55)",
    lineHeight: 20, marginBottom: 24,
  },
  dialogBtns: {
    flexDirection: "row", gap: 10,
  },
  stayBtn: {
    flex: 1, paddingVertical: 13, borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.08)",
    alignItems: "center",
  },
  stayText: {
    color: "#fff", fontSize: 15, fontWeight: "700",
  },
  leaveConfirmBtn: {
    flex: 1, paddingVertical: 13, borderRadius: 12,
    backgroundColor: "#EF4444",
    alignItems: "center",
  },
  leaveConfirmText: {
    color: "#fff", fontSize: 15, fontWeight: "700",
  },
});
