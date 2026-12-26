create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role text not null check (role in ('student', 'tutorial_master')),
  full_name text not null check (length(trim(full_name)) >= 2),
  display_name text not null default '',
  onboarding_completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.student_profiles (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  preferred_name text not null default '',
  phone text not null default '',
  school_id text,
  academic_level text check (academic_level is null or academic_level in ('100L', '200L', '300L', '400L', '500L', '600L')),
  learning_interests text[] not null default '{}',
  preferred_subjects text[] not null default '{}',
  help_subjects text[] not null default '{}',
  learning_formats text[] not null default '{}',
  introduction text not null default '',
  updated_at timestamptz not null default now()
);

create table public.tutorial_master_profiles (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  phone text not null default '',
  professional_title text not null default '',
  occupation text not null default '',
  other_occupation text not null default '',
  institution_attended text not null default '',
  affiliation text not null default '',
  graduation_year text not null default '',
  professional_interests text[] not null default '{}',
  subjects text[] not null default '{}',
  other_subjects text not null default '',
  academic_levels text[] not null default '{}',
  teaching_formats text[] not null default '{}',
  teaching_experience text not null default '',
  headline text not null default '',
  biography text not null default '',
  teaching_approach text not null default '',
  languages text not null default '',
  target_audiences text[] not null default '{}',
  teaching_links jsonb not null default '{}'::jsonb check (jsonb_typeof(teaching_links) = 'object'),
  qualification text not null default '',
  qualification_institution text not null default '',
  qualification_year text not null default '',
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.student_profiles enable row level security;
alter table public.tutorial_master_profiles enable row level security;

grant select, insert, update on public.profiles to authenticated;
grant select, insert, update on public.student_profiles to authenticated;
grant select, insert, update on public.tutorial_master_profiles to authenticated;
revoke all on public.profiles from anon;
revoke all on public.student_profiles from anon;
revoke all on public.tutorial_master_profiles from anon;

create policy "Users read their own profile"
  on public.profiles for select to authenticated
  using (id = (select auth.uid()));

create policy "Users create their own declared profile"
  on public.profiles for insert to authenticated
  with check (
    id = (select auth.uid())
    and role = ((select auth.jwt()) -> 'user_metadata' ->> 'role')
  );

create policy "Users update their own declared profile"
  on public.profiles for update to authenticated
  using (id = (select auth.uid()))
  with check (
    id = (select auth.uid())
    and role = ((select auth.jwt()) -> 'user_metadata' ->> 'role')
  );

create policy "Students manage their own student profile"
  on public.student_profiles for all to authenticated
  using (
    user_id = (select auth.uid())
    and exists (
      select 1 from public.profiles
      where profiles.id = student_profiles.user_id
        and profiles.role = 'student'
    )
  )
  with check (
    user_id = (select auth.uid())
    and exists (
      select 1 from public.profiles
      where profiles.id = student_profiles.user_id
        and profiles.role = 'student'
    )
  );

create policy "Tutorial masters manage their own educator profile"
  on public.tutorial_master_profiles for all to authenticated
  using (
    user_id = (select auth.uid())
    and exists (
      select 1 from public.profiles
      where profiles.id = tutorial_master_profiles.user_id
        and profiles.role = 'tutorial_master'
    )
  )
  with check (
    user_id = (select auth.uid())
    and exists (
      select 1 from public.profiles
      where profiles.id = tutorial_master_profiles.user_id
        and profiles.role = 'tutorial_master'
    )
  );
