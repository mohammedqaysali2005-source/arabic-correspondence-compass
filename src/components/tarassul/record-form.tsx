import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  Save,
  GitBranch,
  Barcode,
  FileText,
  Check,
  Plus,
  Paperclip,
  ScanLine,
  Upload,
  Eye,
  Trash2,
  Download,
  LockKeyhole,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { CURRENT_USER } from "@/data/session";
import { useDemo } from "./store";
import {
  Badge,
  PageHeading,
  Tabs,
  Field,
  SelectField,
  TextField,
  Modal,
  Panel,
  Empty,
} from "./common";
import { EntityModal } from "./directory";
import {
  departments,
  priorities,
  statuses,
  kindNames,
  type Kind,
  type Correspondence,
  type Attachment,
} from "@/data/types";
import { canSettle, canCreate, dualDate } from "@/lib/demo-rules";
const tabNames = [
  "البيانات الأساسية",
  "المرفقات والمسح",
  "التوجيه والإحالة",
  "المتابعة والملاحظات",
  "الصادر المرتبط والتسديد",
  "أخرى وسجل الحركة",
];
export function RecordForm({ kind = "inbound", id }: { kind?: Kind; id?: string }) {
  const { state, ready, createRecord, updateRecord, changeStatus } = useDemo();
  const existing = state.records.find((r) => r.id === id);
  const actualKind = existing?.kind ?? kind;
  const navigate = useNavigate();
  const [tab, setTab] = useState(tabNames[0] ?? "");
  const [draft, setDraft] = useState<Partial<Correspondence>>({
    subject: "",
    entityId: "E-1",
    date: new Date().toISOString().slice(0, 10),
    department: departments[1] ?? "",
    type: "خطاب",
    source: "خارجي",
    secrecy: "عام",
    priority: "عادي",
    reference: "",
    notes: [],
    attachments: [],
  });
  const [entityModal, setEntityModal] = useState(false);
  const [note, setNote] = useState("");
  const [confirm, setConfirm] = useState(false);
  const [lockModal, setLockModal] = useState(false);
  const [reason, setReason] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [more, setMore] = useState(false);
  const [fileNumber, setFileNumber] = useState("");
  const [copyEntity, setCopyEntity] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const key = `tarassul-draft-${id ?? actualKind}`;
  useEffect(() => {
    if (!ready) return;
    if (existing) {
      setDraft(existing);
      setEmail(existing.email ?? "");
      setPhone(existing.phone ?? "");
      setFileNumber(existing.fileNumber ?? "");
    } else {
      try {
        const raw = localStorage.getItem(key);
        if (raw) setDraft(JSON.parse(raw) as Partial<Correspondence>);
      } catch {
        /* blank draft */
      }
    }
  }, [ready, key, id]);
  useEffect(() => {
    if (!ready) return;
    const t = setTimeout(() => {
      try {
        localStorage.setItem(key, JSON.stringify(draft));
        setSaved(true);
      } catch {
        setSaved(false);
      }
    }, 450);
    return () => clearTimeout(t);
  }, [draft, ready, key]);
  const patch = (data: Partial<Correspondence>) => {
    setDraft((d) => ({ ...d, ...data }));
    setSaved(false);
  };
  const valid =
    Boolean(draft.subject?.trim() && draft.entityId && draft.date) &&
    (!email || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email));
  const save = (refer = false) => {
    if (existing?.locked) {
      toast.error("المعاملة مغلقة؛ افتح الإتاحة قبل التعديل");
      return;
    }
    if (!valid) {
      toast.error("أدخل الموضوع والجهة والتاريخ بشكل صحيح");
      setTab(tabNames[0] ?? "");
      return;
    }
    if (saving) return;
    setSaving(true);
    const values = { ...draft, email, phone, fileNumber };
    const currentId = id ?? createRecord(actualKind, values);
    if (id) updateRecord(id, values);
    setSaving(false);
    setSaved(true);
    toast.success(`تم حفظ المعاملة ${currentId}`);
    try {
      localStorage.removeItem(key);
    } catch {
      /* no storage */
    }
    void navigate(
      refer
        ? { to: "/routing", search: { record: currentId } }
        : { to: "/record/$id", params: { id: currentId } },
    );
  };
  useEffect(() => {
    const keyHandler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        save();
      }
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        e.preventDefault();
        save(true);
      }
    };
    window.addEventListener("keydown", keyHandler);
    return () => window.removeEventListener("keydown", keyHandler);
  });
  const addFiles = async (files: FileList | null) => {
    if (!files) return;
    const added: Attachment[] = [];
    for (const file of Array.from(files)) {
      const data = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
      added.push({
        id: `ATT-${Date.now()}-${added.length}`,
        name: file.name,
        size: file.size,
        type: file.type,
        url: data,
        tags: "مرفق محلي",
      });
    }
    patch({ attachments: [...(draft.attachments ?? []), ...added] });
    toast.success("تم إرفاق الملفات محليًا دون رفعها");
  };
  const linked = state.records.filter((r) => r.linkedId === id || r.id === existing?.linkedId);
  if (id && !existing && ready)
    return (
      <>
        <PageHeading title="المعاملة غير موجودة" />
        <Empty>
          <Button asChild>
            <Link to="/inbound">العودة إلى السجل</Link>
          </Button>
        </Empty>
      </>
    );
  return (
    <>
      <PageHeading
        title={id ? `بطاقة ${kindNames[actualKind]}` : `قيد ${kindNames[actualKind]} جديد`}
        subtitle="السنة الهجرية النشطة 1448هـ · الإدارة العامة للشؤون الإدارية"
      >
        <span className="record-number" dir="ltr">
          {id ?? "يُعتمد عند الحفظ"}
        </span>
        <Badge status={existing?.status ?? "مسودة"} />
        {existing && <Badge status={existing.locked ? "مغلق" : "متاح"} />}
      </PageHeading>
      <Tabs items={tabNames} value={tab} onChange={setTab} />
      {tab === tabNames[0] && (
        <div className="form-section">
          <h2>بيانات المعاملة</h2>
          <div className="form-grid three">
            <SelectField
              label="التصنيف / السرية"
              value={draft.secrecy ?? "عام"}
              onChange={(v) => patch({ secrecy: v as Correspondence["secrecy"] })}
              options={["عام", "سري", "خاص"]}
            />
            <SelectField
              label="المصدر"
              value={draft.source ?? "خارجي"}
              onChange={(v) => patch({ source: v })}
              options={["خارجي", "داخلي"]}
            />
            <SelectField
              label="نوع المعاملة"
              value={draft.type ?? "خطاب"}
              onChange={(v) => patch({ type: v })}
              options={state.references["أنواع المعاملات"] ?? []}
            />
            <Field
              label="تاريخ القيد"
              type="date"
              value={draft.date ?? ""}
              onChange={(v) => patch({ date: v })}
              required
            />
            <div className="field">
              <SelectField
                label={actualKind === "outbound" ? "الجهة الصادر إليها" : "الجهة الواردة"}
                value={draft.entityId ?? ""}
                onChange={(v) => patch({ entityId: v })}
                options={[
                  { value: "", label: "اختر جهة" },
                  ...state.entities
                    .filter((e) => e.active)
                    .map((e) => ({ value: e.id, label: e.name })),
                ]}
                required
              />
              {canCreate(state.role) && (
                <Button
                  variant="link"
                  size="sm"
                  className="justify-start p-0 h-auto"
                  onClick={() => setEntityModal(true)}
                >
                  <Plus />
                  إضافة جهة جديدة
                </Button>
              )}
            </div>
            <Field
              label="رقم المرجع"
              value={draft.reference ?? ""}
              onChange={(v) => patch({ reference: v })}
              dir="ltr"
            />
            <div className="full-span">
              <TextField
                label="موضوع المعاملة"
                value={draft.subject ?? ""}
                onChange={(v) => patch({ subject: v })}
                required
              />
              {draft.subject !== undefined && draft.subject.length > 0 && !draft.subject.trim() && (
                <small className="error-text">الموضوع لا يمكن أن يكون فارغًا</small>
              )}
            </div>
            <SelectField
              label="جهة الاستقبال / التحرير"
              value={draft.department ?? ""}
              onChange={(v) => patch({ department: v })}
              options={departments}
            />
            <SelectField
              label="الأهمية"
              value={draft.priority ?? "عادي"}
              onChange={(v) => patch({ priority: v as Correspondence["priority"] })}
              options={[...priorities]}
            />
            <SelectField
              label="التقسيم"
              value={draft.assignee ?? CURRENT_USER.name}
              onChange={(v) => patch({ assignee: v })}
              options={[CURRENT_USER.name, "مازن الصبري", "ندى العنسي"]}
            />
          </div>
          <Button variant="ghost" className="mt-5" onClick={() => setMore(!more)}>
            <Plus />
            خيارات إضافية
          </Button>
          {more && (
            <div className="form-grid mt-4">
              <Field label="الهاتف" value={phone} onChange={setPhone} dir="ltr" />
              <Field
                label="البريد الإلكتروني"
                type="email"
                value={email}
                onChange={setEmail}
                dir="ltr"
                error={
                  email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
                    ? "صيغة البريد الإلكتروني غير صحيحة"
                    : ""
                }
              />
              <Field label="رقم ملف الحفظ" value={fileNumber} onChange={setFileNumber} />
              {actualKind === "outbound" && (
                <label className="check-label">
                  <input type="checkbox" checked={draft.excluded ?? false} onChange={e => patch({ excluded: e.target.checked })} />
                  استبعاد من صناديق المراسلات التجريبية
                </label>
              )}
            </div>
          )}
          {actualKind === "outbound" && <div className="mt-6">
            <h2>نسخة لجهة أخرى — رقم واحد وعدة مستلمين</h2>
            <div className="inline-actions">
              <SelectField label="جهة النسخة" value={copyEntity} onChange={setCopyEntity} options={[{ value: "", label: "اختر الجهة" }, ...state.entities.filter(e => e.active).map(e => ({ value: e.id, label: e.name }))]} />
              <Button variant="outline" disabled={!copyEntity || (draft.recipients ?? []).some(r => r.entityId === copyEntity)} onClick={() => { patch({ recipients: [...(draft.recipients ?? []), { entityId: copyEntity, delivered: false }] }); setCopyEntity(""); }}><Plus />إضافة مستلم</Button>
            </div>
            <div className="summary-list">{(draft.recipients ?? []).map(recipient => <div key={recipient.entityId}><span>{state.entities.find(e => e.id === recipient.entityId)?.name}</span><div className="inline-actions"><Badge status={recipient.delivered ? "تم التسليم" : "بانتظار الرد"} /><Button variant="ghost" size="sm" onClick={() => patch({ recipients: (draft.recipients ?? []).map(r => r.entityId === recipient.entityId ? { ...r, delivered: !r.delivered } : r) })}>تحديث التسليم</Button><Button variant="ghost" size="icon" title="إزالة المستلم" aria-label="إزالة المستلم" onClick={() => patch({ recipients: (draft.recipients ?? []).filter(r => r.entityId !== recipient.entityId) })}><Trash2 /></Button></div></div>)}</div>
          </div>}
        </div>
      )}
      {tab === tabNames[1] && (
        <>
          <div className="info-strip">
            <ShieldCheck />
            المرفقات تبقى على هذا الجهاز فقط؛ لا يجري رفع أي ملف.
          </div>
          <div className="form-section">
            <div
              className="attachment-drop"
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                void addFiles(e.dataTransfer.files);
              }}
            >
              <Upload className="mx-auto text-link" size={30} />
              <p>مرفقات المعاملة المحلية</p>
              <div className="inline-actions justify-center">
                <Button variant="outline" onClick={() => inputRef.current?.click()}>
                  <Paperclip />
                  إضافة مرفقات
                </Button>
                <Button asChild variant="secondary">
                  <Link to="/scanner" search={{ record: id ?? "" }}>
                    <ScanLine />
                    سحب مباشر بالماسح — محاكاة
                  </Link>
                </Button>
              </div>
              <input
                type="file"
                multiple
                ref={inputRef}
                className="hidden"
                onChange={(e) => void addFiles(e.target.files)}
              />
            </div>
            {(draft.attachments ?? []).length > 0 ? (
              <div className="table-scroll">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>الاسم</th>
                      <th>الحجم</th>
                      <th>الوسوم</th>
                      <th>الإجراءات</th>
                    </tr>
                  </thead>
                  <tbody>
                    {draft.attachments?.map((a) => (
                      <tr key={a.id}>
                        <td>{a.name}</td>
                        <td>{Math.ceil(a.size / 1024)} KB</td>
                        <td>{a.tags}</td>
                        <td>
                          <div className="row-actions">
                            <Button variant="ghost" size="icon" asChild title="معاينة المرفق">
                              <a
                                href={a.url}
                                target="_blank"
                                rel="noreferrer"
                                aria-label="معاينة المرفق"
                              >
                                <Eye />
                              </a>
                            </Button>
                            <Button variant="ghost" size="icon" asChild title="تنزيل محلي">
                              <a href={a.url} download={a.name} aria-label="تنزيل المرفق">
                                <Download />
                              </a>
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              title="حذف المرفق"
                              aria-label="حذف المرفق"
                              onClick={() => {
                                const previous = draft.attachments ?? [];
                                patch({ attachments: previous.filter((x) => x.id !== a.id) });
                                toast("تمت إزالة المرفق", {
                                  action: {
                                    label: "تراجع",
                                    onClick: () => patch({ attachments: previous }),
                                  },
                                });
                              }}
                            >
                              <Trash2 />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <Empty text="لا توجد مرفقات لهذه المعاملة" />
            )}
            <p className="muted-note">
              SHA-256: بصمة توضيحية في نموذج الأرشيف، وليست تحققًا أمنيًا.
            </p>
          </div>
        </>
      )}
      {tab === tabNames[2] && (
        <Panel title="التوجيه والإحالة">
          <div className="form-section">
            <p className="muted-note">
              اختر الجهة والإجراء ومدة الرد في نافذة التوجيه؛ يُحسب الموعد بأيام العمل التجريبية.
            </p>
            <Button
              className="mt-4"
              disabled={!id}
              onClick={() => void navigate({ to: "/routing", search: { record: id ?? "" } })}
            >
              <GitBranch />
              إضافة إحالة
            </Button>
            {!id && <p className="muted-note">احفظ القيد أولًا، أو استخدم «حفظ وإحالة».</p>}
            <div className="table-scroll mt-4">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>الجهة</th>
                    <th>الصفة</th>
                    <th>واجب الرد</th>
                    <th>الموعد</th>
                    <th>الإجراء</th>
                  </tr>
                </thead>
                <tbody>
                  {state.referrals
                    .filter((r) => r.recordId === id)
                    .map((r) => (
                      <tr key={r.id}>
                        <td>{r.department}</td>
                        <td>{r.primary ? "أساسي للأصل" : "نسخة للعلم"}</td>
                        <td>{r.needsReply ? "نعم" : "لا"}</td>
                        <td>{dualDate(r.due)}</td>
                        <td>{r.action}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        </Panel>
      )}
      {tab === tabNames[3] && (
        <div className="form-section">
          <h2>المتابعة والملاحظات</h2>
          <div className="form-grid">
            <SelectField
              label="الحالة"
              value={draft.status ?? "مسجلة"}
              onChange={(v) => patch({ status: v as Correspondence["status"] })}
              options={statuses.filter((s) => s !== "مسددة")}
            />
            <SelectField
              label="الأهمية"
              value={draft.priority ?? "عادي"}
              onChange={(v) => patch({ priority: v as Correspondence["priority"] })}
              options={[...priorities]}
            />
          </div>
          <div className="inline-actions mt-5">
            <Badge status={draft.locked ? "مغلق" : "متاح"} />
            <Button
              variant="outline"
              disabled={!canSettle(state.role)}
              title={
                !canSettle(state.role) ? "يتاح لرئيس الهيئة ومدير الإدارة فقط" : "تغيير الإتاحة"
              }
              onClick={() => setLockModal(true)}
            >
              <LockKeyhole />
              {draft.locked ? "فتح الإتاحة" : "قفل الإتاحة"}
            </Button>
          </div>
          <div className="mt-6">
            <TextField label="ملاحظة متابعة جديدة" value={note} onChange={setNote} />
            <Button
              className="mt-3"
              variant="secondary"
              disabled={!note.trim()}
              onClick={() => {
                const notes = [
                  ...(draft.notes ?? []),
                  { text: note, date: new Date().toISOString() },
                ];
                patch({ notes });
                if (id) updateRecord(id, { notes });
                setNote("");
                toast.success("تمت إضافة الملاحظة");
              }}
            >
              <Plus />
              إضافة ملاحظة
            </Button>
          </div>
          <div className="timeline mt-5">
            {draft.notes?.map((n, i) => (
              <div key={i}>
                <p>{n.text}</p>
                <small>{dualDate(n.date)}</small>
              </div>
            ))}
          </div>
        </div>
      )}
      {tab === tabNames[4] && (
        <div className="form-section">
          <h2>المراسلات المرتبطة والتسديد</h2>
          {linked.map((r) => (
            <Button asChild key={r.id} variant="link">
              <Link to="/record/$id" params={{ id: r.id }}>
                <span dir="ltr">{r.id}</span>
                {r.subject}
              </Link>
            </Button>
          ))}
          {linked.length === 0 && <Empty text="لا يوجد صادر مرتبط حتى الآن" />}
          <div className="inline-actions">
            <Button
              variant="outline"
              disabled={!id || !canCreate(state.role)}
              onClick={() => {
                const linkedId = createRecord("outbound", {
                  subject: `رد على: ${draft.subject}`,
                  entityId: draft.entityId ?? "E-1",
                  linkedId: id ?? "",
                });
                if (id) updateRecord(id, { linkedId });
                void navigate({ to: "/record/$id", params: { id: linkedId } });
              }}
            >
              <Plus />
              إنشاء صادر جوابي مرتبط
            </Button>
            <Button
              disabled={!id || !canSettle(state.role) || existing?.status === "مسددة"}
              title={!canSettle(state.role) ? "يتاح لرئيس الهيئة ومدير إدارة فقط" : ""}
              onClick={() => setConfirm(true)}
            >
              <Check />
              تسديد المعاملة وإغلاقها
            </Button>
          </div>
        </div>
      )}
      {tab === tabNames[5] && (
        <>
          <Panel title="سجل حركة المعاملة">
            <div className="timeline mt-5">
              {existing?.history.map((h, i) => (
                <div key={i}>
                  <p>{h.text}</p>
                  <small>{dualDate(h.date)} · الإدارة العامة للشؤون الإدارية</small>
                </div>
              )) ?? <Empty text="يبدأ سجل الحركة بعد حفظ القيد" />}
            </div>
          </Panel>
          <div className="info-strip">
            عداد الطباعة: 0 · الصندوق الأرشيفي: لم يُحدد · رموز المعاملة في شاشة الباركود والأغلفة
          </div>
        </>
      )}
      <div className="form-actions">
        <span className="autosave">
          <Check />
          {saved ? "تم حفظ المسودة محليًا" : "حفظ المسودة تلقائيًا…"}
        </span>
        <div>
          {id && (
            <>
              <Button asChild variant="outline">
                <Link to="/labels" search={{ record: id }}>
                  <Barcode />
                  باركود / غلاف
                </Link>
              </Button>
              <Button asChild variant="outline">
                <Link to="/reply" search={{ record: id }}>
                  رد على المعاملة
                </Link>
              </Button>
            </>
          )}
          <Button variant="outline" disabled={saving || existing?.locked} onClick={() => save()}>
            <Save />
            حفظ
          </Button>
          <Button disabled={saving || existing?.locked} onClick={() => save(true)}>
            <GitBranch />
            حفظ وإحالة
          </Button>
        </div>
      </div>
      {existing?.locked && (
        <p className="muted-note">
          المعاملة مغلقة: {existing.lockReason}. يمكن لمدير الإدارة فتح الإتاحة من تبويب المتابعة.
        </p>
      )}
      {entityModal && (
        <EntityModal
          open
          onClose={() => setEntityModal(false)}
          onCreated={(entityId) => patch({ entityId })}
        />
      )}
      <Modal
        open={confirm}
        onClose={() => setConfirm(false)}
        title="تأكيد التسديد والإغلاق"
        description="سيتم تحديث الحالة إلى مسددة وإغلاق إتاحة المعاملة في هذا النموذج."
      >
        <p>{draft.subject}</p>
        <Button
          onClick={() => {
            if (id) {
              changeStatus(id, "مسددة", "تم تسديد المعاملة وإغلاقها");
              setDraft((d) => ({ ...d, status: "مسددة", locked: true }));
            }
            setConfirm(false);
          }}
        >
          تأكيد التسديد
        </Button>
      </Modal>
      <Modal
        open={lockModal}
        onClose={() => setLockModal(false)}
        title={draft.locked ? "فتح إتاحة المعاملة" : "قفل إتاحة المعاملة"}
      >
        <TextField label="سبب تغيير الإتاحة" value={reason} onChange={setReason} required />
        <Button
          disabled={!reason.trim()}
          onClick={() => {
            const locked = !draft.locked;
            const history = [
              ...(existing?.history ?? []),
              {
                text: `${locked ? "قفل" : "فتح"} الإتاحة: ${reason}`,
                date: new Date().toISOString(),
              },
            ];
            patch({ locked, lockReason: reason, history });
            if (id) updateRecord(id, { locked, lockReason: reason, history });
            setLockModal(false);
            setReason("");
            toast.success("تم تحديث الإتاحة التجريبية");
          }}
        >
          تأكيد
        </Button>
      </Modal>
    </>
  );
}
