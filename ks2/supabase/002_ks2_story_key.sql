-- KS2 room: the key that unlocks the reading stories. Only a student with a code, or a teacher, can get it.
-- The key itself is added by hand and is never kept in this repository.
create table public.ks2_secrets (name text primary key, value text not null);
alter table public.ks2_secrets enable row level security;
revoke all on public.ks2_secrets from anon, authenticated;
create or replace function public.ks2_story_key(p_code text default null) returns text language plpgsql volatile security definer set search_path = '' as $$
declare v text;
begin
  if not coalesce(public.aqa_is_teacher(), false) then perform public.ks2_who(p_code); end if;
  select value into v from public.ks2_secrets where name = 'story_key';
  return v;
end; $$;
revoke all on function public.ks2_story_key(text) from public;
grant execute on function public.ks2_story_key(text) to anon, authenticated;
