import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, { FadeInDown, FadeOutUp } from "react-native-reanimated";
import { Colors as C } from "../../constants/tokens";
import type { TeacherNotif } from "../../hooks/useTeacherNotif";

interface TeacherNotifBannerProps {
  notif:          TeacherNotif;
  topOffset:      number;
  onDismiss:      () => void;
  onOpenLiveCC:   () => void;
}

const TeacherNotifBanner: React.FC<TeacherNotifBannerProps> = ({
  notif,
  topOffset,
  onDismiss,
  onOpenLiveCC,
}) => (
  <Animated.View
    entering={FadeInDown.duration(320).springify()}
    exiting={FadeOutUp.duration(220)}
    style={[s.banner, { top: topOffset }]}
  >
    <View style={s.header}>
      <Text style={s.headerIcon}>📢</Text>
      <Text style={s.headerName}>{notif.name}</Text>
      <Pressable onPress={onDismiss} hitSlop={12} style={s.closeBtn}>
        <Text style={s.closeIcon}>✕</Text>
      </Pressable>
    </View>
    <Pressable onPress={() => { onOpenLiveCC(); onDismiss(); }}>
      <Text style={s.body} numberOfLines={4}>{notif.text}</Text>
      <Text style={s.tapHint}>Tap to open Live Captions →</Text>
    </Pressable>
  </Animated.View>
);

const s = StyleSheet.create({
  banner: {
    position: "absolute", left: 8, right: 8,
    backgroundColor: "#0F172A",
    borderRadius: 20, overflow: "hidden",
    borderWidth: 1.5, borderColor: "rgba(26,173,220,0.4)",
    shadowColor: "#000", shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.55, shadowRadius: 24, elevation: 20,
    zIndex: 999,
  },
  header: {
    flexDirection: "row", alignItems: "center",
    gap: 10, backgroundColor: C.teal,
    paddingHorizontal: 16, paddingVertical: 13,
  },
  headerIcon: { fontSize: 22 },
  headerName: { flex: 1, fontSize: 16, fontWeight: "800", color: "#fff" },
  closeBtn:   { padding: 2 },
  closeIcon:  { fontSize: 20, fontWeight: "700", color: "rgba(255,255,255,0.75)" },
  body: {
    fontSize: 18, fontWeight: "500", color: "#F1F5F9",
    lineHeight: 26, paddingHorizontal: 16, paddingTop: 14, paddingBottom: 8,
  },
  tapHint: {
    fontSize: 12, color: C.teal, fontWeight: "700",
    paddingHorizontal: 16, paddingBottom: 14,
  },
});

export default TeacherNotifBanner;
