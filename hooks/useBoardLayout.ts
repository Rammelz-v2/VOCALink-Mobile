import { useLayout } from "./useLayout";
import { useLargeBoardSetting } from "../utils/boardSettings";

/** Phones narrower than this get the Large board by default. */
export const LARGE_BOARD_DEFAULT_BELOW = 380;

/** Picture size as a share of the cell width. */
export const ICON_SHARE = 0.62;

/**
 * Sizes of the AAC grid for the current screen and the "Large board" setting.
 *
 * Phones: 4 columns (3 with Large board). Tablets: 5 columns (4 with Large board).
 * Landscape adds one column. Every word under a picture is at least 16 sp
 * (18 sp on tablets), bold, and may wrap to two lines; the cell grows to fit.
 */
export function useBoardLayout() {
  const { sw, sh, isTablet, isLandscape } = useLayout();
  const saved = useLargeBoardSetting();

  // The default uses the short side, so turning the phone doesn't flip it.
  const largeByDefault = !isTablet && Math.min(sw, sh) < LARGE_BOARD_DEFAULT_BELOW;
  const large = saved ?? largeByDefault;

  const baseCols = isTablet ? (isLandscape ? 6 : 5) : (isLandscape ? 5 : 4);
  const cols = large ? baseCols - 1 : baseCols;

  const pad = isTablet ? 24 : 12;
  const gap = isTablet ? 14 : 8;
  const cell = Math.floor((sw - pad * 2 - gap * (cols - 1)) / cols);
  const iconSize = Math.round(cell * ICON_SHARE);

  const labelSize = isTablet ? (large ? 20 : 18) : (large ? 18 : 16);
  const labelLineHeight = Math.round(labelSize * 1.25);

  return {
    cols, pad, gap, cell, iconSize, labelSize, labelLineHeight,
    large, largeByDefault, largeIsSaved: saved !== null, isTablet,
  };
}

export type BoardLayout = ReturnType<typeof useBoardLayout>;
