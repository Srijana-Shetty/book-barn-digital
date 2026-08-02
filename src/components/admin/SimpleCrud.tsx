import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil, Plus, Trash2 } from "lucide-react";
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
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { uploadImage } from "@/lib/storage";

export type CrudField = {
  name: string;
  label: string;
  type?: "text" | "textarea" | "number" | "url" | "image";
  required?: boolean;
  placeholder?: string;
};

type Row = Record<string, unknown> & { id: string };

interface SimpleCrudProps {
  table: "categories" | "authors" | "publishers";
  title: string;
  description: string;
  singular: string;
  fields: CrudField[];
  /** Column rendered as the row title. */
  titleField: string;
  /** Optional column rendered as a thumbnail. */
  imageField?: string;
  /** Derive a slug from this field when the table has a slug column. */
  slugFrom?: string;
}

const slugify = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export function SimpleCrud({
  table,
  title,
  description,
  singular,
  fields,
  titleField,
  imageField,
  slugFrom,
}: SimpleCrudProps) {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Row | null>(null);
  const [values, setValues] = useState<Record<string, string>>({});
  const [uploading, setUploading] = useState(false);

  const { data: rows, isLoading } = useQuery({
    queryKey: ["admin", table],
    queryFn: async () => {
      const { data, error } = await supabase
        .from(table)
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as unknown as Row[];
    },
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["admin", table] });
    queryClient.invalidateQueries({ queryKey: [table] });
  };

  const save = useMutation({
    mutationFn: async () => {
      const payload: Record<string, unknown> = {};
      fields.forEach((f) => {
        const raw = values[f.name] ?? "";
        payload[f.name] = f.type === "number" ? (raw === "" ? null : Number(raw)) : raw || null;
      });
      if (slugFrom) payload["slug"] = slugify(String(values[slugFrom] ?? ""));

      if (editing) {
        const { error } = await supabase.from(table).update(payload as never).eq("id", editing.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from(table).insert([payload] as never);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      toast.success(editing ? `${singular} updated` : `${singular} added`);
      setOpen(false);
      invalidate();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from(table).delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success(`${singular} deleted`);
      invalidate();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  function startCreate() {
    setEditing(null);
    setValues({});
    setOpen(true);
  }

  function startEdit(row: Row) {
    setEditing(row);
    setValues(
      Object.fromEntries(fields.map((f) => [f.name, row[f.name] == null ? "" : String(row[f.name])])),
    );
    setOpen(true);
  }

  async function handleUpload(field: string, file: File) {
    setUploading(true);
    try {
      const url = await uploadImage("site-media", file, `${table}/`);
      setValues((v) => ({ ...v, [field]: url }));
      toast.success("Image uploaded");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  const canSave = fields.every((f) => !f.required || (values[f.name] ?? "").trim() !== "");

  return (
    <AdminShell
      title={title}
      description={description}
      actions={
        <Button size="sm" onClick={startCreate}>
          <Plus className="mr-1.5 h-4 w-4" />
          Add {singular.toLowerCase()}
        </Button>
      }
    >
      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-16 animate-pulse rounded-xl bg-slate-100" />
          ))}
        </div>
      ) : !rows?.length ? (
        <EmptyState
          title={`No ${title.toLowerCase()} yet`}
          description={`Add your first ${singular.toLowerCase()} to start organising the catalogue.`}
          action={<Button onClick={startCreate}>Add {singular.toLowerCase()}</Button>}
        />
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {rows.map((row) => (
            <li
              key={row.id}
              className="flex items-center gap-3 rounded-2xl border border-border bg-white p-4 shadow-sm transition-shadow hover:shadow-md"
            >
              {imageField ? (
                row[imageField] ? (
                  <img
                    src={String(row[imageField])}
                    alt=""
                    loading="lazy"
                    className="h-12 w-12 shrink-0 rounded-xl object-cover"
                  />
                ) : (
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-primary/10 text-sm font-semibold text-primary">
                    {String(row[titleField] ?? "?").charAt(0).toUpperCase()}
                  </span>
                )
              ) : null}

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-foreground">
                  {String(row[titleField] ?? "")}
                </p>
                {row["slug"] ? (
                  <p className="truncate text-xs text-muted-foreground">/{String(row["slug"])}</p>
                ) : null}
              </div>

              <div className="flex shrink-0 gap-1">
                <Button variant="ghost" size="icon" aria-label="Edit" onClick={() => startEdit(row)}>
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Delete"
                  className="text-muted-foreground hover:text-destructive"
                  onClick={() => {
                    if (confirm(`Delete this ${singular.toLowerCase()}?`)) remove.mutate(row.id);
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
        <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editing ? `Edit ${singular.toLowerCase()}` : `Add ${singular.toLowerCase()}`}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            {fields.map((field) => (
              <div key={field.name} className="space-y-1.5">
                <Label htmlFor={`f-${field.name}`}>
                  {field.label}
                  {field.required ? " *" : ""}
                </Label>

                {field.type === "textarea" ? (
                  <Textarea
                    id={`f-${field.name}`}
                    rows={4}
                    value={values[field.name] ?? ""}
                    placeholder={field.placeholder}
                    onChange={(e) => setValues((v) => ({ ...v, [field.name]: e.target.value }))}
                  />
                ) : field.type === "image" ? (
                  <div className="space-y-2">
                    <Input
                      id={`f-${field.name}`}
                      type="file"
                      accept="image/*"
                      disabled={uploading}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) void handleUpload(field.name, file);
                      }}
                    />
                    {values[field.name] ? (
                      <img
                        src={values[field.name]}
                        alt=""
                        className="h-20 w-20 rounded-xl object-cover"
                      />
                    ) : null}
                  </div>
                ) : (
                  <Input
                    id={`f-${field.name}`}
                    type={field.type === "number" ? "number" : "text"}
                    value={values[field.name] ?? ""}
                    placeholder={field.placeholder}
                    onChange={(e) => setValues((v) => ({ ...v, [field.name]: e.target.value }))}
                  />
                )}
              </div>
            ))}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button disabled={!canSave || save.isPending || uploading} onClick={() => save.mutate()}>
              {save.isPending ? "Saving…" : "Save"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminShell>
  );
}
