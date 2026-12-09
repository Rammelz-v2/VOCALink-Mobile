import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle, useReducedMotion, useSharedValue, withSpring,
} from "react-native-reanimated";
import { MaterialIcons } from "@expo/vector-icons";
import IconImage from "./IconImage";
import { MAX_FONT_SCALE, Radius } from "../../constants/tokens";
import type { CategoryColors } from "../../constants/tokens";
import type { AACIcon } from "../../constants/types";

interface AACCellProps {
  icon: AACIcon;
  onPress: (icon: AACIcon) => void;
  /** Cell width in dp; the height grows with the word. */
  size: number;
  iconSize: number;
  labelSize: number;
  labelLineHeight: number;
  colors: CategoryColors;
  /** Emergency icons: thicker red border and a warning badge. */
  emergency?: boolean;
  /** Badge colours for emergency icons. */
  badgeBg?: string;
}

/**
 * One AAC button: picture + word. The word is never cut off: it wraps to two
 * lines (with hyphenation on Android for very long words) and the cell grows.
 */
const AACCell: React.FC<AACCellProps> = ({
  icon, onPress, size, iconSize, labelSize, labelLineHeight, colors, emergency, badgeBg = "#B91C1C",
}) => {
  const reduceMotion = useReducedMotion();
  const scale = useSharedValue(1);
  const animStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <Animated.View style={[{ width: size }, animStyle]}>
      <Pressable
        onPressIn={() => { if (!reduceMotion) scale.value = withSpring(0.94, { damping: 14, stiffness: 400 }); }}
        onPressOut={() => { if (!reduceMotion) scale.value = withSpring(1, { damping: 12, stiffness: 260 }); }}
        onPress={() => onPress(icon)}
        accessibilityRole="button"
        accessibilityLabel={icon.label}
        accessibilityHint={emergency ? "Sends an emergency alert to your teacher" : undefined}
        style={({ pressed }) => [
          s.base,
          {
            minHeight: size,
            backgroundColor: pressed ? colors.border : colors.fill,
            borderColor: colors.border,
            borderWidth: emergency ? 3 : 2,
          },
        ]}
      >
        {({ pressed }) => (
          <>
            <IconImage iconId={icon.id} label={icon.label} size={iconSize}
              tileBg={colors.label} tileText={colors.fill} />
            <Text
              style={[s.label, {
                color: pressed ? colors.tabText : colors.label,
                fontSize: labelSize,
                lineHeight: labelLineHeight,
              }]}
              numberOfLines={2}
              adjustsFontSizeToFit
              minimumFontScale={0.8}
              maxFontSizeMultiplier={MAX_FONT_SCALE}
              android_hyphenationFrequency="normal"
              textBreakStrategy="balanced"
            >
              {icon.label}
            </Text>
            {emergency && (
              <View style={[s.badge, { backgroundColor: badgeBg }]} accessible={false}>
                <MaterialIcons name="warning" size={14} color="#FFFFFF" />
              </View>
            )}
          </>
        )}
      </Pressable>
    </Animated.View>
  );
};

const s = StyleSheet.create({
  base: {
    flexGrow: 1,
    borderRadius: Radius.md,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  label: { fontWeight: "800", textAlign: "center", alignSelf: "stretch" },
  badge: {
    position: "absolute", top: 4, right: 4,
    width: 22, height: 22, borderRadius: 11,
    alignItems: "center", justifyContent: "center",
  },
});

export default React.memo(AACCell);
