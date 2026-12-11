import { useState, type ReactNode } from "react";
import {
  Check,
  Clock3,
  FileText,
  AlertCircle,
  ChevronLeft,
  Plus,
  Download,
  Search,
  ArrowUpDown,
  ChevronRight,
  Eye,
  GitBranch,
  SlidersHorizontal,
  Bookmark,
  Paperclip,
} from "lucide-react";
import { Link, useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useDemo } from "./store";
import { dualDate, overdueDays } from "@/lib/demo-rules";
import { statuses, priorities, type Correspondence } from "@/data/types";
import { exportCsv } from "@/services/demo";
import { toast } from "sonner";
export function Badge({ status }: { status: string }) {
  const good = ["مسددة", "مستلمة", "متاح", "نشطة", "تم التسليم"].includes(status);
  const bad = ["متأخرة", "مغلق", "سري", "خاص", "عاجل", "أولوية قصوى", "موقوفة"].includes(status);
  const neutral = ["مسودة", "مؤرشفة", "نسخة للعلم", "عادي", "عام"].includes(status);
  const Icon = good ? Check : bad ? AlertCircle : neutral ? FileText : Clock3;
  return (
    <span
      className={`status-badge ${good ? "status-success" : bad ? "status-danger" : neutral ? "status-neutral" : "status-warning"}`}
    >
      <Icon size={12} />
      {status}
    </span>
  );
}
export function PageHeading({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children?: ReactNode;
}) {
  return (
    <>
      <div className="breadcrumb">
        <Link to="/">الرئيسية</Link>
        <ChevronLeft size={12} />
        <span>{title}</span>
      </div>
      <div className="page-heading">
        <div>
          <h1>{title}</h1>
          {subtitle && <p>{subtitle}</p>}
        </div>
        <div className="heading-actions">{children}</div>
      </div>
    </>
  );
}
export function Tabs({
  items,
  value,
  onChange,
}: {
  items: string[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="tab-strip" role="tablist">
      {items.map((t) => (
        <Button
          key={t}
          role="tab"
          aria-selected={value === t}
          variant="ghost"
          className={value === t ? "tab-active" : ""}
          onClick={() => onChange(t)}
        >
          {t}
        </Button>
      ))}
    </div>
  );
}
export function SelectField({
  label,
  value,
  onChange,
  options,
  required = false,
}: {
  label?: string;
  value: string;
  onChange: (s: string) => void;
  options: (string | { value: string; label: string })[];
  required?: boolean;
}) {
  return (
    <label className="field">
      {label && (
        <span>
          {label}
          {required && <em> *</em>}
        </span>
      )}
      <select
        aria-label={label ?? "اختيار"}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={required}
      >
        {options.map((o) =>
          typeof o === "string" ? (
            <option key={o} value={o}>
              {o}
            </option>
          ) : (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ),
        )}
      </select>
    </label>
  );
}
export function Field({
  label,
  value,
  onChange,
  type = "text",
  required = false,
  placeholder = "",
  error = "",
  dir,
}: {
  label: string;
  value: string;
  onChange: (s: string) => void;
  type?: string;
  required?: boolean;
  placeholder?: string;
  error?: string;
  dir?: "rtl" | "ltr";
}) {
  return (
    <label className="field">
      <span>
        {label}
        {required && <em> *</em>}
      </span>
      <input
        aria-label={label}
        type={type}
        dir={dir}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={required}
        placeholder={placeholder}
      />
      {error && <small className="error-text">{error}</small>}
      {type === "date" && <small>{dualDate(value)}</small>}
    </label>
  );
}
export function TextField({
  label,
  value,
  onChange,
  required = false,
}: {
  label: string;
  value: string;
  onChange: (s: string) => void;
  required?: boolean;
}) {
  return (
    <label className="field">
      <span>
        {label}
        {required && <em> *</em>}
      </span>
      <textarea
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={4}
        required={required}
      />
    </label>
  );
}
export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  wide = false,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  wide?: boolean;
}) {
  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        if (!o) onClose();
      }}
    >
      <DialogContent dir="rtl" className={wide ? "app-dialog app-dialog-wide" : "app-dialog"}>
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>
          {description ?? "بيانات وهمية — تُحفظ التغييرات على هذا الجهاز فقط."}
        </DialogDescription>
        {children}
      </DialogContent>
    </Dialog>
  );
}
export function Empty({
  text = "لا توجد نتائج مطابقة",
  children,
}: {
  text?: string;
  children?: ReactNode;
}) {
  return (
    <div className="empty-state">
      <InboxIcon />
      <h3>{text}</h3>
      {children}
    </div>
  );
}
function InboxIcon() {
  return <FileText size={32} />;
}
export function Panel({
  title,
  children,
  action,
  icon,
}: {
  title: string;
  children: ReactNode;
  action?: ReactNode;
  icon?: ReactNode;
}) {
  return (
    <section className="data-panel">
      <div className="panel-title">
        <h2>
          {icon}
          {title}
        </h2>
        {action}
      </div>
      {children}
    </section>
  );
}
export function RecordsGrid({
  records,
  compact = false,
  receive = false,
  initialStatus = "",
  limit,
  showFilters = true,
}: {
  records: Correspondence[];
  compact?: boolean;
  receive?: boolean;
  initialStatus?: string;
  limit?: number;
  showFilters?: boolean;
}) {
  const { state, changeStatus } = useDemo();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState(initialStatus);
  const [priority, setPriority] = useState("");
  const [source, setSource] = useState("");
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(limit ?? 10);
  const [sort, setSort] = useState(false);
  const [dense, setDense] = useState(compact);
  const [selected, setSelected] = useState<string[]>([]);
  const [advanced, setAdvanced] = useState(false);
  const [views, setViews] = useState<
    { name: string; query: string; status: string; priority: string }[]
  >([]);
  const filtered = records
    .filter(
      (r) =>
        (!status || r.status === status) &&
        (!priority || r.priority === priority) &&
        (!source || r.source === source) &&
        (!start || r.date >= start) &&
        (!end || r.date <= end) &&
        `${r.id} ${r.subject} ${r.reference} ${state.entities.find((e) => e.id === r.entityId)?.name ?? ""}`
          .toLowerCase()
          .includes(query.toLowerCase()),
    )
    .sort((a, b) => (sort ? a.id.localeCompare(b.id) : b.date.localeCompare(a.date)));
  const visible = filtered.slice((page - 1) * size, page * size);
  const toggle = (id: string) =>
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const exportRows = () => {
    void exportCsv(
      "سجل-تراسل",
      (selected.length ? filtered.filter((r) => selected.includes(r.id)) : filtered).map((r) => ({
        "رقم القيد": r.id,
        الموضوع: r.subject,
        التاريخ: r.date,
        الحالة: r.status,
        الجهة: state.entities.find((e) => e.id === r.entityId)?.name ?? "",
      })),
    );
    toast.success("تم تنزيل ملف CSV محليًا");
  };
  return (
    <div className="grid-wrapper">
      {showFilters && (
        <>
          <div className="filter-bar">
            <div className="search-field">
              <Search size={16} />
              <input
                aria-label="البحث في السجل"
                placeholder="بحث بالرقم، الموضوع أو الجهة..."
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(1);
                }}
              />
            </div>
            <SelectField
              label="الحالة"
              value={status}
              onChange={(v) => {
                setStatus(v);
                setPage(1);
              }}
              options={[{ value: "", label: "جميع الحالات" }, ...statuses]}
            />
            <SelectField
              label="الأهمية"
              value={priority}
              onChange={(v) => {
                setPriority(v);
                setPage(1);
              }}
              options={[{ value: "", label: "جميع الأهمية" }, ...priorities]}
            />
            <Button variant="outline" onClick={() => setAdvanced(!advanced)}>
              <SlidersHorizontal />
              فلاتر إضافية
            </Button>
            <Button
              variant="ghost"
              size="icon"
              title="حفظ العرض الحالي"
              aria-label="حفظ العرض الحالي"
              onClick={() => {
                setViews((v) => [
                  ...v,
                  { name: `عرض محفوظ ${v.length + 1}`, query, status, priority },
                ]);
                toast.success("تم حفظ العرض لهذه الجلسة");
              }}
            >
              <Bookmark />
            </Button>
            <Button
              variant="outline"
              size="icon"
              title="تصدير CSV"
              aria-label="تصدير CSV"
              onClick={exportRows}
            >
              <Download />
            </Button>
          </div>
          {advanced && (
            <div className="filter-bar extra-filters">
              <SelectField
                label="المصدر"
                value={source}
                onChange={setSource}
                options={[{ value: "", label: "الكل" }, "داخلي", "خارجي"]}
              />
              <Field label="من تاريخ" type="date" value={start} onChange={setStart} />
              <Field label="إلى تاريخ" type="date" value={end} onChange={setEnd} />
              <Button
                variant="ghost"
                onClick={() => {
                  setStatus("");
                  setPriority("");
                  setQuery("");
                  setSource("");
                  setStart("");
                  setEnd("");
                  setPage(1);
                }}
              >
                إعادة الضبط
              </Button>
            </div>
          )}
          {views.length > 0 && (
            <div className="saved-views">
              {views.map((v) => (
                <Button
                  size="sm"
                  variant="secondary"
                  key={v.name}
                  onClick={() => {
                    setQuery(v.query);
                    setStatus(v.status);
                    setPriority(v.priority);
                    setPage(1);
                  }}
                >
                  <Bookmark />
                  {v.name}
                </Button>
              ))}
            </div>
          )}
        </>
      )}
      <div className="table-scroll">
        <table className={dense ? "data-table dense" : "data-table"}>
          <thead>
            <tr>
              {!compact && (
                <th className="check-cell">
                  <input
                    type="checkbox"
                    aria-label="تحديد جميع الصفوف"
                    checked={visible.length > 0 && visible.every((r) => selected.includes(r.id))}
                    onChange={(e) => setSelected(e.target.checked ? visible.map((r) => r.id) : [])}
                  />
                </th>
              )}
              <th>
                <Button variant="ghost" size="sm" onClick={() => setSort(!sort)}>
                  رقم المعاملة
                  <ArrowUpDown size={12} />
                </Button>
              </th>
              <th>الموضوع / الجهة</th>
              {!compact && <th>تاريخ القيد</th>}
              <th>الأهمية</th>
              <th>الحالة</th>
              {!compact && (
                <th>
                  <Paperclip size={14} />
                </th>
              )}
              <th>الإجراءات</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((r) => (
              <tr key={r.id} className={!r.read ? "unread-row" : ""}>
                {!compact && (
                  <td>
                    <input
                      type="checkbox"
                      checked={selected.includes(r.id)}
                      onChange={() => toggle(r.id)}
                      aria-label={`تحديد ${r.id}`}
                    />
                  </td>
                )}
                <td>
                  <Link to="/record/$id" params={{ id: r.id }} className="record-number" dir="ltr">
                    {r.id}
                  </Link>
                  {overdueDays(r) > 0 && (
                    <small className="overdue-text">
                      <Clock3 size={11} /> متأخرة {overdueDays(r)} أيام
                    </small>
                  )}
                </td>
                <td className="subject-cell">
                  <Link to="/record/$id" params={{ id: r.id }}>
                    {r.subject}
                  </Link>
                  <small>
                    {state.entities.find((e) => e.id === r.entityId)?.name ?? r.department}
                  </small>
                </td>
                {!compact && <td className="date-cell">{dualDate(r.date)}</td>}
                <td>
                  <Badge status={r.priority} />
                </td>
                <td>
                  <Badge status={r.status} />
                </td>
                {!compact && <td className="text-muted-foreground">{r.attachments.length}</td>}
                <td>
                  <div className="row-actions">
                    {receive && !r.read ? (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => changeStatus(r.id, "مستلمة", "تم تأكيد استلام المعاملة")}
                      >
                        <Check />
                        استلام
                      </Button>
                    ) : (
                      <Button
                        variant="ghost"
                        size="icon"
                        title="فتح المعاملة"
                        aria-label={`فتح ${r.id}`}
                        onClick={() => void navigate({ to: "/record/$id", params: { id: r.id } })}
                      >
                        <Eye />
                      </Button>
                    )}
                    {!compact && (
                      <Button
                        variant="ghost"
                        size="icon"
                        title="توجيه المعاملة"
                        aria-label={`توجيه ${r.id}`}
                        onClick={() => void navigate({ to: "/routing", search: { record: r.id } })}
                      >
                        <GitBranch />
                      </Button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {visible.length === 0 && (
        <Empty>
          <Button
            variant="outline"
            onClick={() => {
              setQuery("");
              setStatus("");
              setPriority("");
              setPage(1);
            }}
          >
            مسح الفلاتر
          </Button>
        </Empty>
      )}
      {!limit && (
        <div className="table-footer">
          <span>
            عرض {filtered.length ? (page - 1) * size + 1 : 0}–
            {Math.min(page * size, filtered.length)} من {filtered.length} معاملة{" "}
            {selected.length > 0 && `· تم تحديد ${selected.length}`}
          </span>
          <div>
            <Button
              variant="ghost"
              size="icon"
              title="تبديل كثافة الصفوف"
              aria-label="تبديل كثافة الصفوف"
              onClick={() => setDense(!dense)}
            >
              <SlidersHorizontal />
            </Button>
            <select
              aria-label="عدد الصفوف"
              value={size}
              onChange={(e) => {
                setSize(Number(e.target.value));
                setPage(1);
              }}
            >
              <option value={10}>10 صفوف</option>
              <option value={20}>20 صفًا</option>
              <option value={50}>50 صفًا</option>
            </select>
            <Button
              size="icon"
              variant="outline"
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
              aria-label="الصفحة السابقة"
            >
              <ChevronRight />
            </Button>
            <span className="page-number">{page}</span>
            <Button
              size="icon"
              variant="outline"
              disabled={page * size >= filtered.length}
              onClick={() => setPage(page + 1)}
              aria-label="الصفحة التالية"
            >
              <ChevronLeft />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
export function AddRecordButton({
  kind = "inbound",
}: {
  kind?: "inbound" | "outbound" | "internal";
}) {
  return (
    <Button asChild>
      <Link
        to={
          kind === "inbound"
            ? "/inbound/new"
            : kind === "outbound"
              ? "/outbound/new"
              : "/internal/new"
        }
      >
        <Plus />
        قيد {kind === "inbound" ? "وارد" : kind === "outbound" ? "صادر" : "داخلي"} جديد
      </Link>
    </Button>
  );
}
