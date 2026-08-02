import { CatalogueGate } from "@/components/shop/CatalogueGate";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Heart, ShoppingCart, X } from "lucide-react";

import { SiteLayout } from "@/components/layout/SiteLayout";
import { Button } from "@/components/ui/button";
import { useWishlist } from "@/context/WishlistContext";
import { useCart } from "@/context/CartContext";

export const Route = createFileRoute("/wishlist")({
  component: () => (
    <CatalogueGate>
      <WishlistPage />
    </CatalogueGate>
  ),
});

function WishlistPage() {
  const { wishlist, removeFromWishlist } = useWishlist();
  const { addToCart } = useCart();
  const count = wishlist.length;

  return (
    <SiteLayout>
      <section className="min-h-screen bg-gradient-to-b from-stone-50 to-white pb-24 pt-28 sm:pt-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="mb-12 border-b border-border pb-8">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
              Your collection
            </p>
            <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
              <h1 className="font-display text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
                Wishlist
              </h1>
              {count > 0 && (
                <p className="text-sm text-muted-foreground">
                  {count} {count === 1 ? "title" : "titles"} saved
                </p>
              )}
            </div>
          </div>

          {count === 0 ? (
            <div className="mx-auto flex max-w-lg flex-col items-center rounded-3xl border border-dashed border-border bg-card px-10 py-16 text-center shadow-[var(--shadow-soft)]">
              <span className="grid h-16 w-16 place-items-center rounded-full bg-accent text-primary">
                <Heart className="h-7 w-7" />
              </span>
              <h2 className="mt-6 font-display text-2xl font-semibold text-foreground">
                Your shelf awaits
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                Save titles you love here, so they're easy to find and buy when you're ready.
              </p>
              <Button asChild className="mt-8">
                <Link to="/books">Browse books</Link>
              </Button>
            </div>
          ) : (
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {wishlist.map((book) => (
                <article
                  key={book.id}
                  className="group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-[var(--shadow-soft)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[var(--shadow-elegant)]"
                >
                  {/* Spine accent */}
                  <span className="absolute inset-y-0 left-0 w-1 bg-primary" aria-hidden="true" />

                  <button
                    type="button"
                    onClick={() => removeFromWishlist(book.id)}
                    aria-label={`Remove ${book.title} from wishlist`}
                    className="absolute right-3 top-3 z-10 grid h-8 w-8 place-items-center rounded-full bg-white/90 text-muted-foreground shadow transition-colors hover:bg-white hover:text-destructive"
                  >
                    <X className="h-4 w-4" />
                  </button>

                  {book.image ? (
                    <div className="aspect-[3/4] w-full overflow-hidden bg-stone-100">
                      <img
                        src={book.image}
                        alt={book.title}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    </div>
                  ) : (
                    <div className="flex aspect-[3/4] items-center justify-center bg-stone-100 px-6 text-center font-display text-lg text-muted-foreground">
                      {book.title}
                    </div>
                  )}

                  <div className="flex flex-1 flex-col gap-1 p-5 pl-6">
                    <h2 className="font-display text-lg font-semibold leading-snug text-foreground">
                      {book.title}
                    </h2>
                    <p className="mt-1 text-xl font-semibold text-primary">
                      ₹{book.price}
                    </p>

                    <Button
                      className="mt-5 w-full"
                      onClick={() =>
                        addToCart({
                          id: book.id,
                          title: book.title,
                          price: book.price,
                          image: book.image,
                        })
                      }
                    >
                      <ShoppingCart className="mr-2 h-4 w-4" />
                      Add to cart
                    </Button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </SiteLayout>
  );
}