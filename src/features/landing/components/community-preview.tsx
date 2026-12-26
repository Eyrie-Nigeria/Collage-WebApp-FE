import {
  BookOpenCheck,
  GraduationCap,
  MessageCircle,
  UsersRound,
} from "lucide-react";
import { Card } from "@/components/ui/card";

const previewItems = [
  {
    icon: UsersRound,
    title: "Fellow learners",
    detail: "Share the medical school journey",
  },
  {
    icon: BookOpenCheck,
    title: "Relevant resources",
    detail: "Find learning for your current level",
  },
  {
    icon: GraduationCap,
    title: "Trusted tutors",
    detail: "Get guidance when you need it",
  },
];

export function CommunityPreview() {
  return (
    <aside aria-label="A preview of learning together on College">
      <div className="relative mx-auto max-w-[34rem]">
        <div
          aria-hidden="true"
          className="absolute -left-7 top-12 size-24 rounded-full bg-accent/80"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-5 right-4 size-20 rounded-full bg-secondary"
        />
        <Card className="relative gap-0 overflow-hidden rounded-3xl border-border bg-card p-0 shadow-[0_24px_70px_-44px_rgba(20,60,40,0.42)]">
          <div className="flex items-center justify-between border-b border-border px-6 py-5 sm:px-7">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
                College
              </p>
              <p className="mt-1 text-lg font-semibold tracking-tight">
                Learn with your community
              </p>
            </div>
            <span className="grid size-10 place-items-center rounded-xl bg-accent text-primary">
              <MessageCircle aria-hidden="true" className="size-5" />
            </span>
          </div>
          <div className="space-y-3 p-5 sm:p-7">
            {previewItems.map(({ icon: Icon, title, detail }) => (
              <div
                key={title}
                className="flex items-center gap-4 rounded-2xl border border-border/80 bg-background p-4 sm:p-5"
              >
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-accent text-primary">
                  <Icon aria-hidden="true" className="size-5" />
                </span>
                <div>
                  <p className="font-semibold">{title}</p>
                  <p className="mt-1 text-sm leading-5 text-muted-foreground">
                    {detail}
                  </p>
                </div>
              </div>
            ))}
          </div>
          <div className="mx-5 mb-5 rounded-2xl bg-secondary/70 px-4 py-3 text-sm text-secondary-foreground sm:mx-7 sm:mb-7">
            A place to learn, grow, and find your people.
          </div>
        </Card>
      </div>
    </aside>
  );
}
