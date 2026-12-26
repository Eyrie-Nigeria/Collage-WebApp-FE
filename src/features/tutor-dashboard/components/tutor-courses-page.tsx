"use client";

import { useMemo, useState } from "react";
import { BookOpen, Eye, Pencil, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  BrowserSessionNotice,
  formatWorkspaceDate,
  TutorPageHeading,
} from "@/features/tutor-dashboard/components/tutor-dashboard-ui";
import { useTutorIdentity } from "@/features/tutor-dashboard/components/tutor-dashboard-shell";
import { useTutorWorkspace } from "@/features/tutor-dashboard/hooks/use-tutor-workspace";
import { academicLevels } from "@/features/community/data/academic-levels";
import { teachingSubjects } from "@/features/profiles/data/tutorial-master-options";
import { deleteTutorCourse } from "@/features/tutor-dashboard/services/tutor-workspace-service";

export function TutorCoursesPage() {
  const identity = useTutorIdentity();
  const workspace = useTutorWorkspace(identity.id);
  const [search, setSearch] = useState("");
  const [subjectFilter, setSubjectFilter] = useState("");
  const [levelFilter, setLevelFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [previewId, setPreviewId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const filteredCourses = useMemo(
    () =>
      workspace.courses.filter((course) => {
        const matchesSearch = `${course.title} ${course.description}`
          .toLowerCase()
          .includes(search.trim().toLowerCase());
        return (
          matchesSearch &&
          (!subjectFilter || course.subject === subjectFilter) &&
          (!levelFilter || course.academicLevel === levelFilter) &&
          (!statusFilter || course.status === statusFilter)
        );
      }),
    [levelFilter, search, statusFilter, subjectFilter, workspace.courses],
  );

  function removeCourse(courseId: string, title: string) {
    if (!window.confirm(`Delete the draft “${title}”? This cannot be undone in this browser session.`)) {
      return;
    }
    try {
      setActionError(null);
      deleteTutorCourse(identity.id, courseId);
      setPreviewId(null);
      workspace.refresh();
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "The course draft could not be deleted.");
    }
  }

  return (
    <>
      <TutorPageHeading
        eyebrow="Teaching workspace"
        title="My courses"
        description="Create and organize your course drafts. Publishing and learner enrollment are not connected yet."
        action={
          <Button asChild>
            <Link href="/tutor/course-builder">
              <Plus aria-hidden="true" />
              Create a course
            </Link>
          </Button>
        }
      />
      <BrowserSessionNotice />

      <div className="mb-5 grid gap-3 rounded-2xl border bg-background p-4 md:grid-cols-4">
        <Input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          aria-label="Search courses"
          placeholder="Search course title or description"
          className="md:col-span-1"
        />
        <select
          value={subjectFilter}
          onChange={(event) => setSubjectFilter(event.target.value)}
          aria-label="Filter by subject"
          className="h-10 rounded-md border border-input bg-background px-3 text-sm"
        >
          <option value="">All subjects</option>
          {teachingSubjects.map((subject) => (
            <option key={subject.id} value={subject.id}>{subject.label}</option>
          ))}
        </select>
        <select
          value={levelFilter}
          onChange={(event) => setLevelFilter(event.target.value)}
          aria-label="Filter by academic level"
          className="h-10 rounded-md border border-input bg-background px-3 text-sm"
        >
          <option value="">All levels</option>
          {academicLevels.map((level) => (
            <option key={level.code} value={level.code}>{level.code}</option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          aria-label="Filter by status"
          className="h-10 rounded-md border border-input bg-background px-3 text-sm"
        >
          <option value="">All statuses</option>
          <option value="draft">Draft</option>
        </select>
      </div>

      {actionError ? (
        <p role="alert" className="mb-4 rounded-xl border border-destructive/20 bg-destructive/5 p-3 text-sm text-destructive">
          {actionError}
        </p>
      ) : null}
      {workspace.error ? (
        <p role="alert" className="mb-4 rounded-xl border border-destructive/20 bg-destructive/5 p-3 text-sm text-destructive">
          {workspace.error}
        </p>
      ) : null}

      {workspace.status === "loading" ? (
        <p className="py-10 text-center text-sm text-muted-foreground">Loading your course drafts…</p>
      ) : filteredCourses.length ? (
        <div className="grid gap-4 xl:grid-cols-2">
          {filteredCourses.map((course) => {
            const subject = teachingSubjects.find((item) => item.id === course.subject)?.label ?? course.subject;
            const lessonCount = course.modules.reduce((total, module) => total + module.lessons.length, 0);
            return (
              <article key={course.id} className="overflow-hidden rounded-2xl border bg-background">
                <div className="flex items-start gap-4 p-5">
                  <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                    <BookOpen aria-hidden="true" className="size-6" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="truncate text-base font-semibold">{course.title}</h3>
                      <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-900">Draft</span>
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">{subject} · {course.academicLevel}</p>
                    <p className="mt-3 line-clamp-2 text-sm leading-5 text-muted-foreground">{course.description}</p>
                    <p className="mt-3 text-xs text-muted-foreground">
                      Updated {formatWorkspaceDate(course.updatedAt)} · {lessonCount} {lessonCount === 1 ? "lesson" : "lessons"}
                    </p>
                  </div>
                </div>
                {previewId === course.id ? (
                  <div className="border-t bg-muted/20 px-5 py-4">
                    <h4 className="text-sm font-semibold">Course outline</h4>
                    {course.modules.length ? (
                      <ol className="mt-3 space-y-3">
                        {course.modules.map((module, index) => (
                          <li key={module.id} className="text-sm">
                            <span className="font-medium">{index + 1}. {module.title}</span>
                            {module.lessons.length ? (
                              <ul className="ml-5 mt-1 list-disc space-y-1 text-muted-foreground">
                                {module.lessons.map((lesson) => <li key={lesson.id}>{lesson.title}</li>)}
                              </ul>
                            ) : <p className="ml-5 mt-1 text-xs text-muted-foreground">No lessons added.</p>}
                          </li>
                        ))}
                      </ol>
                    ) : (
                      <p className="mt-2 text-sm text-muted-foreground">No modules have been added.</p>
                    )}
                  </div>
                ) : null}
                <div className="flex flex-wrap items-center gap-2 border-t px-5 py-3">
                  <Button variant="outline" size="sm" asChild>
                    <Link href={`/tutor/course-builder?id=${encodeURIComponent(course.id)}`}>
                      <Pencil aria-hidden="true" />
                      Edit draft
                    </Link>
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => setPreviewId(previewId === course.id ? null : course.id)}>
                    <Eye aria-hidden="true" />
                    {previewId === course.id ? "Close preview" : "Preview outline"}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="ml-auto text-destructive hover:text-destructive"
                    onClick={() => removeCourse(course.id, course.title)}
                  >
                    <Trash2 aria-hidden="true" />
                    Delete draft
                  </Button>
                </div>
              </article>
            );
          })}
        </div>
      ) : workspace.courses.length ? (
        <div className="rounded-2xl border border-dashed bg-background px-6 py-14 text-center">
          <h3 className="font-semibold">No courses match those filters</h3>
          <p className="mt-2 text-sm text-muted-foreground">Try a different title, subject, level, or status.</p>
          <Button
            variant="outline"
            className="mt-4"
            onClick={() => {
              setSearch("");
              setSubjectFilter("");
              setLevelFilter("");
              setStatusFilter("");
            }}
          >
            Clear filters
          </Button>
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed bg-background px-6 py-14 text-center">
          <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-primary/10 text-primary">
            <BookOpen aria-hidden="true" className="size-6" />
          </span>
          <h3 className="mt-4 text-lg font-semibold">Your first course starts here</h3>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
            Start with a clear subject and learning goal. You can build a course outline and save it as a draft.
          </p>
          <Button asChild className="mt-5">
            <Link href="/tutor/course-builder"><Plus aria-hidden="true" />Create a course</Link>
          </Button>
        </div>
      )}
    </>
  );
}
