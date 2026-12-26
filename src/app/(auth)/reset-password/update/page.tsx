import type { Metadata } from "next";
import { UpdatePasswordForm } from "@/features/auth/components/update-password-form";

export const metadata: Metadata = {
  title: "Choose a new password",
};

export const instant = false;

export default async function UpdatePasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ code?: string; next?: string }>;
}) {
  const params = await searchParams;
  return <UpdatePasswordForm code={params.code} next={params.next} />;
}
