import { z } from "zod";
import { academicLevels } from "@/features/community/data/academic-levels";
import {
  educatorRoles,
  professionalInterests,
  targetAudiences,
  teachingSubjects,
} from "@/features/profiles/data/tutorial-master-options";
import { learningFormats } from "@/features/onboarding/data/learning-formats";

function optionalSecureUrl() {
  return z.string().trim().refine(
    (value) =>
      value === "" ||
      (value.startsWith("https://") && z.url().safeParse(value).success),
    "Enter a complete https:// link.",
  ).default("");
}

function validId(options: readonly { id: string }[], id: string) {
  return options.some((option) => option.id === id);
}

export const tutorialMasterProfileSchema = z
  .object({
    fullName: z.string().trim().min(2, "Enter your full name.").max(100),
    displayName: z.string().trim().max(60, "Use 60 characters or fewer.").default(""),
    email: z.string().trim().refine(
      (email) => email === "" || z.email().safeParse(email).success,
      "Enter a valid contact email.",
    ).default(""),
    phone: z.string().trim().max(30, "Phone number is too long.").default(""),
    profilePhoto: z.string().max(1_400_000).default(""),
    professionalTitle: z.string().trim().max(80).default(""),
    occupation: z.string().refine(
      (role) => validId(educatorRoles, role),
      "Choose the role that best describes your work.",
    ),
    otherOccupation: z.string().trim().max(80).default(""),
    institutionAttended: z.string().trim().max(120).default(""),
    affiliation: z.string().trim().max(120).default(""),
    graduationYear: z.string().trim().max(4).default(""),
    professionalInterests: z.array(z.string()).refine(
      (selected) =>
        selected.every((interest) =>
          validId(professionalInterests, interest),
        ),
      "Choose valid areas of interest.",
    ).default([]),
    subjects: z.array(z.string()).min(1, "Select at least one subject.").refine(
      (selected) => selected.every((subject) => validId(teachingSubjects, subject)),
      "Choose valid teaching subjects.",
    ),
    otherSubjects: z.string().trim().max(180).default(""),
    academicLevels: z.array(z.string()).min(1, "Select at least one academic level.").refine(
      (selected) =>
        selected.every((level) =>
          academicLevels.some((option) => option.code === level),
        ),
      "Choose valid academic levels.",
    ),
    teachingFormats: z.array(z.string()).min(1, "Select at least one teaching format.").refine(
      (selected) =>
        selected.every((format) =>
          learningFormats.some((option) => option.id === format),
        ),
      "Choose valid teaching formats.",
    ),
    teachingExperience: z.string().max(80).default(""),
    headline: z.string().trim().min(8, "Add a short educator headline.").max(100),
    biography: z.string().trim().min(40, "Write at least 40 characters.").max(500),
    teachingApproach: z.string().trim().min(20, "Describe your approach in at least 20 characters.").max(400),
    languages: z.string().trim().min(2, "Add at least one teaching language.").max(100),
    targetAudiences: z.array(z.string()).min(1, "Select at least one audience.").refine(
      (selected) =>
        selected.every((audience) => validId(targetAudiences, audience)),
      "Choose valid audiences.",
    ),
    youtube: optionalSecureUrl(),
    whatsapp: optionalSecureUrl(),
    telegram: optionalSecureUrl(),
    website: optionalSecureUrl(),
    instagram: optionalSecureUrl(),
    otherPlatform: optionalSecureUrl(),
    qualification: z.string().trim().max(120).default(""),
    qualificationInstitution: z.string().trim().max(120).default(""),
    qualificationYear: z.string().trim().max(4).default(""),
  })
  .superRefine((profile, context) => {
    if (profile.occupation === "other" && !profile.otherOccupation) {
      context.addIssue({
        code: "custom",
        path: ["otherOccupation"],
        message: "Add your preferred role or designation.",
      });
    }

    if (profile.subjects.includes("other") && !profile.otherSubjects) {
      context.addIssue({
        code: "custom",
        path: ["otherSubjects"],
        message: "Add the other subject you teach.",
      });
    }

    for (const [field, year] of [
      ["graduationYear", profile.graduationYear],
      ["qualificationYear", profile.qualificationYear],
    ] as const) {
      if (year && (!/^\d{4}$/.test(year) || Number(year) > new Date().getFullYear())) {
        context.addIssue({
          code: "custom",
          path: [field],
          message: "Enter a valid year.",
        });
      }
    }
  });

export type TutorialMasterProfileInput = z.input<
  typeof tutorialMasterProfileSchema
>;
export type TutorialMasterProfile = z.output<
  typeof tutorialMasterProfileSchema
>;
