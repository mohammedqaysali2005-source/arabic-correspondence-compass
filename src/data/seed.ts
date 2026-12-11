import {
  departments,
  priorities,
  statuses,
  type Correspondence,
  type DemoState,
  type Kind,
} from "./types";
import { ACTUAL_ROLE, CURRENT_USER } from "./session";
const entityTypes = ["وزارة", "هيئة", "مؤسسة", "شركة", "جهة دولية", "فرد"];
const cities = ["صنعاء", "عدن", "تعز", "حضرموت", "إب", "الحديدة", "ذمار", "مأرب"];
const entityNames = [
  "مؤسسة الآفاق للتنمية",
  "وزارة الشؤون الإدارية التجريبية",
  "هيئة التنسيق المؤسسي",
  "شركة يمن التقنية",
  "مؤسسة روافد للتدريب",
  "مكتب التنسيق بمحافظة تعز",
  "شركة النخبة للتجهيزات",
  "مؤسسة الندى للخدمات",
  "مركز التميز الإداري",
  "هيئة التعاون والتطوير",
];
const subjects = [
  "طلب اعتماد خطة التدريب للربع الأول",
  "تعميم بشأن تنظيم الدوام الرسمي",
  "خطاب التنسيق المالي للعام الجديد",
  "محضر اجتماع لجنة المشتريات",
  "مذكرة بشأن تحديث إجراءات العمل",
  "تقرير الأداء الإداري الربع سنوي",
  "طلب توفير مستلزمات المكاتب",
  "اعتماد برنامج تأهيل الموظفين",
  "متابعة الرد على مراسلات الإدارات",
  "دعوة لحضور اجتماع التنسيق الدوري",
  "مراجعة المخصصات التشغيلية",
  "طلب إجازة واعتماد البديل",
  "مناقصة توريد تجهيزات إدارية",
  "قرار تشكيل لجنة المتابعة",
  "خطة تطوير الأرشيف الإلكتروني",
  "بلاغ بشأن الصيانة الدورية",
  "تقرير إنجاز برنامج التدريب",
  "تنظيم أعمال استقبال المراجعين",
  "مذكرة الاستشارة القانونية",
  "تعميم ضوابط إعداد التقارير",
];
export function createSeed(): DemoState {
  const today = new Date();
  const entities = Array.from({ length: 32 }, (_, i) => ({
    id: `E-${i + 1}`,
    name: `${entityNames[i % entityNames.length]}${i >= 10 ? " — فرع " + cities[i % cities.length] : ""}`,
    type: entityTypes[i % 6] ?? "مؤسسة",
    governorate: cities[i % 8] ?? "صنعاء",
    phone: `01-${String(220000 + i * 171)}`,
    email: `office${i + 1}@example.test`,
    active: i % 9 !== 8,
  }));
  const records: Correspondence[] = [];
  const kinds: Kind[] = ["inbound", "outbound", "internal"];
  for (const kind of kinds) {
    const count = kind === "inbound" ? 60 : kind === "outbound" ? 40 : 20;
    const start = kind === "inbound" ? 353 : kind === "outbound" ? 150 : 55;
    // Spread each register over roughly the last six months, newest number last.
    const step = kind === "inbound" ? 3 : kind === "outbound" ? 4.5 : 9;
    for (let i = 0; i < count; i++) {
      const date = new Date(today);
      date.setHours(10, 0, 0, 0);
      date.setDate(date.getDate() - Math.round((count - 1 - i) * step));
      const due = new Date(today);
      due.setDate(due.getDate() + (i % 7 === 0 ? -5 - (i % 10) : 2 + (i % 11)));
      const id = `${kind === "inbound" ? "IN" : kind === "outbound" ? "OUT" : "MEM"}-1448-${String(start + i).padStart(5, "0")}`;
      records.unshift({
        id,
        kind,
        subject: `${subjects[i % 20]}${i >= 20 ? " — " + (i % 2 ? "المرحلة الثانية" : "المرحلة الأولى") : ""}`,
        entityId: entities[i % 32]?.id ?? "E-1",
        date: date.toISOString().slice(0, 10),
        status: statuses[i % 8] ?? "مسجلة",
        priority: priorities[i % 4] ?? "عادي",
        secrecy: i % 7 === 0 ? "سري" : i % 19 === 0 ? "خاص" : "عام",
        department:
          i % 3 === 0
            ? (departments[i % departments.length] ?? departments[1] ?? "")
            : (departments[1] ?? ""),
        reference: `REF-${1448}-${i + 100}`,
        type: ["خطاب", "تعميم", "مذكرة", "قرار", "تقرير"][i % 5] ?? "خطاب",
        source: i % 4 === 0 ? "داخلي" : "خارجي",
        attachments: [],
        notes: [],
        history: [{ text: `تم قيد المعاملة بواسطة ${CURRENT_USER.name}`, date: date.toISOString() }],
        locked: i % 13 === 0,
        lockReason: i % 13 === 0 ? "قيد المراجعة" : "",
        due: due.toISOString().slice(0, 10),
        read: i % 3 === 0,
        reply: "",
        linkedId: "",
        delivered: i % 4 === 0,
        assignee: i % 2 === 0 ? CURRENT_USER.name : "مازن الصبري",
      });
    }
  }
  return {
    records,
    entities,
    role: ACTUAL_ROLE,
    referrals: records
      .filter((r) => r.status === "محالة" || r.status === "بانتظار الرد")
      .map((r, i) => ({
        id: `RF-${i}`,
        recordId: r.id,
        department: r.department,
        due: r.due,
        needsReply: true,
        primary: true,
        action: "للدراسة والإفادة",
        note: "يرجى الاطلاع واتخاذ اللازم",
      })),
    documents: Array.from({ length: 18 }, (_, i) => {
      const d = new Date(today);
      d.setDate(d.getDate() + (i % 5 === 0 ? -3 : i * 2 + 1));
      return {
        id: `DOC-${i + 1}`,
        title: `${subjects[(i + 5) % 20]} — النسخة المعتمدة`,
        folder:
          ["المراسلات الإدارية", "التعاميم والقرارات", "محاضر الاجتماعات"][i % 3] ??
          "المراسلات الإدارية",
        expiry: d.toISOString().slice(0, 10),
        tags: i % 2 ? "نسخة معتمدة، إداري" : "متابعة، 1448",
        box: `BOX-1448-00${(i % 4) + 1}`,
        history: [],
      };
    }),
    folders: ["المراسلات الإدارية", "التعاميم والقرارات", "محاضر الاجتماعات"],
    notifications: records
      .slice(0, 12)
      .map((r, i) => ({
        id: `N-${i}`,
        title:
          i % 3 === 0
            ? "إحالة جديدة: " + r.subject
            : i % 3 === 1
              ? "تذكير بموعد الرد: " + r.subject
              : "تم تحديث المعاملة: " + r.subject,
        recordId: r.id,
        read: i > 4,
        type: ["إحالات جديدة", "تحذيرات SLA", "ردود"][i % 3] ?? "ردود",
        date: today.toISOString(),
      })),
    references: {
      "أنواع المعاملات": [
        "خطاب",
        "تعميم",
        "مذكرة",
        "قرار",
        "تقرير",
        "بلاغ",
        "خطة",
        "محضر اجتماع",
        "معاملة",
      ],
      "الإجراءات المطلوبة": ["للدراسة والإفادة", "للاطلاع", "للاعتماد", "للتنفيذ", "للحفظ"],
      التقسيمات: ["الشؤون الإدارية", "الشؤون المالية", "الشؤون القانونية"],
    },
  };
}
