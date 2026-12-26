"use client";

import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, BookOpenText, GraduationCap, UserRound } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  ProfileAvatar,
  ProfileChoices,
  ProfileField,
  ProfileNotice,
  ProfilePageFrame,
  ProfilePhotoField,
  ProfileSection,
} from "@/features/profiles/components/profile-ui";
import { academicLevels } from "@/features/community/data/academic-levels";
import { medicalSchools } from "@/features/community/data/medical-schools";
import { learningFormats } from "@/features/onboarding/data/learning-formats";
import { learningInterests } from "@/features/onboarding/data/learning-interests";
import {
  onboardingSchema,
  type OnboardingInput,
  type OnboardingProfile,
} from "@/features/onboarding/schemas/onboarding-schema";
import {
  getStudentOnboardingSnapshot,
  parseStudentOnboardingSnapshot,
  saveStudentOnboarding,
  subscribeToStudentOnboarding,
} from "@/features/onboarding/services/onboarding-service";
import { useSessionProfile } from "@/features/profiles/hooks/use-session-profile";

const emptyProfile: OnboardingInput = {
  fullName: "",
  preferredName: "",
  email: "",
  phone: "",
  profilePhoto: "",
  schoolId: "",
  academicLevel: "",
  interests: [],
  preferredSubjects: [],
  helpSubjects: [],
  learningFormats: [],
  introduction: "",
};

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export function StudentProfilePage() {
  const profileState = useSessionProfile<OnboardingProfile>(
    subscribeToStudentOnboarding,
    getStudentOnboardingSnapshot,
    parseStudentOnboardingSnapshot,
  );
  const [editing, setEditing] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    message: string;
    tone: "error" | "success";
  } | null>(null);
  const {
    control,
    register,
    getValues,
    setValue,
    reset,
    handleSubmit,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<OnboardingInput, undefined, OnboardingProfile>({
    resolver: zodResolver(onboardingSchema),
    mode: "onTouched",
    defaultValues: emptyProfile,
  });
  const values = useWatch({ control });

  useEffect(() => {
    if (profileState.status === "ready") {
      reset(profileState.profile);
    }
  }, [profileState, reset]);

  useEffect(() => {
    if (!editing || !isDirty) {
      return;
    }

    const warnBeforeLeave = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", warnBeforeLeave);
    return () => window.removeEventListener("beforeunload", warnBeforeLeave);
  }, [editing, isDirty]);

  const selectedSchool = medicalSchools.find(
    (school) => school.id === values.schoolId,
  );
  const selectedLevel = academicLevels.find(
    (level) => level.code === values.academicLevel,
  );
  const displayName = values.preferredName?.trim() || values.fullName || "Student";
  const profileFields = [
    values.fullName,
    values.email,
    values.schoolId,
    values.academicLevel,
    values.interests?.length,
    values.preferredSubjects?.length,
    values.helpSubjects?.length,
    values.learningFormats?.length,
    values.introduction?.trim(),
  ];
  const completedFields = profileFields.filter(Boolean).length;
  const completion = Math.round((completedFields / profileFields.length) * 100);

  function toggleField(
    field:
      | "interests"
      | "preferredSubjects"
      | "helpSubjects"
      | "learningFormats",
    id: string,
  ) {
    const current = getValues(field) ?? [];
    const next = current.includes(id)
      ? current.filter((value) => value !== id)
      : [...current, id];
    setValue(field, next, { shouldDirty: true, shouldValidate: true });
  }

  function cancelEditing() {
    if (isDirty && !window.confirm("Discard your unsaved profile changes?")) {
      return;
    }

    reset(profileState.status === "ready" ? profileState.profile : emptyProfile);
    setEditing(false);
    setPhotoError(null);
    setFeedback(null);
  }

  async function saveProfile(profile: OnboardingProfile) {
    try {
      saveStudentOnboarding(profile);
      setEditing(false);
      setFeedback({
        message: "Your changes are saved for this browser session.",
        tone: "success",
      });
    } catch (error) {
      setFeedback({
        message:
          error instanceof Error
            ? error.message
            : "Your profile could not be saved in this browser session.",
        tone: "error",
      });
    }
  }

  const subjectNames = (ids: string[] | undefined) =>
    learningInterests
      .filter((interest) => ids?.includes(interest.id))
      .map((interest) => interest.label)
      .join(", ") || "Not added yet";
  const formatNames = (ids: string[] | undefined) =>
    learningFormats
      .filter((format) => ids?.includes(format.id))
      .map((format) => format.label)
      .join(", ") || "Not added yet";

  return (
    <ProfilePageFrame role="Student">
      <div className="mx-auto max-w-6xl px-5 py-9 sm:px-8 sm:py-12">
        <div className="mb-8">
          <p className="text-sm font-semibold text-primary">Student profile</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
            Your learning profile
          </h1>
          <p className="mt-2 max-w-2xl leading-7 text-muted-foreground">
            Keep your academic details and learning preferences up to date.
          </p>
        </div>

        {profileState.status === "loading" ? (
          <ProfileNotice>Loading your profile…</ProfileNotice>
        ) : profileState.status === "error" ? (
          <ProfileNotice tone="error">{profileState.message}</ProfileNotice>
        ) : null}

        {profileState.status !== "loading" &&
        profileState.status !== "error" &&
        !editing &&
        profileState.status === "empty" ? (
          <ProfileSection
            title="Start your student profile"
            description="Add your details to find learning communities and resources that fit your journey."
          >
            <Button type="button" onClick={() => setEditing(true)}>
              Create profile <ArrowRight aria-hidden="true" />
            </Button>
          </ProfileSection>
        ) : null}

        {profileState.status === "ready" && !editing ? (
          <div className="space-y-5">
            <section className="rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8">
              <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
                <ProfileAvatar
                  src={profileState.profile.profilePhoto}
                  initials={getInitials(displayName)}
                  size="size-24"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-primary">
                    Student · {completion}% profile complete
                  </p>
                  <h2 className="mt-1 text-2xl font-semibold tracking-tight">
                    {profileState.profile.fullName}
                  </h2>
                  <p className="mt-1 text-muted-foreground">
                    {profileState.profile.preferredName
                      ? `Goes by ${profileState.profile.preferredName}`
                      : "Preferred name not added"}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2 text-sm">
                    {selectedSchool ? (
                      <span className="rounded-full bg-secondary px-3 py-1.5 text-secondary-foreground">
                        {selectedSchool.abbreviation}
                      </span>
                    ) : null}
                    {selectedLevel ? (
                      <span className="rounded-full bg-secondary px-3 py-1.5 text-secondary-foreground">
                        {selectedLevel.code}
                      </span>
                    ) : null}
                  </div>
                </div>
                <Button type="button" onClick={() => setEditing(true)}>
                  Edit profile
                </Button>
              </div>
              {feedback ? (
                <div className="mt-6">
                  <ProfileNotice tone={feedback.tone}>
                    {feedback.message}
                  </ProfileNotice>
                </div>
              ) : null}
            </section>

            <nav
              aria-label="Profile sections"
              className="flex flex-wrap gap-2 rounded-2xl border border-border bg-card p-3"
            >
              <a className="rounded-lg px-3 py-2 text-sm hover:bg-muted" href="#personal">
                Personal
              </a>
              <a className="rounded-lg px-3 py-2 text-sm hover:bg-muted" href="#academic">
                Academic
              </a>
              <a className="rounded-lg px-3 py-2 text-sm hover:bg-muted" href="#learning">
                Learning preferences
              </a>
            </nav>

            <ProfileSection id="personal" title="Personal information">
              <div className="grid gap-5 sm:grid-cols-2">
                <ReadOnlyDetail label="Full name" value={profileState.profile.fullName} />
                <ReadOnlyDetail
                  label="Preferred name"
                  value={profileState.profile.preferredName || "Not added"}
                />
                <ReadOnlyDetail
                  label="Contact email"
                  value={profileState.profile.email || "Not added"}
                />
                <ReadOnlyDetail
                  label="Phone number"
                  value={profileState.profile.phone || "Not added"}
                />
              </div>
            </ProfileSection>

            <ProfileSection id="academic" title="Academic information">
              <div className="grid gap-5 sm:grid-cols-2">
                <ReadOnlyDetail
                  label="Medical school"
                  value={selectedSchool?.name ?? "Not selected"}
                />
                <ReadOnlyDetail
                  label="Current level"
                  value={selectedLevel ? `${selectedLevel.code} · ${selectedLevel.year}` : "Not selected"}
                />
                <ReadOnlyDetail
                  label="Academic interests"
                  value={subjectNames(profileState.profile.interests)}
                />
                <ReadOnlyDetail
                  label="Introduction"
                  value={profileState.profile.introduction || "Not added"}
                />
              </div>
            </ProfileSection>

            <ProfileSection id="learning" title="Learning preferences">
              <div className="grid gap-5 sm:grid-cols-2">
                <ReadOnlyDetail
                  label="Subjects to explore"
                  value={subjectNames(profileState.profile.preferredSubjects)}
                />
                <ReadOnlyDetail
                  label="Areas where you want support"
                  value={subjectNames(profileState.profile.helpSubjects)}
                />
                <ReadOnlyDetail
                  label="Preferred learning formats"
                  value={formatNames(profileState.profile.learningFormats)}
                />
              </div>
            </ProfileSection>
          </div>
        ) : null}

        {editing ? (
          <form
            className="space-y-5"
            onSubmit={handleSubmit(saveProfile)}
            noValidate
          >
            <section className="rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8">
              <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
                <ProfileAvatar
                  src={values.profilePhoto}
                  initials={getInitials(displayName)}
                />
                <div>
                  <h2 className="font-semibold">Profile photo</h2>
                  <p className="my-2 text-sm text-muted-foreground">
                    Choose an image up to 1 MB.
                  </p>
                  <ProfilePhotoField
                    value={values.profilePhoto ?? ""}
                    onChange={(photo) =>
                      setValue("profilePhoto", photo, {
                        shouldDirty: true,
                        shouldValidate: true,
                      })
                    }
                    onError={setPhotoError}
                  />
                  {photoError ? (
                    <p role="alert" className="mt-2 text-sm text-destructive">
                      {photoError}
                    </p>
                  ) : null}
                </div>
              </div>
            </section>

            <ProfileSection id="personal-edit" title="Personal information">
              <div className="grid gap-5 sm:grid-cols-2">
                <ProfileField id="student-full-name" label="Full name" error={errors.fullName?.message}>
                  <Input id="student-full-name" autoComplete="name" aria-invalid={Boolean(errors.fullName)} {...register("fullName")} />
                </ProfileField>
                <ProfileField id="student-preferred-name" label="Preferred display name">
                  <Input id="student-preferred-name" autoComplete="nickname" {...register("preferredName")} />
                </ProfileField>
                <ProfileField id="student-email" label="Contact email" error={errors.email?.message}>
                  <Input id="student-email" type="email" autoComplete="email" aria-invalid={Boolean(errors.email)} {...register("email")} />
                </ProfileField>
                <ProfileField id="student-phone" label="Phone number" error={errors.phone?.message}>
                  <Input id="student-phone" type="tel" autoComplete="tel" aria-invalid={Boolean(errors.phone)} {...register("phone")} />
                </ProfileField>
              </div>
              <p className="mt-4 text-xs leading-5 text-muted-foreground">
                Contact details are profile information; changing them here does not change an account sign-in address.
              </p>
            </ProfileSection>

            <ProfileSection id="academic-edit" title="Academic information">
              <div className="grid gap-5 sm:grid-cols-2">
                <ProfileField id="student-school" label="Medical school" error={errors.schoolId?.message}>
                  <select
                    id="student-school"
                    className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                    aria-invalid={Boolean(errors.schoolId)}
                    {...register("schoolId")}
                  >
                    <option value="">Select your school</option>
                    {medicalSchools.map((school) => (
                      <option key={school.id} value={school.id}>
                        {school.name}
                      </option>
                    ))}
                  </select>
                </ProfileField>
                <ProfileField id="student-level" label="Current academic level" error={errors.academicLevel?.message}>
                  <select
                    id="student-level"
                    className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                    aria-invalid={Boolean(errors.academicLevel)}
                    {...register("academicLevel")}
                  >
                    <option value="">Select your level</option>
                    {academicLevels.map((level) => (
                      <option key={level.id} value={level.code}>
                        {level.code} · {level.year}
                      </option>
                    ))}
                  </select>
                </ProfileField>
                <div className="sm:col-span-2">
                  <ProfileChoices
                    label="Academic interests"
                    options={learningInterests}
                    selected={values.interests ?? []}
                    onToggle={(id) => toggleField("interests", id)}
                    error={errors.interests?.message}
                  />
                </div>
                <ProfileField id="student-introduction" label="Short introduction (optional)" error={errors.introduction?.message}>
                  <textarea
                    id="student-introduction"
                    rows={3}
                    maxLength={280}
                    placeholder="Share a little about your learning journey."
                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm leading-6 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                    aria-invalid={Boolean(errors.introduction)}
                    {...register("introduction")}
                  />
                  <p className="text-xs text-muted-foreground">
                    {(values.introduction?.length ?? 0)}/280 characters
                  </p>
                </ProfileField>
              </div>
            </ProfileSection>

            <ProfileSection id="learning-edit" title="Learning preferences">
              <div className="space-y-6">
                <ProfileChoices
                  label="Subjects you want to explore"
                  options={learningInterests}
                  selected={values.preferredSubjects ?? []}
                  onToggle={(id) => toggleField("preferredSubjects", id)}
                  error={errors.preferredSubjects?.message}
                />
                <ProfileChoices
                  label="Areas where you would like support"
                  options={learningInterests}
                  selected={values.helpSubjects ?? []}
                  onToggle={(id) => toggleField("helpSubjects", id)}
                  error={errors.helpSubjects?.message}
                />
                <ProfileChoices
                  label="Preferred learning formats"
                  options={learningFormats}
                  selected={values.learningFormats ?? []}
                  onToggle={(id) => toggleField("learningFormats", id)}
                  error={errors.learningFormats?.message}
                />
              </div>
            </ProfileSection>

            {feedback?.tone === "error" ? (
              <ProfileNotice tone="error">{feedback.message}</ProfileNotice>
            ) : null}

            <div className="sticky bottom-3 flex flex-col-reverse gap-3 rounded-2xl border border-border bg-card/95 p-3 shadow-lg backdrop-blur sm:flex-row sm:justify-end">
              <Button type="button" variant="outline" onClick={cancelEditing}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Saving…" : "Save changes"}
              </Button>
            </div>
          </form>
        ) : null}
      </div>
    </ProfilePageFrame>
  );
}

function ReadOnlyDetail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <p className="mt-1 flex items-start gap-2 text-sm leading-6">
        {label === "Medical school" ? (
          <GraduationCap aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
        ) : label === "Subjects to explore" ? (
          <BookOpenText aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
        ) : label === "Full name" ? (
          <UserRound aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
        ) : null}
        <span className="break-words">{value}</span>
      </p>
    </div>
  );
}
