import React from "react";
import {
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useTheme } from "../../contexts/ThemeContext";
import { useAppSettings, SizeOption } from "../../contexts/AppSettingsContext";

const TEAL = "#1AADDC";

// ── Segmented control ─────────────────────────────────────────────────────────
function Seg({
  options, value, onChange,
}: {
  options: { value: string; label: string }[];
  value: string;
  onChange: (v: any) => void;
}) {
  return (
    <View style={sg.row}>
      {options.map(opt => (
        <TouchableOpacity
          key={opt.value}
          style={[sg.seg, value === opt.value && sg.segOn]}
          onPress={() => onChange(opt.value)}
          activeOpacity={0.75}
        >
          <Text style={[sg.txt, value === opt.value && sg.txtOn]}>{opt.label}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const sg = StyleSheet.create({
  row: {
    flexDirection: "row",
    backgroundColor: "rgba(255,255,255,0.07)",
    borderRadius: 10, padding: 3, gap: 3,
  },
  seg:   { flex: 1, paddingVertical: 10, borderRadius: 8, alignItems: "center" },
  segOn: { backgroundColor: TEAL },
  txt:   { fontSize: 14, fontWeight: "600", color: "rgba(255,255,255,0.4)" },
  txtOn: { color: "#fff", fontWeight: "700" },
});

// ── Setting row ───────────────────────────────────────────────────────────────
function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={r.wrap}>
      <Text style={r.label}>{label}</Text>
      {children}
    </View>
  );
}

const r = StyleSheet.create({
  wrap:  { marginBottom: 28 },
  label: {
    fontSize: 11, fontWeight: "700", color: "rgba(255,255,255,0.4)",
    letterSpacing: 1.3, textTransform: "uppercase", marginBottom: 10,
  },
});

// ── Exported panel ────────────────────────────────────────────────────────────
export default function SettingsPanel() {
  const { isDark, toggleTheme }                             = useTheme();
  const { textSize, iconSize, showText, setTextSize, setIconSize, setShowText } = useAppSettings();

  const SIZE_OPTS = [
    { value: "small",  label: "Small"  },
    { value: "medium", label: "Medium" },
    { value: "large",  label: "Large"  },
  ];

  return (
    <ScrollView
      style={p.scroll}
      contentContainerStyle={p.content}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      <Row label="Text Size">
        <Seg options={SIZE_OPTS} value={textSize} onChange={(v: SizeOption) => setTextSize(v)} />
      </Row>

      <Row label="Icon Size">
        <Seg options={SIZE_OPTS} value={iconSize} onChange={(v: SizeOption) => setIconSize(v)} />
      </Row>

      <Row label="Show Text Labels">
        <View style={p.toggleRow}>
          <Text style={p.toggleDesc}>
            {showText ? "Labels are visible on board tiles" : "Labels are hidden on board tiles"}
          </Text>
          <Switch
            value={showText}
            onValueChange={setShowText}
            trackColor={{ false: "rgba(255,255,255,0.1)", true: TEAL }}
            thumbColor="#fff"
          />
        </View>
      </Row>

      <Row label="Appearance">
        <Seg
          options={[{ value: "dark", label: "Dark" }, { value: "light", label: "Light" }]}
          value={isDark ? "dark" : "light"}
          onChange={(v: string) => { if ((v === "dark") !== isDark) toggleTheme(); }}
        />
      </Row>
    </ScrollView>
  );
}

const p = StyleSheet.create({
  scroll:  { flex: 1 },
  content: { paddingBottom: 32 },

  toggleRow: {
    flexDirection: "row", alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.06)",
    borderRadius: 12, paddingHorizontal: 16, paddingVertical: 14, gap: 12,
  },
  toggleDesc: { flex: 1, fontSize: 14, color: "rgba(255,255,255,0.6)", fontWeight: "500" },
});
