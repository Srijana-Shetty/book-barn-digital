import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import type { Session, User } from "@supabase/supabase-js";

import { supabase } from "@/integrations/supabase/client";

export type AppRole = "owner" | "admin" | "inventory_manager" | "staff" | "customer";

export function useSession() {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next);
      setUser(next?.user ?? null);
    });
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setUser(data.session?.user ?? null);
      setLoading(false);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  return { session, user, loading };
}

export function useRoles(userId?: string) {
  const { data, isLoading } = useQuery({
    queryKey: ["user_roles", userId],
    enabled: Boolean(userId),
    queryFn: async (): Promise<AppRole[]> => {
      const { data, error } = await supabase.from("user_roles").select("role").eq("user_id", userId!);
      if (error) throw error;
      return (data ?? []).map((r) => r.role as AppRole);
    },
  });

  const roles = data ?? [];
  return {
    roles,
    isLoading,
    has: (...check: AppRole[]) => check.some((r) => roles.includes(r)),
    isAdmin: roles.includes("owner") || roles.includes("admin"),
    isStaff: ["owner", "admin", "staff"].some((r) => roles.includes(r as AppRole)),
    canManageContent: ["owner", "admin", "inventory_manager"].some((r) =>
      roles.includes(r as AppRole),
    ),
  };
}
