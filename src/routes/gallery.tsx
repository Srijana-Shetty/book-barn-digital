import { createFileRoute } from "@tanstack/react-router";

import { PageHero, SiteLayout } from "@/components/layout/SiteLayout";
import { GallerySection } from "@/components/sections/GallerySection";

export const Route = createFileRoute("/gallery")({
  head: () => ({
    meta: [
      { title: "Gallery | Inside The Book Barn, Bangalore" },
      {
        name: "description",
        content:
          "Photos of The Book Barn store, shelves, printing counter, school supplies and libraries we have set up in Bangalore.",
      },
      { property: "og:title", content: "Gallery | The Book Barn" },
      { property: "og:description", content: "A look inside our store, services and completed library projects." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: GalleryPage,
});

function GalleryPage() {
  return (
    <SiteLayout>
      <PageHero
        eyebrow="Gallery"
        title="Our store, our work"
        description="Shelves, services and spaces — a glimpse of what we do every day."
      />
      <GallerySection />
    </SiteLayout>
  );
}
