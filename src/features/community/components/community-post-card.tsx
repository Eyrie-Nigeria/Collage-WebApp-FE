"use client";

import { useState, type FormEvent } from "react";
import {
  Bookmark,
  Heart,
  MessageCircle,
  ThumbsUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { medicalSchools } from "@/features/community/data/medical-schools";
import type {
  AcademicLevel,
} from "@/features/community/data/academic-levels";
import type {
  CommunityPost,
  CommunityPostType,
} from "@/features/community/types/community";

const postTypeLabels: Record<CommunityPostType, string> = {
  question: "Question",
  discussion: "Discussion",
  resource: "Resource",
  "study-tip": "Study tip",
  "tutor-contribution": "Tutor contribution",
};

type CommunityPostCardProps = {
  post: CommunityPost;
  isLiked: boolean;
  isHelpful: boolean;
  isBookmarked: boolean;
  onLike: () => void;
  onHelpful: () => void;
  onBookmark: () => void;
  onAddReply: (body: string) => void;
  onOpenSchool?: (schoolId: string, level: AcademicLevel | null) => void;
};

function getContextLabel(post: CommunityPost) {
  const context = post.context;
  if (context.kind === "national") {
    return "National Community";
  }

  const school = medicalSchools.find(
    (item) => item.id === context.schoolId,
  );
  const schoolName = school?.abbreviation ?? context.schoolId.toUpperCase();
  return context.kind === "level"
    ? `${schoolName} · ${context.level}`
    : `${schoolName} Community`;
}

export function CommunityPostCard({
  post,
  isLiked,
  isHelpful,
  isBookmarked,
  onLike,
  onHelpful,
  onBookmark,
  onAddReply,
  onOpenSchool,
}: CommunityPostCardProps) {
  const [repliesOpen, setRepliesOpen] = useState(false);
  const [replyBody, setReplyBody] = useState("");

  function submitReply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const body = replyBody.trim();
    if (!body) {
      return;
    }

    onAddReply(body);
    setReplyBody("");
  }

  const context = post.context;
  const schoolContext = context.kind === "national" ? null : context;
  const authorSchool = post.author.schoolId
    ? medicalSchools.find((school) => school.id === post.author.schoolId)
    : undefined;
  const authorContext = [
    authorSchool?.abbreviation,
    post.author.level,
  ].filter(Boolean).join(" · ");

  return (
    <article
      aria-labelledby={`${post.id}-title`}
      className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6"
    >
      <header className="flex items-start gap-3">
        <span
          aria-hidden="true"
          className="grid size-10 shrink-0 place-items-center rounded-full bg-accent text-sm font-semibold text-primary"
        >
          {post.author.initials}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="text-sm font-semibold text-foreground">
              {post.author.name}
            </span>
            <span className="text-xs text-muted-foreground">
              {post.author.role === "tutor" ? "Tutor" : "Medical student"}
            </span>
            {authorContext ? (
              <span className="text-xs text-muted-foreground">
                · {authorContext}
              </span>
            ) : null}
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
            <span>{postTypeLabels[post.type]}</span>
            <span aria-hidden="true">·</span>
            <span>{post.subject}</span>
            <span aria-hidden="true">·</span>
            {schoolContext && onOpenSchool ? (
              <button
                type="button"
                onClick={() =>
                  onOpenSchool(
                    schoolContext.schoolId,
                    schoolContext.kind === "level" ? schoolContext.level : null,
                  )
                }
                className="rounded-sm underline-offset-2 hover:text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {getContextLabel(post)}
              </button>
            ) : (
              <span>{getContextLabel(post)}</span>
            )}
          </div>
        </div>
        <span className="shrink-0 pt-1 text-xs text-muted-foreground">
          {post.createdAtLabel}
        </span>
      </header>

      <div className="mt-5">
        <h3
          id={`${post.id}-title`}
          className="text-base font-semibold leading-6 tracking-tight text-foreground"
        >
          {post.title}
        </h3>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          {post.body}
        </p>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-3">
        <div className="flex flex-wrap items-center gap-1">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            aria-label={`${isLiked ? "Unlike" : "Like"} this post. ${post.likes + Number(isLiked)} likes`}
            aria-pressed={isLiked}
            onClick={onLike}
            className={isLiked ? "text-primary" : "text-muted-foreground"}
          >
            <Heart aria-hidden="true" className={isLiked ? "fill-current" : ""} />
            <span>{post.likes + Number(isLiked)}</span>
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            aria-label={`Show ${post.replies.length} ${post.replies.length === 1 ? "reply" : "replies"}`}
            aria-expanded={repliesOpen}
            aria-controls={`${post.id}-replies`}
            onClick={() => setRepliesOpen((open) => !open)}
            className="text-muted-foreground"
          >
            <MessageCircle aria-hidden="true" />
            <span>
              {post.replies.length}{" "}
              {post.replies.length === 1 ? "reply" : "replies"}
            </span>
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            aria-label={`${isHelpful ? "Remove helpful mark" : "Mark as helpful"}. ${post.helpfulCount + Number(isHelpful)} helpful marks`}
            aria-pressed={isHelpful}
            onClick={onHelpful}
            className={isHelpful ? "text-primary" : "text-muted-foreground"}
          >
            <ThumbsUp aria-hidden="true" />
            <span>{post.helpfulCount + Number(isHelpful)}</span>
          </Button>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          aria-label={isBookmarked ? "Remove bookmark" : "Bookmark this post"}
          aria-pressed={isBookmarked}
          onClick={onBookmark}
          className={isBookmarked ? "text-primary" : "text-muted-foreground"}
        >
          <Bookmark
            aria-hidden="true"
            className={isBookmarked ? "fill-current" : ""}
          />
          <span className="sr-only">Save</span>
        </Button>
      </div>

      {repliesOpen ? (
        <div id={`${post.id}-replies`} className="mt-3 border-t border-border/70 pt-4">
          {post.replies.length > 0 ? (
            <ul
              aria-label={`Replies to ${post.title}`}
              className="space-y-4"
            >
              {post.replies.map((reply) => (
                <li key={reply.id} className="flex gap-3">
                  <span
                    aria-hidden="true"
                    className="grid size-8 shrink-0 place-items-center rounded-full bg-muted text-xs font-medium text-muted-foreground"
                  >
                    {reply.author.initials}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2">
                      <span className="text-sm font-medium">
                        {reply.author.name}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {reply.createdAtLabel}
                      </span>
                    </div>
                    <p className="mt-1 text-sm leading-6 text-muted-foreground">
                      {reply.body}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">
              Start the conversation with a reply.
            </p>
          )}

          <form onSubmit={submitReply} className="mt-4 flex flex-col gap-2 sm:flex-row">
            <label className="flex-1">
              <span className="sr-only">Write a reply</span>
              <input
                type="text"
                value={replyBody}
                onChange={(event) => setReplyBody(event.target.value)}
                placeholder="Write a reply"
                className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
              />
            </label>
            <Button type="submit" size="sm" disabled={!replyBody.trim()}>
              Reply
            </Button>
          </form>
        </div>
      ) : null}
    </article>
  );
}
