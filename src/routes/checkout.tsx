import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  Banknote,
  Copy,
  CreditCard,
  FileText,
  Loader2,
  MapPin,
  ShoppingBag,
  Smartphone,
  Truck,
  Upload,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { useCart } from "@/context/CartContext";
import { useSession } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/checkout")({
  head: () => ({
    meta: [
      { title: "Checkout | The Book Barn" },
      { name: "description", content: "Complete your order at The Book Barn." },
    ],
  }),
  component: CheckoutPage,
});

// ── Store configuration ─────────────────────────────────────────
// TODO: replace with the client's real UPI ID before going live.
const STORE_UPI_ID = "UPI_ID";
const SHIPPING_CHARGE = 150;
const GST_RATE = 0.05; // adjust to match the GST slab that applies to your catalogue
const MAX_FILE_MB = 5;
const ACCEPTED_TYPES = ["image/jpeg", "image/jpg", "image/png", "application/pdf"];

type PaymentMethod = "Cash on Delivery" | "UPI";

interface AddressForm {
  fullName: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
}

const EMPTY_ADDRESS: AddressForm = {
  fullName: "",
  phone: "",
  email: "",
  address: "",
  city: "",
  state: "",
  pincode: "",
};

function CheckoutPage() {
  const navigate = useNavigate();
  const { user } = useSession();
  const { cart, totalPrice, clearCart } = useCart();

  const [form, setForm] = useState<AddressForm>(EMPTY_ADDRESS);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("Cash on Delivery");
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [proofPreview, setProofPreview] = useState<string | null>(null);
  const [placing, setPlacing] = useState(false);

  const shipping = cart.length === 0 ? 0 : SHIPPING_CHARGE;
  const gst = totalPrice * GST_RATE;
  const discount = 0;
  const grandTotal = totalPrice + shipping + gst - discount;

  function setField(key: keyof AddressForm) {
    return (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm((f) => ({ ...f, [key]: e.target.value }));
  }

  async function copyUpiId() {
    try {
      await navigator.clipboard.writeText(STORE_UPI_ID);
      toast.success("UPI ID copied!");
    } catch {
      toast.error("Could not copy. Please copy it manually.");
    }
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ACCEPTED_TYPES.includes(file.type)) {
      toast.error("Only JPG, JPEG, PNG or PDF files are allowed.");
      e.target.value = "";
      return;
    }
    if (file.size > MAX_FILE_MB * 1024 * 1024) {
      toast.error(`File must be under ${MAX_FILE_MB}MB.`);
      e.target.value = "";
      return;
    }

    setProofFile(file);
    setProofPreview(file.type === "application/pdf" ? null : URL.createObjectURL(file));
  }

  function removeFile() {
    setProofFile(null);
    if (proofPreview) URL.revokeObjectURL(proofPreview);
    setProofPreview(null);
  }

  function validateAddress(): string | null {
    if (!form.fullName.trim()) return "Full name is required.";
    if (!/^\d{10}$/.test(form.phone.trim())) return "Enter a valid 10-digit phone number.";
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) return "Enter a valid email address.";
    if (!form.address.trim()) return "Address is required.";
    if (!form.city.trim()) return "City is required.";
    if (!form.state.trim()) return "State is required.";
    if (!/^\d{6}$/.test(form.pincode.trim())) return "Enter a valid 6-digit pincode.";
    return null;
  }

  async function handlePlaceOrder() {
    if (!user) {
      toast.error("Please sign in to place your order.");
      navigate({ to: "/auth" });
      return;
    }
    if (cart.length === 0) {
      toast.error("Your cart is empty.");
      return;
    }
    const addressError = validateAddress();
    if (addressError) {
      toast.error(addressError);
      return;
    }

    setPlacing(true);
    let orderId: string | null = null;

    try {
      // 1. Save the delivery address
      const { data: addressRow, error: addressInsertError } = await supabase
        .from("addresses")
        .insert({
          user_id: user.id,
          full_name: form.fullName.trim(),
          phone: form.phone.trim(),
          line1: form.address.trim(),
          city: form.city.trim(),
          state: form.state.trim(),
          pincode: form.pincode.trim(),
          country: "India",
        })
        .select("id")
        .single();
      if (addressInsertError) throw addressInsertError;

      // 2. Create the order
      const orderPaymentStatus = paymentMethod === "Cash on Delivery" ? "Pending" : "Pending Verification";
      const { data: orderRow, error: orderError } = await supabase
        .from("orders")
        .insert({
          user_id: user.id,
          shipping_address_id: addressRow.id,
          billing_address_id: addressRow.id,
          subtotal: totalPrice,
          shipping,
          discount,
          tax: gst,
          total: grandTotal,
          status: "Pending",
          payment_status: orderPaymentStatus,
        })
        .select("id, order_number")
        .single();
      if (orderError) throw orderError;
      orderId = orderRow.id;

      // 3. Save order line items
      const { error: itemsError } = await supabase.from("order_items").insert(
        cart.map((item) => ({
          order_id: orderId,
          book_id: item.id,
          title: item.title,
          quantity: item.quantity,
          unit_price: item.price,
          total: item.price * item.quantity,
        })),
      );
      if (itemsError) throw itemsError;

      // 4. Upload the payment proof, if provided. We store the storage PATH
      // (not a signed URL) so a fresh, valid URL can be generated whenever
      // it's viewed later — signed URLs expire, raw paths don't.
      let proofPath: string | null = null;
      if (paymentMethod === "UPI" && proofFile) {
        const ext = proofFile.name.split(".").pop();
        const path = `${user.id}/${orderId}.${ext}`;
        const { error: uploadError } = await supabase.storage
          .from("payment-screenshots")
          .upload(path, proofFile, { upsert: true, contentType: proofFile.type });
        if (uploadError) throw uploadError;
        proofPath = path;
      }

      // 5. Record the payment
      const { error: paymentError } = await supabase.from("payments").insert({
        order_id: orderId,
        user_id: user.id,
        method: paymentMethod,
        status: orderPaymentStatus,
        amount: grandTotal,
        screenshot_url: proofPath,
      });
      if (paymentError) throw paymentError;

      // Success
      clearCart();
      toast.success("Order placed successfully!");
      navigate({
        to: "/order-success",
        search: {
          orderId: orderRow.id,
          orderNumber: orderRow.order_number,
          paymentMethod,
        },
      });
    } catch (err) {
      console.error(err);
      toast.error(err instanceof Error ? err.message : "Could not place your order. Please try again.");
      if (orderId) await supabase.from("orders").delete().eq("id", orderId);
    } finally {
      setPlacing(false);
    }
  }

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
              Secure Checkout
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
                  <Input placeholder="Full name" value={form.fullName} onChange={setField("fullName")} required />
                  <Input
                    placeholder="Phone number"
                    value={form.phone}
                    onChange={setField("phone")}
                    inputMode="numeric"
                    maxLength={10}
                    required
                  />
                  <Input
                    placeholder="Email address"
                    type="email"
                    value={form.email}
                    onChange={setField("email")}
                    className="sm:col-span-2"
                    required
                  />
                  <Input
                    placeholder="Address"
                    value={form.address}
                    onChange={setField("address")}
                    className="sm:col-span-2"
                    required
                  />
                  <Input placeholder="City" value={form.city} onChange={setField("city")} required />
                  <Input placeholder="State" value={form.state} onChange={setField("state")} required />
                  <Input
                    placeholder="Pincode"
                    value={form.pincode}
                    onChange={setField("pincode")}
                    inputMode="numeric"
                    maxLength={6}
                    className="sm:col-span-2"
                    required
                  />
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
                    <p className="mt-1 text-sm text-muted-foreground">Estimated 2–5 business days</p>
                  </div>
                  <span className="text-sm font-semibold text-primary">₹{SHIPPING_CHARGE.toFixed(2)}</span>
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

                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="flex cursor-pointer flex-col gap-2 rounded-xl border border-border p-4 transition-colors has-[:checked]:border-primary has-[:checked]:bg-primary/5">
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="payment"
                        checked={paymentMethod === "Cash on Delivery"}
                        onChange={() => setPaymentMethod("Cash on Delivery")}
                        className="h-4 w-4 shrink-0 accent-primary"
                      />
                      <Banknote className="h-4 w-4 shrink-0 text-muted-foreground" />
                      <span className="text-sm font-semibold text-foreground">Cash on Delivery</span>
                    </div>
                    <p className="pl-10 text-xs text-muted-foreground">Pay when your order is delivered.</p>
                  </label>

                  <label className="flex cursor-pointer flex-col gap-2 rounded-xl border border-border p-4 transition-colors has-[:checked]:border-primary has-[:checked]:bg-primary/5">
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="payment"
                        checked={paymentMethod === "UPI"}
                        onChange={() => setPaymentMethod("UPI")}
                        className="h-4 w-4 shrink-0 accent-primary"
                      />
                      <Smartphone className="h-4 w-4 shrink-0 text-muted-foreground" />
                      <span className="text-sm font-semibold text-foreground">Pay via UPI</span>
                    </div>
                    <p className="pl-10 text-xs text-muted-foreground">Scan a QR code or use your UPI app.</p>
                  </label>
                </div>

                {/* UPI panel */}
                {paymentMethod === "UPI" && (
                  <div className="mt-4 space-y-6 rounded-xl bg-slate-50 p-4 sm:p-6">
                    <div className="flex flex-col items-center gap-2 text-center">
                      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                        UPI ID
                      </p>
                      <div className="flex items-center gap-2">
                        <p className="font-display text-lg font-semibold text-foreground">{STORE_UPI_ID}</p>
                        <button
                          type="button"
                          onClick={copyUpiId}
                          aria-label="Copy UPI ID"
                          className="grid h-8 w-8 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-white hover:text-primary"
                        >
                          <Copy className="h-4 w-4" />
                        </button>
                      </div>
                      <Button type="button" variant="outline" size="sm" onClick={copyUpiId} className="mt-1">
                        <Copy className="mr-1.5 h-3.5 w-3.5" />
                        Copy UPI ID
                      </Button>

                      <img
                        src="/images/upi-qr.png"
                        alt="UPI QR code"
                        className="mt-5 h-56 w-56 rounded-2xl border border-border bg-white object-contain p-3 shadow-sm"
                      />
                      <p className="mt-3 max-w-xs text-sm text-muted-foreground">
                        Scan using Google Pay, PhonePe, Paytm, BHIM or any UPI app.
                      </p>
                    </div>

                    <div>
                      <Label className="text-sm font-medium text-foreground">Upload payment screenshot</Label>
                      {!proofFile ? (
                        <label className="mt-2 flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed border-border bg-white p-6 text-center transition-colors hover:border-primary/40">
                          <Upload className="h-6 w-6 text-muted-foreground" />
                          <span className="text-sm text-muted-foreground">
                            JPG, JPEG, PNG or PDF, up to {MAX_FILE_MB}MB
                          </span>
                          <input
                            type="file"
                            accept="image/jpeg,image/jpg,image/png,application/pdf"
                            onChange={handleFileChange}
                            className="hidden"
                          />
                        </label>
                      ) : (
                        <div className="relative mt-2 inline-flex">
                          {proofPreview ? (
                            <img
                              src={proofPreview}
                              alt="Payment proof preview"
                              className="h-32 w-32 rounded-xl border border-border object-cover"
                            />
                          ) : (
                            <div className="flex h-32 w-32 flex-col items-center justify-center gap-2 rounded-xl border border-border bg-white p-2 text-center">
                              <FileText className="h-8 w-8 text-muted-foreground" />
                              <span className="truncate text-[11px] text-muted-foreground">
                                {proofFile.name}
                              </span>
                            </div>
                          )}
                          <button
                            type="button"
                            onClick={removeFile}
                            aria-label="Remove file"
                            className="absolute -right-2 -top-2 grid h-7 w-7 place-items-center rounded-full bg-white text-muted-foreground shadow-md hover:text-destructive"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                )}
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
                  <p className="py-6 text-center text-sm text-muted-foreground">Your cart is empty.</p>
                ) : (
                  <>
                    <div className="space-y-4">
                      {cart.map((item) => (
                        <div key={item.id} className="flex gap-3 rounded-xl border border-border p-3">
                          <div className="h-16 w-12 shrink-0 overflow-hidden rounded-lg bg-stone-100">
                            {item.image ? (
                              <img src={item.image} alt={item.title} className="h-full w-full object-cover" />
                            ) : null}
                          </div>
                          <div className="min-w-0 flex-1">
                            <h3 className="truncate text-sm font-semibold text-foreground">{item.title}</h3>
                            <p className="mt-1 text-xs text-muted-foreground">Qty {item.quantity}</p>
                            <p className="mt-1 text-sm font-medium text-foreground">
                              ₹{(item.price * item.quantity).toFixed(2)}
                            </p>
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
                        <span>Discount</span>
                        <span className="text-foreground">-₹{discount.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-muted-foreground">
                        <span>Tax (GST {(GST_RATE * 100).toFixed(0)}%)</span>
                        <span className="text-foreground">₹{gst.toFixed(2)}</span>
                      </div>
                      <div className="h-px bg-border" />
                      <div className="flex justify-between text-lg font-semibold text-foreground">
                        <span>Grand Total</span>
                        <span>₹{grandTotal.toFixed(2)}</span>
                      </div>
                    </div>

                    <Button
                      className="mt-8 h-12 w-full text-base"
                      onClick={handlePlaceOrder}
                      disabled={placing}
                    >
                      {placing ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Placing order…
                        </>
                      ) : (
                        "Place Order"
                      )}
                    </Button>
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