import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PublicStudentProfileView } from "@/features/profiles/components/public-profile-ui";
import { getPublicStudentProfile } from "@/features/profiles/services/public-profile-service";

export const metadata: Metadata = {
  title: "Student profile",
};

export const instant = false;

export default async function PublicStudentProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const profile = await getPublicStudentProfile(username);

  if (!profile) {
    notFound();
  }

  return <PublicStudentProfileView profile={profile} />;
}
