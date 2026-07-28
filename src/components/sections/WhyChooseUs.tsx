import { BadgeCheck, Clock, HeartHandshake, IndianRupee, Library, School } from "lucide-react";

import { Stagger, StaggerItem } from "@/components/motion/Reveal";
import { SectionHeading } from "@/components/ui/section-heading";

const reasons = [
  {
    icon: BadgeCheck,
    title: "Genuine Products",
    description: "Every title and supply is sourced directly from authorised publishers and brands.",
  },
  {
    icon: IndianRupee,
    title: "Affordable Pricing",
    description: "Fair, transparent pricing with special rates for schools and bulk requirements.",
  },
  {
    icon: HeartHandshake,
    title: "Experienced Team",
    description: "Years of hands-on experience helping parents, students and institutions choose well.",
  },
  {
    icon: Clock,
    title: "Fast Service",
    description: "Same-day printing and Xerox, quick sourcing and dependable delivery timelines.",
  },
  {
    icon: Library,
    title: "Library Solutions",
    description: "Complete setup — shelving, cataloguing, curation and periodic restocking.",
  },
  {
    icon: School,
    title: "Trusted by Schools",
    description: "A preferred partner for book fairs, exhibitions and academic supply across Bangalore.",
  },
];

export function WhyChooseUs() {
  return (
    <section className="section-padding bg-gradient-emerald">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          tone="light"
          eyebrow="Why Choose Us"
          title="Reasons families and institutions keep coming back"
          description="We treat every requirement — a single storybook or an entire school library — with the same attention."
        />

        <Stagger className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {reasons.map((r) => (
            <StaggerItem key={r.title}>
              <article className="card-lift group h-full rounded-3xl border border-primary-foreground/15 bg-primary-foreground/8 p-7 backdrop-blur-sm hover:border-gold/60">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gold/15 text-gold transition-transform duration-500 group-hover:scale-110 group-hover:rotate-6">
                  <r.icon className="h-5 w-5" />
                </span>
                <h3 className="mt-6 font-display text-xl font-semibold text-primary-foreground">
                  {r.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-primary-foreground/72">{r.description}</p>
              </article>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
