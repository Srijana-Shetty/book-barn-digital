import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { MapPin, Pencil, Plus, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { AccountShell } from "@/components/account/AccountShell";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useSession } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/account/addresses")({
  head: () => ({
    meta: [{ title: "Saved Addresses | The Book Barn" }],
  }),
  component: AddressesPage,
});

interface AddressRow {
  id: string;
  label: string | null;
  full_name: string;
  phone: string;
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  pincode: string;
  is_default: boolean;
}

const EMPTY_FORM = {
  label: "",
  full_name: "",
  phone: "",
  line1: "",
  city: "",
  state: "",
  pincode: "",
};

function useAddresses(userId?: string) {
  return useQuery({
    queryKey: ["account", "addresses", userId],
    enabled: !!userId,
    queryFn: async (): Promise<AddressRow[]> => {
      const { data, error } = await supabase
        .from("addresses")
        .select("id, label, full_name, phone, line1, line2, city, state, pincode, is_default")
        .eq("user_id", userId!)
        .order("is_default", { ascending: false })
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });
}

function AddressesPage() {
  const { user } = useSession();
  const queryClient = useQueryClient();
  const { data: addresses, isLoading } = useAddresses(user?.id);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);

  function openNew() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setDialogOpen(true);
  }

  function openEdit(address: AddressRow) {
    setEditingId(address.id);
    setForm({
      label: address.label ?? "",
      full_name: address.full_name,
      phone: address.phone,
      line1: address.line1,
      city: address.city,
      state: address.state,
      pincode: address.pincode,
    });
    setDialogOpen(true);
  }

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["account", "addresses", user?.id] });

  const saveAddress = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error("Not signed in");
      const payload = { ...form, user_id: user.id };
      if (editingId) {
        const { error } = await supabase.from("addresses").update(payload).eq("id", editingId);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("addresses").insert(payload);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      toast.success(editingId ? "Address updated." : "Address added.");
      setDialogOpen(false);
      invalidate();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const deleteAddress = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("addresses").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Address removed.");
      invalidate();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const setDefault = useMutation({
    mutationFn: async (id: string) => {
      if (!user) throw new Error("Not signed in");
      // Unset any existing default, then set the chosen one.
      const { error: clearError } = await supabase
        .from("addresses")
        .update({ is_default: false })
        .eq("user_id", user.id);
      if (clearError) throw clearError;
      const { error } = await supabase.from("addresses").update({ is_default: true }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Default address updated.");
      invalidate();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <AccountShell title="Saved addresses" description="Manage where your orders get delivered.">
      <div className="mb-6 flex justify-end">
        <Button onClick={openNew}>
          <Plus className="mr-2 h-4 w-4" />
          Add address
        </Button>
      </div>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <Skeleton className="h-40 rounded-2xl" />
          <Skeleton className="h-40 rounded-2xl" />
        </div>
      ) : !addresses?.length ? (
        <EmptyState
          icon={MapPin}
          title="No saved addresses"
          description="Add an address to speed up checkout next time."
          action={<Button onClick={openNew}>Add address</Button>}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {addresses.map((address) => (
            <div
              key={address.id}
              className="relative rounded-2xl border border-border bg-card p-5 shadow-[var(--shadow-soft)]"
            >
              {address.is_default && (
                <span className="absolute right-4 top-4 flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 text-[11px] font-medium text-primary">
                  <Star className="h-3 w-3 fill-current" /> Default
                </span>
              )}
              <p className="font-display text-base font-semibold text-foreground">
                {address.label || address.full_name}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">{address.full_name}</p>
              <p className="text-sm text-muted-foreground">{address.phone}</p>
              <p className="mt-2 text-sm text-foreground">
                {address.line1}, {address.city}, {address.state} — {address.pincode}
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                {!address.is_default && (
                  <Button size="sm" variant="outline" onClick={() => setDefault.mutate(address.id)}>
                    Set as default
                  </Button>
                )}
                <Button size="sm" variant="outline" onClick={() => openEdit(address)}>
                  <Pencil className="mr-1.5 h-3.5 w-3.5" />
                  Edit
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="text-destructive hover:bg-destructive/5"
                  onClick={() => deleteAddress.mutate(address.id)}
                >
                  <Trash2 className="mr-1.5 h-3.5 w-3.5" />
                  Delete
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingId ? "Edit address" : "Add address"}</DialogTitle>
          </DialogHeader>
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              saveAddress.mutate();
            }}
          >
            <div className="space-y-2">
              <Label htmlFor="a-label">Label (optional)</Label>
              <Input
                id="a-label"
                placeholder="Home, Office…"
                value={form.label}
                onChange={(e) => setForm((f) => ({ ...f, label: e.target.value }))}
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="a-name">Full name</Label>
                <Input
                  id="a-name"
                  required
                  value={form.full_name}
                  onChange={(e) => setForm((f) => ({ ...f, full_name: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="a-phone">Phone</Label>
                <Input
                  id="a-phone"
                  required
                  inputMode="numeric"
                  maxLength={10}
                  value={form.phone}
                  onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="a-line1">Address</Label>
              <Input
                id="a-line1"
                required
                value={form.line1}
                onChange={(e) => setForm((f) => ({ ...f, line1: e.target.value }))}
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="a-city">City</Label>
                <Input
                  id="a-city"
                  required
                  value={form.city}
                  onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="a-state">State</Label>
                <Input
                  id="a-state"
                  required
                  value={form.state}
                  onChange={(e) => setForm((f) => ({ ...f, state: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="a-pincode">Pincode</Label>
                <Input
                  id="a-pincode"
                  required
                  inputMode="numeric"
                  maxLength={6}
                  value={form.pincode}
                  onChange={(e) => setForm((f) => ({ ...f, pincode: e.target.value }))}
                />
              </div>
            </div>
            <Button type="submit" className="w-full" disabled={saveAddress.isPending}>
              {saveAddress.isPending ? "Saving…" : editingId ? "Save changes" : "Add address"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </AccountShell>
  );
}