import type { ReactNode } from "react";
import Link from "next/link";
import { Stethoscope } from "lucide-react";

export function AuthPageShell({
  eyebrow = "College learning community",
  title,
  description,
  children,
}: {
  eyebrow?: string;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <main className="min-h-dvh bg-background px-5 py-8 sm:px-8 sm:py-12">
      <div className="mx-auto max-w-5xl">
        <Link href="/" className="inline-flex items-center gap-2.5">
          <span className="grid size-10 place-items-center rounded-xl bg-primary text-primary-foreground">
            <Stethoscope aria-hidden="true" className="size-5" />
          </span>
          <span className="text-xl font-semibold tracking-tight">College</span>
        </Link>
        <div className="mt-8 grid overflow-hidden rounded-3xl border border-border bg-card shadow-[0_24px_70px_-52px_rgba(20,60,40,0.5)] lg:grid-cols-[1fr_0.85fr]">
          <section className="p-6 sm:p-10 lg:p-12">
            <p className="text-sm font-semibold text-primary">{eyebrow}</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
              {title}
            </h1>
            <p className="mt-3 leading-7 text-muted-foreground">
              {description}
            </p>
            <div className="mt-8">{children}</div>
          </section>
          <aside className="hidden flex-col justify-between bg-secondary/60 p-10 lg:flex">
            <div>
              <span className="grid size-12 place-items-center rounded-2xl bg-card text-primary shadow-sm">
                <Stethoscope aria-hidden="true" className="size-6" />
              </span>
              <h2 className="mt-7 text-2xl font-semibold leading-snug tracking-tight">
                Learn with people who understand the journey.
              </h2>
              <p className="mt-3 leading-7 text-muted-foreground">
                Continue learning, connecting with medical students, and
                growing with the College community.
              </p>
            </div>
            <p className="text-sm text-muted-foreground">
              Built for the medical learning journey.
            </p>
          </aside>
        </div>
      </div>
    </main>
  );
}
