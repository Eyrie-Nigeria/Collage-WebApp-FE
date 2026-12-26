import Link from "next/link";

export default function TutorialMasterProfileNotFound() {
  return (
    <main className="mx-auto grid min-h-[55vh] max-w-3xl place-items-center px-5 py-16 text-center">
      <div>
        <p className="text-sm font-semibold text-primary">
          Tutorial master profile
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">
          This educator profile isn’t available.
        </h1>
        <p className="mt-3 leading-7 text-muted-foreground">
          The profile may not exist or may not be shared publicly.
        </p>
        <Link
          href="/community"
          className="mt-6 inline-flex rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
        >
          Explore the community
        </Link>
      </div>
    </main>
  );
}
