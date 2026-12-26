const redirectBase = "https://college.local";

export function safeInternalRedirect(
  candidate: string | null | undefined,
  fallback = "/community",
) {
  if (
    !candidate ||
    !candidate.startsWith("/") ||
    candidate.startsWith("//") ||
    candidate.includes("\\")
  ) {
    return fallback;
  }

  try {
    const url = new URL(candidate, redirectBase);
    if (url.origin !== redirectBase) {
      return fallback;
    }

    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return fallback;
  }
}
