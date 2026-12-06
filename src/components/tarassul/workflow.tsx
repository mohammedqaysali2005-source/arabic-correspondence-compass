import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  Check,
  GitBranch,
  Send,
  Clock3,
  LockKeyhole,
  Search,
  Download,
  Bookmark,
  Folder,
  ChevronDown,
  ArrowRight,
  Paperclip,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useDemo } from "./store";
import {
  PageHeading,
  RecordsGrid,
  Tabs,
  SelectField,
  Field,
  TextField,
  Panel,
  Modal,
  Badge,
  Empty,
} from "./common";
import { addWorkdays, dualDate, visibleRecords, overdueDays, canSettle } from "@/lib/demo-rules";
import { departments, type Correspondence } from "@/data/types";
import { exportCsv } from "@/services/demo";
import { toast } from "sonner";
export function Routing({ recordId }: { recordId?: string }) {
  const { state, setState, changeStatus } = useDemo();
  const navigate = useNavigate();
  const [id, setId] = useState(recordId ?? "");
  const record = state.records.find((r) => r.id === id);
  const [selected, setSelected] = useState<string[]>([departments[1] ?? ""]);
  const [primary, setPrimary] = useState("أساسي للأصل");
  const [reply, setReply] = useState(true);
  const [days, setDays] = useState("3");
  const [action, setAction] = useState("للدراسة والإفادة");
  const [note, setNote] = useState("");
  const today = new Date().toISOString().slice(0, 10);
  const due = addWorkdays(today, Math.max(1, Math.min(60, Number(days) || 1)));
  const disabled = !record || record.locked || !selected.length;
  return (
    <>
      <PageHeading
        title="التوجيه السريع"
        subtitle="إحالة المعاملة إلى الوحدة المختصة وتحديد موعد الرد."
      />
      <div className="info-strip warning">
        <Clock3 />
        احتساب المدة محاكاة لأيام العمل، مع استثناء الجمعة والسبت والإجازات التجريبية.
      </div>
      <div className="form-section">
        <SelectField
          label="المعاملة"
          value={id}
          onChange={setId}
          options={[
            { value: "", label: "اختر المعاملة" },
            ...visibleRecords(state.records, state.role).map((r) => ({
              value: r.id,
              label: `${r.id} — ${r.subject}`,
            })),
          ]}
        />
        {record && (
          <div className="inline-actions mt-4">
            <span>{record.subject}</span>
            <Badge status={record.status} />
            {record.locked && <Badge status="مغلق" />}
          </div>
        )}
      </div>
      <div className="split-layout">
        <div className="tree-panel">
          <h3>
            <Folder size={16} className="inline-block ml-2" />
            الهيكل التنظيمي — قراءة فقط
          </h3>
          <Button variant="secondary" size="sm" onClick={() => setSelected([...departments])}>
            <PlusIcon />
            إضافة الهيكل كاملًا
          </Button>
          <div className="mt-4">
            {departments.map((d) => (
              <label key={d} className="check-label mb-3">
                <input
                  type="checkbox"
                  checked={selected.includes(d)}
                  onChange={(e) =>
                    setSelected((s) => (e.target.checked ? [...s, d] : s.filter((x) => x !== d)))
                  }
                />
                {d}
              </label>
            ))}
          </div>
        </div>
        <div className="form-section">
          <h2>بيانات الإحالة</h2>
          <div className="form-grid">
            <SelectField
              label="صفة التوجيه"
              value={primary}
              onChange={setPrimary}
              options={["أساسي للأصل", "نسخة للعلم"]}
            />
            <SelectField
              label="الإجراء المطلوب"
              value={action}
              onChange={setAction}
              options={state.references["الإجراءات المطلوبة"] ?? []}
            />
            <Field
              label="مدة الرد بأيام العمل"
              type="number"
              value={days}
              onChange={(v) => setDays(v)}
            />
            <div className="field">
              <span>تاريخ الاستحقاق المحسوب</span>
              <div className="info-strip">{dualDate(due)}</div>
            </div>
            <label className="check-label full-span">
              <input type="checkbox" checked={reply} onChange={(e) => setReply(e.target.checked)} />
              واجب الرد على المعاملة
            </label>
            <div className="full-span">
              <TextField label="مذكرة التوجيه" value={note} onChange={setNote} />
            </div>
          </div>
          <div className="inline-actions mt-6">
            <Button
              disabled={disabled || Number(days) < 1 || Number(days) > 60}
              onClick={() => {
                if (!record) return;
                const date = new Date().toISOString();
                setState((s) => ({
                  ...s,
                  referrals: [
                    ...s.referrals,
                    ...selected.map((department, i) => ({
                      id: `RF-${Date.now()}-${i}`,
                      recordId: id,
                      department,
                      due,
                      needsReply: reply,
                      primary: primary === "أساسي للأصل",
                      action,
                      note,
                    })),
                  ],
                  records: s.records.map((r) =>
                    r.id === id
                      ? { ...r, due, department: selected[0] ?? r.department, read: false }
                      : r,
                  ),
                  notifications: [
                    {
                      id: `N-${Date.now()}`,
                      recordId: id,
                      title: `إحالة جديدة: ${record.subject}`,
                      date,
                      read: false,
                      type: "إحالات جديدة",
                    },
                    ...s.notifications,
                  ],
                }));
                changeStatus(id, "محالة", `تمت إحالة المعاملة إلى ${selected.join("، ")}`);
                void navigate({ to: "/referrals" });
              }}
            >
              <GitBranch />
              تأكيد الإحالة
            </Button>
            <Button variant="outline" onClick={() => void navigate({ to: "/referrals" })}>
              إلغاء
            </Button>
          </div>
          {record?.locked && (
            <p className="error-text mt-3">المعاملة مغلقة. افتح الإتاحة من بطاقة المعاملة أولًا.</p>
          )}
        </div>
      </div>
    </>
  );
}
function PlusIcon() {
  return <GitBranch size={14} />;
}
export function Referrals({ filter = "" }: { filter?: string }) {
  const { state } = useDemo();
  const [tab, setTab] = useState("محال إليك");
  const [unread, setUnread] = useState(filter === "unread");
  const [late, setLate] = useState(false);
  const records = visibleRecords(state.records, state.role);
  const scoped = records.filter((r) => state.referrals.some((x) => x.recordId === r.id));
  const tabs = ["محال إليك", "محال منك", "ينتظر ردك", "ينتظر رد الآخرين"];
  const filtered = scoped.filter(
    (r) =>
      (!unread || !r.read) &&
      (!late || overdueDays(r) > 0) &&
      (tab === "ينتظر ردك"
        ? ["محالة", "بانتظار الرد"].includes(r.status)
        : tab === "ينتظر رد الآخرين"
          ? r.assignee !== "فؤاد الهمداني"
          : tab === "محال منك"
            ? r.assignee === "فؤاد الهمداني"
            : true),
  );
  return (
    <>
      <PageHeading
        title="صناديق الإحالات"
        subtitle={`نطاق الرؤية التجريبي: ${state.role === "رئيس الهيئة" ? "الكل" : state.role === "موظف مختص" ? "أنا فقط" : "الإدارة"} · متابعة حركة المراسلات بين الوحدات.`}
      >
        <Button asChild variant="outline">
          <Link to="/routing">
            <GitBranch />
            توجيه سريع
          </Link>
        </Button>
      </PageHeading>
      <Tabs
        items={tabs.map((t) => `${t} (${t === tab ? filtered.length : scoped.length})`)}
        value={`${tab} (${filtered.length})`}
        onChange={(v) => setTab(v.split(" (")[0] ?? tabs[0] ?? "")}
      />
      <div className="info-strip">
        <label className="check-label">
          <input type="checkbox" checked={unread} onChange={(e) => setUnread(e.target.checked)} />
          غير المقروء فقط
        </label>
        <label className="check-label mr-4">
          <input type="checkbox" checked={late} onChange={(e) => setLate(e.target.checked)} />
          المتأخر فقط
        </label>
      </div>
      <div className="data-panel">
        <RecordsGrid records={filtered} receive />
      </div>
    </>
  );
}
export function Reply({ recordId }: { recordId?: string }) {
  const { state, updateRecord, changeStatus, setState } = useDemo();
  const [id, setId] = useState(recordId ?? "");
  const record = state.records.find((r) => r.id === id);
  const [text, setText] = useState("");
  const [confirm, setConfirm] = useState(false);
  const [file, setFile] = useState("");
  const navigate = useNavigate();
  return (
    <>
      <PageHeading
        title="الرد وإعادة التوجيه"
        subtitle="تسجيل الإفادة وتحديث حالة المعاملة في السجلات المرتبطة."
      />
      <div className="form-section">
        <SelectField
          label="المعاملة"
          value={id}
          onChange={setId}
          options={[
            { value: "", label: "اختر المعاملة" },
            ...visibleRecords(state.records, state.role).map((r) => ({
              value: r.id,
              label: `${r.id} — ${r.subject}`,
            })),
          ]}
        />
      </div>
      <div className="chart-grid">
        <Panel title="تفاصيل المعاملة">
          <div className="form-section">
            {record ? (
              <>
                <h3>{record.subject}</h3>
                <div className="summary-list">
                  <div>
                    <span>رقم القيد</span>
                    <bdi>{record.id}</bdi>
                  </div>
                  <div>
                    <span>الجهة</span>
                    {state.entities.find((e) => e.id === record.entityId)?.name}
                  </div>
                  <div>
                    <span>الحالة</span>
                    <Badge status={record.status} />
                  </div>
                  <div>
                    <span>الموعد</span>
                    {dualDate(record.due)}
                  </div>
                  <div>
                    <span>المرفقات</span>
                    {record.attachments.length}
                  </div>
                </div>
                {record.reply && <div className="info-strip mt-4">آخر رد: {record.reply}</div>}
                <Button asChild variant="link" className="mt-4">
                  <Link to="/record/$id" params={{ id }}>
                    <FileIcon />
                    فتح بطاقة المعاملة
                  </Link>
                </Button>
              </>
            ) : (
              <Empty text="اختر معاملة لعرض تفاصيلها" />
            )}
          </div>
        </Panel>
        <div className="form-section">
          <h2>الإفادة / الرد</h2>
          <TextField label="نص الرد" value={text} onChange={setText} required />
          <label className="field mt-4">
            <span>مرفق الرد — محلي</span>
            <input type="file" onChange={(e) => setFile(e.target.files?.[0]?.name ?? "")} />
          </label>
          {file && <p className="muted-note">المرفق التجريبي: {file}</p>}
          <div className="inline-actions mt-6">
            <Button
              disabled={!record || !text.trim() || record.locked}
              onClick={() => {
                if (!record) return;
                updateRecord(id, {
                  reply: text,
                  history: [
                    ...record.history,
                    {
                      text: `رد: ${text}${file ? " · مرفق: " + file : ""}`,
                      date: new Date().toISOString(),
                    },
                  ],
                });
                changeStatus(id, "قيد المعالجة", "تم حفظ الرد وتحديث حالة المعاملة");
                setState((s) => ({
                  ...s,
                  notifications: [
                    {
                      id: `N-${Date.now()}`,
                      recordId: id,
                      title: `رد جديد: ${record.subject}`,
                      date: new Date().toISOString(),
                      read: false,
                      type: "ردود",
                    },
                    ...s.notifications,
                  ],
                }));
                setText("");
              }}
            >
              <Send />
              حفظ الرد
            </Button>
            <Button asChild variant="outline">
              <Link to="/routing" search={{ record: id }}>
                <GitBranch />
                إعادة توجيه
              </Link>
            </Button>
            {canSettle(state.role) && (
              <Button
                variant="outline"
                disabled={!record || record.status === "مسددة"}
                onClick={() => setConfirm(true)}
              >
                <Check />
                تسديد وإغلاق
              </Button>
            )}
          </div>
          {record?.locked && (
            <p className="error-text mt-4">الإتاحة مغلقة؛ لا يمكن تسجيل رد قبل فتحها.</p>
          )}
        </div>
      </div>
      <Modal open={confirm} onClose={() => setConfirm(false)} title="تأكيد تسديد المعاملة">
        <p>ستصبح المعاملة مسددة وتُغلق إتاحتها في النموذج.</p>
        <Button
          onClick={() => {
            changeStatus(id, "مسددة", "تم تسديد المعاملة وإغلاقها");
            setConfirm(false);
            void navigate({ to: "/record/$id", params: { id } });
          }}
        >
          تأكيد التسديد
        </Button>
      </Modal>
    </>
  );
}
function FileIcon() {
  return <Paperclip size={14} />;
}
export function Overdue() {
  const { state, updateRecord } = useDemo();
  const [department, setDepartment] = useState("");
  const [lockId, setLockId] = useState("");
  const [reason, setReason] = useState("");
  const records = visibleRecords(state.records, state.role).filter(
    (r) => overdueDays(r) > 0 && (!department || r.department === department),
  );
  return (
    <>
      <PageHeading
        title="متابعة المتأخرات وقفل الإتاحة"
        subtitle="المعاملات التي تجاوزت موعد الرد وفق أيام العمل التجريبية."
      />
      <div className="form-section">
        <SelectField
          label="الإدارة"
          value={department}
          onChange={setDepartment}
          options={[{ value: "", label: "جميع الإدارات" }, ...departments]}
        />
      </div>
      <div className="data-panel">
        <RecordsGrid records={records} />
      </div>
      <Panel title="إجراءات المتابعة">
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>المعاملة</th>
                <th>التأخير</th>
                <th>الإتاحة</th>
                <th>الإجراء</th>
              </tr>
            </thead>
            <tbody>
              {records.slice(0, 10).map((r) => (
                <tr key={r.id}>
                  <td>
                    <Link
                      to="/record/$id"
                      params={{ id: r.id }}
                      className="record-number"
                      dir="ltr"
                    >
                      {r.id}
                    </Link>
                  </td>
                  <td>
                    <span className="overdue-text">{overdueDays(r)} أيام</span>
                  </td>
                  <td>
                    <Badge status={r.locked ? "مغلق" : "متاح"} />
                  </td>
                  <td>
                    <div className="inline-actions">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          updateRecord(r.id, {
                            notes: [
                              ...r.notes,
                              {
                                text: "تنبيه استعجال — محاكاة محلية فقط",
                                date: new Date().toISOString(),
                              },
                            ],
                          });
                          toast.success("تم تسجيل تنبيه استعجال محلي — لم تُرسل رسالة");
                        }}
                      >
                        <Send />
                        تنبيه استعجال — محاكاة
                      </Button>
                      {canSettle(state.role) && (
                        <Button variant="ghost" size="sm" onClick={() => setLockId(r.id)}>
                          <LockKeyhole />
                          {r.locked ? "فتح" : "قفل"} الإتاحة
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
      <Modal open={Boolean(lockId)} onClose={() => setLockId("")} title="تغيير إتاحة التراسل">
        <TextField label="السبب" value={reason} onChange={setReason} required />
        <Button
          disabled={!reason.trim()}
          onClick={() => {
            const r = state.records.find((x) => x.id === lockId);
            if (r)
              updateRecord(lockId, {
                locked: !r.locked,
                lockReason: reason,
                history: [
                  ...r.history,
                  { text: `تغيير الإتاحة: ${reason}`, date: new Date().toISOString() },
                ],
              });
            setLockId("");
            setReason("");
            toast.success("تم تحديث الإتاحة");
          }}
        >
          تأكيد
        </Button>
      </Modal>
    </>
  );
}
export function GlobalSearch() {
  const { state } = useDemo();
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState("الكل");
  const [saved, setSaved] = useState<string[]>([]);
  const records = visibleRecords(state.records, state.role).filter(
    (r) =>
      (kind === "الكل" || r.kind === kind) &&
      `${r.id} ${r.subject} ${r.reference} ${state.entities.find((e) => e.id === r.entityId)?.name} ${r.notes.map((n) => n.text).join(" ")}`.includes(
        query,
      ),
  );
  const documents = state.documents.filter(
    (d) => (kind === "الكل" || kind === "archive") && `${d.title} ${d.tags}`.includes(query),
  );
  const highlighted = (s: string) => {
    if (!query) return s;
    const parts = s.split(query);
    return parts.map((p, i) => (
      <span key={i}>
        {i > 0 && <mark>{query}</mark>}
        {p}
      </span>
    ));
  };
  return (
    <>
      <PageHeading
        title="البحث الشامل"
        subtitle="بحث موحد في المراسلات والملاحظات والوثائق المؤرشفة."
      />
      <div className="data-panel">
        <div className="filter-bar">
          <div className="search-field">
            <Search />
            <input
              aria-label="البحث الشامل"
              placeholder="رقم المعاملة، الموضوع، المرجع أو الملاحظات..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <SelectField
            label="النطاق"
            value={kind}
            onChange={setKind}
            options={[
              { value: "الكل", label: "الكل" },
              { value: "inbound", label: "الوارد" },
              { value: "outbound", label: "الصادر" },
              { value: "internal", label: "الداخلي" },
              { value: "archive", label: "الأرشيف" },
            ]}
          />
          <Button
            variant="outline"
            disabled={!query.trim()}
            onClick={() => {
              setSaved((s) => [...s, query]);
              toast.success("تم حفظ الاستعلام لهذه الجلسة");
            }}
          >
            <Bookmark />
            حفظ البحث
          </Button>
          <Button
            variant="outline"
            onClick={() =>
              void exportCsv(
                "نتائج-البحث",
                records.map((r) => ({ الرقم: r.id, الموضوع: r.subject, الحالة: r.status })),
              )
            }
          >
            <Download />
            تصدير CSV
          </Button>
        </div>
      </div>
      {saved.length > 0 && (
        <div className="inline-actions mb-4">
          {saved.map((s, i) => (
            <Button key={i} variant="secondary" size="sm" onClick={() => setQuery(s)}>
              {s}
            </Button>
          ))}
        </div>
      )}
      <p className="muted-note mb-4">{records.length + documents.length} نتيجة · بيانات تجريبية</p>
      <div className="search-results">
        {records.slice(0, 20).map((r) => (
          <Link key={r.id} to="/record/$id" params={{ id: r.id }} className="search-result">
            <span className="record-number" dir="ltr">
              {r.id}
            </span>
            <h3>{highlighted(r.subject)}</h3>
            <p>
              {state.entities.find((e) => e.id === r.entityId)?.name} · {dualDate(r.date)}
            </p>
          </Link>
        ))}
        {documents.slice(0, 8).map((d) => (
          <Link key={d.id} to="/viewer" search={{ doc: d.id }} className="search-result">
            <span className="record-number">وثيقة أرشيف · {d.id}</span>
            <h3>{highlighted(d.title)}</h3>
            <p>
              {d.folder} · {d.tags}
            </p>
          </Link>
        ))}
      </div>
      {records.length + documents.length === 0 && (
        <Empty>
          <Button
            variant="outline"
            onClick={() => {
              setQuery("");
              setKind("الكل");
            }}
          >
            مسح البحث
          </Button>
        </Empty>
      )}
    </>
  );
}
