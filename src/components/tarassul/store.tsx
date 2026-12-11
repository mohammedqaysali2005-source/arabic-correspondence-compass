import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
  type Dispatch,
  type SetStateAction,
} from "react";
import { createSeed } from "@/data/seed";
import type { DemoState, Correspondence, Kind, Status, Role, ExternalEntity } from "@/data/types";
import { loadDemo, saveDemo, hasSession, setSession } from "@/services/demo";
import { ACTUAL_ROLE, CURRENT_USER } from "@/data/session";
import { nextId, transition } from "@/lib/demo-rules";
import { toast } from "sonner";
interface AppContext {
  state: DemoState;
  setState: Dispatch<SetStateAction<DemoState>>;
  ready: boolean;
  updateRecord: (id: string, patch: Partial<Correspondence>) => void;
  changeStatus: (id: string, status: Status, text: string) => void;
  createRecord: (kind: Kind, patch: Partial<Correspondence>) => string;
  addEntity: (entity: Omit<ExternalEntity, "id">) => string;
  /** null until the browser session has been read. */
  authed: boolean | null;
  signIn: () => void;
  signOut: () => void;
  /** True while the interface is shown with another role's permissions. */
  previewing: boolean;
  setPreviewRole: (role: Role) => void;
  resetPreview: () => void;
  permissionsOpen: boolean;
  setPermissionsOpen: (open: boolean) => void;
}
const Context = createContext<AppContext | null>(null);
export function DemoProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState(createSeed);
  const [ready, setReady] = useState(false);
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [permissionsOpen, setPermissionsOpen] = useState(false);
  const setPreviewRole = (role: Role) => setState((s) => ({ ...s, role }));
  useEffect(() => {
    setAuthed(hasSession());
    let active = true;
    void loadDemo().then((s) => {
      if (active) {
        setState(s);
        setReady(true);
      }
    });
    return () => {
      active = false;
    };
  }, []);
  useEffect(() => {
    if (ready) void saveDemo(state);
  }, [state, ready]);
  const updateRecord = (id: string, patch: Partial<Correspondence>) =>
    setState((s) => ({
      ...s,
      records: s.records.map((r) => (r.id === id ? { ...r, ...patch } : r)),
    }));
  const changeStatus = (id: string, status: Status, text: string) => {
    setState((s) => ({
      ...s,
      records: s.records.map((r) => (r.id === id ? transition(r, status, text) : r)),
    }));
    toast.success(text);
  };
  const createRecord = (kind: Kind, patch: Partial<Correspondence>) => {
    const id = nextId(state.records, kind);
    const date = new Date().toISOString();
    const record: Correspondence = {
      id,
      kind,
      subject: "",
      entityId: "E-1",
      date: date.slice(0, 10),
      status: "مسجلة",
      priority: "عادي",
      secrecy: "عام",
      department: "الإدارة العامة للشؤون الإدارية",
      reference: "",
      type: "خطاب",
      source: "خارجي",
      attachments: [],
      notes: [],
      history: [{ text: "تم تسجيل المعاملة", date }],
      locked: false,
      lockReason: "",
      due: date.slice(0, 10),
      read: false,
      reply: "",
      linkedId: "",
      delivered: false,
      assignee: CURRENT_USER.name,
      ...patch,
    };
    setState((s) => ({ ...s, records: [record, ...s.records] }));
    return id;
  };
  const addEntity = (entity: Omit<ExternalEntity, "id">) => {
    const id = `E-${Date.now()}`;
    setState((s) => ({ ...s, entities: [...s.entities, { ...entity, id }] }));
    return id;
  };
  return (
    <Context.Provider
      value={{
        state,
        setState,
        ready,
        updateRecord,
        changeStatus,
        createRecord,
        addEntity,
        authed,
        signIn: () => {
          setSession(true);
          setPreviewRole(ACTUAL_ROLE);
          setAuthed(true);
        },
        signOut: () => {
          setSession(false);
          setPreviewRole(ACTUAL_ROLE);
          setPermissionsOpen(false);
          setAuthed(false);
        },
        previewing: state.role !== ACTUAL_ROLE,
        setPreviewRole,
        resetPreview: () => setPreviewRole(ACTUAL_ROLE),
        permissionsOpen,
        setPermissionsOpen,
      }}
    >
      {children}
    </Context.Provider>
  );
}
export function useDemo() {
  const c = useContext(Context);
  if (!c) throw new Error("DemoProvider is required");
  return c;
}
