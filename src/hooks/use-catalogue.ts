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
  author?: string;

  search?: string;

  minPrice?: number;
  maxPrice?: number;

  sort?:
    | "latest"
    | "az"
    | "za"
    | "price_low"
    | "price_high";

  limit?: number;
};

export function useBooks(options: BookQueryOptions = {}) {
  return useQuery({
    queryKey: ["books", options],

    staleTime: 60000,

    queryFn: async (): Promise<Book[]> => {
      let query = supabase
        .from("books")
        .select(BOOK_SELECT)
        .eq("visibility", true)
        .eq("status", "published");

      // Featured

      if (options.featured)
        query = query.eq("is_featured", true);

      // Bestseller

      if (options.bestseller)
        query = query.eq("is_bestseller", true);

      // New Arrival

      if (options.newArrival)
        query = query.eq("is_new_arrival", true);

      // Search

      if (options.search) {
        const term = `%${options.search}%`;

        query = query.or(
          `title.ilike.${term},
           subtitle.ilike.${term},
           isbn.ilike.${term}`
        );
      }

      // Category

      if (options.categorySlug) {
        query = query.eq(
          "categories.slug",
          options.categorySlug
        );
      }

      // Author

      if (options.author) {
        query = query.ilike(
          "authors.name",
          `%${options.author}%`
        );
      }

      // Price

      if (options.minPrice !== undefined) {
        query = query.gte("price", options.minPrice);
      }

      if (options.maxPrice !== undefined) {
        query = query.lte("price", options.maxPrice);
      }

      // Sorting

      switch (options.sort) {
        case "az":
          query = query.order("title", {
            ascending: true,
          });
          break;

        case "za":
          query = query.order("title", {
            ascending: false,
          });
          break;

        case "price_low":
          query = query.order("price", {
            ascending: true,
          });
          break;

        case "price_high":
          query = query.order("price", {
            ascending: false,
          });
          break;

        default:
          query = query.order("created_at", {
            ascending: false,
          });
      }

      if (options.limit) {
        query = query.limit(options.limit);
      }

      const { data, error } = await query;

      if (error) throw error;

      return data as Book[];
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

export function useAuthors() {
  return useQuery({
    queryKey: ["authors"],

    staleTime: 300000,

    queryFn: async () => {
      const { data, error } = await supabase
        .from("authors")
        .select("id,name")
        .order("name");

      if (error) throw error;

      return data;
    },
  });
}

export const formatPrice = (value: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(
    value,
  );
