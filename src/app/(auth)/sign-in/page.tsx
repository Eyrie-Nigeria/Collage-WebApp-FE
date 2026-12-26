import { Suspense } from "react";
import type { Metadata } from "next";
import { SignInForm } from "@/features/auth/components/sign-in-form";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to your College account.",
};

export default function SignInPage() {
  return (
    <Suspense
      fallback={
        <main className="grid min-h-dvh place-items-center bg-background p-6">
          <p className="text-sm text-muted-foreground">Loading sign-in…</p>
        </main>
      }
    >
      <SignInForm />
    </Suspense>
  );
}
