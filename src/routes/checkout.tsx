import { CatalogueGate } from "@/components/shop/CatalogueGate";
import { createFileRoute } from "@tanstack/react-router";
import { CreditCard, MapPin, Minus, Plus, ShoppingBag, Truck, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { useCart } from "@/context/CartContext";

export const Route = createFileRoute("/checkout")({
  component: () => (
    <CatalogueGate>
      <CheckoutPage />
    </CatalogueGate>
  ),
});

const PAYMENT_METHODS = [
  { value: "card", label: "Credit / Debit card" },
  { value: "upi", label: "UPI" },
  { value: "netbanking", label: "Net banking" },
  { value: "cod", label: "Cash on delivery" },
];

// Adjust these to match your actual pricing rules.
const SHIPPING_CHARGE = 150;
const GST_RATE = 0.05; // 5% — change to match the GST slab that applies to your catalogue

function CheckoutPage() {
  const { cart, totalPrice, increaseQuantity, decreaseQuantity, removeFromCart } = useCart();

  const shipping = cart.length === 0 ? 0 : SHIPPING_CHARGE;
  const gst = totalPrice * GST_RATE;
  const grandTotal = totalPrice + shipping + gst;

  return (
    <SiteLayout>
      <section className="min-h-screen bg-gradient-to-b from-stone-50 to-white pb-24 pt-28 sm:pt-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="mb-12 border-b border-border pb-8">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
              Almost there
            </p>
            <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
              Secure checkout
            </h1>
          </div>

          <div className="grid gap-8 lg:grid-cols-3">
            {/* Left */}
            <div className="space-y-6 lg:col-span-2">
              {/* Delivery address */}
              <div className="rounded-2xl border border-border bg-card p-5 shadow-[var(--shadow-soft)] sm:p-6 lg:p-8">
                <div className="mb-6 flex items-center gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-accent text-primary">
                    <MapPin className="h-5 w-5" />
                  </span>
                  <h2 className="font-display text-lg font-semibold text-foreground sm:text-xl">
                    Delivery address
                  </h2>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <Input placeholder="Full name" />
                  <Input placeholder="Phone number" />
                  <Input placeholder="Email address" className="sm:col-span-2" />
                  <Input placeholder="Pincode" />
                  <Input placeholder="City" />
                  <Input placeholder="House no / apartment" className="sm:col-span-2" />
                  <Input placeholder="Street / area" className="sm:col-span-2" />
                  <Input placeholder="State" className="sm:col-span-2" />
                </div>
              </div>

              {/* Delivery */}
              <div className="rounded-2xl border border-border bg-card p-5 shadow-[var(--shadow-soft)] sm:p-6 lg:p-8">
                <div className="mb-6 flex items-center gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-accent text-primary">
                    <Truck className="h-5 w-5" />
                  </span>
                  <h2 className="font-display text-lg font-semibold text-foreground sm:text-xl">
                    Delivery
                  </h2>
                </div>

                <div className="flex flex-col gap-2 rounded-xl border border-primary/20 bg-primary/5 p-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                  <div>
                    <h3 className="font-medium text-foreground">Standard delivery</h3>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Estimated 2–5 business days
                    </p>
                  </div>
                  <span className="text-sm font-semibold text-primary">
                    ₹{SHIPPING_CHARGE.toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Payment */}
              <div className="rounded-2xl border border-border bg-card p-5 shadow-[var(--shadow-soft)] sm:p-6 lg:p-8">
                <div className="mb-6 flex items-center gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-accent text-primary">
                    <CreditCard className="h-5 w-5" />
                  </span>
                  <h2 className="font-display text-lg font-semibold text-foreground sm:text-xl">
                    Payment method
                  </h2>
                </div>

                <div className="space-y-3">
                  {PAYMENT_METHODS.map((method, i) => (
                    <label
                      key={method.value}
                      className="flex cursor-pointer items-center gap-3 rounded-xl border border-border p-4 text-sm font-medium text-foreground transition-colors has-[:checked]:border-primary has-[:checked]:bg-primary/5"
                    >
                      <input
                        type="radio"
                        name="payment"
                        value={method.value}
                        defaultChecked={i === 0}
                        className="h-4 w-4 shrink-0 accent-primary"
                      />
                      <span className="min-w-0">{method.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: order summary */}
            <div>
              <div className="rounded-2xl border border-border bg-card p-5 shadow-[var(--shadow-elegant)] sm:p-6 lg:sticky lg:top-28 lg:p-8">
                <div className="mb-6 flex items-center gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-accent text-primary">
                    <ShoppingBag className="h-5 w-5" />
                  </span>
                  <h2 className="font-display text-lg font-semibold text-foreground sm:text-xl">
                    Order summary
                  </h2>
                </div>

                {cart.length === 0 ? (
                  <p className="py-6 text-center text-sm text-muted-foreground">
                    Your cart is empty.
                  </p>
                ) : (
                  <>
                    <div className="space-y-4">
                      {cart.map((item) => (
                        <div key={item.id} className="rounded-xl border border-border p-3">
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <h3 className="truncate text-sm font-semibold text-foreground">
                                {item.title}
                              </h3>
                              <p className="mt-1 text-sm text-muted-foreground">₹{item.price}</p>
                            </div>
                            <button
                              onClick={() => removeFromCart(item.id)}
                              aria-label={`Remove ${item.title}`}
                              className="shrink-0 text-muted-foreground transition-colors hover:text-destructive"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          </div>

                          <div className="mt-3 flex items-center gap-3">
                            <Button
                              size="icon"
                              variant="outline"
                              className="h-8 w-8"
                              onClick={() => decreaseQuantity(item.id)}
                              aria-label={`Decrease quantity of ${item.title}`}
                            >
                              <Minus className="h-3 w-3" />
                            </Button>
                            <span className="w-4 text-center text-sm font-medium">{item.quantity}</span>
                            <Button
                              size="icon"
                              variant="outline"
                              className="h-8 w-8"
                              onClick={() => increaseQuantity(item.id)}
                              aria-label={`Increase quantity of ${item.title}`}
                            >
                              <Plus className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="my-6 h-px bg-border" />

                    <div className="space-y-3 text-sm">
                      <div className="flex justify-between text-muted-foreground">
                        <span>Subtotal</span>
                        <span className="text-foreground">₹{totalPrice.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-muted-foreground">
                        <span>Shipping</span>
                        <span className="text-foreground">₹{shipping.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-muted-foreground">
                        <span>GST ({(GST_RATE * 100).toFixed(0)}%)</span>
                        <span className="text-foreground">₹{gst.toFixed(2)}</span>
                      </div>
                      <div className="h-px bg-border" />
                      <div className="flex justify-between text-lg font-semibold text-foreground">
                        <span>Total</span>
                        <span>₹{grandTotal.toFixed(2)}</span>
                      </div>
                    </div>

                    <Button className="mt-8 h-12 w-full text-base">Proceed to payment</Button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}