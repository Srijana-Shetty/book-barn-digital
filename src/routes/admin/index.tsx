import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { format, startOfMonth, startOfToday, subMonths } from "date-fns";
import {
  AlertTriangle,
  BookOpen,
  IndianRupee,
  ShoppingBag,
  Users,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { AdminShell } from "@/components/admin/AdminShell";
import { StatCard } from "@/components/admin/StatCard";
import { EmptyState } from "@/components/ui/empty-state";
import { supabase } from "@/integrations/supabase/client";
import { formatPrice } from "@/hooks/use-catalogue";

export const Route = createFileRoute("/admin/")({
  head: () => ({
    meta: [
      { title: "Admin Dashboard | The Book Barn" },
      { name: "description", content: "Store overview for The Book Barn admin team." },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminDashboardPage,
});

const ORDER_STATUS_STYLES: Record<string, string> = {
  pending: "bg-amber-100 text-amber-700",
  confirmed: "bg-blue-100 text-blue-700",
  packed: "bg-indigo-100 text-indigo-700",
  shipped: "bg-purple-100 text-purple-700",
  delivered: "bg-emerald-100 text-emerald-700",
  cancelled: "bg-rose-100 text-rose-700",
};

function statusBadge(status: string) {
  return ORDER_STATUS_STYLES[status] ?? "bg-slate-100 text-slate-700";
}

function useDashboardStats() {
  return useQuery({
    queryKey: ["admin", "dashboard-stats"],
    queryFn: async () => {
      const todayStart = startOfToday().toISOString();
      const sixMonthsAgo = startOfMonth(subMonths(new Date(), 5)).toISOString();

      const [
        booksCountRes,
        outOfStockRes,
        ordersCountRes,
        customersCountRes,
        paidOrdersRes,
        todayOrdersRes,
        recentOrdersRes,
        chartOrdersRes,
        latestCustomersRes,
      ] = await Promise.all([
        supabase.from("books").select("id", { count: "exact", head: true }),
        supabase.from("books").select("id", { count: "exact", head: true }).lte("quantity", 0),
        supabase.from("orders").select("id", { count: "exact", head: true }),
        supabase.from("profiles").select("id", { count: "exact", head: true }),
        supabase.from("orders").select("total").eq("payment_status", "paid"),
        supabase
          .from("orders")
          .select("total")
          .eq("payment_status", "paid")
          .gte("created_at", todayStart),
        supabase
          .from("orders")
          .select("id, order_number, user_id, total, status, payment_status, created_at")
          .order("created_at", { ascending: false })
          .limit(5),
        supabase
          .from("orders")
          .select("total, created_at")
          .eq("payment_status", "paid")
          .gte("created_at", sixMonthsAgo),
        supabase
          .from("profiles")
          .select("id, full_name, email, created_at")
          .order("created_at", { ascending: false })
          .limit(5),
      ]);

      const errors = [
        booksCountRes.error,
        outOfStockRes.error,
        ordersCountRes.error,
        customersCountRes.error,
        paidOrdersRes.error,
        todayOrdersRes.error,
        recentOrdersRes.error,
        chartOrdersRes.error,
        latestCustomersRes.error,
      ].filter(Boolean);
      if (errors.length) throw errors[0];

      const totalRevenue = (paidOrdersRes.data ?? []).reduce((sum, o) => sum + Number(o.total), 0);
      const todayRevenue = (todayOrdersRes.data ?? []).reduce((sum, o) => sum + Number(o.total), 0);

      // Look up customer names for the recent-orders list.
      const recentOrders = recentOrdersRes.data ?? [];
      const userIds = [...new Set(recentOrders.map((o) => o.user_id).filter(Boolean))] as string[];
      const { data: orderProfiles } = userIds.length
        ? await supabase.from("profiles").select("id, full_name, email").in("id", userIds)
        : { data: [] as { id: string; full_name: string | null; email: string | null }[] };
      const profileMap = new Map((orderProfiles ?? []).map((p) => [p.id, p]));

      // Build a 6-month revenue series, filling in months with no orders as 0.
      const monthBuckets = new Map<string, number>();
      for (let i = 5; i >= 0; i--) {
        const key = format(startOfMonth(subMonths(new Date(), i)), "MMM yyyy");
        monthBuckets.set(key, 0);
      }
      (chartOrdersRes.data ?? []).forEach((o) => {
        const key = format(startOfMonth(new Date(o.created_at)), "MMM yyyy");
        if (monthBuckets.has(key)) {
          monthBuckets.set(key, (monthBuckets.get(key) ?? 0) + Number(o.total));
        }
      });
      const revenueSeries = Array.from(monthBuckets.entries()).map(([month, revenue]) => ({
        month: month.split(" ")[0],
        revenue,
      }));

      return {
        totalRevenue,
        todayRevenue,
        booksCount: booksCountRes.count ?? 0,
        outOfStockCount: outOfStockRes.count ?? 0,
        ordersCount: ordersCountRes.count ?? 0,
        customersCount: customersCountRes.count ?? 0,
        recentOrders: recentOrders.map((o) => ({
          ...o,
          customerName: o.user_id ? profileMap.get(o.user_id)?.full_name || profileMap.get(o.user_id)?.email || "Customer" : "Guest",
        })),
        latestCustomers: latestCustomersRes.data ?? [],
        revenueSeries,
      };
    },
  });
}

function AdminDashboardPage() {
  const { data, isLoading } = useDashboardStats();

  return (
    <AdminShell title="Dashboard" description="Store performance at a glance">
      {/* Stat cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total Revenue"
          value={data ? formatPrice(data.totalRevenue) : "—"}
          icon={IndianRupee}
          tone="primary"
          loading={isLoading}
        />
        <StatCard
          label="Today's Revenue"
          value={data ? formatPrice(data.todayRevenue) : "—"}
          icon={IndianRupee}
          tone="primary"
          loading={isLoading}
        />
        <StatCard
          label="Orders"
          value={data ? String(data.ordersCount) : "—"}
          icon={ShoppingBag}
          tone="slate"
          loading={isLoading}
        />
        <StatCard
          label="Customers"
          value={data ? String(data.customersCount) : "—"}
          icon={Users}
          tone="slate"
          loading={isLoading}
        />
        <StatCard
          label="Books"
          value={data ? String(data.booksCount) : "—"}
          icon={BookOpen}
          tone="slate"
          loading={isLoading}
        />
        <StatCard
          label="Out of Stock"
          value={data ? String(data.outOfStockCount) : "—"}
          icon={AlertTriangle}
          tone={data && data.outOfStockCount > 0 ? "rose" : "slate"}
          loading={isLoading}
        />
      </div>

      {/* Revenue chart */}
      <div className="mt-6 rounded-2xl border border-border bg-white p-5 shadow-sm sm:p-6">
        <h2 className="font-display text-base font-semibold text-foreground">Monthly revenue</h2>
        <p className="text-xs text-muted-foreground">Paid orders over the last 6 months</p>
        <div className="mt-4 h-64">
          {isLoading ? (
            <div className="h-full w-full animate-pulse rounded-xl bg-slate-100" />
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data?.revenueSeries}>
                <defs>
                  <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="hsl(160 60% 30%)" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="hsl(160 60% 30%)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                <XAxis dataKey="month" tickLine={false} axisLine={false} fontSize={12} />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  fontSize={12}
                  tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`}
                  width={48}
                />
                <Tooltip formatter={(value: number) => formatPrice(value)} />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="hsl(160 60% 30%)"
                  strokeWidth={2}
                  fill="url(#revenueFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        {/* Recent orders */}
        <div className="rounded-2xl border border-border bg-white p-5 shadow-sm sm:p-6">
          <h2 className="font-display text-base font-semibold text-foreground">Recent orders</h2>
          <div className="mt-4 space-y-3">
            {isLoading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-14 animate-pulse rounded-xl bg-slate-100" />
              ))
            ) : !data?.recentOrders.length ? (
              <EmptyState title="No orders yet" description="Orders will show up here as customers check out." />
            ) : (
              data.recentOrders.map((order) => (
                <div
                  key={order.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-border p-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-foreground">
                      #{order.order_number}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">{order.customerName}</p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-sm font-semibold text-foreground">{formatPrice(Number(order.total))}</p>
                    <span
                      className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[11px] font-medium capitalize ${statusBadge(order.status)}`}
                    >
                      {order.status}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Latest customers */}
        <div className="rounded-2xl border border-border bg-white p-5 shadow-sm sm:p-6">
          <h2 className="font-display text-base font-semibold text-foreground">Latest customers</h2>
          <div className="mt-4 space-y-3">
            {isLoading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-14 animate-pulse rounded-xl bg-slate-100" />
              ))
            ) : !data?.latestCustomers.length ? (
              <EmptyState title="No customers yet" description="New sign-ups will appear here." />
            ) : (
              data.latestCustomers.map((customer) => (
                <div
                  key={customer.id}
                  className="flex items-center gap-3 rounded-xl border border-border p-3"
                >
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                    {(customer.full_name || customer.email || "?").charAt(0).toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">
                      {customer.full_name || "Unnamed customer"}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">{customer.email}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </AdminShell>
  );
}