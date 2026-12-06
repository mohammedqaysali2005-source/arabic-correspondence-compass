import { createFileRoute } from "@tanstack/react-router";
import { AppScreen } from "@/components/tarassul/screens";
import { pageHead, screenTitles } from "@/data/navigation";
import { validateDemoSearch } from "@/lib/page-search";
export const Route = createFileRoute("/referrals")({
  head: () => pageHead(screenTitles["referrals"]),
  validateSearch: validateDemoSearch,
  component: ScreenPage,
});
function ScreenPage() {
  return <AppScreen screen="referrals" />;
}
