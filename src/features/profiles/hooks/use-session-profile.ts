"use client";

import { useMemo, useSyncExternalStore } from "react";

const serverLoadingSnapshot = "__college_profile_loading__";

type SessionProfileState<T> =
  | { status: "loading" }
  | { status: "empty" }
  | { status: "error"; message: string }
  | { status: "ready"; profile: T };

export function useSessionProfile<T>(
  subscribe: (callback: () => void) => () => void,
  getSnapshot: () => string | null,
  parseSnapshot: (snapshot: string | null) => T | null,
): SessionProfileState<T> {
  const snapshot = useSyncExternalStore(
    subscribe,
    getSnapshot,
    () => serverLoadingSnapshot,
  );

  return useMemo(() => {
    if (snapshot === serverLoadingSnapshot) {
      return { status: "loading" };
    }

    try {
      const profile = parseSnapshot(snapshot);
      return profile ? { status: "ready", profile } : { status: "empty" };
    } catch (error) {
      return {
        status: "error",
        message:
          error instanceof Error
            ? error.message
            : "The saved profile could not be read.",
      };
    }
  }, [parseSnapshot, snapshot]);
}
