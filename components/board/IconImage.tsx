import React, { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { Image } from "expo-image";
import { EMOJI_ASSETS, FLAG_ASPECT, ICON_ASSETS } from "../../constants/iconAssets";

interface IconImageProps {
  /** AAC icon id (preferred), looked up in ICON_ASSETS. */
  iconId?: string;
  /** Or an emoji used by the board chrome (tabs, buttons), looked up in EMOJI_ASSETS. */
  emoji?: string;
  /** Word shown in the fallback tile if the picture is missing. */
  label: string;
  size: number;
  /** Fallback tile colours: dark text on a light tile, or the reverse. */
  tileBg?: string;
  tileText?: string;
}

/**
 * A bundled picture (Noto Emoji or a flag), the same on every Android version
 * and available offline. If a picture is missing or can't be decoded, the
 * word is shown in a large high-contrast tile instead of an empty box.
 */
const IconImage: React.FC<IconImageProps> = ({ iconId, emoji, label, size, tileBg = "#0F172A", tileText = "#FFFFFF" }) => {
  const source = iconId ? ICON_ASSETS[iconId] : emoji ? EMOJI_ASSETS[emoji] : undefined;
  const [failed, setFailed] = useState(false);

  if (source === undefined || failed) {
    return (
      <View
        style={[s.tile, { width: size, height: size, backgroundColor: tileBg, borderRadius: Math.max(6, size * 0.16) }]}
        accessible={false}
      >
        <Text
          style={[s.tileText, { color: tileText, fontSize: Math.max(12, size * 0.3) }]}
          numberOfLines={2}
          adjustsFontSizeToFit
          minimumFontScale={0.5}
          maxFontSizeMultiplier={1}
        >
          {label}
        </Text>
      </View>
    );
  }

  const aspect = iconId ? FLAG_ASPECT[iconId] : undefined;
  if (aspect) {
    // Flags: as wide as the picture area, outlined so white flags (Japan, Italy) stay visible.
    const width = size * 1.15;
    return (
      <View style={[s.flagBox, { width, height: width / aspect }]}>
        <Image source={source} style={StyleSheet.absoluteFill} contentFit="fill" transition={0}
          cachePolicy="memory" recyclingKey={iconId} onError={() => setFailed(true)} accessible={false} />
      </View>
    );
  }

  return (
    <Image
      source={source}
      style={{ width: size, height: size }}
      contentFit="contain"
      transition={0}
      cachePolicy="memory"
      recyclingKey={iconId ?? emoji}
      onError={() => setFailed(true)}
      accessible={false}
    />
  );
};

const s = StyleSheet.create({
  tile: { alignItems: "center", justifyContent: "center", padding: 4 },
  tileText: { fontWeight: "900", textAlign: "center" },
  flagBox: { borderWidth: 1, borderColor: "#475569", borderRadius: 4, overflow: "hidden" },
});

export default React.memo(IconImage);
