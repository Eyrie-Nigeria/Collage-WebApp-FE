import Link from "next/link";
import { ArrowLeft, GraduationCap, Stethoscope } from "lucide-react";
import type {
  PublicStudentProfile,
  PublicTutorialMasterProfile,
} from "@/features/profiles/schemas/public-profile-schema";
import {
  studentPublicProfilePath,
  tutorialMasterPublicProfilePath,
} from "@/features/profiles/services/public-profile-service";

export function PublicProfileAvatar({
  photoUrl,
  displayName,
  size = "size-24",
}: {
  photoUrl?: string;
  displayName: string;
  size?: string;
}) {
  const initials = displayName
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  return (
    <div
      role="img"
      aria-label={`${displayName} profile photo`}
      className={`grid ${size} shrink-0 place-items-center overflow-hidden rounded-full bg-accent text-2xl font-semibold text-primary`}
    >
      {photoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={photoUrl} alt="" className="size-full object-cover" />
      ) : (
        initials || "?"
      )}
    </div>
  );
}

export function PublicProfileBrand() {
  return (
    <Link href="/" className="inline-flex items-center gap-2.5">
      <span className="grid size-9 place-items-center rounded-xl bg-primary text-primary-foreground">
        <Stethoscope aria-hidden="true" className="size-5" />
      </span>
      <span className="text-lg font-semibold tracking-tight">College</span>
    </Link>
  );
}

export function PublicProfileBackLink() {
  return (
    <Link
      href="/community"
      className="inline-flex items-center gap-2 text-sm font-medium text-secondary-foreground hover:text-primary"
    >
      <ArrowLeft aria-hidden="true" className="size-4" />
      Community
    </Link>
  );
}

export function PublicProfileSection({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-7"
    >
      <h2 id={`${id}-title`} className="text-lg font-semibold tracking-tight">
        {title}
      </h2>
      <div className="mt-5">{children}</div>
    </section>
  );
}

export function PublicProfileTags({
  values,
  emptyLabel = "No information shared yet.",
}: {
  values?: string[];
  emptyLabel?: string;
}) {
  if (!values?.length) {
    return <p className="text-sm text-muted-foreground">{emptyLabel}</p>;
  }

  return (
    <ul className="flex flex-wrap gap-2">
      {values.map((value) => (
        <li
          key={value}
          className="rounded-full bg-secondary px-3 py-1.5 text-sm text-secondary-foreground"
        >
          {value}
        </li>
      ))}
    </ul>
  );
}

export function PublicProfileCard({
  role,
  username,
  displayName,
  photoUrl,
  summary,
  detail,
}: {
  role: "student" | "tutorial-master";
  username: string;
  displayName: string;
  photoUrl?: string;
  summary: string;
  detail: string;
}) {
  const href =
    role === "student"
      ? studentPublicProfilePath(username)
      : tutorialMasterPublicProfilePath(username);

  return (
    <Link
      href={href}
      className="flex items-start gap-4 rounded-2xl border border-border bg-card p-5 transition-colors hover:border-primary/40 hover:bg-accent/30"
    >
      <PublicProfileAvatar
        photoUrl={photoUrl}
        displayName={displayName}
        size="size-14"
      />
      <span className="min-w-0">
        <span className="block text-xs font-semibold uppercase tracking-wide text-primary">
          {role === "student" ? "Student" : "Tutorial master"}
        </span>
        <span className="mt-1 block truncate font-semibold">{displayName}</span>
        <span className="mt-1 block text-sm text-muted-foreground">{detail}</span>
        <span className="mt-2 block text-sm leading-5 text-muted-foreground">
          {summary}
        </span>
      </span>
    </Link>
  );
}

export function PublicStudentProfileView({
  profile,
}: {
  profile: PublicStudentProfile;
}) {
  return (
    <main className="mx-auto max-w-5xl px-5 py-8 sm:px-8 sm:py-12">
      <div className="mb-6">
        <PublicProfileBackLink />
      </div>
      <section className="rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-9">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <PublicProfileAvatar
            photoUrl={profile.photoUrl}
            displayName={profile.displayName}
          />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-primary">College student</p>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight">
              {profile.displayName}
            </h1>
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-2">
                <GraduationCap aria-hidden="true" className="size-4 text-primary" />
                {profile.schoolName}
              </span>
              <span>{profile.academicLevel}</span>
            </div>
          </div>
        </div>
        {profile.introduction ? (
          <p className="mt-7 max-w-3xl leading-7 text-muted-foreground">
            {profile.introduction}
          </p>
        ) : null}
      </section>

      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <PublicProfileSection id="academic-interests" title="Academic interests">
          <PublicProfileTags values={profile.academicInterests} />
        </PublicProfileSection>
        <PublicProfileSection id="learning-interests" title="Learning interests">
          <PublicProfileTags values={profile.preferredSubjects} />
        </PublicProfileSection>
        {profile.learningFormats?.length ? (
          <PublicProfileSection id="learning-formats" title="Preferred learning formats">
            <PublicProfileTags values={profile.learningFormats} />
          </PublicProfileSection>
        ) : null}
        {profile.joinedAt ? (
          <p className="self-center text-sm text-muted-foreground">
            Joined{" "}
            {new Intl.DateTimeFormat("en-NG", {
              month: "long",
              year: "numeric",
              timeZone: "UTC",
            }).format(new Date(profile.joinedAt))}
          </p>
        ) : null}
      </div>
    </main>
  );
}

export function PublicTutorialMasterProfileView({
  profile,
}: {
  profile: PublicTutorialMasterProfile;
}) {
  return (
    <main className="mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-12">
      <div className="mb-6">
        <PublicProfileBackLink />
      </div>
      <section className="overflow-hidden rounded-3xl border border-border bg-card shadow-sm">
        <div className="h-28 bg-gradient-to-r from-secondary via-accent to-background sm:h-36" />
        <div className="flex flex-col gap-5 px-6 pb-7 sm:flex-row sm:items-end sm:px-9">
          <div className="-mt-12 rounded-full border-4 border-card bg-card">
            <PublicProfileAvatar
              photoUrl={profile.photoUrl}
              displayName={profile.displayName}
            />
          </div>
          <div className="min-w-0 flex-1 sm:pb-1">
            <p className="text-sm font-semibold text-primary">Tutorial master</p>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight">
              {profile.displayName}
            </h1>
            {profile.professionalTitle || profile.occupation ? (
              <p className="mt-1 text-sm text-muted-foreground">
                {[profile.professionalTitle, profile.occupation]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            ) : null}
            {profile.affiliation || profile.institution ? (
              <p className="mt-2 text-sm text-muted-foreground">
                {[profile.affiliation, profile.institution]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            ) : null}
          </div>
        </div>
        <div className="border-t border-border px-6 py-6 sm:px-9">
          <p className="text-xl font-semibold tracking-tight">
            {profile.headline}
          </p>
          <p className="mt-3 max-w-4xl whitespace-pre-line leading-7 text-muted-foreground">
            {profile.biography}
          </p>
        </div>
      </section>

      <div className="mt-6 grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-5">
          <PublicProfileSection id="teaching-expertise" title="Teaching expertise">
            <div className="space-y-5">
              <div>
                <p className="mb-2 text-sm font-medium">Subjects</p>
                <PublicProfileTags values={profile.subjects} />
              </div>
              <div>
                <p className="mb-2 text-sm font-medium">Academic levels</p>
                <PublicProfileTags values={profile.academicLevels} />
              </div>
              <div>
                <p className="mb-2 text-sm font-medium">Teaching formats</p>
                <PublicProfileTags values={profile.teachingFormats} />
              </div>
              {profile.teachingExperience ? (
                <p className="text-sm text-muted-foreground">
                  Teaching experience: {profile.teachingExperience}
                </p>
              ) : null}
              <div>
                <p className="mb-2 text-sm font-medium">Languages</p>
                <PublicProfileTags values={profile.languages} />
              </div>
              <div>
                <p className="mb-2 text-sm font-medium">Teaching for</p>
                <PublicProfileTags values={profile.targetAudiences} />
              </div>
            </div>
          </PublicProfileSection>

          <PublicProfileSection id="teaching-approach" title="Teaching approach">
            <p className="whitespace-pre-line text-sm leading-7 text-muted-foreground">
              {profile.teachingApproach || "No teaching approach shared yet."}
            </p>
          </PublicProfileSection>

          {profile.publishedContent ? (
            <PublicProfileSection id="published-content" title="Learning content">
              {profile.publishedContent.length ? (
                <ul className="grid gap-3 sm:grid-cols-2">
                  {profile.publishedContent.map((item) => (
                    <li key={`${item.href}-${item.title}`}>
                      <Link
                        href={item.href}
                        className="block rounded-xl border border-border bg-background p-4 transition-colors hover:border-primary/40 hover:bg-accent/40"
                      >
                        <span className="text-xs font-semibold uppercase tracking-wide text-primary">
                          {item.kind.replace("-", " ")}
                        </span>
                        <span className="mt-2 block font-semibold">
                          {item.title}
                        </span>
                        {item.summary ? (
                          <span className="mt-1 block text-sm leading-6 text-muted-foreground">
                            {item.summary}
                          </span>
                        ) : null}
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="rounded-xl bg-muted/70 p-4 text-sm leading-6 text-muted-foreground">
                  No public learning content has been shared here yet.
                </p>
              )}
            </PublicProfileSection>
          ) : null}
        </div>

        <aside className="space-y-5">
          {profile.qualifications?.length ? (
            <PublicProfileSection id="qualifications" title="Qualifications">
              <ul className="space-y-4">
                {profile.qualifications.map((qualification) => (
                  <li
                    key={`${qualification.name}-${qualification.institution ?? ""}-${qualification.year ?? ""}`}
                    className="border-l-2 border-primary/30 pl-4"
                  >
                    <p className="font-medium">{qualification.name}</p>
                    {qualification.institution ? (
                      <p className="mt-1 text-sm text-muted-foreground">
                        {qualification.institution}
                      </p>
                    ) : null}
                    {qualification.year ? (
                      <p className="mt-1 text-xs text-muted-foreground">
                        {qualification.year}
                      </p>
                    ) : null}
                  </li>
                ))}
              </ul>
            </PublicProfileSection>
          ) : null}

          {profile.professionalInterests?.length ? (
            <PublicProfileSection id="professional-interests" title="Professional interests">
              <PublicProfileTags values={profile.professionalInterests} />
            </PublicProfileSection>
          ) : null}

          {profile.teachingLinks?.length ? (
            <PublicProfileSection id="external-teaching" title="Teaching online">
              <ul className="space-y-2">
                {profile.teachingLinks.map((link) => (
                  <li key={`${link.label}-${link.href}`}>
                    <a
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background px-4 py-3 text-sm font-medium transition-colors hover:bg-accent/50"
                    >
                      {link.label}
                      <span aria-hidden="true" className="text-primary">↗</span>
                    </a>
                  </li>
                ))}
              </ul>
            </PublicProfileSection>
          ) : null}
        </aside>
      </div>
    </main>
  );
}
