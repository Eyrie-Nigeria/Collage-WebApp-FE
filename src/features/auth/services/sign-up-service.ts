"use client";

import type { RegistrationRole } from "@/features/registration/schemas/registration-schema";
import { safeInternalRedirect } from "@/features/auth/utils/redirect";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export async function createCollegeAccount({
  role,
  fullName,
  email,
  password,
  next,
}: {
  role: RegistrationRole;
  fullName: string;
  email: string;
  password: string;
  next: string | null;
}) {
  if (!isSupabaseConfigured()) {
    throw new Error("Account creation is unavailable right now. Please try again later.");
  }

  const fallback = role === "student" ? "/community" : "/tutor";
  const continueParams = new URLSearchParams({
    registration: "continue",
    role,
    next: safeInternalRedirect(next, fallback),
  });
  const callbackNext = `/?${continueParams.toString()}`;
  const emailRedirectTo = new URL(
    `/auth/callback?next=${encodeURIComponent(callbackNext)}`,
    window.location.origin,
  ).toString();

  try {
    const { data, error } = await createClient().auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo,
        data: {
          full_name: fullName.trim(),
          display_name: fullName.trim(),
          role,
        },
      },
    });

    if (error || !data.user) {
      throw new Error(
        "We couldn’t create your account with those details. Please check them or sign in if you already have an account.",
      );
    }

    return { hasSession: Boolean(data.session) };
  } catch (error) {
    if (error instanceof Error && error.message.startsWith("We couldn’t create")) {
      throw error;
    }
    throw new Error("Account creation is unavailable right now. Please try again later.");
  }
}
