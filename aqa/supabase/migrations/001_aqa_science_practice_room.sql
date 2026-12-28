-- AQA science practice room: class questions, student progress reports, teacher list. (Applied 28 Dec 2026.)
create table public.aqa_teachers (email text primary key);
alter table public.aqa_teachers enable row level security;  -- no policies: only the dashboard can change who is a teacher

create or replace function public.aqa_is_teacher()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.aqa_teachers t where lower(t.email) = lower(coalesce(auth.jwt() ->> 'email', '')));
$$;
revoke all on function public.aqa_is_teacher() from public;
grant execute on function public.aqa_is_teacher() to anon, authenticated;

create table public.aqa_class_questions (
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
alter table public.aqa_class_questions enable row level security;
create policy "aqa questions readable by everyone" on public.aqa_class_questions for select to anon, authenticated using (true);
create policy "aqa questions added by teachers" on public.aqa_class_questions for insert to authenticated with check (public.aqa_is_teacher());
create policy "aqa questions edited by teachers" on public.aqa_class_questions for update to authenticated using (public.aqa_is_teacher()) with check (public.aqa_is_teacher());
create policy "aqa questions deleted by teachers" on public.aqa_class_questions for delete to authenticated using (public.aqa_is_teacher());

create table public.aqa_reports (
  device_id uuid primary key,
  name text not null check (char_length(name) between 1 and 60),
  sent_at timestamptz not null default now(),
  text text not null check (char_length(text) <= 4000),
  stats jsonb not null default '{}'::jsonb check (pg_column_size(stats) <= 20000)
);
alter table public.aqa_reports enable row level security;
create policy "aqa reports read by teachers" on public.aqa_reports for select to authenticated using (public.aqa_is_teacher());
create policy "aqa reports deleted by teachers" on public.aqa_reports for delete to authenticated using (public.aqa_is_teacher());

create or replace function public.aqa_send_report(p_device uuid, p_name text, p_text text, p_stats jsonb)
returns void language plpgsql security definer set search_path = public as $$
begin
  if p_device is null or coalesce(trim(p_name), '') = '' then raise exception 'name required'; end if;
  insert into public.aqa_reports (device_id, name, text, stats, sent_at)
  values (p_device, left(trim(p_name), 60), left(coalesce(p_text, ''), 4000), coalesce(p_stats, '{}'::jsonb), now())
  on conflict (device_id) do update set name = excluded.name, text = excluded.text, stats = excluded.stats, sent_at = now();
end;
$$;
revoke all on function public.aqa_send_report(uuid, text, text, jsonb) from public;
grant execute on function public.aqa_send_report(uuid, text, text, jsonb) to anon, authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('aqa-images', 'aqa-images', true, 5242880, array['image/png','image/jpeg','image/gif','image/webp']);
create policy "aqa images uploaded by teachers" on storage.objects for insert to authenticated with check (bucket_id = 'aqa-images' and public.aqa_is_teacher());
create policy "aqa images deleted by teachers" on storage.objects for delete to authenticated using (bucket_id = 'aqa-images' and public.aqa_is_teacher());
