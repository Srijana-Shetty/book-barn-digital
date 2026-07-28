import { createFileRoute } from "@tanstack/react-router";
import { Compass, Eye, Gem } from "lucide-react";

import { PageHero, SiteLayout } from "@/components/layout/SiteLayout";
import { AboutSection } from "@/components/sections/AboutSection";
import { WhyChooseUs } from "@/components/sections/WhyChooseUs";
import { Stagger, StaggerItem } from "@/components/motion/Reveal";
import { SectionHeading } from "@/components/ui/section-heading";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About The Book Barn | Emerald Enterprises, Bangalore" },
      {
        name: "description",
        content:
          "The story, mission and values behind The Book Barn — a Kannur, Bangalore bookstore serving readers, schools and institutions since day one.",
      },
      { property: "og:title", content: "About The Book Barn" },
      {
        property: "og:description",
        content: "Our story, mission, vision and the values behind Emerald Enterprises' bookstore.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AboutPage,
});

const pillars = [
  {
    icon: Compass,
    title: "Our Mission",
    body: "To make quality books and learning materials easy to find, fairly priced and genuinely useful for every student, parent and institution we serve.",
  },
  {
    icon: Eye,
    title: "Our Vision",
    body: "To grow into Bangalore's most trusted knowledge partner — a bookstore, print shop and library builder under one roof, online and offline.",
  },
  {
    icon: Gem,
    title: "Our Values",
    body: "Genuine products, honest pricing, patient guidance and service that treats a single storybook with the same care as a full library order.",
  },
];

function AboutPage() {
  return (
    <SiteLayout>
      <PageHero
        eyebrow="About Us"
        title="More Than a Bookstore"
        description="A neighbourhood store on Hennur Bagalur Main Road that grew into a complete books, stationery, printing and library partner."
      />
      <AboutSection showCta={false} />

      <section className="section-padding bg-surface">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="What Drives Us"
            title="Mission, vision and the values we hold to"
          />
          <Stagger className="mt-14 grid gap-6 md:grid-cols-3">
            {pillars.map((p) => (
              <StaggerItem key={p.title}>
                <article className="card-lift group h-full rounded-3xl border border-border bg-card p-8 shadow-[var(--shadow-soft)]">
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-accent text-primary transition-transform duration-500 group-hover:rotate-6">
                    <p.icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-6 font-display text-xl font-semibold">{p.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{p.body}</p>
                </article>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      <WhyChooseUs />
    </SiteLayout>
  );
}
