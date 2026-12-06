import { describe, it, expect } from "vitest";
import { createSeed } from "@/data/seed";
import { roles, statuses } from "@/data/types";
import { reports } from "@/data/reports";
import {
  nextId,
  addWorkdays,
  canSettle,
  canCreate,
  visibleRecords,
  transition,
  dualDate,
} from "@/lib/demo-rules";
describe("Tarassul demonstration rules", () => {
  it("provides at least 60 inbound, 40 outbound and 20 internal records", () => {
    const s = createSeed();
    expect(s.records.filter((r) => r.kind === "inbound")).toHaveLength(60);
    expect(s.records.filter((r) => r.kind === "outbound")).toHaveLength(40);
    expect(s.records.filter((r) => r.kind === "internal")).toHaveLength(20);
  });
  it("provides at least 30 linked fictional external entities", () => {
    const s = createSeed();
    expect(s.entities.length).toBeGreaterThanOrEqual(30);
    expect(s.records.every((r) => s.entities.some((e) => e.id === r.entityId))).toBe(true);
  });
  it("creates sequential unique IN, OUT and MEM numbers for 1448", () => {
    const s = createSeed();
    expect(nextId(s.records, "inbound")).toBe("IN-1448-00413");
    expect(nextId(s.records, "outbound")).toBe("OUT-1448-00190");
    expect(nextId(s.records, "internal")).toBe("MEM-1448-00075");
    expect(new Set(s.records.map((r) => r.id)).size).toBe(120);
  });
  it("includes exactly five demonstration roles and eight statuses", () => {
    expect(roles).toHaveLength(5);
    expect(statuses).toEqual([
      "مسودة",
      "مسجلة",
      "محالة",
      "مستلمة",
      "قيد المعالجة",
      "بانتظار الرد",
      "مسددة",
      "مؤرشفة",
    ]);
  });
  it("permits settlement only for the president and department manager", () => {
    expect(canSettle("رئيس الهيئة")).toBe(true);
    expect(canSettle("مدير إدارة")).toBe(true);
    expect(canSettle("موظف قيد")).toBe(false);
    expect(canSettle("موظف مختص")).toBe(false);
    expect(canSettle("أمين أرشيف")).toBe(false);
  });
  it("limits entry staff and specialists to public records", () => {
    const s = createSeed();
    const clerk = visibleRecords(s.records, "موظف قيد");
    const specialist = visibleRecords(s.records, "موظف مختص");
    expect(clerk.length).toBeGreaterThan(0);
    expect(clerk.every((r) => r.secrecy === "عام")).toBe(true);
    expect(specialist.every((r) => r.secrecy === "عام" && r.assignee === "فؤاد الهمداني")).toBe(
      true,
    );
    expect(canCreate("موظف قيد")).toBe(true);
    expect(canCreate("موظف مختص")).toBe(false);
  });
  it("excludes fictional holidays and weekend from response workdays", () => {
    expect(addWorkdays("2026-09-22", 1)).toBe("2026-09-27");
    expect(addWorkdays("2026-12-09", 1)).toBe("2026-12-13");
  });
  it("keeps a connected referral, receipt, reply and settlement history", () => {
    const r = createSeed().records.find((r) => r.kind === "inbound");
    expect(r).toBeDefined();
    if (!r) return;
    const referred = transition(r, "محالة", "إحالة");
    const received = transition(referred, "مستلمة", "استلام");
    const replied = transition({ ...received, reply: "تمت الإفادة" }, "قيد المعالجة", "رد");
    const settled = transition(replied, "مسددة", "تسديد");
    expect(received.read).toBe(true);
    expect(settled.status).toBe("مسددة");
    expect(settled.locked).toBe(true);
    expect(settled.reply).toBe("تمت الإفادة");
    expect(settled.history.slice(-4).map((h) => h.text)).toEqual([
      "إحالة",
      "استلام",
      "رد",
      "تسديد",
    ]);
  });
  it("offers 27 reports across six groups", () => {
    expect(reports).toHaveLength(27);
    expect(new Set(reports.map((r) => r.group)).size).toBe(6);
    expect(reports.at(-1)?.id).toBe("RPT-27");
  });
  it("computes rather than hardcodes the Umm al-Qura date", () => {
    const formatted = dualDate("2026-12-06");
    expect(formatted).toContain("1448");
    expect(formatted).toContain("2026/12/06");
    expect(formatted).not.toEqual(dualDate("2026-12-07"));
  });
});
