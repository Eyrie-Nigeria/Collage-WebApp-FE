import { ArrowUpRight, CircleHelp } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { TutorPageHeading } from "@/features/tutor-dashboard/components/tutor-dashboard-ui";

export function TutorStudentQuestions() {
  return (
    <>
      <TutorPageHeading
        eyebrow="Connect with learners"
        title="Student questions"
        description="Find learning conversations and questions from the wider College community."
      />
      <div className="rounded-2xl border border-dashed bg-background px-6 py-14 text-center">
        <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-primary/10 text-primary">
          <CircleHelp aria-hidden="true" className="size-6" />
        </span>
        <h2 className="mt-4 text-lg font-semibold">No course-linked questions are available</h2>
        <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-muted-foreground">
          College does not yet have a question inbox connected to tutor courses. You can still read public discussions in the community.
        </p>
        <Button asChild className="mt-5">
          <Link href="/community">Browse community discussions<ArrowUpRight aria-hidden="true" /></Link>
        </Button>
      </div>
    </>
  );
}
