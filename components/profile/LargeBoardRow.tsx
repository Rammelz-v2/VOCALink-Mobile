import React from "react";
import { StyleSheet, Switch, Text, View } from "react-native";
import * as Haptics from "expo-haptics";
import { FontSize, MAX_FONT_SCALE, Radius, Spacing } from "../../constants/tokens";
import { useTheme } from "../../contexts/ThemeContext";
import { useBoardLayout } from "../../hooks/useBoardLayout";
import { setLargeBoard } from "../../utils/boardSettings";

/** Profile setting: fewer columns on the AAC board, with bigger pictures and words. */
const LargeBoardRow: React.FC = () => {
  const { colors } = useTheme();
  const { large, cols, isTablet } = useBoardLayout();

  const toggle = (on: boolean) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setLargeBoard(on);
  };

  return (
    <View style={[s.row, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <View style={s.left}>
        <Text style={{ fontSize: 18 }} accessible={false}>🔍</Text>
        <View style={{ flex: 1 }}>
          <Text style={[s.label, { color: colors.text }]} maxFontSizeMultiplier={MAX_FONT_SCALE}>Large board</Text>
          <Text style={[s.sub, { color: colors.text2 }]} maxFontSizeMultiplier={MAX_FONT_SCALE}>
            {large ? `On · ${cols} pictures per row` : `Off · ${cols} pictures per row`}
            {isTablet ? "" : " · bigger pictures and words"}
          </Text>
        </View>
      </View>
      <Switch
        value={large}
        onValueChange={toggle}
        accessibilityLabel="Large board"
        accessibilityHint="Shows fewer, bigger pictures on the AAC board"
        trackColor={{ false: "#CBD5E1", true: "rgba(3,105,161,0.45)" }}
        thumbColor={large ? "#0369A1" : "#64748B"}
      />
    </View>
  );
};

const s = StyleSheet.create({
  row: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    paddingVertical: 14, paddingHorizontal: 16, minHeight: 64,
    borderRadius: Radius.lg, borderWidth: 1.5,
    marginBottom: Spacing.md,
  },
  left:  { flex: 1, flexDirection: "row", alignItems: "center", gap: 12, marginRight: 12 },
  label: { fontSize: FontSize.md, fontWeight: "700" },
  sub:   { fontSize: FontSize.sm, fontWeight: "500", marginTop: 2 },
});

export default LargeBoardRow;
