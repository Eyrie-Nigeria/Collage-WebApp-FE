import type { Metadata } from "next";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Student onboarding",
  description:
    "Set up your learning profile and find your medical school community.",
};

export default function StudentOnboardingPage() {
  redirect("/?registration=continue&role=student");
}
