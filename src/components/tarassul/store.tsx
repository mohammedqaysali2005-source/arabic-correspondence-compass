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
import { loadDemo, saveDemo } from "@/services/demo";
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
  setRole: (role: Role) => void;
}
const Context = createContext<AppContext | null>(null);
export function DemoProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState(createSeed);
  const [ready, setReady] = useState(false);
  useEffect(() => {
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
      assignee: "فؤاد الهمداني",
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
        setRole: (role) => setState((s) => ({ ...s, role })),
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
