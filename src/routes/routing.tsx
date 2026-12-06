import { createFileRoute } from "@tanstack/react-router";
import { AppScreen } from "@/components/tarassul/screens";
import { pageHead, screenTitles } from "@/data/navigation";
import { validateDemoSearch } from "@/lib/page-search";
export const Route = createFileRoute("/routing")({
  head: () => pageHead(screenTitles["routing"]),
  validateSearch: validateDemoSearch,
  component: ScreenPage,
});
function ScreenPage() {
  return <AppScreen screen="routing" />;
}
