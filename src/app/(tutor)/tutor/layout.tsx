import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { TutorDashboardShell } from "@/features/tutor-dashboard/components/tutor-dashboard-shell";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export default async function TutorWorkspaceLayout({
  children,
}: {
  children: ReactNode;
}) {
  if (!isSupabaseConfigured()) {
    redirect("/sign-in?next=%2Ftutor");
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  const user = data.user;
  if (error || !user) {
    redirect("/sign-in?next=%2Ftutor");
  }
  if (user.user_metadata.role !== "tutorial_master") {
    redirect("/community");
  }

  const metadataName =
    typeof user.user_metadata.display_name === "string"
      ? user.user_metadata.display_name
      : typeof user.user_metadata.full_name === "string"
        ? user.user_metadata.full_name
        : typeof user.user_metadata.name === "string"
          ? user.user_metadata.name
          : "";

  return (
    <TutorDashboardShell
      identity={{
        id: user.id,
        email: user.email ?? "",
        displayName: metadataName,
      }}
    >
      {children}
    </TutorDashboardShell>
  );
}
