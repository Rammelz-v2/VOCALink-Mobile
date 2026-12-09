import React, { useEffect, useRef } from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Animated, {
  FadeIn, FadeInUp,
  useSharedValue, useAnimatedStyle,
  withRepeat, withSequence, withTiming,
} from "react-native-reanimated";
import { useLiveCC } from "../../contexts/LiveCCContext";
import { ScreenHeader } from "../ui/ScreenHeader";
import { FontSize, MAX_FONT_SCALE, Radius, Spacing } from "../../constants/tokens";
import { useBoardColors } from "../../utils/boardColors";
import IconImage from "../board/IconImage";
import { useTheme } from "../../contexts/ThemeContext";
import { useLayout } from "../../hooks/useLayout";

/** Captions may grow more with the system font size than board text: they wrap freely. */
const CAPTION_FONT_SCALE = 1.5;

interface LiveCCProps {
  setActive?: (tab: string) => void;
  sessionCode?: string | null;
}

const LiveCC: React.FC<LiveCCProps> = ({ setActive, sessionCode }) => {
  const { lines: rawLines, connected, teacherName } = useLiveCC();
  // ACK broadcasts are internal signals for the board — hide them from the transcript.
  const lines = rawLines.filter(l => !l.text.includes("[ACK]"));
  const { colors }      = useTheme();
  const { ui }          = useBoardColors();
  const { isTablet, isLandscape } = useLayout();
  const scrollRef = useRef<React.ElementRef<typeof ScrollView>>(null);

  // ── Pulsing live dot ──────────────────────────────────────────────────────
  const dotOpacity = useSharedValue(1);
  useEffect(() => {
    if (connected) {
      dotOpacity.value = withRepeat(
        withSequence(
          withTiming(0.25, { duration: 700 }),
          withTiming(1,    { duration: 700 }),
        ),
        -1,
        false,
      );
    } else {
      dotOpacity.value = 1;
    }
  }, [connected]);

  const dotStyle = useAnimatedStyle(() => ({
    opacity: dotOpacity.value,
  }));

  // ── No session gate ───────────────────────────────────────────────────────
  if (!sessionCode) {
    return (
      <SafeAreaView style={[s.safe, { backgroundColor: colors.bg }]} edges={["top", "left", "right"]}>
        <Animated.View entering={FadeIn.duration(400)} style={s.noSessionScreen}>
          <Text style={s.noSessionEmoji}>🔒</Text>
          <Text style={[s.noSessionTitle, { color: colors.text }]}>No Active Session</Text>
          <Text style={[s.noSessionSub, { color: colors.text2 }]}>
            Ask your teacher for the session code, then enter it on the Home screen to join.
          </Text>
          <TouchableOpacity
            style={s.noSessionBtn}
            onPress={() => setActive?.("home")}
            activeOpacity={0.82}
          >
            <Text style={s.noSessionBtnText}>Go to Home →</Text>
          </TouchableOpacity>
        </Animated.View>
      </SafeAreaView>
    );
  }

  const captionFeed = (
    <View style={s.ccContainer}>
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={s.feed}
        showsVerticalScrollIndicator={true}
        onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
      >
        {lines.length === 0 ? (
          <Animated.View entering={FadeIn.duration(500)} style={s.emptyWrap}>
            <Text style={s.emptyEmoji}>📡</Text>
            <Text style={[s.emptyText, { color: colors.text2 }]}>Waiting for {teacherName} to speak…</Text>
          </Animated.View>
        ) : (
          lines.map((line, idx) => {
            const isLatest  = idx === lines.length - 1;
            const isStudent = line.speaker === "student";

            if (line.speaker === "event") {
              const cfg: Record<string, { bg: string; color: string; icon: string }> = {
                join:  { bg: "rgba(34,197,94,0.12)",  color: "#4ADE80", icon: "🟢" },
                leave: { bg: "rgba(239,68,68,0.12)",  color: "#F87171", icon: "🔴" },
                start: { bg: "rgba(26,173,220,0.12)", color: "#1AADDC", icon: "🎙️" },
                end:   { bg: "rgba(100,116,139,0.15)",color: "#94A3B8", icon: "🔒" },
              };
              const c = cfg[line.eventKind ?? "start"];
              return (
                <Animated.View key={line.id} entering={isLatest ? FadeInUp.duration(280).springify() : undefined}
                  style={[s.eventLine, { backgroundColor: ui.ccEventBg }]}>
                  <Text style={{ fontSize: 14 }} accessible={false}>{c.icon}</Text>
                  <Text style={[s.eventText, { color: ui.ccEvent }]} maxFontSizeMultiplier={CAPTION_FONT_SCALE}>{line.text}</Text>
                  <Text style={[s.eventTime, { color: ui.ccEvent }]} maxFontSizeMultiplier={CAPTION_FONT_SCALE}>{line.time}</Text>
                </Animated.View>
              );
            }

            // Teacher lines are plain captions; the student's AAC messages sit in a
            // green bubble with an "AAC" tag, so the two are never confused.
            const textSize = isTablet ? (isLatest ? 34 : 28) : (isLatest ? 28 : 24);
            return (
              <Animated.View
                key={line.id}
                entering={isLatest ? FadeInUp.duration(280).springify() : undefined}
                style={isStudent
                  ? [s.ccRow, s.ccStudent, { backgroundColor: ui.ccStudentBubble, borderColor: ui.ccStudentBorder }]
                  : s.ccRow}
                accessibilityLiveRegion={isLatest ? "polite" : "none"}
              >
                {isLatest && !isStudent && (
                  <View style={[s.activeBar, { backgroundColor: ui.ccTeacherName }]} />
                )}
                <Text
                  style={[s.speakerLabel, { color: isStudent ? ui.ccStudentName : ui.ccTeacherName }, isTablet && s.speakerLabelTablet]}
                  maxFontSizeMultiplier={CAPTION_FONT_SCALE}
                >
                  {isStudent ? `${line.name} (AAC)` : line.name}
                </Text>
                <Text
                  style={[
                    s.ccText,
                    { color: isLatest ? ui.ccLatest : ui.ccOld, fontSize: textSize, lineHeight: Math.round(textSize * 1.3) },
                    isLatest && s.ccTextLatest,
                  ]}
                  maxFontSizeMultiplier={CAPTION_FONT_SCALE}
                >
                  {line.text}
                  {line.failed ? "  ⚠️ not sent" : ""}
                </Text>
              </Animated.View>
            );
          })
        )}
      </ScrollView>
    </View>
  );

  const controls = (
    <View style={[s.bottomArea, { backgroundColor: colors.surface, borderTopColor: colors.border }, isTablet && isLandscape && s.sidePanel]}>
      <View style={s.statusRow}>
        <Animated.View style={[s.liveOrb, !connected && s.liveOrbOff, dotStyle]} />
        <Text style={[s.statusText, { color: ui.ccStatus }, isTablet && { fontSize: FontSize.base }]}
          maxFontSizeMultiplier={MAX_FONT_SCALE}>
          {connected ? `Live · ${teacherName}  ·  Code: ${sessionCode}` : "Connecting to class…"}
        </Text>
      </View>

      <TouchableOpacity
        style={[s.aacBtn, { backgroundColor: colors.tealLight, borderColor: colors.border }]}
        onPress={() => setActive?.("board")}
        activeOpacity={0.82}
        accessibilityRole="button"
        accessibilityLabel="Open AAC Board"
      >
        <View style={s.aacBtnIconWrap}>
          <IconImage emoji="🗣️" label="AAC" size={isTablet ? 36 : 30} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[s.aacBtnTitle, { color: colors.text }, isTablet && { fontSize: FontSize.lg }]}>Open AAC Board</Text>
          <Text style={[s.aacBtnSub, { color: colors.text2 }]}>Build a full message for your teacher</Text>
        </View>
        <Text style={[s.aacBtnArrow, { color: colors.text3 }]}>›</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={[s.safe, { backgroundColor: colors.bg }]} edges={["top", "left", "right"]}>
      <ScreenHeader
        title="Live Captions"
        subtitle={connected ? `● Live · ${teacherName}` : "○ Connecting…"}
      />

      {isTablet && isLandscape ? (
        <View style={s.landscapeRow}>
          {captionFeed}
          {controls}
        </View>
      ) : (
        <>
          {captionFeed}
          {controls}
        </>
      )}
    </SafeAreaView>
  );
};

const TEAL   = "#1AADDC";

const s = StyleSheet.create({
  safe: { flex: 1 },

  // No-session gate
  noSessionScreen: { flex: 1, alignItems: "center", justifyContent: "center", padding: Spacing.xl, gap: 16 },
  noSessionEmoji:  { fontSize: 64 },
  noSessionTitle:  { fontSize: 22, fontWeight: "800", color: "#F9FAFB", textAlign: "center" },
  noSessionSub:    { fontSize: FontSize.base, color: "#6B7280", textAlign: "center", lineHeight: 26 },
  noSessionBtn:    { marginTop: 8, backgroundColor: "#1AADDC", borderRadius: 999, paddingHorizontal: 28, paddingVertical: 14 },
  noSessionBtnText:{ fontSize: FontSize.base, fontWeight: "800", color: "#FFF" },

  // Caption area
  ccContainer: { flex: 1 },
  feed:        { padding: Spacing.lg, gap: 16, flexGrow: 1 },

  emptyWrap:  { alignItems: "center", marginTop: 60, gap: 12 },
  emptyEmoji: { fontSize: 36, opacity: 0.5 },
  emptyText:  { fontSize: FontSize.base, color: "#6B7280", fontStyle: "italic", textAlign: "center", lineHeight: 24 },

  eventLine: { flexDirection: "row", alignItems: "center", gap: 8, borderRadius: 8, paddingHorizontal: 14, paddingVertical: 7, marginHorizontal: 2 },
  eventText: { flex: 1, fontSize: FontSize.sm, fontWeight: "600", fontStyle: "italic" },
  eventTime: { fontSize: FontSize.xs, fontWeight: "600" },

  ccRow:           { paddingLeft: 14, gap: 2 },
  ccStudent:       { alignSelf: "flex-end", maxWidth: "92%", borderWidth: 2, borderRadius: Radius.lg, paddingHorizontal: 14, paddingVertical: 8 },
  activeBar:          { width: 4, top: 0, bottom: 0, position: "absolute", left: 0, borderRadius: 2 },
  speakerLabel:       { fontSize: FontSize.base, fontWeight: "800" },
  speakerLabelTablet: { fontSize: FontSize.md },
  ccText:             { fontWeight: "500" },
  ccTextLatest:       { fontWeight: "700" },

  // Bottom area
  bottomArea: {
    borderTopWidth: 1,
    paddingHorizontal: Spacing.lg,
    paddingTop: 14, paddingBottom: 18,
    gap: 12,
  },
  statusRow:  { flexDirection: "row", alignItems: "center", gap: 8 },
  liveOrb:    { width: 8, height: 8, borderRadius: 999, backgroundColor: TEAL },
  liveOrbOff: { backgroundColor: "#4B5563" },
  statusText: { fontSize: FontSize.sm, fontWeight: "600", letterSpacing: 0.2 },

  aacBtn: {
    flexDirection: "row", alignItems: "center", gap: 14,
    backgroundColor: "#2D2B52",
    borderRadius: Radius.lg, padding: 16,
    borderWidth: 1.5, borderColor: "rgba(83,74,183,0.55)",
  },
  aacBtnIconWrap: {
    width: 48, height: 48, borderRadius: 14,
    backgroundColor: "#1AADDC",
    alignItems: "center", justifyContent: "center",
  },
  aacBtnTitle: { fontSize: FontSize.md, fontWeight: "800", color: "#F3F4F6" },
  aacBtnSub:   { fontSize: FontSize.xs, color: "#6B7280", marginTop: 3, fontWeight: "500" },
  aacBtnArrow: { fontSize: 26, color: "#534AB7", fontWeight: "300", marginRight: 2 },

  // Tablet landscape split layout
  landscapeRow: { flex: 1, flexDirection: "row" },
  sidePanel: {
    width: 320,
    borderTopWidth: 0,
    borderLeftWidth: 1,
    borderLeftColor: "#E2E8F0",
    justifyContent: "center",
  },
});

export default LiveCC;
