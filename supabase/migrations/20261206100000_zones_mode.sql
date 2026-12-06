-- Modalità a zone (docs/ZONES.md), phase 1: a match against the bot, played turn by turn on the
-- server.
--   * the numbers of the mode in game_config (zones.*, the same as balance.ts zones);
--   * zone_cards: the Costo and Presenza of every character in this mode, written per card and
--     changed only by an admin from the EDITOR (admin_save_zone_card), never by a formula. Seeded
--     with the values of packages/game-engine/src/zones-cards.ts on 6 December 2026 (after the
--     rarity fix, and with the Delta 1 Presenza lower now that they have an effect too); the
--     behaviour of each card's effect stays in the engine, by code;
--   * the mode key «zones» in mode_availability, off («Prossimamente») until an admin opens it;
--   * zone_matches: one match against the bot, hidden from the clients. The setup (both decks as
--     the engine takes them, the three threats, the rules) and the seed, with the player's plays of
--     every turn, give back the whole match: the Edge Function replays it at each call;
--   * zone_create / zone_record for the Edge Function, zone_active / zone_abandon for the player.
-- No stakes for now: a match gives no XP, coins or cards (docs/ZONES.md, Decisioni).

-- ---------------------------------------------------------------------------
-- The numbers
-- ---------------------------------------------------------------------------

insert into public.game_config (key, value, description) values
  ('zones.turns', '6', 'Modalità a zone (balance.ts zones)'),
  ('zones.zones', '3', 'Modalità a zone (balance.ts zones)'),
  ('zones.slots', '4', 'Modalità a zone (balance.ts zones)'),
  ('zones.deck_size', '12', 'Modalità a zone (balance.ts zones)'),
  ('zones.starting_hand', '3', 'Modalità a zone (balance.ts zones)'),
  ('zones.hand_limit', '7', 'Modalità a zone (balance.ts zones)'),
  ('zones.affinity.min', '8', 'Modalità a zone (balance.ts zones)'),
  ('zones.affinity.per_ability', '1', 'Modalità a zone (balance.ts zones)'),
  ('zones.affinity.max', '3', 'Modalità a zone (balance.ts zones)'),
  ('zones.turn_timer_seconds', '25', 'Modalità a zone (balance.ts zones)');

-- ---------------------------------------------------------------------------
-- Costo and Presenza of the characters
-- ---------------------------------------------------------------------------

create table public.zone_cards (
  definition_id uuid primary key references public.card_definitions (id) on delete cascade,
  cost smallint not null check (cost between 0 and 9),
  presence smallint not null check (presence between 0 and 30),
  updated_at timestamptz not null default now(),
  updated_by uuid references public.profiles (id) on delete set null
);

alter table public.zone_cards enable row level security;
revoke all on table public.zone_cards from anon, authenticated;
grant select on table public.zone_cards to anon, authenticated, service_role;
create policy "zone values are readable by everyone"
  on public.zone_cards for select to anon, authenticated using (true);

insert into public.zone_cards (definition_id, cost, presence)
select d.id, v.cost, v.presence
from (values
  ('P001', 3, 5),
  ('P002', 2, 3),
  ('P003', 1, 2),
  ('P004', 1, 2),
  ('P005', 3, 5),
  ('P006', 1, 2),
  ('P007', 3, 5),
  ('P008', 1, 2),
  ('P009', 2, 3),
  ('P010', 2, 3),
  ('P011', 1, 2),
  ('P012', 2, 3),
  ('P013', 3, 5),
  ('P014', 2, 3),
  ('P015', 1, 2),
  ('P016', 1, 2),
  ('P017', 2, 3),
  ('P018', 1, 2),
  ('P019', 3, 5),
  ('P020', 1, 2),
  ('P021', 2, 3),
  ('P022', 2, 3),
  ('P023', 2, 3),
  ('P024', 1, 2),
  ('P025', 4, 7),
  ('P026', 1, 3),
  ('P027', 2, 4),
  ('P028', 1, 3),
  ('P029', 4, 7),
  ('P030', 2, 4),
  ('P031', 2, 4),
  ('P032', 2, 4),
  ('P033', 3, 6),
  ('P034', 2, 4),
  ('P035', 3, 6),
  ('P036', 2, 4),
  ('P037', 1, 3),
  ('P038', 2, 4),
  ('P039', 3, 6),
  ('P040', 1, 3),
  ('P041', 3, 7),
  ('P042', 2, 5),
  ('P043', 2, 6),
  ('P044', 1, 4),
  ('P045', 4, 8),
  ('P046', 2, 5),
  ('P047', 1, 4),
  ('P048', 1, 4),
  ('P049', 3, 6),
  ('P050', 2, 6),
  ('P051', 5, 11),
  ('P052', 2, 7),
  ('P053', 3, 8),
  ('P054', 3, 8),
  ('P055', 3, 9),
  ('P056', 2, 7),
  ('P057', 3, 9),
  ('P058', 5, 10),
  ('P059', 3, 8),
  ('P060', 4, 10),
  ('P061', 1, 2),
  ('P062', 3, 5),
  ('P063', 2, 3),
  ('P064', 1, 2),
  ('P065', 2, 3),
  ('P066', 1, 2),
  ('P067', 1, 2),
  ('P068', 1, 2),
  ('P069', 2, 4),
  ('P070', 3, 6),
  ('P071', 2, 4),
  ('P072', 1, 3),
  ('P073', 3, 6),
  ('P074', 3, 6),
  ('P075', 4, 9),
  ('P076', 1, 4),
  ('P077', 3, 7),
  ('P078', 4, 10),
  ('P079', 2, 7),
  ('P080', 4, 11),
  ('P081', 2, 3),
  ('P082', 1, 2),
  ('P083', 3, 5),
  ('P084', 1, 2),
  ('P085', 3, 6),
  ('P086', 4, 7),
  ('P087', 4, 7),
  ('P088', 3, 6),
  ('P089', 4, 8),
  ('P090', 1, 4),
  ('P091', 4, 10),
  ('P092', 3, 8),
  ('P093', 1, 2),
  ('P094', 2, 3),
  ('P095', 2, 3),
  ('P096', 1, 2),
  ('P097', 1, 3),
  ('P098', 1, 3),
  ('P099', 3, 6),
  ('P100', 2, 4),
  ('P101', 4, 8),
  ('P102', 1, 4),
  ('P103', 2, 6),
  ('P104', 4, 10),
  ('P105', 2, 3),
  ('P106', 3, 5),
  ('P107', 1, 2),
  ('P108', 1, 3),
  ('P109', 1, 3),
  ('P110', 4, 7),
  ('P111', 1, 4),
  ('P112', 4, 9),
  ('P113', 5, 11),
  ('P114', 4, 9),
  ('P115', 1, 4),
  ('P116', 2, 5),
  ('P117', 1, 3),
  ('P118', 4, 7),
  ('P119', 4, 7),
  ('P120', 4, 9),
  ('P121', 5, 10),
  ('P122', 4, 8),
  ('P123', 1, 2),
  ('P124', 3, 5),
  ('P125', 3, 5),
  ('P126', 4, 7),
  ('P127', 4, 7),
  ('P128', 1, 3),
  ('P129', 3, 7),
  ('P130', 1, 4),
  ('P131', 3, 9),
  ('P132', 3, 8),
  ('P133', 2, 3),
  ('P134', 1, 2),
  ('P135', 1, 2),
  ('P136', 1, 3),
  ('P137', 4, 7),
  ('P138', 1, 3),
  ('P139', 4, 8),
  ('P140', 2, 5),
  ('P141', 4, 10),
  ('P142', 4, 9),
  ('P143', 3, 5),
  ('P144', 1, 2),
  ('P145', 2, 3),
  ('P146', 2, 3),
  ('P147', 2, 3),
  ('P148', 2, 3),
  ('P149', 1, 2),
  ('P150', 2, 3),
  ('P151', 1, 2),
  ('P152', 3, 5),
  ('P153', 1, 2),
  ('P154', 1, 2),
  ('P155', 1, 2),
  ('P156', 2, 3),
  ('P157', 3, 5),
  ('P158', 1, 3),
  ('P159', 1, 3),
  ('P160', 2, 4),
  ('P161', 3, 6),
  ('P162', 1, 3),
  ('P163', 1, 3),
  ('P164', 1, 3),
  ('P165', 1, 3),
  ('P166', 3, 6),
  ('P167', 1, 3),
  ('P168', 4, 7),
  ('P169', 3, 6),
  ('P170', 1, 3),
  ('P171', 4, 8),
  ('P172', 1, 4),
  ('P173', 2, 6),
  ('P174', 1, 4),
  ('P175', 1, 4),
  ('P176', 2, 6),
  ('P177', 4, 8),
  ('P178', 3, 7),
  ('P179', 1, 4),
  ('P180', 2, 7),
  ('P181', 4, 9),
  ('P182', 4, 9),
  ('P183', 5, 11),
  ('P184', 5, 12),
  ('P185', 4, 10),
  ('P186', 5, 12),
  ('P187', 5, 11),
  ('P188', 2, 3),
  ('P189', 1, 2),
  ('P190', 1, 2),
  ('P191', 2, 3),
  ('P192', 2, 3),
  ('P193', 2, 3),
  ('P194', 2, 3),
  ('P195', 1, 2),
  ('P196', 2, 3),
  ('P197', 2, 3),
  ('P198', 2, 4),
  ('P199', 1, 3),
  ('P200', 4, 7),
  ('P201', 4, 7),
  ('P202', 1, 3),
  ('P203', 1, 3),
  ('P204', 1, 3),
  ('P205', 3, 6),
  ('P206', 2, 4),
  ('P207', 3, 7),
  ('P208', 1, 4),
  ('P209', 1, 4),
  ('P210', 2, 6),
  ('P211', 3, 6),
  ('P212', 3, 7),
  ('P213', 2, 6),
  ('P214', 2, 6),
  ('P215', 2, 6),
  ('P216', 4, 11),
  ('P217', 5, 10),
  ('P218', 1, 3),
  ('P219', 3, 6),
  ('P220', 2, 4),
  ('P221', 1, 3),
  ('P222', 2, 4),
  ('P223', 2, 6),
  ('P224', 3, 6),
  ('P225', 2, 5),
  ('P226', 4, 9),
  ('P227', 5, 12),
  ('P228', 4, 9),
  ('P229', 3, 8),
  ('P230', 4, 10),
  ('P231', 5, 11),
  ('P232', 3, 5),
  ('P233', 3, 5),
  ('P234', 2, 3),
  ('P235', 3, 5),
  ('P236', 3, 5),
  ('P237', 1, 2),
  ('P238', 2, 3),
  ('P239', 1, 2),
  ('P240', 3, 5),
  ('P241', 3, 5),
  ('P242', 4, 7),
  ('P243', 3, 6),
  ('P244', 3, 6),
  ('P245', 4, 7),
  ('P246', 1, 3),
  ('P247', 3, 6),
  ('P248', 1, 3),
  ('P249', 4, 7),
  ('P250', 1, 3),
  ('P251', 3, 6),
  ('P252', 3, 7),
  ('P253', 1, 3),
  ('P254', 3, 7),
  ('P255', 4, 8),
  ('P256', 1, 4),
  ('P257', 3, 8),
  ('P258', 4, 10),
  ('P259', 2, 7),
  ('P260', 3, 9),
  ('P261', 3, 8),
  ('P262', 2, 3),
  ('P263', 3, 5),
  ('P264', 3, 5),
  ('P265', 3, 5),
  ('P266', 3, 5),
  ('P267', 1, 2),
  ('P268', 3, 5),
  ('P269', 1, 2),
  ('P270', 3, 5),
  ('P271', 3, 5),
  ('P272', 2, 4),
  ('P273', 4, 7),
  ('P274', 3, 6),
  ('P275', 4, 7),
  ('P276', 1, 3),
  ('P277', 4, 7),
  ('P278', 2, 4),
  ('P279', 3, 6),
  ('P280', 3, 6),
  ('P281', 3, 7),
  ('P282', 4, 9),
  ('P283', 2, 6),
  ('P284', 1, 4),
  ('P285', 3, 7),
  ('P286', 4, 7),
  ('P287', 2, 7),
  ('P288', 2, 7),
  ('P289', 5, 11),
  ('P290', 5, 11),
  ('P291', 3, 8),
  ('P292', 3, 5),
  ('P293', 3, 5),
  ('P294', 3, 5),
  ('P295', 1, 2),
  ('P296', 2, 3),
  ('P297', 3, 5),
  ('P298', 3, 5),
  ('P299', 2, 3),
  ('P300', 3, 5),
  ('P301', 2, 3),
  ('P302', 3, 5),
  ('P303', 1, 2),
  ('P304', 3, 5),
  ('P305', 3, 5),
  ('P306', 3, 5),
  ('P307', 2, 3),
  ('P308', 2, 3),
  ('P309', 3, 5),
  ('P310', 2, 3),
  ('P311', 3, 6),
  ('P312', 4, 7),
  ('P313', 4, 7),
  ('P314', 4, 7),
  ('P315', 1, 3),
  ('P316', 3, 6),
  ('P317', 3, 6),
  ('P318', 3, 6),
  ('P319', 4, 7),
  ('P320', 4, 7),
  ('P321', 4, 7),
  ('P322', 3, 6),
  ('P323', 3, 6),
  ('P324', 2, 4),
  ('P325', 2, 4),
  ('P326', 4, 7),
  ('P327', 3, 6),
  ('P328', 1, 4),
  ('P329', 2, 6),
  ('P330', 4, 8),
  ('P331', 4, 9),
  ('P332', 4, 9),
  ('P333', 2, 6),
  ('P334', 4, 9),
  ('P335', 3, 7),
  ('P336', 4, 9),
  ('P337', 3, 7),
  ('P338', 3, 7),
  ('P339', 2, 6),
  ('P340', 4, 8),
  ('P341', 4, 9),
  ('P342', 4, 10),
  ('P343', 4, 9),
  ('P344', 3, 8),
  ('P345', 5, 12),
  ('P346', 5, 10),
  ('P347', 3, 8),
  ('P348', 5, 12),
  ('P349', 4, 10),
  ('P350', 3, 8),
  ('P351', 4, 11),
  ('P352', 1, 2),
  ('P353', 2, 3),
  ('P354', 3, 5),
  ('P355', 2, 3),
  ('P356', 1, 2),
  ('P357', 3, 5),
  ('P358', 3, 5),
  ('P359', 3, 5),
  ('P360', 2, 3),
  ('P361', 1, 2),
  ('P362', 1, 2),
  ('P363', 1, 2),
  ('P364', 1, 2),
  ('P365', 2, 3),
  ('P366', 3, 5),
  ('P367', 1, 2),
  ('P368', 2, 3),
  ('P369', 1, 2),
  ('P370', 2, 3),
  ('P371', 4, 7),
  ('P372', 4, 7),
  ('P373', 4, 7),
  ('P374', 2, 4),
  ('P375', 2, 4),
  ('P376', 3, 6),
  ('P377', 4, 7),
  ('P378', 2, 4),
  ('P379', 3, 6),
  ('P380', 4, 7),
  ('P381', 1, 3),
  ('P382', 2, 4),
  ('P383', 3, 6),
  ('P384', 3, 6),
  ('P385', 4, 7),
  ('P386', 1, 3),
  ('P387', 4, 7),
  ('P388', 1, 4),
  ('P389', 3, 7),
  ('P390', 3, 7),
  ('P391', 4, 9),
  ('P392', 4, 9),
  ('P393', 4, 9),
  ('P394', 2, 6),
  ('P395', 3, 7),
  ('P396', 4, 9),
  ('P397', 1, 4),
  ('P398', 1, 4),
  ('P399', 4, 9),
  ('P400', 2, 7),
  ('P401', 5, 12),
  ('P402', 2, 7),
  ('P403', 2, 7),
  ('P404', 5, 12),
  ('P405', 4, 10),
  ('P406', 2, 7),
  ('P407', 2, 7),
  ('P408', 4, 11),
  ('P409', 4, 11),
  ('P410', 3, 9),
  ('P411', 3, 9)
) as v(code, cost, presence)
join public.card_definitions d on d.code = v.code;

-- ---------------------------------------------------------------------------
-- The mode, off until an admin opens it
-- ---------------------------------------------------------------------------

alter table public.mode_availability drop constraint mode_availability_key_check;
alter table public.mode_availability add constraint mode_availability_key_check check (key in (
  'classic', 'boss', 'triple', 'quadrant', 'quadrant_shifting',
  'ranked', 'conquest', 'story', 'emergency', 'emergency_week', 'coop', 'raid', 'combat', 'zones'
));
insert into public.mode_availability (key, state, label) values ('zones', 'off', 'Prossimamente');

-- ---------------------------------------------------------------------------
-- The matches
-- ---------------------------------------------------------------------------

create table public.zone_matches (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  status text not null default 'active' check (status in ('active', 'won', 'lost', 'draw', 'abandoned')),
  -- What the engine needs to start the match again (ZoneMatchSetup): both decks with the Costo and
  -- Presenza of that moment, the three threats and the spare ones, the rules, the families.
  setup jsonb not null check (jsonb_typeof(setup) = 'object'),
  -- Hidden: no client reads this table.
  seed bigint not null check (seed >= 0 and seed < 4294967296),
  -- The player's plays of every turn played ([[{hid, zone}…]…]): the bot's follow from the seed.
  turns jsonb not null default '[]'::jsonb check (jsonb_typeof(turns) = 'array'),
  result jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  finished_at timestamptz
);

create index zone_matches_user_status_idx on public.zone_matches (user_id, status);

alter table public.zone_matches enable row level security;
revoke all on table public.zone_matches from anon, authenticated;
grant select on table public.zone_matches to service_role;

-- As in 20261124100000_scontro_stage_four.sql, with the matches of the modalità a zone.
create or replace function public.guard_mode_start()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  case tg_table_name
    when 'matches' then
      perform public.assert_modes_open(public.mode_keys_for(new.format, new.mode, new.story_mission_id is not null));
    when 'matchmaking_queue', 'match_lobbies' then
      perform public.assert_modes_open(public.mode_keys_for(new.format, new.mode, false));
    when 'challenge_queue' then
      perform public.assert_modes_open(public.mode_keys_for(new.format, null, false));
    when 'emergency_runs', 'challenge_emergency_runs' then
      perform public.assert_modes_open(array['emergency']);
    when 'emergency_week_runs' then
      perform public.assert_modes_open(array['emergency_week']);
    when 'coop_queue' then
      perform public.assert_modes_open(array['coop']);
    when 'coop_rooms' then
      -- A room opened, or a room that starts playing (coop_start, the public queue).
      if tg_op = 'INSERT' or (new.status = 'active' and old.status is distinct from 'active') then
        perform public.assert_modes_open(array['coop']);
      end if;
    when 'raid_rooms' then
      -- A hunt's room opened, or one that starts.
      if tg_op = 'INSERT' or (new.status = 'active' and old.status is distinct from 'active') then
        perform public.assert_modes_open(array['raid']);
      end if;
    when 'raid_queue' then
      perform public.assert_modes_open(array['raid']);
    when 'combat_battles' then
      perform public.assert_modes_open(array['combat']);
    when 'zone_matches' then
      perform public.assert_modes_open(array['zones']);
  end case;
  return new;
end;
$$;

create trigger zone_matches_mode_open before insert on public.zone_matches
  for each row execute function public.guard_mode_start();

-- A new match (the Edge Function): the twelve cards must be the player's, twelve different
-- characters, none at stake in a Conquista, each with its Costo and Presenza; side a of the setup
-- must be those characters in that order. A match still under way is abandoned.
create function public.zone_create(p_user uuid, p_card_instance_ids uuid[], p_setup jsonb, p_seed bigint)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_definitions uuid[];
  v_match uuid;
begin
  perform 1 from public.profiles where id = p_user for update;
  if not found then
    raise exception 'profile_not_found' using errcode = 'P0002';
  end if;
  v_definitions := public.check_team_of(p_user, p_card_instance_ids, public.config_int('zones.deck_size'));
  if exists (select 1 from unnest(v_definitions) as d(id) where not exists (select 1 from public.zone_cards z where z.definition_id = d.id)) then
    raise exception 'zone_no_values' using errcode = '22023';
  end if;
  if jsonb_typeof(p_setup -> 'decks' -> 'a') is distinct from 'array'
     or array(select (x ->> 'definitionId')::uuid from jsonb_array_elements(p_setup -> 'decks' -> 'a') with ordinality as e(x, ord) order by ord)
        is distinct from v_definitions then
    raise exception 'invalid_request' using errcode = '22023';
  end if;
  update public.zone_matches set status = 'abandoned', finished_at = now(), updated_at = now()
  where user_id = p_user and status = 'active';
  insert into public.zone_matches (user_id, setup, seed) values (p_user, p_setup, p_seed)
  returning id into v_match;
  return v_match;
end;
$$;

-- Records one turn of the player (the Edge Function): p_turn is {"plays": [...], "answers": [...]},
-- the plays and the answers to the choices their effects asked (zones-choice.ts). p_from is how
-- many turns the match had when the call read it, so two calls at once cannot both write. With
-- p_result the match ends: won, lost or drawn for the player (side a). No prizes for now.
create function public.zone_record(p_match uuid, p_user uuid, p_from integer, p_turn jsonb, p_result jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_match public.zone_matches;
  v_status text;
begin
  select * into v_match from public.zone_matches where id = p_match and user_id = p_user for update;
  if not found then
    raise exception 'zone_not_found' using errcode = 'P0002';
  end if;
  if v_match.status <> 'active' then
    raise exception 'zone_finished' using errcode = '22023';
  end if;
  if jsonb_typeof(p_turn) is distinct from 'object'
     or jsonb_typeof(p_turn -> 'plays') is distinct from 'array'
     or jsonb_typeof(coalesce(p_turn -> 'answers', '[]'::jsonb)) <> 'array' then
    raise exception 'invalid_request' using errcode = '22023';
  end if;
  if jsonb_array_length(v_match.turns) <> p_from then
    raise exception 'zone_stale' using errcode = '40001';
  end if;
  if p_from >= public.config_int('zones.turns') then
    raise exception 'zone_finished' using errcode = '22023';
  end if;

  update public.zone_matches set turns = turns || jsonb_build_array(p_turn), updated_at = now() where id = p_match;
  if p_result is null then
    return jsonb_build_object('status', 'active');
  end if;

  v_status := case p_result ->> 'winner' when 'a' then 'won' when 'b' then 'lost' when 'draw' then 'draw' end;
  if v_status is null then
    raise exception 'invalid_request' using errcode = '22023';
  end if;
  update public.zone_matches
  set status = v_status, result = p_result, finished_at = now(), updated_at = now()
  where id = p_match;
  return jsonb_build_object('status', v_status);
end;
$$;

revoke execute on function public.zone_create(uuid, uuid[], jsonb, bigint) from public, anon, authenticated;
revoke execute on function public.zone_record(uuid, uuid, integer, jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.zone_create(uuid, uuid[], jsonb, bigint) to service_role;
grant execute on function public.zone_record(uuid, uuid, integer, jsonb, jsonb) to service_role;

-- The player's match under way, if any (to pick it up again): its id only.
create function public.zone_active()
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select m.id from public.zone_matches m
  where m.user_id = auth.uid() and m.status = 'active'
  order by m.created_at desc
  limit 1
$$;

-- The player gives up a match under way.
create function public.zone_abandon(p_match uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.zone_matches set status = 'abandoned', finished_at = now(), updated_at = now()
  where id = p_match and user_id = auth.uid() and status = 'active';
  return found;
end;
$$;

revoke execute on function public.zone_active() from public, anon;
revoke execute on function public.zone_abandon(uuid) from public, anon;
grant execute on function public.zone_active() to authenticated;
grant execute on function public.zone_abandon(uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- EDITOR → Modalità a zone (admins only)
-- ---------------------------------------------------------------------------

-- Saves a character's Costo and Presenza in this mode (new or changed). Matches under way keep the
-- numbers they started with (zone_matches.setup).
create function public.admin_save_zone_card(p_definition uuid, p_cost integer, p_presence integer)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'not_admin' using errcode = '42501';
  end if;
  if not exists (select 1 from public.card_definitions where id = p_definition)
     or p_cost is null or p_cost not between 0 and 9
     or p_presence is null or p_presence not between 0 and 30 then
    raise exception 'invalid_request' using errcode = '22023';
  end if;
  insert into public.zone_cards as z (definition_id, cost, presence, updated_by)
  values (p_definition, p_cost, p_presence, auth.uid())
  on conflict (definition_id) do update
    set cost = excluded.cost, presence = excluded.presence, updated_at = now(), updated_by = auth.uid();
end;
$$;

revoke execute on function public.admin_save_zone_card(uuid, integer, integer) from public, anon;
grant execute on function public.admin_save_zone_card(uuid, integer, integer) to authenticated;
