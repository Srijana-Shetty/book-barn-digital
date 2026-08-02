import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { AlertTriangle, BookOpen, IndianRupee, Package } from "lucide-react";

import { AdminShell } from "@/components/admin/AdminShell";
import { StatCard } from "@/components/admin/StatCard";
import { formatPrice } from "@/hooks/use-catalogue";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/admin/reports")({
  head: () => ({
    meta: [
      { title: "Reports | Book Barn Admin" },
      { name: "description", content: "Sales and inventory reporting for The Book Barn." },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminReportsPage,
});

function AdminReportsPage() {
  const { data } = useQuery({
    queryKey: ["admin", "reports"],
    queryFn: async () => {
      const [books, orders] = await Promise.all([
        supabase.from("books").select("id, title, quantity, price, discount_price"),
        supabase.from("orders").select("total, status"),
      ]);
      const bookRows = books.data ?? [];
      const orderRows = orders.data ?? [];
      return {
        titles: bookRows.length,
        stock: bookRows.reduce((n, b) => n + (b.quantity ?? 0), 0),
        lowStock: bookRows.filter((b) => (b.quantity ?? 0) <= 3),
        inventoryValue: bookRows.reduce(
          (n, b) => n + Number(b.discount_price ?? b.price) * (b.quantity ?? 0),
          0,
        ),
        revenue: orderRows.reduce((n, o) => n + Number(o.total ?? 0), 0),
        orders: orderRows.length,
      };
    },
  });

  return (
    <AdminShell title="Reports" description="A quick read on stock and sales health">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Titles" value={String(data?.titles ?? 0)} icon={BookOpen} />
        <StatCard label="Units in stock" value={String(data?.stock ?? 0)} icon={Package} />
        <StatCard
          label="Inventory value"
          value={formatPrice(data?.inventoryValue ?? 0)}
          icon={IndianRupee}
        />
        <StatCard label="Revenue" value={formatPrice(data?.revenue ?? 0)} icon={IndianRupee} />
      </div>

      <section className="mt-8 rounded-2xl border border-border bg-white p-6">
        <h2 className="flex items-center gap-2 text-base font-semibold text-foreground">
          <AlertTriangle className="h-4 w-4 text-amber-500" />
          Low stock
        </h2>
        {!data?.lowStock.length ? (
          <p className="mt-2 text-sm text-muted-foreground">Everything is comfortably stocked.</p>
        ) : (
          <ul className="mt-4 space-y-2">
            {data.lowStock.map((b) => (
              <li
                key={b.id}
                className="flex items-center justify-between rounded-xl bg-amber-50 px-4 py-2.5 text-sm"
              >
                <span className="truncate pr-4 font-medium">{b.title}</span>
                <span className="shrink-0 text-amber-700">{b.quantity} left</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </AdminShell>
  );
}
