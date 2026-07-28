import { createFileRoute } from "@tanstack/react-router";

import { PageHero, SiteLayout } from "@/components/layout/SiteLayout";
import { ContactSection } from "@/components/sections/ContactSection";
import { Reveal } from "@/components/motion/Reveal";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { SectionHeading } from "@/components/ui/section-heading";
import { useFaq } from "@/hooks/use-site-content";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact The Book Barn | Kannur, Hennur Bagalur Road, Bangalore" },
      {
        name: "description",
        content:
          "Visit The Book Barn at Shop No. 6, Hennur Bagalur Main Road, Kannur, Bangalore 560077. Call +91 96117 72177 or message us on WhatsApp.",
      },
      { property: "og:title", content: "Contact The Book Barn" },
      {
        property: "og:description",
        content: "Address, phone numbers, business hours, map and contact form for The Book Barn, Bangalore.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ContactPage,
});

function ContactPage() {
  const { data: faqs } = useFaq();

  return (
    <SiteLayout>
      <PageHero
        eyebrow="Contact"
        title="Come say hello"
        description="Shop No. 6, Hennur Bagalur Main Road, next to Sriram Luxor Apartments, Kannur, Bangalore 560077."
      />
      <ContactSection />

      {faqs && faqs.length ? (
        <section className="section-padding bg-surface">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
            <SectionHeading eyebrow="FAQ" title="Questions we're asked often" />
            <Reveal delay={0.1} className="mt-10">
              <Accordion type="single" collapsible className="space-y-3">
                {faqs.map((f) => (
                  <AccordionItem
                    key={f.id}
                    value={f.id}
                    className="rounded-2xl border border-border bg-card px-5 shadow-[var(--shadow-soft)]"
                  >
                    <AccordionTrigger className="text-left font-display text-base font-semibold hover:no-underline">
                      {f.question}
                    </AccordionTrigger>
                    <AccordionContent className="text-sm leading-relaxed text-muted-foreground">
                      {f.answer}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </Reveal>
          </div>
        </section>
      ) : null}
    </SiteLayout>
  );
}
