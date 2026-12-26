import type { ReactNode } from "react";
import { SiteFooter } from "@/components/marketing/site-footer";
import { SiteHeader } from "@/components/marketing/site-header";
import { LandingAuthProvider } from "@/features/registration/components/landing-auth-provider";

export function PublicSiteShell({ children }: { children: ReactNode }) {
  return (
    <LandingAuthProvider>
      <a
        href="#main-content"
        className="sr-only z-50 rounded-md bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <SiteHeader />
      {children}
      <SiteFooter />
    </LandingAuthProvider>
  );
}
