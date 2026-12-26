"use client";

import { useState } from "react";
import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AuthPageShell } from "@/features/auth/components/auth-page-shell";
import { safeInternalRedirect } from "@/features/auth/utils/redirect";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";

const resetRequestSchema = z.object({
  email: z.email("Enter a valid email address."),
});

type ResetRequestValues = z.infer<typeof resetRequestSchema>;

export function PasswordResetRequestForm({ next }: { next?: string }) {
  const [submitted, setSubmitted] = useState(false);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ResetRequestValues>({
    resolver: zodResolver(resetRequestSchema),
    mode: "onTouched",
  });

  async function submit(values: ResetRequestValues) {
    if (!isSupabaseConfigured()) {
      setError("root", {
        message:
          "Password recovery is unavailable right now. Please try again later.",
      });
      return;
    }

    const destination = safeInternalRedirect(next);
    const redirectTo = new URL(
      `/reset-password/update?next=${encodeURIComponent(destination)}`,
      window.location.origin,
    ).toString();

    try {
      const { error } = await createClient().auth.resetPasswordForEmail(
        values.email,
        { redirectTo },
      );
      if (error) {
        setError("root", {
          message:
            "We couldn’t request a reset email right now. Please try again later.",
        });
        return;
      }

      setSubmitted(true);
    } catch {
      setError("root", {
        message:
          "We couldn’t request a reset email right now. Please try again later.",
      });
    }
  }

  return (
    <AuthPageShell
      eyebrow="Account recovery"
      title="Reset your password"
      description="Enter the email address you use for College. We’ll send recovery instructions if an account can be found."
    >
      {submitted ? (
        <div
          role="status"
          className="rounded-2xl border border-primary/20 bg-accent/50 p-5"
        >
          <h2 className="font-semibold">Check your inbox</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            If an account matches that email, password recovery instructions
            will be sent.
          </p>
        </div>
      ) : (
        <form className="space-y-5" onSubmit={handleSubmit(submit)} noValidate>
          <div className="space-y-2">
            <Label htmlFor="reset-email">Email address</Label>
            <Input
              id="reset-email"
              type="email"
              autoComplete="email"
              aria-invalid={Boolean(errors.email)}
              {...register("email")}
            />
            {errors.email ? (
              <p role="alert" className="text-sm text-destructive">
                {errors.email.message}
              </p>
            ) : null}
          </div>
          {errors.root?.message ? (
            <p role="alert" className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive">
              {errors.root.message}
            </p>
          ) : null}
          <Button
            type="submit"
            className="w-full"
            size="lg"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Sending…" : "Send recovery email"}
          </Button>
        </form>
      )}
      <p className="mt-6 text-center text-sm text-muted-foreground">
        <Link href="/sign-in" className="font-semibold text-primary hover:underline">
          Back to sign in
        </Link>
      </p>
    </AuthPageShell>
  );
}
