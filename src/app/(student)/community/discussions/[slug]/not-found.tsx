import Link from "next/link";

export default function DiscussionNotFound() {
  return (
    <main className="grid min-h-[55vh] place-items-center px-5 py-16 text-center">
      <div>
        <p className="text-sm font-semibold text-primary">College Community</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">
          This public discussion isn’t available.
        </h1>
        <p className="mt-3 text-muted-foreground">
          It may not exist or may not be shared publicly.
        </p>
        <Link
          href="/community"
          className="mt-6 inline-flex rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
        >
          Back to community
        </Link>
      </div>
    </main>
  );
}
