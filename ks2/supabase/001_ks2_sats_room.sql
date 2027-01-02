-- KS2 SATs room: students (sign in by code) and full-test attempts.
-- Needs aqa_is_teacher() from aqa/supabase, utme_hash() and utme_today() from utme/supabase.
-- Students never touch the tables: they go through the functions below, which check the code.
create table public.ks2_students (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 60),
  code_hash text not null unique,
  active boolean not null default true,
  seen_at timestamptz,
  created_at timestamptz not null default now()
);
create table public.ks2_attempts (
  id uuid primary key,
  student_id uuid not null references public.ks2_students on delete cascade,
  day date not null,
  paper text not null check (char_length(paper) between 1 and 40),
  score int not null check (score >= 0),
  total int not null check (total between 1 and 120),
  seconds int not null default 0 check (seconds between 0 and 86400),
  to_check int not null default 0 check (to_check between 0 and 120),
  detail jsonb not null default '{}'::jsonb check (pg_column_size(detail) <= 120000),
  checked_at timestamptz,
  note text not null default '' check (char_length(note) <= 1500),
  created_at timestamptz not null default now(),
  check (score <= total)
);
create index ks2_attempts_student_day on public.ks2_attempts (student_id, day);
alter table public.ks2_students enable row level security;
alter table public.ks2_attempts enable row level security;
create policy "ks2 students read by teachers" on public.ks2_students for select to authenticated using ((select public.aqa_is_teacher()));
create policy "ks2 students edited by teachers" on public.ks2_students for update to authenticated using ((select public.aqa_is_teacher())) with check ((select public.aqa_is_teacher()));
create policy "ks2 attempts read by teachers" on public.ks2_attempts for select to authenticated using ((select public.aqa_is_teacher()));
create policy "ks2 attempts marked by teachers" on public.ks2_attempts for update to authenticated using ((select public.aqa_is_teacher())) with check ((select public.aqa_is_teacher()));

create or replace function public.ks2_who(p_code text) returns uuid language plpgsql stable security definer set search_path = '' as $$
declare v uuid;
begin
  select id into v from public.ks2_students where code_hash = public.utme_hash(p_code) and active;
  if v is null then raise exception 'bad_code'; end if;
  return v;
end; $$;
revoke all on function public.ks2_who(text) from public, anon, authenticated;

-- teacher: add a student, or give a student a new code. The code is shown once; only its hash is stored.
create or replace function public.ks2_new_code(p_name text, p_student uuid default null) returns text language plpgsql security definer set search_path = '' as $$
declare c text := upper(left(replace(gen_random_uuid()::text, '-', ''), 12));
begin
  if not public.aqa_is_teacher() then raise exception 'not_teacher'; end if;
  if p_student is null then
    insert into public.ks2_students (name, code_hash) values (left(trim(p_name), 60), public.utme_hash(c));
  else
    update public.ks2_students set code_hash = public.utme_hash(c) where id = p_student;
    if not found then raise exception 'no_student'; end if;
  end if;
  return substr(c, 1, 4) || '-' || substr(c, 5, 4) || '-' || substr(c, 9, 4);
end; $$;

-- student: sign in and load everything
create or replace function public.ks2_me(p_code text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare s uuid := public.ks2_who(p_code);
begin
  update public.ks2_students set seen_at = now() where id = s;
  return jsonb_build_object(
    'today', public.utme_today(),
    'name', (select name from public.ks2_students where id = s),
    'attempts', coalesce((select jsonb_agg(jsonb_build_object('id', id, 'day', day, 'paper', paper, 'score', score, 'total', total, 'seconds', seconds, 'to_check', to_check, 'detail', detail, 'checked_at', checked_at, 'note', note, 'created_at', created_at) order by created_at) from public.ks2_attempts where student_id = s), '[]'::jsonb)
  );
end; $$;

-- the attempt id is made on the device, so a retry after a lost connection never saves twice
create or replace function public.ks2_add_attempt(p_code text, p_id uuid, p_day date, p_paper text, p_score int, p_total int, p_seconds int, p_to_check int, p_detail jsonb) returns void language plpgsql security definer set search_path = '' as $$
declare s uuid := public.ks2_who(p_code); t date := public.utme_today();
begin
  if (select count(*) from public.ks2_attempts where student_id = s and created_at > now() - interval '1 day') >= 60 then raise exception 'too_many'; end if;
  insert into public.ks2_attempts (id, student_id, day, paper, score, total, seconds, to_check, detail)
  values (p_id, s, least(greatest(coalesce(p_day, t), t - 7), t), p_paper, p_score, p_total, least(greatest(coalesce(p_seconds, 0), 0), 86400), coalesce(p_to_check, 0), coalesce(p_detail, '{}'::jsonb))
  on conflict (id) do nothing;
end; $$;

revoke all on function public.ks2_new_code(text, uuid) from public, anon;
grant execute on function public.ks2_new_code(text, uuid) to authenticated;
revoke all on function public.ks2_me(text), public.ks2_add_attempt(text, uuid, date, text, int, int, int, int, jsonb) from public;
grant execute on function public.ks2_me(text), public.ks2_add_attempt(text, uuid, date, text, int, int, int, int, jsonb) to anon, authenticated;
