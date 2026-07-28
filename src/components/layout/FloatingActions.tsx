import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUp, MessageCircle, Phone } from "lucide-react";

import { useSiteContent } from "@/hooks/use-site-content";
import { telHref, waHref } from "@/lib/site-config";

export function FloatingActions() {
  const { contact } = useSiteContent();
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 600);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="fixed right-4 bottom-4 z-40 flex flex-col items-end gap-3 sm:right-6 sm:bottom-6">
      <AnimatePresence>
        {showTop ? (
          <motion.button
            key="top"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            aria-label="Back to top"
            className="grid h-11 w-11 cursor-pointer place-items-center rounded-full border border-border bg-card text-primary shadow-[var(--shadow-card)] transition-transform hover:-translate-y-0.5"
          >
            <ArrowUp className="h-4 w-4" />
          </motion.button>
        ) : null}
      </AnimatePresence>

      <a
        href={telHref(contact.phones[0])}
        aria-label="Call The Book Barn"
        className="grid h-12 w-12 place-items-center rounded-full bg-primary text-primary-foreground shadow-[var(--shadow-glow)] transition-transform hover:-translate-y-0.5 hover:bg-primary-deep"
      >
        <Phone className="h-5 w-5" />
      </a>
      <a
        href={waHref(contact.whatsapp)}
        target="_blank"
        rel="noreferrer noopener"
        aria-label="Chat on WhatsApp"
        className="grid h-12 w-12 place-items-center rounded-full bg-gold text-foreground shadow-[var(--shadow-card)] transition-transform hover:-translate-y-0.5 hover:brightness-105"
      >
        <MessageCircle className="h-5 w-5" />
      </a>
    </div>
  );
}
