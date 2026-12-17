-- frenchclasses live : tables, sécurité et temps réel
create table if not exists students (
  id uuid primary key default gen_random_uuid(),
  name text not null unique check (char_length(name) between 1 and 40),
  created_at timestamptz default now()
);
create table if not exists sessions (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  current jsonb,
  active boolean default true,
  created_at timestamptz default now()
);
create table if not exists joins (
  session_id uuid references sessions(id) on delete cascade,
  student_id uuid references students(id) on delete cascade,
  joined_at timestamptz default now(),
  primary key (session_id, student_id)
);
create table if not exists answers (
  id bigint generated always as identity primary key,
  session_id uuid references sessions(id) on delete cascade,
  student_id uuid references students(id) on delete cascade,
  bank text, qid text, question text, choice text, correct boolean,
  created_at timestamptz default now()
);

alter table students enable row level security;
alter table sessions enable row level security;
alter table joins enable row level security;
alter table answers enable row level security;

-- Élèves (sans compte) : voir les prénoms, créer leur profil, rejoindre, répondre.
create policy "students_read" on students for select to anon, authenticated using (true);
create policy "students_create" on students for insert to anon, authenticated with check (true);
create policy "students_edit_prof" on students for update to authenticated using (true);
create policy "students_delete_prof" on students for delete to authenticated using (true);

create policy "sessions_read" on sessions for select to anon, authenticated using (true);
create policy "sessions_prof" on sessions for all to authenticated using (true) with check (true);

create policy "joins_create" on joins for insert to anon, authenticated with check (true);
create policy "joins_read_prof" on joins for select to authenticated using (true);
create policy "joins_delete_prof" on joins for delete to authenticated using (true);

create policy "answers_create" on answers for insert to anon, authenticated with check (true);
create policy "answers_read_prof" on answers for select to authenticated using (true);
create policy "answers_delete_prof" on answers for delete to authenticated using (true);

-- Accès API (le projet n'expose pas les nouvelles tables automatiquement)
grant usage on schema public to anon, authenticated;
grant select, insert on students, sessions, joins, answers to anon;
grant select, insert, update, delete on students, sessions, joins, answers to authenticated;

-- Temps réel
alter publication supabase_realtime add table sessions, joins, answers;
