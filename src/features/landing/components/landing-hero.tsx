import Link from "next/link";
import { ArrowRight, UsersRound } from "lucide-react";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import { CommunityPreview } from "@/features/landing/components/community-preview";
import { JoinCta } from "@/features/landing/components/join-cta";

export function LandingHero() {
  return (
    <section className="overflow-hidden border-b border-border/70">
      <Container className="grid gap-14 py-16 md:py-20 lg:grid-cols-[1fr_0.92fr] lg:items-center lg:gap-16 lg:py-24">
        <div>
          <p className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-primary">
            <UsersRound aria-hidden="true" className="size-4" />
            A medical learning community
          </p>
          <h1 className="max-w-2xl text-4xl font-semibold leading-[1.1] tracking-[-0.045em] sm:text-5xl lg:text-[3.5rem]">
            Medical school is challenging.{" "}
            <span className="text-primary">
              You don&apos;t have to navigate it alone.
            </span>
          </h1>
          <p className="mt-6 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
            Join a community of medical students, learn from trusted tutors,
            and find resources tailored to your journey through medical school.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <JoinCta />
            <Button
              asChild
              variant="outline"
              size="lg"
              className="gap-2 rounded-lg bg-card"
            >
              <Link href="#tutors">
                Explore tutors
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            </Button>
          </div>
          <p className="mt-5 text-sm text-muted-foreground">
            Built around the people and learning that make medical school.
          </p>
        </div>
        <CommunityPreview />
      </Container>
    </section>
  );
}
