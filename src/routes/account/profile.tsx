import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, Upload, User as UserIcon } from "lucide-react";
import { toast } from "sonner";

import { AccountShell } from "@/components/account/AccountShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useSession } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/account/profile")({
  head: () => ({
    meta: [{ title: "Profile | The Book Barn" }],
  }),
  component: ProfilePage,
});

function useProfile(userId?: string) {
  return useQuery({
    queryKey: ["account", "profile", userId],
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("full_name, phone, email, avatar_url")
        .eq("id", userId!)
        .single();
      if (error) throw error;
      return data;
    },
  });
}

function ProfilePage() {
  const { user } = useSession();
  const queryClient = useQueryClient();
  const { data: profile, isLoading } = useProfile(user?.id);

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name ?? "");
      setPhone(profile.phone ?? "");
    }
  }, [profile]);

  function handleAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/jpg", "image/png"].includes(file.type)) {
      toast.error("Only JPG or PNG images are allowed.");
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      toast.error("Image must be under 3MB.");
      return;
    }
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  }

  const saveProfile = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error("Not signed in");
      let avatarUrl = profile?.avatar_url ?? null;

      if (avatarFile) {
        const ext = avatarFile.name.split(".").pop();
        const path = `${user.id}/avatar.${ext}`;
        const { error: uploadError } = await supabase.storage
          .from("avatars")
          .upload(path, avatarFile, { upsert: true, contentType: avatarFile.type });
        if (uploadError) throw uploadError;
        const { data: publicUrl } = supabase.storage.from("avatars").getPublicUrl(path);
        avatarUrl = `${publicUrl.publicUrl}?t=${Date.now()}`; // cache-bust so the new image shows immediately
      }

      const { error } = await supabase
        .from("profiles")
        .update({ full_name: fullName.trim(), phone: phone.trim(), avatar_url: avatarUrl })
        .eq("id", user.id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Profile updated.");
      queryClient.invalidateQueries({ queryKey: ["account"] });
      setAvatarFile(null);
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <AccountShell title="Profile" description="Keep your details up to date.">
      {isLoading ? (
        <Skeleton className="h-96 rounded-2xl" />
      ) : (
        <form
          className="rounded-2xl border border-border bg-card p-6 shadow-[var(--shadow-soft)] sm:p-8"
          onSubmit={(e) => {
            e.preventDefault();
            saveProfile.mutate();
          }}
        >
          <div className="flex items-center gap-5">
            <span className="grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-full bg-primary/10 text-primary">
              {avatarPreview || profile?.avatar_url ? (
                <img
                  src={avatarPreview ?? profile?.avatar_url ?? undefined}
                  alt=""
                  className="h-full w-full object-cover"
                />
              ) : (
                <UserIcon className="h-8 w-8" />
              )}
            </span>
            <label className="cursor-pointer">
              <span className="inline-flex items-center gap-2 rounded-xl border border-border px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent">
                <Upload className="h-4 w-4" />
                Change photo
              </span>
              <input
                type="file"
                accept="image/jpeg,image/jpg,image/png"
                onChange={handleAvatarChange}
                className="hidden"
              />
            </label>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="p-name">Full name</Label>
              <Input
                id="p-name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="p-phone">Phone number</Label>
              <Input
                id="p-phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                inputMode="numeric"
                maxLength={10}
              />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="p-email">Email</Label>
              <Input id="p-email" value={profile?.email ?? user?.email ?? ""} disabled />
              <p className="text-xs text-muted-foreground">
                Your email is linked to your login and can't be changed here.
              </p>
            </div>
          </div>

          <Button type="submit" className="mt-8" disabled={saveProfile.isPending}>
            {saveProfile.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving…
              </>
            ) : (
              "Save profile"
            )}
          </Button>
        </form>
      )}
    </AccountShell>
  );
}
