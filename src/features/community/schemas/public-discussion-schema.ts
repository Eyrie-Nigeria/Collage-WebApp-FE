import { z } from "zod";
import { academicLevels } from "@/features/community/data/academic-levels";

const publicIdentitySchema = z
  .object({
    displayName: z.string().trim().min(1).max(80),
    photoUrl: z
      .string()
      .url()
      .refine((value) => value.startsWith("https://"))
      .optional(),
    schoolName: z.string().trim().min(1).max(160).optional(),
    academicLevel: z
      .string()
      .refine((value) =>
        academicLevels.some((level) => level.code === value),
      )
      .optional(),
    publicProfileHref: z.string().regex(/^\/(?!\/)/).optional(),
  })
  .strict();

export const publicDiscussionSchema = z
  .object({
    slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    type: z.enum([
      "question",
      "discussion",
      "resource",
      "study-tip",
      "tutor-contribution",
    ]),
    subject: z.string().trim().min(1).max(60),
    title: z.string().trim().min(1).max(180),
    body: z.string().trim().min(1).max(20_000),
    author: publicIdentitySchema,
    createdAt: z.iso.datetime(),
    replies: z
      .array(
        z
          .object({
            author: publicIdentitySchema,
            body: z.string().trim().min(1).max(10_000),
            createdAt: z.iso.datetime(),
          })
          .strict(),
      )
      .max(1_000),
  })
  .strict();

export type PublicDiscussion = z.infer<typeof publicDiscussionSchema>;
