import {
  usernameSchema,
  type PublicStudentProfile,
  type PublicTutorialMasterProfile,
} from "@/features/profiles/schemas/public-profile-schema";

export function studentPublicProfilePath(username: string) {
  return `/students/${encodeURIComponent(username)}`;
}

export function tutorialMasterPublicProfilePath(username: string) {
  return `/tutorial-masters/${encodeURIComponent(username)}`;
}

// Public profiles must come from an explicitly public backend record. The
// current app has no profile table or visibility controls, so never use local
// session data as a public profile source.
export async function getPublicStudentProfile(
  username: string,
): Promise<PublicStudentProfile | null> {
  if (!usernameSchema.safeParse(username).success) {
    return null;
  }

  return null;
}

export async function getPublicTutorialMasterProfile(
  username: string,
): Promise<PublicTutorialMasterProfile | null> {
  if (!usernameSchema.safeParse(username).success) {
    return null;
  }

  return null;
}
