import { useEffect, useState, type ReactNode } from "react";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Shield,
  User as UserIcon,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { PageHero, SiteLayout } from "@/components/layout/SiteLayout";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useSession } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  {
    to: "/account",
    label: "Dashboard",
    icon: LayoutDashboard,
    end: true,
  },
  {
    to: "/account/profile",
    label: "Profile",
    icon: UserIcon,
  },
  {
    to: "/account/orders",
    label: "My Orders",
    icon: Package,
  },
  {
    to: "/wishlist",
    label: "Wishlist",
    icon: Heart,
  },
  {
    to: "/account/security",
    label: "Security",
    icon: Shield,
  },
] as const;

interface AccountShellProps {
  title: string;
  description?: string;
  children: ReactNode;
}

export function AccountShell({
  title,
  description,
  children,
}: AccountShellProps) {
  const navigate = useNavigate();
  const { user, loading } = useSession();

  const pathname = useRouterState({
    select: (s) => s.location.pathname,
  });

  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      navigate({ to: "/auth" });
    }
  }, [loading, user, navigate]);

  async function handleLogout() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      toast.error(error.message);
      return;
    }

    toast.success("Signed out successfully");

    navigate({
      to: "/",
    });
  }

  const sidebarContent = (
    <>
      <nav className="space-y-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;

          const isActive = item.end
            ? pathname === item.to
            : pathname.startsWith(item.to);

          return (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setMobileNavOpen(false)}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground"
              )}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <Button
        variant="ghost"
        className="mt-6 w-full justify-start text-destructive hover:bg-destructive/10 hover:text-destructive"
        onClick={handleLogout}
      >
        <LogOut className="mr-2 h-4 w-4" />
        Logout
      </Button>
    </>
  );

  if (loading || !user) {
    return (
      <SiteLayout>
        <PageHero
          eyebrow="Account"
          title={title}
          description={description}
        />

        <section className="section-padding bg-background">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <Skeleton className="h-96 rounded-2xl" />
          </div>
        </section>
      </SiteLayout>
    );
  }

  return (
    <SiteLayout>
      <PageHero
        eyebrow="Account"
        title={title}
        description={description}
      />

      <section className="section-padding bg-background">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">

          {/* Mobile Menu */}

          <div className="mb-4 lg:hidden">
            <Button
              variant="outline"
              className="w-full justify-between"
              onClick={() => setMobileNavOpen(!mobileNavOpen)}
            >
              Account Menu

              {mobileNavOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </Button>

            {mobileNavOpen && (
              <div className="mt-3 rounded-2xl border bg-card p-4 shadow-sm">
                {sidebarContent}
              </div>
            )}
          </div>

          <div className="grid gap-8 lg:grid-cols-[240px_1fr]">

            {/* Desktop Sidebar */}

            <aside className="hidden lg:block">
              <div className="sticky top-28 rounded-2xl border bg-card p-4 shadow-sm">
                {sidebarContent}
              </div>
            </aside>

            {/* Page Content */}

            <main className="min-w-0">
              {children}
            </main>

          </div>
        </div>
      </section>
    </SiteLayout>
  );
}