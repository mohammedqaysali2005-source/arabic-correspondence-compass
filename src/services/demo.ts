import { createSeed } from "@/data/seed";
import type { DemoState } from "@/data/types";
export const STORAGE_KEY = "tarassul-demo-v1";
export async function loadDemo(): Promise<DemoState> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const s = JSON.parse(raw) as DemoState;
      if (Array.isArray(s.records) && s.entities && s.references) return s;
    }
  } catch {
    /* fall back to the fictional dataset */
  }
  return createSeed();
}
export async function saveDemo(state: DemoState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* The active session remains usable if storage is unavailable. */
  }
}
export async function exportCsv(name: string, rows: Record<string, string | number>[]) {
  if (!rows.length) return;
  const keys = Object.keys(rows[0] ?? {});
  const quote = (s: unknown) => `"${String(s ?? "").replaceAll('"', '""')}"`;
  const csv =
    "\ufeff" +
    [keys.map(quote).join(","), ...rows.map((r) => keys.map((k) => quote(r[k])).join(","))].join(
      "\n",
    );
  downloadFile(name + ".csv", csv, "text/csv;charset=utf-8");
}
export function downloadFile(name: string, content: string, type = "text/plain") {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
