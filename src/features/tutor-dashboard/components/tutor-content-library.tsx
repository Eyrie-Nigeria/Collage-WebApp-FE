"use client";

import { useMemo, useState, type FormEvent } from "react";
import { ExternalLink, FilePlus2, Pencil, Plus, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  BrowserSessionNotice,
  formatWorkspaceDate,
  TutorPageHeading,
} from "@/features/tutor-dashboard/components/tutor-dashboard-ui";
import { useTutorIdentity } from "@/features/tutor-dashboard/components/tutor-dashboard-shell";
import { useTutorWorkspace } from "@/features/tutor-dashboard/hooks/use-tutor-workspace";
import { academicLevels } from "@/features/community/data/academic-levels";
import { teachingSubjects } from "@/features/profiles/data/tutorial-master-options";
import {
  tutorResourceSchema,
  type TutorResource,
  type TutorResourceType,
} from "@/features/tutor-dashboard/schemas/tutor-workspace-schema";
import {
  deleteTutorResource,
  saveTutorResource,
} from "@/features/tutor-dashboard/services/tutor-workspace-service";

type ResourceFields = Omit<TutorResource, "id" | "updatedAt">;

const emptyResource: ResourceFields = {
  title: "",
  type: "notes",
  subject: "",
  academicLevel: "",
  url: "",
};

const resourceTypes: { value: TutorResourceType; label: string }[] = [
  { value: "video", label: "Video" },
  { value: "pdf", label: "PDF" },
  { value: "notes", label: "Lecture notes" },
  { value: "slides", label: "Slides" },
  { value: "image", label: "Image" },
  { value: "other", label: "Other" },
];

export function TutorContentLibrary() {
  const identity = useTutorIdentity();
  const workspace = useTutorWorkspace(identity.id);
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [fields, setFields] = useState<ResourceFields>(emptyResource);
  const [search, setSearch] = useState("");
  const [subjectFilter, setSubjectFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const filteredResources = useMemo(
    () =>
      workspace.resources.filter((resource) =>
        resource.title.toLowerCase().includes(search.trim().toLowerCase()) &&
        (!subjectFilter || resource.subject === subjectFilter) &&
        (!typeFilter || resource.type === typeFilter),
      ),
    [search, subjectFilter, typeFilter, workspace.resources],
  );

  function openNewForm() {
    setEditingId(null);
    setFields(emptyResource);
    setFormError(null);
    setFormOpen(true);
  }

  function openEditForm(resource: TutorResource) {
    setEditingId(resource.id);
    setFields({
      title: resource.title,
      type: resource.type,
      subject: resource.subject,
      academicLevel: resource.academicLevel,
      url: resource.url,
    });
    setFormError(null);
    setFormOpen(true);
  }

  function saveResource(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = tutorResourceSchema.safeParse({
      ...fields,
      id: editingId ?? crypto.randomUUID(),
      updatedAt: new Date().toISOString(),
    });
    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? "Check the resource details and try again.");
      return;
    }

    try {
      setFormError(null);
      saveTutorResource(identity.id, parsed.data);
      workspace.refresh();
      setFormOpen(false);
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "The resource could not be saved.");
    }
  }

  function removeResource(resource: TutorResource) {
    if (!window.confirm(`Remove “${resource.title}” from this browser session?`)) {
      return;
    }
    try {
      setActionError(null);
      deleteTutorResource(identity.id, resource.id);
      workspace.refresh();
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "The resource could not be removed.");
    }
  }

  return (
    <>
      <TutorPageHeading
        eyebrow="Teaching materials"
        title="Content library"
        description="Keep reusable learning links organized by subject and academic level."
        action={
          <Button onClick={openNewForm}>
            <Plus aria-hidden="true" />Add resource
          </Button>
        }
      />
      <BrowserSessionNotice />
      <p className="mb-5 text-sm text-muted-foreground">
        Add links to resources hosted over HTTPS. Uploading files directly to College is not available yet.
      </p>

      {formOpen ? (
        <form onSubmit={saveResource} className="mb-6 rounded-2xl border bg-background p-5 md:p-6">
          <div className="mb-5 flex items-start justify-between gap-4">
            <div>
              <h3 className="text-lg font-semibold">{editingId ? "Edit resource" : "Add a learning resource"}</h3>
              <p className="mt-1 text-sm text-muted-foreground">Save a secure link and describe what students will find.</p>
            </div>
            <Button type="button" variant="ghost" size="icon" aria-label="Close resource form" onClick={() => setFormOpen(false)}>
              <X aria-hidden="true" />
            </Button>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="resource-title">Resource title</Label>
              <Input id="resource-title" required maxLength={120} value={fields.title} onChange={(event) => setFields({ ...fields, title: event.target.value })} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="resource-type">Resource type</Label>
              <select id="resource-type" value={fields.type} onChange={(event) => setFields({ ...fields, type: event.target.value as TutorResourceType })} className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm">
                {resourceTypes.map((type) => <option key={type.value} value={type.value}>{type.label}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="resource-subject">Subject</Label>
              <select id="resource-subject" value={fields.subject} onChange={(event) => setFields({ ...fields, subject: event.target.value })} className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm">
                <option value="">Choose a subject</option>
                {teachingSubjects.map((subject) => <option key={subject.id} value={subject.id}>{subject.label}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="resource-level">Academic level</Label>
              <select id="resource-level" value={fields.academicLevel} onChange={(event) => setFields({ ...fields, academicLevel: event.target.value })} className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm">
                <option value="">Choose a level</option>
                {academicLevels.map((level) => <option key={level.code} value={level.code}>{level.code}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="resource-url">HTTPS resource link</Label>
              <Input id="resource-url" type="url" required placeholder="https://" value={fields.url} onChange={(event) => setFields({ ...fields, url: event.target.value })} />
            </div>
          </div>
          {formError ? <p role="alert" className="mt-4 text-sm text-destructive">{formError}</p> : null}
          <div className="mt-5 flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setFormOpen(false)}>Cancel</Button>
            <Button type="submit">{editingId ? "Save changes" : "Save resource"}</Button>
          </div>
        </form>
      ) : null}

      <div className="mb-5 grid gap-3 rounded-2xl border bg-background p-4 md:grid-cols-3">
        <Input aria-label="Search resources" placeholder="Search resources" value={search} onChange={(event) => setSearch(event.target.value)} />
        <select aria-label="Filter by subject" value={subjectFilter} onChange={(event) => setSubjectFilter(event.target.value)} className="h-10 rounded-md border border-input bg-background px-3 text-sm">
          <option value="">All subjects</option>
          {teachingSubjects.map((subject) => <option key={subject.id} value={subject.id}>{subject.label}</option>)}
        </select>
        <select aria-label="Filter by resource type" value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)} className="h-10 rounded-md border border-input bg-background px-3 text-sm">
          <option value="">All resource types</option>
          {resourceTypes.map((type) => <option key={type.value} value={type.value}>{type.label}</option>)}
        </select>
      </div>

      {actionError ? <p role="alert" className="mb-4 rounded-xl border border-destructive/20 bg-destructive/5 p-3 text-sm text-destructive">{actionError}</p> : null}
      {workspace.error ? <p role="alert" className="mb-4 rounded-xl border border-destructive/20 bg-destructive/5 p-3 text-sm text-destructive">{workspace.error}</p> : null}

      {workspace.status === "loading" ? (
        <p className="py-10 text-center text-sm text-muted-foreground">Loading your learning resources…</p>
      ) : filteredResources.length ? (
        <div className="grid gap-4 md:grid-cols-2">
          {filteredResources.map((resource) => {
            const subjectLabel = teachingSubjects.find((item) => item.id === resource.subject)?.label ?? resource.subject;
            const typeLabel = resourceTypes.find((item) => item.value === resource.type)?.label ?? resource.type;
            return (
              <article key={resource.id} className="rounded-2xl border bg-background p-5">
                <div className="flex items-start gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                    <FilePlus2 aria-hidden="true" className="size-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate font-semibold">{resource.title}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{typeLabel} · {subjectLabel} · {resource.academicLevel}</p>
                    <p className="mt-2 text-xs text-muted-foreground">Updated {formatWorkspaceDate(resource.updatedAt)}</p>
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap gap-2 border-t pt-3">
                  <Button asChild size="sm" variant="outline">
                    <a href={resource.url} target="_blank" rel="noopener noreferrer">
                      <ExternalLink aria-hidden="true" />Open resource
                    </a>
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => openEditForm(resource)}><Pencil aria-hidden="true" />Edit</Button>
                  <Button size="sm" variant="ghost" className="ml-auto text-destructive hover:text-destructive" onClick={() => removeResource(resource)}><Trash2 aria-hidden="true" />Remove</Button>
                </div>
              </article>
            );
          })}
        </div>
      ) : workspace.resources.length ? (
        <div className="rounded-2xl border border-dashed bg-background px-6 py-12 text-center">
          <h3 className="font-semibold">No resources match your filters</h3>
          <p className="mt-2 text-sm text-muted-foreground">Try a different title, subject, or resource type.</p>
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed bg-background px-6 py-14 text-center">
          <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-primary/10 text-primary"><FilePlus2 aria-hidden="true" className="size-6" /></span>
          <h3 className="mt-4 text-lg font-semibold">Your content library is empty</h3>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
            Add an HTTPS link to a video, set of notes, slides, or another learning resource.
          </p>
          <Button className="mt-5" onClick={openNewForm}><Plus aria-hidden="true" />Add resource</Button>
        </div>
      )}
    </>
  );
}
