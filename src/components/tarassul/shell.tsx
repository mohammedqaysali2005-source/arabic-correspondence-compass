import { useCallback, useEffect, useState, type ReactNode } from "react";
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
  ChevronLeft,
  Menu,
  ScanEye,
  Undo2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { navigation } from "@/data/navigation";
import { CURRENT_USER, ORG, can, navPermission, scopeLabel } from "@/data/session";
import { dualDate, canCreate, visibleRecords } from "@/lib/demo-rules";
import { markSplashSeen, splashSeen } from "@/services/demo";
import { useDemo } from "./store";
import { Modal } from "./common";
import { Emblem } from "./logo";
import { Splash } from "./splash";
import { PermissionsPreview, PreviewBanner } from "./permissions";
function BootCover() {
  return (
    <div className="boot-cover" dir="rtl" aria-busy="true">
      <Emblem size={96} />
    </div>
  );
}
export function AppShell({ children }: { children: ReactNode }) {
  const { state, authed, signOut, previewing, resetPreview, setPermissionsOpen } = useDemo();
  const path = useRouterState({ select: (s) => s.location.pathname });
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);
  const [command, setCommand] = useState(false);
  const [help, setHelp] = useState(false);
  const [query, setQuery] = useState("");
  const [userOpen, setUserOpen] = useState(false);
  const [newOpen, setNewOpen] = useState(false);
  const [notices, setNotices] = useState(false);
  const [today, setToday] = useState("");
  const [splash, setSplash] = useState<boolean | null>(null);
  const finishSplash = useCallback(() => {
    markSplashSeen();
    setSplash(false);
  }, []);
  useEffect(() => {
    setSplash(!splashSeen());
    setToday(dualDate());
    setCollapsed(window.innerWidth < 1280 && window.innerWidth > 900);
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
        setMobileNav(false);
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
    setMobileNav(false);
  }, [path]);
  useEffect(() => {
    if (authed === false && path !== "/login") void navigate({ to: "/login", replace: true });
  }, [authed, path, navigate]);
  if (splash === null || authed === null) return <BootCover />;
  const opening = splash ? <Splash onDone={finishSplash} /> : null;
  if (path === "/login")
    return (
      <>
        {children}
        {opening}
      </>
    );
  if (!authed) return opening ?? <BootCover />;
  const shown = (itemPath: string) => {
    const needed = navPermission[itemPath];
    return !needed || can(state.role, needed);
  };
  const groups = navigation
    .filter(
      (group) =>
        !(state.role === "أمين أرشيف" && ["المراسلات", "سير العمل"].includes(group.label)),
    )
    .map((group) => ({
      label: group.label,
      items: group.items.filter(
        (item) => shown(item.path) && (!item.title.includes("جديد") || canCreate(state.role)),
      ),
    }))
    .filter((group) => group.items.length > 0);
  const screens = groups.flatMap((g) => g.items);
  const narrow = collapsed && !mobileNav;
  const unread = state.notifications.filter((n) => !n.read).length;
  const scope = scopeLabel(state.role);
  const matches = visibleRecords(state.records, state.role)
    .filter((r) =>
      `${r.id} ${r.subject} ${r.reference} ${state.entities.find((e) => e.id === r.entityId)?.name} ${r.notes.map((n) => n.text).join(" ")}`.includes(
        query,
      ),
    )
    .slice(0, 7);
  return (
    <div
      className={`app-shell ${narrow ? "sidebar-collapsed" : ""} ${mobileNav ? "mobile-nav-open" : ""}`}
      dir="rtl"
    >
      <a className="skip-link" href="#workspace">
        تخطي إلى المحتوى
      </a>
      <div className="sidebar-backdrop" onClick={() => setMobileNav(false)} aria-hidden="true" />
      <aside className="app-sidebar" id="app-sidebar">
        <div className="brand">
          <Emblem size={narrow ? 40 : 52} />
          {!narrow && (
            <div className="brand-text">
              <strong>{ORG.name}</strong>
              <span>تراسل · {ORG.system}</span>
            </div>
          )}
          <Button
            variant="ghost"
            size="icon"
            className="sidebar-close"
            aria-label="إغلاق القائمة"
            onClick={() => setMobileNav(false)}
          >
            <X />
          </Button>
        </div>
        {!narrow && (
          <div className="authority-name">
            {ORG.country} <i /> السنة النشطة 1448هـ
          </div>
        )}
        <nav className="sidebar-nav" aria-label="التنقل الرئيسي">
          {groups.map((group) => (
            <div className="nav-group" key={group.label}>
              {!narrow && <h3>{group.label}</h3>}
              {group.items.map((item) => (
                <Button
                  asChild
                  variant="ghost"
                  className={`nav-item ${path === item.path ? "nav-active" : ""}`}
                  key={item.path}
                  title={item.title}
                >
                  <Link to={item.path} aria-current={path === item.path ? "page" : undefined}>
                    <item.icon size={18} />
                    {narrow ? (
                      <span className="sr-only">{item.title}</span>
                    ) : (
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
              ))}
            </div>
          ))}
        </nav>
        <div className="sidebar-bottom">
          {!narrow && (
            <div className="demo-tag">
              <ShieldCheck size={14} />
              <span>نموذج عرض — بيانات وهمية</span>
            </div>
          )}
          <Button
            variant="ghost"
            className="collapse-control"
            title={collapsed ? "توسيع القائمة" : "طي القائمة"}
            aria-label={collapsed ? "توسيع القائمة" : "طي القائمة"}
            onClick={() => setCollapsed(!collapsed)}
          >
            {narrow ? <PanelRightOpen /> : <PanelRightClose />}
            {!narrow && "طي القائمة الجانبية"}
          </Button>
        </div>
      </aside>
      <div className="app-main">
        <header className="topbar">
          <div className="topbar-start">
            <Button
              variant="ghost"
              size="icon"
              className="menu-toggle"
              aria-label="فتح القائمة الرئيسية"
              aria-controls="app-sidebar"
              aria-expanded={mobileNav}
              onClick={() => setMobileNav(true)}
            >
              <Menu />
            </Button>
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
                aria-label="قائمة الحساب"
                aria-expanded={userOpen}
              >
                <span className="avatar">{CURRENT_USER.initials}</span>
                <span className="user-name">
                  {CURRENT_USER.name}
                  <small>صلاحية كاملة</small>
                </span>
                <ChevronDown size={13} />
              </Button>
              {userOpen && (
                <div className="dropdown-menu user-menu">
                  <div className="user-card">
                    <span className="avatar">{CURRENT_USER.initials}</span>
                    <div>
                      <strong>{CURRENT_USER.name}</strong>
                      <small>الصلاحية الفعلية: كاملة</small>
                      {previewing && <small className="user-preview">وضع المعاينة: {state.role}</small>}
                    </div>
                  </div>
                  <Button asChild variant="ghost">
                    <Link to="/profile">
                      <UserRound />
                      ملفي وأمان الحساب
                    </Link>
                  </Button>
                  <span className="menu-separator" />
                  <Button
                    variant="ghost"
                    onClick={() => {
                      setUserOpen(false);
                      setPermissionsOpen(true);
                    }}
                  >
                    <ScanEye />
                    معاينة الصلاحيات
                  </Button>
                  {previewing && (
                    <Button
                      variant="ghost"
                      onClick={() => {
                        resetPreview();
                        setUserOpen(false);
                      }}
                    >
                      <Undo2 />
                      العودة إلى صلاحياتي الكاملة
                    </Button>
                  )}
                  <span className="menu-separator" />
                  <Button
                    variant="ghost"
                    onClick={() => {
                      signOut();
                      void navigate({ to: "/login" });
                    }}
                  >
                    <LogOut />
                    تسجيل الخروج
                  </Button>
                </div>
              )}
            </div>
          </div>
        </header>
        <PreviewBanner />
        <main className="workspace" id="workspace" key={path}>
          {children}
        </main>
        <footer className="statusbar">
          <span>
            <span className="status-dot" /> جلسة محلية — بيانات وهمية
          </span>
          <span>
            {CURRENT_USER.name} <i /> الصلاحية الفعلية: كاملة
            {previewing && (
              <>
                {" "}
                <i /> وضع المعاينة: {state.role}
              </>
            )}
          </span>
          <span>
            السنة النشطة: 1448هـ <i /> نطاق العرض: {scope}
          </span>
        </footer>
      </div>
      <PermissionsPreview />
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
          <kbd dir="ltr">Esc</kbd>
        </div>
        <div className="command-results">
          <h4>الشاشات</h4>
          {screens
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
