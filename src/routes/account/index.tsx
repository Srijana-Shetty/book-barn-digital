import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Heart, MapPin, Package, ShieldCheck, User as UserIcon } from "lucide-react";

import { AccountShell } from "@/components/account/AccountShell";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useWishlist } from "@/context/WishlistContext";
import { useRoles, useSession } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/account/")({
  head: () => ({
    meta: [{ title: "My Account | The Book Barn" }],
  }),
  component: AccountDashboard,
});

function useAccountStats(userId?: string) {
  return useQuery({
    queryKey: ["account", "stats", userId],
    enabled: !!userId,
    queryFn: async () => {
      const [ordersRes, addressesRes, profileRes] = await Promise.all([
        supabase.from("orders").select("id", { count: "exact", head: true }).eq("user_id", userId!),
        supabase.from("addresses").select("id", { count: "exact", head: true }).eq("user_id", userId!),
        supabase.from("profiles").select("full_name, email, avatar_url").eq("id", userId!).single(),
      ]);
      return {
        ordersCount: ordersRes.count ?? 0,
        addressesCount: addressesRes.count ?? 0,
        profile: profileRes.data,
      };
    },
  });
}

function AccountDashboard() {
  const { user } = useSession();
  const { isStaff, canManageContent } = useRoles(user?.id);
  const { wishlist } = useWishlist();
  const { data, isLoading } = useAccountStats(user?.id);

  return (
    <AccountShell title="Your account" description="Everything about you, in one place.">
      <div className="space-y-6">
        {/* Welcome card */}
        <div className="rounded-2xl border border-border bg-card p-6 shadow-[var(--shadow-soft)] sm:p-8">
          <div className="flex items-center gap-4">
            <span className="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-full bg-primary/10 text-primary">
              {data?.profile?.avatar_url ? (
                <img src={data.profile.avatar_url} alt="" className="h-full w-full object-cover" />
              ) : (
                <UserIcon className="h-6 w-6" />
              )}
            </span>
            <div>
              <h2 className="font-display text-lg font-semibold text-foreground">
                {isLoading ? "…" : data?.profile?.full_name || "Welcome back"}
              </h2>
              <p className="text-sm text-muted-foreground">{user?.email}</p>
            </div>
          </div>
        </div>

        {/* Stat cards */}
        <div className="grid gap-4 sm:grid-cols-3">
          {isLoading ? (
            <>
              <Skeleton className="h-24 rounded-2xl" />
              <Skeleton className="h-24 rounded-2xl" />
              <Skeleton className="h-24 rounded-2xl" />
            </>
          ) : (
            <>
              <Link
                to="/account/orders"
                className="rounded-2xl border border-border bg-card p-5 shadow-[var(--shadow-soft)] transition-shadow hover:shadow-[var(--shadow-elegant)]"
              >
                <Package className="h-5 w-5 text-primary" />
                <p className="mt-3 text-2xl font-semibold text-foreground">{data?.ordersCount}</p>
                <p className="text-sm text-muted-foreground">Orders</p>
              </Link>
              <Link
                to="/wishlist"
                className="rounded-2xl border border-border bg-card p-5 shadow-[var(--shadow-soft)] transition-shadow hover:shadow-[var(--shadow-elegant)]"
              >
                <Heart className="h-5 w-5 text-primary" />
                <p className="mt-3 text-2xl font-semibold text-foreground">{wishlist.length}</p>
                <p className="text-sm text-muted-foreground">Wishlist items</p>
              </Link>
              <Link
                to="/account/addresses"
                className="rounded-2xl border border-border bg-card p-5 shadow-[var(--shadow-soft)] transition-shadow hover:shadow-[var(--shadow-elegant)]"
              >
                <MapPin className="h-5 w-5 text-primary" />
                <p className="mt-3 text-2xl font-semibold text-foreground">{data?.addressesCount}</p>
                <p className="text-sm text-muted-foreground">Saved addresses</p>
              </Link>
            </>
          )}
        </div>

        {/* Quick links */}
        <div className="rounded-2xl border border-border bg-card p-6 shadow-[var(--shadow-soft)] sm:p-8">
          <h3 className="font-display text-base font-semibold text-foreground">Quick actions</h3>
          <div className="mt-4 flex flex-wrap gap-3">
            <Button asChild variant="outline">
              <Link to="/account/profile">Edit profile</Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/account/addresses">Manage addresses</Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/account/security">Change password</Link>
            </Button>
          </div>
        </div>

        {/* Store administration — preserved from the previous account page */}
        {(isStaff || canManageContent) && (
          <div className="rounded-2xl border border-border bg-card p-6 shadow-[var(--shadow-soft)] sm:p-8">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-accent text-primary">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <h2 className="mt-6 font-display text-lg font-semibold text-foreground">
              Store administration
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Add books, manage the catalogue and read enquiries from the website.
            </p>
            <Button asChild className="mt-6">
              <Link to="/admin">Open admin dashboard</Link>
            </Button>
          </div>
        )}
      </div>
    </AccountShell>
  );
}