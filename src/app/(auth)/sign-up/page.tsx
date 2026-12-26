import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { safeInternalRedirect } from "@/features/auth/utils/redirect";
import { registrationRoleSchema } from "@/features/registration/schemas/registration-schema";

export const metadata: Metadata = {
  title: "Create an account",
  description: "Join the College medical learning community.",
};

export const instant = false;

export default async function SignUpPage({
  searchParams,
}: {
  searchParams: Promise<{
    role?: string | string[];
    next?: string | string[];
  }>;
}) {
  const query = await searchParams;
  const params = new URLSearchParams({ registration: "signup" });
  const roleValue = typeof query.role === "string" ? query.role : null;
  const nextValue = typeof query.next === "string" ? query.next : null;
  const role = registrationRoleSchema.safeParse(roleValue);
  if (role.success) {
    params.set("role", role.data);
  }
  if (nextValue) {
    params.set("next", safeInternalRedirect(nextValue));
  }
  redirect(`/?${params.toString()}`);
}
