import { z } from "zod";
import { academicLevels } from "@/features/community/data/academic-levels";
import { medicalSchools } from "@/features/community/data/medical-schools";
import { learningFormats } from "@/features/onboarding/data/learning-formats";
import { learningInterests } from "@/features/onboarding/data/learning-interests";

export const onboardingSchema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name."),
  preferredName: z.string().trim(),
  email: z.string().trim().refine(
    (email) => email === "" || z.email().safeParse(email).success,
    "Enter a valid contact email.",
  ).default(""),
  phone: z.string().trim().max(30, "Phone number is too long.").default(""),
  profilePhoto: z.string().max(1_400_000).default(""),
  schoolId: z
    .string()
    .refine(
      (schoolId) => medicalSchools.some((school) => school.id === schoolId),
      "Choose a medical school from the list.",
    ),
  academicLevel: z
    .string()
    .refine(
      (level) => academicLevels.some((option) => option.code === level),
      "Choose your current academic level.",
    ),
  interests: z.array(z.string()).refine(
    (selected) =>
      selected.every((interest) =>
        learningInterests.some((option) => option.id === interest),
      ),
    "Choose interests from the available options.",
  ).default([]),
  preferredSubjects: z.array(z.string()).default([]),
  helpSubjects: z.array(z.string()).default([]),
  learningFormats: z.array(z.string()).refine(
    (selected) =>
      selected.every((format) =>
        learningFormats.some((option) => option.id === format),
      ),
    "Choose valid learning formats.",
  ).default([]),
  introduction: z.string().trim().max(280, "Keep your introduction under 280 characters.").default(""),
});

export type OnboardingInput = z.input<typeof onboardingSchema>;
export type OnboardingProfile = z.output<typeof onboardingSchema>;
