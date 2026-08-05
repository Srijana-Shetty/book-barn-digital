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
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card shadow-[var(--shadow-soft)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[var(--shadow-elegant)] sm:rounded-2xl">
      {/* Cover */}
      <div className="relative">
        {book.cover_url ? (
          <div className="aspect-[3/4] h-36 w-full overflow-hidden bg-stone-100 sm:h-44 md:h-48 lg:h-52">
            <img
              src={book.cover_url}
              alt={book.title}
              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            />
          </div>
        ) : (
          <div className="flex aspect-[3/4] items-center justify-center bg-stone-100 px-2 text-center font-display text-xs text-muted-foreground sm:text-sm">
            {book.title}
          </div>
        )}

        {/* Wishlist button */}
        <Button
          size="icon"
          variant="secondary"
          aria-label={liked ? `Remove ${book.title} from wishlist` : `Add ${book.title} to wishlist`}
          className="absolute right-1.5 top-1.5 h-7 w-7 rounded-full bg-white/90 shadow-md backdrop-blur transition-transform hover:scale-110 hover:bg-white sm:right-2 sm:top-2 sm:h-9 sm:w-9"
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
            className={`h-3.5 w-3.5 transition-colors sm:h-4 sm:w-4 ${
              liked ? "fill-red-500 text-red-500" : "text-slate-600"
            }`}
          />
        </Button>

        {/* Badges */}
        <div className="absolute left-1.5 top-1.5 flex flex-col gap-1 sm:left-3 sm:top-3 sm:gap-1.5">
          {outOfStock && (
            <span className="rounded-full bg-slate-900/90 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-white sm:px-3 sm:py-1 sm:text-[11px]">
              Out of stock
            </span>
          )}
          {!outOfStock && hasDiscount && (
            <span className="rounded-full bg-primary px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-primary-foreground sm:px-3 sm:py-1 sm:text-[11px]">
              {discountPercent}% off
            </span>
          )}
        </div>
      </div>

      {/* Details */}
      <div className="flex flex-1 flex-col p-2 sm:p-3">
        <h2 className="line-clamp-2 font-display text-xs font-semibold leading-snug text-foreground sm:text-sm">
          {book.title}
        </h2>

        <p className="mt-1 truncate text-[10px] text-muted-foreground sm:text-xs">
          {[author, book.publishers?.name].filter(Boolean).join(" • ")}
        </p>

        <div className="mt-1.5 flex items-baseline gap-1.5 sm:mt-2">
          <span className="text-sm font-bold text-primary sm:text-base">{formatPrice(price)}</span>
          {hasDiscount && (
            <span className="text-[10px] text-muted-foreground line-through sm:text-xs">
              {formatPrice(book.price)}
            </span>
          )}
        </div>

        {/* Buttons: fixed 2-column grid so they're always equal-width and
            side-by-side, regardless of screen size — no more stacking/collapsing. */}
        <div className="mt-auto grid grid-cols-2 gap-1.5 pt-3">
          <Button
            size="sm"
            variant="outline"
            className="h-7 min-w-0 border-primary/30 px-1 text-[10px] text-primary hover:bg-primary/5 hover:text-primary sm:h-8 sm:text-xs"
            disabled={outOfStock}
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
            disabled={outOfStock}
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
}