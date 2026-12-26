"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpenText, Compass, GraduationCap, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Container } from "@/components/layout/container";
import { useCommunityAuth } from "@/features/community/hooks/use-community-auth";
import { academicLevels } from "@/features/community/data/academic-levels";
import { medicalSchools } from "@/features/community/data/medical-schools";
import { learningInterests } from "@/features/onboarding/data/learning-interests";

type RestrictedAction = "create" | "reply";
type CommunitySection = "my" | "national" | "school" | "level" | "discover";

const guidelines = [
  "Keep academic discussion respectful and constructive.",
  "Share learning resources only when you have permission to do so.",
  "Treat medical information responsibly; learning discussion is not clinical advice.",
  "Do not harass, bully, or disclose another person’s private information.",
  "Ask questions in good faith and support a welcoming learning environment.",
];

export function CommunityExperience() {
  const authState = useCommunityAuth();
  const [restrictedAction, setRestrictedAction] =
    useState<RestrictedAction | null>(null);
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const [activeSection, setActiveSection] =
    useState<CommunitySection>("national");
  const [search, setSearch] = useState("");
  const [selectedSchoolId, setSelectedSchoolId] = useState<string | null>(null);

  const filteredSchools = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return medicalSchools.filter(
      (school) =>
        !query ||
        school.name.toLocaleLowerCase().includes(query) ||
        school.abbreviation.toLocaleLowerCase().includes(query),
    );
  }, [search]);
  const filteredSubjects = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return learningInterests.filter(
      (subject) =>
        !query || subject.label.toLocaleLowerCase().includes(query),
    );
  }, [search]);
  const selectedSchool = medicalSchools.find(
    (school) => school.id === selectedSchoolId,
  );
  const isAuthenticated = authState.status === "authenticated";
  const returnTo =
    restrictedAction === "reply"
      ? "/community?intent=reply#discussions"
      : "/community?intent=create#discussions";
  const signInHref = `/sign-in?next=${encodeURIComponent(returnTo)}`;
  const createAccountHref = `/sign-up?next=${encodeURIComponent(returnTo)}`;

  function requestParticipation(action: RestrictedAction) {
    setActionNotice(null);
    if (isAuthenticated) {
      setActionNotice(
        "Community posting is not available yet because posts and replies are not connected to a persistent service.",
      );
      return;
    }

    setRestrictedAction(action);
  }

  function selectSection(section: CommunitySection) {
    setActiveSection(section);
    if (section !== "school") {
      setSelectedSchoolId(null);
    }
  }

  return (
    <main id="main-content" className="min-h-[70vh] bg-muted/30">
      <Container className="py-9 sm:py-14">
        <section className="overflow-hidden rounded-3xl border border-border bg-card shadow-sm">
          <div className="grid gap-8 p-6 sm:p-9 lg:grid-cols-[1.4fr_0.6fr] lg:items-center lg:p-12">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.12em] text-primary">
                College Community
              </p>
              <h1 className="mt-3 max-w-3xl text-3xl font-semibold leading-tight tracking-[-0.03em] sm:text-4xl">
                A place for medical students to learn together.
              </h1>
              <p className="mt-4 max-w-2xl leading-7 text-muted-foreground">
                Discover academic topics, school communities, and learning
                conversations across Nigeria. Read and explore openly; sign in
                when you’re ready to take part.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Button
                  type="button"
                  size="lg"
                  onClick={() => requestParticipation("create")}
                >
                  Start a discussion
                  <ArrowRight aria-hidden="true" />
                </Button>
                <Button asChild size="lg" variant="outline">
                  <a href="#schools">Explore school communities</a>
                </Button>
              </div>
              {authState.status === "error" ? (
                <p role="status" className="mt-4 text-sm text-destructive">
                  Sign-in status could not be checked. Community participation
                  remains locked.
                </p>
              ) : null}
            </div>

            <div className="rounded-2xl bg-secondary/70 p-5 sm:p-6">
              <span className="grid size-11 place-items-center rounded-xl bg-card text-primary shadow-sm">
                <GraduationCap aria-hidden="true" className="size-6" />
              </span>
              <h2 className="mt-4 text-lg font-semibold">
                Across schools and levels
              </h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                Explore learning communities that reflect the different stages
                and experiences of medical training.
              </p>
              <Link
                href="/onboarding"
                className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
              >
                Join College
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            </div>
          </div>
        </section>

        {authState.status === "authenticated" ? (
          <section className="mt-6 rounded-2xl border border-primary/20 bg-accent/50 p-5 sm:flex sm:items-center sm:justify-between sm:gap-6 sm:p-6">
            <div>
              <p className="text-sm font-semibold text-primary">
                You’re signed in
              </p>
              <h2 className="mt-1 font-semibold">
                Your College community
              </h2>
              <p className="mt-1 max-w-2xl text-sm leading-6 text-muted-foreground">
                School and level membership, posting, and reactions need a
                persisted College profile and community service. They are not
                enabled until those are available.
              </p>
            </div>
            <Button
              type="button"
              className="mt-4 shrink-0 sm:mt-0"
              onClick={() => requestParticipation("create")}
            >
              Create a post
            </Button>
          </section>
        ) : null}

        <div className="mt-8 grid items-start gap-6 lg:grid-cols-[15rem_minmax(0,1fr)]">
          <aside className="space-y-5">
            <nav
              aria-label="Community sections"
              className="rounded-2xl border border-border bg-card p-3"
            >
              <p className="px-3 pb-2 pt-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Explore
              </p>
              <div className="grid grid-cols-2 gap-1 sm:grid-cols-3 lg:grid-cols-1">
                {(
                  [
                    ["my", "My Community"],
                    ["national", "National Community"],
                    ["school", "My School"],
                    ["level", "My Level"],
                    ["discover", "Discover Communities"],
                  ] as const
                ).map(([section, label]) => {
                  const profileDependent =
                    section === "my" ||
                    section === "school" ||
                    section === "level";
                  return (
                    <button
                      key={section}
                      type="button"
                      aria-pressed={activeSection === section}
                      aria-disabled={profileDependent}
                      title={
                        profileDependent
                          ? "Personal communities need sign-in and a connected College profile."
                          : undefined
                      }
                      onClick={() => {
                        if (profileDependent && !isAuthenticated) {
                          requestParticipation("create");
                        } else if (profileDependent) {
                          setActionNotice(
                            "Personal school and level communities are not available until profile data is connected to your account.",
                          );
                        } else {
                          selectSection(section);
                        }
                      }}
                      className={`flex min-h-10 items-center rounded-lg px-3 py-2 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                        profileDependent
                          ? "text-muted-foreground hover:bg-accent/40"
                          : activeSection === section
                            ? "bg-accent font-medium text-accent-foreground"
                            : "text-muted-foreground hover:bg-accent/60 hover:text-foreground"
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </nav>

            <section className="rounded-2xl border border-border bg-card p-5">
              <div className="flex items-center gap-2">
                <ShieldCheck aria-hidden="true" className="size-5 text-primary" />
                <h2 className="font-semibold">Community guidelines</h2>
              </div>
              <ul className="mt-4 space-y-3">
                {guidelines.map((guideline) => (
                  <li
                    key={guideline}
                    className="text-sm leading-5 text-muted-foreground"
                  >
                    {guideline}
                  </li>
                ))}
              </ul>
            </section>
          </aside>

          <div className="min-w-0 space-y-6">
            {actionNotice ? (
              <p
                role="status"
                className="rounded-xl border border-border bg-card p-4 text-sm leading-6 text-muted-foreground"
              >
                {actionNotice}
              </p>
            ) : null}

            {activeSection === "my" ||
            activeSection === "school" ||
            activeSection === "level" ? (
              <section className="rounded-2xl border border-border bg-card p-6 sm:p-8">
                <h2 className="text-xl font-semibold">
                  {activeSection === "my"
                    ? "My Community"
                    : activeSection === "school"
                      ? "My School"
                      : "My Level"}
                </h2>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
                  Your school and academic level are not connected to an
                  authenticated College profile yet. Complete your student
                  profile to prepare those details.
                </p>
                <Button asChild variant="outline" className="mt-5">
                  <Link href="/student/profile">Manage student profile</Link>
                </Button>
              </section>
            ) : null}

            {activeSection === "national" ? (
              <section
                id="discussions"
                aria-labelledby="discussion-heading"
                className="rounded-2xl border border-border bg-card p-6 sm:p-8"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <p className="text-sm font-medium text-primary">
                      National Community
                    </p>
                    <h2
                      id="discussion-heading"
                      className="mt-1 text-2xl font-semibold tracking-tight"
                    >
                      Public discussions
                    </h2>
                    <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
                      Read public questions and learning conversations from
                      students and educators across schools.
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => requestParticipation("reply")}
                  >
                    Reply to a discussion
                  </Button>
                </div>
                <div className="mt-6 rounded-2xl border border-dashed border-border bg-background p-7 text-center">
                  <BookOpenText
                    aria-hidden="true"
                    className="mx-auto size-8 text-primary/70"
                  />
                  <h3 className="mt-3 font-semibold">
                    No public discussions to display
                  </h3>
                  <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-muted-foreground">
                    Public conversations will appear here when approved
                    discussion content is available.
                  </p>
                  {!isAuthenticated ? (
                    <Button
                      type="button"
                      variant="link"
                      className="mt-2"
                      onClick={() => requestParticipation("create")}
                    >
                      Start a discussion
                    </Button>
                  ) : null}
                </div>
              </section>
            ) : null}

            {activeSection === "discover" ? (
              <section
                id="schools"
                aria-labelledby="discovery-heading"
                className="space-y-7"
              >
                <div className="rounded-2xl border border-border bg-card p-6 sm:p-8">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                      <p className="text-sm font-medium text-primary">
                        Discover
                      </p>
                      <h2
                        id="discovery-heading"
                        className="mt-1 text-2xl font-semibold tracking-tight"
                      >
                        Explore school communities
                      </h2>
                      <p className="mt-2 text-sm leading-6 text-muted-foreground">
                        Browse the available medical school communities and
                        academic levels.
                      </p>
                    </div>
                    <label className="block w-full sm:max-w-xs">
                      <span className="sr-only">
                        Search schools and subjects
                      </span>
                      <Input
                        type="search"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Search schools or subjects"
                      />
                    </label>
                  </div>
                  {selectedSchool ? (
                    <div className="mt-5 rounded-xl bg-secondary/70 p-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <h3 className="font-semibold">{selectedSchool.name}</h3>
                          <p className="text-sm text-muted-foreground">
                            Academic level communities
                          </p>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => setSelectedSchoolId(null)}
                        >
                          Back to schools
                        </Button>
                      </div>
                      <ul className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
                        {academicLevels.map((level) => (
                          <li
                            key={level.id}
                            className="rounded-lg border border-border bg-card px-3 py-2 text-sm"
                          >
                            {level.code} · {level.year}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : (
                    <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                      {filteredSchools.map((school) => (
                        <li key={school.id}>
                          <button
                            type="button"
                            onClick={() => setSelectedSchoolId(school.id)}
                            className="w-full rounded-xl border border-border bg-background p-4 text-left transition-colors hover:border-primary/40 hover:bg-accent/30"
                          >
                            <span className="block text-xs font-semibold uppercase tracking-wide text-primary">
                              {school.abbreviation}
                            </span>
                            <span className="mt-1 block text-sm font-medium">
                              {school.name}
                            </span>
                          </button>
                        </li>
                      ))}
                      {filteredSchools.length === 0 ? (
                        <li className="text-sm text-muted-foreground">
                          No schools match that search.
                        </li>
                      ) : null}
                    </ul>
                  )}
                </div>

                <div className="rounded-2xl border border-border bg-card p-6 sm:p-8">
                  <div className="flex items-center gap-2">
                    <Compass aria-hidden="true" className="size-5 text-primary" />
                    <h2 className="text-xl font-semibold">Explore by subject</h2>
                  </div>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    Browse areas of medical learning without popularity or
                    activity rankings.
                  </p>
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {filteredSubjects.map((subject) => (
                      <li
                        key={subject.id}
                        className="rounded-full bg-secondary px-3 py-1.5 text-sm text-secondary-foreground"
                      >
                        {subject.label}
                      </li>
                    ))}
                    {filteredSubjects.length === 0 ? (
                      <li className="text-sm text-muted-foreground">
                        No subjects match that search.
                      </li>
                    ) : null}
                  </ul>
                </div>
              </section>
            ) : null}
          </div>
        </div>

        {restrictedAction ? (
          <div
            className="fixed inset-0 z-50 grid place-items-center bg-foreground/35 p-5 backdrop-blur-sm"
            role="presentation"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) {
                setRestrictedAction(null);
              }
            }}
          >
            <section
              role="dialog"
              aria-modal="true"
              aria-labelledby="join-conversation-title"
              className="w-full max-w-md rounded-3xl border border-border bg-card p-6 shadow-xl sm:p-8"
            >
              <p className="text-sm font-semibold text-primary">
                Community participation
              </p>
              <h2
                id="join-conversation-title"
                className="mt-2 text-2xl font-semibold tracking-tight"
              >
                Join the conversation
              </h2>
              <p className="mt-3 leading-7 text-muted-foreground">
                College brings medical students together to learn, share ideas,
                and help one another. Create an account or sign in to
                participate.
              </p>
              {authState.status === "unavailable" ? (
                <p className="mt-3 text-sm text-muted-foreground">
                  Sign-in and account creation are not connected yet.
                </p>
              ) : null}
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <Button asChild>
                  <Link href={signInHref}>Sign in</Link>
                </Button>
                <Button asChild variant="outline">
                  <Link href={createAccountHref}>Create account</Link>
                </Button>
              </div>
              <Button
                type="button"
                variant="ghost"
                className="mt-3 w-full"
                onClick={() => setRestrictedAction(null)}
              >
                Keep exploring
              </Button>
            </section>
          </div>
        ) : null}
      </Container>
    </main>
  );
}
