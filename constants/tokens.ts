export const Colors = {
  // Brand - Blue (Teacher)
  teal:        "#1AADDC",
  tealMid:     "#0E8DB8",
  tealLight:   "#E0F6FD",
  tealBorder:  "#9ADCF0",

  // Brand - Purple (Student primary)
  purple:      "#534AB7",
  purpleMid:   "#AFA9EC",
  purpleLight: "#EEEDFE",
  purpleDark:  "#3C3489",

  // Semantic
  amber:       "#BA7517",
  amberLight:  "#FAEEDA",
  red:         "#A32D2D",
  redDark:     "#E24B4A",
  redLight:    "#FCEBEB",
  blue:        "#0C447C",
  blueLight:   "#E6F1FB",
  green:       "#15803D",
  greenLight:  "#DCFCE7",

  // Neutral
  gray:        "#F1F5F9",
  gray2:       "#E2E8F0",
  gray3:       "#94A3B8",
  text:        "#0F172A",
  text2:       "#475569",
  text3:       "#94A3B8",
  white:       "#FFFFFF",
  bg:          "#F0F5F9",
};

export const Radius = {
  sm:   8,
  md:   14,
  lg:   20,
  xl:   28,
  full: 999,
};

// Accessibility-first font sizes — larger than standard
export const FontSize = {
  xs:   12,
  sm:   14,
  base: 16,
  md:   18,
  lg:   22,
  xl:   26,
  xxl:  32,
};

export const Spacing = {
  xs:  4,
  sm:  10,
  md:  14,
  lg:  20,
  xl:  24,
  xxl: 32,
};

export const Shadow = {
  sm: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  md: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.10,
    shadowRadius: 10,
    elevation: 5,
  },
  lg: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.14,
    shadowRadius: 20,
    elevation: 10,
  },
};

// ═════════════════════════════════════════════════════════════════════════════
// AAC board: sizes and colours. Every colour pair below is checked by
// `npm run check:contrast` (scripts/check-contrast.ts): text needs at least
// 4.5:1 and borders/controls at least 3:1 (WCAG 2.x AA), in light and dark mode.
// ═════════════════════════════════════════════════════════════════════════════

/** Upper limit for the system font-size setting on board text, so the grid never breaks. */
export const MAX_FONT_SCALE = 1.3;
/** Minimum touch target (Android guideline: 48 × 48 dp). */
export const TOUCH_MIN = 48;

export type ColorMode = "light" | "dark";

/** Page and card colours. ThemeContext's LIGHT/DARK use these values. */
export const Surfaces = {
  light: { bg: "#F0F5F9", surface: "#FFFFFF", border: "#E2E8F0" },
  dark:  { bg: "#0F172A", surface: "#1E293B", border: "#334155" },
} as const;

/**
 * Board colour groups, following the Fitzgerald key used on AAC boards:
 * people yellow, actions green, feelings/describing blue, social pink,
 * questions/school purple, needs and places orange, miscellaneous brown/grey,
 * emergency red.
 */
export type BoardColorKey =
  | "all" | "people" | "actions" | "feelings" | "social" | "questions"
  | "needs" | "places" | "math" | "countries" | "emergency";

export interface CategoryColors {
  /** What the colour means, shown in docs and the contrast report. */
  meaning: string;
  /** Light cell fill. */
  fill: string;
  /** 2 dp cell border; also the active tab fill. */
  border: string;
  /** Word under the picture. */
  label: string;
  /** Text on an active (filled) tab. */
  tabText: string;
}

const LABEL_LIGHT = "#0F172A";
const LABEL_DARK  = "#F8FAFC";

export const CategoryPalette: Record<ColorMode, Record<BoardColorKey, CategoryColors>> = {
  light: {
    all:       { meaning: "All words",                   fill: "#F1F5F9", border: "#334155", label: LABEL_LIGHT, tabText: "#FFFFFF" },
    people:    { meaning: "People (yellow)",             fill: "#FEF9C3", border: "#A16207", label: LABEL_LIGHT, tabText: "#FFFFFF" },
    actions:   { meaning: "Actions (green)",             fill: "#DCFCE7", border: "#15803D", label: LABEL_LIGHT, tabText: "#FFFFFF" },
    feelings:  { meaning: "Feelings (blue)",             fill: "#DBEAFE", border: "#1D4ED8", label: LABEL_LIGHT, tabText: "#FFFFFF" },
    social:    { meaning: "Social talk (pink)",          fill: "#FCE7F3", border: "#BE185D", label: LABEL_LIGHT, tabText: "#FFFFFF" },
    questions: { meaning: "Class and questions (purple)", fill: "#F3E8FF", border: "#7E22CE", label: LABEL_LIGHT, tabText: "#FFFFFF" },
    needs:     { meaning: "Needs (orange)",              fill: "#FFEDD5", border: "#C2410C", label: LABEL_LIGHT, tabText: "#FFFFFF" },
    places:    { meaning: "Places (orange)",             fill: "#FFEDD5", border: "#C2410C", label: LABEL_LIGHT, tabText: "#FFFFFF" },
    math:      { meaning: "Math (brown)",                fill: "#F5EBDD", border: "#92400E", label: LABEL_LIGHT, tabText: "#FFFFFF" },
    countries: { meaning: "Countries (grey)",            fill: "#F1F5F9", border: "#475569", label: LABEL_LIGHT, tabText: "#FFFFFF" },
    emergency: { meaning: "Emergency (red)",             fill: "#FEE2E2", border: "#B91C1C", label: LABEL_LIGHT, tabText: "#FFFFFF" },
  },
  dark: {
    all:       { meaning: "All words",                   fill: "#1E293B", border: "#CBD5E1", label: LABEL_DARK, tabText: "#0F172A" },
    people:    { meaning: "People (yellow)",             fill: "#422006", border: "#FACC15", label: LABEL_DARK, tabText: "#0F172A" },
    actions:   { meaning: "Actions (green)",             fill: "#052E16", border: "#4ADE80", label: LABEL_DARK, tabText: "#0F172A" },
    feelings:  { meaning: "Feelings (blue)",             fill: "#172554", border: "#60A5FA", label: LABEL_DARK, tabText: "#0F172A" },
    social:    { meaning: "Social talk (pink)",          fill: "#500724", border: "#F472B6", label: LABEL_DARK, tabText: "#0F172A" },
    questions: { meaning: "Class and questions (purple)", fill: "#3B0764", border: "#C084FC", label: LABEL_DARK, tabText: "#0F172A" },
    needs:     { meaning: "Needs (orange)",              fill: "#431407", border: "#FB923C", label: LABEL_DARK, tabText: "#0F172A" },
    places:    { meaning: "Places (orange)",             fill: "#431407", border: "#FB923C", label: LABEL_DARK, tabText: "#0F172A" },
    math:      { meaning: "Math (brown)",                fill: "#3B2A1A", border: "#D6A77A", label: LABEL_DARK, tabText: "#0F172A" },
    countries: { meaning: "Countries (grey)",            fill: "#1E293B", border: "#94A3B8", label: LABEL_DARK, tabText: "#0F172A" },
    emergency: { meaning: "Emergency (red)",             fill: "#450A0A", border: "#F87171", label: LABEL_DARK, tabText: "#0F172A" },
  },
};

/** Which colour group an icon category uses. */
export const COLOR_KEY_BY_CATEGORY: Record<string, BoardColorKey> = {
  all: "all", people: "people", actions: "actions", emotions: "feelings",
  communication: "social", classroom: "questions", needs: "needs", requests: "needs",
  places: "places", math: "math", countries: "countries", emergency: "emergency",
};

/** Colours of the controls around the grid. */
export const BoardUI: Record<ColorMode, {
  hint: string;
  chipFill: string; chipBorder: string; chipText: string; chipRemoveBg: string; chipRemoveText: string;
  speakBg: string; speakText: string;
  sendBg: string; sendText: string; sendBorder: string;
  clearBg: string; clearText: string; clearBorder: string;
  suggestBg: string; suggestBorder: string; suggestTitle: string; suggestScore: string;
  badgeBg: string; badgeText: string;
  requestBg: string; requestText: string; requestBorder: string;
  emergencyBg: string; emergencyText: string; emergencyBorder: string;
  tabInactiveText: string; tabInactiveBorder: string;
  sheetBg: string;
  ccTeacherName: string; ccStudentName: string; ccStudentBubble: string; ccStudentBorder: string;
  ccOld: string; ccLatest: string; ccStatus: string; ccEvent: string; ccEventBg: string;
}> = {
  light: {
    hint: "#475569",
    chipFill: "#FFFFFF", chipBorder: "#64748B", chipText: "#0F172A", chipRemoveBg: "#334155", chipRemoveText: "#FFFFFF",
    speakBg: "#0F172A", speakText: "#FFFFFF",
    sendBg: "#FFFFFF", sendText: "#075985", sendBorder: "#0369A1",
    clearBg: "#FEE2E2", clearText: "#991B1B", clearBorder: "#B91C1C",
    suggestBg: "#E0F2FE", suggestBorder: "#0369A1", suggestTitle: "#075985", suggestScore: "#075985",
    badgeBg: "#075985", badgeText: "#FFFFFF",
    requestBg: "#FFEDD5", requestText: "#7C2D12", requestBorder: "#C2410C",
    emergencyBg: "#B91C1C", emergencyText: "#FFFFFF", emergencyBorder: "#7F1D1D",
    tabInactiveText: "#334155", tabInactiveBorder: "#64748B",
    sheetBg: "#FFFFFF",
    ccTeacherName: "#075985", ccStudentName: "#166534", ccStudentBubble: "#DCFCE7", ccStudentBorder: "#15803D",
    ccOld: "#334155", ccLatest: "#0F172A", ccStatus: "#475569", ccEvent: "#334155", ccEventBg: "#E2E8F0",
  },
  dark: {
    hint: "#CBD5E1",
    chipFill: "#0F172A", chipBorder: "#94A3B8", chipText: "#F8FAFC", chipRemoveBg: "#CBD5E1", chipRemoveText: "#0F172A",
    speakBg: "#38BDF8", speakText: "#0F172A",
    sendBg: "#1E293B", sendText: "#7DD3FC", sendBorder: "#38BDF8",
    clearBg: "#FEE2E2", clearText: "#991B1B", clearBorder: "#B91C1C", // sits on the navy header in both modes
    suggestBg: "#082F49", suggestBorder: "#38BDF8", suggestTitle: "#7DD3FC", suggestScore: "#7DD3FC",
    badgeBg: "#7DD3FC", badgeText: "#0F172A",
    requestBg: "#431407", requestText: "#FED7AA", requestBorder: "#FB923C",
    emergencyBg: "#DC2626", emergencyText: "#FFFFFF", emergencyBorder: "#FCA5A5",
    tabInactiveText: "#E2E8F0", tabInactiveBorder: "#94A3B8",
    sheetBg: "#1E293B",
    ccTeacherName: "#7DD3FC", ccStudentName: "#86EFAC", ccStudentBubble: "#052E16", ccStudentBorder: "#4ADE80",
    ccOld: "#CBD5E1", ccLatest: "#F8FAFC", ccStatus: "#CBD5E1", ccEvent: "#CBD5E1", ccEventBg: "#1E293B",
  },
};
