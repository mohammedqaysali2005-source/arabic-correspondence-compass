import { useSearch } from "@tanstack/react-router";
import { useDemo } from "./store";
import { PageHeading, RecordsGrid, AddRecordButton } from "./common";
import { Notifications, Profile } from "./account";
import { Directory } from "./directory";
import { Routing, Referrals, Reply, Overdue, GlobalSearch } from "./workflow";
import { ArchiveView, Expiry, Boxes, Viewer, Scanner } from "./documents";
import { Reports, Editor, Labels, Delivery, Performance } from "./reports";
import { visibleRecords, canCreate } from "@/lib/demo-rules";
import { screenTitles, type Screen } from "@/data/navigation";
import type { Kind } from "@/data/types";
export function AppScreen({ screen }: { screen: Screen }) {
  const { state, ready } = useDemo();
  const search = useSearch({ strict: false });
  if (!ready)
    return (
      <div aria-label="تحميل بيانات النموذج">
        <div className="skeleton-line" />
        <div className="skeleton-line" />
        <div className="skeleton-block" />
      </div>
    );
  switch (screen) {
    case "inbound":
    case "outbound":
    case "internal": {
      const kind: Kind = screen;
      return (
        <>
          <PageHeading
            title={screenTitles[screen]}
            subtitle={`السنة الهجرية 1448هـ · ${visibleRecords(state.records, state.role).filter((r) => r.kind === kind).length} معاملة ضمن نطاق العرض التجريبي`}
          >
            {canCreate(state.role) && <AddRecordButton kind={kind} />}
          </PageHeading>
          <div className="data-panel">
            <RecordsGrid
              records={visibleRecords(state.records, state.role).filter((r) => r.kind === kind)}
              initialStatus={search.filter ?? ""}
            />
          </div>
        </>
      );
    }
    case "notifications":
      return <Notifications />;
    case "profile":
      return <Profile />;
    case "directory":
      return <Directory />;
    case "routing":
      return <Routing {...(search.record ? { recordId: search.record } : {})} />;
    case "referrals":
      return <Referrals filter={search.filter ?? ""} />;
    case "reply":
      return <Reply {...(search.record ? { recordId: search.record } : {})} />;
    case "overdue":
      return <Overdue />;
    case "search":
      return <GlobalSearch />;
    case "archive":
      return <ArchiveView />;
    case "expiry":
      return <Expiry />;
    case "boxes":
      return <Boxes />;
    case "viewer":
      return <Viewer {...(search.doc ? { docId: search.doc } : {})} />;
    case "scanner":
      return <Scanner {...(search.record ? { recordId: search.record } : {})} />;
    case "reports":
      return <Reports />;
    case "editor":
      return <Editor />;
    case "labels":
      return <Labels {...(search.record ? { recordId: search.record } : {})} />;
    case "delivery":
      return <Delivery />;
    case "performance":
      return <Performance />;
  }
}
