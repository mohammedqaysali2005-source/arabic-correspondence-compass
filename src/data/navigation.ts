import {
  LayoutDashboard,
  Bell,
  Inbox,
  FilePlus2,
  Send,
  FileOutput,
  MessagesSquare,
  FilePenLine,
  GitBranch,
  Clock3,
  Search,
  Building2,
  FolderArchive,
  CalendarClock,
  Archive,
  ChartNoAxesCombined,
  Barcode,
  ScanLine,
  BarChart3,
} from "lucide-react";
export const navigation = [
  {
    label: "الرئيسية",
    items: [
      { title: "لوحة القيادة", path: "/", icon: LayoutDashboard },
      { title: "الإشعارات", path: "/notifications", icon: Bell },
    ],
  },
  {
    label: "المراسلات",
    items: [
      { title: "سجل الوارد", path: "/inbound", icon: Inbox },
      { title: "قيد وارد جديد", path: "/inbound/new", icon: FilePlus2 },
      { title: "سجل الصادر", path: "/outbound", icon: Send },
      { title: "قيد صادر جديد", path: "/outbound/new", icon: FileOutput },
      { title: "المراسلات الداخلية", path: "/internal", icon: MessagesSquare },
      { title: "محرر الخطابات", path: "/editor", icon: FilePenLine },
    ],
  },
  {
    label: "سير العمل",
    items: [
      { title: "صناديق الإحالات", path: "/referrals", icon: GitBranch },
      { title: "متابعة المتأخرات", path: "/overdue", icon: Clock3 },
      { title: "البحث الشامل", path: "/search", icon: Search },
      { title: "دليل الجهات الخارجية", path: "/directory", icon: Building2 },
    ],
  },
  {
    label: "الأرشيف",
    items: [
      { title: "شجرة الأرشيف", path: "/archive", icon: FolderArchive },
      { title: "انتهاء الوثائق", path: "/expiry", icon: CalendarClock },
      { title: "أرشيف الصناديق", path: "/boxes", icon: Archive },
    ],
  },
  {
    label: "التقارير والطباعة",
    items: [
      { title: "بوابة التقارير", path: "/reports", icon: ChartNoAxesCombined },
      { title: "الباركود والأغلفة", path: "/labels", icon: Barcode },
      { title: "التسليم الجماعي", path: "/delivery", icon: ScanLine },
      { title: "مؤشرات الأداء", path: "/performance", icon: BarChart3 },
    ],
  },
] as const;
export const allNavigation = navigation.flatMap((g) => [...g.items]);
export type Screen =
  | "notifications"
  | "inbound"
  | "outbound"
  | "internal"
  | "editor"
  | "referrals"
  | "overdue"
  | "search"
  | "directory"
  | "archive"
  | "expiry"
  | "boxes"
  | "reports"
  | "labels"
  | "delivery"
  | "performance"
  | "profile"
  | "scanner"
  | "viewer"
  | "routing"
  | "reply";
export const screenTitles: Record<Screen, string> = {
  notifications: "مركز الإشعارات",
  inbound: "سجل الوارد",
  outbound: "سجل الصادر",
  internal: "المراسلات الداخلية",
  editor: "محرر الخطابات",
  referrals: "صناديق الإحالات",
  overdue: "متابعة المتأخرات وقفل الإتاحة",
  search: "البحث الشامل",
  directory: "دليل الجهات الخارجية",
  archive: "شجرة الأرشيف",
  expiry: "متابعة انتهاء الوثائق",
  boxes: "أرشيف الصناديق",
  reports: "بوابة التقارير",
  labels: "الباركود وأغلفة المعاملات",
  delivery: "التسليم الجماعي",
  performance: "مؤشرات الأداء",
  profile: "ملفي وأمان الحساب",
  scanner: "الماسح الضوئي التجريبي",
  viewer: "عارض الوثائق",
  routing: "التوجيه السريع",
  reply: "الرد وإعادة التوجيه والتسديد",
};
export function pageHead(title: string) {
  const description = `${title} في تراسل — نموذج محلي لإدارة المراسلات الإدارية والإحالات والأرشفة والتقارير.`;
  return {
    meta: [
      { title: `${title} | تراسل` },
      { name: "description", content: description },
      { property: "og:title", content: `${title} | تراسل` },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  };
}
