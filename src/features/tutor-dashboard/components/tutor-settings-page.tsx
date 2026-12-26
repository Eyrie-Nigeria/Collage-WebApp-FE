"use client";

import { useState } from "react";
import { KeyRound, LogOut, Mail } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { TutorPageHeading } from "@/features/tutor-dashboard/components/tutor-dashboard-ui";
import { useTutorIdentity } from "@/features/tutor-dashboard/components/tutor-dashboard-shell";
import { createClient } from "@/lib/supabase/client";

export function TutorSettingsPage() {
  const identity = useTutorIdentity();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isSigningOut, setIsSigningOut] = useState(false);

  async function signOut() {
    setError(null);
    setIsSigningOut(true);
    try {
      const { error: signOutError } = await createClient().auth.signOut();
      if (signOutError) {
        setError("You could not be signed out. Please try again.");
        return;
      }
      router.replace("/sign-in");
      router.refresh();
    } catch {
      setError("You could not be signed out. Please try again.");
    } finally {
      setIsSigningOut(false);
    }
  }

  return (
    <>
      <TutorPageHeading
        eyebrow="Account"
        title="Settings"
        description="Manage the account you use to access your College teaching workspace."
      />
      <section className="max-w-3xl rounded-2xl border bg-background p-5 md:p-7">
        <h2 className="text-lg font-semibold">Account details</h2>
        <div className="mt-5 flex items-start gap-3 border-b pb-5">
          <span className="grid size-10 place-items-center rounded-xl bg-primary/10 text-primary"><Mail aria-hidden="true" className="size-5" /></span>
          <div>
            <p className="text-sm font-medium">Email address</p>
            <p className="mt-1 text-sm text-muted-foreground">{identity.email || "No email address is available."}</p>
          </div>
        </div>
        <div className="flex flex-col gap-3 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="grid size-10 place-items-center rounded-xl bg-muted"><KeyRound aria-hidden="true" className="size-5 text-muted-foreground" /></span>
            <div>
              <p className="text-sm font-medium">Password</p>
              <p className="mt-1 text-sm text-muted-foreground">Request a secure password reset email.</p>
            </div>
          </div>
          <Button asChild variant="outline"><Link href="/reset-password">Reset password</Link></Button>
        </div>
        {error ? <p role="alert" className="mb-4 rounded-xl border border-destructive/20 bg-destructive/5 p-3 text-sm text-destructive">{error}</p> : null}
        <div className="border-t pt-5">
          <Button variant="outline" onClick={signOut} disabled={isSigningOut}>
            <LogOut aria-hidden="true" />{isSigningOut ? "Signing out…" : "Sign out"}
          </Button>
        </div>
      </section>
    </>
  );
}
