"use client";

import { useMemo, useState } from "react";
import { ArrowRight, Globe2, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { SchoolCard } from "@/features/community/components/school-card";
import { medicalSchools, type MedicalSchool } from "@/features/community/data/medical-schools";

type CommunityDiscoveryProps = {
  subjects: string[];
  onOpenNational: () => void;
  onSelectSchool: (school: MedicalSchool) => void;
  onSelectSubject: (subject: string) => void;
};

export function CommunityDiscovery({
  subjects,
  onOpenNational,
  onSelectSchool,
  onSelectSubject,
}: CommunityDiscoveryProps) {
  const [schoolSearch, setSchoolSearch] = useState("");
  const filteredSchools = useMemo(() => {
    const query = schoolSearch.trim().toLocaleLowerCase();
    if (!query) {
      return medicalSchools;
    }

    return medicalSchools.filter(
      (school) =>
        school.name.toLocaleLowerCase().includes(query) ||
        school.abbreviation.toLocaleLowerCase().includes(query),
    );
  }, [schoolSearch]);

  return (
    <div className="space-y-10">
      <Card className="flex flex-col gap-5 rounded-2xl border-border bg-card p-6 shadow-none sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div className="flex items-start gap-4">
          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-accent text-primary">
            <Globe2 aria-hidden="true" className="size-5" />
          </span>
          <div>
            <h3 className="font-semibold tracking-tight">National Community</h3>
            <p className="mt-1 max-w-xl text-sm leading-6 text-muted-foreground">
              Join conversations and explore learning resources shared across
              schools and levels.
            </p>
          </div>
        </div>
        <Button type="button" onClick={onOpenNational} className="shrink-0">
          Explore national feed
          <ArrowRight aria-hidden="true" />
        </Button>
      </Card>

      <section aria-labelledby="school-communities-title">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-medium text-primary">Find your school</p>
            <h3
              id="school-communities-title"
              className="mt-2 text-2xl font-semibold tracking-tight"
            >
              School communities
            </h3>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Choose a school to explore its community and level-based
              discussions.
            </p>
          </div>
          <label className="relative block w-full sm:max-w-xs">
            <span className="sr-only">Search medical schools</span>
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              type="search"
              value={schoolSearch}
              onChange={(event) => setSchoolSearch(event.target.value)}
              placeholder="Search schools"
              className="pl-9"
            />
          </label>
        </div>

        {filteredSchools.length > 0 ? (
          <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {filteredSchools.map((school) => (
              <SchoolCard
                key={school.id}
                school={school}
                onSelect={onSelectSchool}
              />
            ))}
          </div>
        ) : (
          <p className="mt-5 rounded-xl border border-dashed border-border p-6 text-sm text-muted-foreground">
            No medical schools match this search.
          </p>
        )}
      </section>

      <section aria-labelledby="subject-discovery-title">
        <h3
          id="subject-discovery-title"
          className="text-lg font-semibold tracking-tight"
        >
          Browse by subject
        </h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Find discussions and resources related to a subject.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {subjects.map((subject) => (
            <Button
              key={subject}
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onSelectSubject(subject)}
            >
              {subject}
            </Button>
          ))}
        </div>
      </section>
    </div>
  );
}
