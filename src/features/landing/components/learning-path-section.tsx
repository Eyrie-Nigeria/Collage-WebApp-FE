import { Container } from "@/components/layout/container";
import { Card } from "@/components/ui/card";
import { academicLevels } from "@/features/community/data/academic-levels";
import { LearningLevelCard } from "@/features/community/components/learning-level-card";
import { SectionHeading } from "@/features/landing/components/section-heading";

export function LearningPathSection() {
  return (
    <section
      id="learning-path"
      aria-labelledby="learning-path-title"
      className="border-y border-border/70 bg-muted/50 py-20 sm:py-24"
    >
      <Container>
        <SectionHeading
          id="learning-path-title"
          eyebrow="Your learning path"
          title="Your medical school journey. Your learning path."
          description="Start with the medical school and year that are right for you. College is designed to help surface learning resources for each stage."
        />

        <div className="mt-10 grid gap-5 lg:grid-cols-[0.72fr_1.28fr]">
          <aside aria-labelledby="profile-preview-title">
            <Card className="gap-0 rounded-2xl border-border bg-card p-6 shadow-none">
              <p
                id="profile-preview-title"
                className="text-xs font-semibold uppercase tracking-[0.12em] text-primary"
              >
                Learning profile preview
              </p>
              <div className="mt-6 space-y-4">
                <div className="rounded-xl border border-border bg-background p-4">
                  <p className="text-xs font-medium text-muted-foreground">
                    Medical school
                  </p>
                  <p className="mt-2 font-medium">Choose your school</p>
                </div>
                <div className="rounded-xl border border-border bg-background p-4">
                  <p className="text-xs font-medium text-muted-foreground">
                    Current level
                  </p>
                  <p className="mt-2 font-medium">Choose your year</p>
                </div>
              </div>
              <p className="mt-5 text-sm leading-6 text-muted-foreground">
                Set your context to find relevant courses, tutors, and
                resources.
              </p>
            </Card>
          </aside>

          <div>
            <p className="mb-3 text-sm font-medium text-secondary-foreground">
              A path for every year of medical school
            </p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {academicLevels.map((level) => (
                <LearningLevelCard key={level.id} level={level} />
              ))}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
