import { useEffect } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { LogOut, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

import { PageHero, SiteLayout } from "@/components/layout/SiteLayout";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useRoles, useSession } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/account")({
  head: () => ({
    meta: [
      { title: "My Account | The Book Barn" },
      {
        name: "description",
        content: "Manage your The Book Barn account details, orders and saved books.",
      },
      { property: "og:title", content: "My Account | The Book Barn" },
      { property: "og:description", content: "Your The Book Barn account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AccountPage,
});

function AccountPage() {
  const navigate = useNavigate();
  const { user, loading } = useSession();
  const { isStaff, canManageContent } = useRoles(user?.id);

  useEffect(() => {
    if (!loading && !user) navigate({ to: "/auth" });
  }, [loading, user, navigate]);

  async function signOut() {
    await supabase.auth.signOut();
    toast.success("Signed out");
    navigate({ to: "/" });
  }

  return (
    <SiteLayout>
      <PageHero eyebrow="Account" title="Your account" description="Everything about you, in one place." />
      <section className="section-padding bg-background">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          {loading || !user ? (
            <Skeleton className="h-48 rounded-3xl" />
          ) : (
            <div className="space-y-6">
              <div className="rounded-3xl border border-border bg-card p-8 shadow-[var(--shadow-soft)]">
                <h2 className="font-display text-xl font-semibold">Signed in</h2>
                <p className="mt-2 text-sm text-muted-foreground">{user.email}</p>
                <Button variant="outline" className="mt-6" onClick={signOut}>
                  <LogOut className="mr-2 h-4 w-4" /> Sign out
                </Button>
              </div>

              {(isStaff || canManageContent) && (
                <div className="rounded-3xl border border-border bg-card p-8 shadow-[var(--shadow-soft)]">
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-accent text-primary">
                    <ShieldCheck className="h-5 w-5" />
                  </span>
                  <h2 className="mt-6 font-display text-xl font-semibold">Store administration</h2>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Add books, manage the catalogue and read enquiries from the website.
                  </p>
                  <Button asChild className="mt-6">
                    <Link to="/admin">Open admin dashboard</Link>
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </SiteLayout>
  );
}
