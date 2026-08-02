import type { LucideIcon } from "lucide-react";
import { TrendingDown, TrendingUp } from "lucide-react";

import { cn } from "@/lib/utils";

interface StatCardProps {
  label: string;
  value: string;
  icon: LucideIcon;
  trend?: { value: number; label?: string };
  tone?: "primary" | "amber" | "rose" | "slate";
  loading?: boolean;
}

const TONE_CLASSES: Record<NonNullable<StatCardProps["tone"]>, string> = {
  primary: "bg-primary/10 text-primary",
  amber: "bg-amber-100 text-amber-700",
  rose: "bg-rose-100 text-rose-700",
  slate: "bg-slate-100 text-slate-700",
};

export function StatCard({ label, value, icon: Icon, trend, tone = "primary", loading }: StatCardProps) {
  if (loading) {
    return (
      <div className="animate-pulse rounded-2xl border border-border bg-white p-5 shadow-sm">
        <div className="h-9 w-9 rounded-xl bg-slate-200" />
        <div className="mt-4 h-3 w-20 rounded bg-slate-200" />
        <div className="mt-2 h-6 w-24 rounded bg-slate-200" />
      </div>
    );
  }

  const positive = (trend?.value ?? 0) >= 0;

  return (
    <div className="rounded-2xl border border-border bg-white p-5 shadow-sm transition-shadow hover:shadow-md">
      <span className={cn("grid h-9 w-9 place-items-center rounded-xl", TONE_CLASSES[tone])}>
        <Icon className="h-4.5 w-4.5" />
      </span>
      <p className="mt-4 text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</p>
      <div className="mt-1 flex items-end justify-between gap-2">
        <span className="font-display text-2xl font-semibold text-foreground">{value}</span>
        {trend && (
          <span
            className={cn(
              "flex items-center gap-0.5 text-xs font-medium",
              positive ? "text-emerald-600" : "text-rose-600",
            )}
          >
            {positive ? <TrendingUp className="h-3.5 w-3.5" /> : <TrendingDown className="h-3.5 w-3.5" />}
            {Math.abs(trend.value)}%
          </span>
        )}
      </div>
      {trend?.label && <p className="mt-1 text-[11px] text-muted-foreground">{trend.label}</p>}
    </div>
  );
}