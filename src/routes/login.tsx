import { createFileRoute } from "@tanstack/react-router";
import { Login } from "@/components/tarassul/account";
import { pageHead } from "@/data/navigation";
export const Route = createFileRoute("/login")({
  head: () => pageHead("تسجيل الدخول التجريبي"),
  component: Login,
});
