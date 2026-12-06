export interface DemoSearch {
  record?: string;
  filter?: string;
  doc?: string;
}
export function validateDemoSearch(s: Record<string, unknown>): DemoSearch {
  return {
    ...(typeof s["record"] === "string" ? { record: s["record"] } : {}),
    ...(typeof s["filter"] === "string" ? { filter: s["filter"] } : {}),
    ...(typeof s["doc"] === "string" ? { doc: s["doc"] } : {}),
  };
}
