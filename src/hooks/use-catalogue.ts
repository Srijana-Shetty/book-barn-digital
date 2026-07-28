import { useQuery } from "@tanstack/react-query";

import { supabase } from "@/integrations/supabase/client";

export type Book = {
  id: string;
  title: string;
  slug: string;
  subtitle: string | null;
  description: string | null;
  isbn: string | null;
  language: string | null;
  edition: string | null;
  pages: number | null;
  price: number;
  discount_price: number | null;
  quantity: number;
  cover_url: string | null;
  is_featured: boolean;
  is_bestseller: boolean;
  is_new_arrival: boolean;
  authors?: { name: string } | null;
  publishers?: { name: string } | null;
  categories?: { name: string; slug: string } | null;
};

const BOOK_SELECT =
  "id, title, slug, subtitle, description, isbn, language, edition, pages, price, discount_price, quantity, cover_url, is_featured, is_bestseller, is_new_arrival, authors(name), publishers(name), categories(name, slug)";

/**
 * The single switch that turns the whole storefront on.
 * While the catalogue is empty every book-driven section stays hidden;
 * the moment the admin publishes a visible book they appear automatically.
 */
export function useCatalogueEnabled() {
  const { data, isLoading } = useQuery({
    queryKey: ["books", "count"],
    staleTime: 60 * 1000,
    queryFn: async () => {
      const { count, error } = await supabase
        .from("books")
        .select("id", { count: "exact", head: true })
        .eq("visibility", true)
        .eq("status", "published");
      if (error) throw error;
      return count ?? 0;
    },
  });
  return { enabled: (data ?? 0) > 0, count: data ?? 0, isLoading };
}

type BookQueryOptions = {
  featured?: boolean;
  bestseller?: boolean;
  newArrival?: boolean;
  categorySlug?: string;
  search?: string;
  limit?: number;
};

export function useBooks(options: BookQueryOptions = {}) {
  return useQuery({
    queryKey: ["books", "list", options],
    staleTime: 60 * 1000,
    queryFn: async (): Promise<Book[]> => {
      let query = supabase
        .from("books")
        .select(BOOK_SELECT)
        .eq("visibility", true)
        .eq("status", "published")
        .order("created_at", { ascending: false });

      if (options.featured) query = query.eq("is_featured", true);
      if (options.bestseller) query = query.eq("is_bestseller", true);
      if (options.newArrival) query = query.eq("is_new_arrival", true);
      if (options.search) {
        const term = `%${options.search}%`;
        query = query.or(`title.ilike.${term},isbn.ilike.${term},subtitle.ilike.${term}`);
      }
      if (options.limit) query = query.limit(options.limit);

      const { data, error } = await query;
      if (error) throw error;
      return (data ?? []) as unknown as Book[];
    },
  });
}

export function useCategories() {
  return useQuery({
    queryKey: ["categories"],
    staleTime: 5 * 60 * 1000,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("categories")
        .select("id, name, slug, description, image_url")
        .eq("status", "active")
        .order("sort_order");
      if (error) throw error;
      return data ?? [];
    },
  });
}

export const formatPrice = (value: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(
    value,
  );
