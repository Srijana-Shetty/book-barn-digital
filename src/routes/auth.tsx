import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";

import { Logo } from "@/components/brand/Logo";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useRoles, useSession } from "@/hooks/use-auth";
import { lovable } from "@/integrations/lovable/index";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign In | The Book Barn Account" },
      {
        name: "description",
        content:
          "Sign in or create your The Book Barn account to track orders, save a wishlist and manage store content.",
      },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const { user, loading } = useSession();
  const { canManageContent, isLoading: rolesLoading } = useRoles(user?.id);

  const [busy, setBusy] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");

  // Tracks the email that just failed sign-in specifically because it isn't
  // confirmed yet, so we can offer a one-tap resend instead of a dead end.
  const [unconfirmedEmail, setUnconfirmedEmail] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && user && !rolesLoading) {
      navigate({
        to: canManageContent ? "/admin" : "/account",
      });
    }
  }, [loading, user, rolesLoading, canManageContent, navigate]);

  async function signIn(e: React.FormEvent) {
    e.preventDefault();

    setBusy(true);
    setUnconfirmedEmail(null);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    setBusy(false);

    if (error) {
      if (error.message.toLowerCase().includes("email not confirmed")) {
        setUnconfirmedEmail(email);
        return toast.error("Please confirm your email before signing in.");
      }
      return toast.error(error.message);
    }

    toast.success("Welcome back!");
  }

  async function resendVerification() {
    if (!unconfirmedEmail) return;
    setBusy(true);
    const { error } = await supabase.auth.resend({
      type: "signup",
      email: unconfirmedEmail,
      options: { emailRedirectTo: window.location.origin },
    });
    setBusy(false);
    if (error) return toast.error(error.message);
    toast.success("Verification email sent. Check your inbox.");
  }

  async function signUp(e: React.FormEvent) {
    e.preventDefault();

    setBusy(true);

    // emailRedirectTo was missing before — without it, Supabase falls back to
    // its default Site URL, which may not point back to this app.
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: window.location.origin,
        data: {
          full_name: fullName,
        },
      },
    });

    setBusy(false);

    if (error) {
      return toast.error(error.message);
    }

    toast.success("Account created! Check your inbox to confirm your email before signing in.");
  }

  async function google() {
    const result = await lovable.auth.signInWithOAuth("google", {
      redirect_uri: window.location.origin,
    });

    if (result.error) {
      return toast.error("Google sign in failed.");
    }

    if (result.redirected) return;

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

            <p className="mt-4 text-center text-sm text-muted-foreground">
              Sign in to track orders, save favourites and manage the store.
            </p>

            <Button
              variant="outline"
              className="mt-6 w-full"
              onClick={google}
              type="button"
            >
              Continue with Google
            </Button>

            <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground">
              <span className="h-px flex-1 bg-border" />
              or use your email
              <span className="h-px flex-1 bg-border" />
            </div>

            <Tabs defaultValue="signin">

              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="signin">
                  Sign in
                </TabsTrigger>

                <TabsTrigger value="signup">
                  Create account
                </TabsTrigger>
              </TabsList>

              <TabsContent value="signin">
                <form
                  className="space-y-4 pt-5"
                  onSubmit={signIn}
                >
                  <div className="space-y-2">
                    <Label htmlFor="si-email">
                      Email
                    </Label>

                    <Input
                      id="si-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">

                    <div className="flex items-center justify-between">
                      <Label htmlFor="si-pass">
                        Password
                      </Label>

                      <Link
                        to="/forgot-password"
                        className="text-xs font-medium text-primary hover:underline"
                      >
                        Forgot password?
                      </Link>

                    </div>

                    <Input
                      id="si-pass"
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />

                  </div>

                  {unconfirmedEmail && (
                    <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
                      <p>Your email isn't verified yet.</p>
                      <button
                        type="button"
                        onClick={resendVerification}
                        disabled={busy}
                        className="mt-1 font-medium underline underline-offset-2 disabled:opacity-60"
                      >
                        Resend verification email
                      </button>
                    </div>
                  )}

                  <Button
                    type="submit"
                    className="w-full"
                    disabled={busy}
                  >
                    {busy ? "Signing in..." : "Sign in"}
                  </Button>

                </form>
              </TabsContent>

              <TabsContent value="signup">

                <form
                  className="space-y-4 pt-5"
                  onSubmit={signUp}
                >

                  <div className="space-y-2">
                    <Label htmlFor="su-name">
                      Full Name
                    </Label>

                    <Input
                      id="su-name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="su-email">
                      Email
                    </Label>

                    <Input
                      id="su-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="su-pass">
                      Password
                    </Label>

                    <Input
                      id="su-pass"
                      type="password"
                      minLength={8}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                  </div>

                  <Button
                    type="submit"
                    className="w-full"
                    disabled={busy}
                  >
                    {busy ? "Creating Account..." : "Create Account"}
                  </Button>

                </form>

              </TabsContent>

            </Tabs>

          </div>
        </div>
      </section>
    </SiteLayout>
  );
}