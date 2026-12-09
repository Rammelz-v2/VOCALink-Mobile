/**
 * Checks every colour pair of the AAC board against WCAG 2.x AA, in light and dark mode:
 *   - text (labels, buttons, captions):              at least 4.5:1
 *   - borders and controls (cell edges, tab outlines): at least 3:1
 *
 *   npm run check:contrast            (table, exit code 1 if any pair fails)
 *   npm run check:contrast -- --json  (machine-readable results)
 *
 * Needs Node 22.18+ or 23.6+, which run TypeScript files directly.
 * All colours come from constants/tokens.ts.
 */

const tokens = await import(new URL("../constants/tokens.ts", import.meta.url).href);
const { CategoryPalette, BoardUI, Surfaces } = tokens;

/** Header bar of every screen (components/ui/ScreenHeader.tsx). */
const HEADER_BG = "#0F172A";

type Kind = "text" | "border";
export interface Pair { mode: string; element: string; fg: string; bg: string; kind: Kind; ratio: number; target: number; pass: boolean }

function luminance(hex: string): number {
  const h = hex.replace("#", "");
  const [r, g, b] = [0, 2, 4]
    .map(i => parseInt(h.slice(i, i + 2), 16) / 255)
    .map(c => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const pairs: Pair[] = [];
const add = (mode: string, element: string, fg: string, bg: string, kind: Kind) => {
  const ratio = contrast(fg, bg);
  const target = kind === "text" ? 4.5 : 3;
  pairs.push({ mode, element, fg, bg, kind, ratio, target, pass: ratio >= target });
};

for (const mode of ["light", "dark"]) {
  const s = Surfaces[mode];
  const ui = BoardUI[mode];
  for (const [key, c] of Object.entries<any>(CategoryPalette[mode])) {
    add(mode, `${key}: word on cell`, c.label, c.fill, "text");
    add(mode, `${key}: cell border vs page`, c.border, s.bg, "border");
    add(mode, `${key}: cell border vs sheet`, c.border, ui.sheetBg, "border");
    add(mode, `${key}: cell border vs cell fill`, c.border, c.fill, "border");
    add(mode, `${key}: active tab text`, c.tabText, c.border, "text");
    add(mode, `${key}: active tab vs page`, c.border, s.bg, "border");
  }
  add(mode, "inactive tab text", ui.tabInactiveText, s.surface, "text");
  add(mode, "inactive tab outline vs page", ui.tabInactiveBorder, s.bg, "border");
  add(mode, "message builder hint", ui.hint, s.surface, "text");
  add(mode, "builder chip word", ui.chipText, ui.chipFill, "text");
  add(mode, "builder chip outline vs builder", ui.chipBorder, s.surface, "border");
  add(mode, "builder chip remove (×)", ui.chipRemoveText, ui.chipRemoveBg, "text");
  add(mode, "builder chip remove vs chip", ui.chipRemoveBg, ui.chipFill, "border");
  add(mode, "Speak button text", ui.speakText, ui.speakBg, "text");
  add(mode, "Speak button vs bar", ui.speakBg, s.surface, "border");
  add(mode, "Send button text", ui.sendText, ui.sendBg, "text");
  add(mode, "Send button outline vs bar", ui.sendBorder, s.surface, "border");
  add(mode, "Clear button text", ui.clearText, ui.clearBg, "text");
  add(mode, "Clear button vs header", ui.clearBg, HEADER_BG, "border");
  add(mode, "Suggested Next title", ui.suggestTitle, ui.suggestBg, "text");
  add(mode, "Suggested Next score", ui.suggestScore, ui.suggestBg, "text");
  add(mode, "Suggested Next outline vs page", ui.suggestBorder, s.bg, "border");
  add(mode, "LSTM badge", ui.badgeText, ui.badgeBg, "text");
  add(mode, "Need Something button text", ui.requestText, ui.requestBg, "text");
  add(mode, "Need Something outline vs page", ui.requestBorder, s.bg, "border");
  add(mode, "Emergency button text", ui.emergencyText, ui.emergencyBg, "text");
  add(mode, "Emergency button vs page", ui.emergencyBg, s.bg, "border");
  add(mode, "Live CC teacher name", ui.ccTeacherName, s.bg, "text");
  add(mode, "Live CC older line", ui.ccOld, s.bg, "text");
  add(mode, "Live CC newest line", ui.ccLatest, s.bg, "text");
  add(mode, "Live CC AAC name", ui.ccStudentName, ui.ccStudentBubble, "text");
  add(mode, "Live CC AAC line (older)", ui.ccOld, ui.ccStudentBubble, "text");
  add(mode, "Live CC AAC line (newest)", ui.ccLatest, ui.ccStudentBubble, "text");
  add(mode, "Live CC AAC bubble edge vs page", ui.ccStudentBorder, s.bg, "border");
  add(mode, "Live CC event line", ui.ccEvent, ui.ccEventBg, "text");
  add(mode, "Live CC status line", ui.ccStatus, s.surface, "text");
}

const failed = pairs.filter(p => !p.pass);
if (process.argv.includes("--json")) {
  console.log(JSON.stringify(pairs, null, 1));
} else {
  const w = Math.max(...pairs.map(p => p.element.length));
  for (const p of pairs) {
    console.log(`${p.pass ? "  ok " : "FAIL "} ${p.mode.padEnd(5)}  ${p.element.padEnd(w)}  ${p.fg} on ${p.bg}  ${p.ratio.toFixed(2).padStart(5)}:1  (needs ${p.target}:1)`);
  }
  const text = pairs.filter(p => p.kind === "text").map(p => p.ratio);
  console.log(`\n${pairs.length} pairs, ${failed.length} below target. ` +
    `Text: min ${Math.min(...text).toFixed(2)}:1, average ${(text.reduce((a, b) => a + b, 0) / text.length).toFixed(2)}:1.`);
}
if (failed.length) process.exitCode = 1;
