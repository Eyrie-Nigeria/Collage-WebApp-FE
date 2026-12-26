import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container } from "@/components/layout/container";
import { PublicProfileAvatar } from "@/features/profiles/components/public-profile-ui";
import { getPublicDiscussion } from "@/features/community/services/public-discussion-service";

export const metadata: Metadata = {
  title: "Community discussion",
};

export const instant = false;

export default async function PublicDiscussionPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const discussion = await getPublicDiscussion(slug);
  if (!discussion) {
    notFound();
  }

  const formattedDate = new Intl.DateTimeFormat("en-NG", {
    dateStyle: "medium",
    timeZone: "UTC",
  }).format(new Date(discussion.createdAt));

  return (
    <main id="main-content" className="min-h-dvh bg-muted/30">
      <Container className="max-w-4xl py-9 sm:py-12">
        <Link
          href="/community"
          className="text-sm font-medium text-primary hover:underline"
        >
          ← Back to community
        </Link>
        <article className="mt-5 rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-9">
          <div className="flex flex-wrap gap-2 text-xs font-semibold uppercase tracking-wide text-primary">
            <span>{discussion.type.replace("-", " ")}</span>
            <span aria-hidden="true">·</span>
            <span>{discussion.subject}</span>
          </div>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
            {discussion.title}
          </h1>
          <div className="mt-6 flex items-center gap-3">
            <PublicProfileAvatar
              photoUrl={discussion.author.photoUrl}
              displayName={discussion.author.displayName}
              size="size-12"
            />
            <div>
              <p className="text-sm font-semibold">
                {discussion.author.publicProfileHref ? (
                  <Link
                    href={discussion.author.publicProfileHref}
                    className="hover:text-primary hover:underline"
                  >
                    {discussion.author.displayName}
                  </Link>
                ) : (
                  discussion.author.displayName
                )}
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {[
                  discussion.author.schoolName,
                  discussion.author.academicLevel,
                  formattedDate,
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            </div>
          </div>
          <div className="mt-8 whitespace-pre-line text-base leading-8">
            {discussion.body}
          </div>
        </article>

        <section
          aria-labelledby="discussion-replies-title"
          className="mt-6 rounded-3xl border border-border bg-card p-6 sm:p-9"
        >
          <h2
            id="discussion-replies-title"
            className="text-xl font-semibold tracking-tight"
          >
            Replies ({discussion.replies.length})
          </h2>
          {discussion.replies.length ? (
            <ul className="mt-5 space-y-4">
              {discussion.replies.map((reply, index) => (
                <li
                  key={`${reply.createdAt}-${index}`}
                  className="flex gap-3 border-t border-border pt-4"
                >
                  <PublicProfileAvatar
                    photoUrl={reply.author.photoUrl}
                    displayName={reply.author.displayName}
                    size="size-10"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold">
                      {reply.author.publicProfileHref ? (
                        <Link
                          href={reply.author.publicProfileHref}
                          className="hover:text-primary hover:underline"
                        >
                          {reply.author.displayName}
                        </Link>
                      ) : (
                        reply.author.displayName
                      )}
                    </p>
                    <p className="mt-1 whitespace-pre-line text-sm leading-6">
                      {reply.body}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-muted-foreground">
              No public replies have been shared.
            </p>
          )}
        </section>
      </Container>
    </main>
  );
}
