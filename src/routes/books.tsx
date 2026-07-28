import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { BookOpen, Search } from "lucide-react";

import { BookCard } from "@/components/books/BookCard";
import { PageHero, SiteLayout } from "@/components/layout/SiteLayout";
import { Stagger, StaggerItem } from "@/components/motion/Reveal";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useBooks, useCatalogueEnabled, useCategories } from "@/hooks/use-catalogue";

export const Route = createFileRoute("/books")({
  head: () => ({
    meta: [
      { title: "Browse Books | The Book Barn, Bangalore" },
      {
        name: "description",
        content:
          "Browse academic, story, competitive, activity and STEAM books available at The Book Barn, Kannur, Bangalore.",
      },
      { property: "og:title", content: "Browse Books | The Book Barn" },
      { property: "og:description", content: "Search and browse the full Book Barn catalogue." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: BooksPage,
});

function BooksPage() {
  const [search, setSearch] = useState("");
  const { enabled, isLoading: checking } = useCatalogueEnabled();
  const { data: books, isLoading } = useBooks({ search: search.trim() || undefined });
  const { data: categories } = useCategories();

  return (
    <SiteLayout>
      <PageHero
        eyebrow="Catalogue"
        title="Browse our books"
        description="Academic, story, competitive, activity and STEAM titles — searchable by name, author, publisher or ISBN."
      />

      <section className="section-padding bg-background">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {checking ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-96 rounded-3xl" />
              ))}
            </div>
          ) : !enabled ? (
            <EmptyState
              icon={BookOpen}
              title="Our online catalogue is coming soon"
              description="Books aren't listed online yet — but the store is fully stocked. Call us and we'll check availability or source your title."
              action={
                <Button asChild>
                  <Link to="/contact">Contact the store</Link>
                </Button>
              }
            />
          ) : (
            <>
              <div className="mx-auto mb-12 max-w-xl">
                <label htmlFor="book-search" className="sr-only">
                  Search books
                </label>
                <div className="relative">
                  <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="book-search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search by title, subtitle or ISBN…"
                    className="h-12 rounded-full pl-11"
                  />
                </div>
                {categories && categories.length ? (
                  <ul className="mt-4 flex flex-wrap justify-center gap-2">
                    {categories.map((c) => (
                      <li key={c.id}>
                        <button
                          type="button"
                          onClick={() => setSearch("")}
                          className="font-button cursor-pointer rounded-full border border-border bg-card px-4 py-1.5 text-xs transition-colors hover:border-primary hover:text-primary"
                        >
                          {c.name}
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>

              {isLoading ? (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                  {Array.from({ length: 8 }).map((_, i) => (
                    <Skeleton key={i} className="h-96 rounded-3xl" />
                  ))}
                </div>
              ) : books && books.length ? (
                <Stagger className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                  {books.map((b) => (
                    <StaggerItem key={b.id} className="h-full">
                      <BookCard book={b} />
                    </StaggerItem>
                  ))}
                </Stagger>
              ) : (
                <EmptyState title="No books matched that search" description="Try a different title or ISBN." />
              )}
            </>
          )}
        </div>
      </section>
    </SiteLayout>
  );
}
