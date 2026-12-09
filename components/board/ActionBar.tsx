import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import IconImage from "./IconImage";
import { FontSize, MAX_FONT_SCALE, Radius, Shadow } from "../../constants/tokens";
import { useTheme } from "../../contexts/ThemeContext";
import { useBoardColors } from "../../utils/boardColors";

interface ActionBarProps {
  hasSelection: boolean;
  speaking: boolean;
  sent: boolean;
  onSpeak: () => void;
  onSend: () => void;
}

/** Speak (the main action, twice as wide) and Send. */
const ActionBar: React.FC<ActionBarProps> = ({ hasSelection, speaking, sent, onSpeak, onSend }) => {
  const { colors } = useTheme();
  const { ui } = useBoardColors();
  const speakDisabled = !hasSelection || speaking;
  const sendDisabled = !hasSelection || sent;

  return (
    <View style={[s.container, { backgroundColor: colors.surface, borderTopColor: colors.border }]}>
      <Pressable
        onPress={onSpeak}
        disabled={speakDisabled}
        accessibilityRole="button"
        accessibilityLabel={speaking ? "Speaking" : "Speak the message"}
        accessibilityState={{ disabled: speakDisabled, busy: speaking }}
        style={({ pressed }) => [
          s.btn, s.speak, Shadow.md,
          { backgroundColor: ui.speakBg },
          pressed && s.pressed, speakDisabled && s.disabled,
        ]}
      >
        <IconImage emoji="🔊" label="" size={30} />
        <Text style={[s.speakText, { color: ui.speakText }]} maxFontSizeMultiplier={MAX_FONT_SCALE}>
          {speaking ? "Speaking…" : "Speak"}
        </Text>
      </Pressable>

      <Pressable
        onPress={onSend}
        disabled={sendDisabled}
        accessibilityRole="button"
        accessibilityLabel={sent ? "Sent to teacher" : "Send to teacher"}
        accessibilityState={{ disabled: sendDisabled }}
        style={({ pressed }) => [
          s.btn, s.send,
          { backgroundColor: ui.sendBg, borderColor: ui.sendBorder },
          pressed && s.pressed, sendDisabled && s.disabled,
        ]}
      >
        <IconImage emoji={sent ? "✅" : "📤"} label="" size={24} />
        <Text style={[s.sendText, { color: ui.sendText }]} maxFontSizeMultiplier={MAX_FONT_SCALE}>
          {sent ? "Sent!" : "Send"}
        </Text>
      </Pressable>
    </View>
  );
};

const s = StyleSheet.create({
  container: { flexDirection: "row", gap: 10, paddingHorizontal: 12, paddingVertical: 10, borderTopWidth: 1 },
  btn: {
    flexDirection: "row", alignItems: "center", justifyContent: "center",
    gap: 8, borderRadius: Radius.lg,
  },
  speak:     { flex: 2, minHeight: 64 },
  send:      { flex: 1, minHeight: 64, borderWidth: 2 },
  speakText: { fontSize: FontSize.lg - 2, fontWeight: "900" },
  sendText:  { fontSize: FontSize.md, fontWeight: "800" },
  pressed:   { transform: [{ scale: 0.97 }] },
  disabled:  { opacity: 0.45 },
});

export default ActionBar;
