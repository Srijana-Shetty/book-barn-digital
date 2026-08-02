import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";

import { Logo } from "@/components/brand/Logo";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Set a new password | The Book Barn" },
      { name: "description", content: "Choose a new password for your The Book Barn account." },
    ],
  }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [busy, setBusy] = useState(false);

  // Supabase auto-parses the recovery token from the URL fragment and fires
  // PASSWORD_RECOVERY once the temporary session is ready to accept updateUser().
  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") setReady(true);
    });

    // In case the event already fired before this listener attached.
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) setReady(true);
    });

    return () => sub.subscription.unsubscribe();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (password.length < 8) {
      return toast.error("Password must be at least 8 characters.");
    }
    if (password !== confirmPassword) {
      return toast.error("Passwords don't match.");
    }

    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);

    if (error) return toast.error(error.message);
    toast.success("Password updated. You're signed in.");
    navigate({ to: "/account" });
  }

  return (
    <SiteLayout>
      <section className="section-padding bg-surface">
        <div className="mx-auto w-full max-w-md px-4 sm:px-6">
          <div className="rounded-3xl border border-border bg-card p-8 shadow-[var(--shadow-elegant)]">
            <div className="flex justify-center">
              <Logo />
            </div>

            <h1 className="mt-6 text-center font-display text-xl font-semibold text-foreground">
              Set a new password
            </h1>

            {!ready ? (
              <p className="mt-3 text-center text-sm text-muted-foreground">
                Verifying your reset link… if this doesn't update in a few seconds, the link may have
                expired — request a new one from the forgot password page.
              </p>
            ) : (
              <>
                <p className="mt-3 text-center text-sm text-muted-foreground">
                  Choose a new password for your account.
                </p>

                <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
                  <div className="space-y-2">
                    <Label htmlFor="rp-pass">New password</Label>
                    <Input
                      id="rp-pass"
                      type="password"
                      required
                      minLength={8}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      autoComplete="new-password"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="rp-pass-confirm">Confirm new password</Label>
                    <Input
                      id="rp-pass-confirm"
                      type="password"
                      required
                      minLength={8}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      autoComplete="new-password"
                    />
                  </div>
                  <Button type="submit" className="w-full" disabled={busy}>
                    {busy ? "Updating…" : "Update password"}
                  </Button>
                </form>
              </>
            )}
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}