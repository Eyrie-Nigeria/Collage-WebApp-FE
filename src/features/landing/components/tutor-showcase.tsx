import { BookOpenText, GraduationCap, MessageSquareText } from "lucide-react";
import { Container } from "@/components/layout/container";
import { SectionHeading } from "@/features/landing/components/section-heading";

const tutorContributions = [
  {
    icon: MessageSquareText,
    title: "Explain difficult concepts",
    description:
      "Thoughtful explanations can add context to questions and subject discussions.",
  },
  {
    icon: BookOpenText,
    title: "Share useful resources",
    description:
      "Bring relevant reading and study materials into the learning conversation.",
  },
  {
    icon: GraduationCap,
    title: "Support each level",
    description:
      "Connect teaching to the topics students are working through in medical school.",
  },
];

export function TutorShowcase() {
  return (
    <section
      id="tutors"
      aria-labelledby="tutor-learning-title"
      className="py-20 sm:py-24"
    >
      <Container>
        <SectionHeading
          id="tutor-learning-title"
          eyebrow="Learning with tutors"
          title="Good explanations belong in the conversation."
          description="Tutorial masters can contribute educational explanations and relevant resources alongside student discussions."
        />
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {tutorContributions.map(({ icon: Icon, title, description }) => (
            <article
              key={title}
              className="rounded-2xl border border-border bg-card p-6"
            >
              <span className="grid size-10 place-items-center rounded-xl bg-accent text-primary">
                <Icon aria-hidden="true" className="size-5" />
              </span>
              <h3 className="mt-5 font-semibold tracking-tight">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {description}
              </p>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}
