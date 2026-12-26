import {
  onboardingSchema,
  type OnboardingProfile,
} from "@/features/onboarding/schemas/onboarding-schema";
import {
  readSessionProfileSnapshot,
  subscribeToSessionProfiles,
  writeSessionProfile,
} from "@/features/profiles/services/session-profile-store";

const storageKey = "college.student-onboarding";

export function saveStudentOnboarding(profile: OnboardingProfile) {
  const parsedProfile = onboardingSchema.safeParse(profile);
  if (!parsedProfile.success) {
    throw new Error("The onboarding details are incomplete or invalid.");
  }

  writeSessionProfile(storageKey, parsedProfile.data);
}

export function getStudentOnboardingSnapshot() {
  return readSessionProfileSnapshot(storageKey);
}

export function subscribeToStudentOnboarding(callback: () => void) {
  return subscribeToSessionProfiles(callback);
}

export function parseStudentOnboardingSnapshot(
  storedProfile: string | null,
): OnboardingProfile | null {
  if (!storedProfile) {
    return null;
  }

  let profile: unknown;
  try {
    profile = JSON.parse(storedProfile);
  } catch {
    throw new Error("The saved onboarding details could not be read.");
  }

  const parsedProfile = onboardingSchema.safeParse(profile);
  if (!parsedProfile.success) {
    throw new Error("The saved onboarding details are no longer valid.");
  }

  return parsedProfile.data;
}

export function getStudentOnboarding() {
  return parseStudentOnboardingSnapshot(getStudentOnboardingSnapshot());
}
