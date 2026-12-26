import {
  BookOpenText,
  GraduationCap,
  MessageCircle,
  UsersRound,
  type LucideIcon,
} from "lucide-react";
import { Container } from "@/components/layout/container";
import { communityBenefits } from "@/features/landing/data/landing-content";
import { SectionHeading } from "@/features/landing/components/section-heading";

const benefitIcons: Record<(typeof communityBenefits)[number]["icon"], LucideIcon> = {
  peers: UsersRound,
  support: MessageCircle,
  resources: BookOpenText,
  tutors: GraduationCap,
};

export function CommunitySection() {
  return (
    <section
      id="community"
      aria-labelledby="community-title"
      className="bg-card py-20 sm:py-24"
    >
      <Container className="grid gap-12 lg:grid-cols-[0.82fr_1.18fr] lg:gap-16">
        <div>
          <SectionHeading
            id="community-title"
            eyebrow="A place to belong"
            title="More than learning. A community that grows with you."
          />
          <p className="mt-5 max-w-lg leading-7 text-muted-foreground">
            Medical school is a shared journey. College brings students,
            supportive peers, and trusted tutors into one learning community
            shaped around the way you study.
          </p>
          <div className="mt-8 flex items-center gap-3 border-l-2 border-primary/30 pl-4">
            <span className="text-sm font-medium text-secondary-foreground">
              Learn together
            </span>
            <span aria-hidden="true" className="size-1 rounded-full bg-primary/50" />
            <span className="text-sm font-medium text-secondary-foreground">
              Grow together
            </span>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {communityBenefits.map((benefit) => {
            const Icon = benefitIcons[benefit.icon];

            return (
              <article
                key={benefit.id}
                className="rounded-2xl border border-border bg-background p-5 sm:p-6"
              >
                <span className="grid size-10 place-items-center rounded-xl bg-accent text-primary">
                  <Icon aria-hidden="true" className="size-5" />
                </span>
                <h3 className="mt-5 font-semibold tracking-tight">
                  {benefit.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {benefit.description}
                </p>
              </article>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
