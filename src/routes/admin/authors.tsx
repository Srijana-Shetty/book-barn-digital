import { createFileRoute } from "@tanstack/react-router";

import { SimpleCrud } from "@/components/admin/SimpleCrud";

export const Route = createFileRoute("/admin/authors")({
  head: () => ({
    meta: [
      { title: "Authors | Book Barn Admin" },
      { name: "description", content: "Manage authors listed in The Book Barn catalogue." },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: () => (
    <SimpleCrud
      table="authors"
      title="Authors"
      description="Writers featured across your catalogue"
      singular="Author"
      titleField="name"
      imageField="image_url"
      fields={[
        { name: "name", label: "Name", required: true, placeholder: "Ruskin Bond" },
        { name: "bio", label: "Biography", type: "textarea" },
        { name: "image_url", label: "Author photo", type: "image" },
      ]}
    />
  ),
});
