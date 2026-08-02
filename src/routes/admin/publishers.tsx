import { createFileRoute } from "@tanstack/react-router";

import { SimpleCrud } from "@/components/admin/SimpleCrud";

export const Route = createFileRoute("/admin/publishers")({
  head: () => ({
    meta: [
      { title: "Publishers | Book Barn Admin" },
      { name: "description", content: "Manage publishers supplying The Book Barn." },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: () => (
    <SimpleCrud
      table="publishers"
      title="Publishers"
      description="Houses and imprints you stock"
      singular="Publisher"
      titleField="name"
      fields={[
        { name: "name", label: "Name", required: true, placeholder: "Penguin India" },
        { name: "website", label: "Website", placeholder: "https://…" },
      ]}
    />
  ),
});
