"use client";

import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { BookOpenText, GraduationCap, Link as LinkIcon } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { academicLevels } from "@/features/community/data/academic-levels";
import { learningFormats } from "@/features/onboarding/data/learning-formats";
import {
  ProfileAvatar,
  ProfileChoices,
  ProfileField,
  ProfileNotice,
  ProfilePageFrame,
  ProfilePhotoField,
  ProfileSection,
} from "@/features/profiles/components/profile-ui";
import {
  educatorRoles,
  professionalInterests,
  targetAudiences,
  teachingSubjects,
} from "@/features/profiles/data/tutorial-master-options";
import { emptyTutorialMasterProfile } from "@/features/profiles/data/tutorial-master-profile-defaults";
import {
  tutorialMasterProfileSchema,
  type TutorialMasterProfile,
  type TutorialMasterProfileInput,
} from "@/features/profiles/schemas/tutorial-master-profile-schema";
import {
  getTutorialMasterProfileSnapshot,
  parseTutorialMasterProfileSnapshot,
  saveTutorialMasterProfile,
  subscribeToTutorialMasterProfile,
} from "@/features/profiles/services/tutorial-master-profile-service";
import { useSessionProfile } from "@/features/profiles/hooks/use-session-profile";

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

function selectedLabels(
  options: readonly { id: string; label: string }[],
  ids: string[],
) {
  return options
    .filter((option) => ids.includes(option.id))
    .map((option) => option.label)
    .join(", ") || "Not added yet";
}

export function TutorialMasterProfilePage() {
  const profileState = useSessionProfile<TutorialMasterProfile>(
    subscribeToTutorialMasterProfile,
    getTutorialMasterProfileSnapshot,
    parseTutorialMasterProfileSnapshot,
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
  } = useForm<TutorialMasterProfileInput, undefined, TutorialMasterProfile>({
    resolver: zodResolver(tutorialMasterProfileSchema),
    mode: "onTouched",
    defaultValues: emptyTutorialMasterProfile,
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

  const displayName = values.displayName?.trim() || values.fullName || "Educator";
  const roleLabel =
    educatorRoles.find((role) => role.id === values.occupation)?.label ??
    values.occupation ??
    "";
  const displayRole =
    values.occupation === "other"
      ? values.otherOccupation || roleLabel
      : roleLabel;
  const subjectLabels = selectedLabels(
    teachingSubjects.filter((subject) => subject.id !== "other"),
    values.subjects?.filter((subject) => subject !== "other") ?? [],
  );
  const subjectsShown = [
    subjectLabels === "Not added yet" ? "" : subjectLabels,
    values.otherSubjects,
  ]
    .filter(Boolean)
    .join(", ") || "Not added yet";

  function toggleField(
    field:
      | "professionalInterests"
      | "subjects"
      | "academicLevels"
      | "teachingFormats"
      | "targetAudiences",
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

    reset(
      profileState.status === "ready"
        ? profileState.profile
        : emptyTutorialMasterProfile,
    );
    setEditing(false);
    setPhotoError(null);
    setFeedback(null);
  }

  async function saveProfile(profile: TutorialMasterProfile) {
    try {
      saveTutorialMasterProfile(profile);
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

  return (
    <ProfilePageFrame role="Tutorial master">
      <div className="mx-auto max-w-6xl px-5 py-9 sm:px-8 sm:py-12">
        <div className="mb-8">
          <p className="text-sm font-semibold text-primary">
            Educator profile
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
            Your teaching profile
          </h1>
          <p className="mt-2 max-w-2xl leading-7 text-muted-foreground">
            Share your experience, expertise, and teaching approach with
            medical learners.
          </p>
        </div>

        {profileState.status === "loading" ? (
          <ProfileNotice>Loading your profile…</ProfileNotice>
        ) : profileState.status === "error" ? (
          <ProfileNotice tone="error">{profileState.message}</ProfileNotice>
        ) : null}

        {profileState.status === "empty" && !editing ? (
          <ProfileSection
            title="Create your educator profile"
            description="Add your teaching details to prepare your profile for future students and learning resources."
          >
            <Button type="button" onClick={() => setEditing(true)}>
              Create profile
            </Button>
          </ProfileSection>
        ) : null}

        {profileState.status === "ready" && !editing ? (
          <div className="space-y-5">
            <section className="overflow-hidden rounded-3xl border border-border bg-card shadow-sm">
              <div className="h-28 bg-gradient-to-r from-secondary via-accent to-background" />
              <div className="flex flex-col gap-5 px-6 pb-7 sm:flex-row sm:items-end sm:px-8">
                <div className="-mt-12 rounded-full border-4 border-card bg-card">
                  <ProfileAvatar
                    src={profileState.profile.profilePhoto}
                    initials={getInitials(displayName)}
                    size="size-24"
                  />
                </div>
                <div className="min-w-0 flex-1 sm:pb-1">
                  <p className="text-sm font-medium text-primary">
                    Tutorial master
                    {displayRole ? ` · ${displayRole}` : ""}
                  </p>
                  <h2 className="mt-1 text-2xl font-semibold tracking-tight">
                    {profileState.profile.fullName}
                  </h2>
                  {profileState.profile.displayName ? (
                    <p className="mt-1 text-sm text-muted-foreground">
                      Display name: {profileState.profile.displayName}
                    </p>
                  ) : null}
                </div>
                <Button
                  type="button"
                  onClick={() => setEditing(true)}
                  className="sm:mb-1"
                >
                  Edit profile
                </Button>
              </div>
              <div className="border-t border-border px-6 py-5 sm:px-8">
                <p className="text-lg font-semibold">
                  {profileState.profile.headline}
                </p>
                <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
                  {profileState.profile.biography}
                </p>
                {feedback ? (
                  <div className="mt-5">
                    <ProfileNotice tone={feedback.tone}>
                      {feedback.message}
                    </ProfileNotice>
                  </div>
                ) : null}
              </div>
            </section>

            <nav
              aria-label="Educator profile sections"
              className="flex flex-wrap gap-2 rounded-2xl border border-border bg-card p-3"
            >
              <a className="rounded-lg px-3 py-2 text-sm hover:bg-muted" href="#educator">
                Educator
              </a>
              <a className="rounded-lg px-3 py-2 text-sm hover:bg-muted" href="#teaching">
                Teaching
              </a>
              <a className="rounded-lg px-3 py-2 text-sm hover:bg-muted" href="#presence">
                Teaching presence
              </a>
              <a className="rounded-lg px-3 py-2 text-sm hover:bg-muted" href="#credentials">
                Credentials
              </a>
            </nav>

            <ProfileSection id="educator" title="Educator information">
              <div className="grid gap-5 sm:grid-cols-2">
                <ReadOnlyDetail label="Professional title" value={profileState.profile.professionalTitle || "Not added"} />
                <ReadOnlyDetail label="Current role" value={displayRole || "Not added"} />
                <ReadOnlyDetail label="Contact email" value={profileState.profile.email || "Not added"} />
                <ReadOnlyDetail label="Phone number" value={profileState.profile.phone || "Not added"} />
                <ReadOnlyDetail label="Institution attended" value={profileState.profile.institutionAttended || "Not added"} />
                <ReadOnlyDetail label="Current affiliation" value={profileState.profile.affiliation || "Not added"} />
                <ReadOnlyDetail label="Graduation year" value={profileState.profile.graduationYear || "Not added"} />
                <ReadOnlyDetail
                  label="Professional interests"
                  value={selectedLabels(professionalInterests, profileState.profile.professionalInterests)}
                />
              </div>
            </ProfileSection>

            <ProfileSection id="teaching" title="Teaching expertise">
              <div className="grid gap-5 sm:grid-cols-2">
                <ReadOnlyDetail label="Subjects taught" value={subjectsShown} />
                <ReadOnlyDetail label="Academic levels" value={selectedLabels(
                  academicLevels.map((level) => ({ id: level.code, label: level.code })),
                  profileState.profile.academicLevels,
                )} />
                <ReadOnlyDetail label="Teaching formats" value={selectedLabels(
                  learningFormats,
                  profileState.profile.teachingFormats,
                )} />
                <ReadOnlyDetail label="Teaching experience" value={profileState.profile.teachingExperience || "Not added"} />
                <ReadOnlyDetail label="Languages" value={profileState.profile.languages} />
                <ReadOnlyDetail label="Target audience" value={selectedLabels(
                  targetAudiences,
                  profileState.profile.targetAudiences,
                )} />
                <ReadOnlyDetail label="Teaching approach" value={profileState.profile.teachingApproach} />
              </div>
            </ProfileSection>

            <ProfileSection id="presence" title="Teaching presence">
              <div className="grid gap-4 sm:grid-cols-2">
                {(
                  [
                    ["YouTube", profileState.profile.youtube],
                    ["WhatsApp", profileState.profile.whatsapp],
                    ["Telegram", profileState.profile.telegram],
                    ["Website", profileState.profile.website],
                    ["Instagram", profileState.profile.instagram],
                    ["Other platform", profileState.profile.otherPlatform],
                  ] as const
                ).map(([label, url]) => (
                  <ReadOnlyLink key={label} label={label} url={url} />
                ))}
              </div>
            </ProfileSection>

            <ProfileSection id="credentials" title="Qualifications and credentials">
              <div className="grid gap-5 sm:grid-cols-3">
                <ReadOnlyDetail label="Qualification" value={profileState.profile.qualification || "Not added"} />
                <ReadOnlyDetail label="Institution" value={profileState.profile.qualificationInstitution || "Not added"} />
                <ReadOnlyDetail label="Qualification year" value={profileState.profile.qualificationYear || "Not added"} />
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
            <ProfileSection title="Personal information">
              <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center">
                <ProfileAvatar
                  src={values.profilePhoto}
                  initials={getInitials(displayName)}
                />
                <div>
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
              <div className="grid gap-5 sm:grid-cols-2">
                <ProfileField id="educator-full-name" label="Full name" error={errors.fullName?.message}>
                  <Input id="educator-full-name" autoComplete="name" aria-invalid={Boolean(errors.fullName)} {...register("fullName")} />
                </ProfileField>
                <ProfileField id="educator-display-name" label="Preferred display name">
                  <Input id="educator-display-name" autoComplete="nickname" {...register("displayName")} />
                </ProfileField>
                <ProfileField id="educator-email" label="Contact email" error={errors.email?.message}>
                  <Input id="educator-email" type="email" autoComplete="email" aria-invalid={Boolean(errors.email)} {...register("email")} />
                </ProfileField>
                <ProfileField id="educator-phone" label="Phone number" error={errors.phone?.message}>
                  <Input id="educator-phone" type="tel" autoComplete="tel" aria-invalid={Boolean(errors.phone)} {...register("phone")} />
                </ProfileField>
              </div>
              <p className="mt-4 text-xs leading-5 text-muted-foreground">
                Contact details are profile information; changing them here does not change an account sign-in address.
              </p>
            </ProfileSection>

            <ProfileSection id="educator-edit" title="Educator information">
              <div className="grid gap-5 sm:grid-cols-2">
                <ProfileField id="educator-title" label="Professional title or designation" error={errors.professionalTitle?.message}>
                  <Input id="educator-title" placeholder="e.g. Clinical educator" {...register("professionalTitle")} />
                </ProfileField>
                <ProfileField id="educator-role" label="Current occupation or role" error={errors.occupation?.message}>
                  <select
                    id="educator-role"
                    className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                    aria-invalid={Boolean(errors.occupation)}
                    {...register("occupation")}
                  >
                    <option value="">Choose a role</option>
                    {educatorRoles.map((role) => (
                      <option key={role.id} value={role.id}>{role.label}</option>
                    ))}
                  </select>
                </ProfileField>
                {values.occupation === "other" ? (
                  <ProfileField id="educator-other-role" label="Your role" error={errors.otherOccupation?.message}>
                    <Input id="educator-other-role" {...register("otherOccupation")} />
                  </ProfileField>
                ) : null}
                <ProfileField id="educator-institution" label="Medical school or institution attended (optional)">
                  <Input id="educator-institution" {...register("institutionAttended")} />
                </ProfileField>
                <ProfileField id="educator-affiliation" label="Current institution or affiliation (optional)">
                  <Input id="educator-affiliation" {...register("affiliation")} />
                </ProfileField>
                <ProfileField id="educator-graduation-year" label="Graduation year (optional)" error={errors.graduationYear?.message}>
                  <Input id="educator-graduation-year" inputMode="numeric" placeholder="YYYY" {...register("graduationYear")} />
                </ProfileField>
                <div className="sm:col-span-2">
                  <ProfileChoices
                    label="Professional or academic interests"
                    options={professionalInterests}
                    selected={values.professionalInterests ?? []}
                    onToggle={(id) => toggleField("professionalInterests", id)}
                    error={errors.professionalInterests?.message}
                  />
                </div>
              </div>
            </ProfileSection>

            <ProfileSection id="teaching-edit" title="Teaching expertise">
              <div className="space-y-6">
                <ProfileChoices
                  label="Subjects you teach"
                  options={teachingSubjects}
                  selected={values.subjects ?? []}
                  onToggle={(id) => toggleField("subjects", id)}
                  error={errors.subjects?.message}
                />
                {values.subjects?.includes("other") ? (
                  <ProfileField id="educator-other-subjects" label="Other subjects" error={errors.otherSubjects?.message}>
                    <Input id="educator-other-subjects" placeholder="Separate multiple subjects with commas" {...register("otherSubjects")} />
                  </ProfileField>
                ) : null}
                <ProfileChoices
                  label="Academic levels taught"
                  options={academicLevels.map((level) => ({ id: level.code, label: level.code }))}
                  selected={values.academicLevels ?? []}
                  onToggle={(id) => toggleField("academicLevels", id)}
                  error={errors.academicLevels?.message}
                />
                <ProfileChoices
                  label="Teaching formats"
                  options={learningFormats}
                  selected={values.teachingFormats ?? []}
                  onToggle={(id) => toggleField("teachingFormats", id)}
                  error={errors.teachingFormats?.message}
                />
                <ProfileField id="teaching-experience" label="Teaching experience (optional)">
                  <select
                    id="teaching-experience"
                    className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                    {...register("teachingExperience")}
                  >
                    <option value="">Prefer not to say</option>
                    <option value="Less than 1 year">Less than 1 year</option>
                    <option value="1–3 years">1–3 years</option>
                    <option value="4–6 years">4–6 years</option>
                    <option value="7+ years">7+ years</option>
                  </select>
                </ProfileField>
              </div>
            </ProfileSection>

            <ProfileSection id="public-profile-edit" title="Public teaching profile">
              <div className="grid gap-5 sm:grid-cols-2">
                <ProfileField id="educator-headline" label="Educator headline" error={errors.headline?.message}>
                  <Input id="educator-headline" maxLength={100} placeholder="A short introduction to your teaching" aria-invalid={Boolean(errors.headline)} {...register("headline")} />
                  <p className="text-xs text-muted-foreground">{values.headline?.length ?? 0}/100 characters</p>
                </ProfileField>
                <ProfileField id="educator-languages" label="Languages used for teaching" error={errors.languages?.message}>
                  <Input id="educator-languages" placeholder="e.g. English, Yoruba" {...register("languages")} />
                </ProfileField>
                <div className="sm:col-span-2">
                  <ProfileField id="educator-biography" label="Short biography" error={errors.biography?.message}>
                    <textarea
                      id="educator-biography"
                      rows={4}
                      maxLength={500}
                      placeholder="Introduce your background and what students can expect from learning with you."
                      className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm leading-6 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                      aria-invalid={Boolean(errors.biography)}
                      {...register("biography")}
                    />
                    <p className="text-xs text-muted-foreground">{values.biography?.length ?? 0}/500 characters</p>
                  </ProfileField>
                </div>
                <div className="sm:col-span-2">
                  <ProfileField id="educator-approach" label="Teaching philosophy or approach" error={errors.teachingApproach?.message}>
                    <textarea
                      id="educator-approach"
                      rows={3}
                      maxLength={400}
                      placeholder="How do you help students understand and retain challenging topics?"
                      className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm leading-6 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                      aria-invalid={Boolean(errors.teachingApproach)}
                      {...register("teachingApproach")}
                    />
                    <p className="text-xs text-muted-foreground">{values.teachingApproach?.length ?? 0}/400 characters</p>
                  </ProfileField>
                </div>
                <div className="sm:col-span-2">
                  <ProfileChoices
                    label="Who do you teach?"
                    options={targetAudiences}
                    selected={values.targetAudiences ?? []}
                    onToggle={(id) => toggleField("targetAudiences", id)}
                    error={errors.targetAudiences?.message}
                  />
                </div>
              </div>
            </ProfileSection>

            <ProfileSection id="presence-edit" title="Teaching presence">
              <p className="mb-5 text-sm text-muted-foreground">
                Add any teaching links you would like to share. All are optional.
              </p>
              <div className="grid gap-5 sm:grid-cols-2">
                {(
                  [
                    ["youtube", "YouTube channel"],
                    ["whatsapp", "WhatsApp teaching community"],
                    ["telegram", "Telegram channel"],
                    ["website", "Website"],
                    ["instagram", "Instagram"],
                    ["otherPlatform", "Other educational platform"],
                  ] as const
                ).map(([name, label]) => (
                  <ProfileField
                    key={name}
                    id={`educator-${name}`}
                    label={label}
                    error={errors[name]?.message}
                  >
                    <Input
                      id={`educator-${name}`}
                      type="url"
                      placeholder="https://"
                      aria-invalid={Boolean(errors[name])}
                      {...register(name)}
                    />
                  </ProfileField>
                ))}
              </div>
            </ProfileSection>

            <ProfileSection id="credentials-edit" title="Qualifications and credentials">
              <div className="grid gap-5 sm:grid-cols-3">
                <ProfileField id="educator-qualification" label="Qualification (optional)">
                  <Input id="educator-qualification" {...register("qualification")} />
                </ProfileField>
                <ProfileField id="educator-qualification-institution" label="Institution (optional)">
                  <Input id="educator-qualification-institution" {...register("qualificationInstitution")} />
                </ProfileField>
                <ProfileField id="educator-qualification-year" label="Qualification year (optional)" error={errors.qualificationYear?.message}>
                  <Input id="educator-qualification-year" inputMode="numeric" placeholder="YYYY" {...register("qualificationYear")} />
                </ProfileField>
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
        {label === "Subjects taught" ? (
          <BookOpenText aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
        ) : label === "Institution attended" ? (
          <GraduationCap aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
        ) : null}
        <span className="break-words">{value}</span>
      </p>
    </div>
  );
}

function ReadOnlyLink({ label, url }: { label: string; url: string }) {
  return (
    <div>
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      {url ? (
        <a
          href={url}
          target="_blank"
          rel="noreferrer"
          className="mt-1 inline-flex max-w-full items-center gap-2 break-all text-sm text-primary hover:underline"
        >
          <LinkIcon aria-hidden="true" className="size-4 shrink-0" />
          {url}
        </a>
      ) : (
        <p className="mt-1 text-sm text-muted-foreground">Not added</p>
      )}
    </div>
  );
}
