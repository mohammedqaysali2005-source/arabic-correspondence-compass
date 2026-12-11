import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  FileText,
  Folder,
  Plus,
  Search,
  CalendarClock,
  RefreshCw,
  Archive as ArchiveIcon,
  Printer,
  Download,
  ZoomIn,
  ZoomOut,
  RotateCw,
  Trash2,
  ArrowRight,
  ArrowLeft,
  ScanLine,
  Upload,
  Check,
  Eye,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useDemo } from "./store";
import { PageHeading, Panel, SelectField, Field, TextField, Modal, Empty, Badge } from "./common";
import { dualDate } from "@/lib/demo-rules";
import { downloadFile } from "@/services/demo";
import { toast } from "sonner";
import { CURRENT_USER, ORG } from "@/data/session";
import { Emblem } from "./logo";
/** Official header shared by letters, the viewer and printable reports. */
export function Letterhead({
  unit = "الإدارة العامة للشؤون الإدارية",
  office = "مكتب المراسلات والتوثيق",
}: {
  unit?: string;
  office?: string;
}) {
  return (
    <div className="document-header">
      <div className="letterhead-org">
        <span>{ORG.country}</span>
        <strong>{ORG.name}</strong>
      </div>
      <Emblem size={74} />
      <div className="letterhead-unit">
        <span>{unit}</span>
        <span>{office}</span>
      </div>
    </div>
  );
}
export function DocumentPage({
  subject = "خطاب تنسيق إداري",
  body,
  number = "IN-1448-00412",
  date = new Date().toISOString(),
  user = CURRENT_USER.name,
}: {
  subject?: string;
  body?: string;
  number?: string;
  date?: string;
  user?: string;
}) {
  return (
    <div className="document-page">
      <Letterhead />
      <div className="document-meta">
        <span>
          الرقم: <bdi>{number}</bdi>
        </span>
        <span>{dualDate(date)}</span>
      </div>
      <div className="document-watermark">
        نسخة للعرض
        <br />
        {user}
      </div>
      <div className="document-body">
        السادة / الجهة المختصة المحترمون
        <br />
        تحية طيبة وبعد،،،
        <br />
        <strong>الموضوع: {subject}</strong>
        <br />
        <br />
        {body ??
          "بالإشارة إلى الموضوع أعلاه، نرجو منكم الاطلاع على المرفقات ودراسة ما ورد فيها، واتخاذ الإجراءات الإدارية اللازمة وفقًا لآلية العمل المعتمدة.\n\nيرجى موافاتنا بالإفادة خلال المدة المحددة، مع التنسيق مع الإدارات المختصة بشأن متطلبات التنفيذ.\n\nوتفضلوا بقبول فائق الاحترام والتقدير،،،"}
      </div>
      <div className="document-signature">
        <div>
          رئيس الهيئة
          <br />
          {CURRENT_USER.name}
        </div>
        <span className="demo-stamp">
          نموذج تجريبي
          <br />
          غير معتمد
        </span>
      </div>
      <p className="muted-note mt-8">وثيقة توضيحية محلية · ليست خطابًا رسميًا أو توقيعًا رقميًا</p>
    </div>
  );
}
export function ArchiveView() {
  const { state, setState } = useDemo();
  const [folder, setFolder] = useState(state.folders[0] ?? "");
  const [query, setQuery] = useState("");
  const [modal, setModal] = useState("");
  const [title, setTitle] = useState("");
  const [expiry, setExpiry] = useState(
    new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
  );
  const [tags, setTags] = useState("");
  const [expanded, setExpanded] = useState(true);
  const filtered = state.documents.filter((d) => d.folder === folder && d.title.includes(query));
  return (
    <>
      <PageHeading
        title="شجرة الأرشيف"
        subtitle="الوثائق الإدارية المؤرشفة، مصنفة حسب المجلد والسنة."
      >
        <Button variant="outline" onClick={() => setModal("folder")}>
          <Plus />
          مجلد جديد
        </Button>
        <Button onClick={() => setModal("document")}>
          <Plus />
          إضافة وثيقة
        </Button>
      </PageHeading>
      <div className="split-layout">
        <div className="tree-panel">
          <h3>الأرشيف الإلكتروني</h3>
          <Button variant="ghost" onClick={() => setExpanded(!expanded)}>
            <Folder />
            السنة 1448هـ {expanded ? "−" : "+"}
          </Button>
          {expanded &&
            state.folders.map((f) => (
              <Button
                variant="ghost"
                key={f}
                className={folder === f ? "active" : ""}
                onClick={() => setFolder(f)}
              >
                <Folder />
                {f}
                <span className="mr-auto text-xs">
                  {state.documents.filter((d) => d.folder === f).length}
                </span>
              </Button>
            ))}
        </div>
        <Panel
          title={folder}
          action={
            <Button asChild variant="link" size="sm">
              <Link to="/scanner">
                <ScanLine />
                مسح تجريبي
              </Link>
            </Button>
          }
        >
          <div className="filter-bar">
            <div className="search-field">
              <Search />
              <input
                aria-label="بحث وثائق الأرشيف"
                placeholder="بحث في الوثائق..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
          </div>
          <DocumentTable documents={filtered} />
        </Panel>
      </div>
      <Modal
        open={Boolean(modal)}
        onClose={() => setModal("")}
        title={modal === "folder" ? "إنشاء مجلد" : "إضافة وثيقة تجريبية"}
      >
        <Field
          label={modal === "folder" ? "اسم المجلد" : "عنوان الوثيقة"}
          value={title}
          onChange={setTitle}
          required
        />
        {modal === "document" && (
          <>
            <Field label="تاريخ انتهاء الوثيقة" value={expiry} onChange={setExpiry} type="date" />
            <Field label="الوسوم" value={tags} onChange={setTags} />
            <label className="field">
              <span>ملف محلي اختياري — لا يُرفع</span>
              <input
                type="file"
                onChange={(e) => {
                  if (!title) setTitle(e.target.files?.[0]?.name ?? "");
                }}
              />
            </label>
          </>
        )}
        <Button
          disabled={!title.trim()}
          onClick={() => {
            if (modal === "folder") {
              setState((s) => ({ ...s, folders: [...s.folders, title] }));
              setFolder(title);
            } else {
              setState((s) => ({
                ...s,
                documents: [
                  {
                    id: `DOC-${Date.now()}`,
                    title,
                    folder,
                    expiry,
                    tags,
                    box: "BOX-1448-001",
                    history: [
                      { text: "تمت إضافة الوثيقة التجريبية", date: new Date().toISOString() },
                    ],
                  },
                  ...s.documents,
                ],
              }));
            }
            setModal("");
            setTitle("");
            toast.success("تمت الإضافة إلى الأرشيف المحلي");
          }}
        >
          حفظ
        </Button>
      </Modal>
    </>
  );
}
function DocumentTable({
  documents,
  renew = false,
}: {
  documents: ReturnType<typeof useDemo>["state"]["documents"];
  renew?: boolean;
}) {
  const { setState } = useDemo();
  return (
    <>
      <div className="table-scroll">
        <table className="data-table">
          <thead>
            <tr>
              <th>الوثيقة / الوسوم</th>
              <th>المجلد</th>
              <th>تاريخ الانتهاء</th>
              <th>الحالة</th>
              <th>الإجراءات</th>
            </tr>
          </thead>
          <tbody>
            {documents.map((d) => (
              <tr key={d.id}>
                <td>
                  <Link to="/viewer" search={{ doc: d.id }} className="text-link">
                    {d.title}
                  </Link>
                  <small className="block text-muted-foreground mt-1">{d.tags}</small>
                </td>
                <td>{d.folder}</td>
                <td className="date-cell">{dualDate(d.expiry)}</td>
                <td>
                  <Badge status={new Date(d.expiry).getTime() < Date.now() ? "متأخرة" : "متاح"} />
                </td>
                <td>
                  {renew ? (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        const date = new Date(Date.now() + 365 * 86400000)
                          .toISOString()
                          .slice(0, 10);
                        setState((s) => ({
                          ...s,
                          documents: s.documents.map((x) =>
                            x.id === d.id
                              ? {
                                  ...x,
                                  expiry: date,
                                  history: [
                                    ...x.history,
                                    {
                                      text: "تجديد تاريخ الوثيقة لمدة سنة — تجريبي",
                                      date: new Date().toISOString(),
                                    },
                                  ],
                                }
                              : x,
                          ),
                        }));
                        toast.success("تم تجديد تاريخ الوثيقة تجريبيًا");
                      }}
                    >
                      <RefreshCw />
                      تجديد الوثيقة
                    </Button>
                  ) : (
                    <Button asChild variant="ghost" size="icon" title="معاينة الوثيقة">
                      <Link to="/viewer" search={{ doc: d.id }} aria-label="معاينة الوثيقة">
                        <Eye />
                      </Link>
                    </Button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {documents.length === 0 && <Empty text="لا توجد وثائق في هذا العرض" />}
    </>
  );
}
export function Expiry() {
  const { state } = useDemo();
  const [range, setRange] = useState(30);
  const ranges = [
    { n: 0, label: "منتهية" },
    { n: 7, label: "خلال 7 أيام" },
    { n: 15, label: "خلال 15 يومًا" },
    { n: 30, label: "خلال 30 يومًا" },
  ];
  const forRange = (n: number) =>
    state.documents.filter((d) => {
      const diff = (new Date(d.expiry).getTime() - Date.now()) / 86400000;
      return n === 0 ? diff < 0 : diff >= 0 && diff <= n;
    });
  return (
    <>
      <PageHeading
        title="متابعة انتهاء الوثائق"
        subtitle="مواعيد صلاحية الوثائق وتجديد تواريخها في الأرشيف التجريبي."
      />
      <div className="kpi-grid">
        {ranges.map((r) => (
          <Button
            variant="outline"
            className="kpi-card"
            key={r.n}
            onClick={() => setRange(r.n)}
            aria-pressed={range === r.n}
          >
            <div className="kpi-top">
              <span>{r.label}</span>
              <div className={`kpi-icon ${r.n === 0 ? "danger" : "warning"}`}>
                <CalendarClock />
              </div>
            </div>
            <strong className="kpi-number">{forRange(r.n).length}</strong>
            <span className="kpi-bottom">{range === r.n ? "العرض المحدد" : "عرض الوثائق"}</span>
          </Button>
        ))}
      </div>
      <Panel title={ranges.find((r) => r.n === range)?.label ?? "الوثائق"}>
        <DocumentTable documents={forRange(range)} renew />
      </Panel>
    </>
  );
}
export function Boxes() {
  const { state } = useDemo();
  const [box, setBox] = useState("");
  const [simulate, setSimulate] = useState(false);
  const [year, setYear] = useState("1448");
  const [department, setDepartment] = useState("الشؤون الإدارية");
  const boxes = [...new Set(state.documents.map((d) => d.box))];
  return (
    <>
      <PageHeading title="أرشيف الصناديق" subtitle="فهرسة الصناديق ومحتوياتها وملصقات الحفظ." />
      <div className="form-section">
        <div className="form-grid">
          <SelectField label="السنة الهجرية" value={year} onChange={setYear} options={["1448"]} />
          <SelectField
            label="الإدارة"
            value={department}
            onChange={setDepartment}
            options={["الشؤون الإدارية", "الشؤون المالية", "الشؤون القانونية"]}
          />
        </div>
      </div>
      <div className="box-grid">
        {boxes.map((b) => (
          <div className="box-item" key={b}>
            <ArchiveIcon size={32} />
            <h3 dir="ltr">{b}</h3>
            <p>
              {department} · {year}هـ
            </p>
            <p>{state.documents.filter((d) => d.box === b).length} وثائق محفوظة</p>
            <div className="inline-actions">
              <Button variant="outline" size="sm" onClick={() => setBox(b)}>
                المحتويات
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setBox(b);
                  toast("معاينة فهرس الصندوق جاهزة للطباعة");
                }}
              >
                ملصق وفهرس
              </Button>
            </div>
          </div>
        ))}
      </div>
      <Modal
        open={Boolean(box)}
        onClose={() => {
          setBox("");
          setSimulate(false);
        }}
        title={`فهرس الصندوق ${box}`}
      >
        <div className="summary-list">
          {state.documents
            .filter((d) => d.box === box)
            .map((d) => (
              <div key={d.id}>
                <Link to="/viewer" search={{ doc: d.id }}>
                  {d.title}
                </Link>
                <span>{d.id}</span>
              </div>
            ))}
        </div>
        <div className="inline-actions">
          <Button variant="outline" onClick={() => window.print()}>
            <Printer />
            طباعة الفهرس
          </Button>
          <Button
            variant="secondary"
            onClick={() => {
              setSimulate(true);
              downloadFile(
                box + "-demo-manifest.json",
                JSON.stringify(
                  {
                    simulation: true,
                    encrypted: false,
                    box,
                    documents: state.documents.filter((d) => d.box === box),
                    sha256: "DEMO-NOT-A-REAL-HASH",
                  },
                  null,
                  2,
                ),
                "application/json",
              );
            }}
          >
            <Download />
            محاكاة التصدير المشفّر
          </Button>
        </div>
        {simulate && (
          <div className="info-strip warning">
            اكتملت المحاكاة. تم تنزيل فهرس JSON محلي غير مشفّر، وليس حزمة ZIP أو بصمة تحقق أمنية.
          </div>
        )}
      </Modal>
    </>
  );
}
export function Viewer({ docId }: { docId?: string }) {
  const { state } = useDemo();
  const [zoom, setZoom] = useState(100);
  const [rotate, setRotate] = useState(0);
  const doc = state.documents.find((d) => d.id === docId);
  return (
    <>
      <PageHeading title="عارض الوثائق" subtitle={doc?.title ?? "معاينة وثيقة محلية توضيحية"}>
        <Button variant="outline" onClick={() => window.print()}>
          <Printer />
          طباعة
        </Button>
      </PageHeading>
      <div className="viewer-toolbar">
        <Button
          variant="ghost"
          size="icon"
          aria-label="تكبير"
          title="تكبير"
          onClick={() => setZoom((z) => Math.min(160, z + 10))}
        >
          <ZoomIn />
        </Button>
        <span>{zoom}%</span>
        <Button
          variant="ghost"
          size="icon"
          aria-label="تصغير"
          title="تصغير"
          onClick={() => setZoom((z) => Math.max(60, z - 10))}
        >
          <ZoomOut />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          aria-label="تدوير"
          title="تدوير"
          onClick={() => setRotate((r) => (r + 90) % 360)}
        >
          <RotateCw />
        </Button>
        <Button
          variant="ghost"
          onClick={() => {
            setZoom(100);
            setRotate(0);
          }}
        >
          ملاءمة الصفحة
        </Button>
        <span className="muted-note">صفحة 1 من 1</span>
      </div>
      <div className={`viewer-workspace document-zoom-${zoom} document-rotate-${rotate}`}>
        <DocumentPage {...(doc ? { subject: doc.title, number: doc.id } : {})} />
      </div>
      <p className="muted-note">
        بصمة SHA-256 توضيحية: DEMO-NOT-A-REAL-HASH · العلامة المائية: {CURRENT_USER.name} · {dualDate()}
      </p>
    </>
  );
}
export function Scanner({ recordId }: { recordId?: string }) {
  const { state, updateRecord } = useDemo();
  const [scanner, setScanner] = useState("ماسح مكتبي تجريبي");
  const [dpi, setDpi] = useState("300");
  const [color, setColor] = useState("ملون");
  const [saveMode, setSaveMode] = useState("دمج PDF واحد");
  const [pages, setPages] = useState<{ id: number; rotation: number; tag: string }[]>([]);
  const [counter, setCounter] = useState(1);
  return (
    <>
      <PageHeading
        title="الماسح الضوئي التجريبي"
        subtitle="محاكاة محلية — لا يوجد اتصال بماسح ضوئي حقيقي."
      />
      <div className="form-section">
        <div className="form-grid three">
          <SelectField
            label="الماسح"
            value={scanner}
            onChange={setScanner}
            options={["ماسح مكتبي تجريبي", "ماسح شبكي تجريبي"]}
          />
          <SelectField
            label="الدقة"
            value={dpi}
            onChange={setDpi}
            options={["150", "200", "300"]}
          />
          <SelectField
            label="اللون"
            value={color}
            onChange={setColor}
            options={["ملون", "رمادي", "أبيض وأسود"]}
          />
          <SelectField
            label="صيغة الحفظ التجريبية"
            value={saveMode}
            onChange={setSaveMode}
            options={["صور مفردة", "كل صورة PDF", "دمج PDF واحد"]}
          />
        </div>
        <Button
          className="mt-5"
          onClick={() => {
            setPages((p) => [...p, { id: counter, rotation: 0, tag: "مسح تجريبي" }]);
            setCounter((c) => c + 1);
            toast.success("تم توليد صفحة معاينة محلية");
          }}
        >
          <ScanLine />
          بدء المسح — محاكاة
        </Button>
      </div>
      {pages.length === 0 ? (
        <Empty text="لا توجد صفحات ممسوحة بعد">
          <Button
            variant="outline"
            onClick={() => {
              setPages([{ id: counter, rotation: 0, tag: "مسح تجريبي" }]);
              setCounter((c) => c + 1);
            }}
          >
            إنشاء صفحة تجريبية
          </Button>
        </Empty>
      ) : (
        <>
          <div className="scan-pages">
            {pages.map((p, i) => (
              <div className={`scan-page document-rotate-${p.rotation}`} key={p.id}>
                <DocumentPage subject={`صفحة ${p.id} — مراسلة إدارية`} number={`SCAN-${p.id}`} />
                <Field
                  label={`وسوم الصفحة ${p.id}`}
                  value={p.tag}
                  onChange={(v) =>
                    setPages((s) => s.map((x) => (x.id === p.id ? { ...x, tag: v } : x)))
                  }
                />
                <div className="scan-actions">
                  <Button
                    variant="ghost"
                    size="icon"
                    title="تدوير الصفحة"
                    aria-label="تدوير الصفحة"
                    onClick={() =>
                      setPages((s) =>
                        s.map((x) =>
                          x.id === p.id ? { ...x, rotation: (x.rotation + 90) % 360 } : x,
                        ),
                      )
                    }
                  >
                    <RotateCw />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    title="تقديم الصفحة"
                    aria-label="تقديم الصفحة"
                    disabled={i === 0}
                    onClick={() =>
                      setPages((s) => {
                        const a = [...s];
                        const prior = a[i - 1];
                        if (prior) {
                          a[i - 1] = p;
                          a[i] = prior;
                        }
                        return a;
                      })
                    }
                  >
                    <ArrowRight />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    title="حذف الصفحة"
                    aria-label="حذف الصفحة"
                    onClick={() => setPages((s) => s.filter((x) => x.id !== p.id))}
                  >
                    <Trash2 />
                  </Button>
                </div>
              </div>
            ))}
          </div>
          <div className="form-actions">
            <span className="autosave">
              {pages.length} صفحات · {dpi} DPI · {saveMode} — محاكاة
            </span>
            <div>
              <Button variant="outline" onClick={() => window.print()}>
                <Printer />
                معاينة الطباعة
              </Button>
              <Button
                onClick={() => {
                  const record = state.records.find((r) => r.id === recordId);
                  if (record) {
                    updateRecord(record.id, {
                      attachments: [
                        ...record.attachments,
                        ...pages.map((p) => ({
                          id: `SCAN-${Date.now()}-${p.id}`,
                          name: `صفحة مسح تجريبي ${p.id}.txt`,
                          type: "text/plain",
                          size: 40,
                          url:
                            "data:text/plain;charset=utf-8," +
                            encodeURIComponent("صفحة مسح تجريبي — لا يوجد ملف PDF فعلي"),
                          tags: p.tag,
                        })),
                      ],
                    });
                    toast.success("تم إرفاق صفحات المحاكاة بالمعاملة");
                  } else toast.success("تم حفظ معاينات المسح لهذه الجلسة — لا يوجد PDF فعلي");
                }}
              >
                <Check />
                حفظ صفحات المحاكاة
              </Button>
            </div>
          </div>
        </>
      )}
    </>
  );
}
