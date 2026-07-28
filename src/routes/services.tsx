import { createFileRoute } from "@tanstack/react-router";

import { PageHero, SiteLayout } from "@/components/layout/SiteLayout";
import { ContactSection } from "@/components/sections/ContactSection";
import { ServicesSection } from "@/components/sections/ServicesSection";
import { WhyChooseUs } from "@/components/sections/WhyChooseUs";

export const Route = createFileRoute("/services")({
  head: () => ({
    meta: [
      { title: "Services | Books, Supplies, Printing & Library Setup — The Book Barn" },
      {
        name: "description",
        content:
          "Academic, story, competitive, activity and STEAM books, school & office supplies, printing, Xerox, book fairs, exhibitions and library setup in Bangalore.",
      },
      { property: "og:title", content: "Services | The Book Barn" },
      {
        property: "og:description",
        content: "Twelve specialised services for readers, schools, institutions and offices.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ServicesPage,
});

function ServicesPage() {
  return (
    <SiteLayout>
      <PageHero
        eyebrow="Our Services"
        title="Twelve services, one trusted address"
        description="Everything a reader, school, institution or office needs — sourced, printed and delivered by one team."
      />
      <ServicesSection
        eyebrow="Full Range"
        title="What we do"
        description="Tell us your requirement and we'll source, print or set it up for you."
      />
      <WhyChooseUs />
      <ContactSection />
    </SiteLayout>
  );
}
