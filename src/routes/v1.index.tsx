import { createFileRoute } from "@tanstack/react-router";
import { EditorialHome } from "@/components/EditorialHome";

export const Route = createFileRoute("/v1/")({
  head: () => ({ meta: [{ title: "Aman Mathur — Variant 1" }, { name: "description", content: "A personal corner of the internet, currently under construction." }] }),
  component: V1,
});

function V1() {
  return <div className="theme-original"><EditorialHome /></div>;
}
