"use client";

import {
  CircleHelp,
  Compass,
  GraduationCap,
  LibraryBig,
  UsersRound,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { CommunityView } from "@/features/community/types/community";

const navigationGroups: {
  title: string;
  items: { id: CommunityView; label: string; icon: LucideIcon }[];
}[] = [
  {
    title: "Community",
    items: [
      { id: "my", label: "My Community", icon: UsersRound },
      { id: "national", label: "National", icon: Compass },
      { id: "school", label: "My School", icon: GraduationCap },
      { id: "level", label: "My Level", icon: GraduationCap },
    ],
  },
  {
    title: "Explore",
    items: [
      { id: "discover", label: "Discover communities", icon: Compass },
      { id: "questions", label: "Questions", icon: CircleHelp },
      { id: "resources", label: "Resources", icon: LibraryBig },
    ],
  },
];

type CommunityNavigationProps = {
  activeView: CommunityView;
  onNavigate: (view: CommunityView) => void;
};

export function CommunityNavigation({
  activeView,
  onNavigate,
}: CommunityNavigationProps) {
  return (
    <nav
      aria-label="Community navigation"
      className="rounded-2xl border border-border bg-card p-3"
    >
      {navigationGroups.map((group) => (
        <div key={group.title} className="mt-5 first:mt-0">
          <h2 className="px-3 pb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            {group.title}
          </h2>
          <ul className="grid grid-cols-2 gap-1 sm:grid-cols-3 md:grid-cols-1">
            {group.items.map(({ id, label, icon: Icon }) => (
              <li key={id}>
                <button
                  type="button"
                  aria-pressed={activeView === id}
                  onClick={() => onNavigate(id)}
                  className={cn(
                    "flex min-h-10 w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    activeView === id
                      ? "bg-accent font-medium text-accent-foreground"
                      : "text-muted-foreground hover:bg-accent/60 hover:text-foreground",
                  )}
                >
                  <Icon aria-hidden="true" className="size-4 shrink-0" />
                  <span>{label}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}
