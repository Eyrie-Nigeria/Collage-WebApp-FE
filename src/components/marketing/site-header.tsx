import Link from "next/link";
import { Stethoscope } from "lucide-react";
import { Container } from "@/components/layout/container";
import { MobileNavigation } from "@/components/marketing/mobile-navigation";
import { marketingNavLinks } from "@/components/marketing/navigation-links";
import { JoinCta } from "@/features/landing/components/join-cta";
import { LandingAuthTrigger } from "@/features/registration/components/landing-auth-provider";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/95 backdrop-blur">
      <Container className="flex h-[72px] items-center justify-between gap-5">
        <Link href="/" className="inline-flex items-center gap-2.5">
          <span className="grid size-10 place-items-center rounded-xl bg-primary text-primary-foreground">
            <Stethoscope aria-hidden="true" className="size-5" />
          </span>
          <span className="text-xl font-semibold tracking-tight">College</span>
        </Link>
        <nav aria-label="Main navigation" className="hidden items-center gap-7 md:flex">
          {marketingNavLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <LandingAuthTrigger
            mode="login"
            className="hidden rounded-md px-3 py-2 text-sm font-medium text-secondary-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:inline-flex"
          >
            Login
          </LandingAuthTrigger>
          <JoinCta
            compactAtMobile
            size="default"
            className="shrink-0"
          />
          <MobileNavigation />
        </div>
      </Container>
    </header>
  );
}
