import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";

import { Logo } from "@/components/brand/Logo";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useRoles, useSession } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/admin-login")({
  head: () => ({
    meta: [
      { title: "Admin Sign In | The Book Barn" },
      { name: "description", content: "Sign in to The Book Barn admin dashboard." },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminLoginPage,
});

function AdminLoginPage() {
  const navigate = useNavigate();
  const { user, loading } = useSession();
  const { canManageContent, isLoading: rolesLoading } = useRoles(user?.id);
  const [busy, setBusy] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // If an admin is already signed in, send them straight to the dashboard.
  useEffect(() => {
    if (!loading && user && !rolesLoading && canManageContent) {
      navigate({ to: "/admin" });
    }
  }, [loading, user, rolesLoading, canManageContent, navigate]);

  async function signIn(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);

    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setBusy(false);
      return toast.error(error.message);
    }

    const { data: roleRows, error: roleError } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", data.user.id);

    setBusy(false);

    if (roleError) {
      return toast.error("Could not verify account permissions. Please try again.");
    }

    const isAdmin = !!roleRows?.some((r) => ["owner", "admin", "inventory_manager"].includes(r.role));

    if (!isAdmin) {
      await supabase.auth.signOut();
      toast.error("This account doesn't have admin access.");
      return;
    }

    toast.success("Welcome back!");
    navigate({ to: "/admin" });
  }

  async function logout() {
    setBusy(true);
    const { error } = await supabase.auth.signOut();
    setBusy(false);
    if (error) return toast.error(error.message);
    toast.success("Signed out.");
    navigate({ to: "/admin-login" });
  }

  // Signed in but not an admin: show who's signed in and let them log out or switch accounts.
  if (!loading && user && !rolesLoading && !canManageContent) {
    return (
      <SiteLayout>
        <section className="section-padding bg-surface">
          <div className="mx-auto w-full max-w-md px-4 sm:px-6">
            <div className="rounded-3xl border border-border bg-card p-8 shadow-[var(--shadow-elegant)]">
              <div className="flex justify-center">
                <Logo />
              </div>
              <p className="mt-4 text-center text-sm text-muted-foreground">
                <span className="font-medium text-foreground">{user.email}</span> doesn't have admin access.
              </p>
              <Button variant="destructive" className="mt-6 w-full" onClick={logout} disabled={busy} type="button">
                {busy ? "Signing out…" : "Sign out"}
              </Button>
            </div>
          </div>
        </section>
      </SiteLayout>
    );
  }

  return (
    <SiteLayout>
      <section className="section-padding bg-surface">
        <div className="mx-auto w-full max-w-md px-4 sm:px-6">
          <div className="rounded-3xl border border-border bg-card p-8 shadow-[var(--shadow-elegant)]">
            <div className="flex justify-center">
              <Logo />
            </div>
            <p className="mt-4 text-center text-sm text-muted-foreground">
              Sign in to manage the store catalogue and enquiries.
            </p>

            <form className="mt-8 space-y-4" onSubmit={signIn}>
              <div className="space-y-2">
                <Label htmlFor="admin-email">Email</Label>
                <Input
                  id="admin-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="admin-pass">Password</Label>
                <Input
                  id="admin-pass"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                />
              </div>
              <Button type="submit" className="w-full" disabled={busy}>
                {busy ? "Signing in…" : "Sign in"}
              </Button>
            </form>

            <p className="mt-6 text-center text-xs text-muted-foreground">
              Admin accounts are provisioned by the store owner — there's no self-signup here.
            </p>
            <p className="mt-2 text-center text-xs text-muted-foreground">
              Not an admin?{" "}
              <Link to="/auth" className="font-medium text-foreground underline underline-offset-2">
                Customer sign in
              </Link>
            </p>
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}