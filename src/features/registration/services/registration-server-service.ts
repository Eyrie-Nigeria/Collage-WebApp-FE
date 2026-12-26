import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import { registrationRoleSchema } from "@/features/registration/schemas/registration-schema";

export async function ensureAuthenticatedProfile(supabase: SupabaseClient) {
  const { data: authData, error: authError } = await supabase.auth.getUser();
  const user = authData.user;
  const roleResult = registrationRoleSchema.safeParse(user?.user_metadata.role);
  const fullName = user?.user_metadata.full_name;
  if (authError || !user || !roleResult.success || typeof fullName !== "string") {
    throw new Error("The confirmed College account profile is incomplete.");
  }

  const { error } = await supabase.from("profiles").upsert(
    {
      id: user.id,
      role: roleResult.data,
      full_name: fullName.trim(),
      display_name:
        typeof user.user_metadata.display_name === "string"
          ? user.user_metadata.display_name
          : fullName.trim(),
      updated_at: new Date().toISOString(),
    },
    { onConflict: "id" },
  );
  if (error) {
    throw new Error("The confirmed College account profile could not be saved.");
  }

  const { data: profile, error: statusError } = await supabase
    .from("profiles")
    .select("role, onboarding_completed_at")
    .eq("id", user.id)
    .maybeSingle();
  if (statusError) {
    throw new Error("The confirmed College account status could not be loaded.");
  }

  return {
    role: roleResult.data,
    onboardingComplete: Boolean(profile?.onboarding_completed_at),
  };
}
