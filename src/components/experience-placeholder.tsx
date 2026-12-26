import Link from "next/link";
import { ArrowLeft, Stethoscope } from "lucide-react";
import type { ExperienceRole } from "@/types/experience";

type ExperiencePlaceholderProps = {
  title: string;
  description: string;
  role?: ExperienceRole;
};

export function ExperiencePlaceholder({
  title,
  description,
  role,
}: ExperiencePlaceholderProps) {
  return (
    <main className="grid min-h-dvh place-items-center px-6 py-16">
      <section className="w-full max-w-lg rounded-3xl border border-border bg-card p-8 shadow-sm sm:p-10">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-semibold tracking-tight"
        >
          <span className="grid size-9 place-items-center rounded-xl bg-accent text-primary">
            <Stethoscope aria-hidden="true" className="size-5" />
          </span>
          College
        </Link>
        <div className="mt-10">
          {role ? (
            <p className="text-sm font-semibold capitalize tracking-wide text-primary">
              {role} experience
            </p>
          ) : null}
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">{title}</h1>
          <p className="mt-4 leading-7 text-muted-foreground">{description}</p>
          <p className="mt-6 rounded-2xl bg-muted p-4 text-sm leading-6 text-muted-foreground">
            This route is an architectural starting point; no application
            workflows have been added yet.
          </p>
          <Link
            href="/"
            className="mt-7 inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            Back to College
          </Link>
        </div>
      </section>
    </main>
  );
}
