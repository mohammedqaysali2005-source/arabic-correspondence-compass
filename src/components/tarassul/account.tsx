import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  Bell,
  CheckCheck,
  Eye,
  EyeOff,
  Building2,
  ShieldCheck,
  UserRound,
  Monitor,
  Check,
  LogIn,
  KeyRound,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useDemo } from "./store";
import { PageHeading, Tabs, Field, SelectField, Panel, Badge, Empty } from "./common";
import { roles, type Role } from "@/data/types";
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
  const { state } = useDemo();
  const [tab, setTab] = useState("البيانات الوظيفية");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [totp, setTotp] = useState(false);
  const [sessions, setSessions] = useState([
    "هذه الجلسة — المتصفح الحالي",
    "جلسة تجريبية — جهاز المكتب",
  ]);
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
        subtitle="جميع بيانات الحساب وإجراءات الأمان محاكاة؛ لا تستخدم معلومات أو كلمات مرور حقيقية."
      />
      <Tabs
        items={["البيانات الوظيفية", "تغيير كلمة المرور", "TOTP التجريبي", "الجلسات النشطة"]}
        value={tab}
        onChange={setTab}
      />
      {tab === "البيانات الوظيفية" && (
        <div className="account-grid">
          <Panel title="الملف الوظيفي">
            <div className="form-section">
              <div className="inline-actions">
                <span className="avatar">
                  <UserRound />
                </span>
                <h3>فؤاد الهمداني — اسم خيالي</h3>
              </div>
              <div className="summary-list">
                <div>
                  <span>الدور التجريبي</span>
                  {state.role}
                </div>
                <div>
                  <span>الوحدة الإدارية</span>الشؤون الإدارية
                </div>
                <div>
                  <span>السنة المتاحة</span>1448هـ
                </div>
                <div>
                  <span>النطاق</span>
                  {state.role === "رئيس الهيئة"
                    ? "الكل"
                    : state.role === "موظف مختص"
                      ? "أنا فقط"
                      : "الإدارة"}
                </div>
                <div>
                  <span>البريد التجريبي</span>
                  <bdi>fouad@example.test</bdi>
                </div>
              </div>
            </div>
          </Panel>
          <Panel title="حالة الحساب">
            <div className="form-section">
              <div className="info-strip">
                <ShieldCheck />
                جلسة عرض محلية؛ لا توجد مصادقة أو حماية إنتاجية.
              </div>
              <p className="muted-note">
                تبديل الدور من قائمة المستخدم يغيّر الواجهة والبيانات الظاهرة فقط.
              </p>
            </div>
          </Panel>
        </div>
      )}
      {tab === "تغيير كلمة المرور" && (
        <div className="form-section max-w-xl">
          <h2>محاكاة تغيير كلمة المرور</h2>
          <Field
            label="كلمة مرور توضيحية جديدة"
            type="password"
            value={password}
            onChange={setPassword}
          />
          <div className="strength-indicator">
            {[1, 2, 3, 4].map((n) => (
              <i key={n} className={strength >= n ? "filled" : ""} />
            ))}
          </div>
          <p className="muted-note mb-4">
            10 خانات على الأقل، مع حروف وأرقام ورموز. لا تُرسل أو تُحفظ هذه القيمة.
          </p>
          <Field
            label="تأكيد الكلمة التوضيحية"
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
              toast.success("اكتملت المحاكاة — لم تُحفظ أي كلمة مرور");
            }}
          >
            تجربة التغيير
          </Button>
        </div>
      )}
      {tab === "TOTP التجريبي" && (
        <div className="form-section max-w-xl">
          <h2>التحقق بخطوتين — محاكاة</h2>
          <div className="info-strip warning">
            <KeyRound />
            لا توجد رموز تحقق أو استرداد حقيقية في هذا النموذج.
          </div>
          <Button
            variant={totp ? "outline" : "default"}
            onClick={() => {
              setTotp(!totp);
              toast.success(totp ? "تم إيقاف العرض التجريبي" : "تم تفعيل العرض التجريبي");
            }}
          >
            {totp ? "إيقاف المحاكاة" : "تفعيل المحاكاة"}
          </Button>
          {totp && (
            <>
              <p className="muted-note">رموز توضيحية غير صالحة للاستخدام:</p>
              <pre dir="ltr" className="mt-4">
                DEMO-0001 · DEMO-0002 · DEMO-0003
              </pre>
              <Badge status="محاكاة فقط" />
            </>
          )}
        </div>
      )}
      {tab === "الجلسات النشطة" && (
        <Panel title="الجلسات التجريبية">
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
                title={i === 0 ? "الجلسة الحالية؛ استخدم تسجيل الخروج من قائمة المستخدم" : ""}
                onClick={() => {
                  setSessions((v) => v.filter((x) => x !== s));
                  toast.success("تم إنهاء الجلسة التجريبية");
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
  const { setRole } = useDemo();
  const navigate = useNavigate();
  const [role, setRoleValue] = useState<Role>("مدير إدارة");
  const [name, setName] = useState("مستخدم تجريبي");
  const [password, setPassword] = useState("demo-1448");
  const [show, setShow] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [error, setError] = useState("");
  const [step, setStep] = useState(false);
  const [code, setCode] = useState("");
  const enter = () => {
    setRole(role);
    void navigate({ to: "/" });
  };
  return (
    <div className="login-page" dir="rtl">
      <div className="login-form">
        <div className="login-card">
          <h1>تسجيل الدخول التجريبي</h1>
          <p>تجربة واجهة «تراسل» ببيانات وهمية. لا تستخدم بيانات دخول حقيقية.</p>
          {!step ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!name.trim() || password !== "demo-1448") {
                  setAttempts((a) => a + 1);
                  setError("بيانات العرض غير صحيحة. الكلمة التوضيحية: demo-1448");
                  return;
                }
                if (role === "رئيس الهيئة" || role === "مدير إدارة") setStep(true);
                else enter();
              }}
            >
              <Field label="اسم المستخدم التجريبي" value={name} onChange={setName} />
              <div className="password-field">
                <Field
                  label="كلمة المرور التوضيحية"
                  value={password}
                  onChange={setPassword}
                  type={show ? "text" : "password"}
                />
                <Button
                  variant="ghost"
                  size="icon"
                  type="button"
                  aria-label={show ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
                  onClick={() => setShow(!show)}
                >
                  {show ? <EyeOff /> : <Eye />}
                </Button>
              </div>
              <SelectField
                label="الدور التجريبي"
                value={role}
                onChange={(v) => setRoleValue(v as Role)}
                options={[...roles]}
              />
              <p className="muted-note mb-4">المحاولات التجريبية: {attempts} من 5</p>
              {error && <p className="error-text mb-3">{error}</p>}
              <Button className="w-full" disabled={attempts >= 5}>
                <LogIn />
                دخول تجريبي
              </Button>
              {attempts >= 5 && (
                <Button
                  variant="link"
                  className="w-full"
                  type="button"
                  onClick={() => {
                    setAttempts(0);
                    setError("");
                  }}
                >
                  إعادة تعيين المحاولات التجريبية
                </Button>
              )}
              <Button variant="outline" className="w-full mt-3" type="button" onClick={enter}>
                دخول العرض مباشرة دون مصادقة
              </Button>
            </form>
          ) : (
            <>
              <div className="info-strip">TOTP محاكاة فقط — استخدم الرمز 123456</div>
              <Field
                label="رمز التحقق التجريبي"
                value={code}
                onChange={(v) => setCode(v.replace(/\D/g, "").slice(0, 6))}
                dir="ltr"
              />
              <Button className="w-full mt-5" disabled={code !== "123456"} onClick={enter}>
                متابعة إلى تراسل
              </Button>
              <Button variant="link" className="w-full mt-3" onClick={() => setStep(false)}>
                العودة
              </Button>
            </>
          )}
          <p className="muted-note mt-5">نموذج تجريبي — بيانات وهمية · السنة النشطة 1448هـ</p>
        </div>
      </div>
      <div className="login-identity">
        <div className="brand-mark">
          <Building2 size={58} />
        </div>
        <h2>تراسل</h2>
        <p>
          الهيئة العامة للأراضي والمساحة
          <br />
          والتخطيط العمراني
        </p>
        <span>الجمهورية اليمنية · نظام المراسلات الإدارية</span>
      </div>
    </div>
  );
}
