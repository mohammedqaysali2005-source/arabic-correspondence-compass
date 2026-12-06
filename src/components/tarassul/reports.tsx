import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  FileText,
  Printer,
  Download,
  ChevronRight,
  BarChart3,
  Barcode,
  Check,
  Plus,
  Trash2,
  Send,
  Folder,
  RotateCcw,
} from "lucide-react";
import { BarChart, Bar, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { Button } from "@/components/ui/button";
import { useDemo } from "./store";
import { PageHeading, Field, SelectField, Panel, TextField, Modal, Badge, Empty } from "./common";
import { DocumentPage } from "./documents";
import { MonthlyChart } from "./dashboard";
import { departments, statuses, priorities } from "@/data/types";
import { reports, reportGroups, performanceData } from "@/data/reports";
import { dualDate, visibleRecords, overdueDays } from "@/lib/demo-rules";
import { exportCsv } from "@/services/demo";
import { toast } from "sonner";
export function Reports() {
  const { state } = useDemo();
  const [report, setReport] = useState("");
  const [status, setStatus] = useState("");
  const [entity, setEntity] = useState("");
  const [department, setDepartment] = useState("");
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [secrecy, setSecrecy] = useState("");
  const [priority, setPriority] = useState("");
  const [year, setYear] = useState("1448");
  const current = reports.find((r) => r.id === report);
  const records = visibleRecords(state.records, state.role)
    .filter(
      (r) =>
        (!status || r.status === status) &&
        (!entity || r.entityId === entity) &&
        (!department || r.department === department) &&
        (!start || r.date >= start) &&
        (!end || r.date <= end) &&
        (!priority || r.priority === priority) &&
        (!secrecy || r.secrecy === secrecy),
    )
    .filter((r) => {
      if (report === "RPT-02") return r.kind === "inbound";
      if (report === "RPT-03") return r.kind === "outbound";
      if (report === "RPT-04") return r.kind === "internal";
      if (report === "RPT-09") return r.kind === "outbound" && !r.delivered;
      if (report === "RPT-11") return overdueDays(r) > 0;
      if (report === "RPT-12") return ["محالة", "بانتظار الرد"].includes(r.status);
      if (report === "RPT-13") return ["قيد المعالجة", "بانتظار الرد"].includes(r.status);
      if (report === "RPT-14") return r.status === "مسددة";
      if (report === "RPT-20") return ["تعميم", "قرار"].includes(r.type);
      if (report === "RPT-21") return ["محضر اجتماع", "خطة"].includes(r.type);
      return true;
    });
  return (
    <>
      <PageHeading
        title={current?.title ?? "بوابة التقارير"}
        subtitle={
          current
            ? `${current.id} · ${current.group} · معاينة بيانات تجريبية`
            : "27 تقريرًا رسميًا موزعة على ست مجموعات."
        }
      >
        {current && (
          <>
            <Button variant="outline" onClick={() => setReport("")}>
              <ChevronRight />
              جميع التقارير
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                window.print();
                toast("استخدم حفظ بصيغة PDF من نافذة الطباعة المحلية");
              }}
            >
              <Printer />
              PDF / طباعة
            </Button>
            <Button
              onClick={() => {
                void exportCsv(
                  current.title,
                  records.map((r) => ({
                    الرقم: r.id,
                    التاريخ: dualDate(r.date),
                    الجهة: state.entities.find((e) => e.id === r.entityId)?.name ?? "",
                    الموضوع: r.subject,
                    الحالة: r.status,
                  })),
                );
                toast.success("تم تنزيل CSV متوافق مع Excel — وليس ملف XLSX");
              }}
            >
              <Download />
              تصدير إلى Excel — CSV
            </Button>
          </>
        )}
      </PageHeading>
      {!current ? (
        <div className="report-groups">
          {reportGroups.map((g) => (
            <section className="report-group" key={g.name}>
              <h3>
                <Folder size={18} />
                {g.name}
                <span className="mr-auto text-xs text-muted-foreground">{g.items.length}</span>
              </h3>
              {reports
                .filter((r) => r.group === g.name)
                .map((r) => (
                  <Button variant="ghost" key={r.id} onClick={() => setReport(r.id)}>
                    <span dir="ltr">{r.id}</span>
                    {r.title}
                  </Button>
                ))}
            </section>
          ))}
        </div>
      ) : (
        <>
          <div className="form-section no-print">
            <div className="form-grid three">
              <Field label="من تاريخ" type="date" value={start} onChange={setStart} />
              <Field label="إلى تاريخ" type="date" value={end} onChange={setEnd} />
              <SelectField
                label="السنة الهجرية"
                value={year}
                onChange={setYear}
                options={["1448"]}
              />
              <SelectField
                label="الإدارة"
                value={department}
                onChange={setDepartment}
                options={[{ value: "", label: "جميع الإدارات" }, ...departments]}
              />
              <SelectField
                label="الجهة الخارجية"
                value={entity}
                onChange={setEntity}
                options={[
                  { value: "", label: "جميع الجهات" },
                  ...state.entities.map((e) => ({ value: e.id, label: e.name })),
                ]}
              />
              <SelectField
                label="الحالة"
                value={status}
                onChange={setStatus}
                options={[{ value: "", label: "جميع الحالات" }, ...statuses]}
              />
              <SelectField
                label="السرية"
                value={secrecy}
                onChange={setSecrecy}
                options={[{ value: "", label: "الكل" }, "عام", "سري", "خاص"]}
              />
              <SelectField
                label="الأهمية"
                value={priority}
                onChange={setPriority}
                options={[{ value: "", label: "الكل" }, ...priorities]}
              />
              <Button
                variant="outline"
                onClick={() => {
                  setStatus("");
                  setEntity("");
                  setDepartment("");
                  setStart("");
                  setEnd("");
                  setSecrecy("");
                  setPriority("");
                }}
              >
                <RotateCcw />
                إعادة الضبط
              </Button>
            </div>
          </div>
          <div className="reports-preview">
            <div className="document-page">
              <div className="document-header">
                <div>
                  الجمهورية اليمنية
                  <br />
                  الهيئة العامة للأراضي والمساحة والتخطيط العمراني
                </div>
                <strong>تراسل</strong>
              </div>
              <h2 className="text-center text-lg mt-7">{current.title}</h2>
              <div className="document-meta">
                <span>
                  السنة {year}هـ · {records.length} معاملة
                </span>
                <span>{dualDate()}</span>
              </div>
              {report === "RPT-05" || report === "RPT-27" ? (
                <div className="summary-list">
                  {state.documents
                    .filter(
                      (d) =>
                        report === "RPT-05" ||
                        new Date(d.expiry).getTime() < Date.now() + 30 * 86400000,
                    )
                    .map((d) => (
                      <div key={d.id}>
                        <span>{d.id}</span>
                        {d.title}
                        <span>{dualDate(d.expiry)}</span>
                      </div>
                    ))}
                </div>
              ) : (
                <div className="table-scroll">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>م</th>
                        <th>رقم القيد</th>
                        <th>التاريخ</th>
                        <th>الموضوع</th>
                        <th>الحالة</th>
                        {current.group === "كشوف التسليم" && <th>التوقيع</th>}
                      </tr>
                    </thead>
                    <tbody>
                      {records.map((r, i) => (
                        <tr key={r.id}>
                          <td>{i + 1}</td>
                          <td>
                            <bdi>{r.id}</bdi>
                          </td>
                          <td className="date-cell">{dualDate(r.date)}</td>
                          <td>{r.subject}</td>
                          <td>{r.status}</td>
                          {current.group === "كشوف التسليم" && <td>................</td>}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              <p className="muted-note mt-5">
                نموذج تجريبي — بيانات وهمية · إعداد: فؤاد الهمداني · غير معتمد رسميًا
              </p>
            </div>
          </div>
        </>
      )}
    </>
  );
}
export function Editor() {
  const { state } = useDemo();
  const [template, setTemplate] = useState("خطاب خارجي");
  const [id, setId] = useState("");
  const record = state.records.find((r) => r.id === id);
  const [subject, setSubject] = useState("التنسيق بشأن خطة العمل الإداري");
  const [body, setBody] = useState(
    "بالإشارة إلى الموضوع أعلاه، نرجو منكم الاطلاع واتخاذ الإجراءات الإدارية اللازمة.\n\nيرجى موافاتنا بالإفادة والتنسيق مع الإدارة المختصة خلال المدة المحددة.\n\nوتفضلوا بقبول فائق الاحترام والتقدير،،،",
  );
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    try {
      const d = localStorage.getItem("tarassul-letter-draft");
      if (d) {
        const x = JSON.parse(d) as { subject: string; body: string };
        setSubject(x.subject);
        setBody(x.body);
      }
    } catch {
      /* start with sample letter */
    }
  }, []);
  useEffect(() => {
    const t = setTimeout(() => {
      try {
        localStorage.setItem("tarassul-letter-draft", JSON.stringify({ subject, body }));
        setSaved(true);
      } catch {
        setSaved(false);
      }
    }, 500);
    return () => clearTimeout(t);
  }, [subject, body]);
  return (
    <>
      <PageHeading
        title="محرر الخطابات"
        subtitle="قوالب عربية ومعاينة A4 محلية — دون اعتماد رسمي أو توقيع رقمي."
      >
        <Button
          variant="outline"
          onClick={() => {
            setSaved(true);
            toast.success("تم حفظ مسودة الخطاب محليًا");
          }}
        >
          <Check />
          حفظ المسودة
        </Button>
        <Button onClick={() => window.print()}>
          <Printer />
          معاينة / حفظ PDF محلي
        </Button>
      </PageHeading>
      <div className="chart-grid">
        <div className="form-section no-print">
          <h2>بيانات الخطاب</h2>
          <SelectField
            label="القالب"
            value={template}
            onChange={(v) => {
              setTemplate(v);
              setBody(
                v === "تعميم"
                  ? "يُعمم على جميع الإدارات الالتزام بإجراءات العمل الواردة أدناه، واتخاذ ما يلزم للتنفيذ والمتابعة."
                  : v === "قرار"
                    ? "تقرر تشكيل لجنة لمتابعة الأعمال الإدارية وإعداد تقرير دوري بالنتائج والتوصيات."
                    : v === "مذكرة رفع"
                      ? "نرفع إلى سيادتكم هذه المذكرة للاطلاع والتوجيه بما ترونه مناسبًا بشأن الموضوع المشار إليه."
                      : "بالإشارة إلى الموضوع أعلاه، نرجو منكم الاطلاع واتخاذ الإجراءات اللازمة.",
              );
            }}
            options={["خطاب خارجي", "تعميم", "مذكرة رفع", "قرار"]}
          />
          <div className="mt-4">
            <SelectField
              label="تعبئة من معاملة"
              value={id}
              onChange={(v) => {
                setId(v);
                const r = state.records.find((x) => x.id === v);
                if (r) setSubject(r.subject);
              }}
              options={[
                { value: "", label: "خطاب مستقل" },
                ...visibleRecords(state.records, state.role).map((r) => ({
                  value: r.id,
                  label: `${r.id} — ${r.subject}`,
                })),
              ]}
            />
          </div>
          <div className="mt-4">
            <Field
              label="الموضوع"
              value={subject}
              onChange={(v) => {
                setSubject(v);
                setSaved(false);
              }}
            />
          </div>
          <div className="mt-4">
            <TextField
              label="نص الخطاب"
              value={body}
              onChange={(v) => {
                setBody(v);
                setSaved(false);
              }}
            />
          </div>
          <p className="muted-note">{saved ? "تم حفظ المسودة محليًا" : "حفظ تلقائي…"}</p>
        </div>
        <div className="viewer-workspace">
          <DocumentPage
            subject={`${template}: ${subject}`}
            body={body}
            {...(record ? { number: record.id, date: record.date } : {})}
          />
        </div>
      </div>
    </>
  );
}
export function CodePreview({ number, size = "70×35" }: { number: string; size?: string }) {
  const barcode = useRef<SVGSVGElement>(null);
  const [qr, setQr] = useState("");
  useEffect(() => {
    let active = true;
    void import("qrcode")
      .then((m) =>
        m.default.toDataURL(number, { width: 150, margin: 1, errorCorrectionLevel: "M" }),
      )
      .then((url) => {
        if (active) setQr(url);
      });
    void import("jsbarcode").then((m) => {
      if (barcode.current)
        m.default(barcode.current, number, {
          format: "CODE128",
          height: 40,
          width: 1.6,
          displayValue: false,
          margin: 4,
          lineColor: getComputedStyle(document.documentElement).getPropertyValue("--primary").trim(),
          background: getComputedStyle(document.documentElement).getPropertyValue("--card").trim(),
        });
    });
    return () => {
      active = false;
    };
  }, [number]);
  return (
    <div className="barcode-preview">
      <div className="label-content">
        <h3>تراسل</h3>
        <p>ملصق {size} ملم · معاينة</p>
        <svg ref={barcode} role="img" aria-label={`باركود قابل للمسح ${number}`} />
        <div dir="ltr">{number}</div>
        <small>{dualDate()}</small>
      </div>
      {qr && <img src={qr} alt={`رمز QR للمعاملة ${number}`} />}
    </div>
  );
}
export function Labels({ recordId }: { recordId?: string }) {
  const { state } = useDemo();
  const [id, setId] = useState(
    recordId ?? state.records.find((r) => r.kind === "inbound")?.id ?? "",
  );
  const [size, setSize] = useState("70×35");
  const [type, setType] = useState("ملصق باركود وQR");
  const record = state.records.find((r) => r.id === id);
  return (
    <>
      <PageHeading
        title="الباركود وأغلفة المعاملات"
        subtitle="رموز Code-128 وQR مولدة محليًا تحمل رقم القيد."
      >
        <Button onClick={() => window.print()}>
          <Printer />
          معاينة قبل الطباعة
        </Button>
      </PageHeading>
      <div className="form-section no-print">
        <div className="form-grid three">
          <SelectField
            label="المعاملة"
            value={id}
            onChange={setId}
            options={visibleRecords(state.records, state.role).map((r) => ({
              value: r.id,
              label: r.id + " — " + r.subject,
            }))}
          />
          <SelectField
            label="مقاس الملصق"
            value={size}
            onChange={setSize}
            options={["50×25", "70×35"]}
          />
          <SelectField
            label="نوع المطبوعة"
            value={type}
            onChange={setType}
            options={["ملصق باركود وQR", "غلاف A4"]}
          />
        </div>
      </div>
      {type === "ملصق باركود وQR" ? (
        <CodePreview number={id} size={size} />
      ) : (
        <DocumentPage
          subject={`غلاف المعاملة: ${record?.subject ?? ""}`}
          number={id}
          body={`الجهة: ${state.entities.find((e) => e.id === record?.entityId)?.name ?? ""}\nالحالة: ${record?.status ?? ""}\nالأهمية: ${record?.priority ?? ""}\nالإدارة: ${record?.department ?? ""}\n\nالمرفقات: ${record?.attachments.length ?? 0}`}
          {...(record ? { date: record.date } : {})}
        />
      )}
    </>
  );
}
export function Delivery() {
  const { state, setState } = useDemo();
  const [value, setValue] = useState("");
  const [batch, setBatch] = useState<string[]>([]);
  const [recipient, setRecipient] = useState("فؤاد الهمداني");
  const [error, setError] = useState("");
  const [confirm, setConfirm] = useState(false);
  const [done, setDone] = useState(false);
  const add = () => {
    const id = value.trim().toUpperCase();
    if (!state.records.some((r) => r.id === id)) {
      setError("رقم القيد غير موجود في النموذج");
      return;
    }
    if (batch.includes(id)) {
      setError("المعاملة مضافة إلى الدفعة مسبقًا");
      return;
    }
    setBatch((s) => [...s, id]);
    setValue("");
    setError("");
    setDone(false);
  };
  return (
    <>
      <PageHeading
        title="التسليم الجماعي"
        subtitle="إدخال يدوي أو لصق رقم المعاملة — لا يتصل النموذج بماسح QR مادي."
      />
      <div className="form-section">
        <form
          className="form-grid"
          onSubmit={(e) => {
            e.preventDefault();
            add();
          }}
        >
          <Field
            label="رقم المعاملة"
            value={value}
            onChange={setValue}
            placeholder="IN-1448-00412"
            dir="ltr"
            error={error}
          />
          <SelectField
            label="المستلم التجريبي"
            value={recipient}
            onChange={setRecipient}
            options={["فؤاد الهمداني", "مازن الصبري", "ندى العنسي", "أحمد العديني"]}
          />
          <Button className="w-fit" disabled={!value.trim()}>
            <Plus />
            إضافة إلى الدفعة
          </Button>
        </form>
      </div>
      <Panel title={`كشف التسليم (${batch.length})`}>
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>رقم القيد</th>
                <th>الموضوع</th>
                <th>المستلم</th>
                <th>حالة التسليم</th>
                <th>الإجراء</th>
              </tr>
            </thead>
            <tbody>
              {batch.map((id) => {
                const r = state.records.find((x) => x.id === id);
                return (
                  <tr key={id}>
                    <td dir="ltr">{id}</td>
                    <td>{r?.subject}</td>
                    <td>{recipient}</td>
                    <td>
                      <Badge status={r?.delivered ? "تم التسليم" : "بانتظار الرد"} />
                    </td>
                    <td>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`إزالة ${id}`}
                        title="إزالة من الدفعة"
                        onClick={() => setBatch((s) => s.filter((x) => x !== id))}
                      >
                        <Trash2 />
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {batch.length === 0 && <Empty text="أضف المعاملات إلى دفعة التسليم" />}
      </Panel>
      <div className="inline-actions">
        <Button disabled={!batch.length || done} onClick={() => setConfirm(true)}>
          <Check />
          تأكيد الاستلام الجماعي وتوليد الكشف
        </Button>
        {done && (
          <Button variant="outline" onClick={() => window.print()}>
            <Printer />
            طباعة كشف التسليم
          </Button>
        )}
      </div>
      {done && (
        <div className="info-strip mt-4">
          تم تحديث حالة التسليم في جميع السجلات. المستلم التجريبي: {recipient}
        </div>
      )}
      <Modal open={confirm} onClose={() => setConfirm(false)} title="تأكيد الاستلام الجماعي">
        <p>
          تسليم {batch.length} معاملات إلى {recipient} في النموذج المحلي.
        </p>
        <Button
          onClick={() => {
            setState((s) => ({
              ...s,
              records: s.records.map((r) =>
                batch.includes(r.id)
                  ? {
                      ...r,
                      delivered: true,
                      read: true,
                      history: [
                        ...r.history,
                        { text: `تسليم جماعي إلى ${recipient}`, date: new Date().toISOString() },
                      ],
                    }
                  : r,
              ),
            }));
            setConfirm(false);
            setDone(true);
            toast.success("تم تأكيد الاستلام الجماعي وتوليد الكشف");
          }}
        >
          تأكيد التسليم
        </Button>
      </Modal>
    </>
  );
}
export function Performance() {
  return (
    <>
      <PageHeading
        title="مؤشرات الأداء"
        subtitle="زمن الإنجاز والالتزام بالمواعيد بين الإدارات — إحصاءات تجريبية."
      />
      <div className="chart-grid">
        <Panel title="متوسط زمن الإنجاز بين الإدارات">
          <div className="activity-chart">
            <ResponsiveContainer width="100%" height={270}>
              <BarChart data={performanceData} layout="vertical">
                <CartesianGrid stroke="var(--border)" horizontal={false} />
                <XAxis type="number" tick={{ fill: "var(--muted-foreground)", fontSize: 10 }} />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={115}
                  tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
                />
                <Tooltip />
                <Bar name="أيام العمل" dataKey="days" fill="var(--primary)" radius={[0, 3, 3, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
        <Panel title="اتجاه الوارد والصادر الشهري">
          <MonthlyChart line />
        </Panel>
      </div>
      <Panel title="الالتزام بالمهلة واختناقات سير العمل">
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>الإدارة</th>
                <th>متوسط الإنجاز</th>
                <th>الالتزام بالمهلة</th>
                <th>الحالة</th>
                <th>الإجراء</th>
              </tr>
            </thead>
            <tbody>
              {performanceData.map((d) => (
                <tr key={d.name}>
                  <td>{d.name}</td>
                  <td>{d.days} أيام عمل</td>
                  <td>
                    <div className="inline-actions">
                      <progress max={100} value={d.sla} />
                      {d.sla}%
                    </div>
                  </td>
                  <td>
                    <Badge status={d.sla >= 85 ? "متاح" : "متأخرة"} />
                  </td>
                  <td>
                    <Button asChild variant="link" size="sm">
                      <Link to="/overdue">عرض المتأخرات</Link>
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </>
  );
}
