import { createFileRoute } from "@tanstack/react-router";
import { RecordForm } from "@/components/tarassul/record-form";
import { pageHead } from "@/data/navigation";
export const Route = createFileRoute("/outbound_/new")({
  head: () => pageHead("قيد صادر جديد"),
  component: NewRecord,
});
function NewRecord() {
  return <RecordForm kind="outbound" />;
}
