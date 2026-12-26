"use client";

import type { ChangeEvent, ReactNode } from "react";
import Link from "next/link";
import { ImagePlus, Stethoscope } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

export function ProfilePageFrame({
  role,
  children,
}: {
  role: "Student" | "Tutorial master";
  children: ReactNode;
}) {
  const homeHref = role === "Student" ? "/student" : "/tutor";

  return (
    <main className="min-h-dvh bg-background">
      <header className="border-b border-border/70 bg-card/90">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <span className="grid size-9 place-items-center rounded-xl bg-primary text-primary-foreground">
              <Stethoscope aria-hidden="true" className="size-5" />
            </span>
            <span className="text-lg font-semibold tracking-tight">College</span>
          </Link>
          <Button asChild variant="ghost" size="sm">
            <Link href={homeHref}>Back to {role.toLowerCase()} space</Link>
          </Button>
        </div>
      </header>
      {children}
    </main>
  );
}

export function ProfileAvatar({
  src,
  initials,
  size = "size-24",
}: {
  src?: string;
  initials: string;
  size?: string;
}) {
  return (
    <div
      role="img"
      className={`grid ${size} shrink-0 place-items-center overflow-hidden rounded-full bg-accent text-2xl font-semibold text-primary`}
      aria-label="Profile photo"
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" className="size-full object-cover" />
      ) : (
        initials || "?"
      )}
    </div>
  );
}

export function ProfileSection({
  title,
  description,
  children,
  id,
}: {
  title: string;
  description?: string;
  children: ReactNode;
  id?: string;
}) {
  return (
    <section
      id={id}
      className="scroll-mt-24 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-7"
    >
      <div className="mb-5">
        <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
        {description ? (
          <p className="mt-1 text-sm leading-6 text-muted-foreground">
            {description}
          </p>
        ) : null}
      </div>
      {children}
    </section>
  );
}

export function ProfileField({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  children: ReactNode;
}) {
  const errorId = `${id}-error`;

  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {error ? (
        <p id={errorId} role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function ProfileChoices({
  label,
  options,
  selected,
  onToggle,
  error,
}: {
  label: string;
  options: readonly { id: string; label: string }[];
  selected: string[];
  onToggle: (id: string) => void;
  error?: string;
}) {
  return (
    <fieldset>
      <legend className="mb-3 text-sm font-medium">{label}</legend>
      <div className="grid gap-2 sm:grid-cols-2">
        {options.map((option) => {
          const checked = selected.includes(option.id);
          return (
            <button
              key={option.id}
              type="button"
              role="checkbox"
              aria-checked={checked}
              className="flex min-h-11 items-center justify-between rounded-xl border border-border bg-background px-3 py-2 text-left text-sm transition-colors hover:border-primary/40 aria-checked:border-primary aria-checked:bg-accent/60"
              onClick={() => onToggle(option.id)}
            >
              {option.label}
              <span className="ml-3 grid size-5 shrink-0 place-items-center rounded border border-input bg-card text-primary">
                {checked ? <span aria-hidden="true">✓</span> : null}
              </span>
            </button>
          );
        })}
      </div>
      {error ? (
        <p role="alert" className="mt-2 text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}

export function ProfilePhotoField({
  value,
  onChange,
  onError,
}: {
  value: string;
  onChange: (value: string) => void;
  onError: (message: string | null) => void;
}) {
  function readPhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    onError(null);
    if (!file) {
      return;
    }

    if (!file.type.startsWith("image/")) {
      onError("Choose an image file.");
      event.currentTarget.value = "";
      return;
    }

    if (file.size > 1024 * 1024) {
      onError("Choose an image smaller than 1 MB.");
      event.currentTarget.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        onChange(reader.result);
      } else {
        onError("The selected image could not be read.");
      }
    };
    reader.onerror = () => onError("The selected image could not be read.");
    reader.readAsDataURL(file);
  }

  return (
    <div className="flex flex-wrap items-center gap-4">
      <label
        htmlFor="profile-photo-upload"
        className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-md border border-input bg-card px-3 text-sm font-medium transition-colors hover:bg-accent"
      >
        <ImagePlus aria-hidden="true" className="size-4" />
        {value ? "Change photo" : "Add profile photo"}
      </label>
      <input
        id="profile-photo-upload"
        type="file"
        accept="image/*"
        className="sr-only"
        onChange={readPhoto}
      />
      <p className="text-xs text-muted-foreground">
        Stored in this browser session; not uploaded.
      </p>
    </div>
  );
}

export function ProfileNotice({
  children,
  tone = "info",
}: {
  children: ReactNode;
  tone?: "info" | "error" | "success";
}) {
  const styles = {
    info: "border-border bg-muted/60 text-muted-foreground",
    error: "border-destructive/30 bg-destructive/10 text-destructive",
    success: "border-primary/20 bg-accent/60 text-secondary-foreground",
  };

  return (
    <p
      role={tone === "error" ? "alert" : "status"}
      className={`rounded-xl border p-4 text-sm leading-6 ${styles[tone]}`}
    >
      {children}
    </p>
  );
}
