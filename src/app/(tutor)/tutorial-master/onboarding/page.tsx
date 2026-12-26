import type { Metadata } from "next";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Tutorial master onboarding",
  description:
    "Create an educator profile to share your teaching with medical students.",
};

export default function TutorialMasterOnboardingPage() {
  redirect("/?registration=continue&role=tutorial_master");
}
