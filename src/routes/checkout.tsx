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
  Store,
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
      {
        title: "Checkout | The Book Barn",
      },
      {
        name: "description",
        content: "Complete your order at The Book Barn.",
      },
    ],
  }),
  component: CheckoutPage,
});

// ------------------------------
// Store Configuration
// ------------------------------

const STORE_UPI_ID = "UPI_ID";
const GST_RATE = 0.05;
const MAX_FILE_MB = 5;

const ACCEPTED_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "application/pdf",
];

type PaymentMethod = "Cash at Store" | "UPI";

interface CustomerForm {
  fullName: string;
  phone: string;
  email: string;
}

const EMPTY_FORM: CustomerForm = {
  fullName: "",
  phone: "",
  email: "",
};

function CheckoutPage() {
  const navigate = useNavigate();

  const { user } = useSession();
  const { cart, totalPrice, clearCart } = useCart();

  const [form, setForm] =
    useState<CustomerForm>(EMPTY_FORM);

  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethod>("Cash at Store");

  const [proofFile, setProofFile] =
    useState<File | null>(null);

  const [proofPreview, setProofPreview] =
    useState<string | null>(null);

  const [placing, setPlacing] =
    useState(false);

  const shipping = 0;
  const discount = 0;
  const gst = totalPrice * GST_RATE;
  const grandTotal =
    totalPrice + gst - discount;

  function setField(
    key: keyof CustomerForm
  ) {
    return (
      e: React.ChangeEvent<HTMLInputElement>
    ) =>
      setForm((prev) => ({
        ...prev,
        [key]: e.target.value,
      }));
  }

  async function copyUpiId() {
    try {
      await navigator.clipboard.writeText(
        STORE_UPI_ID
      );
      toast.success("UPI ID copied");
    } catch {
      toast.error("Unable to copy");
    }
  }

  function handleFileChange(
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!ACCEPTED_TYPES.includes(file.type)) {
      toast.error(
        "Only JPG, PNG or PDF allowed."
      );
      return;
    }

    if (
      file.size >
      MAX_FILE_MB * 1024 * 1024
    ) {
      toast.error(
        `File must be under ${MAX_FILE_MB}MB`
      );
      return;
    }

    setProofFile(file);

    if (file.type === "application/pdf") {
      setProofPreview(null);
    } else {
      setProofPreview(
        URL.createObjectURL(file)
      );
    }
  }

  function removeFile() {
    if (proofPreview) {
      URL.revokeObjectURL(proofPreview);
    }

    setProofFile(null);
    setProofPreview(null);
  }

  function validateForm() {
    if (!form.fullName.trim())
      return "Enter your name.";

    if (
      !/^\d{10}$/.test(form.phone)
    )
      return "Enter valid phone number.";

    if (
      !/^\S+@\S+\.\S+$/.test(
        form.email
      )
    )
      return "Enter valid email.";

    return null;
  }

  async function handlePlaceOrder() {
    if (!user) {
      toast.error(
        "Please login first."
      );

      navigate({
        to: "/auth",
      });

      return;
    }

    if (!cart.length) {
      toast.error(
        "Your cart is empty."
      );
      return;
    }

    const error = validateForm();

    if (error) {
      toast.error(error);
      return;
    }

    setPlacing(true);

    try {
            // Create Order

      const { data: orderRow, error: orderError } =
        await supabase
          .from("orders")
          .insert({
            user_id: user.id,
            subtotal: totalPrice,
            shipping: 0,
            discount,
            tax: gst,
            total: grandTotal,
            status: "Pending",
            payment_status:
              paymentMethod === "Cash at Store"
                ? "Pending"
                : "Pending Verification",

            pickup: true,
          })
          .select("id, order_number")
          .single();

      if (orderError) throw orderError;

      let screenshotPath: string | null = null;

      if (
        paymentMethod === "UPI" &&
        proofFile
      ) {
        const extension =
          proofFile.name.split(".").pop();

        const path = `${user.id}/${orderRow.id}.${extension}`;

        const { error: uploadError } =
          await supabase.storage
            .from("payment-screenshots")
            .upload(path, proofFile, {
              upsert: true,
            });

        if (uploadError)
          throw uploadError;

        screenshotPath = path;
      }

      const { error: paymentError } =
        await supabase
          .from("payments")
          .insert({
            order_id: orderRow.id,
            user_id: user.id,
            amount: grandTotal,
            method: paymentMethod,
            status:
              paymentMethod ===
              "Cash at Store"
                ? "Pending"
                : "Pending Verification",
            screenshot_url:
              screenshotPath,
          });

      if (paymentError)
        throw paymentError;

      await supabase
        .from("order_items")
        .insert(
          cart.map((item) => ({
            order_id: orderRow.id,
            book_id: item.id,
            title: item.title,
            quantity: item.quantity,
            unit_price: item.price,
            total:
              item.price *
              item.quantity,
          }))
        );

      clearCart();

      toast.success(
        "Order placed successfully!"
      );

      navigate({
        to: "/order-success",
        search: {
          orderId: orderRow.id,
          orderNumber:
            orderRow.order_number,
          paymentMethod,
        },
      });
    } catch (err) {
      console.error(err);

      toast.error(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setPlacing(false);
    }
  }

  return (
    <SiteLayout>
      <section className="min-h-screen bg-gradient-to-b from-stone-50 to-white pt-28 pb-24">

        <div className="mx-auto max-w-7xl px-4">

          <div className="mb-12">

            <p className="text-xs uppercase tracking-[0.2em] text-primary font-semibold">
              Checkout
            </p>

            <h1 className="mt-2 text-4xl font-bold">
              Pickup From Store
            </h1>

            <p className="mt-3 text-muted-foreground">
              Complete your order and
              collect your books directly
              from The Book Barn.
            </p>

          </div>

          <div className="grid gap-8 lg:grid-cols-3">

            {/* LEFT SIDE */}

            <div className="space-y-6 lg:col-span-2">

              {/* CUSTOMER DETAILS */}

              <div className="rounded-2xl border bg-card p-6">

                <div className="mb-5 flex items-center gap-3">

                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary/10">

                    <MapPin className="h-5 w-5 text-primary" />

                  </span>

                  <h2 className="text-xl font-semibold">
                    Customer Details
                  </h2>

                </div>

                <div className="grid gap-4">

                  <Input
                    placeholder="Full Name"
                    value={form.fullName}
                    onChange={setField(
                      "fullName"
                    )}
                  />

                  <Input
                    placeholder="Phone Number"
                    value={form.phone}
                    onChange={setField(
                      "phone"
                    )}
                  />

                  <Input
                    placeholder="Email Address"
                    value={form.email}
                    onChange={setField(
                      "email"
                    )}
                  />

                </div>

              </div>

              {/* PICKUP */}

              <div className="rounded-2xl border bg-card p-6">

                <div className="mb-5 flex items-center gap-3">

                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary/10">

                    <Store className="h-5 w-5 text-primary" />

                  </span>

                  <h2 className="text-xl font-semibold">
                    Pickup From Store
                  </h2>

                </div>

                <div className="rounded-xl bg-primary/5 border border-primary/20 p-5">

                  <h3 className="font-semibold">
                    The Book Barn
                  </h3>

                  <p className="mt-2 text-muted-foreground">
                    📍 Kannur,
                    Bagalur Main Road,
                    Bangalore
                  </p>

                  <p className="mt-2 text-muted-foreground">
                    Collect your order
                    during store hours after
                    confirmation.
                  </p>

                  <p className="mt-4 font-semibold text-green-600">
                    Pickup Charge: FREE
                  </p>

                </div>

              </div>
                            {/* PAYMENT */}

              <div className="rounded-2xl border bg-card p-6">

                <div className="mb-5 flex items-center gap-3">

                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary/10">
                    <CreditCard className="h-5 w-5 text-primary" />
                  </span>

                  <h2 className="text-xl font-semibold">
                    Payment Method
                  </h2>

                </div>

                <div className="grid gap-4 sm:grid-cols-2">

                  <label className="cursor-pointer rounded-xl border p-4 transition hover:border-primary">

                    <div className="flex items-center gap-3">

                      <input
                        type="radio"
                        checked={paymentMethod === "Cash at Store"}
                        onChange={() =>
                          setPaymentMethod("Cash at Store")
                        }
                      />

                      <Banknote className="h-5 w-5" />

                      <span className="font-medium">
                        Cash at Store
                      </span>

                    </div>

                    <p className="mt-2 text-sm text-muted-foreground">
                      Pay while collecting your books.
                    </p>

                  </label>

                  <label className="cursor-pointer rounded-xl border p-4 transition hover:border-primary">

                    <div className="flex items-center gap-3">

                      <input
                        type="radio"
                        checked={paymentMethod === "UPI"}
                        onChange={() =>
                          setPaymentMethod("UPI")
                        }
                      />

                      <Smartphone className="h-5 w-5" />

                      <span className="font-medium">
                        UPI Payment
                      </span>

                    </div>

                    <p className="mt-2 text-sm text-muted-foreground">
                      Pay now using Google Pay, PhonePe, Paytm or BHIM.
                    </p>

                  </label>

                </div>

                {paymentMethod === "UPI" && (

                  <div className="mt-8 rounded-xl border bg-muted/30 p-6">

                    <div className="flex flex-col items-center">

                      <img
                        src="/images/upi-qr.png"
                        alt="UPI QR"
                        className="h-56 w-56 rounded-xl border bg-white p-2"
                      />

                      <p className="mt-5 text-xs uppercase tracking-wider text-muted-foreground">
                        UPI ID
                      </p>

                      <div className="mt-2 flex items-center gap-3">

                        <span className="font-semibold">
                          {STORE_UPI_ID}
                        </span>

                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          onClick={copyUpiId}
                        >
                          <Copy className="h-4 w-4" />
                        </Button>

                      </div>

                    </div>

                    <div className="mt-8">

                      <Label>
                        Upload Payment Screenshot
                      </Label>

                      {!proofFile ? (

                        <label className="mt-3 flex cursor-pointer flex-col items-center rounded-xl border-2 border-dashed p-8 hover:border-primary">

                          <Upload className="mb-3 h-8 w-8 text-muted-foreground" />

                          <p className="text-sm text-muted-foreground">
                            Click to upload screenshot
                          </p>

                          <input
                            type="file"
                            className="hidden"
                            accept="image/*,.pdf"
                            onChange={handleFileChange}
                          />

                        </label>

                      ) : (

                        <div className="relative mt-4 inline-block">

                          {proofPreview ? (

                            <img
                              src={proofPreview}
                              className="h-36 rounded-xl border"
                              alt=""
                            />

                          ) : (

                            <div className="flex h-36 w-36 flex-col items-center justify-center rounded-xl border">

                              <FileText className="h-8 w-8" />

                              <span className="mt-2 text-xs">
                                {proofFile.name}
                              </span>

                            </div>

                          )}

                          <button
                            type="button"
                            onClick={removeFile}
                            className="absolute -right-2 -top-2 rounded-full bg-white p-1 shadow"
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

            {/* RIGHT SIDE */}

            <div>

              <div className="sticky top-28 rounded-2xl border bg-card p-6 shadow-lg">

                <div className="mb-5 flex items-center gap-3">

                  <ShoppingBag className="h-6 w-6 text-primary" />

                  <h2 className="text-xl font-semibold">
                    Order Summary
                  </h2>

                </div>

                <div className="space-y-4">

                  {cart.map((item) => (

                    <div
                      key={item.id}
                      className="flex gap-3"
                    >

                      <div className="h-16 w-12 overflow-hidden rounded">

                        <img
                          src={item.image}
                          alt={item.title}
                          className="h-full w-full object-cover"
                        />

                      </div>

                      <div className="flex-1">

                        <h4 className="line-clamp-2 text-sm font-semibold">
                          {item.title}
                        </h4>

                        <p className="text-xs text-muted-foreground">
                          Qty : {item.quantity}
                        </p>

                        <p className="mt-1 font-medium">
                          ₹{(
                            item.price * item.quantity
                          ).toFixed(2)}
                        </p>

                      </div>

                    </div>

                  ))}

                </div>

                <div className="my-6 border-t" />

                <div className="space-y-3">

                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span>₹{totalPrice.toFixed(2)}</span>
                  </div>

                  <div className="flex justify-between">
                    <span>Pickup Charge</span>
                    <span className="text-green-600">
                      FREE
                    </span>
                  </div>

                  <div className="flex justify-between">
                    <span>GST</span>
                    <span>₹{gst.toFixed(2)}</span>
                  </div>

                  <div className="border-t pt-3 flex justify-between text-lg font-bold">
                    <span>Total</span>
                    <span>₹{grandTotal.toFixed(2)}</span>
                  </div>

                </div>

                <Button
                  className="mt-8 w-full h-12"
                  disabled={placing}
                  onClick={handlePlaceOrder}
                >
                  {placing ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Placing Order...
                    </>
                  ) : (
                    "Place Order"
                  )}
                </Button>

              </div>

            </div>

          </div>

        </div>

      </section>

    </SiteLayout>

  );

}