import { z } from "zod";
import { onboardingSchema } from "@/features/onboarding/schemas/onboarding-schema";
import { academicLevels } from "@/features/community/data/academic-levels";
import { learningFormats } from "@/features/onboarding/data/learning-formats";
import {
  educatorRoles,
  targetAudiences,
  teachingSubjects,
} from "@/features/profiles/data/tutorial-master-options";

export const registrationRoleSchema = z.enum(["student", "tutorial_master"]);
export type RegistrationRole = z.infer<typeof registrationRoleSchema>;

export const accountDetailsSchema = z
  .object({
    fullName: z.string().trim().min(2, "Enter your full name.").max(100),
    email: z.email("Enter a valid email address."),
    password: z.string().min(8, "Use at least 8 characters."),
    confirmPassword: z.string().min(1, "Confirm your password."),
  })
  .refine((value) => value.password === value.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match.",
  });

export const studentSchoolStepSchema = onboardingSchema.pick({
  schoolId: true,
  academicLevel: true,
});

export const studentInterestStepSchema = onboardingSchema.pick({
  interests: true,
});

export const educatorExpertiseStepSchema = z
  .object({
    occupation: z
      .string()
      .refine(
        (role) => educatorRoles.some((option) => option.id === role),
        "Choose the role that best describes your work.",
      ),
    otherOccupation: z.string().trim().max(80).default(""),
    subjects: z
      .array(z.string())
      .min(1, "Select at least one subject.")
      .refine(
        (subjects) =>
          subjects.every((subject) =>
            teachingSubjects.some((option) => option.id === subject),
          ),
        "Choose valid teaching subjects.",
      ),
    otherSubjects: z.string().trim().max(180).default(""),
    academicLevels: z
      .array(z.string())
      .min(1, "Select at least one academic level.")
      .refine(
        (levels) =>
          levels.every((level) =>
            academicLevels.some((option) => option.code === level),
          ),
        "Choose valid academic levels.",
      ),
    teachingFormats: z
      .array(z.string())
      .min(1, "Select at least one teaching format.")
      .refine(
        (formats) =>
          formats.every((format) =>
            learningFormats.some((option) => option.id === format),
          ),
        "Choose valid teaching formats.",
      ),
    teachingExperience: z.string().max(80).default(""),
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
  });

function optionalSecureUrl() {
  return z
    .string()
    .trim()
    .refine(
      (value) =>
        value === "" ||
        (value.startsWith("https://") && z.url().safeParse(value).success),
      "Enter a complete https:// link.",
    )
    .default("");
}

export const educatorProfileStepSchema = z.object({
  professionalTitle: z.string().trim().max(80).default(""),
  headline: z
    .string()
    .trim()
    .min(8, "Add a short educator headline.")
    .max(100),
  biography: z
    .string()
    .trim()
    .min(40, "Write at least 40 characters.")
    .max(500),
  teachingApproach: z
    .string()
    .trim()
    .min(20, "Describe your approach in at least 20 characters.")
    .max(400),
  languages: z
    .string()
    .trim()
    .min(2, "Add at least one teaching language.")
    .max(100),
  targetAudiences: z
    .array(z.string())
    .min(1, "Select at least one audience.")
    .refine(
      (audiences) =>
        audiences.every((audience) =>
          targetAudiences.some((option) => option.id === audience),
        ),
      "Choose valid audiences.",
    ),
  youtube: optionalSecureUrl(),
  whatsapp: optionalSecureUrl(),
  telegram: optionalSecureUrl(),
  website: optionalSecureUrl(),
  instagram: optionalSecureUrl(),
  otherPlatform: optionalSecureUrl(),
});
