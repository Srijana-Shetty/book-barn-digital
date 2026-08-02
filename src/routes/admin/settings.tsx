import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { AdminShell } from "@/components/admin/AdminShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useSettings } from "@/hooks/use-site-content";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/admin/settings")({
  head: () => ({
    meta: [
      { title: "Settings | Book Barn Admin" },
      { name: "description", content: "Store details shown across The Book Barn website." },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminSettingsPage,
});

const FIELDS = [
  { group: "contact", key: "phone", label: "Phone" },
  { group: "contact", key: "email", label: "Email" },
  { group: "contact", key: "address", label: "Address" },
  { group: "contact", key: "whatsapp", label: "WhatsApp number" },
  { group: "social", key: "instagram", label: "Instagram URL" },
  { group: "social", key: "facebook", label: "Facebook URL" },
] as const;

function AdminSettingsPage() {
  const queryClient = useQueryClient();
  const { data: settings, isLoading } = useSettings();
  const [values, setValues] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!settings) return;
    setValues(
      Object.fromEntries(
        FIELDS.map((f) => [
          `${f.group}.${f.key}`,
          String(settings[f.group]?.[f.key] ?? ""),
        ]),
      ),
    );
  }, [settings]);

  const save = useMutation({
    mutationFn: async () => {
      const groups = [...new Set(FIELDS.map((f) => f.group))];
      for (const group of groups) {
        const value = {
          ...(settings?.[group] ?? {}),
          ...Object.fromEntries(
            FIELDS.filter((f) => f.group === group).map((f) => [
              f.key,
              values[`${f.group}.${f.key}`] ?? "",
            ]),
          ),
        };
        const { error } = await supabase
          .from("website_settings")
          .upsert({ key: group, value: value as never, status: "active" }, { onConflict: "key" });
        if (error) throw error;
      }
    },
    onSuccess: () => {
      toast.success("Settings saved");
      queryClient.invalidateQueries({ queryKey: ["website_settings"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <AdminShell title="Settings" description="Contact details shown on the storefront">
      {isLoading ? (
        <div className="max-w-xl space-y-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-16 animate-pulse rounded-xl bg-slate-100" />
          ))}
        </div>
      ) : (
        <div className="max-w-xl space-y-4 rounded-2xl border border-border bg-white p-6">
          {FIELDS.map((f) => {
            const id = `${f.group}.${f.key}`;
            return (
              <div key={id} className="space-y-1.5">
                <Label htmlFor={id}>{f.label}</Label>
                <Input
                  id={id}
                  value={values[id] ?? ""}
                  onChange={(e) => setValues((v) => ({ ...v, [id]: e.target.value }))}
                />
              </div>
            );
          })}
          <Button disabled={save.isPending} onClick={() => save.mutate()}>
            {save.isPending ? "Saving…" : "Save settings"}
          </Button>
        </div>
      )}
    </AdminShell>
  );
}
