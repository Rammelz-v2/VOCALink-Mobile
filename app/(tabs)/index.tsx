import React, { useEffect, useRef, useState } from "react";
import { Alert, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { MaterialIcons } from "@expo/vector-icons";
import Animated, {
  FadeIn,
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
import { Colors as C }       from "../../constants/tokens";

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
  topInset,
}: {
  sessionCode: string | null;
  onLeave: () => void;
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

      <TouchableOpacity style={ss.leaveBtn} onPress={onLeave} activeOpacity={0.8}>
        <MaterialIcons name="call-end" size={20} color="#fff" />
      </TouchableOpacity>
    </View>
  );
}

// ── Root session app ──────────────────────────────────────────────────────────
export default function SessionApp() {
  const { lines }  = useLiveCC();
  const { logout } = useAuth();
  const insets     = useSafeAreaInsets();
  const router     = useRouter();

  const [active, setActive] = useState<TabName>("board");

  const { sessionCode, leaveSession } = useSessionManager();
  const { notif, dismissNotif }       = useTeacherNotif(lines);

  // Keep board mounted after first visit to avoid Reanimated remount lag
  const [boardMounted, setBoardMounted] = useState(false);
  useEffect(() => {
    if (active === "board") setBoardMounted(true);
  }, [active]);

  // Auto-redirect to /join when the session ends while the student is in-app.
  // hadSession tracks whether we ever had a live sessionCode so we don't
  // redirect on the initial null→code→null restore cycle.
  const hadSessionRef = useRef(false);
  useEffect(() => {
    if (sessionCode) {
      hadSessionRef.current = true;
    } else if (hadSessionRef.current) {
      // sessionCode went from non-null to null — session ended
      hadSessionRef.current = false;
      leaveSession();
      logout().then(() => router.replace("/join"));
    }
  }, [sessionCode]);

  const handleLeave = () => {
    Alert.alert(
      "Leave Session?",
      "You'll be removed from the session and your teacher will be notified.",
      [
        { text: "Stay", style: "cancel" },
        {
          text: "Leave",
          style: "destructive",
          onPress: () => {
            // Clear hadSessionRef first so the auto-redirect effect doesn't
            // also fire when sessionCode flips to null below.
            hadSessionRef.current = false;
            leaveSession();
            logout().then(() => router.replace("/join"));
          },
        },
      ],
    );
  };

  return (
    <View style={ss.root}>
      <SessionBar sessionCode={sessionCode} onLeave={handleLeave} topInset={insets.top} />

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
    </View>
  );
}

const ss = StyleSheet.create({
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
});
