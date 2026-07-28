import { createFileRoute } from "@tanstack/react-router";
import { Building2, GraduationCap, Landmark, School } from "lucide-react";

import libraryImg from "@/assets/library-setup.jpg";
import studentsImg from "@/assets/students-reading.jpg";
import { PageHero, SiteLayout } from "@/components/layout/SiteLayout";
import { ContactSection } from "@/components/sections/ContactSection";
import { FeatureSplit } from "@/components/sections/FeatureSplit";
import { Stagger, StaggerItem } from "@/components/motion/Reveal";
import { SectionHeading } from "@/components/ui/section-heading";

export const Route = createFileRoute("/library-setup")({
  head: () => ({
    meta: [
      { title: "Library Setup for Schools & Institutions | The Book Barn, Bangalore" },
      {
        name: "description",
        content:
          "End-to-end library setup for schools, colleges, institutions and corporates in Bangalore — planning, curation, cataloguing, shelving and restocking.",
      },
      { property: "og:title", content: "Library Setup Services | The Book Barn" },
      {
        property: "og:description",
        content: "Complete library planning, curation and cataloguing for schools, colleges and organisations.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LibrarySetupPage,
});

const audiences = [
  { icon: School, title: "School Libraries", body: "Age-appropriate curation from picture books to reference sets, mapped to your curriculum." },
  { icon: GraduationCap, title: "College Libraries", body: "Subject-wise academic and reference collections with periodicals and competitive material." },
  { icon: Landmark, title: "Institution Libraries", body: "Training centres, coaching institutes and NGOs — collections designed around your learners." },
  { icon: Building2, title: "Corporate Libraries", body: "Reading corners and knowledge shelves that make workplaces genuinely inviting." },
];

const steps = [
  { n: "01", title: "Consultation", body: "We understand your space, learners, budget and curriculum." },
  { n: "02", title: "Planning", body: "Shelving layout, category plan and a curated title list for approval." },
  { n: "03", title: "Supply & Setup", body: "Books sourced, labelled, catalogued and arranged on site." },
  { n: "04", title: "Ongoing Support", body: "Periodic restocking, new arrivals and replacements as you grow." },
];

function LibrarySetupPage() {
  return (
    <SiteLayout>
      <PageHero
        eyebrow="Library Setup"
        title="Libraries designed to actually be used"
        description="From an empty room to a fully catalogued, well-loved library — we handle every step."
      />

      <section className="section-padding bg-background">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading eyebrow="Who We Serve" title="Built for every kind of institution" />
          <Stagger className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {audiences.map((a) => (
              <StaggerItem key={a.title}>
                <article className="card-lift group h-full rounded-3xl border border-border bg-card p-7 shadow-[var(--shadow-soft)] hover:scale-[1.03]">
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-accent text-primary transition-transform duration-500 group-hover:rotate-6">
                    <a.icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-6 font-display text-lg font-semibold">{a.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{a.body}</p>
                </article>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      <FeatureSplit
        eyebrow="Our Process"
        title="A clear, four-step setup"
        description="No guesswork and no surprises — you approve the plan and the title list before a single book is ordered."
        points={steps.map((s) => `${s.n} · ${s.title} — ${s.body}`)}
        image={libraryImg}
        imageAlt="A completed school library with shelving and reading tables"
        tone="surface"
      />

      <FeatureSplit
        eyebrow="Book Fairs & Exhibitions"
        title="Bring the bookstore to your campus"
        description="We organise on-site book fairs and curated exhibitions that get students excited about reading — stalls, stock, staff and setup included."
        points={["On-campus book fairs", "Curated exhibitions", "Reading-culture programmes", "Special institutional pricing"]}
        image={studentsImg}
        imageAlt="Children reading together in a school reading corner"
        reverse
      />

      <ContactSection />
    </SiteLayout>
  );
}
