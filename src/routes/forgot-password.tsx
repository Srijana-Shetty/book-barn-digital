import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { toast } from "sonner";

import { Logo } from "@/components/brand/Logo";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/forgot-password")({
  head: () => ({
    meta: [
      { title: "Reset your password | The Book Barn" },
      { name: "description", content: "Request a password reset link for your The Book Barn account." },
    ],
  }),
  component: ForgotPasswordPage,
});

function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setBusy(false);
    if (error) return toast.error(error.message);
    setSent(true);
    toast.success("Reset link sent. Check your inbox.");
  }

  return (
    <SiteLayout>
      <section className="section-padding bg-surface">
        <div className="mx-auto w-full max-w-md px-4 sm:px-6">
          <div className="rounded-3xl border border-border bg-card p-8 shadow-[var(--shadow-elegant)]">
            <div className="flex justify-center">
              <Logo />
            </div>

            {sent ? (
              <>
                <h1 className="mt-6 text-center font-display text-xl font-semibold text-foreground">
                  Check your email
                </h1>
                <p className="mt-3 text-center text-sm text-muted-foreground">
                  We've sent a password reset link to <span className="font-medium text-foreground">{email}</span>.
                  Open it to choose a new password.
                </p>
                <Button
                  variant="outline"
                  className="mt-6 w-full"
                  type="button"
                  onClick={() => setSent(false)}
                >
                  Use a different email
                </Button>
              </>
            ) : (
              <>
                <h1 className="mt-6 text-center font-display text-xl font-semibold text-foreground">
                  Forgot your password?
                </h1>
                <p className="mt-3 text-center text-sm text-muted-foreground">
                  Enter the email on your account and we'll send you a link to reset it.
                </p>

                <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
                  <div className="space-y-2">
                    <Label htmlFor="fp-email">Email</Label>
                    <Input
                      id="fp-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      autoComplete="email"
                    />
                  </div>
                  <Button type="submit" className="w-full" disabled={busy}>
                    {busy ? "Sending…" : "Send reset link"}
                  </Button>
                </form>
              </>
            )}

            <p className="mt-6 text-center text-sm text-muted-foreground">
              <Link to="/auth" className="font-medium text-primary hover:underline">
                Back to sign in
              </Link>
            </p>
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}