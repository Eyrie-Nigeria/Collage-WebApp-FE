import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PublicTutorialMasterProfileView } from "@/features/profiles/components/public-profile-ui";
import { getPublicTutorialMasterProfile } from "@/features/profiles/services/public-profile-service";

export const metadata: Metadata = {
  title: "Tutorial master profile",
};

export const instant = false;

export default async function PublicTutorialMasterProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const profile = await getPublicTutorialMasterProfile(username);

  if (!profile) {
    notFound();
  }

  return <PublicTutorialMasterProfileView profile={profile} />;
}
