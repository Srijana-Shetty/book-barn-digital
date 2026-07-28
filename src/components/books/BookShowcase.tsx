import { BookCard } from "@/components/books/BookCard";
import { Stagger, StaggerItem } from "@/components/motion/Reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { Skeleton } from "@/components/ui/skeleton";
import { useBooks, useCatalogueEnabled } from "@/hooks/use-catalogue";

type ShowcaseProps = {
  eyebrow: string;
  title: string;
  description?: string;
  filter?: "featured" | "bestseller" | "newArrival";
  limit?: number;
  tone?: "surface" | "cream";
};

/**
 * Renders nothing at all while the catalogue is empty.
 * As soon as a visible, published book exists it appears automatically —
 * no code change required.
 */
export function BookShowcase({
  eyebrow,
  title,
  description,
  filter,
  limit = 8,
  tone = "cream",
}: ShowcaseProps) {
  const { enabled } = useCatalogueEnabled();
  const { data: books, isLoading } = useBooks({
    limit,
    featured: filter === "featured",
    bestseller: filter === "bestseller",
    newArrival: filter === "newArrival",
  });

  if (!enabled) return null;
  if (!isLoading && (!books || books.length === 0)) return null;

  return (
    <section className={tone === "cream" ? "section-padding bg-background" : "section-padding bg-surface"}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading eyebrow={eyebrow} title={title} description={description} />
        {isLoading ? (
          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-96 rounded-3xl" />
            ))}
          </div>
        ) : (
          <Stagger className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {books!.map((book) => (
              <StaggerItem key={book.id} className="h-full">
                <BookCard book={book} />
              </StaggerItem>
            ))}
          </Stagger>
        )}
      </div>
    </section>
  );
}

/** Category strip — also hidden until categories with books exist. */
export function CategoryStrip() {
  const { enabled } = useCatalogueEnabled();
  if (!enabled) return null;
  return null;
}
