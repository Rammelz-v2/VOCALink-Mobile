import React from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import IconImage from "./IconImage";
import { FontSize, MAX_FONT_SCALE, Radius, Shadow } from "../../constants/tokens";
import { useTheme } from "../../contexts/ThemeContext";
import { useLayout } from "../../hooks/useLayout";
import { useBoardColors } from "../../utils/boardColors";
import type { AACIcon } from "../../constants/types";

interface MessageBuilderProps {
  selected: AACIcon[];
  onRemove: (idx: number) => void;
}

/** The message being built: large picture chips (tap to remove) and the sentence. */
const MessageBuilder: React.FC<MessageBuilderProps> = ({ selected, onRemove }) => {
  const { colors } = useTheme();
  const { ui, forIcon } = useBoardColors();
  const { isTablet } = useLayout();
  const iconSize = isTablet ? 56 : 44;
  const messageText = selected.map(i => i.label).join(" ");

  return (
    <View style={[s.container, { backgroundColor: colors.surface, borderColor: ui.chipBorder }]}>
      {selected.length === 0 ? (
        <View style={s.empty}>
          <IconImage emoji="👆" label="Tap" size={28} />
          <Text style={[s.emptyText, { color: ui.hint }]} maxFontSizeMultiplier={MAX_FONT_SCALE}>
            Tap pictures to build your message
          </Text>
        </View>
      ) : (
        <>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.chipRow}>
            {selected.map((icon, i) => {
              const c = forIcon(icon);
              return (
                <Pressable
                  key={`${icon.id}-${i}`}
                  onPress={() => onRemove(i)}
                  accessibilityRole="button"
                  accessibilityLabel={`Remove ${icon.label}`}
                  style={({ pressed }) => [
                    s.chip,
                    { backgroundColor: pressed ? c.border : c.fill, borderColor: c.border, minWidth: iconSize + 28 },
                  ]}
                >
                  <IconImage iconId={icon.id} label={icon.label} size={iconSize} tileBg={c.label} tileText={c.fill} />
                  <Text style={[s.chipLabel, { color: c.label }, isTablet && s.chipLabelTablet]}
                    numberOfLines={1} maxFontSizeMultiplier={MAX_FONT_SCALE}>
                    {icon.label}
                  </Text>
                  <View style={[s.remove, { backgroundColor: ui.chipRemoveBg }]} accessible={false}>
                    <Text style={[s.removeText, { color: ui.chipRemoveText }]} maxFontSizeMultiplier={1}>×</Text>
                  </View>
                </Pressable>
              );
            })}
          </ScrollView>
          <Text style={[s.preview, { color: colors.text }, isTablet && s.previewTablet]}
            numberOfLines={2} maxFontSizeMultiplier={MAX_FONT_SCALE}>
            {messageText}
          </Text>
        </>
      )}
    </View>
  );
};

const s = StyleSheet.create({
  container: {
    marginHorizontal: 12, marginTop: 8, marginBottom: 4,
    minHeight: 72,
    borderRadius: Radius.lg, borderWidth: 2,
    paddingHorizontal: 10, paddingVertical: 8, justifyContent: "center", ...Shadow.sm,
  },
  empty:     { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10 },
  emptyText: { fontSize: FontSize.base, fontWeight: "600" },
  chipRow:   { flexDirection: "row", gap: 8, alignItems: "stretch", paddingTop: 6, paddingRight: 6 },
  chip: {
    borderRadius: Radius.md, borderWidth: 2,
    paddingHorizontal: 8, paddingTop: 6, paddingBottom: 4,
    alignItems: "center", gap: 2,
  },
  chipLabel:       { fontSize: FontSize.sm, fontWeight: "800" },
  chipLabelTablet: { fontSize: FontSize.base },
  remove: {
    position: "absolute", top: -6, right: -6,
    width: 22, height: 22, borderRadius: 11,
    alignItems: "center", justifyContent: "center",
  },
  removeText:    { fontSize: 16, fontWeight: "900", lineHeight: 18 },
  preview:       { marginTop: 6, fontSize: FontSize.md, fontWeight: "700" },
  previewTablet: { fontSize: FontSize.lg },
});

export default MessageBuilder;
