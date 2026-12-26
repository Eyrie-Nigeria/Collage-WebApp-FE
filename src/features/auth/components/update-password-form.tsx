"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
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

const updatePasswordSchema = z
  .object({
    password: z.string().min(8, "Use at least 8 characters."),
    confirmPassword: z.string().min(1, "Confirm your new password."),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match.",
  });

type UpdatePasswordValues = z.infer<typeof updatePasswordSchema>;
type RecoveryStatus = "loading" | "ready" | "unavailable";

export function UpdatePasswordForm({
  code,
  next,
}: {
  code?: string;
  next?: string;
}) {
  const router = useRouter();
  const [recoveryStatus, setRecoveryStatus] = useState<RecoveryStatus>(
    isSupabaseConfigured() ? "loading" : "unavailable",
  );
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<UpdatePasswordValues>({
    resolver: zodResolver(updatePasswordSchema),
    mode: "onTouched",
  });

  useEffect(() => {
    if (!isSupabaseConfigured()) {
      return;
    }

    let active = true;
    void Promise.resolve()
      .then(async () => {
        const supabase = createClient();
        if (code) {
          const { error } = await supabase.auth.exchangeCodeForSession(code);
          if (error) {
            throw error;
          }
        } else {
          const { data, error } = await supabase.auth.getSession();
          if (error || !data.session) {
            throw new Error("Recovery session unavailable.");
          }
        }

        if (active) {
          setRecoveryStatus("ready");
        }
      })
      .catch(() => {
        if (active) {
          setRecoveryStatus("unavailable");
        }
      });

    return () => {
      active = false;
    };
  }, [code]);

  async function submit(values: UpdatePasswordValues) {
    try {
      const { error } = await createClient().auth.updateUser({
        password: values.password,
      });
      if (error) {
        setError("root", {
          message:
            "Your password could not be updated. Request a new recovery link and try again.",
        });
        return;
      }

      router.replace(safeInternalRedirect(next));
      router.refresh();
    } catch {
      setError("root", {
        message:
          "Your password could not be updated. Request a new recovery link and try again.",
      });
    }
  }

  return (
    <AuthPageShell
      eyebrow="Account recovery"
      title="Choose a new password"
      description="Set a new password for your College account."
    >
      {recoveryStatus === "loading" ? (
        <p role="status" className="text-sm text-muted-foreground">
          Checking your recovery link…
        </p>
      ) : recoveryStatus === "unavailable" ? (
        <div className="space-y-4">
          <p role="alert" className="text-sm leading-6 text-muted-foreground">
            This recovery link is invalid or has expired. Request a new one to
            continue.
          </p>
          <Button asChild variant="outline">
            <a href="/reset-password">Request another link</a>
          </Button>
        </div>
      ) : (
        <form className="space-y-5" onSubmit={handleSubmit(submit)} noValidate>
          <div className="space-y-2">
            <Label htmlFor="new-password">New password</Label>
            <Input
              id="new-password"
              type="password"
              autoComplete="new-password"
              aria-invalid={Boolean(errors.password)}
              {...register("password")}
            />
            {errors.password ? (
              <p role="alert" className="text-sm text-destructive">
                {errors.password.message}
              </p>
            ) : null}
          </div>
          <div className="space-y-2">
            <Label htmlFor="confirm-new-password">Confirm new password</Label>
            <Input
              id="confirm-new-password"
              type="password"
              autoComplete="new-password"
              aria-invalid={Boolean(errors.confirmPassword)}
              {...register("confirmPassword")}
            />
            {errors.confirmPassword ? (
              <p role="alert" className="text-sm text-destructive">
                {errors.confirmPassword.message}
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
            {isSubmitting ? "Updating…" : "Update password"}
          </Button>
        </form>
      )}
    </AuthPageShell>
  );
}
