import { Heart, ShoppingCart } from "lucide-react";
import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { formatPrice, type Book } from "@/hooks/use-catalogue";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";

export function BookCard({ book }: { book: Book }) {
  const navigate = useNavigate();

  const { addToCart } = useCart();

  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();

  const outOfStock = book.quantity <= 0;
  const hasDiscount = book.discount_price != null && book.discount_price < book.price;
  const price = book.discount_price ?? book.price;
  const discountPercent = hasDiscount
    ? Math.round(((book.price - book.discount_price!) / book.price) * 100)
    : 0;

  const liked = isInWishlist(book.id);
  const author = book.authors?.name;

  const cartPayload = {
    id: book.id,
    title: book.title,
    price,
    image: book.cover_url,
    author,
  };

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-[var(--shadow-soft)] transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[var(--shadow-elegant)]">
      {/* Cover */}
      <div className="relative">
        {book.cover_url ? (
          <div className="aspect-[3/4] w-full overflow-hidden bg-stone-100">
            <img
              src={book.cover_url}
              alt={book.title}
              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            />
          </div>
        ) : (
          <div className="flex aspect-[3/4] items-center justify-center bg-stone-100 px-4 text-center font-display text-base text-muted-foreground">
            {book.title}
          </div>
        )}

        {/* Wishlist button */}
        <Button
          size="icon"
          variant="secondary"
          aria-label={liked ? `Remove ${book.title} from wishlist` : `Add ${book.title} to wishlist`}
          className="absolute right-3 top-3 rounded-full bg-white/90 shadow-md backdrop-blur transition-transform hover:scale-110 hover:bg-white"
          onClick={() => {
            if (liked) {
              removeFromWishlist(book.id);
              toast.success("Removed from wishlist");
            } else {
              addToWishlist({
                id: book.id,
                title: book.title,
                price,
                image: book.cover_url,
              });
              toast.success("Added to wishlist");
            }
          }}
        >
          <Heart
            className={`h-5 w-5 transition-colors ${
              liked ? "fill-red-500 text-red-500" : "text-slate-600"
            }`}
          />
        </Button>

        {/* Badges */}
        <div className="absolute left-3 top-3 flex flex-col gap-1.5">
          {outOfStock && (
            <span className="rounded-full bg-slate-900/90 px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-white">
              Out of stock
            </span>
          )}
          {!outOfStock && hasDiscount && (
            <span className="rounded-full bg-primary px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-primary-foreground">
              {discountPercent}% off
            </span>
          )}
        </div>
      </div>

      {/* Details */}
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <h2 className="line-clamp-2 font-display text-base font-semibold leading-snug text-foreground sm:text-lg">
          {book.title}
        </h2>

        <p className="mt-1 truncate text-sm text-muted-foreground">
          {[author, book.publishers?.name].filter(Boolean).join(" • ")}
        </p>

        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-xl font-bold text-primary">{formatPrice(price)}</span>
          {hasDiscount && (
            <span className="text-sm text-muted-foreground line-through">
              {formatPrice(book.price)}
            </span>
          )}
        </div>

        <div className="mt-auto flex flex-col gap-2 pt-5 sm:flex-row">
          <Button
            size="sm"
            variant="outline"
            className="flex-1 border-primary/30 text-xs text-primary hover:bg-primary/5 hover:text-primary sm:text-sm"
            disabled={outOfStock}
            onClick={() => {
              addToCart(cartPayload);
              toast.success("Added to cart");
            }}
          >
            <ShoppingCart className="mr-1.5 h-3.5 w-3.5" />
            Add to Cart
          </Button>

          <Button
            size="sm"
            className="flex-1 text-xs sm:text-sm"
            disabled={outOfStock}
            onClick={() => {
              addToCart(cartPayload);
              navigate({ to: "/checkout" });
            }}
          >
            Buy Now
          </Button>
        </div>
      </div>
    </article>
  );
}