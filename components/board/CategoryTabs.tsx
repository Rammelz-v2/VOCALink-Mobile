import React from "react";
import { Pressable, ScrollView, StyleSheet, Text } from "react-native";
import * as Haptics from "expo-haptics";
import IconImage from "./IconImage";
import { COLOR_KEY_BY_CATEGORY, FontSize, MAX_FONT_SCALE, Radius, TOUCH_MIN } from "../../constants/tokens";
import { useTheme } from "../../contexts/ThemeContext";
import { useBoardColors } from "../../utils/boardColors";
import type { AACCategory } from "../../constants/types";

// Picture + word for each tab. The emoji names a bundled picture (constants/iconAssets.ts).
export const CATEGORIES: { id: AACCategory; label: string; emoji: string }[] = [
  { id: "all",           label: "All",       emoji: "📋" },
  { id: "emotions",      label: "Feelings",  emoji: "😊" },
  { id: "classroom",     label: "Class",     emoji: "📖" },
  { id: "actions",       label: "Actions",   emoji: "✅" },
  { id: "communication", label: "Talk",      emoji: "💬" },
  { id: "people",        label: "People",    emoji: "👤" },
  { id: "places",        label: "Places",    emoji: "📍" },
  { id: "math",          label: "Math",      emoji: "➕" },
  { id: "countries",     label: "Countries", emoji: "🚩" },
];

interface CategoryTabsProps {
  category: AACCategory;
  setCategory: (cat: AACCategory) => void;
  isTablet: boolean;
  hPad: number;
  catScrollRef: React.RefObject<React.ElementRef<typeof ScrollView> | null>;
}

const CategoryTabs: React.FC<CategoryTabsProps> = ({ category, setCategory, isTablet, hPad, catScrollRef }) => {
  const { colors } = useTheme();
  const { palette, ui } = useBoardColors();

  return (
    <ScrollView
      ref={catScrollRef}
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={[s.row, { paddingHorizontal: hPad }]}
      style={s.wrap}
      accessibilityRole="tablist"
    >
      {CATEGORIES.map(cat => {
        const active = category === cat.id;
        const c = palette[COLOR_KEY_BY_CATEGORY[cat.id] ?? "all"];
        return (
          <Pressable
            key={cat.id}
            onPress={() => { Haptics.selectionAsync(); setCategory(cat.id); }}
            accessibilityRole="button"
            accessibilityLabel={`${cat.label} words`}
            accessibilityState={{ selected: active }}
            style={({ pressed }) => [
              s.tab,
              isTablet && s.tabTablet,
              active
                ? { backgroundColor: c.border, borderColor: c.border }
                : { backgroundColor: colors.surface, borderColor: ui.tabInactiveBorder },
              pressed && !active && { backgroundColor: c.fill },
            ]}
          >
            <IconImage emoji={cat.emoji} label={cat.label} size={isTablet ? 30 : 26} />
            <Text
              style={[s.label, { color: active ? c.tabText : ui.tabInactiveText }, isTablet && s.labelTablet]}
              maxFontSizeMultiplier={MAX_FONT_SCALE}
              numberOfLines={1}
            >
              {cat.label}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
};

const s = StyleSheet.create({
  wrap: { flexGrow: 0 },
  row:  { gap: 8, alignItems: "center", paddingVertical: 8 },
  tab: {
    flexDirection: "row", alignItems: "center", gap: 8,
    paddingHorizontal: 14, minHeight: TOUCH_MIN + 4,
    borderRadius: Radius.full, borderWidth: 2,
  },
  tabTablet:   { paddingHorizontal: 20, minHeight: 60 },
  label:       { fontSize: FontSize.base, fontWeight: "800" },
  labelTablet: { fontSize: FontSize.md },
});

export default CategoryTabs;
