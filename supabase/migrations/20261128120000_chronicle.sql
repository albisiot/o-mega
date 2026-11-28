-- La Cronaca del mese (docs/PASS.md, SPEC §8.9): a monthly pass on one character.
--
-- On the first day of the month every player receives a copy of the protagonist, bound to the
-- account like a starter (`is_starter`, never conquerable, convertible or broken into Schegge).
-- Points come only from threats a copy of the protagonist plays: in matches (classic and
-- Allarme Triplo count won threats, the other formats a won match) and in the daily Emergenza.
-- One target per day of the month, each worth the same points; two tracks of prizes, the free
-- one for everyone and the premium one for whoever pays it in coins. Prizes are paid as soon as
-- a target is reached, in the same transaction, like the events' targets.
--
-- The variants made for a Cronaca are `card_variants` rows with is_active = false: no random
-- draw (packs, prizes, Schegge) ever picks them and they do not count among the variants to
-- find, while the players who own one see it as usual.

insert into public.game_config (key, value, description) values
  ('chronicle.premium_price', '1000', 'Coins the premium track of a new Cronaca costs'),
  ('chronicle.tier_points', '50', 'Points each target of a new Cronaca costs'),
  ('chronicle.daily_cap', '100', 'Cronaca points a player can earn in a game day'),
  ('chronicle.play_points', '10', 'Points for each threat a copy of the protagonist plays'),
  ('chronicle.win_points', '15', 'Extra points when that copy wins the threat (or passes it in Emergenza)'),
  ('chronicle.first_of_day_points', '25', 'Extra points for the first threat of the game day'),
  ('chronicle.same_opponent_matches', '3', 'Matches against the same player that earn Cronaca points within the window'),
  ('chronicle.same_opponent_window_hours', '24', 'Window of the same-opponent limit, in hours');

alter table public.coin_ledger drop constraint coin_ledger_reason_check;
alter table public.coin_ledger add constraint coin_ledger_reason_check check (reason in (
  'pack_purchase', 'match_reward', 'bot_match_reward', 'duplicate_conversion', 'conquest_bonus', 'level_reward',
  'emergency_reward', 'bonus_code', 'story_reward', 'story_star', 'event_reward', 'objective_reward', 'achievement_reward',
  'emergency_prize', 'ranked_prize', 'emergency_week_reward', 'emergency_week_prize', 'admin_adjustment', 'challenge_reward',
  'coop_reward', 'coop_star', 'raid_reward', 'raid_star', 'raid_weekly', 'combat_reward',
  'chronicle_reward', 'chronicle_premium'
));

alter table public.card_instances drop constraint card_instances_acquired_via_check;
alter table public.card_instances add constraint card_instances_acquired_via_check check (acquired_via in (
  'starter', 'pack', 'conquest', 'trade', 'level_unlock', 'bonus_code', 'story', 'event', 'objective', 'achievement',
  'challenge', 'shards', 'coop', 'chronicle'
));

alter table public.card_transfers drop constraint card_transfers_reason_check;
alter table public.card_transfers add constraint card_transfers_reason_check check (reason in (
  'starter', 'pack', 'conquest', 'trade', 'conversion', 'level_unlock', 'bonus_code', 'story', 'event', 'objective',
  'achievement', 'challenge', 'shards', 'shard_break', 'coop', 'chronicle'
));

alter table public.pack_openings drop constraint pack_openings_pack_type_check;
alter table public.pack_openings add constraint pack_openings_pack_type_check check (pack_type in (
  'daily', 'standard', 'bonus', 'event', 'special', 'objective', 'match', 'achievement', 'emergency', 'ranked', 'challenge',
  'shards', 'combat', 'chronicle'
));

alter table public.shard_ledger drop constraint shard_ledger_reason_check;
alter table public.shard_ledger add constraint shard_ledger_reason_check check (reason in (
  'variant_break', 'pack', 'cosmetic', 'variant', 'admin_adjustment',
  'bonus_code', 'event_reward', 'objective_reward', 'achievement_reward', 'challenge_reward',
  'emergency_prize', 'emergency_week_prize', 'chronicle_reward'
));

-- ---------------------------------------------------------------------------
-- Tables. No client reads them: everything passes through the functions below.
-- ---------------------------------------------------------------------------

create table public.chronicles (
  id uuid primary key default gen_random_uuid(),
  -- The first day of the month; one Cronaca per month.
  month date not null unique check (extract(day from month) = 1),
  -- Midnight of the first day and of the next month, Italian time.
  starts_at timestamptz not null,
  ends_at timestamptz not null check (ends_at > starts_at),
  title text not null check (char_length(title) between 3 and 60),
  description text not null default '' check (char_length(description) <= 300),
  protagonist_id uuid not null references public.card_definitions (id),
  -- The pieces of the story chart, each unlocked by a target:
  -- [{tier, kind, name, sub, text, tag, code?, style?, initial?}]
  pieces jsonb not null default '[]'::jsonb check (jsonb_typeof(pieces) = 'array'),
  premium_price integer not null check (premium_price between 1 and 100000),
  tier_points integer not null check (tier_points between 1 and 10000),
  daily_cap integer not null check (daily_cap between 1 and 100000),
  play_points integer not null check (play_points between 0 and 1000),
  win_points integer not null check (win_points between 0 and 1000),
  first_of_day_points integer not null check (first_of_day_points between 0 and 1000),
  is_active boolean not null default true,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index chronicles_period_idx on public.chronicles (starts_at, ends_at) where is_active;
create index chronicles_protagonist_id_idx on public.chronicles (protagonist_id);
create index chronicles_created_by_idx on public.chronicles (created_by);

-- The prizes of each target on each track. A target without a row gives nothing on that track.
create table public.chronicle_tiers (
  chronicle_id uuid not null references public.chronicles (id) on delete cascade,
  tier integer not null check (tier between 1 and 31),
  track text not null check (track in ('free', 'premium')),
  coins integer not null default 0 check (coins between 0 and 100000),
  packs integer not null default 0 check (packs between 0 and 20),
  shards integer not null default 0 check (shards >= 0),
  card_definition_ids uuid[] not null default '{}',
  -- One entry per card: the variant of that copy, or null for the base drawing.
  card_variant_ids uuid[] not null default '{}',
  primary key (chronicle_id, tier, track),
  constraint chronicle_tiers_variants_per_card check (cardinality(card_variant_ids) = cardinality(card_definition_ids)),
  constraint chronicle_tiers_card_count check (cardinality(card_definition_ids) <= 5)
);

-- The pass card each player received.
create table public.chronicle_cards (
  chronicle_id uuid not null references public.chronicles (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  instance_id uuid not null references public.card_instances (id) on delete cascade,
  opening_id uuid references public.pack_openings (id) on delete set null,
  granted_at timestamptz not null default now(),
  seen_at timestamptz,
  primary key (chronicle_id, user_id)
);

create index chronicle_cards_user_id_idx on public.chronicle_cards (user_id);
create index chronicle_cards_instance_id_idx on public.chronicle_cards (instance_id);
create index chronicle_cards_opening_id_idx on public.chronicle_cards (opening_id);

-- The ledger of Cronaca points: a player's progress is always its sum.
create table public.chronicle_points (
  id uuid primary key default gen_random_uuid(),
  chronicle_id uuid not null references public.chronicles (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  source text not null check (source in ('match', 'emergency')),
  -- The match, or the Emergenza run.
  ref_id uuid not null,
  -- The threat of an Emergenza run; 0 for a match.
  round integer not null default 0,
  -- The other player of a PvP match, for the same-opponent limit.
  opponent_id uuid references public.profiles (id) on delete set null,
  plays integer not null check (plays >= 0),
  wins integer not null check (wins >= 0),
  first_of_day boolean not null default false,
  points integer not null check (points > 0),
  -- The game day (midnight Europe/Rome) the points count for.
  day date not null,
  created_at timestamptz not null default now(),
  unique (chronicle_id, user_id, ref_id, round)
);

create index chronicle_points_user_idx on public.chronicle_points (user_id, chronicle_id, day);
create index chronicle_points_ref_id_idx on public.chronicle_points (ref_id);
create index chronicle_points_opponent_id_idx on public.chronicle_points (opponent_id);

-- Who bought the premium track, and for how much.
create table public.chronicle_premium (
  chronicle_id uuid not null references public.chronicles (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  price integer not null check (price > 0),
  bought_at timestamptz not null default now(),
  primary key (chronicle_id, user_id)
);

create index chronicle_premium_user_id_idx on public.chronicle_premium (user_id);

-- One row per target and track paid: what it gave, and whether the player saw it.
create table public.chronicle_rewards (
  id uuid primary key default gen_random_uuid(),
  chronicle_id uuid not null references public.chronicles (id) on delete cascade,
  tier integer not null,
  track text not null check (track in ('free', 'premium')),
  user_id uuid not null references public.profiles (id) on delete cascade,
  coins integer not null default 0,
  packs integer not null default 0,
  shards integer not null default 0,
  opening_ids uuid[] not null default '{}',
  granted_at timestamptz not null default now(),
  seen_at timestamptz,
  unique (chronicle_id, tier, track, user_id)
);

create index chronicle_rewards_user_id_idx on public.chronicle_rewards (user_id);
create index chronicle_rewards_unseen_idx on public.chronicle_rewards (user_id) where seen_at is null;

alter table public.chronicles enable row level security;
alter table public.chronicle_tiers enable row level security;
alter table public.chronicle_cards enable row level security;
alter table public.chronicle_points enable row level security;
alter table public.chronicle_premium enable row level security;
alter table public.chronicle_rewards enable row level security;
revoke all on table public.chronicles, public.chronicle_tiers, public.chronicle_cards, public.chronicle_points,
  public.chronicle_premium, public.chronicle_rewards from anon, authenticated;

-- ---------------------------------------------------------------------------
-- Internals.
-- ---------------------------------------------------------------------------

-- Targets of a month: one per day.
create function public.chronicle_tier_count(p_month date)
returns integer
language sql
immutable
set search_path = ''
as $$
  select extract(day from (p_month + interval '1 month' - interval '1 day'))::integer
$$;

create function public.current_chronicle_id(p_at timestamptz default now())
returns uuid
language sql
stable
set search_path = ''
as $$
  select c.id from public.chronicles c
  where c.is_active and c.starts_at <= p_at and c.ends_at > p_at
  order by c.starts_at
  limit 1
$$;

create function public.chronicle_total(p_user uuid, p_chronicle uuid)
returns integer
language sql
stable
set search_path = ''
as $$
  select coalesce(sum(p.points), 0)::integer from public.chronicle_points p
  where p.chronicle_id = p_chronicle and p.user_id = p_user
$$;

-- Targets reached: the points divided by the points of a target, at most one per day.
create function public.chronicle_reached(p_user uuid, p_chronicle uuid)
returns integer
language sql
stable
set search_path = ''
as $$
  select least(public.chronicle_total(p_user, c.id) / c.tier_points, public.chronicle_tier_count(c.month))
  from public.chronicles c
  where c.id = p_chronicle
$$;

-- A card of a prize or of the chart: the catalog card, with the drawing of the variant when there is one.
create function public.chronicle_card_payload(p_definition_id uuid, p_variant_id uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select public.card_payload(p_definition_id) || coalesce((
    select jsonb_build_object(
      'art_url', v.art_url,
      'variant', jsonb_build_object('style', v.style, 'name', v.style_name)
    ) from public.card_variants v where v.id = p_variant_id
  ), '{}'::jsonb)
$$;

-- The prize of a target on one track; null when it gives nothing.
create function public.chronicle_reward_payload(p_tier public.chronicle_tiers)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select case when p_tier.chronicle_id is null then null else jsonb_build_object(
    'coins', p_tier.coins,
    'packs', p_tier.packs,
    'shards', p_tier.shards,
    'cards', (
      select coalesce(jsonb_agg(public.chronicle_card_payload(u.definition_id, u.variant_id) order by u.ord), '[]'::jsonb)
      from unnest(p_tier.card_definition_ids, p_tier.card_variant_ids) with ordinality as u(definition_id, variant_id, ord)
    )
  ) end
$$;

-- Gives the player the pass card of the Cronaca, once. Returns the opening that shows it, or
-- null when the player already had it.
create function public.ensure_chronicle_card(p_user uuid, p_chronicle uuid)
returns uuid
language plpgsql
volatile
set search_path = ''
as $$
declare
  v_protagonist uuid;
  v_instance uuid;
  v_opening uuid;
  v_is_new boolean;
begin
  -- Two calls at once must not give two cards.
  perform 1 from public.profiles where id = p_user for update;
  if not found or exists (
    select 1 from public.chronicle_cards c where c.chronicle_id = p_chronicle and c.user_id = p_user
  ) then
    return null;
  end if;
  select c.protagonist_id into v_protagonist from public.chronicles c where c.id = p_chronicle;
  v_is_new := not exists (
    select 1 from public.card_instances i where i.owner_id = p_user and i.definition_id = v_protagonist
  );
  insert into public.card_instances (definition_id, owner_id, acquired_via, is_starter)
  values (v_protagonist, p_user, 'chronicle', true)
  returning id into v_instance;
  insert into public.card_transfers (instance_id, from_user, to_user, reason)
  values (v_instance, null, p_user, 'chronicle');
  insert into public.pack_openings (user_id, pack_type, card_instance_ids, new_card_instance_ids)
  values (p_user, 'chronicle', array[v_instance], case when v_is_new then array[v_instance] else '{}'::uuid[] end)
  returning id into v_opening;
  insert into public.chronicle_cards (chronicle_id, user_id, instance_id, opening_id)
  values (p_chronicle, p_user, v_instance, v_opening);
  return v_opening;
end;
$$;

-- Pays one target on one track, once: the same prizes as an event target, the cards shown like a pack.
create function public.grant_chronicle_tier(p_user uuid, p_chronicle uuid, p_tier integer, p_track text)
returns void
language plpgsql
volatile
set search_path = ''
as $$
declare
  v_row public.chronicle_tiers;
  v_reward uuid := gen_random_uuid();
  v_definition uuid;
  v_instance uuid;
  v_instance_ids uuid[] := '{}';
  v_new_ids uuid[] := '{}';
  v_opening uuid;
  v_openings uuid[] := '{}';
begin
  select * into v_row from public.chronicle_tiers t
  where t.chronicle_id = p_chronicle and t.tier = p_tier and t.track = p_track;

  insert into public.chronicle_rewards (id, chronicle_id, tier, track, user_id, coins, packs, shards, seen_at)
  values (
    v_reward, p_chronicle, p_tier, p_track, p_user,
    coalesce(v_row.coins, 0), coalesce(v_row.packs, 0), coalesce(v_row.shards, 0),
    -- Nothing to show: already seen.
    case when v_row.chronicle_id is null then now() end
  )
  on conflict do nothing;
  if not found or v_row.chronicle_id is null then
    return; -- Already paid, or nothing on this target.
  end if;

  if v_row.coins > 0 then
    insert into public.coin_ledger (user_id, amount, reason, ref_id)
    values (p_user, v_row.coins, 'chronicle_reward', v_reward);
  end if;
  perform public.grant_reward_shards(p_user, v_row.shards, 'chronicle_reward', v_reward);

  for i in 1..coalesce(cardinality(v_row.card_definition_ids), 0) loop
    v_definition := v_row.card_definition_ids[i];
    insert into public.card_instances (definition_id, owner_id, acquired_via, variant_id)
    values (v_definition, p_user, 'chronicle', v_row.card_variant_ids[i])
    returning id into v_instance;
    insert into public.card_transfers (instance_id, from_user, to_user, reason)
    values (v_instance, null, p_user, 'chronicle');
    if (select count(*) from public.card_instances c where c.owner_id = p_user and c.definition_id = v_definition) = 1 then
      v_new_ids := v_new_ids || v_instance;
    end if;
    v_instance_ids := v_instance_ids || v_instance;
  end loop;

  if cardinality(v_instance_ids) > 0 then
    insert into public.pack_openings (user_id, pack_type, card_instance_ids, new_card_instance_ids)
    values (p_user, 'chronicle', v_instance_ids, v_new_ids)
    returning id into v_opening;
    v_openings := v_openings || v_opening;
  end if;

  for i in 1..v_row.packs loop
    v_openings := v_openings || public.open_pack(p_user, 'standard');
  end loop;

  update public.chronicle_rewards set opening_ids = v_openings where id = v_reward;
end;
$$;

-- Pays every target reached and not paid yet: the free track always, the premium one if bought.
create function public.pay_chronicle_tiers(p_user uuid, p_chronicle uuid)
returns void
language plpgsql
volatile
set search_path = ''
as $$
declare
  v_reached integer := coalesce(public.chronicle_reached(p_user, p_chronicle), 0);
  v_premium boolean := exists (
    select 1 from public.chronicle_premium p where p.chronicle_id = p_chronicle and p.user_id = p_user
  );
begin
  for v_tier in 1..v_reached loop
    perform public.grant_chronicle_tier(p_user, p_chronicle, v_tier, 'free');
    if v_premium then
      perform public.grant_chronicle_tier(p_user, p_chronicle, v_tier, 'premium');
    end if;
  end loop;
end;
$$;

-- Records the points of one match or one Emergenza threat and pays the targets reached.
-- p_plays: threats a copy of the protagonist played; p_wins: those it won. Returns the points.
create function public.award_chronicle_points(
  p_user uuid, p_source text, p_ref uuid, p_round integer, p_opponent uuid, p_plays integer, p_wins integer
)
returns integer
language plpgsql
volatile
set search_path = ''
as $$
declare
  v_chronicle public.chronicles;
  v_day date := public.game_day();
  v_first boolean;
  v_today integer;
  v_points integer;
begin
  if p_user is null or coalesce(p_plays, 0) <= 0 then
    return 0;
  end if;
  select * into v_chronicle from public.chronicles c where c.id = public.current_chronicle_id();
  if v_chronicle.id is null then
    return 0;
  end if;

  -- Against the same player only a few matches count, as in the events.
  if p_opponent is not null and (
    select count(distinct p.ref_id) from public.chronicle_points p
    where p.chronicle_id = v_chronicle.id and p.user_id = p_user and p.opponent_id = p_opponent
      and p.created_at > now() - make_interval(hours => public.config_int('chronicle.same_opponent_window_hours'))
  ) >= public.config_int('chronicle.same_opponent_matches') then
    return 0;
  end if;

  select count(*) = 0, coalesce(sum(p.points), 0) into v_first, v_today
  from public.chronicle_points p
  where p.chronicle_id = v_chronicle.id and p.user_id = p_user and p.day = v_day;

  v_points := p_plays * v_chronicle.play_points
    + least(greatest(coalesce(p_wins, 0), 0), p_plays) * v_chronicle.win_points
    + case when v_first then v_chronicle.first_of_day_points else 0 end;
  v_points := least(v_points, v_chronicle.daily_cap - v_today);
  if v_points <= 0 then
    return 0;
  end if;

  insert into public.chronicle_points (
    chronicle_id, user_id, source, ref_id, round, opponent_id, plays, wins, first_of_day, points, day
  ) values (
    v_chronicle.id, p_user, p_source, p_ref, coalesce(p_round, 0), p_opponent, p_plays,
    least(greatest(coalesce(p_wins, 0), 0), p_plays), v_first, v_points, v_day
  )
  on conflict do nothing;
  if not found then
    return 0;
  end if;

  perform public.pay_chronicle_tiers(p_user, v_chronicle.id);
  return v_points;
end;
$$;

revoke execute on function public.chronicle_tier_count(date) from public, anon, authenticated;
revoke execute on function public.current_chronicle_id(timestamptz) from public, anon, authenticated;
revoke execute on function public.chronicle_total(uuid, uuid) from public, anon, authenticated;
revoke execute on function public.chronicle_reached(uuid, uuid) from public, anon, authenticated;
revoke execute on function public.chronicle_card_payload(uuid, uuid) from public, anon, authenticated;
revoke execute on function public.chronicle_reward_payload(public.chronicle_tiers) from public, anon, authenticated;
revoke execute on function public.ensure_chronicle_card(uuid, uuid) from public, anon, authenticated;
revoke execute on function public.grant_chronicle_tier(uuid, uuid, integer, text) from public, anon, authenticated;
revoke execute on function public.pay_chronicle_tiers(uuid, uuid) from public, anon, authenticated;
revoke execute on function public.award_chronicle_points(uuid, text, uuid, integer, uuid, integer, integer)
  from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- Where the points come from. Abandoned matches count for nobody, as for events.
-- ---------------------------------------------------------------------------

-- A finished match: each threat a player's own copy of the protagonist played. Classic and
-- Allarme Triplo count the threats it won; the other formats (Grande Minaccia, Quadrante),
-- where one card does not win a threat alone, count one win when the side won the match.
create function public.award_match_chronicle_points()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_protagonist uuid;
  v_side text;
  v_user uuid;
  v_plays integer;
  v_wins integer;
begin
  if new.status <> 'finished' or old.status = 'finished' or new.end_reason is distinct from 'completed' then
    return new;
  end if;
  select c.protagonist_id into v_protagonist from public.chronicles c where c.id = public.current_chronicle_id();
  if v_protagonist is null then
    return new;
  end if;
  foreach v_side in array array['a', 'b'] loop
    v_user := case v_side when 'a' then new.player_a else new.player_b end;
    continue when v_user is null; -- a bot
    select count(*)::integer, (count(*) filter (where mr.winner_side = v_side))::integer
    into v_plays, v_wins
    from public.round_plays rp
    join public.match_rounds mr on mr.match_id = rp.match_id and mr.round = rp.round
    where rp.match_id = new.id and rp.side = v_side and rp.definition_id = v_protagonist
      and rp.card_instance_id is not null;
    if new.format not in ('classic', 'triple') then
      v_wins := case when v_plays > 0 and new.result = v_side then 1 else 0 end;
    end if;
    perform public.award_chronicle_points(
      v_user, 'match', new.id, 0,
      case v_side when 'a' then new.player_b else new.player_a end,
      v_plays, v_wins
    );
  end loop;
  return new;
end;
$$;

revoke execute on function public.award_match_chronicle_points() from public, anon, authenticated;

create trigger matches_award_chronicle_points
  after update of status on public.matches
  for each row execute function public.award_match_chronicle_points();

-- A threat of the daily Emergenza faced by the protagonist: passed counts as won.
create function public.award_emergency_chronicle_points()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_protagonist uuid;
begin
  select c.protagonist_id into v_protagonist from public.chronicles c where c.id = public.current_chronicle_id();
  if v_protagonist is null or new.definition_id <> v_protagonist then
    return new;
  end if;
  perform public.award_chronicle_points(r.user_id, 'emergency', r.id, new.round, null, 1, new.passed::integer)
  from public.emergency_runs r where r.id = new.run_id;
  return new;
end;
$$;

revoke execute on function public.award_emergency_chronicle_points() from public, anon, authenticated;

create trigger emergency_plays_award_chronicle_points
  after insert on public.emergency_plays
  for each row execute function public.award_emergency_chronicle_points();

-- ---------------------------------------------------------------------------
-- What the player reads.
-- ---------------------------------------------------------------------------

-- A Cronaca as one player sees it: the pieces of the chart past their targets in full, the
-- others only as a numbered outline, never their drawing or text.
create function public.chronicle_payload(p_chronicle uuid, p_user uuid)
returns jsonb
language plpgsql
stable
set search_path = ''
as $$
declare
  v_chronicle public.chronicles;
  v_count integer;
  v_total integer;
  v_reached integer;
begin
  select * into v_chronicle from public.chronicles c where c.id = p_chronicle;
  if v_chronicle.id is null then
    return null;
  end if;
  v_count := public.chronicle_tier_count(v_chronicle.month);
  v_total := public.chronicle_total(p_user, p_chronicle);
  v_reached := least(v_total / v_chronicle.tier_points, v_count);

  return jsonb_build_object(
    'id', v_chronicle.id,
    'month', v_chronicle.month,
    'title', v_chronicle.title,
    'description', v_chronicle.description,
    'starts_at', v_chronicle.starts_at,
    'ends_at', v_chronicle.ends_at,
    'protagonist', public.card_payload(v_chronicle.protagonist_id),
    'tier_count', v_count,
    'tier_points', v_chronicle.tier_points,
    'daily_cap', v_chronicle.daily_cap,
    'points', jsonb_build_object(
      'play', v_chronicle.play_points,
      'win', v_chronicle.win_points,
      'first_of_day', v_chronicle.first_of_day_points
    ),
    'premium_price', v_chronicle.premium_price,
    'pieces', (
      select coalesce(jsonb_agg(
        case when (p.piece ->> 'tier')::integer <= v_reached then
          p.piece || jsonb_build_object(
            'locked', false,
            'card', case when d.id is null then null else public.chronicle_card_payload(d.id, (
              select v.id from public.card_variants v where v.definition_id = d.id and v.style = p.piece ->> 'style'
            )) end
          )
        else
          jsonb_build_object('tier', (p.piece ->> 'tier')::integer, 'kind', p.piece ->> 'kind', 'locked', true)
        end
        order by (p.piece ->> 'tier')::integer
      ), '[]'::jsonb)
      from jsonb_array_elements(v_chronicle.pieces) as p(piece)
      left join public.card_definitions d on d.code = p.piece ->> 'code'
    ),
    'tiers', (
      select jsonb_agg(jsonb_build_object(
        'tier', g.tier,
        'points', g.tier * v_chronicle.tier_points,
        'free', public.chronicle_reward_payload(f),
        'premium', public.chronicle_reward_payload(pr),
        'reached', g.tier <= v_reached
      ) order by g.tier)
      from generate_series(1, v_count) as g(tier)
      left join public.chronicle_tiers f on f.chronicle_id = p_chronicle and f.tier = g.tier and f.track = 'free'
      left join public.chronicle_tiers pr on pr.chronicle_id = p_chronicle and pr.tier = g.tier and pr.track = 'premium'
    ),
    'me', jsonb_build_object(
      'total', v_total,
      'today', (
        select coalesce(sum(p.points), 0) from public.chronicle_points p
        where p.chronicle_id = p_chronicle and p.user_id = p_user and p.day = public.game_day()
      ),
      'reached', v_reached,
      'premium', exists (
        select 1 from public.chronicle_premium p where p.chronicle_id = p_chronicle and p.user_id = p_user
      ),
      -- The pass card: shown with the pack reveal the first time.
      'card', (
        select jsonb_build_object('opening_id', c.opening_id, 'seen', c.seen_at is not null, 'granted_at', c.granted_at)
        from public.chronicle_cards c where c.chronicle_id = p_chronicle and c.user_id = p_user
      ),
      -- Prizes paid and not seen yet: their cards and packs open with the pack reveal.
      'unseen', (
        select coalesce(jsonb_agg(jsonb_build_object(
          'tier', r.tier, 'track', r.track, 'coins', r.coins, 'packs', r.packs, 'shards', r.shards,
          'opening_ids', to_jsonb(r.opening_ids)
        ) order by r.tier, r.track), '[]'::jsonb)
        from public.chronicle_rewards r
        where r.chronicle_id = p_chronicle and r.user_id = p_user and r.seen_at is null
      )
    )
  );
end;
$$;

-- The next Cronaca already scheduled, for the teaser at the bottom of the chart.
create function public.chronicle_next_payload()
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'month', c.month,
    'title', c.title,
    'starts_at', c.starts_at,
    'protagonist', public.card_payload(c.protagonist_id)
  )
  from public.chronicles c
  where c.is_active and c.starts_at > now()
  order by c.starts_at
  limit 1
$$;

revoke execute on function public.chronicle_payload(uuid, uuid) from public, anon, authenticated;
revoke execute on function public.chronicle_next_payload() from public, anon, authenticated;

-- The running Cronaca: gives the pass card the first time the player opens it this month.
create function public.get_chronicle()
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_id uuid := public.current_chronicle_id();
begin
  if v_uid is null then
    raise exception 'not_authenticated' using errcode = '42501';
  end if;
  if v_id is not null then
    perform public.ensure_chronicle_card(v_uid, v_id);
  end if;
  return jsonb_build_object(
    'chronicle', case when v_id is null then null else public.chronicle_payload(v_id, v_uid) end,
    'next', public.chronicle_next_payload(),
    'server_now', now()
  );
end;
$$;

revoke execute on function public.get_chronicle() from public, anon;
grant execute on function public.get_chronicle() to authenticated;

-- Buys the premium track of the running Cronaca: pays at once the premium prizes of the targets
-- already reached. Fails with "insufficient_coins", "chronicle_not_running" or "chronicle_premium_owned".
create function public.buy_chronicle_premium()
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_id uuid := public.current_chronicle_id();
  v_price integer;
begin
  if v_uid is null then
    raise exception 'not_authenticated' using errcode = '42501';
  end if;
  if v_id is null then
    raise exception 'chronicle_not_running';
  end if;

  -- Lock the player so concurrent purchases cannot overdraw the balance.
  perform 1 from public.profiles where id = v_uid for update;
  if not found then
    raise exception 'profile_not_found' using errcode = 'P0002';
  end if;
  if exists (select 1 from public.chronicle_premium p where p.chronicle_id = v_id and p.user_id = v_uid) then
    raise exception 'chronicle_premium_owned';
  end if;

  select c.premium_price into v_price from public.chronicles c where c.id = v_id;
  if public.coin_balance(v_uid) < v_price then
    raise exception 'insufficient_coins';
  end if;

  insert into public.chronicle_premium (chronicle_id, user_id, price) values (v_id, v_uid, v_price);
  insert into public.coin_ledger (user_id, amount, reason, ref_id)
  values (v_uid, -v_price, 'chronicle_premium', v_id);
  perform public.ensure_chronicle_card(v_uid, v_id);
  perform public.pay_chronicle_tiers(v_uid, v_id);

  return jsonb_build_object(
    'chronicle', public.chronicle_payload(v_id, v_uid),
    'next', public.chronicle_next_payload(),
    'server_now', now()
  );
end;
$$;

revoke execute on function public.buy_chronicle_premium() from public, anon;
grant execute on function public.buy_chronicle_premium() to authenticated;

-- The player saw the prizes (and the pass card) of a Cronaca.
create function public.mark_chronicle_rewards_seen(p_chronicle uuid)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then
    raise exception 'not_authenticated' using errcode = '42501';
  end if;
  update public.chronicle_rewards set seen_at = now()
  where chronicle_id = p_chronicle and user_id = v_uid and seen_at is null;
  update public.chronicle_cards set seen_at = now()
  where chronicle_id = p_chronicle and user_id = v_uid and seen_at is null;
end;
$$;

revoke execute on function public.mark_chronicle_rewards_seen(uuid) from public, anon;
grant execute on function public.mark_chronicle_rewards_seen(uuid) to authenticated;

-- What one match (or Emergenza run) earned the player in the Cronaca; null when nothing.
create function public.get_chronicle_points_for(p_ref_id uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select case when count(*) = 0 then null else jsonb_build_object(
    'points', sum(p.points)::integer,
    'title', min(c.title),
    'protagonist', min(d.name)
  ) end
  from public.chronicle_points p
  join public.chronicles c on c.id = p.chronicle_id
  join public.card_definitions d on d.id = c.protagonist_id
  where p.ref_id = p_ref_id and p.user_id = auth.uid()
$$;

revoke execute on function public.get_chronicle_points_for(uuid) from public, anon;
grant execute on function public.get_chronicle_points_for(uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- Editor → Cronache: admins only, every function checks is_admin() on the server.
-- ---------------------------------------------------------------------------

create function public.admin_chronicles_payload()
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'chronicles', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', c.id,
        'month', c.month,
        'starts_at', c.starts_at,
        'ends_at', c.ends_at,
        'title', c.title,
        'description', c.description,
        'protagonist', public.card_payload(c.protagonist_id),
        'pieces', c.pieces,
        'premium_price', c.premium_price,
        'tier_points', c.tier_points,
        'daily_cap', c.daily_cap,
        'play_points', c.play_points,
        'win_points', c.win_points,
        'first_of_day_points', c.first_of_day_points,
        'is_active', c.is_active,
        'tier_count', public.chronicle_tier_count(c.month),
        'tiers', coalesce((
          select jsonb_agg(jsonb_build_object(
            'tier', t.tier,
            'track', t.track,
            'coins', t.coins,
            'packs', t.packs,
            'shards', t.shards,
            'cards', (
              select coalesce(jsonb_agg(jsonb_build_object(
                'code', d.code, 'name', d.name, 'style', v.style, 'style_name', v.style_name
              ) order by u.ord), '[]'::jsonb)
              from unnest(t.card_definition_ids, t.card_variant_ids) with ordinality as u(definition_id, variant_id, ord)
              join public.card_definitions d on d.id = u.definition_id
              left join public.card_variants v on v.id = u.variant_id
            )
          ) order by t.tier, t.track)
          from public.chronicle_tiers t where t.chronicle_id = c.id
        ), '[]'::jsonb),
        'stats', jsonb_build_object(
          'players', (select count(distinct p.user_id) from public.chronicle_points p where p.chronicle_id = c.id),
          'cards', (select count(*) from public.chronicle_cards k where k.chronicle_id = c.id),
          'premium', (select count(*) from public.chronicle_premium k where k.chronicle_id = c.id),
          'completed', (
            select count(*) from (
              select p.user_id from public.chronicle_points p where p.chronicle_id = c.id
              group by p.user_id
              having sum(p.points) >= c.tier_points * public.chronicle_tier_count(c.month)
            ) s
          )
        )
      ) order by c.month desc)
      from public.chronicles c
    ), '[]'::jsonb),
    -- The cards a Cronaca can use (protagonist, chart, prizes), with every drawing: the exclusive
    -- ones (is_active = false) are those made for a Cronaca.
    'cards', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'code', d.code,
        'name', d.name,
        'rarity', r.name,
        'rarity_code', d.rarity_code,
        'rank', r.rank,
        'faction', d.faction,
        'variants', (
          select coalesce(jsonb_agg(jsonb_build_object(
            'style', v.style, 'name', v.style_name, 'exclusive', not v.is_active
          ) order by v.is_active, v.style_name), '[]'::jsonb)
          from public.card_variants v where v.definition_id = d.id
        )
      ) order by d.name), '[]'::jsonb)
      from public.card_definitions d
      join public.rarity_definitions r on r.code = d.rarity_code
      where d.is_active and d.unlock_level is null
    ),
    'defaults', jsonb_build_object(
      'premium_price', public.config_int('chronicle.premium_price'),
      'tier_points', public.config_int('chronicle.tier_points'),
      'daily_cap', public.config_int('chronicle.daily_cap'),
      'play_points', public.config_int('chronicle.play_points'),
      'win_points', public.config_int('chronicle.win_points'),
      'first_of_day_points', public.config_int('chronicle.first_of_day_points'),
      'max_shards', public.config_int('shards.max_reward')
    ),
    'server_now', now()
  )
$$;

revoke execute on function public.admin_chronicles_payload() from public, anon, authenticated;

create function public.admin_list_chronicles()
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
  return public.admin_chronicles_payload();
end;
$$;

revoke execute on function public.admin_list_chronicles() from public, anon;
grant execute on function public.admin_list_chronicles() to authenticated;

-- Whether the pieces of a chart are valid for a month of p_count targets: at most one per
-- target, a known kind, a name, short texts, and cards and drawings that exist.
create function public.chronicle_pieces_valid(p_pieces jsonb, p_count integer)
returns boolean
language plpgsql
stable
set search_path = ''
as $$
declare
  v_piece jsonb;
  v_tier integer;
  v_tiers integer[] := '{}';
  v_definition uuid;
begin
  if jsonb_typeof(p_pieces) <> 'array' or jsonb_array_length(p_pieces) > 31 then
    return false;
  end if;
  for v_piece in select * from jsonb_array_elements(p_pieces) loop
    if jsonb_typeof(v_piece) <> 'object' or coalesce(jsonb_typeof(v_piece -> 'tier'), '') <> 'number' then
      return false;
    end if;
    v_tier := (v_piece ->> 'tier')::integer;
    if v_tier < 1 or v_tier > p_count or v_tier = any (v_tiers)
       or coalesce(v_piece ->> 'kind', '') not in ('moment', 'ally', 'enemy', 'shift', 'oracle', 'passage')
       or char_length(coalesce(trim(v_piece ->> 'name'), '')) not between 1 and 40
       or char_length(coalesce(v_piece ->> 'sub', '')) > 40
       or char_length(coalesce(v_piece ->> 'text', '')) > 300
       or char_length(coalesce(v_piece ->> 'tag', '')) > 40
       or char_length(coalesce(v_piece ->> 'initial', '')) > 2 then
      return false;
    end if;
    v_tiers := v_tiers || v_tier;
    if v_piece ? 'code' and v_piece ->> 'code' is not null then
      select d.id into v_definition from public.card_definitions d where d.code = v_piece ->> 'code';
      if v_definition is null then
        return false;
      end if;
      if v_piece ? 'style' and v_piece ->> 'style' is not null and not exists (
        select 1 from public.card_variants v where v.definition_id = v_definition and v.style = v_piece ->> 'style'
      ) then
        return false;
      end if;
    elsif v_piece ? 'style' and v_piece ->> 'style' is not null then
      return false;
    end if;
  end loop;
  return true;
end;
$$;

revoke execute on function public.chronicle_pieces_valid(jsonb, integer) from public, anon, authenticated;

-- Creates (p_id null) or changes a Cronaca. p_data: {month, title, description, protagonist_code,
-- premium_price, tier_points, daily_cap, play_points, win_points, first_of_day_points, pieces,
-- tiers: [{tier, track, coins, packs, shards, cards: [{code, style}]}]}. A Cronaca that has started
-- changes only its title, description and the texts of its chart; one that has ended does not change.
create function public.admin_save_chronicle(p_id uuid, p_data jsonb)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_existing public.chronicles;
  v_month date;
  v_count integer;
  v_title text := trim(coalesce(p_data ->> 'title', ''));
  v_description text := trim(coalesce(p_data ->> 'description', ''));
  v_pieces jsonb := coalesce(p_data -> 'pieces', '[]'::jsonb);
  v_protagonist uuid;
  v_numbers integer[];
  v_tier jsonb;
  v_card jsonb;
  v_seen text[] := '{}';
  v_definition uuid;
  v_variant uuid;
  v_definitions uuid[];
  v_variants uuid[];
  v_id uuid;
  v_zone text := public.config_text('time.daily_reset_time_zone');
begin
  if not public.is_admin() then
    raise exception 'not_admin' using errcode = '42501';
  end if;

  if p_id is not null then
    select * into v_existing from public.chronicles c where c.id = p_id for update;
    if v_existing.id is null then
      raise exception 'chronicle_not_found';
    end if;
    if v_existing.ends_at <= now() then
      raise exception 'chronicle_ended';
    end if;
  end if;

  if char_length(v_title) not between 3 and 60 or char_length(v_description) > 300 then
    raise exception 'chronicle_bad_text';
  end if;

  -- Started: only the texts change, the rules stay those the players are playing.
  if v_existing.id is not null and v_existing.starts_at <= now() then
    if not public.chronicle_pieces_valid(v_pieces, public.chronicle_tier_count(v_existing.month)) then
      raise exception 'chronicle_bad_pieces';
    end if;
    update public.chronicles
    set title = v_title, description = v_description, pieces = v_pieces, updated_at = now()
    where id = p_id;
    return public.admin_chronicles_payload();
  end if;

  begin
    v_month := (p_data ->> 'month')::date;
  exception when others then
    raise exception 'chronicle_bad_month';
  end;
  if v_month is null or extract(day from v_month) <> 1
     or timezone(v_zone, (v_month + interval '1 month')::timestamp) <= now() then
    raise exception 'chronicle_bad_month';
  end if;
  v_count := public.chronicle_tier_count(v_month);

  select d.id into v_protagonist from public.card_definitions d
  where d.code = p_data ->> 'protagonist_code' and d.is_active and d.unlock_level is null;
  if v_protagonist is null then
    raise exception 'chronicle_bad_protagonist';
  end if;

  begin
    v_numbers := array[
      coalesce((p_data ->> 'premium_price')::integer, public.config_int('chronicle.premium_price')),
      coalesce((p_data ->> 'tier_points')::integer, public.config_int('chronicle.tier_points')),
      coalesce((p_data ->> 'daily_cap')::integer, public.config_int('chronicle.daily_cap')),
      coalesce((p_data ->> 'play_points')::integer, public.config_int('chronicle.play_points')),
      coalesce((p_data ->> 'win_points')::integer, public.config_int('chronicle.win_points')),
      coalesce((p_data ->> 'first_of_day_points')::integer, public.config_int('chronicle.first_of_day_points'))
    ];
  exception when others then
    raise exception 'chronicle_bad_numbers';
  end;
  if v_numbers[1] not between 1 and 100000 or v_numbers[2] not between 1 and 10000
     or v_numbers[3] not between 1 and 100000 or v_numbers[4] not between 0 and 1000
     or v_numbers[5] not between 0 and 1000 or v_numbers[6] not between 0 and 1000
     or v_numbers[4] + v_numbers[5] + v_numbers[6] = 0 then
    raise exception 'chronicle_bad_numbers';
  end if;

  if not public.chronicle_pieces_valid(v_pieces, v_count) then
    raise exception 'chronicle_bad_pieces';
  end if;

  if jsonb_typeof(coalesce(p_data -> 'tiers', '[]'::jsonb)) <> 'array' then
    raise exception 'chronicle_bad_tiers';
  end if;

  begin
    if v_existing.id is null then
      insert into public.chronicles (
        month, starts_at, ends_at, title, description, protagonist_id, pieces, premium_price, tier_points,
        daily_cap, play_points, win_points, first_of_day_points, created_by
      ) values (
        v_month, timezone(v_zone, v_month::timestamp), timezone(v_zone, (v_month + interval '1 month')::timestamp),
        v_title, v_description, v_protagonist, v_pieces, v_numbers[1], v_numbers[2],
        v_numbers[3], v_numbers[4], v_numbers[5], v_numbers[6], auth.uid()
      )
      returning id into v_id;
    else
      update public.chronicles set
        month = v_month,
        starts_at = timezone(v_zone, v_month::timestamp),
        ends_at = timezone(v_zone, (v_month + interval '1 month')::timestamp),
        title = v_title, description = v_description, protagonist_id = v_protagonist, pieces = v_pieces,
        premium_price = v_numbers[1], tier_points = v_numbers[2], daily_cap = v_numbers[3],
        play_points = v_numbers[4], win_points = v_numbers[5], first_of_day_points = v_numbers[6],
        updated_at = now()
      where id = p_id;
      v_id := p_id;
      delete from public.chronicle_tiers where chronicle_id = v_id;
    end if;
  exception when unique_violation then
    raise exception 'chronicle_month_taken';
  end;

  for v_tier in select * from jsonb_array_elements(coalesce(p_data -> 'tiers', '[]'::jsonb)) loop
    if jsonb_typeof(v_tier) <> 'object'
       or coalesce(v_tier ->> 'track', '') not in ('free', 'premium')
       or coalesce(jsonb_typeof(v_tier -> 'tier'), '') <> 'number'
       or (v_tier ->> 'tier')::integer not between 1 and v_count
       or (v_tier ->> 'tier') || ':' || (v_tier ->> 'track') = any (v_seen)
       or coalesce((v_tier ->> 'coins')::integer, 0) not between 0 and 100000
       or coalesce((v_tier ->> 'packs')::integer, 0) not between 0 and 20
       or coalesce((v_tier ->> 'shards')::integer, 0) not between 0 and public.config_int('shards.max_reward')
       or jsonb_typeof(coalesce(v_tier -> 'cards', '[]'::jsonb)) <> 'array'
       or jsonb_array_length(coalesce(v_tier -> 'cards', '[]'::jsonb)) > 5 then
      raise exception 'chronicle_bad_tiers';
    end if;
    v_seen := v_seen || ((v_tier ->> 'tier') || ':' || (v_tier ->> 'track'));
    v_definitions := '{}';
    v_variants := '{}';
    for v_card in select * from jsonb_array_elements(coalesce(v_tier -> 'cards', '[]'::jsonb)) loop
      select d.id into v_definition from public.card_definitions d
      where d.code = v_card ->> 'code' and d.is_active and d.unlock_level is null;
      if v_definition is null then
        raise exception 'chronicle_bad_tiers';
      end if;
      v_variant := null;
      if v_card ->> 'style' is not null then
        select v.id into v_variant from public.card_variants v
        where v.definition_id = v_definition and v.style = v_card ->> 'style';
        if v_variant is null then
          raise exception 'chronicle_bad_tiers';
        end if;
      end if;
      v_definitions := array_append(v_definitions, v_definition);
      v_variants := array_append(v_variants, v_variant);
    end loop;
    if coalesce((v_tier ->> 'coins')::integer, 0) + coalesce((v_tier ->> 'packs')::integer, 0)
       + coalesce((v_tier ->> 'shards')::integer, 0) + cardinality(v_definitions) > 0 then
      insert into public.chronicle_tiers (
        chronicle_id, tier, track, coins, packs, shards, card_definition_ids, card_variant_ids
      ) values (
        v_id, (v_tier ->> 'tier')::integer, v_tier ->> 'track',
        coalesce((v_tier ->> 'coins')::integer, 0), coalesce((v_tier ->> 'packs')::integer, 0),
        coalesce((v_tier ->> 'shards')::integer, 0), v_definitions, v_variants
      );
    end if;
  end loop;

  return public.admin_chronicles_payload();
end;
$$;

revoke execute on function public.admin_save_chronicle(uuid, jsonb) from public, anon;
grant execute on function public.admin_save_chronicle(uuid, jsonb) to authenticated;

create function public.admin_set_chronicle_active(p_id uuid, p_active boolean)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'not_admin' using errcode = '42501';
  end if;
  update public.chronicles set is_active = p_active, updated_at = now() where id = p_id;
  if not found then
    raise exception 'chronicle_not_found';
  end if;
  return public.admin_chronicles_payload();
end;
$$;

revoke execute on function public.admin_set_chronicle_active(uuid, boolean) from public, anon;
grant execute on function public.admin_set_chronicle_active(uuid, boolean) to authenticated;

-- Only a Cronaca nobody has touched: no pass card given, no points, no premium.
create function public.admin_delete_chronicle(p_id uuid)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'not_admin' using errcode = '42501';
  end if;
  if exists (select 1 from public.chronicle_cards c where c.chronicle_id = p_id)
     or exists (select 1 from public.chronicle_points p where p.chronicle_id = p_id)
     or exists (select 1 from public.chronicle_premium p where p.chronicle_id = p_id) then
    raise exception 'chronicle_in_use';
  end if;
  delete from public.chronicles where id = p_id;
  if not found then
    raise exception 'chronicle_not_found';
  end if;
  return public.admin_chronicles_payload();
end;
$$;

revoke execute on function public.admin_delete_chronicle(uuid) from public, anon;
grant execute on function public.admin_delete_chronicle(uuid) to authenticated;
