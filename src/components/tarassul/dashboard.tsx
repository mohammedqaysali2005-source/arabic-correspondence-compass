import { Link } from "@tanstack/react-router";
import {
  Inbox,
  Clock3,
  CheckCheck,
  BriefcaseBusiness,
  Plus,
  Send,
  FilePenLine,
  ScanLine,
  ChartNoAxesCombined,
  ChevronLeft,
  CalendarDays,
  TrendingUp,
  FolderClock,
  ArrowUpLeft,
  GitBranch,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  LineChart,
  Line,
} from "recharts";
import { Button } from "@/components/ui/button";
import { useDemo } from "./store";
import { Panel, PageHeading, RecordsGrid } from "./common";
import { visibleRecords, overdueDays, dualDate, canCreate } from "@/lib/demo-rules";
import { monthlyActivity as monthly } from "@/data/reports";
export function MonthlyChart({ line = false }: { line?: boolean }) {
  const children = (
    <>
      <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
      <XAxis
        dataKey="month"
        tick={{ fill: "var(--muted-foreground)", fontSize: 10, fontFamily: "inherit" }}
        tickLine={false}
        axisLine={false}
      />
      <YAxis
        tick={{ fill: "var(--muted-foreground)", fontSize: 10 }}
        tickLine={false}
        axisLine={false}
        width={28}
      />
      <Tooltip
        contentStyle={{
          background: "var(--card)",
          borderColor: "var(--border)",
          borderRadius: "6px",
          fontFamily: "inherit",
          fontSize: "11px",
        }}
      />
    </>
  );
  return (
    <div className="activity-chart" dir="rtl">
      <div className="chart-legend">
        <span>
          <i />
          الوارد
        </span>
        <span>
          <i className="gold" />
          الصادر
        </span>
      </div>
      <ResponsiveContainer width="100%" height={195}>
        {line ? (
          <LineChart data={monthly}>
            {children}
            <Line
              type="monotone"
              dataKey="inbound"
              name="الوارد"
              stroke="var(--primary)"
              strokeWidth={2}
            />
            <Line
              type="monotone"
              dataKey="outbound"
              name="الصادر"
              stroke="var(--gold)"
              strokeWidth={2}
            />
          </LineChart>
        ) : (
          <BarChart data={monthly} barGap={5} barCategoryGap="30%">
            {children}
            <Bar dataKey="inbound" name="الوارد" fill="var(--primary)" radius={[3, 3, 0, 0]} />
            <Bar dataKey="outbound" name="الصادر" fill="var(--gold)" radius={[3, 3, 0, 0]} />
          </BarChart>
        )}
      </ResponsiveContainer>
    </div>
  );
}
export function Dashboard() {
  const { state } = useDemo();
  const records = visibleRecords(state.records, state.role);
  const referrals = records.filter((r) => ["محالة", "بانتظار الرد", "مستلمة"].includes(r.status));
  const overdue = records.filter((r) => overdueDays(r) > 0);
  const kpis = [
    {
      label: "محال إليك غير مقروء",
      count: referrals.filter((r) => !r.read).length,
      icon: Inbox,
      style: "",
      note: "إحالات جديدة بانتظار الاستلام",
      path: "/referrals",
      filter: "unread",
    },
    {
      label: "واجب الرد ومتأخر",
      count: overdue.length,
      icon: Clock3,
      style: "danger",
      note: "معاملات تحتاج إلى إجراء عاجل",
      path: "/overdue",
      filter: "",
    },
    {
      label: "قيد المعالجة",
      count: records.filter((r) => r.status === "قيد المعالجة").length,
      icon: BriefcaseBusiness,
      style: "warning",
      note: "ضمن نطاق إدارتك الحالي",
      path: "/inbound",
      filter: "قيد المعالجة",
    },
    {
      label: "منجزة هذا الشهر",
      count: records.filter((r) => r.status === "مسددة").length,
      icon: CheckCheck,
      style: "success",
      note: "من المعاملات التجريبية المسددة",
      path: "/inbound",
      filter: "مسددة",
    },
  ] as const;
  return (
    <>
      <PageHeading
        title="لوحة القيادة"
        subtitle="مرحبًا فؤاد، إليك ملخص المراسلات والأعمال التي تحتاج إلى متابعتك اليوم."
      >
        <div className="greeting-date">
          <CalendarDays size={15} />
          {dualDate()}
        </div>
      </PageHeading>
      <div className="kpi-grid">
        {kpis.map((k) => (
          <Button asChild variant="outline" className="kpi-card" key={k.label}>
            <Link to={k.path} search={{ filter: k.filter }}>
              <div className="kpi-top">
                <span>{k.label}</span>
                <div className={`kpi-icon ${k.style}`}>
                  <k.icon size={18} />
                </div>
              </div>
              <strong className="kpi-number">{k.count}</strong>
              <div className="kpi-bottom">
                {k.style === "success" ? <TrendingUp className="positive" /> : <ArrowUpLeft />}
                <span>{k.note}</span>
              </div>
            </Link>
          </Button>
        ))}
      </div>
      <div className="quick-access">
        <strong>وصول سريع</strong>
        <span className="quick-separator" />
        {canCreate(state.role) && (
          <>
            <Button asChild variant="secondary">
              <Link to="/inbound/new">
                <Plus />
                قيد وارد
              </Link>
            </Button>
            <Button asChild variant="ghost">
              <Link to="/outbound/new">
                <Send />
                قيد صادر
              </Link>
            </Button>
            <Button asChild variant="ghost">
              <Link to="/internal/new">
                <FilePenLine />
                مذكرة داخلية
              </Link>
            </Button>
          </>
        )}
        <Button asChild variant="ghost">
          <Link to="/scanner">
            <ScanLine />
            مسح ضوئي تجريبي
          </Link>
        </Button>
        <Button asChild variant="ghost">
          <Link to="/reports">
            <ChartNoAxesCombined />
            التقارير
          </Link>
        </Button>
      </div>
      <div className="dashboard-columns">
        <div>
          <Panel
            title="أحدث الإحالات الواردة إليك"
            icon={<GitBranch />}
            action={
              <Button asChild variant="link" size="sm">
                <Link to="/referrals">
                  عرض الكل
                  <ChevronLeft />
                </Link>
              </Button>
            }
          >
            <RecordsGrid records={referrals} compact receive showFilters={false} limit={5} />
          </Panel>
          <Panel
            title="حركة المراسلات"
            icon={<ChartNoAxesCombined />}
            action={<span className="panel-subtitle">الستة الأشهر الأخيرة · 1448هـ</span>}
          >
            <MonthlyChart />
            <p className="chart-caption">
              الوارد والصادر حسب الشهر الهجري · بيانات إحصائية تجريبية
            </p>
          </Panel>
          {state.role === "رئيس الهيئة" && (
            <Panel title="ملخص مؤشرات القيادة">
              <div className="mini-metric">
                <strong>86%</strong>
                <p>نسبة الالتزام بمدة الإنجاز التجريبية</p>
                <Button asChild variant="link">
                  <Link to="/performance">
                    تفاصيل أداء الإدارات
                    <ChevronLeft />
                  </Link>
                </Button>
              </div>
            </Panel>
          )}
        </div>
        <div className="dashboard-aside">
          <Panel title="قريبة من تجاوز المهلة" icon={<Clock3 />}>
            <div className="alert-list">
              {records
                .filter(
                  (r) =>
                    !["مسددة", "مؤرشفة"].includes(r.status) &&
                    new Date(r.due).getTime() >= Date.now(),
                )
                .slice(0, 3)
                .map((r, i) => (
                  <div className="alert-item" key={r.id}>
                    <div className="alert-symbol">
                      <Clock3 />
                    </div>
                    <div>
                      <h3>
                        <Link to="/record/$id" params={{ id: r.id }}>
                          {r.subject}
                        </Link>
                      </h3>
                      <p>{r.department}</p>
                      <div className="alert-meta">
                        <span dir="ltr">{r.id}</span>
                        <span className="deadline-label">خلال {i + 2} أيام</span>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
            <div className="panel-bottom">
              <Button asChild variant="link" size="sm">
                <Link to="/overdue">
                  متابعة جميع المعاملات
                  <ChevronLeft />
                </Link>
              </Button>
            </div>
          </Panel>
          <Panel title="وثائق قريبة الانتهاء" icon={<FolderClock />}>
            <div className="alert-list">
              {state.documents
                .filter((d) => new Date(d.expiry).getTime() > Date.now())
                .slice(0, 3)
                .map((d) => (
                  <div className="alert-item" key={d.id}>
                    <div className="alert-symbol">
                      <FolderClock />
                    </div>
                    <div>
                      <h3>
                        <Link to="/viewer" search={{ doc: d.id }}>
                          {d.title}
                        </Link>
                      </h3>
                      <p>{d.folder}</p>
                      <div className="alert-meta">
                        <span>{d.box}</span>
                        <span className="deadline-label">
                          {Math.ceil((new Date(d.expiry).getTime() - Date.now()) / 86400000)} أيام
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
            <div className="panel-bottom">
              <Button asChild variant="link" size="sm">
                <Link to="/expiry">
                  متابعة انتهاء الوثائق
                  <ChevronLeft />
                </Link>
              </Button>
            </div>
          </Panel>
        </div>
      </div>
    </>
  );
}
