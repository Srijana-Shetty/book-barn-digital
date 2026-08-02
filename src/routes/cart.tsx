import { CatalogueGate } from "@/components/shop/CatalogueGate";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Minus, Plus, ShoppingCart, Trash2 } from "lucide-react";

import { SiteLayout } from "@/components/layout/SiteLayout";
import { Button } from "@/components/ui/button";
import { useCart } from "@/context/CartContext";

export const Route = createFileRoute("/cart")({
  head: () => ({
    meta: [
      { title: "Your Cart | The Book Barn" },
      { name: "description", content: "Review the books in your cart before checkout." },
    ],
  }),
  component: () => (
    <CatalogueGate>
      <CartPage />
    </CatalogueGate>
  ),
});

const SHIPPING_THRESHOLD_FREE = true; // standard delivery is free storewide, matches checkout page
const TAX_RATE = 0; // matches checkout page (tax currently shown as ₹0.00)

function CartPage() {
  const navigate = useNavigate();
  const { cart, totalItems, totalPrice, increaseQuantity, decreaseQuantity, removeFromCart, clearCart } =
    useCart();

  const shipping: number = SHIPPING_THRESHOLD_FREE ? 0 : 0;
  const tax = totalPrice * TAX_RATE;
  const grandTotal = totalPrice + shipping + tax;

  return (
    <SiteLayout>
      <section className="min-h-screen bg-gradient-to-b from-[#FBF8F1] to-white pb-24 pt-28 sm:pt-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="mb-12 border-b border-border pb-8">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
              Your bag
            </p>
            <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
              <h1 className="font-display text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
                Your Cart
              </h1>
              {totalItems > 0 && (
                <p className="text-sm text-muted-foreground">
                  {totalItems} {totalItems === 1 ? "item" : "items"}
                </p>
              )}
            </div>
          </div>

          {cart.length === 0 ? (
            <EmptyCart />
          ) : (
            <div className="grid gap-8 lg:grid-cols-3">
              {/* Left: cart items */}
              <div className="space-y-5 lg:col-span-2">
                {cart.map((item) => (
                  <motion.div
                    key={item.id}
                    layout
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                    className="group flex gap-5 rounded-2xl border border-border bg-card/90 p-5 shadow-[var(--shadow-soft)] backdrop-blur transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[var(--shadow-elegant)] sm:p-6"
                  >
                    {/* Cover */}
                    <div className="h-32 w-24 shrink-0 overflow-hidden rounded-xl bg-stone-100 shadow-inner sm:h-36 sm:w-28">
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.title}
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center px-2 text-center font-display text-xs text-muted-foreground">
                          {item.title}
                        </div>
                      )}
                    </div>

                    {/* Details */}
                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h2 className="truncate font-display text-lg font-semibold text-foreground">
                            {item.title}
                          </h2>
                          {item.author && (
                            <p className="mt-0.5 truncate text-sm text-muted-foreground">
                              {item.author}
                            </p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.id)}
                          aria-label={`Remove ${item.title} from cart`}
                          className="shrink-0 rounded-full p-1.5 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <p className="mt-1 text-lg font-semibold text-primary">₹{item.price}</p>

                      <div className="mt-auto flex items-center gap-3 pt-4">
                        <Button
                          size="icon"
                          variant="outline"
                          className="h-8 w-8 rounded-full"
                          onClick={() => decreaseQuantity(item.id)}
                          aria-label={`Decrease quantity of ${item.title}`}
                        >
                          <Minus className="h-3 w-3" />
                        </Button>
                        <span className="w-6 text-center text-sm font-medium text-foreground">
                          {item.quantity}
                        </span>
                        <Button
                          size="icon"
                          variant="outline"
                          className="h-8 w-8 rounded-full"
                          onClick={() => increaseQuantity(item.id)}
                          aria-label={`Increase quantity of ${item.title}`}
                        >
                          <Plus className="h-3 w-3" />
                        </Button>

                        <span className="ml-auto text-sm font-semibold text-foreground">
                          ₹{(item.price * item.quantity).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </motion.div>
                ))}

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={clearCart}
                    className="text-sm font-medium text-muted-foreground underline-offset-2 transition-colors hover:text-destructive hover:underline"
                  >
                    Clear cart
                  </button>
                </div>
              </div>

              {/* Right: order summary */}
              <div>
                <div className="sticky top-28 rounded-2xl border border-border bg-card/80 p-6 shadow-[var(--shadow-elegant)] backdrop-blur-md sm:p-8">
                  <h2 className="font-display text-xl font-semibold text-foreground">
                    Order summary
                  </h2>

                  <div className="mt-6 space-y-3 text-sm">
                    <div className="flex justify-between text-muted-foreground">
                      <span>Subtotal</span>
                      <span className="text-foreground">₹{totalPrice.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-muted-foreground">
                      <span>Shipping</span>
                      <span className="font-medium text-primary">
                        {shipping === 0 ? "FREE" : `₹${shipping.toFixed(2)}`}
                      </span>
                    </div>
                    <div className="flex justify-between text-muted-foreground">
                      <span>Tax</span>
                      <span className="text-foreground">₹{tax.toFixed(2)}</span>
                    </div>
                    <div className="h-px bg-border" />
                    <div className="flex justify-between text-lg font-semibold text-foreground">
                      <span>Grand total</span>
                      <span>₹{grandTotal.toFixed(2)}</span>
                    </div>
                  </div>

                  <Button
                    className="mt-8 h-12 w-full text-base"
                    onClick={() => navigate({ to: "/checkout" })}
                  >
                    Proceed to Checkout
                  </Button>

                  <Button
                    variant="ghost"
                    className="mt-2 h-10 w-full text-sm"
                    asChild
                  >
                    <Link to="/books">Continue shopping</Link>
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </SiteLayout>
  );
}

function EmptyCart() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="mx-auto flex max-w-lg flex-col items-center rounded-3xl border border-dashed border-border bg-card/90 px-10 py-20 text-center shadow-[var(--shadow-soft)] backdrop-blur"
    >
      <span className="grid h-24 w-24 place-items-center rounded-full bg-accent text-primary">
        <ShoppingCart className="h-11 w-11" strokeWidth={1.5} />
      </span>
      <h2 className="mt-8 font-display text-2xl font-semibold text-foreground">
        Your cart is empty
      </h2>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
        Looks like you haven't added any books yet. Explore the shelves and find your next read.
      </p>
      <Button asChild className="mt-8">
        <Link to="/books">Browse Books</Link>
      </Button>
    </motion.div>
  );
}