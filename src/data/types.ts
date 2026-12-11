export const statuses = [
  "مسودة",
  "مسجلة",
  "محالة",
  "مستلمة",
  "قيد المعالجة",
  "بانتظار الرد",
  "مسددة",
  "مؤرشفة",
] as const;
export const priorities = ["عادي", "هام", "عاجل", "أولوية قصوى"] as const;
export const roles = ["رئيس الهيئة", "مدير إدارة", "موظف قيد", "موظف مختص", "أمين أرشيف"] as const;
export type Role = (typeof roles)[number];
export type Status = (typeof statuses)[number];
export type Kind = "inbound" | "outbound" | "internal";
export interface Attachment {
  id: string;
  name: string;
  size: number;
  type: string;
  url: string;
  tags: string;
}
export interface Movement {
  text: string;
  date: string;
}
export interface Correspondence {
  id: string;
  kind: Kind;
  subject: string;
  entityId: string;
  date: string;
  status: Status;
  priority: (typeof priorities)[number];
  secrecy: "عام" | "سري" | "خاص";
  department: string;
  reference: string;
  type: string;
  source: string;
  attachments: Attachment[];
  notes: Movement[];
  history: Movement[];
  locked: boolean;
  lockReason: string;
  due: string;
  read: boolean;
  reply: string;
  linkedId: string;
  delivered: boolean;
  assignee: string;
  email?: string;
  phone?: string;
  fileNumber?: string;
  excluded?: boolean;
  recipients?: { entityId: string; delivered: boolean }[];
}
export type InboundRecord = Correspondence;
export type OutboundRecord = Correspondence;
export type InternalMemo = Correspondence;
export interface ExternalEntity {
  id: string;
  name: string;
  type: string;
  governorate: string;
  phone: string;
  email: string;
  active: boolean;
}
export interface Referral {
  id: string;
  recordId: string;
  department: string;
  due: string;
  needsReply: boolean;
  primary: boolean;
  action: string;
  note: string;
}
export interface ArchiveDocument {
  id: string;
  title: string;
  folder: string;
  expiry: string;
  tags: string;
  box: string;
  history: Movement[];
}
export interface Notification {
  id: string;
  title: string;
  recordId: string;
  read: boolean;
  type: string;
  date: string;
}
export interface DemoState {
  records: Correspondence[];
  entities: ExternalEntity[];
  referrals: Referral[];
  documents: ArchiveDocument[];
  folders: string[];
  notifications: Notification[];
  references: Record<string, string[]>;
  /** Role whose permissions the interface currently displays (permission preview). */
  role: Role;
}
export const departments = [
  "مكتب رئيس الهيئة",
  "الإدارة العامة للشؤون الإدارية",
  "إدارة الشؤون المالية",
  "إدارة الشؤون القانونية",
  "إدارة الموارد البشرية",
  "إدارة التخطيط والمتابعة",
  "إدارة الأرشيف والتوثيق",
];
export const kindNames: Record<Kind, string> = {
  inbound: "وارد",
  outbound: "صادر",
  internal: "مذكرة داخلية",
};
