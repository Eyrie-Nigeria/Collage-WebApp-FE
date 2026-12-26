import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { MedicalSchool } from "@/features/community/data/medical-schools";

type SchoolCardProps = {
  school: MedicalSchool;
  onSelect?: (school: MedicalSchool) => void;
  className?: string;
};

export function SchoolCard({ school, onSelect, className }: SchoolCardProps) {
  return (
    <article
      className={cn(
        "flex min-h-40 flex-col justify-between rounded-2xl border border-border bg-card p-5 shadow-sm transition-colors hover:border-primary/40",
        className,
      )}
    >
      <div>
        <p className="text-2xl font-semibold tracking-tight text-primary">
          {school.abbreviation}
        </p>
        <h3 className="mt-3 max-w-sm text-sm font-medium leading-6 text-foreground">
          {school.name}
        </h3>
      </div>
      {onSelect ? (
        <Button
          type="button"
          variant="link"
          size="sm"
          className="mt-4 h-auto self-start px-0"
          onClick={() => onSelect(school)}
        >
          Open community
          <ArrowUpRight aria-hidden="true" className="size-4" />
        </Button>
      ) : null}
    </article>
  );
}
