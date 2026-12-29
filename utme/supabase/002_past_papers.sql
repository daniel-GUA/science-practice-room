-- allow scores from real past papers, which the student marks and types in
alter table public.utme_attempts drop constraint utme_attempts_kind_check;
alter table public.utme_attempts add constraint utme_attempts_kind_check check (kind in ('topic', 'mock', 'mistakes', 'paper'));
