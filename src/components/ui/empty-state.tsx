import type { LucideIcon } from "lucide-react";
import { Inbox } from "lucide-react";

import { cn } from "@/lib/utils";

export function EmptyState({
  icon: Icon = Inbox,
  title,
  description,
  action,
  className,
}: {
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "grid place-items-center rounded-3xl border border-dashed border-border bg-card/60 px-6 py-16 text-center",
        className,
      )}
    >
      <span className="grid h-16 w-16 place-items-center rounded-full bg-accent text-primary">
        <Icon className="h-7 w-7" />
      </span>
      <h3 className="mt-5 font-display text-xl font-semibold">{title}</h3>
      {description ? (
        <p className="mt-2 max-w-sm text-sm text-muted-foreground">{description}</p>
      ) : null}
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  );
}
