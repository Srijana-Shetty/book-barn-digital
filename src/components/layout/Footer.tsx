import { Link } from "@tanstack/react-router";
import { Facebook, Instagram, Mail, MapPin, Phone, Twitter, Youtube } from "lucide-react";

import { Logo } from "@/components/brand/Logo";
import { Reveal } from "@/components/motion/Reveal";
import { useServices, useSiteContent } from "@/hooks/use-site-content";
import { NAV_LINKS, telHref } from "@/lib/site-config";

const socialIcons = { facebook: Facebook, instagram: Instagram, twitter: Twitter, youtube: Youtube };

export function Footer() {
  const { business, contact, hours, social } = useSiteContent();
  const { services } = useServices();

  return (
    <footer className="bg-gradient-emerald text-primary-foreground">
      <Reveal variant="fade" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-20 lg:px-8">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-1">
            <Logo logoUrl={business.logo_url} name={business.name} company={business.company} tone="light" />
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-primary-foreground/70">
              {business.description}
            </p>
            <div className="mt-6 flex gap-3">
              {Object.entries(social).map(([key, href]) => {
                const Icon = socialIcons[key as keyof typeof socialIcons];
                if (!Icon || !href) return null;
                return (
                  <a
                    key={key}
                    href={href}
                    aria-label={key}
                    className="grid h-10 w-10 place-items-center rounded-full border border-primary-foreground/25 text-primary-foreground/80 transition-all duration-300 hover:-translate-y-0.5 hover:border-gold hover:text-gold"
                  >
                    <Icon className="h-4 w-4" />
                  </a>
                );
              })}
            </div>
          </div>

          <nav aria-label="Quick links">
            <h3 className="font-display text-lg text-primary-foreground">Quick Links</h3>
            <ul className="mt-5 space-y-3 text-sm">
              {NAV_LINKS.map((l) => (
                <li key={l.to}>
                  <Link
                    to={l.to}
                    className="text-primary-foreground/70 transition-colors hover:text-gold"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Services">
            <h3 className="font-display text-lg text-primary-foreground">Services</h3>
            <ul className="mt-5 space-y-3 text-sm">
              {services.slice(0, 8).map((s) => (
                <li key={s.slug} className="text-primary-foreground/70">
                  {s.title}
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h3 className="font-display text-lg text-primary-foreground">Contact</h3>
            <ul className="mt-5 space-y-4 text-sm text-primary-foreground/70">
              <li className="flex gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                <address className="not-italic">
                  {contact.address_lines.map((line) => (
                    <span key={line} className="block">
                      {line}
                    </span>
                  ))}
                </address>
              </li>
              {contact.phones.map((p) => (
                <li key={p} className="flex items-center gap-3">
                  <Phone className="h-4 w-4 shrink-0 text-gold" />
                  <a href={telHref(p)} className="transition-colors hover:text-gold">
                    {p}
                  </a>
                </li>
              ))}
              <li className="flex items-center gap-3">
                <Mail className="h-4 w-4 shrink-0 text-gold" />
                <a href={`mailto:${contact.email}`} className="break-all transition-colors hover:text-gold">
                  {contact.email}
                </a>
              </li>
            </ul>

            <h3 className="mt-8 font-display text-lg text-primary-foreground">Business Hours</h3>
            <p className="mt-3 text-sm text-primary-foreground/70">{hours.weekday}</p>
            <p className="text-sm text-primary-foreground/70">{hours.sunday}</p>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-primary-foreground/15 pt-8 text-xs text-primary-foreground/60 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {business.name} · {business.company}. All rights reserved.
          </p>
          <p>{business.tagline}</p>
        </div>
      </Reveal>
    </footer>
  );
}
