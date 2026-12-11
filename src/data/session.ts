import type { Role } from "./types";

/** The single fixed account of the model. The identity never changes. */
export const CURRENT_USER = {
  name: "محمد قيس",
  firstName: "محمد",
  initials: "مق",
  email: "m.qais@example.test",
  unit: "مكتب رئيس الهيئة",
} as const;
/** The account's real role. Other roles are only ever *previewed*. */
export const ACTUAL_ROLE: Role = "رئيس الهيئة";
export const ORG = {
  name: "مصلحة الأراضي وعقارات الدولة",
  system: "نظام المراسلات الإدارية",
  country: "الجمهورية اليمنية",
} as const;

export const permissionKeys = [
  "view",
  "createInbound",
  "createOutbound",
  "refer",
  "reply",
  "settle",
  "secret",
  "archive",
  "reports",
  "leadership",
] as const;
export type Permission = (typeof permissionKeys)[number];
export const permissionLabels: Record<Permission, string> = {
  view: "الاطلاع على المعاملات",
  createInbound: "إنشاء وارد",
  createOutbound: "إنشاء صادر",
  refer: "إحالة وتوجيه",
  reply: "رد على المعاملات",
  settle: "تسديد وإغلاق",
  secret: "الاطلاع على السري",
  archive: "إدارة الأرشيف",
  reports: "التقارير",
  leadership: "مؤشرات القيادة",
};
const all = (value: boolean) =>
  Object.fromEntries(permissionKeys.map((k) => [k, value])) as Record<Permission, boolean>;
export const roleProfiles: Record<
  Role,
  { summary: string; scope: string; can: Record<Permission, boolean> }
> = {
  "رئيس الهيئة": {
    summary: "كل نطاق النظام: التوجيه والاعتماد والتقارير ومؤشرات القيادة وجميع مستويات السرية.",
    scope: "جميع المعاملات",
    can: all(true),
  },
  "مدير إدارة": {
    summary: "نطاق الإدارة: الإحالة والرد والتسديد والتقارير وقفل وفتح الإتاحة وعرض السري.",
    scope: "معاملات الإدارة",
    can: { ...all(true), archive: false, leadership: false },
  },
  "موظف قيد": {
    summary: "قيد الوارد والصادر والتوجيه والطباعة وإضافة الجهات، دون تسديد، والعام فقط.",
    scope: "العام ضمن الإدارة",
    can: { ...all(false), view: true, createInbound: true, createOutbound: true, refer: true },
  },
  "موظف مختص": {
    summary: "استلام ورد وإعادة توجيه ضمن ما أُحيل إليه، والعام فقط.",
    scope: "المحال إليه فقط",
    can: { ...all(false), view: true, refer: true, reply: true },
  },
  "أمين أرشيف": {
    summary: "الأرشفة والصناديق وانتهاء الوثائق والتصدير ضمن الأرشيف.",
    scope: "المسدد والمؤرشف",
    can: { ...all(false), view: true, archive: true, reports: true },
  },
};
export function can(role: Role, permission: Permission) {
  return roleProfiles[role].can[permission];
}
export function scopeLabel(role: Role) {
  return roleProfiles[role].scope;
}
/** Screens that only appear in the menu when the viewed role holds the permission. */
export const navPermission: Record<string, Permission> = {
  "/archive": "archive",
  "/expiry": "archive",
  "/boxes": "archive",
  "/reports": "reports",
  "/performance": "leadership",
};
