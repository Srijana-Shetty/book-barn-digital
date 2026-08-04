import { useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { useSession } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";

// ── Public shape kept identical to the old localStorage-based WishlistContext ──
export interface WishlistItem {
  id: string; // book id
  title: string;
  price: number;
  image?: string;
}

interface WishlistRow {
  id: string;
  book_id: string;
  books: {
    id: string;
    title: string;
    price: number;
    discount_price: number | null;
    cover_url: string | null;
  } | null;
}

function wishlistQueryKey(userId?: string) {
  return ["wishlist", userId] as const;
}

async function fetchWishlist(userId: string): Promise<WishlistItem[]> {
  const { data, error } = await supabase
    .from("wishlist_items")
    .select("id, book_id, books ( id, title, price, discount_price, cover_url )")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (error) throw error;

  return ((data ?? []) as unknown as WishlistRow[])
    .filter((row) => row.books)
    .map((row) => ({
      id: row.books!.id,
      title: row.books!.title,
      price: row.books!.discount_price ?? row.books!.price,
      image: row.books!.cover_url ?? undefined,
    }));
}

export function useWishlist() {
  const { user } = useSession();
  const queryClient = useQueryClient();
  const queryKey = wishlistQueryKey(user?.id);

  const { data } = useQuery({
    queryKey,
    queryFn: () => fetchWishlist(user!.id),
    enabled: !!user,
  });

  const wishlist = data ?? [];

  function requireAuth(): boolean {
    if (!user) {
      toast.error("Please sign in to use your wishlist.");
      return false;
    }
    return true;
  }

  const addToWishlist = useMutation({
    mutationFn: async (book: WishlistItem) => {
      if (!user) throw new Error("not signed in");
      const { error } = await supabase
        .from("wishlist_items")
        .insert({ user_id: user.id, book_id: book.id });
      if (error) throw error;
    },
    onMutate: async (book) => {
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData<WishlistItem[]>(queryKey) ?? [];
      if (!previous.some((i) => i.id === book.id)) {
        queryClient.setQueryData(queryKey, [book, ...previous]);
      }
      return { previous };
    },
    onError: (_err, _book, context) => {
      if (context?.previous) queryClient.setQueryData(queryKey, context.previous);
      toast.error("Could not add to wishlist. Please try again.");
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey }),
  });

  const removeFromWishlist = useMutation({
    mutationFn: async (id: string) => {
      if (!user) throw new Error("not signed in");
      const { error } = await supabase
        .from("wishlist_items")
        .delete()
        .eq("user_id", user.id)
        .eq("book_id", id);
      if (error) throw error;
    },
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData<WishlistItem[]>(queryKey) ?? [];
      queryClient.setQueryData(
        queryKey,
        previous.filter((i) => i.id !== id),
      );
      return { previous };
    },
    onError: (_err, _id, context) => {
      if (context?.previous) queryClient.setQueryData(queryKey, context.previous);
      toast.error("Could not remove from wishlist. Please try again.");
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey }),
  });

  const clearWishlist = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error("not signed in");
      const { error } = await supabase.from("wishlist_items").delete().eq("user_id", user.id);
      if (error) throw error;
    },
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData<WishlistItem[]>(queryKey) ?? [];
      queryClient.setQueryData(queryKey, []);
      return { previous };
    },
    onError: (_err, _vars, context) => {
      if (context?.previous) queryClient.setQueryData(queryKey, context.previous);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey }),
  });

  const isInWishlist = (id: string) => wishlist.some((item) => item.id === id);
  const totalWishlistItems = useMemo(() => wishlist.length, [wishlist]);

  return {
    wishlist,
    addToWishlist: (book: WishlistItem) => {
      if (!requireAuth()) return;
      addToWishlist.mutate(book);
    },
    removeFromWishlist: (id: string) => {
      if (!requireAuth()) return;
      removeFromWishlist.mutate(id);
    },
    isInWishlist,
    clearWishlist: () => {
      if (!user) return;
      clearWishlist.mutate();
    },
    totalWishlistItems,
  };
}