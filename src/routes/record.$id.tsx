import { createFileRoute } from "@tanstack/react-router";
import { RecordForm } from "@/components/tarassul/record-form";
import { pageHead } from "@/data/navigation";
export const Route = createFileRoute("/record/$id")({
  head: ({ params }) => pageHead("بطاقة المعاملة " + params.id),
  component: RecordDetail,
});
function RecordDetail() {
  const { id } = Route.useParams();
  return <RecordForm key={id} id={id} />;
}
