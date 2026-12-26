"use client";

import { useEffect, useRef, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowDown, ArrowLeft, ArrowUp, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { BrowserSessionNotice, TutorPageHeading } from "@/features/tutor-dashboard/components/tutor-dashboard-ui";
import { useTutorIdentity } from "@/features/tutor-dashboard/components/tutor-dashboard-shell";
import { useTutorWorkspace } from "@/features/tutor-dashboard/hooks/use-tutor-workspace";
import { academicLevels } from "@/features/community/data/academic-levels";
import { teachingSubjects } from "@/features/profiles/data/tutorial-master-options";
import {
  tutorCourseSchema,
  type CourseLesson,
  type CourseModule,
  type TutorCourse,
} from "@/features/tutor-dashboard/schemas/tutor-workspace-schema";
import { saveTutorCourse } from "@/features/tutor-dashboard/services/tutor-workspace-service";

const emptyCourse: TutorCourse = {
  id: "",
  title: "",
  description: "",
  subject: "",
  academicLevel: "",
  thumbnailUrl: "",
  learningObjectives: "",
  prerequisites: "",
  modules: [],
  status: "draft",
  updatedAt: new Date(0).toISOString(),
};

function moveItem<T>(items: T[], index: number, offset: -1 | 1) {
  const nextIndex = index + offset;
  if (nextIndex < 0 || nextIndex >= items.length) {
    return items;
  }
  const next = [...items];
  [next[index], next[nextIndex]] = [next[nextIndex], next[index]];
  return next;
}

export function TutorCourseBuilder({ courseId }: { courseId: string | null }) {
  const identity = useTutorIdentity();
  const router = useRouter();
  const workspace = useTutorWorkspace(identity.id);
  const initializedFor = useRef<string | null | undefined>(undefined);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);
  const {
    register,
    control,
    getValues,
    setValue,
    reset,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<TutorCourse>({
    resolver: zodResolver(tutorCourseSchema),
    defaultValues: emptyCourse,
    mode: "onTouched",
  });
  const modules = useWatch({ control, name: "modules" }) ?? [];

  useEffect(() => {
    if (workspace.status !== "ready" || initializedFor.current === courseId) {
      return;
    }

    if (courseId) {
      const existingCourse = workspace.courses.find((course) => course.id === courseId);
      if (existingCourse) {
        reset(existingCourse);
      }
    } else {
      reset({ ...emptyCourse, id: crypto.randomUUID(), updatedAt: new Date().toISOString() });
    }
    initializedFor.current = courseId;
  }, [courseId, reset, workspace.courses, workspace.status]);
  const missingCourse =
    Boolean(courseId) &&
    workspace.status === "ready" &&
    !workspace.courses.some((course) => course.id === courseId);

  function updateModules(next: CourseModule[]) {
    setValue("modules", next, { shouldDirty: true, shouldValidate: true });
    setSavedMessage(null);
  }

  function addModule() {
    updateModules([
      ...getValues("modules"),
      { id: crypto.randomUUID(), title: `Module ${modules.length + 1}`, lessons: [] },
    ]);
  }

  function updateModule(moduleId: string, update: (module: CourseModule) => CourseModule) {
    updateModules(getValues("modules").map((module) => module.id === moduleId ? update(module) : module));
  }

  function addLesson(module: CourseModule) {
    const newLesson: CourseLesson = {
      id: crypto.randomUUID(),
      title: `Lesson ${module.lessons.length + 1}`,
      description: "",
      contentType: "text",
      resourceUrl: "",
    };
    updateModule(module.id, (current) => ({ ...current, lessons: [...current.lessons, newLesson] }));
  }

  function saveCourse(course: TutorCourse, returnToList = false) {
    try {
      setSaveError(null);
      setSavedMessage(null);
      const savedCourse = { ...course, status: "draft" as const, updatedAt: new Date().toISOString() };
      saveTutorCourse(identity.id, savedCourse);
      reset(savedCourse);
      workspace.refresh();
      if (returnToList) {
        router.push("/tutor/courses");
      } else {
        setSavedMessage("Draft saved in this browser session.");
      }
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : "The course draft could not be saved.");
    }
  }

  if (workspace.status === "loading") {
    return <p className="py-12 text-center text-sm text-muted-foreground">Opening the course builder…</p>;
  }

  if (missingCourse) {
    return (
      <div className="rounded-2xl border border-dashed bg-background px-6 py-14 text-center">
        <h2 className="text-lg font-semibold">Course draft not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">It may have been removed from this browser session.</p>
        <Button asChild className="mt-5"><Link href="/tutor/courses">Back to my courses</Link></Button>
      </div>
    );
  }

  return (
    <>
      <TutorPageHeading
        eyebrow="Course builder"
        title={courseId ? "Edit course draft" : "Create a course"}
        description="Shape a clear learning path for students. Your work remains a draft until a publishing workflow is available."
        action={
          <Button variant="outline" asChild>
            <Link href="/tutor/courses"><ArrowLeft aria-hidden="true" />My courses</Link>
          </Button>
        }
      />
      <BrowserSessionNotice />

      <form
        onSubmit={handleSubmit((course) => saveCourse(course))}
        className="space-y-6"
        noValidate
      >
        {workspace.error ? (
          <p role="alert" className="rounded-xl border border-destructive/20 bg-destructive/5 p-3 text-sm text-destructive">{workspace.error}</p>
        ) : null}
        {saveError ? (
          <p role="alert" className="rounded-xl border border-destructive/20 bg-destructive/5 p-3 text-sm text-destructive">{saveError}</p>
        ) : null}
        {savedMessage ? (
          <p role="status" className="rounded-xl border border-primary/20 bg-primary/5 p-3 text-sm text-primary">{savedMessage}</p>
        ) : null}

        <section className="rounded-2xl border bg-background p-5 md:p-7">
          <div className="mb-5">
            <h2 className="text-lg font-semibold">Course information</h2>
            <p className="mt-1 text-sm text-muted-foreground">Start with the subject, audience, and outcome.</p>
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="course-title">Course title</Label>
              <Input id="course-title" maxLength={120} aria-invalid={Boolean(errors.title)} {...register("title")} />
              {errors.title?.message ? <p role="alert" className="text-sm text-destructive">{errors.title.message}</p> : null}
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="course-description">Description</Label>
              <textarea
                id="course-description"
                rows={4}
                maxLength={1_000}
                aria-invalid={Boolean(errors.description)}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm leading-6 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                {...register("description")}
              />
              {errors.description?.message ? <p role="alert" className="text-sm text-destructive">{errors.description.message}</p> : null}
            </div>
            <div className="space-y-2">
              <Label htmlFor="course-subject">Medical subject</Label>
              <select id="course-subject" className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm" {...register("subject")}>
                <option value="">Choose a subject</option>
                {teachingSubjects.map((subject) => <option key={subject.id} value={subject.id}>{subject.label}</option>)}
              </select>
              {errors.subject?.message ? <p role="alert" className="text-sm text-destructive">{errors.subject.message}</p> : null}
            </div>
            <div className="space-y-2">
              <Label htmlFor="course-level">Academic level</Label>
              <select id="course-level" className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm" {...register("academicLevel")}>
                <option value="">Choose a level</option>
                {academicLevels.map((level) => <option key={level.code} value={level.code}>{level.code}</option>)}
              </select>
              {errors.academicLevel?.message ? <p role="alert" className="text-sm text-destructive">{errors.academicLevel.message}</p> : null}
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="course-thumbnail">Course thumbnail link <span className="font-normal text-muted-foreground">(optional, https://)</span></Label>
              <Input id="course-thumbnail" type="url" placeholder="https://" {...register("thumbnailUrl")} />
              {errors.thumbnailUrl?.message ? <p role="alert" className="text-sm text-destructive">{errors.thumbnailUrl.message}</p> : null}
            </div>
            <div className="space-y-2">
              <Label htmlFor="course-objectives">Learning objectives</Label>
              <textarea id="course-objectives" rows={3} maxLength={1_000} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm leading-6 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50" {...register("learningObjectives")} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="course-prerequisites">Prerequisites <span className="font-normal text-muted-foreground">(optional)</span></Label>
              <textarea id="course-prerequisites" rows={3} maxLength={500} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm leading-6 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50" {...register("prerequisites")} />
            </div>
          </div>
        </section>

        <section className="rounded-2xl border bg-background p-5 md:p-7">
          <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold">Course structure</h2>
              <p className="mt-1 text-sm text-muted-foreground">Arrange modules, lessons, and learning links.</p>
            </div>
            <Button type="button" variant="outline" onClick={addModule}>
              <Plus aria-hidden="true" />Add module
            </Button>
          </div>
          {errors.modules ? (
            <p role="alert" className="mb-4 text-sm text-destructive">
              Check module and lesson titles and make sure resource links use https://.
            </p>
          ) : null}
          {modules.length ? (
            <div className="space-y-4">
              {modules.map((module, moduleIndex) => (
                <div key={module.id} className="rounded-xl border bg-muted/20 p-4">
                  <div className="flex items-start gap-2">
                    <div className="min-w-0 flex-1 space-y-2">
                      <Label htmlFor={`module-${module.id}`}>Module {moduleIndex + 1}</Label>
                      <Input
                        id={`module-${module.id}`}
                        value={module.title}
                        onChange={(event) => updateModule(module.id, (current) => ({ ...current, title: event.target.value }))}
                        maxLength={120}
                      />
                    </div>
                    <div className="flex gap-1 pt-7">
                      <Button type="button" variant="ghost" size="icon-sm" aria-label="Move module up" disabled={moduleIndex === 0} onClick={() => updateModules(moveItem(getValues("modules"), moduleIndex, -1))}><ArrowUp aria-hidden="true" /></Button>
                      <Button type="button" variant="ghost" size="icon-sm" aria-label="Move module down" disabled={moduleIndex === modules.length - 1} onClick={() => updateModules(moveItem(getValues("modules"), moduleIndex, 1))}><ArrowDown aria-hidden="true" /></Button>
                      <Button type="button" variant="ghost" size="icon-sm" aria-label="Remove module" onClick={() => updateModules(getValues("modules").filter((item) => item.id !== module.id))}><Trash2 aria-hidden="true" /></Button>
                    </div>
                  </div>
                  <div className="mt-4 space-y-3">
                    {module.lessons.map((lesson, lessonIndex) => (
                      <div key={lesson.id} className="grid gap-3 rounded-xl border bg-background p-3 md:grid-cols-2">
                        <div className="space-y-2">
                          <Label htmlFor={`lesson-title-${lesson.id}`}>Lesson {lessonIndex + 1}</Label>
                          <Input
                            id={`lesson-title-${lesson.id}`}
                            value={lesson.title}
                            onChange={(event) => updateModule(module.id, (current) => ({
                              ...current,
                              lessons: current.lessons.map((item) => item.id === lesson.id ? { ...item, title: event.target.value } : item),
                            }))}
                            maxLength={120}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor={`lesson-type-${lesson.id}`}>Content type</Label>
                          <select
                            id={`lesson-type-${lesson.id}`}
                            value={lesson.contentType}
                            onChange={(event) => updateModule(module.id, (current) => ({
                              ...current,
                              lessons: current.lessons.map((item) => item.id === lesson.id ? { ...item, contentType: event.target.value as CourseLesson["contentType"] } : item),
                            }))}
                            className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                          >
                            <option value="text">Text lesson</option>
                            <option value="video">Video link</option>
                            <option value="pdf">PDF or notes link</option>
                            <option value="slides">Slides link</option>
                            <option value="external">External learning resource</option>
                          </select>
                        </div>
                        <div className="space-y-2 md:col-span-2">
                          <Label htmlFor={`lesson-description-${lesson.id}`}>Lesson description or notes</Label>
                          <textarea
                            id={`lesson-description-${lesson.id}`}
                            rows={2}
                            maxLength={2_000}
                            value={lesson.description}
                            onChange={(event) => updateModule(module.id, (current) => ({
                              ...current,
                              lessons: current.lessons.map((item) => item.id === lesson.id ? { ...item, description: event.target.value } : item),
                            }))}
                            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm leading-6 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                          />
                        </div>
                        <div className="space-y-2 md:col-span-2">
                          <Label htmlFor={`lesson-url-${lesson.id}`}>Learning material link <span className="font-normal text-muted-foreground">(optional, https://)</span></Label>
                          <div className="flex gap-2">
                            <Input
                              id={`lesson-url-${lesson.id}`}
                              type="url"
                              placeholder="https://"
                              value={lesson.resourceUrl}
                              onChange={(event) => updateModule(module.id, (current) => ({
                                ...current,
                                lessons: current.lessons.map((item) => item.id === lesson.id ? { ...item, resourceUrl: event.target.value } : item),
                              }))}
                            />
                            <Button type="button" variant="ghost" size="icon" aria-label="Remove lesson" onClick={() => updateModule(module.id, (current) => ({ ...current, lessons: current.lessons.filter((item) => item.id !== lesson.id) }))}><Trash2 aria-hidden="true" /></Button>
                          </div>
                        </div>
                        <div className="md:col-span-2">
                          <div className="flex justify-end gap-1">
                            <Button type="button" variant="ghost" size="sm" disabled={lessonIndex === 0} onClick={() => updateModule(module.id, (current) => ({ ...current, lessons: moveItem(current.lessons, lessonIndex, -1) }))}><ArrowUp aria-hidden="true" />Move up</Button>
                            <Button type="button" variant="ghost" size="sm" disabled={lessonIndex === module.lessons.length - 1} onClick={() => updateModule(module.id, (current) => ({ ...current, lessons: moveItem(current.lessons, lessonIndex, 1) }))}><ArrowDown aria-hidden="true" />Move down</Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  <Button type="button" size="sm" variant="outline" className="mt-3" onClick={() => addLesson(module)}>
                    <Plus aria-hidden="true" />Add lesson
                  </Button>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed px-4 py-8 text-center">
              <p className="text-sm font-medium">No modules yet</p>
              <p className="mt-1 text-sm text-muted-foreground">Add a module, then organize its lessons.</p>
            </div>
          )}
        </section>

        <div className="flex flex-col-reverse justify-between gap-3 sm:flex-row">
          <Button type="button" variant="ghost" asChild><Link href="/tutor/courses">Cancel</Link></Button>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button type="submit" variant="outline" disabled={isSubmitting}>Save draft</Button>
            <Button
              type="button"
              disabled={isSubmitting}
              onClick={handleSubmit((course) => saveCourse(course, true))}
            >
              Save and return to courses
            </Button>
          </div>
        </div>
      </form>
    </>
  );
}
