import { useTheme } from "../contexts/ThemeContext";
import {
  BoardUI, CategoryPalette, COLOR_KEY_BY_CATEGORY,
  type BoardColorKey, type CategoryColors,
} from "../constants/tokens";
import { EMERGENCY_ICON_IDS, REQUESTS_ICON_IDS } from "../constants/aacData";
import type { AACIcon } from "../constants/types";

/** Colour group of an icon: emergency and request icons by id, the rest by category. */
export function colorKeyFor(icon: Pick<AACIcon, "id" | "category">): BoardColorKey {
  if (EMERGENCY_ICON_IDS.has(icon.id)) return "emergency";
  if (REQUESTS_ICON_IDS.has(icon.id)) return "needs";
  return COLOR_KEY_BY_CATEGORY[icon.category] ?? "all";
}

export const isEmergencyIcon = (icon: Pick<AACIcon, "id">) => EMERGENCY_ICON_IDS.has(icon.id);

/** Board colours for the current light/dark mode. */
export function useBoardColors() {
  const { isDark } = useTheme();
  const mode = isDark ? "dark" : "light";
  const palette = CategoryPalette[mode];
  return {
    mode,
    ui: BoardUI[mode],
    palette,
    forIcon: (icon: Pick<AACIcon, "id" | "category">): CategoryColors => palette[colorKeyFor(icon)],
  };
}
