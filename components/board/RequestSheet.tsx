import React from "react";
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AACCell from "./AACCell";
import IconImage from "./IconImage";
import type { AACIcon } from "../../constants/types";
import { FontSize, MAX_FONT_SCALE, Radius, TOUCH_MIN } from "../../constants/tokens";
import { useBoardLayout } from "../../hooks/useBoardLayout";
import { useBoardColors } from "../../utils/boardColors";
import { chunk } from "../../utils/aacUtils";

export type SheetType = "requests" | "emergency";

interface RequestSheetProps {
  visible: boolean;
  type: SheetType;
  requestIcons: AACIcon[];
  emergencyIcons: AACIcon[];
  onPress: (icon: AACIcon) => void;
  onClose: () => void;
}

const CFG = {
  requests:  { title: "Need Something?", note: "Tap a picture to ask your teacher." },
  emergency: { title: "Emergency",       note: "Tap a picture to alert your teacher right away." },
};

const RequestSheet: React.FC<RequestSheetProps> = ({
  visible, type, requestIcons, emergencyIcons, onPress, onClose,
}) => {
  const insets = useSafeAreaInsets();
  const L = useBoardLayout();
  const { ui, palette } = useBoardColors();
  const cfg = CFG[type];
  const emergency = type === "emergency";
  const colors = palette[emergency ? "emergency" : "needs"];
  const icons = emergency ? emergencyIcons : requestIcons;
  const rows = chunk(icons, L.cols);
  const headerBg = emergency ? ui.emergencyBg : ui.requestBg;
  const headerText = emergency ? ui.emergencyText : ui.requestText;

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <View style={s.root}>
        <Pressable style={s.overlay} onPress={onClose} accessibilityRole="button" accessibilityLabel="Close" />
        <View style={[s.sheet, { backgroundColor: ui.sheetBg, paddingBottom: Math.max(insets.bottom, 12) }]}>
          <View style={s.handle} />
          <View style={[s.header, { backgroundColor: headerBg, borderColor: emergency ? ui.emergencyBorder : ui.requestBorder }]}>
            {emergency
              ? <MaterialIcons name="warning" size={28} color={headerText} />
              : <IconImage emoji="✋" label="" size={28} />}
            <View style={{ flex: 1 }}>
              <Text style={[s.headerTitle, { color: headerText }]} maxFontSizeMultiplier={MAX_FONT_SCALE} accessibilityRole="header">
                {cfg.title}
              </Text>
              <Text style={[s.headerNote, { color: headerText }]} maxFontSizeMultiplier={MAX_FONT_SCALE}>{cfg.note}</Text>
            </View>
            <Pressable onPress={onClose} hitSlop={12} style={s.closeBtn}
              accessibilityRole="button" accessibilityLabel={`Close ${cfg.title}`}>
              <MaterialIcons name="close" size={26} color={headerText} />
            </Pressable>
          </View>
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ padding: L.pad, paddingBottom: L.pad + 8 }}
          >
            {rows.map((row, ri) => (
              <View key={ri} style={[s.row, { gap: L.gap, marginBottom: L.gap }]}>
                {row.map(icon => (
                  <AACCell
                    key={icon.id}
                    icon={icon}
                    onPress={(ic) => { onPress(ic); onClose(); }}
                    size={L.cell}
                    iconSize={L.iconSize}
                    labelSize={L.labelSize}
                    labelLineHeight={L.labelLineHeight}
                    colors={colors}
                    emergency={emergency}
                    badgeBg={ui.emergencyBg}
                  />
                ))}
                {row.length < L.cols && Array.from({ length: L.cols - row.length }).map((_, i) => (
                  <View key={`pad-${i}`} style={{ width: L.cell }} />
                ))}
              </View>
            ))}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const s = StyleSheet.create({
  root:    { flex: 1, justifyContent: "flex-end" },
  overlay: { ...StyleSheet.absoluteFill, backgroundColor: "rgba(0,0,0,0.55)" },
  sheet: {
    borderTopLeftRadius: 24, borderTopRightRadius: 24,
    maxHeight: "82%", overflow: "hidden",
  },
  handle: {
    width: 40, height: 4, borderRadius: 2, backgroundColor: "#94A3B8",
    alignSelf: "center", marginTop: 10, marginBottom: 6,
  },
  header: {
    flexDirection: "row", alignItems: "center", gap: 12,
    marginHorizontal: 12, borderRadius: Radius.lg, borderWidth: 2,
    paddingHorizontal: 16, paddingVertical: 12,
  },
  headerTitle: { fontSize: FontSize.lg, fontWeight: "900" },
  headerNote:  { fontSize: FontSize.sm, fontWeight: "600", marginTop: 2 },
  closeBtn:    { width: TOUCH_MIN, height: TOUCH_MIN, alignItems: "center", justifyContent: "center" },
  row:         { flexDirection: "row", alignItems: "stretch" },
});

export default RequestSheet;
