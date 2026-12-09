-- Campus Network — run this in the Supabase SQL editor before adding the two
-- NEXT_PUBLIC_* keys. Everything is scoped per signed-in student by RLS.
--
-- Safe to re-run: every statement is idempotent, and newer CHECK constraints are
-- added NOT VALID so an existing board with older rows still migrates.

create extension if not exists "pgcrypto";

-- Tables ---------------------------------------------------------------------

create table if not exists public.students (
  id uuid primary key references auth.users (id) on delete cascade,
  handle text not null unique check (handle ~ '^[a-z0-9][a-z0-9._-]{1,28}[a-z0-9]$'),
  name text not null check (char_length(btrim(name)) between 2 and 80),
  -- Kept for records only: SELECT on this column is revoked below.
  email text check (email is null or char_length(email) <= 160),
  college text not null default 'Visvesvaraya Technological University, Belagavi'
    check (char_length(college) between 3 and 120),
  bio text check (bio is null or char_length(bio) <= 400),
  can_help text[] not null default '{}' check (cardinality(can_help) <= 20),
  studies text[] not null default '{}' check (cardinality(studies) <= 20),
  upi_id text check (upi_id is null or upi_id ~ '^[a-z0-9][a-z0-9._-]{1,}@[a-z]{2,}$'),
  created_at timestamptz not null default now()
);

create table if not exists public.courses (
  code text primary key check (code ~ '^[A-Z0-9]{4,12}$'),
  title text not null check (char_length(title) between 3 and 120),
  department text not null check (char_length(department) between 2 and 40)
);

create table if not exists public.requests (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.students (id) on delete cascade,
  side text not null check (side in ('need', 'offer')),
  college text not null check (char_length(college) between 3 and 120),
  course_code text not null references public.courses (code),
  subject text not null check (char_length(btrim(subject)) between 8 and 140),
  pages integer not null default 1 check (pages between 0 and 500),
  deadline timestamptz not null,
  reward_type text not null check (reward_type in ('cash', 'upi', 'barter', 'free')),
  reward_amount integer check (reward_amount is null or reward_amount between 1 and 200000),
  barter_for text check (barter_for is null or char_length(barter_for) between 4 and 400),
  notes text check (notes is null or char_length(notes) <= 4000),
  attachments jsonb not null default '[]'::jsonb
    check (jsonb_typeof(attachments) = 'array' and jsonb_array_length(attachments) <= 3),
  online boolean not null default false,
  status text not null default 'open' check (status in ('open', 'claimed', 'done')),
  accepted_helper_id uuid references public.students (id) on delete set null,
  created_at timestamptz not null default now(),
  constraint requests_party_distinct check (accepted_helper_id is null or accepted_helper_id <> author_id)
);

create table if not exists public.claims (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.requests (id) on delete cascade,
  helper_id uuid not null references public.students (id) on delete cascade,
  message text check (message is null or char_length(message) <= 1000),
  status text not null default 'pending' check (status in ('pending', 'accepted', 'declined')),
  created_at timestamptz not null default now(),
  unique (request_id, helper_id)
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.requests (id) on delete cascade,
  sender_id uuid not null references public.students (id) on delete cascade,
  body text not null check (char_length(btrim(body)) between 1 and 4000),
  kind text not null default 'text' check (kind in ('text', 'upi')),
  meta jsonb,
  attachment jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.requests (id) on delete cascade,
  author_id uuid not null references public.students (id) on delete cascade,
  target_id uuid not null references public.students (id) on delete cascade,
  rating integer not null check (rating between 1 and 5),
  body text check (body is null or char_length(body) <= 1000),
  on_time boolean not null default true,
  created_at timestamptz not null default now(),
  unique (request_id, author_id, target_id),
  constraint reviews_not_self check (author_id <> target_id)
);

create table if not exists public.saved_searches (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students (id) on delete cascade,
  label text not null check (char_length(label) between 1 and 80),
  course_code text,
  college text,
  max_price integer check (max_price is null or max_price between 0 and 200000),
  created_at timestamptz not null default now()
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students (id) on delete cascade,
  kind text not null check (kind in ('claim', 'accepted', 'message', 'review', 'match')),
  body text not null check (char_length(body) between 1 and 240),
  href text not null check (href ~ '^/[A-Za-z0-9._~/-]*$'),
  read boolean not null default false,
  created_at timestamptz not null default now()
);

-- Existing projects: add the columns this version needs without losing data.
alter table public.students add column if not exists upi_id text;
alter table public.messages add column if not exists kind text not null default 'text';
alter table public.messages add column if not exists meta jsonb;
-- A photo shared inside the thread, e.g. a screenshot of the sender's own UPI QR.
alter table public.messages add column if not exists attachment jsonb;
alter table public.requests add column if not exists attachments jsonb not null default '[]'::jsonb;
alter table public.requests add column if not exists online boolean not null default false;
alter table public.requests drop constraint if exists requests_reward_type_check;
alter table public.requests add constraint requests_reward_type_check
  check (reward_type in ('cash', 'upi', 'barter', 'free'));

-- Length / shape guards added after the first release. NOT VALID skips old rows
-- but still checks every new insert.
do $$
begin
  alter table public.students add constraint students_handle_shape
    check (handle ~ '^[a-z0-9][a-z0-9._-]{1,28}[a-z0-9]$') not valid;
exception when duplicate_object then null; end $$;

do $$
begin
  alter table public.requests add constraint requests_subject_len
    check (char_length(btrim(subject)) between 8 and 140) not valid;
exception when duplicate_object then null; end $$;

do $$
begin
  alter table public.messages add constraint messages_body_len
    check (char_length(btrim(body)) between 1 and 4000) not valid;
exception when duplicate_object then null; end $$;

create index if not exists requests_deadline_idx on public.requests (deadline);
create index if not exists requests_college_idx on public.requests (college);
create index if not exists claims_request_idx on public.claims (request_id);
create index if not exists messages_request_idx on public.messages (request_id);
create index if not exists notifications_student_idx on public.notifications (student_id);

-- Helpers ---------------------------------------------------------------------

create or replace function public.is_signed_in()
returns boolean
language sql stable
set search_path = public, pg_temp
as $$ select auth.uid() is not null $$;

create or replace function public.is_request_participant(target_request uuid)
returns boolean
language sql stable
set search_path = public, pg_temp
as $$
  select exists (
    select 1
    from public.requests r
    where r.id = target_request
      and (r.author_id = auth.uid() or r.accepted_helper_id = auth.uid())
  )
$$;

-- A UPI ID is never part of the board. It is returned to the student who owns
-- it and to the other side of an accepted ticket, never to the whole campus.
create or replace function public.can_see_upi(target uuid)
returns boolean
language sql stable security definer
set search_path = public, pg_temp
as $$
  select target = auth.uid()
    or exists (
      select 1
      from public.requests r
      where r.accepted_helper_id is not null
        and (
          (r.author_id = auth.uid() and r.accepted_helper_id = target)
          or (r.author_id = target and r.accepted_helper_id = auth.uid())
        )
    )
$$;

create or replace function public.student_upi(target uuid)
returns text
language sql stable security definer
set search_path = public, pg_temp
as $$
  select case
    when public.can_see_upi(target)
      then (select s.upi_id from public.students s where s.id = target)
    else null
  end
$$;

revoke all on function public.can_see_upi(uuid) from public;
revoke all on function public.student_upi(uuid) from public;
grant execute on function public.student_upi(uuid) to authenticated;

-- Storage paths are `request_id/user_id/file`, so the folder names are the
-- authorisation check for a private thread photo.
create or replace function public.thread_participant(object_name text)
returns boolean
language plpgsql stable
set search_path = public, pg_temp
as $$
declare
  parts text[];
  target uuid;
begin
  parts := storage.foldername(object_name);
  if parts is null or array_length(parts, 1) < 2 then
    return false;
  end if;
  begin
    target := parts[1]::uuid;
  exception when others then
    return false;
  end;
  return public.is_request_participant(target) and parts[2] = auth.uid()::text;
end $$;

create or replace function public.thread_reader(object_name text)
returns boolean
language plpgsql stable
set search_path = public, pg_temp
as $$
declare
  parts text[];
  target uuid;
begin
  parts := storage.foldername(object_name);
  if parts is null or array_length(parts, 1) < 2 then
    return false;
  end if;
  begin
    target := parts[1]::uuid;
  exception when others then
    return false;
  end;
  return public.is_request_participant(target);
end $$;

-- Triggers --------------------------------------------------------------------

-- A ticket's identity and price are fixed at insert time. Otherwise a helper
-- (or the poster after the fact) could rewrite the deal, reassign the author or
-- move money.
create or replace function public.requests_guard()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  new.author_id := old.author_id;
  new.college := old.college;
  new.course_code := old.course_code;
  new.side := old.side;
  new.reward_type := old.reward_type;
  new.reward_amount := old.reward_amount;
  new.barter_for := old.barter_for;
  new.pages := old.pages;
  new.created_at := old.created_at;

  if old.status = 'done' and new.status <> 'done' then
    raise exception 'A settled ticket cannot be reopened.';
  end if;

  if new.accepted_helper_id is distinct from old.accepted_helper_id
     and new.accepted_helper_id is not null
     and not exists (
       select 1 from public.claims c
       where c.request_id = old.id
         and c.helper_id = new.accepted_helper_id
         and c.status = 'accepted'
     ) then
    raise exception 'Accept a raised hand before assigning a helper.';
  end if;

  return new;
end $$;

drop trigger if exists requests_guard on public.requests;
create trigger requests_guard before update on public.requests
  for each row execute function public.requests_guard();

-- A hand can only move once, and never to another ticket or helper.
create or replace function public.claims_guard()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  new.request_id := old.request_id;
  new.helper_id := old.helper_id;
  new.created_at := old.created_at;
  if old.status <> 'pending' and new.status is distinct from old.status then
    raise exception 'That hand has already been answered.';
  end if;
  return new;
end $$;

drop trigger if exists claims_guard on public.claims;
create trigger claims_guard before update on public.claims
  for each row execute function public.claims_guard();

-- Row level security -----------------------------------------------------------

alter table public.students enable row level security;
alter table public.courses enable row level security;
alter table public.requests enable row level security;
alter table public.claims enable row level security;
alter table public.messages enable row level security;
alter table public.reviews enable row level security;
alter table public.saved_searches enable row level security;
alter table public.notifications enable row level security;

-- Anonymous visitors get nothing at all.
revoke all on public.students, public.courses, public.requests, public.claims,
  public.messages, public.reviews, public.saved_searches, public.notifications
  from anon;

-- Email and UPI ID are private records, not board data.
--
-- A column-level REVOKE is silently ignored while the table-level SELECT grant
-- is still held, so the table grant is replaced with an explicit column grant
-- instead. RLS still decides which student rows are visible; this decides which
-- columns travel with them. INSERT/UPDATE/DELETE grants are untouched, and
-- public.student_upi() is SECURITY DEFINER, so it keeps reading upi_id for the
-- owner and the other side of an accepted ticket.
revoke select on public.students from authenticated;
grant select (id, handle, name, college, bio, can_help, studies, created_at)
  on public.students to authenticated;

drop policy if exists "students read" on public.students;
create policy "students read" on public.students
  for select to authenticated using (public.is_signed_in());

drop policy if exists "students insert self" on public.students;
create policy "students insert self" on public.students
  for insert to authenticated
  with check (
    id = auth.uid()
    and lower(coalesce(email, '')) = lower(coalesce(auth.jwt() ->> 'email', 'x'))
  );

drop policy if exists "students update self" on public.students;
create policy "students update self" on public.students
  for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

drop policy if exists "courses read" on public.courses;
create policy "courses read" on public.courses
  for select to authenticated using (public.is_signed_in());

drop policy if exists "requests read" on public.requests;
create policy "requests read" on public.requests
  for select to authenticated using (public.is_signed_in());

drop policy if exists "requests insert own" on public.requests;
create policy "requests insert own" on public.requests
  for insert to authenticated with check (author_id = auth.uid());

-- Only the poster can update their own ticket (accepting a hand, settling it).
drop policy if exists "requests update participant" on public.requests;
drop policy if exists "requests update own" on public.requests;
create policy "requests update own" on public.requests
  for update to authenticated
  using (author_id = auth.uid())
  with check (author_id = auth.uid());

drop policy if exists "claims read" on public.claims;
create policy "claims read" on public.claims
  for select to authenticated using (public.is_signed_in());

drop policy if exists "claims insert own" on public.claims;
create policy "claims insert own" on public.claims
  for insert to authenticated
  with check (
    helper_id = auth.uid()
    and exists (
      select 1 from public.requests r
      where r.id = request_id
        and r.author_id <> auth.uid()
        and r.status = 'open'
    )
  );

-- A helper cannot accept their own hand.
drop policy if exists "claims update participant" on public.claims;
drop policy if exists "claims update by poster" on public.claims;
create policy "claims update by poster" on public.claims
  for update to authenticated
  using (exists (
    select 1 from public.requests r where r.id = request_id and r.author_id = auth.uid()
  ))
  with check (exists (
    select 1 from public.requests r where r.id = request_id and r.author_id = auth.uid()
  ));

drop policy if exists "messages read participant" on public.messages;
create policy "messages read participant" on public.messages
  for select to authenticated using (public.is_request_participant(request_id));

drop policy if exists "messages insert participant" on public.messages;
create policy "messages insert participant" on public.messages
  for insert to authenticated
  with check (sender_id = auth.uid() and public.is_request_participant(request_id));

drop policy if exists "reviews read" on public.reviews;
create policy "reviews read" on public.reviews
  for select to authenticated using (public.is_signed_in());

-- You may only review the counterpart on a ticket you were part of.
drop policy if exists "reviews insert participant" on public.reviews;
create policy "reviews insert participant" on public.reviews
  for insert to authenticated
  with check (
    author_id = auth.uid()
    and target_id <> author_id
    and exists (
      select 1 from public.requests r
      where r.id = request_id
        and (
          (r.author_id = auth.uid() and r.accepted_helper_id = target_id)
          or (r.accepted_helper_id = auth.uid() and r.author_id = target_id)
        )
    )
  );

drop policy if exists "saved searches own" on public.saved_searches;
create policy "saved searches own" on public.saved_searches
  for all to authenticated
  using (student_id = auth.uid()) with check (student_id = auth.uid());

drop policy if exists "notifications own" on public.notifications;
create policy "notifications own" on public.notifications
  for select to authenticated using (student_id = auth.uid());

drop policy if exists "notifications update own" on public.notifications;
create policy "notifications update own" on public.notifications
  for update to authenticated
  using (student_id = auth.uid()) with check (student_id = auth.uid());

-- A notification can only be written for yourself or for someone you share a
-- ticket with. Stops the table being used to spam strangers.
drop policy if exists "notifications insert related" on public.notifications;
create policy "notifications insert related" on public.notifications
  for insert to authenticated
  with check (
    student_id = auth.uid()
    or exists (
      select 1 from public.requests r
      where (r.author_id = auth.uid() or r.accepted_helper_id = auth.uid())
        and (r.author_id = student_id or r.accepted_helper_id = student_id)
    )
  );

drop policy if exists "notifications delete own" on public.notifications;
create policy "notifications delete own" on public.notifications
  for delete to authenticated using (student_id = auth.uid());

-- Realtime for the chat and the hands raised on your doubts ---------------------

do $$
begin
  alter publication supabase_realtime add table public.messages;
exception
  when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.claims;
exception
  when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.notifications;
exception
  when duplicate_object then null;
end $$;

-- Storage ---------------------------------------------------------------------
-- notes: question papers on a ticket — private, readable through a one-hour
-- signed URL, own-folder write, 8 MB, photos and PDFs only.
-- threads: QR screenshots shared in a private thread — private, readable only
-- by the two participants, resolved to a signed URL in the app.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('notes', 'notes', false, 8388608,
        array['image/jpeg', 'image/png', 'image/webp', 'application/pdf'])
on conflict (id) do update set
  public = false,
  file_size_limit = 8388608,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('threads', 'threads', false, 8388608,
        array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set
  public = false,
  file_size_limit = 8388608,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

drop policy if exists "notes upload own folder" on storage.objects;
create policy "notes upload own folder" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'notes' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "notes read" on storage.objects;
create policy "notes read" on storage.objects
  for select to authenticated using (bucket_id = 'notes');

drop policy if exists "notes update own folder" on storage.objects;
create policy "notes update own folder" on storage.objects
  for update to authenticated
  using (bucket_id = 'notes' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "notes delete own folder" on storage.objects;
create policy "notes delete own folder" on storage.objects
  for delete to authenticated
  using (bucket_id = 'notes' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "thread photo insert participant" on storage.objects;
create policy "thread photo insert participant" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'threads' and public.thread_participant(name));

drop policy if exists "thread photo read participant" on storage.objects;
create policy "thread photo read participant" on storage.objects
  for select to authenticated
  using (bucket_id = 'threads' and public.thread_reader(name));

drop policy if exists "thread photo delete participant" on storage.objects;
create policy "thread photo delete participant" on storage.objects
  for delete to authenticated
  using (bucket_id = 'threads' and public.thread_participant(name));

-- Courses ---------------------------------------------------------------------
-- Generated from lib/site.ts: VTU Belagavi B.E. 2022 scheme (CSE stream,
-- vtu.ac.in). Keep this list in step with COURSES in lib/site.ts.

insert into public.courses (code, title, department) values
  ('BMATS101', 'Mathematics-I for CSE Stream', 'Mathematics'),
  ('BPHYS102', 'Applied Physics for CSE Stream', 'Physics'),
  ('BCHES102', 'Applied Chemistry for CSE Stream', 'Science'),
  ('BPOPS103', 'Principles of Programming Using C', 'Computer Science'),
  ('BCEDK103', 'Computer-Aided Engineering Drawing', 'Engineering'),
  ('BESCK104A', 'Introduction to Civil Engineering', 'Engineering'),
  ('BESCK104B', 'Introduction to Electrical Engineering', 'Engineering'),
  ('BESCK104C', 'Introduction to Electronics Communication', 'Engineering'),
  ('BESCK104D', 'Introduction to Mechanical Engineering', 'Engineering'),
  ('BESCK104E', 'Introduction to C Programming', 'Engineering'),
  ('BETCK105A', 'Smart Materials and Systems', 'Engineering'),
  ('BETCK105B', 'Green Buildings', 'Engineering'),
  ('BETCK105C', 'Introduction to Nano Technology', 'Engineering'),
  ('BETCK105D', 'Introduction to Sustainable Engineering', 'Engineering'),
  ('BETCK105E', 'Renewable Energy Sources', 'Engineering'),
  ('BETCK105F', 'Waste Management', 'Engineering'),
  ('BETCK105G', 'Emerging Applications of Biosensors', 'Engineering'),
  ('BETCK105H', 'Introduction to Internet of Things (IoT)', 'Engineering'),
  ('BETCK105I', 'Introduction to Cyber Security', 'Engineering'),
  ('BETCK105J', 'Introduction to Embedded System', 'Engineering'),
  ('BPLCK105A', 'Introduction to Web Programming', 'Computer Science'),
  ('BPLCK105B', 'Introduction to Python Programming', 'Computer Science'),
  ('BPLCK105C', 'Basics of Java Programming', 'Computer Science'),
  ('BPLCK105D', 'Introduction to C++ Programming', 'Computer Science'),
  ('BENGK106', 'Communicative English', 'Humanities'),
  ('BPWSK106', 'Professional Writing Skills in English', 'Humanities'),
  ('BKSKK107', 'Samskrutika Kannada', 'Humanities'),
  ('BKBKK107', 'Balake Kannada', 'Humanities'),
  ('BICOK107', 'Indian Constitution', 'Humanities'),
  ('BIDTK158', 'Innovation and Design Thinking', 'Management'),
  ('BSFHK158', 'Scientific Foundations of Health', 'Science'),
  ('BMATS201', 'Mathematics-II for CSE Stream', 'Mathematics'),
  ('BPHYS202', 'Applied Physics for CSE Stream', 'Physics'),
  ('BCHES202', 'Applied Chemistry for CSE Stream', 'Science'),
  ('BPOPS203', 'Principles of Programming Using C', 'Computer Science'),
  ('BCEDK203', 'Computer-Aided Engineering Drawing', 'Engineering'),
  ('BESCK204A', 'Introduction to Civil Engineering', 'Engineering'),
  ('BESCK204B', 'Introduction to Electrical Engineering', 'Engineering'),
  ('BESCK204C', 'Introduction to Electronics Communication', 'Engineering'),
  ('BESCK204D', 'Introduction to Mechanical Engineering', 'Engineering'),
  ('BESCK204E', 'Introduction to C Programming', 'Engineering'),
  ('BETCK205A', 'Smart Materials and Systems', 'Engineering'),
  ('BETCK205B', 'Green Buildings', 'Engineering'),
  ('BETCK205C', 'Introduction to Nano Technology', 'Engineering'),
  ('BETCK205D', 'Introduction to Sustainable Engineering', 'Engineering'),
  ('BETCK205E', 'Renewable Energy Sources', 'Engineering'),
  ('BETCK205F', 'Waste Management', 'Engineering'),
  ('BETCK205G', 'Emerging Applications of Biosensors', 'Engineering'),
  ('BETCK205H', 'Introduction to Internet of Things (IoT)', 'Engineering'),
  ('BETCK205I', 'Introduction to Cyber Security', 'Engineering'),
  ('BETCK205J', 'Introduction to Embedded System', 'Engineering'),
  ('BPLCK205A', 'Introduction to Web Programming', 'Computer Science'),
  ('BPLCK205B', 'Introduction to Python Programming', 'Computer Science'),
  ('BPLCK205C', 'Basics of Java Programming', 'Computer Science'),
  ('BPLCK205D', 'Introduction to C++ Programming', 'Computer Science'),
  ('BENGK206', 'Communicative English', 'Humanities'),
  ('BPWSK206', 'Professional Writing Skills in English', 'Humanities'),
  ('BKSKK207', 'Samskrutika Kannada', 'Humanities'),
  ('BKBKK207', 'Balake Kannada', 'Humanities'),
  ('BICOK207', 'Indian Constitution', 'Humanities'),
  ('BIDTK258', 'Innovation and Design Thinking', 'Management'),
  ('BSFHK258', 'Scientific Foundations of Health', 'Science'),
  ('BCS301', 'Mathematics for Computer Science', 'Mathematics'),
  ('BCS302', 'Digital Design & Computer Organization', 'Computer Science'),
  ('BCS303', 'Operating Systems', 'Computer Science'),
  ('BCS304', 'Data Structures and Applications', 'Computer Science'),
  ('BCSL305', 'Data Structures Lab', 'Computer Science'),
  ('BCS306A', 'Object Oriented Programming with Java', 'Computer Science'),
  ('BCS306B', 'Object Oriented Programming with C++', 'Computer Science'),
  ('BSCK307', 'Social Connect and Responsibility', 'Management'),
  ('BCSL358A', 'Data analytics with Excel', 'Computer Science'),
  ('BCSL358B', 'R Programming', 'Computer Science'),
  ('BCSL358C', 'Project Management with Git', 'Computer Science'),
  ('BCSL358D', 'Data Visualization with Python', 'Computer Science'),
  ('BCS401', 'Analysis & Design of Algorithms', 'Computer Science'),
  ('BCS402', 'Microcontrollers', 'Computer Science'),
  ('BCS403', 'Database Management Systems', 'Computer Science'),
  ('BCSL404', 'Analysis & Design of Algorithms Lab', 'Computer Science'),
  ('BCS405A', 'Discrete Mathematical Structures', 'Mathematics'),
  ('BCS405B', 'Graph Theory', 'Mathematics'),
  ('BCS405C', 'Optimization Technique', 'Mathematics'),
  ('BCS405D', 'Linear Algebra', 'Mathematics'),
  ('BCS456A', 'Green IT and Sustainability', 'Computer Science'),
  ('BCS456B', 'Capacity Planning for IT', 'Computer Science'),
  ('BCS456C', 'UI/UX', 'Computer Science'),
  ('BCSL456D', 'Technical writing using LATEX', 'Computer Science'),
  ('BBOC407', 'Biology for Computer Engineers', 'Science'),
  ('BUHK408', 'Universal human values course', 'Management'),
  ('BCS501', 'Software Engineering & Project Management', 'Computer Science'),
  ('BCS502', 'Computer Networks', 'Computer Science'),
  ('BCS503', 'Theory of Computation', 'Computer Science'),
  ('BCSL504', 'Web Technology Lab', 'Computer Science'),
  ('BCS515A', 'Computer Graphics', 'Computer Science'),
  ('BCS515B', 'Artificial Intelligence', 'Computer Science'),
  ('BCS515C', 'Unix System Programming', 'Computer Science'),
  ('BCS515D', 'Distributed Systems', 'Computer Science'),
  ('BCS586', 'Mini Project', 'Computer Science'),
  ('BRMK557', 'Research Methodology and IPR', 'Management'),
  ('BCS508', 'Environmental Studies and E-waste Management', 'Science'),
  ('BCS601', 'Cloud Computing (Open Stack /Google)', 'Computer Science'),
  ('BCS602', 'Machine Learning', 'Computer Science'),
  ('BCS613A', 'Blockchain Technology', 'Computer Science'),
  ('BCS613B', 'Computer Vision', 'Computer Science'),
  ('BCS613C', 'Compiler Design', 'Computer Science'),
  ('BCS613D', 'Advanced Java', 'Computer Science'),
  ('BCS685', 'Project Phase I', 'Computer Science'),
  ('BCSL606', 'Machine Learning lab', 'Computer Science'),
  ('BCS654A', 'Introduction to Data Structures', 'Computer Science'),
  ('BCS654B', 'Fundamentals of Operating Systems', 'Computer Science'),
  ('BIS654C', 'Mobile Application Development', 'Computer Science'),
  ('BAI654D', 'Introduction to Artificial Intelligence', 'Computer Science'),
  ('BISL657A', 'Tosca – Automated Software testing', 'Computer Science'),
  ('BCSL657B', 'React', 'Computer Science'),
  ('BAIL657C', 'Generative AI', 'Computer Science'),
  ('BCSL657D', 'Devops', 'Computer Science'),
  ('BIKS609', 'Indian Knowledge System', 'Management'),
  ('BCS701', 'Internet of Things', 'Computer Science'),
  ('BCS702', 'Parallel Computing', 'Computer Science'),
  ('BCS703', 'Cryptography & Network Security', 'Computer Science'),
  ('BCS714A', 'Deep Learning', 'Computer Science'),
  ('BCS714B', 'Natural Language Processing', 'Computer Science'),
  ('BCS714D', 'Big Data Analytics', 'Computer Science'),
  ('BAD714D', 'Social Network Analysis', 'Computer Science'),
  ('BCS755A', 'Introduction to DBMS', 'Computer Science'),
  ('BCS755B', 'Introduction to Algorithms', 'Computer Science'),
  ('BCS755C', 'Software Engineering', 'Computer Science'),
  ('BCS786', 'Major Project Phase-II', 'Computer Science'),
  ('BCS803', 'Internship (Industry/Research)', 'Computer Science')
on conflict (code) do nothing;
