import { Link } from "@tanstack/react-router";
import { ArrowRight, Check } from "lucide-react";

import { Reveal } from "@/components/motion/Reveal";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type FeatureSplitProps = {
  eyebrow: string;
  title: string;
  description: string;
  points: string[];
  image: string;
  imageAlt: string;
  reverse?: boolean;
  cta?: { label: string; to: string };
  tone?: "surface" | "cream";
};

export function FeatureSplit({
  eyebrow,
  title,
  description,
  points,
  image,
  imageAlt,
  reverse = false,
  cta,
  tone = "cream",
}: FeatureSplitProps) {
  return (
    <section className={cn("section-padding", tone === "cream" ? "bg-background" : "bg-surface")}>
      <div className="mx-auto grid max-w-7xl items-center gap-14 px-4 sm:px-6 lg:grid-cols-2 lg:gap-20 lg:px-8">
        <Reveal variant="scale" className={cn(reverse && "lg:order-2")}>
          <div className="group overflow-hidden rounded-3xl shadow-[var(--shadow-card)]">
            <img
              src={image}
              alt={imageAlt}
              loading="lazy"
              width={1400}
              height={1000}
              className="h-full w-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-105"
            />
          </div>
        </Reveal>

        <div className={cn(reverse && "lg:order-1")}>
          <Reveal>
            <p className="eyebrow mb-4">{eyebrow}</p>
            <h2 className="font-display text-3xl leading-[1.15] font-semibold text-balance sm:text-4xl">
              {title}
            </h2>
            <p className="mt-5 leading-relaxed text-muted-foreground">{description}</p>
          </Reveal>

          <Reveal delay={0.12}>
            <ul className="mt-8 grid gap-3 sm:grid-cols-2">
              {points.map((point) => (
                <li
                  key={point}
                  className="flex items-start gap-3 rounded-2xl border border-border bg-card p-4 text-sm shadow-[var(--shadow-soft)] transition-colors hover:border-primary/40"
                >
                  <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
                    <Check className="h-3 w-3" />
                  </span>
                  <span className="min-w-0">{point}</span>
                </li>
              ))}
            </ul>
          </Reveal>

          {cta ? (
            <Reveal delay={0.2}>
              <Button asChild className="mt-9">
                <Link to={cta.to}>
                  {cta.label} <ArrowRight />
                </Link>
              </Button>
            </Reveal>
          ) : null}
        </div>
      </div>
    </section>
  );
}
