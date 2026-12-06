import { useEffect, useState, type ReactNode } from "react";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  PanelRightClose,
  PanelRightOpen,
  Search,
  Plus,
  ChevronDown,
  Bell,
  HelpCircle,
  LogOut,
  UserRound,
  ShieldCheck,
  Command,
  Check,
  Building2,
  ChevronLeft,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { navigation, allNavigation } from "@/data/navigation";
import { roles } from "@/data/types";
import { dualDate, canCreate, visibleRecords } from "@/lib/demo-rules";
import { useDemo } from "./store";
import { Modal } from "./common";
export function AppShell({ children }: { children: ReactNode }) {
  const { state, setRole } = useDemo();
  const path = useRouterState({ select: (s) => s.location.pathname });
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [command, setCommand] = useState(false);
  const [help, setHelp] = useState(false);
  const [query, setQuery] = useState("");
  const [userOpen, setUserOpen] = useState(false);
  const [newOpen, setNewOpen] = useState(false);
  const [notices, setNotices] = useState(false);
  const [today, setToday] = useState("");
  useEffect(() => {
    setToday(dualDate());
    setCollapsed(window.innerWidth < 1280);
    const key = (e: KeyboardEvent) => {
      const input =
        e.target instanceof HTMLElement &&
        ["INPUT", "TEXTAREA", "SELECT"].includes(e.target.tagName);
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommand((o) => !o);
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "n") {
        e.preventDefault();
        setNewOpen((o) => !o);
      }
      if (e.key === "Escape") {
        setCommand(false);
        setHelp(false);
        setUserOpen(false);
        setNewOpen(false);
        setNotices(false);
      }
      if (e.key === "?" && !input) setHelp(true);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  useEffect(() => {
    setUserOpen(false);
    setNewOpen(false);
    setNotices(false);
  }, [path]);
  if (path === "/login") return <>{children}</>;
  const unread = state.notifications.filter((n) => !n.read).length;
  const scope =
    state.role === "رئيس الهيئة"
      ? "الكل"
      : state.role === "موظف مختص"
        ? "أنا فقط"
        : state.role === "أمين أرشيف"
          ? "الأرشيف"
          : "الإدارة";
  const matches = visibleRecords(state.records, state.role)
    .filter((r) =>
      `${r.id} ${r.subject} ${r.reference} ${state.entities.find((e) => e.id === r.entityId)?.name} ${r.notes.map((n) => n.text).join(" ")}`.includes(
        query,
      ),
    )
    .slice(0, 7);
  return (
    <div className={`app-shell ${collapsed ? "sidebar-collapsed" : ""}`} dir="rtl">
      <aside className="app-sidebar">
        <div className="brand">
          <div className="brand-mark">
            <Building2 size={29} />
          </div>
          {!collapsed && (
            <div>
              <strong>
                تراسل<span>نظام المراسلات الإدارية</span>
              </strong>
            </div>
          )}
        </div>
        {!collapsed && (
          <div className="authority-name">
            الهيئة العامة للأراضي والمساحة
            <br />
            والتخطيط العمراني
            <span>
              الجمهورية اليمنية <i /> 1448هـ
            </span>
          </div>
        )}
        <nav className="sidebar-nav" aria-label="التنقل الرئيسي">
          {navigation.map((group) => {
            if (state.role === "أمين أرشيف" && ["المراسلات", "سير العمل"].includes(group.label))
              return null;
            return (
              <div className="nav-group" key={group.label}>
                {!collapsed && <h3>{group.label}</h3>}
                {group.items.map((item) => {
                  if (item.title.includes("جديد") && !canCreate(state.role)) return null;
                  return (
                    <Button
                      asChild
                      variant="ghost"
                      className={`nav-item ${path === item.path ? "nav-active" : ""}`}
                      key={item.path}
                      title={item.title}
                    >
                      <Link to={item.path}>
                        <item.icon size={18} />
                        {!collapsed && (
                          <>
                            <span>{item.title}</span>
                            {item.path === "/notifications" && unread > 0 && (
                              <span className="nav-count">{unread}</span>
                            )}
                            {item.path === "/referrals" && (
                              <span className="nav-count">{state.referrals.length}</span>
                            )}
                          </>
                        )}
                      </Link>
                    </Button>
                  );
                })}
              </div>
            );
          })}
        </nav>
        <div className="sidebar-bottom">
          {!collapsed && (
            <div className="demo-tag">
              <ShieldCheck size={14} />
              <span>نموذج تجريبي — بيانات وهمية</span>
            </div>
          )}
          <Button
            variant="ghost"
            className="collapse-control"
            title={collapsed ? "توسيع القائمة" : "طي القائمة"}
            aria-label={collapsed ? "توسيع القائمة" : "طي القائمة"}
            onClick={() => setCollapsed(!collapsed)}
          >
            {collapsed ? <PanelRightOpen /> : <PanelRightClose />}
            {!collapsed && "طي القائمة الجانبية"}
          </Button>
        </div>
      </aside>
      <div className="app-main">
        <header className="topbar">
          <div className="topbar-start">
            <Button variant="ghost" className="global-search" onClick={() => setCommand(true)}>
              <Search size={18} />
              <span>ابحث في المعاملات والجهات...</span>
              <kbd dir="ltr">Ctrl K</kbd>
            </Button>
            <div className="menu-container">
              {canCreate(state.role) && (
                <Button onClick={() => setNewOpen(!newOpen)}>
                  <Plus />
                  قيد جديد
                  <ChevronDown size={13} />
                </Button>
              )}
              {newOpen && (
                <div className="dropdown-menu">
                  <Button asChild variant="ghost">
                    <Link to="/inbound/new">قيد وارد جديد</Link>
                  </Button>
                  <Button asChild variant="ghost">
                    <Link to="/outbound/new">قيد صادر جديد</Link>
                  </Button>
                  <Button asChild variant="ghost">
                    <Link to="/internal/new">مذكرة داخلية</Link>
                  </Button>
                </div>
              )}
            </div>
          </div>
          <div className="topbar-end">
            <span className="topbar-date">{today}</span>
            <Button
              variant="ghost"
              size="icon"
              title="مساعدة الاختصارات"
              aria-label="مساعدة الاختصارات"
              onClick={() => setHelp(true)}
            >
              <HelpCircle />
            </Button>
            <div className="menu-container">
              <Button
                variant="ghost"
                size="icon"
                aria-label="الإشعارات"
                title="الإشعارات"
                className="notification-bell"
                onClick={() => setNotices(!notices)}
              >
                <Bell />
                {unread > 0 && <span>{unread}</span>}
              </Button>
              {notices && (
                <div className="dropdown-menu notice-menu">
                  <h3>الإشعارات الجديدة</h3>
                  {state.notifications
                    .filter((n) => !n.read)
                    .slice(0, 3)
                    .map((n) => (
                      <Button key={n.id} variant="ghost" asChild>
                        <Link to="/record/$id" params={{ id: n.recordId }}>
                          {n.title}
                        </Link>
                      </Button>
                    ))}
                  <Button asChild variant="link">
                    <Link to="/notifications">
                      عرض جميع الإشعارات
                      <ChevronLeft />
                    </Link>
                  </Button>
                </div>
              )}
            </div>
            <span className="topbar-divider" />
            <div className="menu-container">
              <Button
                variant="ghost"
                className="user-control"
                onClick={() => setUserOpen(!userOpen)}
                aria-label="قائمة المستخدم"
              >
                <span className="avatar">فه</span>
                <span className="user-name">
                  فؤاد الهمداني<small>{state.role}</small>
                </span>
                <ChevronDown size={13} />
              </Button>
              {userOpen && (
                <div className="dropdown-menu user-menu">
                  <Button asChild variant="ghost">
                    <Link to="/profile">
                      <UserRound />
                      ملفي وأمان الحساب
                    </Link>
                  </Button>
                  <p>تبديل الدور — محاكاة واجهة</p>
                  {roles.map((role) => (
                    <Button
                      key={role}
                      variant="ghost"
                      onClick={() => {
                        setRole(role);
                        setUserOpen(false);
                      }}
                    >
                      {role}
                      {state.role === role && <Check size={14} />}
                    </Button>
                  ))}
                  <Button asChild variant="ghost">
                    <Link to="/login">
                      <LogOut />
                      تسجيل الخروج التجريبي
                    </Link>
                  </Button>
                </div>
              )}
            </div>
          </div>
        </header>
        <main className="workspace">{children}</main>
        <footer className="statusbar">
          <span>
            <span className="status-dot" /> جلسة تجريبية محلية
          </span>
          <span>
            فؤاد الهمداني <i /> {state.role} <i /> الشؤون الإدارية
          </span>
          <span>
            السنة النشطة: 1448هـ <i /> نطاق الرؤية: {scope}
          </span>
        </footer>
      </div>
      <Modal
        open={command}
        onClose={() => setCommand(false)}
        title="البحث الشامل"
        description="المعاملات والجهات والشاشات"
      >
        <div className="search-field command-input">
          <Search />
          <input
            autoFocus
            aria-label="بحث الأوامر"
            placeholder="اكتب رقم المعاملة أو الموضوع أو الجهة..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <kbd>Esc</kbd>
        </div>
        <div className="command-results">
          <h4>الشاشات</h4>
          {allNavigation
            .filter((n) => n.title.includes(query))
            .slice(0, 4)
            .map((n) => (
              <Button
                variant="ghost"
                key={n.path}
                onClick={() => {
                  setCommand(false);
                  void navigate({ to: n.path });
                }}
              >
                <n.icon />
                {n.title}
                <ChevronLeft />
              </Button>
            ))}
          <h4>المعاملات</h4>
          {matches.map((r) => (
            <Button
              variant="ghost"
              key={r.id}
              onClick={() => {
                setCommand(false);
                void navigate({ to: "/record/$id", params: { id: r.id } });
              }}
            >
              <span dir="ltr">{r.id}</span>
              <span>{r.subject}</span>
            </Button>
          ))}
          {matches.length === 0 && <p>لا توجد معاملات مطابقة</p>}
        </div>
      </Modal>
      <Modal open={help} onClose={() => setHelp(false)} title="اختصارات لوحة المفاتيح">
        <div className="shortcut-list">
          {[
            ["Ctrl + K", "البحث الشامل"],
            ["Ctrl + N", "قيد جديد"],
            ["Ctrl + S", "حفظ النموذج الحالي"],
            ["Ctrl + Enter", "حفظ وإحالة"],
            ["Esc", "إغلاق النافذة"],
            ["?", "مساعدة الاختصارات"],
          ].map(([k, v]) => (
            <div key={k}>
              <span>{v}</span>
              <kbd dir="ltr">{k}</kbd>
            </div>
          ))}
        </div>
      </Modal>
    </div>
  );
}
