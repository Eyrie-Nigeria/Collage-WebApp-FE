import { z } from "zod";
import { academicLevels } from "@/features/community/data/academic-levels";
import { teachingSubjects } from "@/features/profiles/data/tutorial-master-options";

const httpsUrl = z.string().trim().refine(
  (value) => value === "" || (value.startsWith("https://") && z.url().safeParse(value).success),
  "Enter a complete https:// link.",
);

export const lessonSchema = z.object({
  id: z.string().min(1),
  title: z.string().trim().min(1, "Add a lesson title.").max(120),
  description: z.string().trim().max(2_000),
  contentType: z.enum(["text", "video", "pdf", "slides", "external"]),
  resourceUrl: httpsUrl,
});

export const courseModuleSchema = z.object({
  id: z.string().min(1),
  title: z.string().trim().min(1, "Add a module title.").max(120),
  lessons: z.array(lessonSchema).max(100),
});

export const tutorCourseSchema = z.object({
  id: z.string().min(1),
  title: z.string().trim().min(3, "Use at least 3 characters for the course title.").max(120),
  description: z.string().trim().min(20, "Add a description of at least 20 characters.").max(1_000),
  subject: z.string().refine(
    (value) => teachingSubjects.some((subject) => subject.id === value),
    "Choose a subject.",
  ),
  academicLevel: z.string().refine(
    (value) => academicLevels.some((level) => level.code === value),
    "Choose an academic level.",
  ),
  thumbnailUrl: httpsUrl,
  learningObjectives: z.string().trim().max(1_000),
  prerequisites: z.string().trim().max(500),
  modules: z.array(courseModuleSchema).max(50),
  status: z.literal("draft"),
  updatedAt: z.iso.datetime(),
});

export const tutorResourceSchema = z.object({
  id: z.string().min(1),
  title: z.string().trim().min(2, "Add a resource title.").max(120),
  type: z.enum(["video", "pdf", "notes", "slides", "image", "other"]),
  subject: z.string().refine(
    (value) => teachingSubjects.some((subject) => subject.id === value),
    "Choose a subject.",
  ),
  academicLevel: z.string().refine(
    (value) => academicLevels.some((level) => level.code === value),
    "Choose an academic level.",
  ),
  url: z.string().trim().url("Enter a valid resource link.").refine(
    (value) => value.startsWith("https://"),
    "Resource links must use https://.",
  ),
  updatedAt: z.iso.datetime(),
});

export type TutorCourse = z.infer<typeof tutorCourseSchema>;
export type TutorResource = z.infer<typeof tutorResourceSchema>;
export type CourseModule = z.infer<typeof courseModuleSchema>;
export type CourseLesson = z.infer<typeof lessonSchema>;
export type TutorResourceType = TutorResource["type"];
