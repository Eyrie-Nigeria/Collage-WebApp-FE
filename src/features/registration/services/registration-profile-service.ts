"use client";

import type { User } from "@supabase/supabase-js";
import {
  onboardingSchema,
  type OnboardingProfile,
} from "@/features/onboarding/schemas/onboarding-schema";
import {
  tutorialMasterProfileSchema,
  type TutorialMasterProfileInput,
} from "@/features/profiles/schemas/tutorial-master-profile-schema";
import {
  educatorExpertiseStepSchema,
  registrationRoleSchema,
  type RegistrationRole,
} from "@/features/registration/schemas/registration-schema";
import { emptyTutorialMasterProfile } from "@/features/profiles/data/tutorial-master-profile-defaults";
import { createClient } from "@/lib/supabase/client";

export type RegistrationProgress = {
  userId: string;
  role: RegistrationRole;
  fullName: string;
  displayName: string;
  email: string;
  onboardingComplete: boolean;
  studentProfile: Partial<OnboardingProfile> | null;
  educatorProfile: Partial<TutorialMasterProfileInput> | null;
};

export type RegistrationStatus = {
  role: RegistrationRole;
  onboardingComplete: boolean;
};

function roleFrom(value: unknown): RegistrationRole | null {
  const parsed = registrationRoleSchema.safeParse(value);
  return parsed.success ? parsed.data : null;
}

async function authenticatedUser(expectedRole?: RegistrationRole): Promise<User> {
  const { data, error } = await createClient().auth.getUser();
  if (error || !data.user) {
    throw new Error("Sign in to continue setting up your College profile.");
  }
  const role = roleFrom(data.user.user_metadata.role);
  if (!role || (expectedRole && role !== expectedRole)) {
    throw new Error("This account does not match the selected College role.");
  }
  return data.user;
}

function profileName(user: User) {
  const value = user.user_metadata.full_name;
  return typeof value === "string" ? value : "";
}

async function upsertBaseProfile(
  user: User,
  role: RegistrationRole,
  fullName: string,
  displayName: string,
) {
  const { error } = await createClient()
    .from("profiles")
    .upsert(
      {
        id: user.id,
        role,
        full_name: fullName.trim(),
        display_name: displayName.trim() || fullName.trim(),
        updated_at: new Date().toISOString(),
      },
      { onConflict: "id" },
    );
  if (error) {
    throw new Error("Your profile could not be saved. Please try again.");
  }
}

export async function getRegistrationProgress(): Promise<RegistrationProgress | null> {
  const supabase = createClient();
  const { data: authData, error: authError } = await supabase.auth.getUser();
  const user = authData.user;
  if (authError || !user) {
    return null;
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role, full_name, display_name, onboarding_completed_at")
    .eq("id", user.id)
    .maybeSingle();
  if (profileError) {
    throw new Error("Your College profile could not be loaded. Please try again.");
  }

  const role = roleFrom(profile?.role) ?? roleFrom(user.user_metadata.role);
  if (!role) {
    return null;
  }

  const progress: RegistrationProgress = {
    userId: user.id,
    role,
    fullName:
      (typeof profile?.full_name === "string" && profile.full_name) ||
      profileName(user),
    displayName:
      typeof profile?.display_name === "string" ? profile.display_name : "",
    email: user.email ?? "",
    onboardingComplete: Boolean(profile?.onboarding_completed_at),
    studentProfile: null,
    educatorProfile: null,
  };

  if (role === "student") {
    const { data, error } = await supabase
      .from("student_profiles")
      .select(
        "preferred_name, phone, school_id, academic_level, learning_interests, preferred_subjects, help_subjects, learning_formats, introduction",
      )
      .eq("user_id", user.id)
      .maybeSingle();
    if (error) {
      throw new Error("Your student onboarding details could not be loaded.");
    }
    if (data) {
      progress.studentProfile = {
        fullName: progress.fullName,
        preferredName: data.preferred_name ?? "",
        email: progress.email,
        phone: data.phone ?? "",
        profilePhoto: "",
        schoolId: data.school_id ?? "",
        academicLevel: data.academic_level ?? "",
        interests: data.learning_interests ?? [],
        preferredSubjects: data.preferred_subjects ?? [],
        helpSubjects: data.help_subjects ?? [],
        learningFormats: data.learning_formats ?? [],
        introduction: data.introduction ?? "",
      };
    }
  } else {
    const { data, error } = await supabase
      .from("tutorial_master_profiles")
      .select(
        "phone, professional_title, occupation, other_occupation, institution_attended, affiliation, graduation_year, professional_interests, subjects, other_subjects, academic_levels, teaching_formats, teaching_experience, headline, biography, teaching_approach, languages, target_audiences, teaching_links, qualification, qualification_institution, qualification_year",
      )
      .eq("user_id", user.id)
      .maybeSingle();
    if (error) {
      throw new Error("Your educator onboarding details could not be loaded.");
    }
    if (data) {
      const links =
        typeof data.teaching_links === "object" &&
        data.teaching_links !== null &&
        !Array.isArray(data.teaching_links)
          ? (data.teaching_links as Record<string, unknown>)
          : {};
      progress.educatorProfile = {
        ...emptyTutorialMasterProfile,
        fullName: progress.fullName,
        email: progress.email,
        phone: data.phone ?? "",
        professionalTitle: data.professional_title ?? "",
        occupation: data.occupation ?? "",
        otherOccupation: data.other_occupation ?? "",
        institutionAttended: data.institution_attended ?? "",
        affiliation: data.affiliation ?? "",
        graduationYear: data.graduation_year ?? "",
        professionalInterests: data.professional_interests ?? [],
        subjects: data.subjects ?? [],
        otherSubjects: data.other_subjects ?? "",
        academicLevels: data.academic_levels ?? [],
        teachingFormats: data.teaching_formats ?? [],
        teachingExperience: data.teaching_experience ?? "",
        headline: data.headline ?? "",
        biography: data.biography ?? "",
        teachingApproach: data.teaching_approach ?? "",
        languages: data.languages ?? "",
        targetAudiences: data.target_audiences ?? [],
        youtube: typeof links.youtube === "string" ? links.youtube : "",
        whatsapp: typeof links.whatsapp === "string" ? links.whatsapp : "",
        telegram: typeof links.telegram === "string" ? links.telegram : "",
        website: typeof links.website === "string" ? links.website : "",
        instagram: typeof links.instagram === "string" ? links.instagram : "",
        otherPlatform: typeof links.otherPlatform === "string" ? links.otherPlatform : "",
        qualification: data.qualification ?? "",
        qualificationInstitution: data.qualification_institution ?? "",
        qualificationYear: data.qualification_year ?? "",
      };
    }
  }

  return progress;
}

export async function getCurrentRegistrationStatus(): Promise<RegistrationStatus | null> {
  const supabase = createClient();
  const { data: authData, error: authError } = await supabase.auth.getUser();
  const user = authData.user;
  if (authError || !user) {
    return null;
  }

  const { data, error } = await supabase
    .from("profiles")
    .select("role, onboarding_completed_at")
    .eq("id", user.id)
    .maybeSingle();
  if (error) {
    throw new Error("Your College profile status could not be checked.");
  }

  const role = roleFrom(data?.role) ?? roleFrom(user.user_metadata.role);
  return role
    ? { role, onboardingComplete: Boolean(data?.onboarding_completed_at) }
    : null;
}

export async function ensureRegistrationProfile(): Promise<RegistrationRole> {
  const user = await authenticatedUser();
  const role = roleFrom(user.user_metadata.role);
  if (!role) {
    throw new Error("Choose a College role before continuing.");
  }
  await upsertBaseProfile(user, role, profileName(user), "");
  return role;
}

export async function saveStudentRegistrationProgress(
  fullName: string,
  profile: OnboardingProfile,
  complete = false,
) {
  const user = await authenticatedUser("student");
  const parsed = onboardingSchema.safeParse(profile);
  if (!parsed.success) {
    throw new Error("Complete the required student profile details before saving.");
  }

  const supabase = createClient();
  await upsertBaseProfile(user, "student", fullName, parsed.data.preferredName);
  const { error } = await supabase.from("student_profiles").upsert(
    {
      user_id: user.id,
      preferred_name: parsed.data.preferredName,
      phone: parsed.data.phone,
      school_id: parsed.data.schoolId,
      academic_level: parsed.data.academicLevel,
      learning_interests: parsed.data.interests,
      preferred_subjects: parsed.data.preferredSubjects,
      help_subjects: parsed.data.helpSubjects,
      learning_formats: parsed.data.learningFormats,
      introduction: parsed.data.introduction,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id" },
  );
  if (error) {
    throw new Error("Your student details could not be saved. Please try again.");
  }
  if (complete) {
    await markOnboardingComplete(user.id);
  }
}

export async function saveEducatorRegistrationProgress(
  profile: TutorialMasterProfileInput,
  stage: "expertise" | "profile" | "complete",
) {
  const user = await authenticatedUser("tutorial_master");
  let normalizedProfile: TutorialMasterProfileInput;
  if (stage === "expertise") {
    const parsed = educatorExpertiseStepSchema.safeParse(profile);
    if (!parsed.success) {
      throw new Error("Complete the required educator profile details before saving.");
    }
    normalizedProfile = { ...emptyTutorialMasterProfile, ...profile };
  } else {
    const parsed = tutorialMasterProfileSchema.safeParse(profile);
    if (!parsed.success) {
      throw new Error("Complete the required educator profile details before saving.");
    }
    normalizedProfile = { ...emptyTutorialMasterProfile, ...parsed.data };
  }
  const supabase = createClient();
  await upsertBaseProfile(
    user,
    "tutorial_master",
    normalizedProfile.fullName ?? "",
    normalizedProfile.displayName ?? "",
  );
  const { error } = await supabase.from("tutorial_master_profiles").upsert(
    {
      user_id: user.id,
      phone: normalizedProfile.phone,
      professional_title: normalizedProfile.professionalTitle,
      occupation: normalizedProfile.occupation,
      other_occupation: normalizedProfile.otherOccupation,
      institution_attended: normalizedProfile.institutionAttended,
      affiliation: normalizedProfile.affiliation,
      graduation_year: normalizedProfile.graduationYear,
      professional_interests: normalizedProfile.professionalInterests,
      subjects: normalizedProfile.subjects,
      other_subjects: normalizedProfile.otherSubjects,
      academic_levels: normalizedProfile.academicLevels,
      teaching_formats: normalizedProfile.teachingFormats,
      teaching_experience: normalizedProfile.teachingExperience,
      headline: normalizedProfile.headline,
      biography: normalizedProfile.biography,
      teaching_approach: normalizedProfile.teachingApproach,
      languages: normalizedProfile.languages,
      target_audiences: normalizedProfile.targetAudiences,
      teaching_links: {
        youtube: normalizedProfile.youtube,
        whatsapp: normalizedProfile.whatsapp,
        telegram: normalizedProfile.telegram,
        website: normalizedProfile.website,
        instagram: normalizedProfile.instagram,
        otherPlatform: normalizedProfile.otherPlatform,
      },
      qualification: normalizedProfile.qualification,
      qualification_institution: normalizedProfile.qualificationInstitution,
      qualification_year: normalizedProfile.qualificationYear,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id" },
  );
  if (error) {
    throw new Error("Your educator details could not be saved. Please try again.");
  }
  if (stage === "complete") {
    await markOnboardingComplete(user.id);
  }
}

async function markOnboardingComplete(userId: string) {
  const { error } = await createClient()
    .from("profiles")
    .update({ onboarding_completed_at: new Date().toISOString() })
    .eq("id", userId);
  if (error) {
    throw new Error("Your profile was saved, but onboarding could not be completed. Please try again.");
  }
}
