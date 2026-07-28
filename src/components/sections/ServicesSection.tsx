import * as Icons from "lucide-react";
import { BookOpen } from "lucide-react";

import { Stagger, StaggerItem } from "@/components/motion/Reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { Skeleton } from "@/components/ui/skeleton";
import { useServices } from "@/hooks/use-site-content";

function ServiceIcon({ name }: { name: string }) {
  const Icon = (Icons as unknown as Record<string, typeof BookOpen>)[name] ?? BookOpen;
  return <Icon className="h-6 w-6" />;
}

export function ServicesSection({
  limit,
  eyebrow = "What We Offer",
  title = "Everything a reader, school or office needs",
  description = "Twelve specialised services, delivered with the care of a neighbourhood bookstore and the reliability of a professional supplier.",
}: {
  limit?: number;
  eyebrow?: string;
  title?: string;
  description?: string;
}) {
  const { services, isLoading } = useServices();
  const list = limit ? services.slice(0, limit) : services;

  return (
    <section className="section-padding bg-surface">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading eyebrow={eyebrow} title={title} description={description} />

        {isLoading && services.length === 0 ? (
          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-52 rounded-3xl" />
            ))}
          </div>
        ) : (
          <Stagger className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((service) => (
              <StaggerItem key={service.slug}>
                <article className="card-lift group h-full cursor-pointer rounded-3xl border border-border bg-card p-7 shadow-[var(--shadow-soft)] hover:scale-[1.03]">
                  <span className="grid h-13 w-13 place-items-center rounded-2xl bg-accent p-3 text-primary transition-transform duration-500 group-hover:rotate-6 group-hover:bg-primary group-hover:text-primary-foreground">
                    <ServiceIcon name={service.icon} />
                  </span>
                  <h3 className="mt-6 font-display text-xl font-semibold">{service.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    {service.description}
                  </p>
                </article>
              </StaggerItem>
            ))}
          </Stagger>
        )}
      </div>
    </section>
  );
}
