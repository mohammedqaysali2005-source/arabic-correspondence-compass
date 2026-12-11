import type { Correspondence, Kind } from "@/data/types";

export const rangeOptions = [
  { key: "30d", label: "آخر 30 يومًا" },
  { key: "6m", label: "6 أشهر" },
  { key: "year", label: "السنة الهجرية" },
] as const;
export type RangeKey = (typeof rangeOptions)[number]["key"];
export const seriesOptions: { key: Kind; label: string; color: string }[] = [
  { key: "inbound", label: "الوارد", color: "var(--chart-inbound)" },
  { key: "outbound", label: "الصادر", color: "var(--chart-outbound)" },
  { key: "internal", label: "الداخلي", color: "var(--chart-internal)" },
];
export interface ActivityBucket {
  key: string;
  label: string;
  hint: string;
  inbound: number;
  outbound: number;
  internal: number;
  ids: string[];
}
const hijri = new Intl.DateTimeFormat("ar-SA-u-ca-islamic-umalqura-nu-latn", {
  month: "long",
  year: "numeric",
});
const hijriNumeric = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura-nu-latn", {
  month: "numeric",
  year: "numeric",
});
const DAY = 86400000;
function noon(value: string | Date) {
  const d = typeof value === "string" ? new Date(value.slice(0, 10) + "T12:00:00") : new Date(value);
  d.setHours(12, 0, 0, 0);
  return d;
}
export function hijriMonth(value: string | Date) {
  const d = noon(value);
  const parts = hijriNumeric.formatToParts(d);
  const year = Number(parts.find((p) => p.type === "year")?.value ?? 0);
  const month = Number(parts.find((p) => p.type === "month")?.value ?? 0);
  const name = hijri.formatToParts(d).find((p) => p.type === "month")?.value ?? "";
  return { key: `${year}-${String(month).padStart(2, "0")}`, year, month, name };
}
const short = (d: Date) =>
  `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}`;
/** Groups the given records into chart buckets for the chosen period. */
export function buildActivity(
  records: Correspondence[],
  range: RangeKey,
  now: Date = new Date(),
): ActivityBucket[] {
  const today = noon(now);
  const buckets: ActivityBucket[] = [];
  const empty = { inbound: 0, outbound: 0, internal: 0 };
  let keyOf: (r: Correspondence) => string;
  if (range === "30d") {
    const start = today.getTime() - 29 * DAY;
    for (let i = 0; i < 6; i++) {
      const from = new Date(start + i * 5 * DAY);
      const to = new Date(start + (i * 5 + 4) * DAY);
      buckets.push({
        key: `d${i}`,
        label: short(from),
        hint: `من ${short(from)} إلى ${short(to)}`,
        ...empty,
        ids: [],
      });
    }
    keyOf = (r) => {
      const offset = Math.round((noon(r.date).getTime() - start) / DAY);
      return offset < 0 || offset > 29 ? "" : `d${Math.floor(offset / 5)}`;
    };
  } else {
    const months = new Map<string, { name: string; year: number }>();
    const thisYear = hijriMonth(today).year;
    const from = range === "6m" ? -200 : -360;
    const to = range === "6m" ? 0 : 360;
    for (let i = from; i <= to; i++) {
      const m = hijriMonth(new Date(today.getTime() + i * DAY));
      if (range === "year" && m.year !== thisYear) continue;
      if (!months.has(m.key)) months.set(m.key, { name: m.name, year: m.year });
    }
    const list = [...months.entries()].sort(([a], [b]) => a.localeCompare(b));
    for (const [key, m] of range === "6m" ? list.slice(-6) : list)
      buckets.push({ key, label: m.name, hint: `${m.name} ${m.year}هـ`, ...empty, ids: [] });
    keyOf = (r) => hijriMonth(r.date).key;
  }
  const byKey = new Map(buckets.map((b) => [b.key, b]));
  for (const r of records) {
    const bucket = byKey.get(keyOf(r));
    if (!bucket) continue;
    bucket[r.kind]++;
    bucket.ids.push(r.id);
  }
  return buckets;
}
