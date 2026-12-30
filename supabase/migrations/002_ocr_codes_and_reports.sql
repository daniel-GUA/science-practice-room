-- OCR science practice room, moved to the project the AQA and UTME rooms use ("sciencetests").
-- Students sign in with a code the teacher makes. Their work is saved here, and they send reports the teacher reads.
-- Teachers are the emails already in aqa_teachers. Students never touch the tables: they go through the functions below.
create table public.spr_students (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 60),
  code_hash text not null unique,
  active boolean not null default true,
  rev int not null default 0,
  state jsonb not null default '{}'::jsonb,
  stats jsonb not null default '{}'::jsonb,
  seen_at timestamptz,
  saved_at timestamptz,
  created_at timestamptz not null default now()
);
create table public.spr_reports (
  student_id uuid not null references public.spr_students on delete cascade,
  day date not null,
  sent_at timestamptz not null default now(),
  note text not null default '' check (char_length(note) <= 1500),
  text text not null default '' check (char_length(text) <= 4000),
  stats jsonb not null default '{}'::jsonb,
  read_at timestamptz,
  primary key (student_id, day)
);
create table public.spr_class_questions (
  id uuid primary key default gen_random_uuid(),
  topic text not null check (char_length(topic) <= 8),
  type text not null check (type in ('mcq', 'written')),
  text text not null check (char_length(text) <= 6000),
  img text check (img is null or char_length(img) <= 300),
  opts jsonb, why jsonb,
  ans text check (ans is null or ans in ('A','B','C','D')),
  marks int check (marks is null or marks between 1 and 12),
  scheme text check (scheme is null or char_length(scheme) <= 8000),
  levels text check (levels is null or char_length(levels) <= 4000),
  created_at timestamptz not null default now()
);
alter table public.spr_students enable row level security;
alter table public.spr_reports enable row level security;
alter table public.spr_class_questions enable row level security;
create policy "spr students read by teachers" on public.spr_students for select to authenticated using ((select public.aqa_is_teacher()));
create policy "spr students edited by teachers" on public.spr_students for update to authenticated using ((select public.aqa_is_teacher())) with check ((select public.aqa_is_teacher()));
create policy "spr reports read by teachers" on public.spr_reports for select to authenticated using ((select public.aqa_is_teacher()));
create policy "spr reports marked by teachers" on public.spr_reports for update to authenticated using ((select public.aqa_is_teacher())) with check ((select public.aqa_is_teacher()));
create policy "spr questions readable by everyone" on public.spr_class_questions for select to anon, authenticated using (true);
create policy "spr questions added by teachers" on public.spr_class_questions for insert to authenticated with check ((select public.aqa_is_teacher()));
create policy "spr questions edited by teachers" on public.spr_class_questions for update to authenticated using ((select public.aqa_is_teacher())) with check ((select public.aqa_is_teacher()));
create policy "spr questions deleted by teachers" on public.spr_class_questions for delete to authenticated using ((select public.aqa_is_teacher()));

create or replace function public.spr_hash(p text) returns text language sql immutable set search_path = '' as $$
  select encode(sha256(convert_to('spr:' || upper(regexp_replace(coalesce(p, ''), '[^0-9A-Za-z]', '', 'g')), 'utf8')), 'hex');
$$;
-- internal: which student does this code belong to?
create or replace function public.spr_who(p_code text) returns uuid language plpgsql stable security definer set search_path = '' as $$
declare v uuid;
begin
  select id into v from public.spr_students where code_hash = public.spr_hash(p_code) and active;
  if v is null then raise exception 'bad_code'; end if;
  return v;
end; $$;
revoke all on function public.spr_who(text) from public, anon, authenticated;

-- teacher: add a student or give a student a new code. The code is shown once; only its hash is stored.
create or replace function public.spr_new_code(p_name text, p_student uuid default null) returns text language plpgsql security definer set search_path = '' as $$
declare c text := upper(left(replace(gen_random_uuid()::text, '-', ''), 12));
begin
  if not public.aqa_is_teacher() then raise exception 'not_teacher'; end if;
  if p_student is null then
    insert into public.spr_students (name, code_hash) values (left(trim(p_name), 60), public.spr_hash(c));
  else
    update public.spr_students set code_hash = public.spr_hash(c) where id = p_student;
    if not found then raise exception 'no_student'; end if;
  end if;
  return left(c, 4) || '-' || substr(c, 5, 4) || '-' || right(c, 4);
end; $$;
revoke all on function public.spr_new_code(text, uuid) from public, anon;
grant execute on function public.spr_new_code(text, uuid) to authenticated;

-- student: open the site
create or replace function public.spr_me(p_code text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare s uuid := public.spr_who(p_code);
begin
  update public.spr_students set seen_at = now() where id = s;
  return (select jsonb_build_object('id', id, 'name', name, 'rev', rev, 'state', state,
    'reports', coalesce((select jsonb_agg(jsonb_build_object('day', r.day, 'sent', r.sent_at, 'note', r.note, 'read', r.read_at is not null) order by r.day desc)
      from (select * from public.spr_reports where student_id = s order by day desc limit 12) r), '[]'::jsonb))
    from public.spr_students where id = s);
end; $$;

-- student: save work. p_rev must be the version this device last saw, so two devices never wipe each other's work.
create or replace function public.spr_save(p_code text, p_rev int, p_state jsonb, p_stats jsonb) returns int language plpgsql security definer set search_path = '' as $$
declare s uuid := public.spr_who(p_code); v int;
begin
  if p_state is null or jsonb_typeof(p_state) <> 'object' or octet_length(p_state::text) > 1500000 or octet_length(coalesce(p_stats, '{}'::jsonb)::text) > 40000 then raise exception 'too_big'; end if;
  update public.spr_students set state = p_state, stats = coalesce(p_stats, '{}'::jsonb), rev = rev + 1, saved_at = now(), seen_at = now()
    where id = s and rev = p_rev returning rev into v;
  if v is null then raise exception 'conflict'; end if;
  return v;
end; $$;

-- student: send a report. One a day: sending again the same day replaces it and marks it unread.
create or replace function public.spr_send_report(p_code text, p_note text, p_text text, p_stats jsonb) returns void language plpgsql security definer set search_path = '' as $$
declare s uuid := public.spr_who(p_code);
begin
  if octet_length(coalesce(p_stats, '{}'::jsonb)::text) > 40000 then raise exception 'too_big'; end if;
  insert into public.spr_reports (student_id, day, note, text, stats)
  values (s, (now() at time zone 'Europe/London')::date, left(trim(coalesce(p_note, '')), 1500), left(coalesce(p_text, ''), 4000), coalesce(p_stats, '{}'::jsonb))
  on conflict (student_id, day) do update set note = excluded.note, text = excluded.text, stats = excluded.stats, sent_at = now(), read_at = null;
end; $$;
revoke all on function public.spr_me(text), public.spr_save(text, int, jsonb, jsonb), public.spr_send_report(text, text, text, jsonb) from public;
grant execute on function public.spr_me(text), public.spr_save(text, int, jsonb, jsonb), public.spr_send_report(text, text, text, jsonb) to anon, authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('spr-images', 'spr-images', true, 5242880, array['image/png','image/jpeg','image/gif','image/webp']);
create policy "spr images uploaded by teachers" on storage.objects for insert to authenticated with check (bucket_id = 'spr-images' and (select public.aqa_is_teacher()));
create policy "spr images deleted by teachers" on storage.objects for delete to authenticated using (bucket_id = 'spr-images' and (select public.aqa_is_teacher()));
