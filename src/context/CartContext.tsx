import { useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { useSession } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";

// ── Public shape kept identical to the old localStorage-based CartContext ──
// so BookCard, Navbar, cart.tsx and checkout.tsx don't need to change at all.
export interface CartItem {
  id: string; // book id
  title: string;
  price: number;
  image?: string;
  author?: string;
  quantity: number;
}

interface CartRow {
  id: string;
  quantity: number;
  book_id: string;
  books: {
    id: string;
    title: string;
    price: number;
    discount_price: number | null;
    cover_url: string | null;
    authors: { name: string } | null;
  } | null;
}

function cartQueryKey(userId?: string) {
  return ["cart", userId] as const;
}

async function fetchCart(userId: string): Promise<CartItem[]> {
  const { data, error } = await supabase
    .from("cart_items")
    .select(
      "id, quantity, book_id, books ( id, title, price, discount_price, cover_url, authors ( name ) )",
    )
    .eq("user_id", userId)
    .order("created_at", { ascending: true });
  if (error) throw error;

  return ((data ?? []) as unknown as CartRow[])
    .filter((row) => row.books)
    .map((row) => ({
      id: row.books!.id,
      title: row.books!.title,
      price: row.books!.discount_price ?? row.books!.price,
      image: row.books!.cover_url ?? undefined,
      author: row.books!.authors?.name,
      quantity: row.quantity,
    }));
}

export function useCart() {
  const { user } = useSession();
  const queryClient = useQueryClient();
  const queryKey = cartQueryKey(user?.id);

  const { data } = useQuery({
    queryKey,
    queryFn: () => fetchCart(user!.id),
    enabled: !!user,
  });

  const cart = data ?? [];

  function requireAuth(): boolean {
    if (!user) {
      toast.error("Please sign in to manage your cart.");
      return false;
    }
    return true;
  }

  const addToCart = useMutation({
    mutationFn: async (book: Omit<CartItem, "quantity">) => {
      if (!user) throw new Error("not signed in");

      const { data: existing, error: findError } = await supabase
        .from("cart_items")
        .select("id, quantity")
        .eq("user_id", user.id)
        .eq("book_id", book.id)
        .maybeSingle();
      if (findError) throw findError;

      if (existing) {
        const { error } = await supabase
          .from("cart_items")
          .update({ quantity: existing.quantity + 1 })
          .eq("id", existing.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("cart_items")
          .insert({ user_id: user.id, book_id: book.id, quantity: 1 });
        if (error) throw error;
      }
    },
    onMutate: async (book) => {
      if (!user) return;
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData<CartItem[]>(queryKey) ?? [];
      const existing = previous.find((i) => i.id === book.id);
      const next = existing
        ? previous.map((i) => (i.id === book.id ? { ...i, quantity: i.quantity + 1 } : i))
        : [...previous, { ...book, quantity: 1 }];
      queryClient.setQueryData(queryKey, next);
      return { previous };
    },
    onError: (_err, _book, context) => {
      if (context?.previous) queryClient.setQueryData(queryKey, context.previous);
      toast.error("Could not add to cart. Please try again.");
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey }),
  });

  const removeFromCart = useMutation({
    mutationFn: async (id: string) => {
      if (!user) throw new Error("not signed in");
      const { error } = await supabase
        .from("cart_items")
        .delete()
        .eq("user_id", user.id)
        .eq("book_id", id);
      if (error) throw error;
    },
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData<CartItem[]>(queryKey) ?? [];
      queryClient.setQueryData(
        queryKey,
        previous.filter((i) => i.id !== id),
      );
      return { previous };
    },
    onError: (_err, _id, context) => {
      if (context?.previous) queryClient.setQueryData(queryKey, context.previous);
      toast.error("Could not remove item. Please try again.");
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey }),
  });

  const changeQuantity = useMutation({
    mutationFn: async ({ id, delta }: { id: string; delta: 1 | -1 }) => {
      if (!user) throw new Error("not signed in");
      const { data: existing, error: findError } = await supabase
        .from("cart_items")
        .select("id, quantity")
        .eq("user_id", user.id)
        .eq("book_id", id)
        .maybeSingle();
      if (findError) throw findError;
      if (!existing) return;

      const nextQty = existing.quantity + delta;
      if (nextQty <= 0) {
        const { error } = await supabase.from("cart_items").delete().eq("id", existing.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("cart_items")
          .update({ quantity: nextQty })
          .eq("id", existing.id);
        if (error) throw error;
      }
    },
    onMutate: async ({ id, delta }) => {
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData<CartItem[]>(queryKey) ?? [];
      const next = previous
        .map((i) => (i.id === id ? { ...i, quantity: i.quantity + delta } : i))
        .filter((i) => i.quantity > 0);
      queryClient.setQueryData(queryKey, next);
      return { previous };
    },
    onError: (_err, _vars, context) => {
      if (context?.previous) queryClient.setQueryData(queryKey, context.previous);
      toast.error("Could not update quantity. Please try again.");
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey }),
  });

  const clearCart = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error("not signed in");
      const { error } = await supabase.from("cart_items").delete().eq("user_id", user.id);
      if (error) throw error;
    },
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData<CartItem[]>(queryKey) ?? [];
      queryClient.setQueryData(queryKey, []);
      return { previous };
    },
    onError: (_err, _vars, context) => {
      if (context?.previous) queryClient.setQueryData(queryKey, context.previous);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey }),
  });

  const totalItems = useMemo(() => cart.reduce((total, item) => total + item.quantity, 0), [cart]);
  const totalPrice = useMemo(
    () => cart.reduce((total, item) => total + item.price * item.quantity, 0),
    [cart],
  );

  return {
    cart,
    addToCart: (book: Omit<CartItem, "quantity">) => {
      if (!requireAuth()) return;
      addToCart.mutate(book);
    },
    removeFromCart: (id: string) => {
      if (!requireAuth()) return;
      removeFromCart.mutate(id);
    },
    increaseQuantity: (id: string) => {
      if (!requireAuth()) return;
      changeQuantity.mutate({ id, delta: 1 });
    },
    decreaseQuantity: (id: string) => {
      if (!requireAuth()) return;
      changeQuantity.mutate({ id, delta: -1 });
    },
    clearCart: () => {
      if (!user) return;
      clearCart.mutate();
    },
    totalItems,
    totalPrice,
  };
}