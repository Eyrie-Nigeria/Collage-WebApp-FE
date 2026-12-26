# College

College is a medical education platform connecting Nigerian medical students
with tutorial masters. It uses Next.js 16 App Router, React 19, TypeScript, and
Tailwind CSS 4.

## Architecture

```text
src/
  app/                 Route composition, layouts, and route groups
    (marketing)/       Public pages and shared public layout
    (auth)/            Sign-in and account routes
    (student)/         Student dashboard routes
    (tutor)/           Tutorial master dashboard routes
    (admin)/           Platform administration routes
  components/
    layout/            Shared layout primitives such as Container
    marketing/         Public-site navigation and footer
    providers/         Client providers mounted only where needed
    ui/                shadcn/ui primitives
  features/            Domain modules, organized by product feature
    community/         Public discovery, school and level communities, and feed UI
      data/            Shared school/level records
    registration/      In-page role-first account and onboarding flow
    onboarding/        Student profile schemas and legacy onboarding services
    tutor-dashboard/   Educator workspace, course drafts, and resource links
  lib/
    supabase/          Browser, server, and session-refresh clients
    utils.ts           Shared Tailwind class utility
  types/               Shared application types
```

Keep route files focused on composition and metadata. Put feature-specific UI,
schemas, hooks, and data access under `features/<feature>`. Promote components
to `components/` only when they are shared across features. Server-only data
access and integrations belong in `lib/`; return minimal DTOs from server
boundaries and enforce authorization close to the data.

## Routing and rendering

Route groups organize marketing, authentication, student, tutor, and admin
experiences without adding URL segments. Keep pages and layouts as Server
Components by default. Use Client Components for browser APIs, event handling,
and client-side state. TanStack Query is scoped to the signed-in experiences;
prefer server data access for content that does not need client caching.

The Next.js 16 `src/proxy.ts` refreshes Supabase sessions for dashboard routes.
It is not an authorization boundary: verify identity and permissions in
server-side data access and mutations, and use Supabase Row Level Security for
database access.

## Community experience

The public `/community` route allows visitors to explore the school catalog,
academic levels, learning subjects, and community guidelines. No public
discussion records or persistent community mutation service are configured,
so no sample posts or local-only reactions are shown. Supabase session
detection uses the existing browser client when configured; posting and
personalized school/level membership remain unavailable until profile and
community persistence are connected.

## Registration and onboarding

The primary registration experience is an in-page College flow opened by the
landing CTAs and header/footer join controls. It supports Medical Student and
Tutorial Master roles, real Supabase email/password account creation, and
role-specific profile setup. Legacy `/sign-up`, `/onboarding`, and
`/tutorial-master/onboarding` URLs redirect into this flow for compatibility.

When Supabase is configured and the registration migration has been applied,
own-profile progress is saved in `profiles`, `student_profiles`, and
`tutorial_master_profiles`. Row Level Security limits access to the
authenticated owner. Email confirmation resumes incomplete onboarding through
the authentication callback. Redirect destinations are validated before use.

Profile photos and educator credential uploads are not yet backed by
Supabase Storage. Until those integrations exist, do not present uploads or
verification as completed storage or credential review features.

## Profile management

Students can view and update their profile at `/student/profile`; tutorial
masters can manage educator details at `/tutor/profile`. The landing
registration flow persists role-specific onboarding rows through Supabase
when the migration is applied. Some existing profile editor services may still
use browser session storage until they are migrated to read and write the new
private profile tables. There is not yet a profile photo upload or educator
verification process.

Public profile routes are `/students/[username]` and
`/tutorial-masters/[username]`. Their DTO schemas allow only explicitly public
fields; they never read from private browser session profiles. Public profile
records, visibility controls, and published teaching content are not backed by
a database yet, so usernames currently resolve to not-found rather than
exposing unapproved profile data.

## Tutor workspace

Tutorial masters who sign in with the `tutorial_master` user-metadata role can
open `/tutor`. The workspace includes course drafting and outlines, a library
of secure external resource links, account settings, and entry points to the
existing profile and community routes. Drafts are scoped to the Supabase user
ID in browser `sessionStorage` and are not synced to College or other devices.
No course, enrollment, content-upload, moderation, analytics, or tutor-question
backend is configured. For that reason, publishing, file uploads, learner
counts, and saved replies are not offered.

The route checks sign-in and the metadata role for navigation, but user
metadata is not a trusted authorization source. Do not treat this UI check as
backend access control; a trusted role model and server-side authorization
with database policies are required before storing or exposing tutor data.

## Supabase setup

Copy `.env.example` to `.env.local` and set the project URL and publishable
key before using dashboard routes. Do not expose service-role keys to the
browser or commit local environment files.

Authentication uses Supabase Auth through the existing SSR/browser clients.
Configure `/auth/callback` and `/reset-password/update` as allowed redirect
URLs in Supabase. Email/password sign-in, role selection during registration,
and password recovery are implemented; OAuth providers are not configured.
Roles are stored as auth user metadata for routing only and are not an
authorization boundary.

## Conventions

- Use lowercase kebab-case URL segments and Next.js file conventions
  (`page.tsx`, `layout.tsx`, `loading.tsx`, `route.ts`).
- Use kebab-case component filenames and PascalCase component exports.
- Name hooks with the `use` prefix. Colocate feature hooks, schemas, and
  services with the feature that owns them.
- Keep shared types in `src/types`; feature-specific types stay with the
  feature.
- Use `@/*` for imports from `src`.
- Use semantic tokens from `src/app/globals.css` instead of duplicating
  palette values.
- Add shadcn/ui primitives as needed; `components.json` configures the
  existing Tailwind 4 and path aliases.

## Development

```bash
npm run dev
npm run lint
npm run build
```
