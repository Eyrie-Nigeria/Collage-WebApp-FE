"use client";

import {
  BookOpen,
  ChevronDown,
  CircleHelp,
  LayoutDashboard,
  LibraryBig,
  LogOut,
  Menu,
  Settings,
  SquarePen,
  UserRound,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useContext, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";

export type TutorIdentity = {
  id: string;
  email: string;
  displayName: string;
};

const TutorIdentityContext = createContext<TutorIdentity | null>(null);

export function useTutorIdentity() {
  const identity = useContext(TutorIdentityContext);
  if (!identity) {
    throw new Error("Tutor dashboard identity is unavailable.");
  }
  return identity;
}

const navigation = [
  { href: "/tutor", label: "Overview", icon: LayoutDashboard },
  { href: "/tutor/courses", label: "My courses", icon: BookOpen },
  { href: "/tutor/course-builder", label: "Course builder", icon: SquarePen },
  { href: "/tutor/content", label: "Content library", icon: LibraryBig },
  { href: "/tutor/questions", label: "Student questions", icon: CircleHelp },
  { href: "/tutor/profile", label: "Tutor profile", icon: UserRound },
  { href: "/tutor/settings", label: "Settings", icon: Settings },
] as const;

function initials(displayName: string, email: string) {
  const name = displayName.trim() || email;
  return name
    .split(/[\s@.]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export function TutorDashboardShell({
  identity,
  children,
}: {
  identity: TutorIdentity;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileNavigationOpen, setMobileNavigationOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [signOutError, setSignOutError] = useState<string | null>(null);
  const pageTitle =
    navigation.find((item) =>
      item.href === "/tutor"
        ? pathname === item.href
        : pathname === item.href || pathname.startsWith(`${item.href}/`),
    )?.label ?? "Teaching workspace";

  async function signOut() {
    setSignOutError(null);
    try {
      const { error } = await createClient().auth.signOut();
      if (error) {
        setSignOutError("You could not be signed out. Please try again.");
        return;
      }
      router.replace("/sign-in");
      router.refresh();
    } catch {
      setSignOutError("You could not be signed out. Please try again.");
    }
  }

  function navigationLinks(mobile = false) {
    return navigation.map(({ href, label, icon: Icon }) => {
      const active =
        href === "/tutor"
          ? pathname === href
          : pathname === href || pathname.startsWith(`${href}/`);
      return (
        <Link
          key={href}
          href={href}
          aria-current={active ? "page" : undefined}
          onClick={() => mobile && setMobileNavigationOpen(false)}
          className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
            active
              ? "bg-primary/10 text-primary"
              : "text-muted-foreground hover:bg-muted hover:text-foreground"
          }`}
        >
          <Icon aria-hidden="true" className="size-[18px]" />
          {label}
        </Link>
      );
    });
  }

  return (
    <TutorIdentityContext.Provider value={identity}>
      <div className="min-h-screen bg-muted/30">
        <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r bg-background px-4 py-6 lg:flex lg:flex-col">
          <Link
            href="/tutor"
            className="mb-9 flex items-center gap-3 px-2 text-xl font-bold tracking-tight"
          >
            <span className="grid size-9 place-items-center rounded-xl bg-primary text-primary-foreground">
              C
            </span>
            College
            <span className="ml-auto rounded-full bg-muted px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
              Educator
            </span>
          </Link>
          <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
            Teaching workspace
          </p>
          <nav aria-label="Tutor dashboard" className="space-y-1">
            {navigationLinks()}
          </nav>
          <div className="mt-auto rounded-2xl border bg-muted/30 p-4">
            <p className="text-sm font-semibold">Build your teaching space</p>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">
              Draft courses and organize learning resources for your students.
            </p>
            <Link
              href="/tutor/course-builder"
              className="mt-3 inline-flex text-sm font-semibold text-primary hover:underline"
            >
              Create a course
            </Link>
          </div>
        </aside>

        {mobileNavigationOpen ? (
          <div className="fixed inset-0 z-40 lg:hidden">
            <button
              type="button"
              aria-label="Close navigation"
              onClick={() => setMobileNavigationOpen(false)}
              className="absolute inset-0 bg-black/40"
            />
            <aside className="relative flex h-full w-[min(19rem,85vw)] flex-col border-r bg-background px-4 py-6 shadow-xl">
              <div className="mb-8 flex items-center justify-between">
                <Link
                  href="/tutor"
                  onClick={() => setMobileNavigationOpen(false)}
                  className="text-xl font-bold tracking-tight"
                >
                  College
                </Link>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Close navigation"
                  onClick={() => setMobileNavigationOpen(false)}
                >
                  <X aria-hidden="true" />
                </Button>
              </div>
              <nav aria-label="Tutor dashboard" className="space-y-1">
                {navigationLinks(true)}
              </nav>
            </aside>
          </div>
        ) : null}

        <div className="lg:pl-64">
          <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b bg-background/95 px-4 backdrop-blur md:px-8">
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="icon"
                className="lg:hidden"
                aria-label="Open navigation"
                onClick={() => setMobileNavigationOpen(true)}
              >
                <Menu aria-hidden="true" />
              </Button>
              <div>
                <p className="text-xs text-muted-foreground">College educator</p>
                <h1 className="text-base font-semibold">{pageTitle}</h1>
              </div>
            </div>
            <div className="relative">
              <Button
                variant="ghost"
                className="h-auto gap-2 rounded-full p-1.5 pr-2"
                aria-expanded={accountMenuOpen}
                aria-haspopup="menu"
                onClick={() => setAccountMenuOpen((open) => !open)}
              >
                <span className="grid size-9 place-items-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                  {initials(identity.displayName, identity.email)}
                </span>
                <span className="hidden max-w-40 truncate text-sm font-medium sm:block">
                  {identity.displayName || identity.email}
                </span>
                <ChevronDown aria-hidden="true" className="size-4 text-muted-foreground" />
              </Button>
              {accountMenuOpen ? (
                <div
                  role="menu"
                  className="absolute right-0 top-full z-30 mt-2 w-56 rounded-xl border bg-background p-2 shadow-lg"
                >
                  <p className="truncate px-3 py-2 text-xs text-muted-foreground">
                    {identity.email}
                  </p>
                  <Link
                    role="menuitem"
                    href="/tutor/profile"
                    onClick={() => setAccountMenuOpen(false)}
                    className="block rounded-lg px-3 py-2 text-sm hover:bg-muted"
                  >
                    Tutor profile
                  </Link>
                  <Link
                    role="menuitem"
                    href="/tutor/settings"
                    onClick={() => setAccountMenuOpen(false)}
                    className="block rounded-lg px-3 py-2 text-sm hover:bg-muted"
                  >
                    Account settings
                  </Link>
                  <button
                    role="menuitem"
                    type="button"
                    onClick={signOut}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-destructive hover:bg-muted"
                  >
                    <LogOut aria-hidden="true" className="size-4" />
                    Sign out
                  </button>
                  {signOutError ? (
                    <p role="alert" className="px-3 py-2 text-xs text-destructive">
                      {signOutError}
                    </p>
                  ) : null}
                </div>
              ) : null}
            </div>
          </header>
          <main className="mx-auto w-full max-w-7xl px-4 py-7 md:px-8 md:py-9">
            {children}
          </main>
        </div>
      </div>
    </TutorIdentityContext.Provider>
  );
}
