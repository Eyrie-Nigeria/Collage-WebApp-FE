"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AuthPageShell } from "@/features/auth/components/auth-page-shell";
import { safeInternalRedirect } from "@/features/auth/utils/redirect";
import { getCurrentRegistrationStatus } from "@/features/registration/services/registration-profile-service";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";

const signInSchema = z.object({
  email: z.email("Enter a valid email address."),
  password: z.string().min(1, "Enter your password."),
});

type SignInValues = z.infer<typeof signInSchema>;

export function SignInForm({
  embedded = false,
  next,
  onCreateAccount,
}: {
  embedded?: boolean;
  next?: string | null;
  onCreateAccount?: () => void;
} = {}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const intendedDestination = next ?? searchParams.get("next");
  const [showPassword, setShowPassword] = useState(false);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<SignInValues>({
    resolver: zodResolver(signInSchema),
    mode: "onTouched",
  });

  async function submit(values: SignInValues) {
    if (!isSupabaseConfigured()) {
      setError("root", {
        message: "Sign-in is unavailable right now. Please try again later.",
      });
      return;
    }

    try {
      const { data, error } = await createClient().auth.signInWithPassword({
        email: values.email,
        password: values.password,
      });

      if (error || !data.user) {
        setError("root", {
          message: "We couldn’t sign you in with those details. Check your email and password and try again.",
        });
        return;
      }

      const registrationStatus = await getCurrentRegistrationStatus();
      const role = registrationStatus?.role ?? data.user.user_metadata.role;
      const fallback =
        role === "tutorial_master"
          ? "/tutor"
          : role === "student"
            ? "/student"
            : "/community";
      const destination = safeInternalRedirect(
        intendedDestination,
        fallback,
      );
      if (registrationStatus && !registrationStatus.onboardingComplete) {
        const resumeParams = new URLSearchParams({
          registration: "continue",
          role: registrationStatus.role,
          next: destination,
        });
        router.replace(`/?${resumeParams.toString()}`);
        router.refresh();
        return;
      }
      router.replace(destination);
      router.refresh();
    } catch {
      setError("root", {
        message: "Sign-in is unavailable right now. Please try again later.",
      });
    }
  }

  const content = (
    <>
      <form className="space-y-5" onSubmit={handleSubmit(submit)} noValidate>
        <div className="space-y-2">
          <Label htmlFor="sign-in-email">Email address</Label>
          <Input
            id="sign-in-email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "sign-in-email-error" : undefined}
            {...register("email")}
          />
          {errors.email ? (
            <p
              id="sign-in-email-error"
              role="alert"
              className="text-sm text-destructive"
            >
              {errors.email.message}
            </p>
          ) : null}
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-3">
            <Label htmlFor="sign-in-password">Password</Label>
            <Link
              href={
                intendedDestination
                  ? `/reset-password?next=${encodeURIComponent(intendedDestination)}`
                  : "/reset-password"
              }
              className="text-sm font-medium text-primary hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <Input
              id="sign-in-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              aria-invalid={Boolean(errors.password)}
              aria-describedby={
                errors.password ? "sign-in-password-error" : undefined
              }
              className="pr-11"
              {...register("password")}
            />
            <button
              type="button"
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
              onClick={() => setShowPassword((visible) => !visible)}
              className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-r-md text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {showPassword ? (
                <EyeOff aria-hidden="true" className="size-4" />
              ) : (
                <Eye aria-hidden="true" className="size-4" />
              )}
            </button>
          </div>
          {errors.password ? (
            <p
              id="sign-in-password-error"
              role="alert"
              className="text-sm text-destructive"
            >
              {errors.password.message}
            </p>
          ) : null}
        </div>

        {errors.root?.message ? (
          <p
            role="alert"
            className="rounded-xl border border-destructive/20 bg-destructive/10 p-3 text-sm text-destructive"
          >
            {errors.root.message}
          </p>
        ) : null}

        <Button type="submit" className="w-full" size="lg" disabled={isSubmitting}>
          {isSubmitting ? "Signing in…" : "Sign in"}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Don’t have an account?{" "}
        {onCreateAccount ? (
          <button type="button" onClick={onCreateAccount} className="font-semibold text-primary hover:underline">
            Create one
          </button>
        ) : (
          <Link href="/sign-up" className="font-semibold text-primary hover:underline">
            Create one
          </Link>
        )}
      </p>
    </>
  );

  if (embedded) {
    return (
      <section className="mx-auto max-w-xl p-6 sm:p-9" aria-labelledby="embedded-sign-in-title">
        <p className="text-sm font-semibold text-primary">College learning community</p>
        <h2 id="embedded-sign-in-title" className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
          Welcome back to College
        </h2>
        <p className="mt-3 leading-7 text-muted-foreground">
          Sign in to continue learning, connecting with medical students, and growing with the College community.
        </p>
        <div className="mt-7">{content}</div>
      </section>
    );
  }

  return (
    <AuthPageShell
      title="Welcome back to College"
      description="Sign in to continue learning, connecting with medical students, and growing with the College community."
    >
      {content}
    </AuthPageShell>
  );
}
