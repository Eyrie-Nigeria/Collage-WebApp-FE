"use client";

import {
  ArrowRight,
  BookOpen,
  CircleHelp,
  FilePlus2,
  LibraryBig,
  UserRound,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  BrowserSessionNotice,
  formatWorkspaceDate,
  TutorPageHeading,
} from "@/features/tutor-dashboard/components/tutor-dashboard-ui";
import { useTutorIdentity } from "@/features/tutor-dashboard/components/tutor-dashboard-shell";
import { useTutorWorkspace } from "@/features/tutor-dashboard/hooks/use-tutor-workspace";
import {
  parseTutorialMasterProfileSnapshot,
  getTutorialMasterProfileSnapshot,
  subscribeToTutorialMasterProfile,
} from "@/features/profiles/services/tutorial-master-profile-service";
import { useSessionProfile } from "@/features/profiles/hooks/use-session-profile";
import type { TutorialMasterProfile } from "@/features/profiles/schemas/tutorial-master-profile-schema";

function QuickAction({
  href,
  icon: Icon,
  label,
}: {
  href: string;
  icon: LucideIcon;
  label: string;
}) {
  return (
    <Link
      href={href}
      className="group flex items-center justify-between gap-4 rounded-2xl border bg-background p-4 transition-colors hover:border-primary/40 hover:bg-primary/[0.03]"
    >
      <span className="flex items-center gap-3">
        <span className="grid size-10 place-items-center rounded-xl bg-primary/10 text-primary">
          <Icon aria-hidden="true" className="size-5" />
        </span>
        <span className="text-sm font-semibold">{label}</span>
      </span>
      <ArrowRight
        aria-hidden="true"
        className="size-4 text-muted-foreground transition-transform group-hover:translate-x-1"
      />
    </Link>
  );
}

export function TutorDashboardOverview() {
  const identity = useTutorIdentity();
  const workspace = useTutorWorkspace(identity.id);
  const profileState = useSessionProfile<TutorialMasterProfile>(
    subscribeToTutorialMasterProfile,
    getTutorialMasterProfileSnapshot,
    parseTutorialMasterProfileSnapshot,
  );
  const firstName = identity.displayName.trim().split(/\s+/)[0];
  const hasProfile = profileState.status === "ready";
  const hasSubjects = hasProfile && profileState.profile.subjects.length > 0;
  const hasCourseContent = workspace.courses.some((course) =>
    course.modules.some((module) => module.lessons.length > 0),
  ) || workspace.resources.length > 0;
  const activities = [
    ...workspace.courses.map((course) => ({
      id: course.id,
      title: course.title,
      kind: "Course draft updated",
      updatedAt: course.updatedAt,
      href: `/tutor/course-builder?id=${encodeURIComponent(course.id)}`,
    })),
    ...workspace.resources.map((resource) => ({
      id: resource.id,
      title: resource.title,
      kind: "Learning resource saved",
      updatedAt: resource.updatedAt,
      href: "/tutor/content",
    })),
  ]
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, 5);

  return (
    <>
      <TutorPageHeading
        eyebrow="Your teaching workspace"
        title={firstName ? `Welcome back, ${firstName}` : "Welcome back"}
        description="Manage your courses, share your knowledge, and help medical students learn across College."
      />
      <BrowserSessionNotice />

      <section
        aria-label="Workspace summary"
        className="mb-7 grid gap-4 sm:grid-cols-2"
      >
        <div className="rounded-2xl border bg-background p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-muted-foreground">Course drafts</p>
            <BookOpen aria-hidden="true" className="size-5 text-primary" />
          </div>
          <p className="mt-3 text-3xl font-semibold">
            {workspace.status === "ready" ? workspace.courses.length : "—"}
          </p>
          <Link href="/tutor/courses" className="mt-2 inline-flex text-sm font-medium text-primary hover:underline">
            View your courses
          </Link>
        </div>
        <div className="rounded-2xl border bg-background p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-muted-foreground">Learning resources</p>
            <LibraryBig aria-hidden="true" className="size-5 text-primary" />
          </div>
          <p className="mt-3 text-3xl font-semibold">
            {workspace.status === "ready" ? workspace.resources.length : "—"}
          </p>
          <Link href="/tutor/content" className="mt-2 inline-flex text-sm font-medium text-primary hover:underline">
            Open content library
          </Link>
        </div>
      </section>

      {workspace.error ? (
        <p role="alert" className="mb-6 rounded-xl border border-destructive/20 bg-destructive/5 p-4 text-sm text-destructive">
          {workspace.error}
        </p>
      ) : null}
      {profileState.status === "error" ? (
        <p role="alert" className="mb-6 rounded-xl border border-destructive/20 bg-destructive/5 p-4 text-sm text-destructive">
          {profileState.message}
        </p>
      ) : null}

      <section className="mb-8 grid gap-7 lg:grid-cols-[1.15fr_0.85fr]">
        <div>
          <div className="mb-4 flex items-end justify-between gap-4">
            <div>
              <h3 className="text-lg font-semibold">Start with a next step</h3>
              <p className="mt-1 text-sm text-muted-foreground">Keep your teaching workspace moving.</p>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <QuickAction href="/tutor/course-builder" icon={BookOpen} label="Create a course" />
            <QuickAction href="/tutor/content" icon={FilePlus2} label="Add learning material" />
            <QuickAction href="/tutor/profile" icon={UserRound} label="Manage tutor profile" />
            <QuickAction href="/community" icon={CircleHelp} label="Explore community questions" />
          </div>
        </div>

        <div className="rounded-2xl border bg-background p-5">
          <div className="mb-4 flex items-start justify-between gap-3">
            <div>
              <h3 className="text-lg font-semibold">Recent activity</h3>
              <p className="mt-1 text-sm text-muted-foreground">Your latest workspace updates.</p>
            </div>
            <span className="grid size-9 place-items-center rounded-xl bg-muted">
              <LibraryBig aria-hidden="true" className="size-4 text-muted-foreground" />
            </span>
          </div>
          {workspace.status === "loading" ? (
            <p className="py-5 text-sm text-muted-foreground">Loading your workspace…</p>
          ) : activities.length ? (
            <ul className="divide-y">
              {activities.map((activity) => (
                <li key={`${activity.kind}-${activity.id}`} className="py-3 first:pt-0 last:pb-0">
                  <Link href={activity.href} className="block rounded-md hover:text-primary">
                    <span className="block truncate text-sm font-medium">{activity.title}</span>
                    <span className="mt-1 block text-xs text-muted-foreground">
                      {activity.kind} · {formatWorkspaceDate(activity.updatedAt)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="rounded-xl bg-muted/40 px-4 py-5">
              <p className="text-sm font-medium">Your workspace is ready for its first update.</p>
              <p className="mt-1 text-sm leading-5 text-muted-foreground">
                Create a course draft or save a learning resource to see it here.
              </p>
              <Button asChild size="sm" className="mt-4">
                <Link href="/tutor/course-builder">Create a course</Link>
              </Button>
            </div>
          )}
        </div>
      </section>

      {workspace.status === "ready" && (!hasProfile || !hasSubjects || !workspace.courses.length || !hasCourseContent) ? (
        <section className="rounded-2xl border bg-background p-5 md:p-6">
          <div className="mb-4">
            <h3 className="text-lg font-semibold">Getting started</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              A few steps will help students understand what you teach.
            </p>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2">
            {[
              { done: hasProfile, label: "Complete your educator profile", href: "/tutor/profile" },
              { done: hasSubjects, label: "Add your teaching subjects", href: "/tutor/profile" },
              { done: workspace.courses.length > 0, label: "Create your first course", href: "/tutor/course-builder" },
              { done: hasCourseContent, label: "Add your first lesson or resource", href: "/tutor/content" },
            ].map((item) => (
              <li key={item.label}>
                <Link
                  href={item.href}
                  className="flex items-center gap-3 rounded-xl border p-3 transition-colors hover:bg-muted/40"
                >
                  <span
                    className={`grid size-6 shrink-0 place-items-center rounded-full border text-xs ${
                      item.done
                        ? "border-primary bg-primary text-primary-foreground"
                        : "text-muted-foreground"
                    }`}
                    aria-label={item.done ? "Complete" : "Not complete"}
                  >
                    {item.done ? "✓" : " "}
                  </span>
                  <span className={`text-sm ${item.done ? "text-muted-foreground line-through" : "font-medium"}`}>
                    {item.label}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-xs leading-5 text-muted-foreground">
            Course publishing, student enrollment, and engagement reporting are not connected yet.
          </p>
        </section>
      ) : null}
    </>
  );
}
