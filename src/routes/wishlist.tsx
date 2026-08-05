import { CatalogueGate } from "@/components/shop/CatalogueGate";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Heart, ShoppingCart } from "lucide-react";
import { toast } from "sonner";

import { SiteLayout } from "@/components/layout/SiteLayout";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/hooks/use-catalogue";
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
  const navigate = useNavigate();
  const count = wishlist.length;

  return (
    <SiteLayout>
      <section className="min-h-screen bg-gradient-to-b from-stone-50 to-white pb-24 pt-28 sm:pt-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="mb-8 border-b border-border pb-6 sm:mb-12 sm:pb-8">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
              Your collection
            </p>
            <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
              <h1 className="font-display text-3xl font-semibold tracking-tight text-foreground sm:text-5xl">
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
            <>
              {/* Mobile: horizontal swipe/scroll-snap carousel.
                  sm and up: reverts to a regular wrapping grid. */}
              <div
                className="
                  -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2
                  [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden
                  sm:mx-0 sm:grid sm:snap-none sm:grid-cols-3 sm:gap-5 sm:overflow-visible sm:px-0 sm:pb-0
                  lg:grid-cols-4 xl:grid-cols-5
                "
              >
                {wishlist.map((book) => {
                  const cartPayload = {
                    id: book.id,
                    title: book.title,
                    price: book.price,
                    image: book.image,
                  };

                  return (
                    <article
                      key={book.id}
                      className="group flex w-36 shrink-0 snap-start flex-col overflow-hidden rounded-xl border border-border bg-card shadow-[var(--shadow-soft)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[var(--shadow-elegant)] sm:w-auto sm:rounded-2xl"
                    >
                      {/* Cover */}
                      <div className="relative">
                        {book.image ? (
                          <div className="aspect-[3/4] h-36 w-full overflow-hidden bg-stone-100 sm:h-44 md:h-48 lg:h-52">
                            <img
                              src={book.image}
                              alt={book.title}
                              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                            />
                          </div>
                        ) : (
                          <div className="flex aspect-[3/4] items-center justify-center bg-stone-100 px-2 text-center font-display text-xs text-muted-foreground sm:text-sm">
                            {book.title}
                          </div>
                        )}

                        {/* Remove from wishlist */}
                        <Button
                          size="icon"
                          variant="secondary"
                          aria-label={`Remove ${book.title} from wishlist`}
                          className="absolute right-1.5 top-1.5 h-7 w-7 rounded-full bg-white/90 shadow-md backdrop-blur transition-transform hover:scale-110 hover:bg-white sm:right-2 sm:top-2 sm:h-9 sm:w-9"
                          onClick={() => {
                            removeFromWishlist(book.id);
                            toast.success("Removed from wishlist");
                          }}
                        >
                          <Heart className="h-3.5 w-3.5 fill-red-500 text-red-500 sm:h-4 sm:w-4" />
                        </Button>
                      </div>

                      {/* Details */}
                      <div className="flex flex-1 flex-col p-2 sm:p-3">
                        <h2 className="line-clamp-2 font-display text-xs font-semibold leading-snug text-foreground sm:text-sm">
                          {book.title}
                        </h2>

                        <div className="mt-1.5 flex items-baseline gap-1.5 sm:mt-2">
                          <span className="text-sm font-bold text-primary sm:text-base">
                            {formatPrice(book.price)}
                          </span>
                        </div>

                        {/* Buttons: fixed 2-column grid, compact on mobile */}
                        <div className="mt-auto grid grid-cols-2 gap-1.5 pt-3">
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-7 min-w-0 border-primary/30 px-1 text-[10px] text-primary hover:bg-primary/5 hover:text-primary sm:h-8 sm:text-xs"
                            onClick={() => {
                              addToCart(cartPayload);
                              toast.success("Added to cart");
                            }}
                          >
                            <ShoppingCart className="mr-0.5 h-3 w-3 shrink-0 sm:mr-1 sm:h-3.5 sm:w-3.5" />
                            <span className="truncate">Cart</span>
                          </Button>

                          <Button
                            size="sm"
                            className="h-7 min-w-0 px-1 text-[10px] font-semibold shadow-sm hover:shadow-md sm:h-8 sm:text-xs"
                            onClick={() => {
                              addToCart(cartPayload);
                              navigate({ to: "/checkout" });
                            }}
                          >
                            <span className="truncate">Buy Now</span>
                          </Button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>

              {/* Mobile hint that the row swipes */}
              <p className="mt-2 text-center text-[11px] text-muted-foreground sm:hidden">
                Swipe to see more →
              </p>
            </>
          )}
        </div>
      </section>
    </SiteLayout>
  );
}