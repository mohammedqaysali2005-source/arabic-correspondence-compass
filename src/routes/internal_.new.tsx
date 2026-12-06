import { createFileRoute } from "@tanstack/react-router";
import { RecordForm } from "@/components/tarassul/record-form";
import { pageHead } from "@/data/navigation";
export const Route = createFileRoute("/internal_/new")({
  head: () => pageHead("مذكرة داخلية جديدة"),
  component: NewRecord,
});
function NewRecord() {
  return <RecordForm kind="internal" />;
}
