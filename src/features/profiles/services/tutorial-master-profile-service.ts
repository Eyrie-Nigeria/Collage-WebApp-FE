import {
  tutorialMasterProfileSchema,
  type TutorialMasterProfile,
} from "@/features/profiles/schemas/tutorial-master-profile-schema";
import {
  readSessionProfileSnapshot,
  subscribeToSessionProfiles,
  writeSessionProfile,
} from "@/features/profiles/services/session-profile-store";

const storageKey = "college.tutorial-master-profile";

export function saveTutorialMasterProfile(profile: TutorialMasterProfile) {
  const parsedProfile = tutorialMasterProfileSchema.safeParse(profile);
  if (!parsedProfile.success) {
    throw new Error("The educator profile is incomplete or invalid.");
  }

  writeSessionProfile(storageKey, parsedProfile.data);
}

export function getTutorialMasterProfileSnapshot() {
  return readSessionProfileSnapshot(storageKey);
}

export function subscribeToTutorialMasterProfile(callback: () => void) {
  return subscribeToSessionProfiles(callback);
}

export function parseTutorialMasterProfileSnapshot(
  snapshot: string | null,
): TutorialMasterProfile | null {
  if (!snapshot) {
    return null;
  }

  let profile: unknown;
  try {
    profile = JSON.parse(snapshot);
  } catch {
    throw new Error("The saved educator profile could not be read.");
  }

  const parsedProfile = tutorialMasterProfileSchema.safeParse(profile);
  if (!parsedProfile.success) {
    throw new Error("The saved educator profile is no longer valid.");
  }

  return parsedProfile.data;
}
