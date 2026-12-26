import { Container } from "@/components/layout/container";
import { JoinCta } from "@/features/landing/components/join-cta";

export function FinalCtaSection() {
  return (
    <section
      id="join"
      aria-labelledby="join-title"
      className="bg-primary py-16 text-primary-foreground sm:py-20"
    >
      <Container className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-[0.12em] text-primary-foreground/75">
            You belong here
          </p>
          <h2
            id="join-title"
            className="mt-3 text-3xl font-semibold leading-tight tracking-[-0.03em] sm:text-4xl"
          >
            Medical school is better when you don&apos;t do it alone.
          </h2>
          <p className="mt-4 max-w-xl leading-7 text-primary-foreground/80">
            Join a learning community built around the journey of medical
            students.
          </p>
        </div>
        <JoinCta
          variant="secondary"
          className="shrink-0 self-start rounded-lg md:self-auto"
        />
      </Container>
    </section>
  );
}
