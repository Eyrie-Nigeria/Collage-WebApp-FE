import { BookOpenCheck } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { AcademicLevelOption } from "@/features/community/data/academic-levels";

type LearningLevelCardProps = {
  level: AcademicLevelOption;
  onSelect?: (level: AcademicLevelOption) => void;
};

export function LearningLevelCard({
  level,
  onSelect,
}: LearningLevelCardProps) {
  return (
    <Card className="h-full gap-4 rounded-2xl border-border bg-card p-5 py-5 shadow-none transition-colors hover:border-primary/40">
      <span className="grid size-10 place-items-center rounded-xl bg-accent text-primary">
        <BookOpenCheck aria-hidden="true" className="size-5" />
      </span>
      <div>
        <h3 className="text-xl font-semibold tracking-tight">{level.code}</h3>
        <p className="mt-1 text-sm text-muted-foreground">{level.year}</p>
      </div>
      {onSelect ? (
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="mt-auto"
          onClick={() => onSelect(level)}
        >
          View discussions
        </Button>
      ) : null}
    </Card>
  );
}
