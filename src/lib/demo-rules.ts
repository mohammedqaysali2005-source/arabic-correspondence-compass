import type { Correspondence, Kind, Role, Status } from "@/data/types";
export const demoHolidays = ["2026-09-23", "2026-09-24", "2026-12-10"];
export function dualDate(value: string | Date = new Date()) {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  const hijri = new Intl.DateTimeFormat("ar-SA-u-ca-islamic-umalqura-nu-latn", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(d);
  return `${hijri} · ${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, "0")}/${String(d.getDate()).padStart(2, "0")}`;
}
export function addWorkdays(value: string, days: number) {
  const d = new Date(value);
  let left = days;
  while (left > 0) {
    d.setDate(d.getDate() + 1);
    if (
      d.getDay() !== 5 &&
      d.getDay() !== 6 &&
      !demoHolidays.includes(d.toISOString().slice(0, 10))
    )
      left--;
  }
  return d.toISOString().slice(0, 10);
}
export function nextId(records: Correspondence[], kind: Kind) {
  const prefix = { inbound: "IN", outbound: "OUT", internal: "MEM" }[kind];
  const max = Math.max(
    0,
    ...records.filter((r) => r.kind === kind).map((r) => Number(r.id.split("-").at(-1))),
  );
  return `${prefix}-1448-${String(max + 1).padStart(5, "0")}`;
}
export function canSettle(role: Role) {
  return role === "رئيس الهيئة" || role === "مدير إدارة";
}
export function canCreate(role: Role) {
  return ["رئيس الهيئة", "مدير إدارة", "موظف قيد"].includes(role);
}
export function visibleRecords(records: Correspondence[], role: Role) {
  return records.filter((r) => {
    if (role === "رئيس الهيئة") return true;
    if (role === "أمين أرشيف") return r.status === "مؤرشفة" || r.status === "مسددة";
    if (role === "مدير إدارة")
      return r.department === "الإدارة العامة للشؤون الإدارية" && r.secrecy !== "خاص";
    if (r.secrecy !== "عام") return false;
    return role === "موظف مختص"
      ? r.assignee === "فؤاد الهمداني"
      : r.department === "الإدارة العامة للشؤون الإدارية";
  });
}
export function transition(record: Correspondence, status: Status, text: string): Correspondence {
  return {
    ...record,
    status,
    history: [...record.history, { text, date: new Date().toISOString() }],
    ...(status === "مستلمة" ? { read: true } : {}),
    ...(status === "مسددة" ? { locked: true, lockReason: "تم التسديد والإغلاق" } : {}),
  };
}
export function overdueDays(r: Correspondence) {
  return ["مسددة", "مؤرشفة"].includes(r.status)
    ? 0
    : Math.max(0, Math.floor((Date.now() - new Date(r.due).getTime()) / 86400000));
}
