import { NextResponse, type NextRequest } from "next/server";
import { safeInternalRedirect } from "@/features/auth/utils/redirect";
import { ensureAuthenticatedProfile } from "@/features/registration/services/registration-server-service";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const destination = safeInternalRedirect(url.searchParams.get("next"));

  if (!code) {
    return NextResponse.redirect(
      new URL(`/sign-in?next=${encodeURIComponent(destination)}`, request.url),
    );
  }

  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) {
      return NextResponse.redirect(
        new URL(`/sign-in?next=${encodeURIComponent(destination)}`, request.url),
      );
    }

    const status = await ensureAuthenticatedProfile(supabase);
    if (!status.onboardingComplete) {
      const params = new URLSearchParams({
        registration: "continue",
        role: status.role,
        next: destination,
      });
      return NextResponse.redirect(new URL(`/?${params.toString()}`, request.url));
    }

    return NextResponse.redirect(new URL(destination, request.url));
  } catch {
    return NextResponse.redirect(
      new URL(`/sign-in?next=${encodeURIComponent(destination)}`, request.url),
    );
  }
}
