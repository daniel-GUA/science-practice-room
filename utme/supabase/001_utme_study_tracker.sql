-- UTME and WAEC study tracker: students (login by code), daily sign-ins, reading log, reflections, practice scores.
-- Teachers are the emails already in aqa_teachers. Students never touch the tables directly: they go through the functions below.
create table public.utme_students (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 60),
  code_hash text not null unique,
  goal_minutes int not null default 300 check (goal_minutes between 30 and 900),
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create table public.utme_days (
  student_id uuid not null references public.utme_students on delete cascade,
  day date not null,
  first_at timestamptz not null default now(),
  last_at timestamptz not null default now(),
  primary key (student_id, day)
);
create table public.utme_logs (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.utme_students on delete cascade,
  day date not null,
  subject text not null check (char_length(subject) between 1 and 40),
  topic text not null default '' check (char_length(topic) <= 120),
  minutes int not null check (minutes between 1 and 600),
  activity text not null default '' check (char_length(activity) <= 40),
  created_at timestamptz not null default now()
);
create index utme_logs_student_day on public.utme_logs (student_id, day);
create table public.utme_reflections (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.utme_students on delete cascade,
  day date not null,
  body text not null check (char_length(body) between 1 and 3000),
  via text not null default 'typed' check (via in ('voice', 'typed')),
  created_at timestamptz not null default now()
);
create index utme_reflections_student_day on public.utme_reflections (student_id, day);
create table public.utme_attempts (
  id uuid primary key,
  student_id uuid not null references public.utme_students on delete cascade,
  day date not null,
  kind text not null check (kind in ('topic', 'mock', 'mistakes')),
  topic text not null default '' check (char_length(topic) <= 60),
  score int not null check (score >= 0),
  total int not null check (total between 1 and 200),
  seconds int not null default 0 check (seconds between 0 and 86400),
  detail jsonb not null default '{}'::jsonb check (pg_column_size(detail) <= 20000),
  created_at timestamptz not null default now(),
  check (score <= total)
);
create index utme_attempts_student_day on public.utme_attempts (student_id, day);

alter table public.utme_students enable row level security;
alter table public.utme_days enable row level security;
alter table public.utme_logs enable row level security;
alter table public.utme_reflections enable row level security;
alter table public.utme_attempts enable row level security;
create policy "utme students read by teachers" on public.utme_students for select to authenticated using ((select public.aqa_is_teacher()));
create policy "utme students edited by teachers" on public.utme_students for update to authenticated using ((select public.aqa_is_teacher())) with check ((select public.aqa_is_teacher()));
create policy "utme days read by teachers" on public.utme_days for select to authenticated using ((select public.aqa_is_teacher()));
create policy "utme logs read by teachers" on public.utme_logs for select to authenticated using ((select public.aqa_is_teacher()));
create policy "utme reflections read by teachers" on public.utme_reflections for select to authenticated using ((select public.aqa_is_teacher()));
create policy "utme attempts read by teachers" on public.utme_attempts for select to authenticated using ((select public.aqa_is_teacher()));

create or replace function public.utme_today() returns date language sql stable set search_path = '' as $$
  select (now() at time zone 'Africa/Lagos')::date;
$$;
create or replace function public.utme_hash(p text) returns text language sql immutable set search_path = '' as $$
  select encode(sha256(convert_to(upper(regexp_replace(coalesce(p, ''), '[^0-9A-Za-z]', '', 'g')), 'utf8')), 'hex');
$$;
-- internal: which student does this code belong to?
create or replace function public.utme_who(p_code text) returns uuid language plpgsql stable security definer set search_path = '' as $$
declare v uuid;
begin
  select id into v from public.utme_students where code_hash = public.utme_hash(p_code) and active;
  if v is null then raise exception 'bad_code'; end if;
  return v;
end; $$;
revoke all on function public.utme_who(text) from public, anon, authenticated;

-- teacher: add a student or give a student a new code. The code is shown once; only its hash is stored.
create or replace function public.utme_new_code(p_name text, p_student uuid default null) returns text language plpgsql security definer set search_path = '' as $$
declare c text := upper(left(replace(gen_random_uuid()::text, '-', ''), 12));
begin
  if not public.aqa_is_teacher() then raise exception 'not_teacher'; end if;
  if p_student is null then
    insert into public.utme_students (name, code_hash) values (left(trim(p_name), 60), public.utme_hash(c));
  else
    update public.utme_students set code_hash = public.utme_hash(c) where id = p_student;
    if not found then raise exception 'no_student'; end if;
  end if;
  return substr(c, 1, 4) || '-' || substr(c, 5, 4) || '-' || substr(c, 9, 4);
end; $$;

-- student: sign in for the day and load everything
create or replace function public.utme_me(p_code text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare s uuid := public.utme_who(p_code);
begin
  insert into public.utme_days (student_id, day) values (s, public.utme_today())
  on conflict (student_id, day) do update set last_at = now();
  return jsonb_build_object(
    'today', public.utme_today(),
    'name', (select name from public.utme_students where id = s),
    'goal', (select goal_minutes from public.utme_students where id = s),
    'days', coalesce((select jsonb_agg(day order by day) from public.utme_days where student_id = s), '[]'::jsonb),
    'logs', coalesce((select jsonb_agg(jsonb_build_object('id', id, 'day', day, 'subject', subject, 'topic', topic, 'minutes', minutes, 'activity', activity) order by created_at) from public.utme_logs where student_id = s), '[]'::jsonb),
    'reflections', coalesce((select jsonb_agg(jsonb_build_object('id', id, 'day', day, 'body', body, 'via', via) order by created_at) from public.utme_reflections where student_id = s), '[]'::jsonb),
    'attempts', coalesce((select jsonb_agg(jsonb_build_object('id', id, 'day', day, 'kind', kind, 'topic', topic, 'score', score, 'total', total, 'seconds', seconds, 'detail', detail, 'at', created_at) order by created_at) from public.utme_attempts where student_id = s), '[]'::jsonb)
  );
end; $$;

create or replace function public.utme_add_log(p_code text, p_day date, p_subject text, p_topic text, p_minutes int, p_activity text) returns void language plpgsql security definer set search_path = '' as $$
declare s uuid := public.utme_who(p_code); t date := public.utme_today();
begin
  if p_day is null or p_day > t or p_day < t - 1 then raise exception 'bad_day'; end if;
  if coalesce((select sum(minutes) from public.utme_logs where student_id = s and day = p_day), 0) + p_minutes > 1200 then raise exception 'too_many_minutes'; end if;
  insert into public.utme_logs (student_id, day, subject, topic, minutes, activity)
  values (s, p_day, left(p_subject, 40), left(coalesce(p_topic, ''), 120), p_minutes, left(coalesce(p_activity, ''), 40));
end; $$;
create or replace function public.utme_del_log(p_code text, p_id uuid) returns void language plpgsql security definer set search_path = '' as $$
declare s uuid := public.utme_who(p_code);
begin
  delete from public.utme_logs where id = p_id and student_id = s and day >= public.utme_today() - 1;
end; $$;
create or replace function public.utme_add_reflection(p_code text, p_body text, p_via text) returns void language plpgsql security definer set search_path = '' as $$
declare s uuid := public.utme_who(p_code);
begin
  if (select count(*) from public.utme_reflections where student_id = s and day = public.utme_today()) >= 20 then raise exception 'too_many'; end if;
  insert into public.utme_reflections (student_id, day, body, via) values (s, public.utme_today(), left(trim(p_body), 3000), p_via);
end; $$;
-- the attempt id is made on the device, so a retry after a lost connection never saves twice
create or replace function public.utme_add_attempt(p_code text, p_id uuid, p_day date, p_kind text, p_topic text, p_score int, p_total int, p_seconds int, p_detail jsonb) returns void language plpgsql security definer set search_path = '' as $$
declare s uuid := public.utme_who(p_code); t date := public.utme_today();
begin
  if (select count(*) from public.utme_attempts where student_id = s and created_at > now() - interval '1 day') >= 200 then raise exception 'too_many'; end if;
  insert into public.utme_attempts (id, student_id, day, kind, topic, score, total, seconds, detail)
  values (p_id, s, least(greatest(coalesce(p_day, t), t - 7), t), p_kind, left(coalesce(p_topic, ''), 60), p_score, p_total, least(greatest(coalesce(p_seconds, 0), 0), 86400), coalesce(p_detail, '{}'::jsonb))
  on conflict (id) do nothing;
end; $$;

revoke all on function public.utme_new_code(text, uuid) from public, anon;
grant execute on function public.utme_new_code(text, uuid) to authenticated;
revoke all on function public.utme_me(text), public.utme_add_log(text, date, text, text, int, text), public.utme_del_log(text, uuid), public.utme_add_reflection(text, text, text), public.utme_add_attempt(text, uuid, date, text, text, int, int, int, jsonb) from public;
grant execute on function public.utme_me(text), public.utme_add_log(text, date, text, text, int, text), public.utme_del_log(text, uuid), public.utme_add_reflection(text, text, text), public.utme_add_attempt(text, uuid, date, text, text, int, int, int, jsonb) to anon, authenticated;
