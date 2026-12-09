import React from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import IconImage from "./IconImage";
import { FontSize, MAX_FONT_SCALE, Radius, TOUCH_MIN } from "../../constants/tokens";
import { useLayout } from "../../hooks/useLayout";
import { useBoardColors } from "../../utils/boardColors";
import type { AACIcon } from "../../constants/types";

export interface Prediction {
  icon: AACIcon;
  score?: number;
}

interface SmartSuggestionsProps {
  predictions: Prediction[];
  predictLoading: boolean;
  onPress: (icon: AACIcon) => void;
}

/** "Suggested Next" row from the on-device LSTM: the same picture style as the board, a bit smaller. */
const SmartSuggestions: React.FC<SmartSuggestionsProps> = ({ predictions, predictLoading, onPress }) => {
  const { ui, forIcon } = useBoardColors();
  const { isTablet } = useLayout();
  const iconSize = isTablet ? 44 : 34;

  if (predictions.length === 0 && !predictLoading) return null;

  return (
    <View style={[s.wrap, { backgroundColor: ui.suggestBg, borderColor: ui.suggestBorder }]}>
      <View style={s.header}>
        <IconImage emoji="✨" label="" size={18} />
        <Text style={[s.title, { color: ui.suggestTitle }]} maxFontSizeMultiplier={MAX_FONT_SCALE}>Suggested Next</Text>
        <Text style={[s.badge, { color: ui.badgeText, backgroundColor: ui.badgeBg }]}
          maxFontSizeMultiplier={MAX_FONT_SCALE} accessibilityLabel="Predicted by the LSTM model">
          LSTM
        </Text>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.row}>
        {predictions.filter(p => p.icon).map(({ icon, score }) => {
          const c = forIcon(icon);
          return (
            <Pressable
              key={`pred-${icon.id}`}
              onPress={() => onPress(icon)}
              accessibilityRole="button"
              accessibilityLabel={icon.label}
              accessibilityHint="Suggested next word"
              style={({ pressed }) => [
                s.chip,
                { backgroundColor: pressed ? c.border : c.fill, borderColor: c.border, opacity: predictLoading ? 0.6 : 1 },
              ]}
            >
              {({ pressed }) => (
                <>
                  <IconImage iconId={icon.id} label={icon.label} size={iconSize} tileBg={c.label} tileText={c.fill} />
                  <Text style={[s.label, { color: pressed ? c.tabText : c.label }, isTablet && s.labelTablet]}
                    numberOfLines={1} maxFontSizeMultiplier={MAX_FONT_SCALE}>
                    {icon.label}
                  </Text>
                  {score !== undefined && (
                    <Text style={[s.score, { color: pressed ? c.tabText : c.label }]} maxFontSizeMultiplier={MAX_FONT_SCALE}>
                      {Math.round(score * 100)}%
                    </Text>
                  )}
                </>
              )}
            </Pressable>
          );
        })}
        {predictLoading && (
          <View style={[s.chip, { borderColor: ui.suggestBorder }]} accessibilityLabel="Loading suggestions">
            <IconImage emoji="⏳" label="…" size={iconSize} />
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const s = StyleSheet.create({
  wrap: {
    marginHorizontal: 12, marginTop: 4, marginBottom: 2,
    borderRadius: Radius.lg, borderWidth: 2,
    paddingHorizontal: 8, paddingVertical: 6,
  },
  header: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 6, paddingHorizontal: 2 },
  title:  { flex: 1, fontSize: FontSize.sm, fontWeight: "800" },
  badge: {
    fontSize: 11, fontWeight: "900",
    paddingHorizontal: 8, paddingVertical: 2,
    borderRadius: Radius.full, overflow: "hidden", letterSpacing: 0.5,
  },
  row:  { flexDirection: "row", gap: 8, alignItems: "stretch" },
  chip: {
    flexDirection: "row", alignItems: "center", gap: 6,
    paddingHorizontal: 10, paddingVertical: 4, minHeight: TOUCH_MIN,
    borderRadius: Radius.md, borderWidth: 2,
  },
  label:       { fontSize: FontSize.base, fontWeight: "800" },
  labelTablet: { fontSize: FontSize.md },
  score:       { fontSize: FontSize.xs, fontWeight: "800" },
});

export default SmartSuggestions;
