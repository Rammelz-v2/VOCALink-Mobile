import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Pressable, ScrollView, StyleSheet, Text, View,
} from "react-native";
import { GestureDetector, Gesture, FlatList } from "react-native-gesture-handler";
import { SafeAreaView } from "react-native-safe-area-context";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
  withSpring,
  runOnJS,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import * as Speech from "expo-speech";
import axios from "axios";

import { useLiveCC } from "../../contexts/LiveCCContext";
import { AAC_ICONS } from "../../constants/mockdata";
import { API_BASE_URL } from "../../constants/api";
import { useAuth } from "../../contexts/AuthContext";
import { Colors as C, FontSize, MAX_FONT_SCALE, Radius, TOUCH_MIN } from "../../constants/tokens";
import { useTheme } from "../../contexts/ThemeContext";
import type { AACCategory, AACIcon } from "../../constants/types";
import { ScreenHeader } from "../ui/ScreenHeader";
import { useBoardLayout } from "../../hooks/useBoardLayout";
import { useBoardColors } from "../../utils/boardColors";
import { MaterialIcons } from "@expo/vector-icons";
import AACCell from "../board/AACCell";
import IconImage from "../board/IconImage";
import MessageBuilder from "../board/MessageBuilder";
import SmartSuggestions, { Prediction } from "../board/SmartSuggestions";
import CategoryTabs, { CATEGORIES } from "../board/CategoryTabs";
import ActionBar from "../board/ActionBar";
import RequestSheet, { SheetType } from "../board/RequestSheet";
import {
  REQUEST_TYPE_BY_ICON_ID,
  REQUEST_PHRASE,
  REQUESTS_ICON_IDS,
  EMERGENCY_ICON_IDS,
} from "../../constants/aacData";
import { parsePredictions } from "../../utils/aacUtils";
import { predictNextIcons } from "../../utils/lstmPredict";

const PREDICT_TOP_K = 5;

interface AACBoardProps {
  onSendToTeacher?: (message: string) => void;
  sessionCode?: string | null;
}

const AACBoard: React.FC<AACBoardProps> = ({ onSendToTeacher, sessionCode }) => {
  const { token, user }  = useAuth();
  const { colors }       = useTheme();
  const { lines }        = useLiveCC();
  const L = useBoardLayout();
  const { ui, forIcon } = useBoardColors();
  const reduceMotion = useReducedMotion();
  const [category, setCategory] = useState<AACCategory>("all");
  const categoryRef   = useRef<AACCategory>("all");
  const catScrollRef  = useRef<React.ElementRef<typeof ScrollView>>(null);

  useEffect(() => {
    const idx = CATEGORIES.findIndex(c => c.id === category);
    if (idx < 0 || !catScrollRef.current) return;
    catScrollRef.current.scrollTo({ x: Math.max(0, idx * 88 - 60), animated: true });
  }, [category]);

  const dragX    = useSharedValue(0);
  const catIdxSV = useSharedValue(0);

  useEffect(() => {
    categoryRef.current = category;
    catIdxSV.value = CATEGORIES.findIndex(c => c.id === category);
    dragX.value = 0; // snap after tab-tap or post-swipe re-render
  }, [category]);

  const doSetCategory = (id: AACCategory) => {
    setCategory(id);
    Haptics.selectionAsync();
  };

  const swipeGesture = useMemo(() =>
    Gesture.Pan()
      .activeOffsetX([-20, 20])
      .failOffsetY([-15, 15])
      .onChange((e) => { dragX.value = e.translationX; })
      .onEnd((e) => {
        const dx  = e.translationX;
        const idx = catIdxSV.value;
        if (dx < -60 && idx < CATEGORIES.length - 1) {
          // Snap back, then switch — content swap is instant (no remount needed).
          dragX.value = withTiming(0, { duration: 150 }, () => {
            runOnJS(doSetCategory)(CATEGORIES[idx + 1].id);
          });
        } else if (dx > 60 && idx > 0) {
          dragX.value = withTiming(0, { duration: 150 }, () => {
            runOnJS(doSetCategory)(CATEGORIES[idx - 1].id);
          });
        } else {
          dragX.value = withSpring(0, { damping: 20, stiffness: 250 });
        }
      }),
  []);

  // With the system "reduce motion" setting on, the grid doesn't follow the finger.
  const gridAnimStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: reduceMotion ? 0 : dragX.value }],
  }), [reduceMotion]);

  const [selected, setSelected] = useState<AACIcon[]>([]);
  const [speaking, setSpeaking] = useState(false);
  const [sent, setSent]         = useState(false);
  const [requestSent, setRequestSent]       = useState<string | null>(null);
  const [pendingRequest, setPendingRequest] = useState<{ id: number; note: string } | null>(null);
  const [ackFeedback,   setAckFeedback]     = useState<string | null>(null);
  const [sheetOpen,     setSheetOpen]       = useState(false);
  const [sheetType,     setSheetType]       = useState<SheetType>("requests");

  // ── LSTM next-icon prediction (on-device, FastAPI /predict-next/ fallback) ──
  const [predictions, setPredictions]       = useState<Prediction[]>([]);
  const [predictLoading, setPredictLoading] = useState(false);

  useEffect(() => {
    // Suggestions only appear inside a session, as before
    if (!token || !sessionCode) return;

    // The LSTM runs on the phone (utils/lstmPredict.ts, weights bundled in
    // assets/model), so a tap needs no network call. The server request below
    // is only a fallback for when the bundled model fails to load.
    const sequence = selected.map(s => s.id);
    const local = predictNextIcons(sequence, PREDICT_TOP_K);
    if (local) {
      const lastId = sequence[sequence.length - 1];
      setPredictions(
        parsePredictions({ predictions: local.map(p => ({ icon_id: p.id, probability: p.probability })) })
          .filter(p => p.icon.id !== lastId)
      );
      setPredictLoading(false);
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setPredictLoading(true);
      try {
        const res = await axios.post(
          `${API_BASE_URL}/predict-next/`,
          { sequence: selected.map(s => s.id), top_k: PREDICT_TOP_K },
          { headers: { Authorization: `Bearer ${token}` }, signal: controller.signal, timeout: 8000 }
        );
        const lastId = selected[selected.length - 1]?.id;
        setPredictions(
          parsePredictions(res.data).filter(p => p.icon.id !== lastId).slice(0, PREDICT_TOP_K)
        );
      } catch (err) {
        if (!axios.isCancel(err)) setPredictions([]);
      } finally {
        if (!controller.signal.aborted) setPredictLoading(false);
      }
    }, 250);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [selected, token, sessionCode]);

  // Watch the Live CC feed for an acknowledgment broadcast sent by the teacher on acknowledge.
  const prevLinesLenRef = useRef(lines.length);
  useEffect(() => {
    const newLines = lines.slice(prevLinesLenRef.current);
    prevLinesLenRef.current = lines.length;
    if (!pendingRequest || !newLines.length) return;
    const ack = newLines.find(l => l.speaker === "teacher" && l.text.includes("[ACK]"));
    if (ack) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setAckFeedback("Your teacher acknowledged your request");
      setPendingRequest(null);
      setTimeout(() => setAckFeedback(null), 5000);
    }
  }, [lines, pendingRequest]);

  // Icons of each tab, computed once. Only the active tab is rendered, in a
  // virtualized FlatList, so off-screen cells aren't mounted.
  const iconsByCategory = useMemo(() => {
    const filter = (cat: AACCategory): AACIcon[] =>
      cat === "all"      ? AAC_ICONS.filter(i => !REQUESTS_ICON_IDS.has(i.id) && !EMERGENCY_ICON_IDS.has(i.id)) :
      cat === "requests" ? AAC_ICONS.filter(i => REQUESTS_ICON_IDS.has(i.id)) :
      cat === "emergency"? AAC_ICONS.filter(i => EMERGENCY_ICON_IDS.has(i.id)) :
                           AAC_ICONS.filter(i => i.category === cat);
    const result: Record<string, AACIcon[]> = {};
    CATEGORIES.forEach(cat => { result[cat.id] = filter(cat.id as AACCategory); });
    return result;
  }, []);
  const requestIcons   = useMemo(() => AAC_ICONS.filter(i => REQUESTS_ICON_IDS.has(i.id)),  []);
  const emergencyIcons = useMemo(() => AAC_ICONS.filter(i => EMERGENCY_ICON_IDS.has(i.id)), []);

  const messageText = selected.map(i => i.label).join(" ");

  const handleIconPress = useCallback((icon: AACIcon) => {
    const requestType = REQUEST_TYPE_BY_ICON_ID[icon.id];

    if (requestType) {
      const name   = user?.first_name || user?.username || "Student";
      const phrase = REQUEST_PHRASE[icon.id] ?? `wants ${icon.label.toLowerCase()}`;
      const note   = `${name} ${phrase}`;
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      axios.post(
        `${API_BASE_URL}/requests/`,
        { request_type: requestType, note, session_code: sessionCode ?? undefined },
        { headers: { Authorization: `Bearer ${token}` } }
      ).then((res) => {
        setRequestSent(note);
        setPendingRequest({ id: res.data.id, note });
        setTimeout(() => setRequestSent(null), 3000);
      }).catch(() => {
        setRequestSent(`${note} — not sent, try again`);
        setTimeout(() => setRequestSent(null), 3000);
      });
      return;
    }

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelected(prev => [...prev, icon]);
  }, [user, token, sessionCode]);

  const renderCell = useCallback(({ item }: { item: AACIcon }) => (
    <AACCell
      icon={item}
      onPress={handleIconPress}
      size={L.cell}
      iconSize={L.iconSize}
      labelSize={L.labelSize}
      labelLineHeight={L.labelLineHeight}
      colors={forIcon(item)}
    />
  ), [handleIconPress, L.cell, L.iconSize, L.labelSize, L.labelLineHeight, forIcon]);

  const handleSpeak = () => {
    if (!selected.length) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setSpeaking(true);
    Speech.speak(messageText, {
      language: "en", pitch: 1.0, rate: 0.85,
      onDone: () => setSpeaking(false),
      onError: () => setSpeaking(false),
    });
  };

  const handleSend = () => {
    if (!selected.length || sent) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onSendToTeacher?.(messageText);

    const headers = { Authorization: `Bearer ${token}` };
    axios.post(`${API_BASE_URL}/logs/`,
      {
        icon_id: "message",
        icon_label: messageText,
        message: messageText,
        icon_sequence: selected.map(i => i.id),
        session_code: sessionCode ?? undefined,
      },
      { headers }
    ).catch(() => {});

    setSent(true);
    setTimeout(() => { setSent(false); setSelected([]); }, 2000);
  };

  if (!sessionCode) {
    return (
      <SafeAreaView style={[s.safe, { backgroundColor: colors.bg }]} edges={["top", "left", "right", "bottom"]}>
        <ScreenHeader title="AAC Board" subtitle="Waiting for session..." />
        <View style={s.noSessionWrap}>
          <Text style={s.noSessionEmoji}>⏳</Text>
          <Text style={[s.noSessionTitle, { color: colors.text }]}>No Active Session</Text>
          <Text style={[s.noSessionSub, { color: colors.text3 }]}>
            Wait for your teacher to start a session.{"\n"}
            The board will unlock automatically.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[s.safe, { backgroundColor: colors.bg }]} edges={["top", "left", "right", "bottom"]}>

      <ScreenHeader
        title="AAC Board"
        subtitle="🔴 Session Live — teacher is watching"
        right={selected.length > 0 ? (
          <Pressable
            onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy); setSelected([]); }}
            accessibilityRole="button"
            accessibilityLabel="Clear the message"
            style={({ pressed }) => [s.clearBtn, { backgroundColor: ui.clearBg, borderColor: ui.clearBorder }, pressed && { opacity: 0.8 }]}
          >
            <MaterialIcons name="close" size={20} color={ui.clearText} />
            <Text style={[s.clearBtnText, { color: ui.clearText }]} maxFontSizeMultiplier={MAX_FONT_SCALE}>Clear</Text>
          </Pressable>
        ) : undefined}
      />

      {requestSent && (
        <View style={s.requestToast}>
          <Text style={s.requestToastText}>{requestSent}</Text>
        </View>
      )}

      {ackFeedback && (
        <View style={s.ackToast}>
          <Text style={s.ackToastText}>{ackFeedback}</Text>
        </View>
      )}

      <MessageBuilder
        selected={selected}
        onRemove={(idx) => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          setSelected(prev => prev.filter((_, i) => i !== idx));
        }}
      />

      <SmartSuggestions
        predictions={predictions}
        predictLoading={predictLoading}
        onPress={handleIconPress}
      />

      <CategoryTabs
        category={category}
        setCategory={setCategory}
        isTablet={L.isTablet}
        hPad={L.pad}
        catScrollRef={catScrollRef}
      />

      <GestureDetector gesture={swipeGesture}>
        <Animated.View style={[s.gridOuter, gridAnimStyle]}>
          <FlatList
            key={`${category}-${L.cols}`}
            data={iconsByCategory[category] ?? []}
            renderItem={renderCell}
            keyExtractor={(icon) => icon.id}
            numColumns={L.cols}
            columnWrapperStyle={{ gap: L.gap }}
            contentContainerStyle={{ padding: L.pad, paddingBottom: 20, gap: L.gap }}
            showsVerticalScrollIndicator={false}
            initialNumToRender={L.cols * 4}
            maxToRenderPerBatch={L.cols * 3}
            windowSize={5}
            removeClippedSubviews
          />
        </Animated.View>
      </GestureDetector>

      {/* Request / Emergency quick-access bar. Emergency is solid red and sits on its own,
          so it can't be mistaken for an ordinary request. */}
      <View style={[s.requestBar, { paddingHorizontal: L.pad }]}>
        <Pressable
          style={({ pressed }) => [s.sheetBtn, { backgroundColor: ui.requestBg, borderColor: ui.requestBorder }, pressed && s.sheetBtnPressed]}
          onPress={() => { setSheetType("requests"); setSheetOpen(true); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); }}
          disabled={!sessionCode}
          accessibilityRole="button"
          accessibilityLabel="Need something? Ask your teacher"
        >
          <IconImage emoji="✋" label="" size={24} />
          <Text style={[s.sheetBtnLabel, { color: ui.requestText }]} maxFontSizeMultiplier={MAX_FONT_SCALE}>Need Something?</Text>
        </Pressable>
        <View style={[s.emergencyDivider, { backgroundColor: ui.emergencyBg }]} />
        <Pressable
          style={({ pressed }) => [s.sheetBtn, s.emergencyBtn, { backgroundColor: ui.emergencyBg, borderColor: ui.emergencyBorder }, pressed && s.sheetBtnPressed]}
          onPress={() => { setSheetType("emergency"); setSheetOpen(true); Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning); }}
          disabled={!sessionCode}
          accessibilityRole="button"
          accessibilityLabel="Emergency"
          accessibilityHint="Opens emergency alerts for your teacher"
        >
          <MaterialIcons name="warning" size={24} color={ui.emergencyText} />
          <Text style={[s.sheetBtnLabel, { color: ui.emergencyText }]} maxFontSizeMultiplier={MAX_FONT_SCALE}>Emergency</Text>
        </Pressable>
      </View>

      <ActionBar
        hasSelection={selected.length > 0}
        speaking={speaking}
        sent={sent}
        onSpeak={handleSpeak}
        onSend={handleSend}
      />

      <RequestSheet
        visible={sheetOpen}
        type={sheetType}
        requestIcons={requestIcons}
        emergencyIcons={emergencyIcons}
        onPress={handleIconPress}
        onClose={() => setSheetOpen(false)}
      />

    </SafeAreaView>
  );
};

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },

  noSessionWrap: {
    flex: 1, alignItems: "center", justifyContent: "center", padding: 40,
  },
  noSessionEmoji: { fontSize: 64, marginBottom: 20 },
  noSessionTitle: {
    fontSize: FontSize.xl, fontWeight: "800",
    textAlign: "center", marginBottom: 12, letterSpacing: -0.5,
  },
  noSessionSub: {
    fontSize: FontSize.base, textAlign: "center",
    lineHeight: 24, fontWeight: "500",
  },

  clearBtn: {
    flexDirection: "row", alignItems: "center", gap: 4,
    paddingHorizontal: 14, minHeight: TOUCH_MIN,
    borderRadius: Radius.full, borderWidth: 2,
  },
  clearBtnText: { fontSize: FontSize.base, fontWeight: "800" },

  requestToast: {
    marginHorizontal: 16, marginTop: 10, padding: 12, borderRadius: Radius.md,
    backgroundColor: "#FDECEC", borderWidth: 1.5, borderColor: "#FCA5A5",
    alignItems: "center",
  },
  requestToastText: { fontSize: FontSize.sm, fontWeight: "700", color: "#B91C1C" },

  ackToast: {
    marginHorizontal: 16, marginTop: 6, padding: 12, borderRadius: Radius.md,
    backgroundColor: "#DCFCE7", borderWidth: 1.5, borderColor: "#86EFAC",
    alignItems: "center",
  },
  ackToastText: { fontSize: FontSize.sm, fontWeight: "700", color: "#15803D" },

  requestBar: {
    flexDirection: "row", alignItems: "center", gap: 10,
    paddingTop: 8, paddingBottom: 2,
  },
  sheetBtn: {
    flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center",
    gap: 8, minHeight: TOUCH_MIN + 4, borderRadius: Radius.lg, borderWidth: 2,
  },
  emergencyBtn:     { flex: 0.8 },
  emergencyDivider: { width: 3, alignSelf: "stretch", borderRadius: 2, marginVertical: 4 },
  sheetBtnPressed:  { opacity: 0.85, transform: [{ scale: 0.98 }] },
  sheetBtnLabel:    { fontSize: FontSize.base, fontWeight: "800" },

  gridOuter: { flex: 1, overflow: "hidden" },
});

export default AACBoard;
