import { Container } from "@/components/layout/container";
import { SectionHeading } from "@/features/landing/components/section-heading";
import { learningSteps } from "@/features/landing/data/landing-content";

export function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      aria-labelledby="how-it-works-title"
      className="border-y border-border/70 bg-card py-20 sm:py-24"
    >
      <Container>
        <SectionHeading
          id="how-it-works-title"
          eyebrow="How College works"
          title="A simple way to find your footing."
          description="Start with your community, then shape a learning path around your medical school year."
        />
        <ol className="mt-10 grid gap-4 md:grid-cols-3">
          {learningSteps.map((step) => (
            <li
              key={step.step}
              className="rounded-2xl border border-border bg-background p-6 sm:p-7"
            >
              <span className="text-sm font-semibold tabular-nums text-primary">
                {step.step}
              </span>
              <h3 className="mt-5 text-lg font-semibold tracking-tight">
                {step.title}
              </h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {step.description}
              </p>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
