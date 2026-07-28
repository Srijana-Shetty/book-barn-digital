import { useEffect, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, Phone, Search, ShieldCheck, X } from "lucide-react";

import { Logo } from "@/components/brand/Logo";
import { Button } from "@/components/ui/button";
import { useRoles, useSession } from "@/hooks/use-auth";
import { useCatalogueEnabled } from "@/hooks/use-catalogue";
import { useSiteContent } from "@/hooks/use-site-content";
import { NAV_LINKS, telHref } from "@/lib/site-config";
import { cn } from "@/lib/utils";

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { business, contact } = useSiteContent();
  const { enabled: catalogueEnabled } = useCatalogueEnabled();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { user } = useSession();
  const { canManageContent } = useRoles(user?.id);
  const accountTo = canManageContent ? "/admin" : user ? "/account" : "/auth";
  const accountLabel = canManageContent ? "Admin dashboard" : user ? "My account" : "Admin login";


  const isHome = pathname === "/";
  const solid = scrolled || !isHome || open;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  const links = catalogueEnabled
    ? [...NAV_LINKS.slice(0, 3), { label: "Books", to: "/books" as const }, ...NAV_LINKS.slice(3)]
    : NAV_LINKS;

  return (
    <motion.header
      initial={{ opacity: 0, y: -16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-500",
        solid ? "glass-nav-emerald shadow-[var(--shadow-soft)]" : "bg-transparent",
      )}
    >
      <nav
        aria-label="Primary"
        className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-4 py-3 sm:px-6 lg:px-8"
      >
        <Link to="/" className="group min-w-0" aria-label={`${business.name} home`}>
          <Logo logoUrl={business.logo_url} name={business.name} company={business.company} tone="light" />
        </Link>

        <div className="flex items-center gap-1">
          <ul className="mr-2 hidden items-center gap-7 lg:flex">
            {links.map((link) => (
              <li key={link.to}>
                <Link
                  to={link.to}
                  data-active={pathname === link.to}
                  className="nav-underline font-button text-[0.82rem] font-medium tracking-wide text-primary-foreground/85 transition-colors hover:text-primary-foreground data-[active=true]:text-gold"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>

          <Button
            variant="ghost"
            size="icon"
            disabled={!catalogueEnabled}
            aria-label={catalogueEnabled ? "Search books" : "Search will be available once books are added"}
            title={catalogueEnabled ? "Search books" : "Search available once books are added"}
            asChild={catalogueEnabled}
            className="hidden text-primary-foreground hover:bg-primary-foreground/12 hover:text-gold sm:inline-flex"
          >
            {catalogueEnabled ? (
              <Link to="/books">
                <Search />
              </Link>
            ) : (
              <Search />
            )}
          </Button>

          <Button variant="gold" size="sm" asChild className="hidden md:inline-flex">
            <a href={telHref(contact.phones[0])}>
              <Phone />
              Call Now
            </a>
          </Button>

          <Button
            variant="ghost"
            size="icon"
            asChild
            className="hidden text-primary-foreground/80 hover:bg-primary-foreground/12 hover:text-gold lg:inline-flex"
          >
            <Link to={accountTo} aria-label={accountLabel} title={accountLabel}>
              <ShieldCheck />
            </Link>

          </Button>

          <Button
            variant="ghost"
            size="icon"
            className="text-primary-foreground hover:bg-primary-foreground/12 lg:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
          >
            {open ? <X /> : <Menu />}
          </Button>
        </div>
      </nav>

      <AnimatePresence>
        {open ? (
          <motion.div
            id="mobile-nav"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-primary-foreground/12 lg:hidden"
          >
            <ul className="space-y-1 px-4 pt-3 pb-5 sm:px-6">
              {links.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="font-button block rounded-xl px-3 py-3 text-sm text-primary-foreground/90 transition-colors hover:bg-primary-foreground/10 hover:text-gold"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
              <li className="flex flex-col gap-2 pt-3 sm:flex-row">
                <Button variant="gold" size="sm" asChild className="w-full sm:flex-1">
                  <a href={telHref(contact.phones[0])}>
                    <Phone /> Call Now
                  </a>
                </Button>
                <Button variant="onDark" size="sm" asChild className="w-full sm:flex-1">
                  <Link to={accountTo}>{accountLabel}</Link>
                </Button>
              </li>

            </ul>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </motion.header>
  );
}
