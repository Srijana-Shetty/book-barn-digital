import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { BookPlus, Inbox, Library } from "lucide-react";
import { toast } from "sonner";

import { PageHero, SiteLayout } from "@/components/layout/SiteLayout";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { formatPrice, useCategories } from "@/hooks/use-catalogue";
import { useRoles, useSession } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Admin Dashboard | The Book Barn" },
      { name: "description", content: "Manage The Book Barn catalogue, stock and website enquiries." },
      { property: "og:title", content: "Admin Dashboard | The Book Barn" },
      { property: "og:description", content: "Internal store administration for The Book Barn." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminPage,
});

const slugify = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

function AdminPage() {
  const navigate = useNavigate();
  const { user, loading } = useSession();
  const { canManageContent, isLoading: rolesLoading } = useRoles(user?.id);

  useEffect(() => {
    if (!loading && !user) navigate({ to: "/auth" });
  }, [loading, user, navigate]);

  const ready = !loading && !!user && !rolesLoading;

  return (
    <SiteLayout>
      <PageHero
        eyebrow="Admin"
        title="Store dashboard"
        description="Publish books to switch on the storefront, and keep an eye on website enquiries."
      />
      <section className="section-padding bg-background">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          {!ready ? (
            <Skeleton className="h-72 rounded-3xl" />
          ) : !canManageContent ? (
            <EmptyState
              title="You don't have access to this area"
              description="Ask the store owner to grant your account an admin or inventory manager role."
            />
          ) : (
            <Tabs defaultValue="add">
              <TabsList className="grid w-full max-w-lg grid-cols-3">
                <TabsTrigger value="add">Add book</TabsTrigger>
                <TabsTrigger value="catalogue">Catalogue</TabsTrigger>
                <TabsTrigger value="enquiries">Enquiries</TabsTrigger>
              </TabsList>
              <TabsContent value="add" className="pt-8">
                <AddBookForm />
              </TabsContent>
              <TabsContent value="catalogue" className="pt-8">
                <CatalogueTable />
              </TabsContent>
              <TabsContent value="enquiries" className="pt-8">
                <Enquiries />
              </TabsContent>
            </Tabs>
          )}
        </div>
      </section>
    </SiteLayout>
  );
}

function AddBookForm() {
  const qc = useQueryClient();
  const { data: categories } = useCategories();
  const [form, setForm] = useState({
    title: "",
    subtitle: "",
    description: "",
    isbn: "",
    price: "",
    discount_price: "",
    quantity: "0",
    cover_url: "",
    category_id: "",
  });
  const [flags, setFlags] = useState({ featured: false, bestseller: false, newArrival: true });

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const mutation = useMutation({
    mutationFn: async () => {
      const price = Number(form.price);
      if (!form.title.trim()) throw new Error("Title is required");
      if (!Number.isFinite(price) || price < 0) throw new Error("Enter a valid price");

      const { error } = await supabase.from("books").insert({
        title: form.title.trim().slice(0, 200),
        slug: `${slugify(form.title).slice(0, 80)}-${Date.now().toString(36)}`,
        subtitle: form.subtitle.trim() || null,
        description: form.description.trim() || null,
        isbn: form.isbn.trim() || null,
        price,
        discount_price: form.discount_price ? Number(form.discount_price) : null,
        quantity: Number(form.quantity) || 0,
        cover_url: form.cover_url.trim() || null,
        category_id: form.category_id || null,
        is_featured: flags.featured,
        is_bestseller: flags.bestseller,
        is_new_arrival: flags.newArrival,
        status: "published",
        visibility: true,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Book published — it is now live on the website.");
      setForm({
        title: "",
        subtitle: "",
        description: "",
        isbn: "",
        price: "",
        discount_price: "",
        quantity: "0",
        cover_url: "",
        category_id: "",
      });
      qc.invalidateQueries({ queryKey: ["books"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <form
      className="rounded-3xl border border-border bg-card p-8 shadow-[var(--shadow-soft)]"
      onSubmit={(e) => {
        e.preventDefault();
        mutation.mutate();
      }}
    >
      <div className="flex items-center gap-3">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-accent text-primary">
          <BookPlus className="h-5 w-5" />
        </span>
        <h2 className="font-display text-xl font-semibold">Add a book to the catalogue</h2>
      </div>

      <div className="mt-8 grid gap-5 sm:grid-cols-2">
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="b-title">Title *</Label>
          <Input id="b-title" required maxLength={200} value={form.title} onChange={set("title")} />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="b-sub">Subtitle</Label>
          <Input id="b-sub" maxLength={200} value={form.subtitle} onChange={set("subtitle")} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="b-price">Price (₹) *</Label>
          <Input id="b-price" required type="number" min="0" step="1" value={form.price} onChange={set("price")} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="b-disc">Offer price (₹)</Label>
          <Input
            id="b-disc"
            type="number"
            min="0"
            step="1"
            value={form.discount_price}
            onChange={set("discount_price")}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="b-qty">Stock quantity</Label>
          <Input id="b-qty" type="number" min="0" value={form.quantity} onChange={set("quantity")} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="b-isbn">ISBN</Label>
          <Input id="b-isbn" maxLength={20} value={form.isbn} onChange={set("isbn")} />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="b-cat">Category</Label>
          <select
            id="b-cat"
            value={form.category_id}
            onChange={(e) => setForm((f) => ({ ...f, category_id: e.target.value }))}
            className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
          >
            <option value="">Uncategorised</option>
            {(categories ?? []).map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="b-cover">Cover image URL</Label>
          <Input id="b-cover" value={form.cover_url} onChange={set("cover_url")} placeholder="https://…" />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="b-desc">Description</Label>
          <Textarea id="b-desc" rows={4} maxLength={2000} value={form.description} onChange={set("description")} />
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-6">
        {(
          [
            ["featured", "Featured"],
            ["bestseller", "Best seller"],
            ["newArrival", "New arrival"],
          ] as const
        ).map(([key, label]) => (
          <label key={key} className="flex items-center gap-3 text-sm">
            <Switch
              checked={flags[key]}
              onCheckedChange={(v) => setFlags((f) => ({ ...f, [key]: v }))}
            />
            {label}
          </label>
        ))}
      </div>

      <Button type="submit" className="mt-8" disabled={mutation.isPending}>
        {mutation.isPending ? "Publishing…" : "Publish book"}
      </Button>
    </form>
  );
}

function CatalogueTable() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ["admin", "books"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("books")
        .select("id, title, price, quantity, visibility, status")
        .order("created_at", { ascending: false })
        .limit(200);
      if (error) throw error;
      return data ?? [];
    },
  });

  const toggle = useMutation({
    mutationFn: async ({ id, visibility }: { id: string; visibility: boolean }) => {
      const { error } = await supabase.from("books").update({ visibility }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "books"] });
      qc.invalidateQueries({ queryKey: ["books"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  if (isLoading) return <Skeleton className="h-64 rounded-3xl" />;
  if (!data?.length)
    return (
      <EmptyState
        icon={Library}
        title="No books yet"
        description="Publish your first book from the Add book tab — the storefront switches on automatically."
      />
    );

  return (
    <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-[var(--shadow-soft)]">
      <ul className="divide-y divide-border">
        {data.map((b) => (
          <li
            key={b.id}
            className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-6 py-4 sm:flex sm:justify-between"
          >
            <div className="min-w-0">
              <p className="truncate font-medium">{b.title}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                {formatPrice(Number(b.price))} · {b.quantity} in stock · {b.status}
              </p>
            </div>
            <label className="flex shrink-0 items-center gap-2 text-xs text-muted-foreground">
              Visible
              <Switch
                checked={b.visibility}
                onCheckedChange={(v) => toggle.mutate({ id: b.id, visibility: v })}
              />
            </label>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Enquiries() {
  const { data, isLoading } = useQuery({
    queryKey: ["admin", "contact_messages"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("contact_messages")
        .select("id, name, email, phone, subject, message, created_at")
        .order("created_at", { ascending: false })
        .limit(100);
      if (error) throw error;
      return data ?? [];
    },
  });

  if (isLoading) return <Skeleton className="h-64 rounded-3xl" />;
  if (!data?.length)
    return <EmptyState icon={Inbox} title="No enquiries yet" description="Messages from the website contact form will appear here." />;

  return (
    <ul className="space-y-4">
      {data.map((m) => (
        <li key={m.id} className="rounded-3xl border border-border bg-card p-6 shadow-[var(--shadow-soft)]">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-4">
            <div className="min-w-0">
              <p className="truncate font-medium">{m.subject || "Website enquiry"}</p>
              <p className="mt-1 truncate text-xs text-muted-foreground">
                {m.name} · {m.email}
                {m.phone ? ` · ${m.phone}` : ""}
              </p>
            </div>
            <time className="shrink-0 text-xs text-muted-foreground">
              {new Date(m.created_at as string).toLocaleDateString("en-IN")}
            </time>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{m.message}</p>
        </li>
      ))}
    </ul>
  );
}
