import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";

import {
  Package,
  Download,
} from "lucide-react";

import { downloadInvoice } from "@/lib/invoice";
import { Button } from "@/components/ui/button";
import { AccountShell } from "@/components/account/AccountShell";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/hooks/use-auth";

export const Route = createFileRoute("/account/orders")({
  component: OrdersPage,
});

const STATUS_STEPS = [
  "Pending",
  "Confirmed",
  "Packed",
  "Shipped",
  "Out for Delivery",
  "Delivered",
];

const STATUS_COLORS: Record<string, string> = {
  Pending: "bg-yellow-100 text-yellow-700",
  Confirmed: "bg-blue-100 text-blue-700",
  Packed: "bg-indigo-100 text-indigo-700",
  Shipped: "bg-purple-100 text-purple-700",
  "Out for Delivery": "bg-orange-100 text-orange-700",
  Delivered: "bg-green-100 text-green-700",
  Cancelled: "bg-red-100 text-red-700",
};

interface OrderItemRow {
  quantity: number;
  unit_price: number;
  total: number;
  books: { title: string } | null;
}

function OrdersPage() {
  const { user } = useSession();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!user) return;

    const channel = supabase
      .channel(`orders-${user.id}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "orders",
          filter: `user_id=eq.${user.id}`,
        },
        () => {
          queryClient.invalidateQueries({
            queryKey: ["orders", user.id],
          });
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, queryClient]);

  const { data: orders, isLoading, isFetching, error } = useQuery({
    queryKey: ["orders", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("orders")
        .select(`
          *,
          shipping_address:shipping_address_id(
            full_name,
            phone,
            line1,
            line2,
            city,
            state,
            pincode
          ),
          payments(
            method,
            status
          ),
          order_items(
            quantity,
            unit_price,
            total,
            books(
              title
            )
          )
        `)
        .eq("user_id", user!.id)
        .order("created_at", { ascending: false });

      if (error) throw error;

      return data;
    },
  });

  if (error) {
    console.error("Failed to load orders:", error);
  }

  if (!user) {
    return (
      <AccountShell title="My Orders" description="Track all your purchases">
        <p className="text-muted-foreground">Checking your session...</p>
      </AccountShell>
    );
  }

  return (
    <AccountShell
      title="My Orders"
      description="Track all your purchases"
    >
      {(isLoading || isFetching) && (
        <div className="space-y-4">
          <p>Loading orders...</p>
        </div>
      )}

      {!isLoading && error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-red-700">
          <p className="font-medium">Couldn't load your orders.</p>
          <p className="mt-1 text-sm">
            {error instanceof Error ? error.message : "Please try refreshing the page."}
          </p>
        </div>
      )}

      {!isLoading && !error && orders?.length === 0 && (
        <div className="rounded-2xl border border-border bg-card p-10 text-center shadow-sm">
          <Package className="mx-auto mb-4 h-12 w-12 text-primary" />

          <h2 className="text-2xl font-semibold">
            No Orders Yet
          </h2>

          <p className="mt-2 text-muted-foreground">
            Once you purchase books, they'll appear here.
          </p>
        </div>
      )}

      <div className="space-y-6">
        {!isLoading && !error && orders?.map((order) => {
          const payment = order.payments?.[0];

          const invoiceNumber = `INV-${new Date(order.created_at)
            .toISOString()
            .slice(0, 10)
            .replaceAll("-", "")}-${order.order_number}`;

          const orderItems = (order.order_items ?? []) as unknown as OrderItemRow[];
          const books = orderItems.map((item) => ({
            title: item.books?.title ?? "Book",
            quantity: item.quantity,
            price: item.unit_price,
          }));

          const currentStep = STATUS_STEPS.indexOf(order.status);

          return (
            <div
              key={order.id}
              className="rounded-2xl border border-border bg-card p-6 shadow-sm"
            >
              <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                <div>
                  <h3 className="text-lg font-semibold">
                    Order #{order.id.slice(0, 8).toUpperCase()}
                  </h3>

                  <p className="mt-1 text-sm text-muted-foreground">
                    {new Date(order.created_at).toLocaleString()}
                  </p>

                  {payment && (
                    <p className="mt-2 text-sm text-muted-foreground">
                      Payment :
                      <span className="font-medium">
                        {payment.method}
                      </span>
                    </p>
                  )}
                </div>

                <div className="flex flex-col items-start gap-3 md:items-end">

                  <p className="text-2xl font-bold">
                    ₹{order.total}
                  </p>

                  <span
                    className={`inline-flex rounded-full px-3 py-1 text-sm font-semibold ${
                      STATUS_COLORS[order.status]
                    }`}
                  >
                    {order.status}
                  </span>

                  <Button
                    className="mt-1 bg-primary text-primary-foreground font-semibold shadow-md hover:bg-primary/90 hover:shadow-lg transition-shadow"
                    onClick={() =>
                      downloadInvoice({
                        invoiceNumber,

                        orderNumber: order.order_number,

                        customerName:
                          order.shipping_address?.full_name ?? "",

                        phone:
                          order.shipping_address?.phone ?? "",

                        address: [
                          order.shipping_address?.line1,
                          order.shipping_address?.line2,
                          order.shipping_address?.city,
                          order.shipping_address?.state,
                          order.shipping_address?.pincode,
                        ]
                          .filter(Boolean)
                          .join(", "),

                        paymentMethod:
                          payment?.method ?? "Cash on Delivery",

                        paymentStatus:
                          payment?.status ?? order.payment_status,

                        orderStatus: order.status,

                        books,

                        subtotal: order.total,

                        gst: 0,

                        total: order.total,

                        orderDate: new Date(
                          order.created_at,
                        ).toLocaleDateString(),
                      })
                    }
                  >
                    <Download className="mr-2 h-4 w-4" />

                    Download Invoice
                  </Button>

                </div>
              </div>

              {order.status === "Cancelled" ? (
                <div className="mt-6 rounded-xl bg-red-100 p-4 text-center font-medium text-red-700">
                  ❌ This order has been cancelled.
                </div>
              ) : (
                <div className="mt-8">
                  <div className="flex justify-between">
                    {STATUS_STEPS.map((step, index) => {
                      const active = index <= currentStep;

                      return (
                        <div
                          key={step}
                          className="flex flex-1 flex-col items-center"
                        >
                          <div
                            className={`h-5 w-5 rounded-full border-2 ${
                              active
                                ? "border-green-600 bg-green-600"
                                : "border-gray-300 bg-white"
                            }`}
                          />

                          {index !== STATUS_STEPS.length - 1 && (
                            <div
                              className={`h-1 w-full ${
                                index < currentStep
                                  ? "bg-green-600"
                                  : "bg-gray-300"
                              }`}
                            />
                          )}

                          <p className="mt-2 text-center text-[10px] font-medium">
                            {step}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </AccountShell>
  );
}