import { Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { ArrowRight, BookOpen } from "lucide-react";

import heroImage from "@/assets/hero-bookstore.jpg";
import { Button } from "@/components/ui/button";
import { useHero, useSiteContent } from "@/hooks/use-site-content";

export function Hero() {
  const hero = useHero();
  const { business } = useSiteContent();

  return (
    <section className="relative isolate flex min-h-[92dvh] items-center overflow-hidden">
      <motion.img
        src={hero.image_url ?? heroImage}
        alt="Warm, book-lined interior of The Book Barn"
        width={1920}
        height={1280}
        fetchPriority="high"
        className="absolute inset-0 -z-20 h-full w-full object-cover"
        initial={{ scale: 1.1 }}
        animate={{ scale: 1 }}
        transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
      />
      <div
        className="absolute inset-0 -z-10"
        style={{
          background: `linear-gradient(105deg, oklch(0.385 0.083 167 / ${hero.overlay_opacity ?? 0.6}) 12%, oklch(0.245 0 0 / 0.55) 60%, oklch(0.245 0 0 / 0.35) 100%)`,
        }}
        aria-hidden
      />

      <div className="mx-auto w-full max-w-7xl px-4 pt-32 pb-20 sm:px-6 lg:px-8">
        <motion.div
          className="max-w-3xl"
          initial="hidden"
          animate="show"
          variants={{ hidden: {}, show: { transition: { staggerChildren: 0.12, delayChildren: 0.15 } } }}
        >
          {[
            <span
              key="eyebrow"
              className="font-button inline-flex items-center gap-2 rounded-full border border-primary-foreground/25 bg-primary-foreground/8 px-4 py-1.5 text-[0.68rem] font-semibold tracking-[0.22em] text-gold uppercase backdrop-blur-sm"
            >
              <BookOpen className="h-3.5 w-3.5" />
              {business.company}
            </span>,
            <h1
              key="title"
              className="mt-7 font-display text-4xl leading-[1.05] font-semibold text-balance text-primary-foreground sm:text-6xl lg:text-7xl"
            >
              {hero.heading}
            </h1>,
            <p
              key="sub"
              className="mt-6 max-w-2xl text-base leading-relaxed text-pretty text-primary-foreground/80 sm:text-lg"
            >
              {hero.subheading}
            </p>,
            <div key="cta" className="mt-10 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-4">
              <Button variant="hero" size="lg" asChild className="w-full sm:w-auto">
                <Link to={hero.primary_href ?? "/services"}>
                  {hero.primary_label ?? "Explore Services"}
                  <ArrowRight className="transition-transform group-hover:translate-x-1" />
                </Link>
              </Button>
              <Button variant="onDark" size="lg" asChild className="w-full sm:w-auto">
                <Link to={hero.secondary_href ?? "/contact"}>{hero.secondary_label ?? "Contact Us"}</Link>
              </Button>

            </div>,
          ].map((child, i) => (
            <motion.div
              key={i}
              variants={{
                hidden: { opacity: 0, y: 26 },
                show: { opacity: 1, y: 0, transition: { duration: 0.75, ease: [0.22, 1, 0.36, 1] } },
              }}
            >
              {child}
            </motion.div>
          ))}
        </motion.div>
      </div>

      <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-background to-transparent" aria-hidden />
    </section>
  );
}
