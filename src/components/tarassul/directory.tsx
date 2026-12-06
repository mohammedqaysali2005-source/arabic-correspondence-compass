import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Plus, Search, Building2, Eye, Pencil, Pause, Play, ChevronLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useDemo } from "./store";
import { PageHeading, Tabs, Modal, Field, SelectField, Badge, Empty, Panel } from "./common";
import { canCreate } from "@/lib/demo-rules";
import type { ExternalEntity } from "@/data/types";
import { toast } from "sonner";
export function EntityModal({
  open,
  onClose,
  onCreated,
  existing,
}: {
  open: boolean;
  onClose: () => void;
  onCreated?: (id: string) => void;
  existing?: ExternalEntity;
}) {
  const { addEntity, setState } = useDemo();
  const [name, setName] = useState(existing?.name ?? "");
  const [type, setType] = useState(existing?.type ?? "مؤسسة");
  const [city, setCity] = useState(existing?.governorate ?? "صنعاء");
  const [phone, setPhone] = useState(existing?.phone ?? "");
  const [email, setEmail] = useState(existing?.email ?? "");
  const emailError =
    email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? "أدخل بريدًا إلكترونيًا بصيغة صحيحة" : "";
  return (
    <Modal open={open} onClose={onClose} title={existing ? "تعديل الجهة" : "إضافة جهة خارجية"}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!name.trim() || emailError) return;
          const data = {
            name: name.trim(),
            type,
            governorate: city,
            phone,
            email,
            active: existing?.active ?? true,
          };
          let id = existing?.id;
          if (id) {
            setState((s) => ({
              ...s,
              entities: s.entities.map((x) => (x.id === id ? { ...x, ...data } : x)),
            }));
          } else {
            id = addEntity(data);
          }
          onCreated?.(id);
          toast.success(existing ? "تم تحديث الجهة" : "تمت إضافة الجهة إلى الدليل");
          onClose();
        }}
      >
        <div className="form-grid">
          <div className="full-span">
            <Field
              label="اسم الجهة"
              value={name}
              onChange={setName}
              required
              error={
                name.length > 0 && name.trim().length < 3 ? "أدخل اسمًا من 3 أحرف على الأقل" : ""
              }
            />
          </div>
          <SelectField
            label="نوع الجهة"
            value={type}
            onChange={setType}
            options={["وزارة", "هيئة", "مؤسسة", "شركة", "جهة دولية", "فرد"]}
          />
          <SelectField
            label="المحافظة"
            value={city}
            onChange={setCity}
            options={["صنعاء", "عدن", "تعز", "حضرموت", "إب", "الحديدة", "ذمار", "مأرب"]}
          />
          <Field label="الهاتف" value={phone} onChange={setPhone} dir="ltr" />
          <Field
            label="البريد الإلكتروني"
            type="email"
            value={email}
            onChange={setEmail}
            error={emailError}
            dir="ltr"
          />
        </div>
        <div className="inline-actions mt-6">
          <Button type="submit" disabled={name.trim().length < 3 || Boolean(emailError)}>
            حفظ الجهة
          </Button>
          <Button variant="outline" type="button" onClick={onClose}>
            إلغاء
          </Button>
        </div>
      </form>
    </Modal>
  );
}
export function Directory() {
  const { state, setState } = useDemo();
  const [tab, setTab] = useState("دليل الجهات");
  const [query, setQuery] = useState("");
  const [type, setType] = useState("");
  const [active, setActive] = useState("");
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState<ExternalEntity | undefined>();
  const [detail, setDetail] = useState<ExternalEntity | undefined>();
  const [sort, setSort] = useState(false);
  const [refCategory, setRefCategory] = useState("أنواع المعاملات");
  const [refValue, setRefValue] = useState("");
  const [refEdit, setRefEdit] = useState("");
  const [page, setPage] = useState(1);
  const allowed = canCreate(state.role);
  const filtered = state.entities
    .filter(
      (e) =>
        e.name.includes(query) &&
        (!type || e.type === type) &&
        (!active || (active === "نشطة" ? e.active : !e.active)),
    )
    .sort((a, b) => (sort ? a.name.localeCompare(b.name, "ar") : 0));
  return (
    <>
      <PageHeading
        title="دليل الجهات الخارجية"
        subtitle="الجهات المتعاملة والقوائم المرجعية المشتركة للمراسلات."
      >
        {allowed && (
          <Button
            onClick={() => {
              setEditing(undefined);
              setModal(true);
            }}
          >
            <Plus />
            إضافة جهة
          </Button>
        )}
      </PageHeading>
      <Tabs items={["دليل الجهات", "القوائم المرجعية"]} value={tab} onChange={setTab} />
      {tab === "دليل الجهات" ? (
        <div className="data-panel">
          <div className="filter-bar">
            <div className="search-field">
              <Search />
              <input
                aria-label="البحث في الجهات"
                placeholder="ابحث باسم الجهة..."
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(1);
                }}
              />
            </div>
            <SelectField
              label="النوع"
              value={type}
              onChange={(v) => {
                setType(v);
                setPage(1);
              }}
              options={[
                { value: "", label: "جميع الأنواع" },
                "وزارة",
                "هيئة",
                "مؤسسة",
                "شركة",
                "جهة دولية",
                "فرد",
              ]}
            />
            <SelectField
              label="الحالة"
              value={active}
              onChange={(v) => {
                setActive(v);
                setPage(1);
              }}
              options={[{ value: "", label: "جميع الجهات" }, "نشطة", "موقوفة"]}
            />
          </div>
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>
                    <Button variant="ghost" size="sm" onClick={() => setSort(!sort)}>
                      اسم الجهة ↕
                    </Button>
                  </th>
                  <th>النوع</th>
                  <th>المحافظة</th>
                  <th>التواصل</th>
                  <th>وارد / صادر</th>
                  <th>الحالة</th>
                  <th>الإجراءات</th>
                </tr>
              </thead>
              <tbody>
                {filtered.slice((page - 1) * 10, page * 10).map((e) => (
                  <tr key={e.id}>
                    <td>
                      <Button variant="link" onClick={() => setDetail(e)}>
                        <Building2 />
                        {e.name}
                      </Button>
                    </td>
                    <td>{e.type}</td>
                    <td>{e.governorate}</td>
                    <td dir="ltr">
                      <small>
                        {e.phone}
                        <br />
                        {e.email}
                      </small>
                    </td>
                    <td>
                      {
                        state.records.filter((r) => r.kind === "inbound" && r.entityId === e.id)
                          .length
                      }{" "}
                      /{" "}
                      {
                        state.records.filter((r) => r.kind === "outbound" && r.entityId === e.id)
                          .length
                      }
                    </td>
                    <td>
                      <Badge status={e.active ? "نشطة" : "موقوفة"} />
                    </td>
                    <td>
                      <div className="row-actions">
                        <Button
                          variant="ghost"
                          size="icon"
                          title="عرض تفاصيل الجهة"
                          aria-label={`عرض ${e.name}`}
                          onClick={() => setDetail(e)}
                        >
                          <Eye />
                        </Button>
                        {allowed && (
                          <>
                            <Button
                              variant="ghost"
                              size="icon"
                              title="تعديل الجهة"
                              aria-label={`تعديل ${e.name}`}
                              onClick={() => {
                                setEditing(e);
                                setModal(true);
                              }}
                            >
                              <Pencil />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              title={e.active ? "إيقاف الجهة" : "تنشيط الجهة"}
                              aria-label={e.active ? "إيقاف الجهة" : "تنشيط الجهة"}
                              onClick={() => {
                                setState((s) => ({
                                  ...s,
                                  entities: s.entities.map((x) =>
                                    x.id === e.id ? { ...x, active: !x.active } : x,
                                  ),
                                }));
                                toast.success(
                                  e.active ? "تم إيقاف الجهة في النموذج" : "تم تنشيط الجهة",
                                );
                              }}
                            >
                              {e.active ? <Pause /> : <Play />}
                            </Button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {filtered.length === 0 && <Empty />}
          <div className="table-footer">
            <span>{filtered.length} جهة تجريبية</span>
            <div>
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage(page - 1)}
              >
                السابق
              </Button>
              <span>{page}</span>
              <Button
                variant="outline"
                size="sm"
                disabled={page * 10 >= filtered.length}
                onClick={() => setPage(page + 1)}
              >
                التالي
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <Panel title="القوائم المرجعية">
          <div className="form-section">
            <SelectField
              label="القائمة"
              value={refCategory}
              onChange={setRefCategory}
              options={Object.keys(state.references)}
            />
            <div className="summary-list">
              {(state.references[refCategory] ?? []).map((v) => (
                <div key={v}>
                  <span>{v}</span>
                  {allowed && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setRefEdit(v);
                        setRefValue(v);
                      }}
                    >
                      <Pencil />
                      تعديل
                    </Button>
                  )}
                </div>
              ))}
            </div>
            {allowed && (
              <form
                className="inline-actions mt-5"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!refValue.trim()) return;
                  setState((s) => ({
                    ...s,
                    references: {
                      ...s.references,
                      [refCategory]: refEdit
                        ? (s.references[refCategory] ?? []).map((v) =>
                            v === refEdit ? refValue : v,
                          )
                        : [...(s.references[refCategory] ?? []), refValue],
                    },
                  }));
                  setRefValue("");
                  setRefEdit("");
                  toast.success("تم تحديث القائمة المشتركة");
                }}
              >
                <Field
                  label={refEdit ? "تعديل العنصر" : "عنصر جديد"}
                  value={refValue}
                  onChange={setRefValue}
                />
                <Button disabled={!refValue.trim()}>{refEdit ? "حفظ التعديل" : "إضافة"}</Button>
              </form>
            )}
          </div>
        </Panel>
      )}
      {modal && (
        <EntityModal
          key={editing?.id ?? "new"}
          open
          onClose={() => setModal(false)}
          {...(editing ? { existing: editing } : {})}
        />
      )}
      <Modal
        open={Boolean(detail)}
        onClose={() => setDetail(undefined)}
        title={detail?.name ?? "تفاصيل الجهة"}
      >
        {detail && (
          <>
            <div className="summary-list">
              <div>
                <span>النوع</span>
                {detail.type}
              </div>
              <div>
                <span>المحافظة</span>
                {detail.governorate}
              </div>
              <div>
                <span>البريد</span>
                <bdi>{detail.email}</bdi>
              </div>
            </div>
            <h3 className="mt-5 mb-3">المراسلات المرتبطة</h3>
            {state.records
              .filter((r) => r.entityId === detail.id)
              .map((r) => (
                <Button asChild variant="ghost" className="w-full justify-start" key={r.id}>
                  <Link to="/record/$id" params={{ id: r.id }}>
                    <span dir="ltr">{r.id}</span>
                    {r.subject}
                    <ChevronLeft />
                  </Link>
                </Button>
              ))}
          </>
        )}
      </Modal>
    </>
  );
}
