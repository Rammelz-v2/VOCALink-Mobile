import { AAC_ICONS } from "../constants/mockdata";
import type { Prediction } from "../components/board/SmartSuggestions";

export function chunk<T>(arr: T[], n: number): T[][] {
  const rows: T[][] = [];
  for (let i = 0; i < arr.length; i += n) rows.push(arr.slice(i, i + n));
  return rows;
}

export function parsePredictions(data: any): Prediction[] {
  const raw: any[] = Array.isArray(data) ? data : data?.predictions ?? [];
  const scoreList  = data?.confidence ?? data?.scores;
  const scores: number[] | undefined = Array.isArray(scoreList) ? scoreList : undefined;
  const out: Prediction[] = [];
  raw.forEach((p, idx) => {
    const id = typeof p === "string" ? p : p?.icon_id ?? p?.id;
    if (!id) return;
    const icon = AAC_ICONS.find(i => i.id === id);
    if (!icon || out.some(o => o.icon.id === icon.id)) return;
    const s = typeof p === "object" ? p?.score ?? p?.probability ?? p?.confidence : scores?.[idx];
    out.push({ icon, score: typeof s === "number" && isFinite(s) ? s : undefined });
  });
  return out;
}
