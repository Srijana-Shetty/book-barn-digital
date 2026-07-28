import { createFileRoute } from "@tanstack/react-router";

import printingImg from "@/assets/printing.jpg";
import officeImg from "@/assets/office-supplies.jpg";
import { PageHero, SiteLayout } from "@/components/layout/SiteLayout";
import { ContactSection } from "@/components/sections/ContactSection";
import { FeatureSplit } from "@/components/sections/FeatureSplit";
import { Stagger, StaggerItem } from "@/components/motion/Reveal";
import { SectionHeading } from "@/components/ui/section-heading";

export const Route = createFileRoute("/printing")({
  head: () => ({
    meta: [
      { title: "Printing & Xerox Services in Kannur, Bangalore | The Book Barn" },
      {
        name: "description",
        content:
          "Colour and black & white printing, photocopy, binding, lamination, project printing and poster printing at The Book Barn, Hennur Bagalur Main Road, Bangalore.",
      },
      { property: "og:title", content: "Printing & Xerox | The Book Barn" },
      {
        property: "og:description",
        content: "Printing, photocopy, binding, lamination, project and poster printing with fast turnaround.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PrintingPage,
});

const offerings = [
  { title: "Printing", body: "Crisp colour and black & white printing on a range of paper stocks and sizes." },
  { title: "Photocopy / Xerox", body: "High-volume photocopying with same-day turnaround for bulk jobs." },
  { title: "Binding", body: "Spiral, comb and hard binding for projects, reports and dissertations." },
  { title: "Lamination", body: "Protective lamination for certificates, ID cards, charts and notices." },
  { title: "Project Printing", body: "Complete student project printing, formatted, bound and ready to submit." },
  { title: "Poster Printing", body: "Large-format posters and charts for classrooms, events and exhibitions." },
];

function PrintingPage() {
  return (
    <SiteLayout>
      <PageHero
        eyebrow="Printing & Xerox"
        title="A full print shop inside your bookstore"
        description="Walk in with a file or a stack of pages and walk out with clean, professional output."
      />

      <section className="section-padding bg-background">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="What We Print"
            title="Every day print requirements, handled properly"
            description="Students, parents, schools and neighbourhood offices rely on our counter for quick, dependable work."
          />
          <Stagger className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {offerings.map((o) => (
              <StaggerItem key={o.title}>
                <article className="card-lift h-full rounded-3xl border border-border bg-card p-7 shadow-[var(--shadow-soft)] hover:scale-[1.03]">
                  <h3 className="font-display text-xl font-semibold">{o.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{o.body}</p>
                </article>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      <FeatureSplit
        eyebrow="Bulk & Institutional"
        title="Volume printing for schools and offices"
        description="Circulars, question papers, worksheets, letterheads and forms — printed to schedule, delivered on time, priced for volume."
        points={["Question papers", "Worksheets & circulars", "Letterheads & forms", "Event collateral"]}
        image={printingImg}
        imageAlt="Professional printer producing high quality colour output"
        tone="surface"
      />

      <FeatureSplit
        eyebrow="Office Supplies"
        title="Stationery and paper, always in stock"
        description="Restock your office or classroom in a single visit — files, paper reams, pens, registers and everyday essentials."
        points={["Paper & reams", "Files & folders", "Writing instruments", "Registers & notebooks"]}
        image={officeImg}
        imageAlt="Neatly arranged office stationery on a desk"
        reverse
      />

      <ContactSection />
    </SiteLayout>
  );
}
