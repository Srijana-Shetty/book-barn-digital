import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { BookOpen } from "lucide-react";

import { PageHero, SiteLayout } from "@/components/layout/SiteLayout";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { useCatalogueEnabled } from "@/hooks/use-catalogue";

/**
 * Shopping pages (cart, wishlist, checkout, book details) only exist once the
 * admin has published at least one book. Until then visitors never see an
 * empty shopping surface — they get pointed back to the store instead.
 */
export function CatalogueGate({ children }: { children: ReactNode }) {
  const { enabled, isLoading } = useCatalogueEnabled();

  if (isLoading) {
    return (
      <SiteLayout>
        <div className="mx-auto max-w-5xl px-4 pt-32 pb-24 sm:px-6 lg:px-8">
          <Skeleton className="h-10 w-64 rounded-full" />
          <div className="mt-10 space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-28 rounded-3xl" />
            ))}
          </div>
        </div>
      </SiteLayout>
    );
  }

  if (!enabled) {
    return (
      <SiteLayout>
        <PageHero
          eyebrow="Coming soon"
          title="Online shopping opens soon"
          description="Our catalogue isn't online yet. Visit or call the store — we're fully stocked and happy to source any title."
        />
        <section className="section-padding bg-background">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
            <EmptyState
              icon={BookOpen}
              title="Nothing to shop just yet"
              description="Once our books go live, your cart, wishlist and checkout will appear here automatically."
              action={
                <div className="flex flex-wrap justify-center gap-3">
                  <Button asChild>
                    <Link to="/contact">Contact the store</Link>
                  </Button>
                  <Button variant="outline" asChild>
                    <Link to="/">Back home</Link>
                  </Button>
                </div>
              }
            />
          </div>
        </section>
      </SiteLayout>
    );
  }

  return <>{children}</>;
}
