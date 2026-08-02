import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Eye, EyeOff, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { AdminShell } from "@/components/admin/AdminShell";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { formatPrice } from "@/hooks/use-catalogue";
import { supabase } from "@/integrations/supabase/client";
import { uploadImage } from "@/lib/storage";

export const Route = createFileRoute("/admin/books")({
  head: () => ({
    meta: [
      { title: "Books | Book Barn Admin" },
      { name: "description", content: "Add, edit and manage the Book Barn catalogue." },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminBooksPage,
});

type BookRow = {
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
  author_id: string | null;
  publisher_id: string | null;
  category_id: string | null;
  is_featured: boolean;
  is_bestseller: boolean;
  is_new_arrival: boolean;
  visibility: boolean;
  status: string;
};

type FormState = {
  title: string;
  subtitle: string;
  description: string;
  isbn: string;
  language: string;
  edition: string;
  pages: string;
  price: string;
  discount_price: string;
  quantity: string;
  cover_url: string;
  author_id: string;
  publisher_id: string;
  category_id: string;
  is_featured: boolean;
  is_bestseller: boolean;
  is_new_arrival: boolean;
  visibility: boolean;
};

const EMPTY: FormState = {
  title: "",
  subtitle: "",
  description: "",
  isbn: "",
  language: "English",
  edition: "",
  pages: "",
  price: "",
  discount_price: "",
  quantity: "0",
  cover_url: "",
  author_id: "",
  publisher_id: "",
  category_id: "",
  is_featured: false,
  is_bestseller: false,
  is_new_arrival: true,
  visibility: true,
};

const slugify = (v: string) =>
  v.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

function useLookups() {
  return useQuery({
    queryKey: ["admin", "book-lookups"],
    queryFn: async () => {
      const [categories, authors, publishers] = await Promise.all([
        supabase.from("categories").select("id, name").order("name"),
        supabase.from("authors").select("id, name").order("name"),
        supabase.from("publishers").select("id, name").order("name"),
      ]);
      return {
        categories: categories.data ?? [],
        authors: authors.data ?? [],
        publishers: publishers.data ?? [],
      };
    },
  });
}

function AdminBooksPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY);
  const [uploading, setUploading] = useState(false);

  const { data: lookups } = useLookups();

  const { data: books, isLoading } = useQuery({
    queryKey: ["admin", "books"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("books")
        .select(
          "id, title, slug, subtitle, description, isbn, language, edition, pages, price, discount_price, quantity, cover_url, author_id, publisher_id, category_id, is_featured, is_bestseller, is_new_arrival, visibility, status",
        )
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as BookRow[];
    },
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["admin", "books"] });
    queryClient.invalidateQueries({ queryKey: ["books"] });
  };

  const save = useMutation({
    mutationFn: async () => {
      const payload = {
        title: form.title.trim(),
        slug: slugify(form.title),
        subtitle: form.subtitle || null,
        description: form.description || null,
        isbn: form.isbn || null,
        language: form.language || null,
        edition: form.edition || null,
        pages: form.pages ? Number(form.pages) : null,
        price: Number(form.price || 0),
        discount_price: form.discount_price ? Number(form.discount_price) : null,
        quantity: Number(form.quantity || 0),
        cover_url: form.cover_url || null,
        author_id: form.author_id || null,
        publisher_id: form.publisher_id || null,
        category_id: form.category_id || null,
        is_featured: form.is_featured,
        is_bestseller: form.is_bestseller,
        is_new_arrival: form.is_new_arrival,
        visibility: form.visibility,
        status: "published",
      };

      if (editingId) {
        const { error } = await supabase.from("books").update(payload).eq("id", editingId);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("books").insert([payload]);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      toast.success(editingId ? "Book updated" : "Book published");
      setOpen(false);
      invalidate();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const patch = useMutation({
    mutationFn: async ({ id, values }: { id: string; values: Partial<BookRow> }) => {
      const { error } = await supabase.from("books").update(values).eq("id", id);
      if (error) throw error;
    },
    onSuccess: invalidate,
    onError: (e: Error) => toast.error(e.message),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("books").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Book deleted");
      invalidate();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return books ?? [];
    return (books ?? []).filter(
      (b) =>
        b.title.toLowerCase().includes(term) ||
        (b.isbn ?? "").toLowerCase().includes(term) ||
        (b.subtitle ?? "").toLowerCase().includes(term),
    );
  }, [books, search]);

  function startCreate() {
    setEditingId(null);
    setForm(EMPTY);
    setOpen(true);
  }

  function startEdit(book: BookRow) {
    setEditingId(book.id);
    setForm({
      title: book.title,
      subtitle: book.subtitle ?? "",
      description: book.description ?? "",
      isbn: book.isbn ?? "",
      language: book.language ?? "",
      edition: book.edition ?? "",
      pages: book.pages == null ? "" : String(book.pages),
      price: String(book.price),
      discount_price: book.discount_price == null ? "" : String(book.discount_price),
      quantity: String(book.quantity),
      cover_url: book.cover_url ?? "",
      author_id: book.author_id ?? "",
      publisher_id: book.publisher_id ?? "",
      category_id: book.category_id ?? "",
      is_featured: book.is_featured,
      is_bestseller: book.is_bestseller,
      is_new_arrival: book.is_new_arrival,
      visibility: book.visibility,
    });
    setOpen(true);
  }

  async function handleCover(file: File) {
    setUploading(true);
    try {
      const url = await uploadImage("book-covers", file);
      setForm((f) => ({ ...f, cover_url: url }));
      toast.success("Cover uploaded");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  return (
    <AdminShell
      title="Books"
      description="Your full catalogue — publishing a book switches on the storefront"
      actions={
        <Button size="sm" onClick={startCreate}>
          <Plus className="mr-1.5 h-4 w-4" />
          Add book
        </Button>
      }
    >
      <div className="relative mb-5 max-w-md">
        <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by title or ISBN…"
          className="pl-9"
          aria-label="Search books"
        />
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-20 animate-pulse rounded-2xl bg-slate-100" />
          ))}
        </div>
      ) : !filtered.length ? (
        <EmptyState
          title={books?.length ? "No books matched that search" : "No books yet"}
          description={
            books?.length
              ? "Try a different title or ISBN."
              : "Add your first book — the storefront, cart and checkout switch on automatically."
          }
          action={books?.length ? undefined : <Button onClick={startCreate}>Add book</Button>}
        />
      ) : (
        <ul className="space-y-3">
          {filtered.map((book) => (
            <li
              key={book.id}
              className="flex flex-wrap items-center gap-4 rounded-2xl border border-border bg-white p-4 shadow-sm transition-shadow hover:shadow-md"
            >
              {book.cover_url ? (
                <img
                  src={book.cover_url}
                  alt=""
                  loading="lazy"
                  className="h-16 w-12 shrink-0 rounded-lg object-cover"
                />
              ) : (
                <span className="grid h-16 w-12 shrink-0 place-items-center rounded-lg bg-slate-100 text-xs text-muted-foreground">
                  No cover
                </span>
              )}

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-foreground">{book.title}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {[book.isbn, formatPrice(Number(book.discount_price ?? book.price))]
                    .filter(Boolean)
                    .join(" • ")}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <Label htmlFor={`qty-${book.id}`} className="text-xs text-muted-foreground">
                  Stock
                </Label>
                <Input
                  id={`qty-${book.id}`}
                  type="number"
                  min={0}
                  defaultValue={book.quantity}
                  className="h-9 w-20"
                  onBlur={(e) => {
                    const next = Number(e.target.value);
                    if (next !== book.quantity) patch.mutate({ id: book.id, values: { quantity: next } });
                  }}
                />
              </div>

              <div className="flex shrink-0 gap-1">
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={book.visibility ? "Hide book" : "Show book"}
                  title={book.visibility ? "Visible on storefront" : "Hidden"}
                  onClick={() =>
                    patch.mutate({ id: book.id, values: { visibility: !book.visibility } })
                  }
                >
                  {book.visibility ? (
                    <Eye className="h-4 w-4 text-primary" />
                  ) : (
                    <EyeOff className="h-4 w-4 text-muted-foreground" />
                  )}
                </Button>
                <Button variant="ghost" size="icon" aria-label="Edit book" onClick={() => startEdit(book)}>
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Delete book"
                  className="text-muted-foreground hover:text-destructive"
                  onClick={() => {
                    if (confirm(`Delete "${book.title}"?`)) remove.mutate(book.id);
                  }}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingId ? "Edit book" : "Add book"}</DialogTitle>
          </DialogHeader>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="b-title">Title *</Label>
              <Input id="b-title" value={form.title} onChange={(e) => set("title", e.target.value)} />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="b-subtitle">Subtitle</Label>
              <Input
                id="b-subtitle"
                value={form.subtitle}
                onChange={(e) => set("subtitle", e.target.value)}
              />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="b-desc">Description</Label>
              <Textarea
                id="b-desc"
                rows={4}
                value={form.description}
                onChange={(e) => set("description", e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="b-category">Category</Label>
              <select
                id="b-category"
                value={form.category_id}
                onChange={(e) => set("category_id", e.target.value)}
                className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
              >
                <option value="">Unassigned</option>
                {lookups?.categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="b-author">Author</Label>
              <select
                id="b-author"
                value={form.author_id}
                onChange={(e) => set("author_id", e.target.value)}
                className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
              >
                <option value="">Unassigned</option>
                {lookups?.authors.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="b-publisher">Publisher</Label>
              <select
                id="b-publisher"
                value={form.publisher_id}
                onChange={(e) => set("publisher_id", e.target.value)}
                className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
              >
                <option value="">Unassigned</option>
                {lookups?.publishers.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="b-isbn">ISBN</Label>
              <Input id="b-isbn" value={form.isbn} onChange={(e) => set("isbn", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="b-language">Language</Label>
              <Input
                id="b-language"
                value={form.language}
                onChange={(e) => set("language", e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="b-edition">Edition</Label>
              <Input
                id="b-edition"
                value={form.edition}
                onChange={(e) => set("edition", e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="b-pages">Pages</Label>
              <Input
                id="b-pages"
                type="number"
                min={0}
                value={form.pages}
                onChange={(e) => set("pages", e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="b-price">Price (₹) *</Label>
              <Input
                id="b-price"
                type="number"
                min={0}
                value={form.price}
                onChange={(e) => set("price", e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="b-discount">Discount price (₹)</Label>
              <Input
                id="b-discount"
                type="number"
                min={0}
                value={form.discount_price}
                onChange={(e) => set("discount_price", e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="b-qty">Stock quantity</Label>
              <Input
                id="b-qty"
                type="number"
                min={0}
                value={form.quantity}
                onChange={(e) => set("quantity", e.target.value)}
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="b-cover">Cover image</Label>
              <Input
                id="b-cover"
                type="file"
                accept="image/*"
                disabled={uploading}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void handleCover(file);
                }}
              />
              {form.cover_url ? (
                <img src={form.cover_url} alt="" className="mt-2 h-28 w-20 rounded-lg object-cover" />
              ) : null}
            </div>

            <div className="grid gap-3 sm:col-span-2 sm:grid-cols-2">
              {(
                [
                  ["is_featured", "Featured book"],
                  ["is_bestseller", "Best seller"],
                  ["is_new_arrival", "New arrival"],
                  ["visibility", "Visible on storefront"],
                ] as const
              ).map(([key, label]) => (
                <label
                  key={key}
                  className="flex items-center justify-between rounded-xl border border-border px-3 py-2.5 text-sm"
                >
                  {label}
                  <Switch checked={form[key]} onCheckedChange={(v) => set(key, v)} />
                </label>
              ))}
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button
              disabled={!form.title.trim() || !form.price || save.isPending || uploading}
              onClick={() => save.mutate()}
            >
              {save.isPending ? "Saving…" : editingId ? "Save changes" : "Publish book"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminShell>
  );
}
