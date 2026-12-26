"use client";

import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LearningLevelCard } from "@/features/community/components/learning-level-card";
import { academicLevels, type AcademicLevelOption } from "@/features/community/data/academic-levels";
import type { MedicalSchool } from "@/features/community/data/medical-schools";

type SchoolLevelSelectorProps = {
  school: MedicalSchool;
  onBack: () => void;
  onSelectLevel: (level: AcademicLevelOption) => void;
};

export function SchoolLevelSelector({
  school,
  onBack,
  onSelectLevel,
}: SchoolLevelSelectorProps) {
  return (
    <section aria-labelledby="school-level-title">
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={onBack}
        className="mb-5 -ml-2 text-muted-foreground"
      >
        <ArrowLeft aria-hidden="true" />
        All communities
      </Button>
      <p className="text-sm font-medium text-primary">{school.abbreviation}</p>
      <h3
        id="school-level-title"
        className="mt-2 text-2xl font-semibold tracking-tight"
      >
        {school.name}
      </h3>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">
        Choose your current level to focus the conversations and resources.
      </p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {academicLevels.map((level) => (
          <LearningLevelCard
            key={level.id}
            level={level}
            onSelect={onSelectLevel}
          />
        ))}
      </div>
    </section>
  );
}
