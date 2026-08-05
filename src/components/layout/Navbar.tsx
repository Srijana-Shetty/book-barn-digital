import { useEffect, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import {
  Menu,
  Phone,
  Search,
  User,
  X,
  Heart,
  ShoppingCart,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";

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
  const accountLabel = canManageContent ? "Admin dashboard" : user ? "My account" : "User login";
  const { totalItems } = useCart();
  const { wishlist } = useWishlist();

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
        "fixed inset-x-0 top-0 z-50 bg-emerald-800 transition-shadow duration-500",
        scrolled ? "shadow-[var(--shadow-soft)]" : "shadow-none",
      )}
    >
      <nav
        aria-label="Primary"
        className="mx-auto grid max-w-7xl grid-cols-[auto_1fr_auto] items-center gap-2 px-3 py-3 sm:px-6 sm:py-4"
      >
        {/* Left: hamburger menu toggle */}
        <div className="flex justify-start">
          <Button
            variant="ghost"
            size="icon"
            className="text-primary-foreground hover:bg-primary-foreground/12 hover:text-gold"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </Button>
        </div>

        {/* Centre: logo — takes the remaining flexible space so it never gets squeezed */}
        <div className="flex min-w-0 justify-center px-1">
          <Link to="/" aria-label={`${business.name} home`} className="min-w-0">
            <Logo
              logoUrl={business.logo_url}
              name={business.name}
              company={business.company}
              tone="light"
            />
          </Link>
        </div>

        {/* Right: icon actions */}
        <div className="flex items-center justify-end gap-0.5 sm:gap-2">
          {/* Wishlist — only shown once the catalogue has published books */}
          {catalogueEnabled && (
            <Button
              variant="ghost"
              size="icon"
              asChild
              className="relative text-primary-foreground hover:bg-primary-foreground/12 hover:text-gold"
            >
              <Link to="/wishlist" aria-label="Wishlist">
                <Heart className="h-5 w-5" />
                {wishlist.length > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">
                    {wishlist.length}
                  </span>
                )}
              </Link>
            </Button>
          )}

          {/* Cart — only shown once the catalogue has published books */}
          {catalogueEnabled && (
            <Button
              variant="ghost"
              size="icon"
              asChild
              className="relative text-primary-foreground hover:bg-primary-foreground/12 hover:text-gold"
            >
              <Link to="/cart" aria-label="Cart">
                <ShoppingCart className="h-5 w-5" />
                {totalItems > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-600 text-[10px] font-bold text-white">
                    {totalItems}
                  </span>
                )}
              </Link>
            </Button>
          )}

          {/* Search — hidden on phones and when catalogue is empty */}
          {catalogueEnabled && (
            <Button
              variant="ghost"
              size="icon"
              className="hidden text-primary-foreground hover:bg-primary-foreground/12 hover:text-gold sm:inline-flex"
              asChild
            >
              <Link to="/books" aria-label="Search books">
                <Search className="h-5 w-5" />
              </Link>
            </Button>
          )}

          {/* Call — hidden below md, reachable via mobile menu instead */}
          <Button
            variant="ghost"
            size="icon"
            asChild
            className="hidden text-primary-foreground hover:bg-primary-foreground/12 hover:text-gold md:inline-flex"
          >
            <a href={telHref(contact.phones[0])} aria-label="Call us">
              <Phone className="h-5 w-5" />
            </a>
          </Button>

          {/* User / Account login — hidden below md, reachable via mobile menu instead */}
          <Button
            variant="ghost"
            size="icon"
            asChild
            className="hidden text-primary-foreground hover:bg-primary-foreground/12 hover:text-gold md:inline-flex"
          >
            <Link to={accountTo} aria-label={accountLabel}>
              <User className="h-5 w-5" />
            </Link>
          </Button>
        </div>
      </nav>

      {/* Dropdown menu — now works the same way on every screen size, including desktop */}
      <AnimatePresence>
        {open ? (
          <motion.div
            id="mobile-nav"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-primary-foreground/12 bg-emerald-800"
          >
            <ul className="mx-auto flex max-w-3xl flex-col gap-1 px-4 pt-3 pb-5 sm:px-6 md:flex-row md:flex-wrap md:items-center md:justify-center md:gap-2 md:py-4">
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
              {catalogueEnabled && (
                <li className="sm:hidden">
                  <Link
                    to="/books"
                    className="font-button flex items-center gap-2 rounded-xl px-3 py-3 text-sm text-primary-foreground/90 transition-colors hover:bg-primary-foreground/10 hover:text-gold"
                  >
                    <Search className="h-4 w-4" />
                    Search books
                  </Link>
                </li>
              )}
              {/* Call + login buttons: only needed here on mobile — desktop already has
                  standalone icon buttons for these in the header row above. */}
              <li className="flex flex-col gap-2 pt-3 sm:flex-row md:hidden">
                <Button variant="gold" size="sm" asChild className="w-full sm:flex-1">
                  <a href={telHref(contact.phones[0])}>
                    <Phone /> Call Now
                  </a>
                </Button>
                <Button variant="onDark" size="sm" asChild className="w-full sm:flex-1">
                  <Link to={accountTo}>
                    <User className="mr-1.5 h-4 w-4" />
                    {accountLabel}
                  </Link>
                </Button>
              </li>
            </ul>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </motion.header>
  );
}