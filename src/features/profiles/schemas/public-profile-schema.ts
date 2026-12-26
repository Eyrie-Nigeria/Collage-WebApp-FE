import { z } from "zod";
import { academicLevels } from "@/features/community/data/academic-levels";

const usernameSchema = z
  .string()
  .regex(/^(?:[a-z0-9]|[a-z0-9][a-z0-9-]{0,28}[a-z0-9])$/);

const publicHttpsUrl = z
  .string()
  .url()
  .refine((value) => value.startsWith("https://"));

const academicLevelSchema = z.string().refine((value) =>
  academicLevels.some((level) => level.code === value),
);

const publicStudentProfileSchema = z
  .object({
    username: usernameSchema,
    displayName: z.string().trim().min(1).max(80),
    photoUrl: publicHttpsUrl.optional(),
    schoolName: z.string().trim().min(1).max(160),
    academicLevel: academicLevelSchema,
    introduction: z.string().trim().max(280).optional(),
    academicInterests: z.array(z.string().trim().min(1).max(60)).max(30).optional(),
    preferredSubjects: z.array(z.string().trim().min(1).max(60)).max(30).optional(),
    learningFormats: z.array(z.string().trim().min(1).max(60)).max(12).optional(),
    joinedAt: z.iso.datetime().optional(),
  })
  .strict();

const publicTeachingResourceSchema = z
  .object({
    title: z.string().trim().min(1).max(120),
    summary: z.string().trim().max(280).optional(),
    kind: z.enum([
      "course",
      "tutorial",
      "video-lesson",
      "notes",
      "question-bank",
      "resource",
    ]),
    href: z.string().regex(/^\/(?!\/)/),
  })
  .strict();

const publicTeachingLinkSchema = z
  .object({
    label: z.string().trim().min(1).max(50),
    href: publicHttpsUrl,
  })
  .strict();

const publicTutorialMasterProfileSchema = z
  .object({
    username: usernameSchema,
    displayName: z.string().trim().min(1).max(80),
    photoUrl: publicHttpsUrl.optional(),
    headline: z.string().trim().min(1).max(100),
    biography: z.string().trim().min(1).max(500),
    professionalTitle: z.string().trim().max(80).optional(),
    occupation: z.string().trim().max(80).optional(),
    institution: z.string().trim().max(120).optional(),
    affiliation: z.string().trim().max(120).optional(),
    subjects: z.array(z.string().trim().min(1).max(60)).max(40),
    academicLevels: z.array(academicLevelSchema).max(6),
    teachingFormats: z.array(z.string().trim().min(1).max(60)).max(12),
    teachingExperience: z.string().trim().max(80).optional(),
    teachingApproach: z.string().trim().max(400),
    languages: z.array(z.string().trim().min(1).max(40)).max(12),
    targetAudiences: z.array(z.string().trim().min(1).max(60)).max(12),
    qualifications: z
      .array(
        z
          .object({
            name: z.string().trim().min(1).max(120),
            institution: z.string().trim().max(120).optional(),
            year: z.string().regex(/^\d{4}$/).optional(),
          })
          .strict(),
      )
      .max(20)
      .optional(),
    professionalInterests: z.array(z.string().trim().min(1).max(60)).max(30).optional(),
    teachingLinks: z.array(publicTeachingLinkSchema).max(20).optional(),
    publishedContent: z.array(publicTeachingResourceSchema).optional(),
  })
  .strict();

export {
  publicStudentProfileSchema,
  publicTutorialMasterProfileSchema,
  usernameSchema,
};

export type PublicStudentProfile = z.infer<
  typeof publicStudentProfileSchema
>;
export type PublicTutorialMasterProfile = z.infer<
  typeof publicTutorialMasterProfileSchema
>;
