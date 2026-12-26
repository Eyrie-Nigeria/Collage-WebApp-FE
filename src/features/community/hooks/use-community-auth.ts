"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export type CommunityAuthState =
  | { status: "loading" }
  | { status: "unavailable" }
  | { status: "anonymous" }
  | { status: "authenticated" }
  | { status: "error"; message: string };

export function useCommunityAuth() {
  const configured = isSupabaseConfigured();
  const [authState, setAuthState] = useState<CommunityAuthState>(
    configured ? { status: "loading" } : { status: "unavailable" },
  );

  useEffect(() => {
    if (!configured) {
      return;
    }

    let active = true;
    let unsubscribe: (() => void) | undefined;

    void Promise.resolve()
      .then(async () => {
        if (!active) {
          return;
        }

        const supabase = createClient();
        const { data } = supabase.auth.onAuthStateChange((_event, session) => {
          if (active) {
            setAuthState(
              session?.user
                ? { status: "authenticated" }
                : { status: "anonymous" },
            );
          }
        });
        unsubscribe = () => data.subscription.unsubscribe();

        const { data: userData, error } = await supabase.auth.getUser();
        if (!active) {
          return;
        }
        if (error) {
          setAuthState({ status: "error", message: error.message });
          return;
        }
        setAuthState(
          userData.user
            ? { status: "authenticated" }
            : { status: "anonymous" },
        );
      })
      .catch((error: unknown) => {
        if (active) {
          setAuthState({
            status: "error",
            message:
              error instanceof Error
                ? error.message
                : "Your sign-in status could not be checked.",
          });
        }
      });

    return () => {
      active = false;
      unsubscribe?.();
    };
  }, [configured]);

  return authState;
}
