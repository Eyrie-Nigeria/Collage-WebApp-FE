"use client";

import {
  createContext,
  Suspense,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Dialog } from "radix-ui";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SignInForm } from "@/features/auth/components/sign-in-form";
import { safeInternalRedirect } from "@/features/auth/utils/redirect";
import {
  registrationRoleSchema,
  type RegistrationRole,
} from "@/features/registration/schemas/registration-schema";
import { LandingRegistrationFlow } from "@/features/registration/components/landing-registration-flow";
import { useRouter } from "next/navigation";

type PanelMode = "signup" | "login" | null;

type LandingAuthContextValue = {
  openSignUp: (role?: RegistrationRole, next?: string | null) => void;
  openLogin: (next?: string | null) => void;
};

const LandingAuthContext = createContext<LandingAuthContextValue | null>(null);

export function useLandingAuth() {
  const context = useContext(LandingAuthContext);
  if (!context) {
    throw new Error("Landing authentication controls are unavailable.");
  }
  return context;
}

export function LandingAuthTrigger({
  mode,
  role,
  next,
  className,
  children,
  onClick,
}: {
  mode: Exclude<PanelMode, null>;
  role?: RegistrationRole;
  next?: string | null;
  className?: string;
  onClick?: () => void;
  children: ReactNode;
}) {
  const { openLogin, openSignUp } = useLandingAuth();
  return (
    <button
      type="button"
      className={className}
      onClick={() => {
        onClick?.();
        if (mode === "signup") {
          openSignUp(role, next);
        } else {
          openLogin(next);
        }
      }}
    >
      {children}
    </button>
  );
}

export function LandingAuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [mode, setMode] = useState<PanelMode>(null);
  const [selectedRole, setSelectedRole] = useState<RegistrationRole | null>(null);
  const [next, setNext] = useState<string | null>(null);
  const [dirty, setDirty] = useState(false);
  const autoOpened = useRef(false);

  const openSignUp = useCallback(
    (role?: RegistrationRole, destination?: string | null) => {
      setSelectedRole(role ?? null);
      setNext(destination ? safeInternalRedirect(destination) : null);
      setDirty(false);
      setMode("signup");
    },
    [],
  );

  const openLogin = useCallback((destination?: string | null) => {
    setNext(destination ? safeInternalRedirect(destination) : null);
    setDirty(false);
    setMode("login");
  }, []);

  const onDirtyChange = useCallback((value: boolean) => setDirty(value), []);

  const onOpenChange = useCallback(
    (open: boolean) => {
      if (open) {
        return;
      }
      if (dirty && !window.confirm("Close registration and discard unsaved changes?")) {
        return;
      }
      setMode(null);
      setDirty(false);
      if (autoOpened.current) {
        autoOpened.current = false;
        router.replace("/");
      }
    },
    [dirty, router],
  );

  const switchToLogin = useCallback(() => {
    if (dirty && !window.confirm("Switch to sign in and discard unsaved registration details?")) {
      return;
    }
    setDirty(false);
    setMode("login");
  }, [dirty]);

  const switchToSignup = useCallback(() => {
    setDirty(false);
    setMode("signup");
  }, []);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      const params = new URLSearchParams(window.location.search);
      const requestedMode = params.get("registration");
      if (requestedMode !== "signup" && requestedMode !== "continue") {
        return;
      }

      const roleResult = registrationRoleSchema.safeParse(params.get("role"));
      const role = roleResult.success ? roleResult.data : null;
      const fallback = role === "tutorial_master" ? "/tutor" : "/community";
      setSelectedRole(role);
      setNext(
        params.has("next")
          ? safeInternalRedirect(params.get("next"), fallback)
          : null,
      );
      setMode("signup");
      setDirty(false);
      autoOpened.current = true;
    }, 0);

    return () => window.clearTimeout(timeout);
  }, []);

  return (
    <LandingAuthContext.Provider value={{ openSignUp, openLogin }}>
      {children}
      <Dialog.Root open={mode !== null} onOpenChange={onOpenChange}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-[100] bg-foreground/35 backdrop-blur-[2px] data-[state=open]:animate-in data-[state=closed]:animate-out" />
          <Dialog.Content className="fixed left-1/2 top-1/2 z-[101] flex max-h-[90dvh] w-[calc(100vw-1.25rem)] max-w-3xl -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-[0_30px_90px_-40px_rgba(20,60,40,0.5)] focus:outline-none sm:w-[calc(100vw-3rem)]">
            <Dialog.Title className="sr-only">
              {mode === "login" ? "Sign in to College" : "Join College"}
            </Dialog.Title>
            <Dialog.Description className="sr-only">
              Create an account and complete your College profile without leaving this page.
            </Dialog.Description>
            <div className="flex items-center justify-between border-b px-5 py-3 sm:px-8">
              <span className="text-sm font-semibold tracking-tight">College</span>
              <Dialog.Close asChild>
                <Button type="button" variant="ghost" size="icon" aria-label="Close dialog">
                  <X aria-hidden="true" />
                </Button>
              </Dialog.Close>
            </div>
            <div className="min-h-0 overflow-y-auto">
              {mode === "signup" ? (
                <LandingRegistrationFlow
                  selectedRole={selectedRole}
                  setSelectedRole={setSelectedRole}
                  next={next}
                  onSwitchToLogin={switchToLogin}
                  onDirtyChange={onDirtyChange}
                  onClose={() => onOpenChange(false)}
                />
              ) : null}
              {mode === "login" ? (
                <Suspense fallback={<p className="p-8 text-sm text-muted-foreground">Loading sign-in…</p>}>
                  <SignInForm
                    embedded
                    next={next}
                    onCreateAccount={switchToSignup}
                  />
                </Suspense>
              ) : null}
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </LandingAuthContext.Provider>
  );
}
