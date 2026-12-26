import type { Metadata } from "next";
import { PasswordResetRequestForm } from "@/features/auth/components/password-reset-request-form";

export const metadata: Metadata = {
  title: "Reset password",
};

export const instant = false;

export default async function PasswordResetPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const params = await searchParams;
  return <PasswordResetRequestForm next={params.next} />;
}
