import Link from "next/link";
import { Stethoscope } from "lucide-react";
import { Container } from "@/components/layout/container";
import { LandingAuthTrigger } from "@/features/registration/components/landing-auth-provider";
import type { RegistrationRole } from "@/features/registration/schemas/registration-schema";

type FooterLink =
  | { label: string; href: string }
  | { label: string; authMode: "signup" | "login"; role?: RegistrationRole };

const footerGroups: { title: string; links: FooterLink[] }[] = [
  {
    title: "Explore",
    links: [
      { label: "Community", href: "/community" },
      { label: "Medical schools", href: "/#schools" },
      { label: "Tutors", href: "/#tutors" },
      { label: "How it works", href: "/#how-it-works" },
    ],
  },
  {
    title: "College",
    links: [
      { label: "About", href: "/#community" },
      { label: "Login", authMode: "login" },
      { label: "Join College", authMode: "signup" },
    ],
  },
  {
    title: "For educators",
    links: [
      {
        label: "Become a Tutorial Master",
        authMode: "signup",
        role: "tutorial_master",
      },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-card">
      <Container className="grid gap-10 py-12 sm:grid-cols-2 md:gap-12 xl:grid-cols-3">
        <div className="max-w-sm">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <span className="grid size-9 place-items-center rounded-lg bg-primary text-primary-foreground">
              <Stethoscope aria-hidden="true" className="size-5" />
            </span>
            <span className="text-lg font-semibold tracking-tight">College</span>
          </Link>
          <p className="mt-4 text-sm leading-6 text-muted-foreground">
            A medical learning community for students and tutorial masters
            across Nigeria.
          </p>
        </div>

        {footerGroups.map((group) => (
          <nav key={group.title} aria-label={`${group.title} links`}>
            <h2 className="text-sm font-semibold">{group.title}</h2>
            <ul className="mt-4 space-y-3">
            {group.links.map((link) => (
                <li key={link.label}>
                {"href" in link ? (
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {link.label}
                  </Link>
                ) : (
                  <LandingAuthTrigger
                    mode={link.authMode}
                    role={link.role}
                    className="text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {link.label}
                  </LandingAuthTrigger>
                )}
                </li>
              ))}
            </ul>
          </nav>
        ))}

      </Container>
      <div className="border-t border-border/70">
        <Container className="py-5 text-xs text-muted-foreground">
          Built for the medical learning journey.
        </Container>
      </div>
    </footer>
  );
}
