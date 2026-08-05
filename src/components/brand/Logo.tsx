import { cn } from "@/lib/utils";

/**
 * Placeholder brand mark: an open book paired with an emerald leaf.
 * Replaced automatically when an admin saves a logo URL in website settings.
 */
export function LogoMark({ className, tone = "emerald" }: { className?: string; tone?: "emerald" | "light" }) {
  const stroke = tone === "light" ? "currentColor" : "currentColor";
  return (
    <svg
      viewBox="0 0 48 48"
      className={cn("h-10 w-10", className)}
      role="img"
      aria-label="The Book Barn logo"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect x="1.5" y="1.5" width="45" height="45" rx="13" stroke={stroke} strokeOpacity="0.35" strokeWidth="1.5" />
      <path
        d="M11 15.5c4.2-1.6 8.4-1.6 12.6 0v18c-4.2-1.6-8.4-1.6-12.6 0v-18Z"
        stroke={stroke}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M37 15.5c-4.2-1.6-8.4-1.6-12.6 0v18c4.2-1.6 8.4-1.6 12.6 0v-18Z"
        stroke={stroke}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M24 13.6v20.9" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
      <path
        d="M24 13.2c0-4 2.7-6.6 6.6-7.2-.2 4.2-2.5 6.8-6.6 7.2Z"
        fill="currentColor"
        fillOpacity="0.9"
      />
    </svg>
  );
}

export function Logo({
  logoUrl,
  name = "THE BOOK BARN",
  company,
  tone = "emerald",
  className,
}: {
  logoUrl?: string | null;
  name?: string;
  company?: string;
  tone?: "emerald" | "light";
  className?: string;
}) {
  return (
    <span className={cn("flex min-w-0 items-center gap-2 sm:gap-3", className)}>
      {logoUrl ? (
        <img
          src={logoUrl}
          alt={`${name} logo`}
          className="h-8 w-8 shrink-0 rounded-lg object-contain sm:h-10 sm:w-10"
        />
      ) : (
        <LogoMark
          className={cn(
            "h-8 w-8 shrink-0 transition-transform duration-500 group-hover:rotate-3 sm:h-10 sm:w-10",
            tone === "light" ? "text-gold" : "text-primary",
          )}
        />
      )}
      <span className="min-w-0">
        <span
          className={cn(
            // Stays on exactly one line — font size shrinks fluidly with viewport
            // width (via clamp) instead of wrapping to a second line or getting
            // cut off with an ellipsis on narrow phone screens.
            "block whitespace-nowrap font-display font-bold leading-tight tracking-[0.05em]",
            "text-[clamp(0.6rem,3.4vw,0.95rem)] sm:tracking-[0.16em]",
            tone === "light" ? "text-primary-foreground" : "text-primary-deep",
          )}
        >
          {name.toUpperCase()}
        </span>
        {company ? (
          <span
            className={cn(
              "block whitespace-nowrap uppercase leading-tight tracking-[0.06em]",
              "text-[clamp(0.42rem,2.3vw,0.6rem)] sm:tracking-[0.24em]",
              tone === "light" ? "text-primary-foreground/70" : "text-muted-foreground",
            )}
          >
            {company}
          </span>
        ) : null}
      </span>
    </span>
  );
}