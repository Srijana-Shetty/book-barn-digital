import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import aboutImage from "@/assets/about-store.jpg";
import storeFront from "@/assets/store-front.png.asset.json";
import { Reveal } from "@/components/motion/Reveal";
import { Button } from "@/components/ui/button";
import { useSiteContent } from "@/hooks/use-site-content";

const stats = [
  { value: "12+", label: "Services under one roof" },
  { value: "1000s", label: "Titles sourced on request" },
  { value: "Schools", label: "Trusted for library setup" },
];

export function AboutSection({ showCta = true }: { showCta?: boolean }) {
  const { business } = useSiteContent();

  return (
    <section className="section-padding bg-gradient-cream">
      <div className="mx-auto grid max-w-7xl items-center gap-14 px-4 sm:px-6 lg:grid-cols-2 lg:gap-20 lg:px-8">
        <Reveal variant="scale" className="relative">
          <div className="group overflow-hidden rounded-3xl shadow-[var(--shadow-card)]">
            <img
              src={storeFront.url}
              alt="Shelves of children's books, activity books and academic titles inside The Book Barn"
              loading="lazy"
              width={1360}
              height={1020}
              className="h-full w-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-105"
            />
          </div>
          <div className="absolute -bottom-8 -right-2 hidden w-44 overflow-hidden rounded-2xl border-4 border-background shadow-[var(--shadow-lift)] sm:block lg:-right-8 lg:w-56">
            <img
              src={aboutImage}
              alt="Aisle of neatly arranged books"
              loading="lazy"
              width={1200}
              height={1400}
              className="h-full w-full object-cover"
            />
          </div>
        </Reveal>

        <div>
          <Reveal>
            <p className="eyebrow mb-4">About Us</p>
            <h2 className="font-display text-3xl leading-[1.15] font-semibold text-balance sm:text-4xl md:text-[2.6rem]">
              A neighbourhood bookstore built for readers, schools and workplaces
            </h2>
          </Reveal>

          <Reveal delay={0.1}>
            <p className="mt-6 leading-relaxed text-muted-foreground">{business.description}</p>
            <p className="mt-4 leading-relaxed text-muted-foreground">
              What began as a shop for school books on Hennur Bagalur Main Road has grown into a
              complete knowledge partner — supplying academic and story books, running printing and
              Xerox services, organising book fairs, and setting up libraries end to end for schools
              and institutions across Bangalore.
            </p>
          </Reveal>

          <Reveal delay={0.18}>
            <dl className="mt-10 grid grid-cols-3 gap-4">
              {stats.map((s) => (
                <div
                  key={s.label}
                  className="card-lift rounded-2xl border border-border bg-card p-4 text-center shadow-[var(--shadow-soft)]"
                >
                  <dt className="sr-only">{s.label}</dt>
                  <dd>
                    <span className="block font-display text-2xl font-semibold text-primary">{s.value}</span>
                    <span className="mt-1 block text-[0.7rem] leading-snug text-muted-foreground">
                      {s.label}
                    </span>
                  </dd>
                </div>
              ))}
            </dl>
          </Reveal>

          {showCta ? (
            <Reveal delay={0.24}>
              <Button asChild className="mt-10">
                <Link to="/about">
                  Our Story <ArrowRight />
                </Link>
              </Button>
            </Reveal>
          ) : null}
        </div>
      </div>
    </section>
  );
}
