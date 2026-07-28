import { Heart, ShoppingCart } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { formatPrice, type Book } from "@/hooks/use-catalogue";
import { useCart } from "@/hooks/use-cart";

export function BookCard({ book }: { book: Book }) {
  const cart = useCart();
  const outOfStock = book.quantity <= 0;
  const price = book.discount_price ?? book.price;

  return (
    <article className="card-lift group flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-[var(--shadow-soft)]">
      <div className="relative aspect-[3/4] overflow-hidden bg-muted">
        {book.cover_url ? (
          <img
            src={book.cover_url}
            alt={`Cover of ${book.title}`}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-108"
          />
        ) : (
          <div className="grid h-full place-items-center font-display text-sm text-muted-foreground">
            {book.title}
          </div>
        )}
        {outOfStock ? (
          <span className="font-button absolute top-3 left-3 rounded-full bg-foreground/85 px-3 py-1 text-[0.65rem] font-semibold tracking-widest text-background uppercase">
            Out of stock
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-5">
        {book.categories?.name ? (
          <p className="eyebrow text-[0.62rem]">{book.categories.name}</p>
        ) : null}
        <h3 className="mt-2 font-display text-lg leading-snug font-semibold">{book.title}</h3>
        <p className="mt-1 text-xs text-muted-foreground">
          {[book.authors?.name, book.publishers?.name].filter(Boolean).join(" · ")}
        </p>

        <div className="mt-4 flex items-baseline gap-2">
          <span className="font-display text-xl font-semibold text-primary">{formatPrice(price)}</span>
          {book.discount_price ? (
            <span className="text-sm text-muted-foreground line-through">{formatPrice(book.price)}</span>
          ) : null}
        </div>

        <div className="mt-5 flex gap-2 pt-1">
          <Button
            size="sm"
            className="flex-1"
            disabled={outOfStock}
            onClick={() => {
              cart.add({ bookId: book.id, title: book.title, price, cover: book.cover_url });
              toast.success(`${book.title} added to cart`);
            }}
          >
            <ShoppingCart />
            Add to Cart
          </Button>
          <Button
            size="icon"
            variant="outline"
            aria-label={`Add ${book.title} to wishlist`}
            onClick={() => toast.success("Saved to your wishlist")}
          >
            <Heart />
          </Button>
        </div>
      </div>
    </article>
  );
}
