import { useMemo, useState } from "react";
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
  FolderClock,
  GitBranch,
  TriangleAlert,
  Check,
  MousePointerClick,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  AreaChart,
  Area,
  type TooltipProps,
} from "recharts";
import { Button } from "@/components/ui/button";
import { useDemo } from "./store";
import { Panel, PageHeading, RecordsGrid, Modal, Empty } from "./common";
import { visibleRecords, overdueDays, dualDate, canCreate } from "@/lib/demo-rules";
import {
  buildActivity,
  rangeOptions,
  seriesOptions,
  type ActivityBucket,
  type RangeKey,
} from "@/lib/activity";
import { CURRENT_USER, can } from "@/data/session";
import type { Correspondence, Kind } from "@/data/types";

function ChartTip({ active, payload }: TooltipProps<number, string>) {
  const bucket = payload?.[0]?.payload as ActivityBucket | undefined;
  if (!active || !bucket) return null;
  const shown = (payload ?? []).map((p) => String(p.dataKey));
  const rows = seriesOptions.filter((s) => shown.includes(s.key));
  return (
    <div className="chart-tip" dir="rtl">
      <strong>{bucket.hint}</strong>
      {rows.map((s) => (
        <div key={s.key}>
          <i style={{ background: s.color }} />
          <span>{s.label}</span>
          <b>{bucket[s.key]}</b>
        </div>
      ))}
      <div className="chart-tip-total">
        <span>الإجمالي</span>
        <b>{rows.reduce((n, s) => n + bucket[s.key], 0)}</b>
      </div>
      <small>انقر لعرض المعاملات</small>
    </div>
  );
}
/** Correspondence movement built from the records in view; hover, click, range and series are live. */
export function ActivityChart({
  records,
  line = false,
  height = 260,
}: {
  records: Correspondence[];
  line?: boolean;
  height?: number;
}) {
  const [range, setRange] = useState<RangeKey>("6m");
  const [series, setSeries] = useState<Kind[]>(["inbound", "outbound", "internal"]);
  const [openKey, setOpenKey] = useState("");
  const data = useMemo(() => buildActivity(records, range), [records, range]);
  const active = seriesOptions.filter((s) => series.includes(s.key));
  const selected = data.find((b) => b.key === openKey);
  const listed = selected
    ? records.filter((r) => selected.ids.includes(r.id) && series.includes(r.kind))
    : [];
  const total = data.reduce((n, b) => n + active.reduce((m, s) => m + b[s.key], 0), 0);
  const toggle = (key: Kind) =>
    setSeries((v) =>
      v.includes(key) ? (v.length > 1 ? v.filter((k) => k !== key) : v) : [...v, key],
    );
  const pick = (state: { activeTooltipIndex?: number } | null) => {
    const bucket = data[state?.activeTooltipIndex ?? -1];
    if (bucket) setOpenKey(bucket.key);
  };
  const axis = { fill: "var(--muted-foreground)", fontSize: 12, fontFamily: "inherit" };
  const common = (
    <>
      <CartesianGrid stroke="var(--border)" strokeDasharray="3 4" vertical={false} />
      <XAxis
        dataKey="label"
        reversed
        tick={axis}
        tickLine={false}
        axisLine={{ stroke: "var(--border)" }}
        interval={0}
        tickMargin={10}
        height={38}
      />
      <YAxis
        orientation="right"
        allowDecimals={false}
        tick={axis}
        tickLine={false}
        axisLine={false}
        width={34}
        tickMargin={6}
      />
      <Tooltip
        content={<ChartTip />}
        cursor={line ? { stroke: "var(--gold)", strokeWidth: 1 } : { fill: "var(--chart-cursor)" }}
      />
    </>
  );
  return (
    <div className="activity-chart">
      <div className="chart-controls">
        <div className="segmented" role="group" aria-label="نطاق الفترة">
          {rangeOptions.map((r) => (
            <Button
              key={r.key}
              size="sm"
              variant="ghost"
              aria-pressed={range === r.key}
              className={range === r.key ? "segment-active" : ""}
              onClick={() => setRange(r.key)}
            >
              {r.label}
            </Button>
          ))}
        </div>
        <div className="series-toggles" role="group" aria-label="السلاسل المعروضة">
          {seriesOptions.map((s) => {
            const on = series.includes(s.key);
            return (
              <Button
                key={s.key}
                size="sm"
                variant="outline"
                aria-pressed={on}
                className={on ? "series-on" : "series-off"}
                onClick={() => toggle(s.key)}
              >
                <i style={{ background: s.color }}>{on && <Check size={10} />}</i>
                {s.label}
              </Button>
            );
          })}
        </div>
      </div>
      {total === 0 ? (
        <Empty text="لا توجد معاملات في هذه الفترة ضمن نطاق العرض" />
      ) : (
        <div className="chart-canvas" dir="ltr">
          <ResponsiveContainer width="100%" height={height}>
            {line ? (
              <AreaChart data={data} onClick={pick} margin={{ top: 10, right: 4, left: 8, bottom: 0 }}>
                {common}
                {active.map((s) => (
                  <Area
                    key={s.key}
                    type="monotone"
                    dataKey={s.key}
                    name={s.label}
                    stroke={s.color}
                    strokeWidth={2.2}
                    fill={s.color}
                    fillOpacity={0.08}
                    activeDot={{ r: 5 }}
                    dot={{ r: 2.5, fill: s.color, strokeWidth: 0 }}
                  />
                ))}
              </AreaChart>
            ) : (
              <BarChart
                data={data}
                onClick={pick}
                barGap={3}
                barCategoryGap="26%"
                margin={{ top: 10, right: 4, left: 8, bottom: 0 }}
              >
                {common}
                {active.map((s) => (
                  <Bar
                    key={s.key}
                    dataKey={s.key}
                    name={s.label}
                    fill={s.color}
                    radius={[4, 4, 0, 0]}
                    maxBarSize={26}
                    cursor="pointer"
                  />
                ))}
              </BarChart>
            )}
          </ResponsiveContainer>
        </div>
      )}
      <div className="chart-buckets" aria-label="عرض معاملات كل فترة">
        <span className="chart-hint">
          <MousePointerClick size={14} />
          انقر على أي فترة لعرض معاملاتها
        </span>
        {data.map((b) => {
          const count = active.reduce((n, s) => n + b[s.key], 0);
          return (
            <Button
              key={b.key}
              size="sm"
              variant="ghost"
              disabled={count === 0}
              title={b.hint}
              onClick={() => setOpenKey(b.key)}
            >
              {b.label}
              <b>{count}</b>
            </Button>
          );
        })}
      </div>
      <Modal
        wide
        open={Boolean(selected)}
        onClose={() => setOpenKey("")}
        title={`معاملات ${selected?.hint ?? ""}`}
        description={`${listed.length} معاملة مطابقة للسلاسل المحددة: ${active.map((s) => s.label).join("، ")}`}
      >
        {listed.length ? (
          <RecordsGrid key={openKey} records={listed} compact showFilters={false} limit={8} />
        ) : (
          <Empty text="لا توجد معاملات في هذه الفترة" />
        )}
      </Modal>
    </div>
  );
}
/** Chart bound to the records the current view is allowed to see. */
export function MonthlyChart({ line = false }: { line?: boolean }) {
  const { state } = useDemo();
  return <ActivityChart records={visibleRecords(state.records, state.role)} line={line} />;
}
export function Dashboard() {
  const { state } = useDemo();
  const records = visibleRecords(state.records, state.role);
  const referrals = records.filter((r) => ["محالة", "بانتظار الرد", "مستلمة"].includes(r.status));
  const open = records.filter((r) => !["مسددة", "مؤرشفة"].includes(r.status));
  const overdue = records.filter((r) => overdueDays(r) > 0);
  const settled = records.filter((r) => r.status === "مسددة").length;
  const compliance = open.length ? Math.round(((open.length - overdue.length) / open.length) * 100) : 100;
  const worst = Math.max(0, ...overdue.map(overdueDays));
  const kinds = [
    { key: "inbound", label: "وارد", path: "/inbound" },
    { key: "outbound", label: "صادر", path: "/outbound" },
    { key: "internal", label: "داخلي", path: "/internal" },
  ] as const;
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
      label: "قيد المعالجة",
      count: records.filter((r) => r.status === "قيد المعالجة").length,
      icon: BriefcaseBusiness,
      style: "warning",
      note: "معاملات يجري العمل عليها الآن",
      path: "/inbound",
      filter: "قيد المعالجة",
    },
    {
      label: "منجزة ومسددة",
      count: settled,
      icon: CheckCheck,
      style: "success",
      note: `من أصل ${records.length} معاملة في نطاق العرض`,
      path: "/inbound",
      filter: "مسددة",
    },
  ] as const;
  const soon = records
    .filter((r) => !["مسددة", "مؤرشفة"].includes(r.status) && overdueDays(r) === 0)
    .map((r) => ({ r, days: Math.ceil((new Date(r.due).getTime() - Date.now()) / 86400000) }))
    .filter((x) => x.days >= 0)
    .sort((a, b) => a.days - b.days)
    .slice(0, 3);
  return (
    <>
      <PageHeading
        title="لوحة القيادة"
        subtitle={`مرحبًا ${CURRENT_USER.name}، هذا ملخص المراسلات والأعمال التي تحتاج إلى متابعتك اليوم.`}
      >
        <div className="greeting-date">
          <CalendarDays size={15} />
          {dualDate()}
        </div>
      </PageHeading>
      <section className="dash-lead" aria-label="المؤشرات الرئيسية">
        <Link to="/overdue" className="lead-card">
          <div className="lead-head">
            <span className="lead-label">
              <TriangleAlert size={16} />
              متأخرة وواجبة الرد
            </span>
            <span className="lead-link">
              متابعة المتأخرات
              <ChevronLeft size={14} />
            </span>
          </div>
          <div className="lead-figure">
            <strong>{overdue.length}</strong>
            <p>
              {overdue.length
                ? `معاملة تجاوزت موعد الرد · أقدمها متأخرة ${worst} يومًا`
                : "لا توجد معاملات متأخرة ضمن نطاق العرض"}
            </p>
          </div>
          <div className="lead-meter">
            <div>
              <span>الالتزام بالمهلة للمعاملات المفتوحة</span>
              <b>{compliance}%</b>
            </div>
            <progress max={100} value={compliance} aria-label="نسبة الالتزام بالمهلة" />
          </div>
        </Link>
        <div className="kpi-grid">
          {kpis.map((k) => (
            <Link to={k.path} search={{ filter: k.filter }} className="kpi-card" key={k.label}>
              <div className="kpi-top">
                <div className={`kpi-icon ${k.style}`}>
                  <k.icon size={18} />
                </div>
                <span>{k.label}</span>
              </div>
              <strong className="kpi-number">{k.count}</strong>
              <div className="kpi-bottom">
                <span>{k.note}</span>
                <ChevronLeft />
              </div>
            </Link>
          ))}
        </div>
      </section>
      <section className="mix-strip" aria-label="توزيع المعاملات">
        <div className="mix-total">
          <strong>{records.length}</strong>
          <span>معاملة في نطاق العرض</span>
        </div>
        <div className="mix-body">
          <div className="mix-bar" aria-hidden="true">
            {kinds.map((k) => {
              const n = records.filter((r) => r.kind === k.key).length;
              return n ? <i key={k.key} className={`mix-${k.key}`} style={{ flexGrow: n }} /> : null;
            })}
          </div>
          <div className="mix-legend">
            {kinds.map((k) => (
              <Link to={k.path} key={k.key}>
                <i className={`mix-${k.key}`} />
                {k.label}
                <b>{records.filter((r) => r.kind === k.key).length}</b>
              </Link>
            ))}
          </div>
        </div>
        <div className="quick-access">
          {canCreate(state.role) && (
            <>
              <Button asChild>
                <Link to="/inbound/new">
                  <Plus />
                  قيد وارد
                </Link>
              </Button>
              <Button asChild variant="outline">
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
              مسح ضوئي
            </Link>
          </Button>
        </div>
      </section>
      <div className="dashboard-columns">
        <div>
          <Panel
            title="حركة المراسلات"
            icon={<ChartNoAxesCombined />}
            action={<span className="panel-subtitle">محسوبة من سجلات نطاق العرض · 1448هـ</span>}
          >
            <ActivityChart records={records} />
          </Panel>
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
        </div>
        <div className="dashboard-aside">
          {can(state.role, "leadership") && (
            <Panel title="ملخص مؤشرات القيادة" icon={<ChartNoAxesCombined />}>
              <div className="mini-metric">
                <div>
                  <strong>{compliance}%</strong>
                  <p>الالتزام بالمهلة</p>
                </div>
                <div>
                  <strong>{records.length ? Math.round((settled / records.length) * 100) : 0}%</strong>
                  <p>نسبة التسديد</p>
                </div>
              </div>
              <div className="panel-bottom">
                <Button asChild variant="link" size="sm">
                  <Link to="/performance">
                    تفاصيل أداء الإدارات
                    <ChevronLeft />
                  </Link>
                </Button>
              </div>
            </Panel>
          )}
          <Panel title="قريبة من تجاوز المهلة" icon={<Clock3 />}>
            <div className="alert-list">
              {soon.map(({ r, days }) => (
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
                      <span className="deadline-label">
                        {days === 0 ? "اليوم" : `خلال ${days} أيام`}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
              {soon.length === 0 && <p className="muted-note pb-4">لا توجد مواعيد قريبة.</p>}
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
                        <span dir="ltr">{d.box}</span>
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
