import type { AcademicLevel } from "@/features/community/data/academic-levels";

export const communityPostTypes = [
  "question",
  "discussion",
  "resource",
  "study-tip",
  "tutor-contribution",
] as const;

export type CommunityPostType = (typeof communityPostTypes)[number];
export type CommunityView =
  | "my"
  | "national"
  | "school"
  | "level"
  | "discover"
  | "questions"
  | "resources";

export type CommunityAuthor = {
  name: string;
  initials: string;
  role: "student" | "tutor";
  schoolId?: string;
  level?: AcademicLevel;
};

export type CommunityReply = {
  id: string;
  author: {
    name: string;
    initials: string;
  };
  body: string;
  createdAtLabel: string;
};

export type CommunityPostContext =
  | { kind: "national" }
  | { kind: "school"; schoolId: string; visibleNationally: boolean }
  | {
      kind: "level";
      schoolId: string;
      level: AcademicLevel;
      visibleNationally: boolean;
    };

export type CommunityPost = {
  id: string;
  type: CommunityPostType;
  subject: string;
  title: string;
  body: string;
  author: CommunityAuthor;
  context: CommunityPostContext;
  createdAtLabel: string;
  likes: number;
  helpfulCount: number;
  replies: CommunityReply[];
};
