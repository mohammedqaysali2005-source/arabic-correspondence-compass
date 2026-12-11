import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  Bell,
  CheckCheck,
  Eye,
  EyeOff,
  ShieldCheck,
  Monitor,
  Check,
  LogIn,
  LoaderCircle,
  ScanEye,
  Undo2,
  CircleAlert,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useDemo } from "./store";
import { PageHeading, Tabs, Field, Panel, Empty } from "./common";
import { Emblem } from "./logo";
import { ACTUAL_ROLE, CURRENT_USER, ORG, scopeLabel } from "@/data/session";
import { dualDate } from "@/lib/demo-rules";
import { toast } from "sonner";
export function Notifications() {
  const { state, setState } = useDemo();
  const [tab, setTab] = useState("الكل");
  const filtered = state.notifications.filter(
    (n) => tab === "الكل" || (tab === "غير مقروء" ? !n.read : n.type === tab),
  );
  return (
    <>
      <PageHeading
        title="مركز الإشعارات"
        subtitle="الإحالات والردود وتذكيرات المواعيد المرتبطة ببيانات النموذج."
      >
        <Button
          variant="outline"
          onClick={() => {
            setState((s) => ({
              ...s,
              notifications: s.notifications.map((n) => ({ ...n, read: true })),
            }));
            toast.success("تم تحديد جميع الإشعارات كمقروءة");
          }}
        >
          <CheckCheck />
          تحديد الكل كمقروء
        </Button>
      </PageHeading>
      <Tabs
        items={["الكل", "غير مقروء", "إحالات جديدة", "ردود", "تحذيرات SLA"]}
        value={tab}
        onChange={setTab}
      />
      <div className="data-panel notification-list">
        {filtered.map((n) => (
          <div key={n.id} className={`notification-row ${!n.read ? "unread" : ""}`}>
            <div className="kpi-icon">
              <Bell size={18} />
            </div>
            <div>
              <p>{n.title}</p>
              <small>
                {dualDate(n.date)} · {n.type}
              </small>
            </div>
            {!n.read && (
              <Button
                variant="ghost"
                size="icon"
                title="تحديد كمقروء"
                aria-label="تحديد كمقروء"
                onClick={() =>
                  setState((s) => ({
                    ...s,
                    notifications: s.notifications.map((x) =>
                      x.id === n.id ? { ...x, read: true } : x,
                    ),
                  }))
                }
              >
                <Check />
              </Button>
            )}
            <Button asChild variant="outline" size="sm">
              <Link
                to="/record/$id"
                params={{ id: n.recordId }}
                onClick={() =>
                  setState((s) => ({
                    ...s,
                    notifications: s.notifications.map((x) =>
                      x.id === n.id ? { ...x, read: true } : x,
                    ),
                  }))
                }
              >
                فتح المعاملة
              </Link>
            </Button>
          </div>
        ))}
        {filtered.length === 0 && <Empty text="لا توجد إشعارات في هذا التصنيف" />}
      </div>
    </>
  );
}
export function Profile() {
  const { state, previewing, resetPreview, setPermissionsOpen } = useDemo();
  const [tab, setTab] = useState("البيانات الوظيفية");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [sessions, setSessions] = useState(["هذه الجلسة — المتصفح الحالي", "جلسة جهاز المكتب"]);
  const strength = [
    password.length >= 10,
    /[a-zA-Z]/.test(password),
    /\d/.test(password),
    /[^a-zA-Z0-9]/.test(password),
  ].filter(Boolean).length;
  return (
    <>
      <PageHeading
        title="ملفي وأمان الحساب"
        subtitle="بيانات الحساب في هذا النموذج للعرض فقط؛ لا تستخدم معلومات أو كلمات مرور حقيقية."
      />
      <Tabs
        items={["البيانات الوظيفية", "تغيير كلمة المرور", "الجلسات النشطة"]}
        value={tab}
        onChange={setTab}
      />
      {tab === "البيانات الوظيفية" && (
        <div className="account-grid">
          <Panel title="الملف الوظيفي">
            <div className="profile-card">
              <div className="profile-id">
                <span className="avatar avatar-lg">{CURRENT_USER.initials}</span>
                <div>
                  <h3>{CURRENT_USER.name}</h3>
                  <p>
                    {ACTUAL_ROLE} · {ORG.name}
                  </p>
                </div>
              </div>
              <div className="summary-list">
                <div>
                  <span>الصلاحية الفعلية</span>
                  كاملة ({ACTUAL_ROLE})
                </div>
                <div>
                  <span>الوحدة الإدارية</span>
                  {CURRENT_USER.unit}
                </div>
                <div>
                  <span>نطاق الرؤية الأساسي</span>
                  {scopeLabel(ACTUAL_ROLE)}
                </div>
                <div>
                  <span>السنة المتاحة</span>1448هـ
                </div>
                <div>
                  <span>البريد</span>
                  <bdi dir="ltr">{CURRENT_USER.email}</bdi>
                </div>
              </div>
            </div>
          </Panel>
          <Panel title="الصلاحيات والمعاينة" icon={<ShieldCheck />}>
            <div className="profile-card">
              <div className={`preview-state ${previewing ? "is-previewing" : ""}`}>
                <ScanEye size={18} />
                <div>
                  <strong>
                    {previewing ? `وضع المعاينة الحالي: ${state.role}` : "لا توجد معاينة مفعّلة"}
                  </strong>
                  <p>
                    {previewing
                      ? "معاينة الصلاحيات — ليست صلاحية فعلية. حسابك وصلاحيتك الكاملة لم يتغيرا."
                      : "تُعرض الواجهة الآن بصلاحياتك الكاملة."}
                  </p>
                </div>
              </div>
              <p className="muted-note">
                «معاينة الصلاحيات» تتيح لك رؤية القائمة والأزرار ونطاق البيانات كما تظهر لكل دور،
                دون تغيير هوية الحساب.
              </p>
              <div className="inline-actions mt-4">
                <Button variant="outline" onClick={() => setPermissionsOpen(true)}>
                  <ScanEye />
                  معاينة الصلاحيات
                </Button>
                {previewing && (
                  <Button onClick={resetPreview}>
                    <Undo2 />
                    العودة إلى صلاحياتي الكاملة
                  </Button>
                )}
              </div>
              <div className="info-strip mt-5">
                <ShieldCheck />
                جلسة عرض محلية؛ لا توجد مصادقة أو حماية إنتاجية في هذا النموذج.
              </div>
            </div>
          </Panel>
        </div>
      )}
      {tab === "تغيير كلمة المرور" && (
        <div className="form-section max-w-xl">
          <h2>تغيير كلمة المرور</h2>
          <Field label="كلمة المرور الجديدة" type="password" value={password} onChange={setPassword} />
          <div className="strength-indicator" aria-hidden="true">
            {[1, 2, 3, 4].map((n) => (
              <i key={n} className={strength >= n ? "filled" : ""} />
            ))}
          </div>
          <p className="muted-note mb-4">
            قوة الكلمة: {["ضعيفة جدًا", "ضعيفة", "متوسطة", "جيدة", "قوية"][strength]} · 10 خانات على
            الأقل مع حروف وأرقام ورموز. لا تُرسل أو تُحفظ هذه القيمة في النموذج.
          </p>
          <Field
            label="تأكيد كلمة المرور"
            type="password"
            value={confirm}
            onChange={setConfirm}
            error={confirm && password !== confirm ? "الكلمتان غير متطابقتين" : ""}
          />
          <Button
            className="mt-5"
            disabled={strength !== 4 || password !== confirm}
            onClick={() => {
              setPassword("");
              setConfirm("");
              toast.success("اكتملت العملية في النموذج — لم تُحفظ أي كلمة مرور");
            }}
          >
            حفظ كلمة المرور
          </Button>
        </div>
      )}
      {tab === "الجلسات النشطة" && (
        <Panel title="الجلسات النشطة">
          {sessions.map((s, i) => (
            <div className="notification-row" key={s}>
              <Monitor />
              <div>
                <p>{s}</p>
                <small>بيانات عرض وهمية · صنعاء</small>
              </div>
              <Button
                variant="outline"
                size="sm"
                disabled={i === 0}
                title={i === 0 ? "الجلسة الحالية؛ استخدم تسجيل الخروج من قائمة الحساب" : ""}
                onClick={() => {
                  setSessions((v) => v.filter((x) => x !== s));
                  toast.success("تم إنهاء الجلسة");
                }}
              >
                إنهاء الجلسة
              </Button>
            </div>
          ))}
        </Panel>
      )}
    </>
  );
}
export function Login() {
  const { signIn } = useDemo();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = () => {
    if (busy) return;
    if (!name.trim() || !password) {
      setError("أدخل اسم المستخدم وكلمة المرور للمتابعة.");
      return;
    }
    if (password.length < 6) {
      setError("كلمة المرور قصيرة؛ يجب ألا تقل عن 6 خانات.");
      return;
    }
    setError("");
    setBusy(true);
    window.setTimeout(() => {
      signIn();
      void navigate({ to: "/" });
    }, 700);
  };
  return (
    <div className="login-page" dir="rtl">
      <main className="login-card">
        <div className="login-brand">
          <Emblem size={92} />
          <span>{ORG.country}</span>
          <strong>{ORG.name}</strong>
          <small>{ORG.system}</small>
        </div>
        <h1>تسجيل الدخول</h1>
        <p className="login-lead">أدخل بيانات حسابك للمتابعة</p>
        <form
          noValidate
          aria-busy={busy}
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          <label className="field">
            <span>اسم المستخدم</span>
            <input
              name="username"
              autoComplete="username"
              autoFocus
              value={name}
              disabled={busy}
              aria-invalid={Boolean(error) && !name.trim()}
              onChange={(e) => {
                setName(e.target.value);
                setError("");
              }}
            />
          </label>
          <label className="field password-field">
            <span>كلمة المرور</span>
            <input
              name="password"
              autoComplete="current-password"
              type={show ? "text" : "password"}
              dir="ltr"
              value={password}
              disabled={busy}
              aria-invalid={Boolean(error) && password.length < 6}
              onChange={(e) => {
                setPassword(e.target.value);
                setError("");
              }}
            />
            <Button
              variant="ghost"
              size="icon"
              type="button"
              aria-label={show ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
              aria-pressed={show}
              onClick={() => setShow(!show)}
            >
              {show ? <EyeOff /> : <Eye />}
            </Button>
          </label>
          {error && (
            <p className="login-error" role="alert">
              <CircleAlert size={15} />
              {error}
            </p>
          )}
          <Button className="login-submit" type="submit" disabled={busy}>
            {busy ? <LoaderCircle className="spin" /> : <LogIn />}
            {busy ? "جارٍ الدخول…" : "دخول إلى النظام"}
          </Button>
        </form>
        <p className="login-foot">واجهة عرض ببيانات وهمية · السنة النشطة 1448هـ</p>
      </main>
    </div>
  );
}
