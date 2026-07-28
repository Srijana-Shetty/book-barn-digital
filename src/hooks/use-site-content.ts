import { useQuery } from "@tanstack/react-query";

import { supabase } from "@/integrations/supabase/client";
import {
  DEFAULT_BUSINESS,
  DEFAULT_CONTACT,
  DEFAULT_HERO,
  DEFAULT_HOURS,
  DEFAULT_SERVICES,
  DEFAULT_SOCIAL,
  type BusinessSettings,
  type ContactSettings,
  type HoursSettings,
  type ServiceItem,
  type SocialSettings,
} from "@/lib/site-config";

type SettingsMap = Record<string, Record<string, unknown>>;

/** All website_settings rows as a key -> value map. */
export function useSettings() {
  return useQuery({
    queryKey: ["website_settings"],
    staleTime: 5 * 60 * 1000,
    queryFn: async (): Promise<SettingsMap> => {
      const { data, error } = await supabase.from("website_settings").select("key, value");
      if (error) throw error;
      return Object.fromEntries(
        (data ?? []).map((row) => [row.key, (row.value ?? {}) as Record<string, unknown>]),
      );
    },
  });
}

function merge<T>(fallback: T, value: unknown): T {
  if (!value || typeof value !== "object") return fallback;
  return { ...fallback, ...(value as object) } as T;
}

export function useSiteContent() {
  const { data, isLoading } = useSettings();
  return {
    isLoading,
    business: merge<BusinessSettings>(DEFAULT_BUSINESS, data?.business),
    contact: merge<ContactSettings>(DEFAULT_CONTACT, data?.contact),
    hours: merge<HoursSettings>(DEFAULT_HOURS, data?.hours),
    social: merge<SocialSettings>(DEFAULT_SOCIAL, data?.social),
  };
}

export function useHero() {
  const { data } = useQuery({
    queryKey: ["hero_banners"],
    staleTime: 5 * 60 * 1000,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("hero_banners")
        .select("*")
        .eq("status", "active")
        .order("sort_order")
        .limit(1)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });
  return { ...DEFAULT_HERO, ...(data ?? {}) };
}

export function useServices(): { services: ServiceItem[]; isLoading: boolean } {
  const { data, isLoading } = useQuery({
    queryKey: ["service_sections"],
    staleTime: 5 * 60 * 1000,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("service_sections")
        .select("title, slug, description, icon, image_url, sort_order")
        .eq("status", "active")
        .order("sort_order");
      if (error) throw error;
      return data ?? [];
    },
  });

  const services: ServiceItem[] =
    data && data.length
      ? data.map((s) => ({
          title: s.title,
          slug: s.slug,
          description: s.description ?? "",
          icon: s.icon ?? "BookOpen",
        }))
      : DEFAULT_SERVICES;

  return { services, isLoading };
}

export function useGallery() {
  return useQuery({
    queryKey: ["gallery"],
    staleTime: 5 * 60 * 1000,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("gallery")
        .select("id, title, image_url, category, sort_order")
        .eq("status", "active")
        .order("sort_order");
      if (error) throw error;
      return data ?? [];
    },
  });
}

export function useFaq() {
  return useQuery({
    queryKey: ["faq"],
    staleTime: 5 * 60 * 1000,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("faq")
        .select("id, question, answer")
        .eq("status", "active")
        .order("sort_order");
      if (error) throw error;
      return data ?? [];
    },
  });
}
