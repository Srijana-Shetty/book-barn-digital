import { createFileRoute, Link } from "@tanstack/react-router";
import { addBusinessDays, format } from "date-fns";
import { CheckCircle2 } from "lucide-react";
import { z } from "zod";

import { SiteLayout } from "@/components/layout/SiteLayout";
import { Button } from "@/components/ui/button";

const searchSchema = z.object({
  orderId: z.string(),
  orderNumber: z.string(),
  paymentMethod: z.enum(["Cash on Delivery", "UPI"]),
});

export const Route = createFileRoute("/order-success")({
  validateSearch: searchSchema,
  head: () => ({
    meta: [
      { title: "Order Placed | The Book Barn" },
      { name: "description", content: "Your order has been placed successfully." },
    ],
  }),
  component: OrderSuccessPage,
});

function OrderSuccessPage() {
  const { orderNumber, paymentMethod } = Route.useSearch();

  const estimatedFrom = format(addBusinessDays(new Date(), 2), "d MMM");
  const estimatedTo = format(addBusinessDays(new Date(), 5), "d MMM");

  return (
    <SiteLayout>
      <section className="min-h-screen bg-gradient-to-b from-stone-50 to-white pb-24 pt-28 sm:pt-32">
        <div className="mx-auto max-w-lg px-4 sm:px-6">
          <div className="rounded-3xl border border-border bg-card p-8 text-center shadow-[var(--shadow-elegant)] sm:p-10">
            <span className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-primary/10 text-primary">
              <CheckCircle2 className="h-10 w-10" strokeWidth={1.5} />
            </span>

            <h1 className="mt-6 font-display text-3xl font-semibold text-foreground">Thank You!</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Your order has been placed successfully.
            </p>

            <div className="mt-8 space-y-3 rounded-2xl border border-border bg-slate-50 p-5 text-left text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Order Number</span>
                <span className="font-medium text-foreground">{orderNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Payment Method</span>
                <span className="font-medium text-foreground">{paymentMethod}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Estimated Delivery</span>
                <span className="font-medium text-foreground">
                  {estimatedFrom} – {estimatedTo}
                </span>
              </div>
            </div>

            {paymentMethod === "UPI" && (
              <p className="mt-4 text-xs text-muted-foreground">
                We'll verify your UPI payment shortly. You can track the status from your account.
              </p>
            )}

            <Button asChild className="mt-8 w-full">
              <Link to="/books">Continue Shopping</Link>
            </Button>
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}