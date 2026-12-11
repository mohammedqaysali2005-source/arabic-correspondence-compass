import { useState } from "react";
import { Check, X, Eye, Undo2, ShieldCheck, ScanEye } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { roles, type Role } from "@/data/types";
import {
  ACTUAL_ROLE,
  CURRENT_USER,
  permissionKeys,
  permissionLabels,
  roleProfiles,
  type Permission,
} from "@/data/session";
import { useDemo } from "./store";
import { Modal } from "./common";

function Allowed({ role, permission }: { role: Role; permission: Permission }) {
  const yes = roleProfiles[role].can[permission];
  return (
    <span className={`perm-cell ${yes ? "perm-yes" : "perm-no"}`}>
      {yes ? <Check size={14} /> : <X size={14} />}
      {yes ? "مسموح" : "غير مسموح"}
    </span>
  );
}
/** Comparison of the five roles; choosing one only changes what the interface displays. */
export function PermissionsPreview() {
  const { state, previewing, setPreviewRole, permissionsOpen, setPermissionsOpen } = useDemo();
  const [focus, setFocus] = useState<Role>(state.role);
  const choose = (role: Role) => {
    setPreviewRole(role);
    toast.success(
      role === ACTUAL_ROLE
        ? "عدت إلى صلاحياتك الكاملة"
        : `تُعرض الواجهة الآن بصلاحيات «${role}» — المستخدم ما زال ${CURRENT_USER.name}`,
    );
  };
  const action = (role: Role) =>
    state.role === role ? (
      <span className="perm-current">
        <Eye size={13} />
        {role === ACTUAL_ROLE ? "العرض الحالي" : "قيد المعاينة"}
      </span>
    ) : (
      <Button size="sm" variant="outline" onClick={() => choose(role)}>
        {role === ACTUAL_ROLE ? "صلاحياتي الكاملة" : "معاينة"}
      </Button>
    );
  return (
    <Modal
      wide
      open={permissionsOpen}
      onClose={() => setPermissionsOpen(false)}
      title="معاينة الصلاحيات"
      description="قارن بين الأدوار واختر دورًا لترى كيف تتغير القائمة والأزرار ونطاق البيانات. المعاينة لا تغيّر حسابك ولا اسمك."
    >
      <div className="perm-summary">
        <div>
          <ShieldCheck size={18} />
          <span>
            الصلاحية الفعلية
            <strong>
              كاملة — {CURRENT_USER.name} ({ACTUAL_ROLE})
            </strong>
          </span>
        </div>
        <div className={previewing ? "perm-summary-active" : ""}>
          <ScanEye size={18} />
          <span>
            وضع المعاينة الحالي
            <strong>{previewing ? state.role : "غير مفعّل — تُعرض صلاحياتك الكاملة"}</strong>
          </span>
        </div>
      </div>
      <div className="perm-table-wrap">
        <table className="perm-table">
          <thead>
            <tr>
              <th scope="col">الصلاحية</th>
              {roles.map((role) => (
                <th
                  scope="col"
                  key={role}
                  className={state.role === role ? "perm-col-active" : ""}
                >
                  <strong>{role}</strong>
                  <small>{roleProfiles[role].summary}</small>
                  {action(role)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">نطاق البيانات</th>
              {roles.map((role) => (
                <td key={role} className={state.role === role ? "perm-col-active" : ""}>
                  {roleProfiles[role].scope}
                </td>
              ))}
            </tr>
            {permissionKeys.map((p) => (
              <tr key={p}>
                <th scope="row">{permissionLabels[p]}</th>
                {roles.map((role) => (
                  <td key={role} className={state.role === role ? "perm-col-active" : ""}>
                    <Allowed role={role} permission={p} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="perm-mobile">
        <div className="perm-tabs" role="tablist" aria-label="الأدوار">
          {roles.map((role) => (
            <Button
              key={role}
              role="tab"
              size="sm"
              aria-selected={focus === role}
              variant={focus === role ? "default" : "outline"}
              onClick={() => setFocus(role)}
            >
              {role}
            </Button>
          ))}
        </div>
        <p className="perm-role-summary">{roleProfiles[focus].summary}</p>
        <ul className="perm-list">
          <li>
            <span>نطاق البيانات</span>
            <span>{roleProfiles[focus].scope}</span>
          </li>
          {permissionKeys.map((p) => (
            <li key={p}>
              <span>{permissionLabels[p]}</span>
              <Allowed role={focus} permission={p} />
            </li>
          ))}
        </ul>
        <div className="perm-mobile-action">{action(focus)}</div>
      </div>
      <div className="perm-footer">
        <p>
          معاينة الصلاحيات — ليست صلاحية فعلية. الإجراءات والملاحظات تبقى منسوبة إلى{" "}
          {CURRENT_USER.name}.
        </p>
        <Button disabled={!previewing} onClick={() => choose(ACTUAL_ROLE)}>
          <Undo2 />
          العودة إلى صلاحياتي الكاملة
        </Button>
      </div>
      {previewing && (
        <Button variant="link" size="sm" className="perm-close" onClick={() => setPermissionsOpen(false)}>
          متابعة التصفح بوضع المعاينة
        </Button>
      )}
    </Modal>
  );
}
/** Always-visible strip while another role's permissions are being previewed. */
export function PreviewBanner() {
  const { state, previewing, resetPreview, setPermissionsOpen } = useDemo();
  if (!previewing) return null;
  return (
    <div className="preview-banner" role="status">
      <span className="preview-badge">
        <ScanEye size={15} />
        معاينة الصلاحيات — ليست صلاحية فعلية
      </span>
      <span className="preview-text">
        تُعرض الواجهة كما يراها «{state.role}». حسابك ما زال {CURRENT_USER.name} بصلاحية كاملة.
      </span>
      <Button variant="ghost" size="sm" onClick={() => setPermissionsOpen(true)}>
        مقارنة الأدوار
      </Button>
      <Button size="sm" onClick={resetPreview}>
        <Undo2 />
        العودة إلى صلاحياتي الكاملة
      </Button>
    </div>
  );
}
