"use client";

import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { communityPostTypes, type CommunityPostType } from "@/features/community/types/community";

const postTypeLabels: Record<CommunityPostType, string> = {
  question: "Questions",
  discussion: "Discussions",
  resource: "Resources",
  "study-tip": "Study tips",
  "tutor-contribution": "Tutor contributions",
};

type CommunityFeedFiltersProps = {
  search: string;
  subject: string;
  postType: string;
  subjects: string[];
  onSearchChange: (value: string) => void;
  onSubjectChange: (value: string) => void;
  onPostTypeChange: (value: string) => void;
};

export function CommunityFeedFilters({
  search,
  subject,
  postType,
  subjects,
  onSearchChange,
  onSubjectChange,
  onPostTypeChange,
}: CommunityFeedFiltersProps) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(12rem,1fr)_minmax(10rem,0.65fr)_minmax(10rem,0.7fr)]">
      <label className="relative block">
        <span className="sr-only">Search discussions</span>
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          type="search"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search discussions"
          className="pl-9"
        />
      </label>

      <label className="block">
        <span className="sr-only">Filter by subject</span>
        <select
          value={subject}
          onChange={(event) => onSubjectChange(event.target.value)}
          className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground shadow-xs outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          <option value="all">All subjects</option>
          {subjects.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </label>

      <label className="block sm:col-span-2 lg:col-span-1">
        <span className="sr-only">Filter by post type</span>
        <select
          value={postType}
          onChange={(event) => onPostTypeChange(event.target.value)}
          className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground shadow-xs outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          <option value="all">All post types</option>
          {communityPostTypes.map((type) => (
            <option key={type} value={type}>
              {postTypeLabels[type]}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
