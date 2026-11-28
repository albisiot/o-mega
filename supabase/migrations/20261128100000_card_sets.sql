-- Espansioni: the batches the characters were created in, so the admin pickers can choose a
-- whole batch at once, from Delta to Omega (asked by the user on 28 November 2026). Each card
-- belongs to at most one expansion (card_definitions.set_code); the fifteen batches so far
-- follow the migrations the characters came from. Only admins rename an expansion, through
-- admin_rename_card_set, which the server checks; new expansions arrive with new characters.
--
-- Also: an event can have up to 15 targets instead of 5 (asked the same day).

create table public.card_sets (
  code text primary key check (code ~ '^[a-z0-9_]{1,32}$'),
  name text not null check (char_length(name) between 1 and 40 and name = btrim(name)),
  position integer not null unique check (position > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.card_sets enable row level security;
revoke all on table public.card_sets from anon, authenticated;
grant select on table public.card_sets to anon, authenticated;
create policy "card sets are readable by everyone"
  on public.card_sets for select to anon, authenticated using (true);

alter table public.card_definitions add column set_code text references public.card_sets (code);
create index card_definitions_set_code_idx on public.card_definitions (set_code);

insert into public.card_sets (code, name, position) values
  ('origini', 'Origini', 1),
  ('nuova_megara', 'Nuova Megara', 2),
  ('nuovi_volti', 'Nuovi volti', 3),
  ('robot_mostri', 'Robot e mostri', 4),
  ('alieni_macchine', 'Alieni e macchine', 5),
  ('compendio_1', 'Compendio I', 6),
  ('quattro_poteri', 'Quattro poteri', 7),
  ('dagli_spunti', 'Dagli spunti', 8),
  ('compendio_2', 'Compendio II', 9),
  ('compendio_3', 'Compendio III', 10),
  ('compendio_4', 'Compendio IV', 11),
  ('poteri_backlog', 'Poteri del backlog', 12),
  ('mille_soli', 'Mille Soli', 13),
  ('marche_arcadia', 'Marche di Arcadia', 14),
  ('segnati', 'Segnati', 15);

-- The batches by code: P001-P012 came with the catalog, P013-P060 with the powers, and so on.
update public.card_definitions d
set set_code = s.set_code
from (values
  ('origini', 1, 12),
  ('nuova_megara', 13, 60),
  ('nuovi_volti', 61, 80),
  ('robot_mostri', 81, 92),
  ('alieni_macchine', 93, 104),
  ('compendio_1', 105, 114),
  ('quattro_poteri', 115, 122),
  ('dagli_spunti', 123, 132),
  ('compendio_2', 133, 142),
  ('compendio_3', 143, 187),
  ('compendio_4', 188, 217),
  ('poteri_backlog', 218, 231),
  ('mille_soli', 232, 261),
  ('marche_arcadia', 262, 291),
  ('segnati', 292, 351)
) as s (set_code, first_number, last_number)
where d.code ~ '^P[0-9]{3}$'
  and substring(d.code from 2)::integer between s.first_number and s.last_number;

-- The expansions with their cards, for the admin pages.
create function public.admin_card_sets_payload()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'code', s.code,
    'name', s.name,
    'position', s.position,
    'cards', (select count(*) from public.card_definitions d where d.set_code = s.code)
  ) order by s.position), '[]'::jsonb)
  from public.card_sets s;
$$;

revoke execute on function public.admin_card_sets_payload() from public, anon, authenticated;

create function public.admin_list_card_sets()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'not_admin' using errcode = '42501';
  end if;
  return public.admin_card_sets_payload();
end;
$$;

revoke execute on function public.admin_list_card_sets() from public, anon;
grant execute on function public.admin_list_card_sets() to authenticated;

-- Renames an expansion; the name is trimmed, 1-40 characters, and unique among expansions.
create function public.admin_rename_card_set(p_code text, p_name text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_name text := btrim(coalesce(p_name, ''));
begin
  if not public.is_admin() then
    raise exception 'not_admin' using errcode = '42501';
  end if;
  if not exists (select 1 from public.card_sets s where s.code = p_code) then
    raise exception 'card_set_not_found';
  end if;
  if char_length(v_name) not between 1 and 40 then
    raise exception 'card_set_invalid_name';
  end if;
  if exists (select 1 from public.card_sets s where s.code <> p_code and lower(s.name) = lower(v_name)) then
    raise exception 'card_set_name_taken';
  end if;

  update public.card_sets s
  set name = v_name, updated_at = now()
  where s.code = p_code and s.name is distinct from v_name;

  return public.admin_card_sets_payload();
end;
$$;

revoke execute on function public.admin_rename_card_set(text, text) from public, anon;
grant execute on function public.admin_rename_card_set(text, text) to authenticated;

-- Up to 15 targets per event (admin_save_event reads the key).
update public.game_config
set value = '15', updated_at = now()
where key = 'events.max_tiers';
