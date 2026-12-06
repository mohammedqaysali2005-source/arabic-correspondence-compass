import { createFileRoute } from "@tanstack/react-router";
import { Dashboard } from "@/components/tarassul/dashboard";
import { pageHead } from "@/data/navigation";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => pageHead("لوحة القيادة"),
  component: Dashboard,
});
