import { createFileRoute } from "@tanstack/react-router";

import { SimpleCrud } from "@/components/admin/SimpleCrud";

export const Route = createFileRoute("/admin/categories")({
  head: () => ({
    meta: [
      { title: "Categories | Book Barn Admin" },
      { name: "description", content: "Manage book categories for The Book Barn catalogue." },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: () => (
    <SimpleCrud
      table="categories"
      title="Categories"
      description="Group books so shoppers can browse by subject"
      singular="Category"
      titleField="name"
      imageField="image_url"
      slugFrom="name"
      fields={[
        { name: "name", label: "Name", required: true, placeholder: "Children's books" },
        { name: "description", label: "Description", type: "textarea" },
        { name: "image_url", label: "Category image", type: "image" },
      ]}
    />
  ),
});
