import { createFileRoute } from "@tanstack/react-router";
import { AppScreen } from "@/components/tarassul/screens";
import { pageHead, screenTitles } from "@/data/navigation";
import { validateDemoSearch } from "@/lib/page-search";
export const Route = createFileRoute("/labels")({
  head: () => pageHead(screenTitles["labels"]),
  validateSearch: validateDemoSearch,
  component: ScreenPage,
});
function ScreenPage() {
  return <AppScreen screen="labels" />;
}
