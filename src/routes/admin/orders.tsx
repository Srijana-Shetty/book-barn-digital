import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FileText, ShieldCheck, Truck, XCircle } from "lucide-react";
import { toast } from "sonner";

import { AdminShell } from "@/components/admin/AdminShell";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPrice } from "@/hooks/use-catalogue";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/admin/orders")({
  head: () => ({
    meta: [
      { title: "Orders | The Book Barn Admin" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminOrdersPage,
});

type OrderRow = {
  id: string;
  order_number: string;
  status: string;
  payment_status: string;
  total: number;
  created_at: string;
  shipping_address: { full_name: string; phone: string } | null;
  payments: { id: string; method: string; status: string; screenshot_url: string | null }[];
};

const PAYMENT_STATUS_STYLES: Record<string, string> = {
  Pending: "bg-amber-100 text-amber-700",
  "Pending Verification": "bg-blue-100 text-blue-700",
  Paid: "bg-emerald-100 text-emerald-700",
  Failed: "bg-rose-100 text-rose-700",
};

const ORDER_STATUS_STYLES: Record<string, string> = {
  Pending: "bg-amber-100 text-amber-700",
  Confirmed: "bg-blue-100 text-blue-700",
  Packed: "bg-indigo-100 text-indigo-700",
  Shipped: "bg-purple-100 text-purple-700",
  Delivered: "bg-emerald-100 text-emerald-700",
  Cancelled: "bg-rose-100 text-rose-700",
};

function badge(styles: Record<string, string>, value: string) {
  return styles[value] ?? "bg-slate-100 text-slate-700";
}

function useOrders() {
  return useQuery({
    queryKey: ["admin", "orders"],
    queryFn: async (): Promise<OrderRow[]> => {
      const { data, error } = await supabase
        .from("orders")
        .select(
          `id, order_number, status, payment_status, total, created_at,
           shipping_address:shipping_address_id ( full_name, phone ),
           payments ( id, method, status, screenshot_url )`,
        )
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as unknown as OrderRow[];
    },
  });
}

function AdminOrdersPage() {
  const { data: orders, isLoading } = useOrders();
  const queryClient = useQueryClient();
  const [previewOrder, setPreviewOrder] = useState<OrderRow | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);

  const updateOrder = useMutation({
    mutationFn: async ({
      orderId,
      paymentId,
      orderStatus,
      paymentStatus,
    }: {
      orderId: string;
      paymentId?: string;
      orderStatus?: string;
      paymentStatus?: string;
    }) => {
      if (orderStatus) {
        const { error } = await supabase.from("orders").update({ status: orderStatus }).eq("id", orderId);
        if (error) throw error;
      }
      if (paymentStatus) {
        const { error: orderPayErr } = await supabase
          .from("orders")
          .update({ payment_status: paymentStatus })
          .eq("id", orderId);
        if (orderPayErr) throw orderPayErr;

        if (paymentId) {
          const { error: paymentErr } = await supabase
            .from("payments")
            .update({ status: paymentStatus })
            .eq("id", paymentId);
          if (paymentErr) throw paymentErr;
        }
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "orders"] });
      toast.success("Order updated.");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  async function openScreenshot(order: OrderRow) {
    const path = order.payments[0]?.screenshot_url;
    if (!path) return;
    setPreviewOrder(order);
    setPreviewLoading(true);
    setPreviewUrl(null);

    const { data, error } = await supabase.storage
      .from("payment-screenshots")
      .createSignedUrl(path, 60 * 10); // fresh 10-minute link, generated on demand
    setPreviewLoading(false);

    if (error) {
      toast.error("Could not load the payment proof.");
      return;
    }
    setPreviewUrl(data.signedUrl);
  }

  return (
    <AdminShell title="Orders" description="Manage orders, payments and delivery status">
      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-20 rounded-2xl" />
          ))}
        </div>
      ) : !orders?.length ? (
        <EmptyState title="No orders yet" description="Orders will appear here as customers check out." />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-border bg-white shadow-sm">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead>
              <tr className="border-b border-border bg-slate-50 text-xs uppercase tracking-wide text-muted-foreground">
                <th className="px-4 py-3 font-medium">Customer</th>
                <th className="px-4 py-3 font-medium">Phone</th>
                <th className="px-4 py-3 font-medium">Payment Method</th>
                <th className="px-4 py-3 font-medium">Payment Status</th>
                <th className="px-4 py-3 font-medium">Order Status</th>
                <th className="px-4 py-3 font-medium">Proof</th>
                <th className="px-4 py-3 font-medium">Total</th>
                <th className="px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {orders.map((order) => {
                const payment = order.payments[0];
                const isUpi = payment?.method === "UPI";
                const isPending = order.payment_status === "Pending Verification";

                return (
                  <tr key={order.id} className="align-top">
                    <td className="px-4 py-4">
                      <p className="font-medium text-foreground">
                        {order.shipping_address?.full_name ?? "—"}
                      </p>
                      <p className="text-xs text-muted-foreground">#{order.order_number}</p>
                    </td>
                    <td className="px-4 py-4 text-foreground">{order.shipping_address?.phone ?? "—"}</td>
                    <td className="px-4 py-4 text-foreground">{payment?.method ?? "—"}</td>
                    <td className="px-4 py-4">
                      <span
                        className={`inline-block rounded-full px-2.5 py-1 text-xs font-medium ${badge(PAYMENT_STATUS_STYLES, order.payment_status)}`}
                      >
                        {order.payment_status}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <span
                        className={`inline-block rounded-full px-2.5 py-1 text-xs font-medium ${badge(ORDER_STATUS_STYLES, order.status)}`}
                      >
                        {order.status}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      {isUpi && payment?.screenshot_url ? (
                        <button
                          type="button"
                          onClick={() => openScreenshot(order)}
                          className="flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-1.5 text-xs font-medium text-primary hover:bg-primary/5"
                        >
                          <FileText className="h-3.5 w-3.5" />
                          View
                        </button>
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </td>
                    <td className="px-4 py-4 font-semibold text-foreground">{formatPrice(order.total)}</td>
                    <td className="px-4 py-4">
                      <div className="flex flex-wrap gap-2">
                        {isUpi && isPending && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => openScreenshot(order)}
                            disabled={updateOrder.isPending}
                          >
                            <ShieldCheck className="mr-1.5 h-3.5 w-3.5" />
                            Verify Payment
                          </Button>
                        )}
                        {order.payment_status !== "Paid" && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              updateOrder.mutate({
                                orderId: order.id,
                                paymentId: payment?.id,
                                paymentStatus: "Paid",
                              })
                            }
                            disabled={updateOrder.isPending}
                          >
                            Mark as Paid
                          </Button>
                        )}
                        {order.status !== "Delivered" && order.status !== "Cancelled" && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              updateOrder.mutate({ orderId: order.id, orderStatus: "Delivered" })
                            }
                            disabled={updateOrder.isPending}
                          >
                            <Truck className="mr-1.5 h-3.5 w-3.5" />
                            Mark as Delivered
                          </Button>
                        )}
                        {order.status !== "Cancelled" && (
                          <Button
                            size="sm"
                            variant="outline"
                            className="text-destructive hover:bg-destructive/5"
                            onClick={() =>
                              updateOrder.mutate({ orderId: order.id, orderStatus: "Cancelled" })
                            }
                            disabled={updateOrder.isPending}
                          >
                            <XCircle className="mr-1.5 h-3.5 w-3.5" />
                            Cancel Order
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Payment proof preview dialog */}
      <Dialog open={!!previewOrder} onOpenChange={(open) => !open && setPreviewOrder(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>
              Payment proof — #{previewOrder?.order_number}
            </DialogTitle>
          </DialogHeader>

          {previewLoading ? (
            <Skeleton className="h-80 w-full rounded-xl" />
          ) : previewUrl ? (
            previewUrl.match(/\.pdf($|\?)/i) ? (
              <a
                href={previewUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 rounded-xl border border-border p-4 text-sm font-medium text-primary hover:bg-primary/5"
              >
                <FileText className="h-5 w-5" />
                Open PDF in a new tab
              </a>
            ) : (
              <img src={previewUrl} alt="Payment proof" className="w-full rounded-xl border border-border" />
            )
          ) : (
            <p className="text-sm text-muted-foreground">No proof available.</p>
          )}

          {previewOrder && (
            <div className="mt-4 flex flex-wrap gap-2">
              <Button
                onClick={() => {
                  updateOrder.mutate({
                    orderId: previewOrder.id,
                    paymentId: previewOrder.payments[0]?.id,
                    paymentStatus: "Paid",
                  });
                  setPreviewOrder(null);
                }}
                disabled={updateOrder.isPending}
              >
                Mark as Paid
              </Button>
              <Button
                variant="outline"
                className="text-destructive hover:bg-destructive/5"
                onClick={() => {
                  updateOrder.mutate({
                    orderId: previewOrder.id,
                    paymentId: previewOrder.payments[0]?.id,
                    paymentStatus: "Failed",
                  });
                  setPreviewOrder(null);
                }}
                disabled={updateOrder.isPending}
              >
                Mark as Failed
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </AdminShell>
  );
}