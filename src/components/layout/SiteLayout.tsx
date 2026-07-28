import type { ReactNode } from "react";

import { FloatingActions } from "@/components/layout/FloatingActions";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";

export function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <Navbar />
      <main id="main" className="flex-1">
        {children}
      </main>
      <Footer />
      <FloatingActions />
    </div>
  );
}

/** Compact hero used by every inner page, keeps the nav readable on scroll-top. */
export function PageHero({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description?: string;
}) {
  return (
    <section className="bg-gradient-emerald pt-32 pb-16 md:pt-40 md:pb-24">
      <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
        <p className="eyebrow mb-4 text-gold">{eyebrow}</p>
        <h1 className="font-display text-4xl leading-[1.1] font-semibold text-balance text-primary-foreground md:text-5xl">
          {title}
        </h1>
        {description ? (
          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-pretty text-primary-foreground/75">
            {description}
          </p>
        ) : null}
      </div>
    </section>
  );
}
