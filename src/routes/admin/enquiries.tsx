import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { AdminShell } from "@/components/admin/AdminShell";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/admin/enquiries")({
  head: () => ({
    meta: [
      { title: "Enquiries | Book Barn Admin" },
      { name: "description", content: "Read and resolve customer enquiries sent to The Book Barn." },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminEnquiriesPage,
});

function AdminEnquiriesPage() {
  const queryClient = useQueryClient();

  const { data: messages, isLoading } = useQuery({
    queryKey: ["admin", "contact_messages"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("contact_messages")
        .select("id, name, email, phone, subject, message, status, created_at")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });

  const resolve = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("contact_messages")
        .update({ status: "resolved" })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Marked as resolved");
      queryClient.invalidateQueries({ queryKey: ["admin", "contact_messages"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <AdminShell title="Enquiries" description="Messages sent from the contact form">
      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl bg-slate-100" />
          ))}
        </div>
      ) : !messages?.length ? (
        <EmptyState title="No enquiries yet" description="New contact form messages land here." />
      ) : (
        <ul className="space-y-3">
          {messages.map((m) => (
            <li key={m.id} className="rounded-2xl border border-border bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-foreground">
                    {m.name}{" "}
                    <span className="font-normal text-muted-foreground">· {m.email}</span>
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {m.phone ? `${m.phone} · ` : ""}
                    {new Date(m.created_at).toLocaleString("en-IN")}
                  </p>
                </div>
                {m.status === "resolved" ? (
                  <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                    Resolved
                  </span>
                ) : (
                  <Button size="sm" variant="outline" onClick={() => resolve.mutate(m.id)}>
                    Mark resolved
                  </Button>
                )}
              </div>
              {m.subject ? (
                <p className="mt-3 text-sm font-medium text-foreground">{m.subject}</p>
              ) : null}
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{m.message}</p>
            </li>
          ))}
        </ul>
      )}
    </AdminShell>
  );
}
