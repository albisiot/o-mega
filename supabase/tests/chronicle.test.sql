-- Integration test for the Cronaca del mese (SPEC §8.9, docs/PASS.md): the editor, the pass
-- card, the points that only the protagonist earns, the daily cap and the same-opponent limit,
-- the targets on both tracks and the premium purchase. Service-only functions are called as the
-- database owner. Runs inside a rolled-back transaction: npm run test:db

begin;

insert into auth.users (id, aud, role, email, raw_user_meta_data, created_at, updated_at) values
  ('00000000-0000-4000-8000-0000000c0a01', 'authenticated', 'authenticated', 'cr-a@example.test', '{"full_name": "Cronaca A"}', now(), now()),
  ('00000000-0000-4000-8000-0000000c0b02', 'authenticated', 'authenticated', 'cr-b@example.test', '{"full_name": "Cronaca B"}', now(), now()),
  ('00000000-0000-4000-8000-0000000c0c03', 'authenticated', 'authenticated', 'cr-m@example.test', '{"full_name": "Cronaca M"}', now(), now());

set local role authenticated;
select set_config('request.jwt.claims', '{"sub": "00000000-0000-4000-8000-0000000c0a01", "role": "authenticated"}', true);
select public.bootstrap_player();
select set_config('request.jwt.claims', '{"sub": "00000000-0000-4000-8000-0000000c0b02", "role": "authenticated"}', true);
select public.bootstrap_player();
select set_config('request.jwt.claims', '{"sub": "00000000-0000-4000-8000-0000000c0c03", "role": "authenticated"}', true);
select public.bootstrap_player();
reset role;

insert into public.admin_users (user_id) values ('00000000-0000-4000-8000-0000000c0c03');
-- The test runs in the real month: a real Cronaca of this month steps aside.
delete from public.chronicles where month = date_trunc('month', timezone('Europe/Rome', now()))::date;

create function pg_temp.as_user(p_user uuid) returns void language sql as $$
  select set_config('request.jwt.claims', jsonb_build_object('sub', p_user, 'role', 'authenticated')::text, true)
$$;

create function pg_temp.starters(p_user uuid, p_count integer) returns uuid[] language sql as $$
  select array_agg(s.id) from (
    select id from public.card_instances
    where owner_id = p_user and is_starter and acquired_via = 'starter' order by acquired_at, id limit p_count
  ) s
$$;

create function pg_temp.play(p_instance uuid, p_score integer) returns jsonb language sql as $$
  select jsonb_build_object('card_instance_id', p_instance,
    'definition_id', (select definition_id from public.card_instances where id = p_instance),
    'base', p_score, 'bonus', 0, 'score', p_score, 'highest', least(p_score, 10), 'auto_played', false)
$$;

-- A wins the first three rounds of a match, and so the match.
create function pg_temp.a_wins(p_match uuid) returns void language plpgsql as $$
declare
  v_a uuid[] := (select card_instance_ids from public.match_teams where match_id = p_match and side = 'a');
  v_b uuid[] := (select card_instance_ids from public.match_teams where match_id = p_match and side = 'b');
  v_pa uuid := (select player_a from public.matches where id = p_match);
  v_pb uuid := (select player_b from public.matches where id = p_match);
begin
  for i in 1..3 loop
    perform public.match_submit_play(v_pa, p_match, i, v_a[i]);
    perform public.match_submit_play(v_pb, p_match, i, v_b[i]);
    perform public.match_record_round(p_match, i, pg_temp.play(v_a[i], 20), pg_temp.play(v_b[i], 4), 'a',
      case when i = 3 then 'a' end);
  end loop;
end;
$$;

do $$
declare
  v_threats uuid[];
begin
  select array_agg(t.id order by l.ord) into v_threats
  from unnest(array[1, 5, 3, 3, 2]) with ordinality as l(level, ord)
  cross join lateral (
    select id from public.threat_definitions where level = l.level
    order by code offset (case when l.ord = 4 then 1 else 0 end) limit 1
  ) t;
  perform set_config('test.threats', v_threats::text, true);
end $$;

-- The editor: admins only, and only valid Cronache.
set local role authenticated;

do $$
declare
  v_month text := to_char(date_trunc('month', timezone('Europe/Rome', now())), 'YYYY-MM-DD');
  v_data jsonb;
  v_payload jsonb;
begin
  v_data := jsonb_build_object(
    'month', v_month,
    'title', 'Cronaca di prova',
    'description', 'Solo per il test.',
    'protagonist_code', 'P057',
    'premium_price', 200,
    'tier_points', 50,
    'daily_cap', 100,
    'play_points', 10,
    'win_points', 15,
    'first_of_day_points', 25,
    'pieces', jsonb_build_array(
      jsonb_build_object('tier', 1, 'kind', 'ally', 'name', 'Keelstone', 'code', 'P055',
        'text', 'Sorveglia una bomba.', 'tag', 'S1 · Cap. 5'),
      jsonb_build_object('tier', 2, 'kind', 'moment', 'name', 'Holdout', 'code', 'P057', 'style', 'gold',
        'text', 'Tiene la chiave di volta.', 'tag', 'S1 · Cap. 5')
    ),
    'tiers', jsonb_build_array(
      jsonb_build_object('tier', 1, 'track', 'free', 'coins', 20),
      jsonb_build_object('tier', 1, 'track', 'premium', 'cards', jsonb_build_array(jsonb_build_object('code', 'P055'))),
      jsonb_build_object('tier', 2, 'track', 'free', 'shards', 2),
      jsonb_build_object('tier', 2, 'track', 'premium',
        'cards', jsonb_build_array(jsonb_build_object('code', 'P057', 'style', 'gold'))),
      -- Empty: not stored.
      jsonb_build_object('tier', 3, 'track', 'free')
    )
  );

  perform pg_temp.as_user('00000000-0000-4000-8000-0000000c0a01');
  begin
    perform public.admin_save_chronicle(null, v_data);
    raise exception 'ASSERT: a player saved a Cronaca';
  exception when insufficient_privilege then
    assert sqlerrm = 'not_admin', sqlerrm;
  end;

  perform pg_temp.as_user('00000000-0000-4000-8000-0000000c0c03');
  begin
    perform public.admin_save_chronicle(null, v_data || jsonb_build_object('month', '2020-01-01'));
    raise exception 'ASSERT: saved a month already over';
  exception when raise_exception then
    if sqlerrm like 'ASSERT:%' then raise; end if;
    assert sqlerrm = 'chronicle_bad_month', sqlerrm;
  end;
  begin
    perform public.admin_save_chronicle(null, v_data || jsonb_build_object('pieces',
      jsonb_build_array(jsonb_build_object('tier', 32, 'kind', 'ally', 'name', 'Troppo tardi'))));
    raise exception 'ASSERT: saved a piece past the last target';
  exception when raise_exception then
    if sqlerrm like 'ASSERT:%' then raise; end if;
    assert sqlerrm = 'chronicle_bad_pieces', sqlerrm;
  end;
  begin
    perform public.admin_save_chronicle(null, v_data || jsonb_build_object('tiers',
      jsonb_build_array(jsonb_build_object('tier', 1, 'track', 'free',
        'cards', jsonb_build_array(jsonb_build_object('code', 'P057', 'style', 'nessuno'))))));
    raise exception 'ASSERT: saved a prize with a drawing that does not exist';
  exception when raise_exception then
    if sqlerrm like 'ASSERT:%' then raise; end if;
    assert sqlerrm = 'chronicle_bad_tiers', sqlerrm;
  end;
  begin
    perform public.admin_save_chronicle(null, v_data || jsonb_build_object('protagonist_code', 'P078'));
    raise exception 'ASSERT: a level card became the protagonist';
  exception when raise_exception then
    if sqlerrm like 'ASSERT:%' then raise; end if;
    assert sqlerrm = 'chronicle_bad_protagonist', sqlerrm;
  end;

  v_payload := public.admin_save_chronicle(null, v_data);
  perform set_config('test.chronicle', (
    select c ->> 'id' from jsonb_array_elements(v_payload -> 'chronicles') c where c ->> 'month' = v_month
  ), true);
  assert (
    select (c ->> 'tier_count')::integer = extract(day from date_trunc('month', now()) + interval '1 month' - interval '1 day')
       and jsonb_array_length(c -> 'tiers') = 4
    from jsonb_array_elements(v_payload -> 'chronicles') c where c ->> 'month' = v_month
  ), 'one target per day, empty prizes not stored';

  begin
    perform public.admin_save_chronicle(null, v_data);
    raise exception 'ASSERT: two Cronache in one month';
  exception when raise_exception then
    if sqlerrm like 'ASSERT:%' then raise; end if;
    assert sqlerrm = 'chronicle_month_taken', sqlerrm;
  end;
end $$;

-- The pass card: once, bound to the account like a starter.
do $$
declare
  v_payload jsonb;
begin
  perform pg_temp.as_user('00000000-0000-4000-8000-0000000c0a01');
  v_payload := public.get_chronicle();
  assert v_payload -> 'chronicle' ->> 'id' = current_setting('test.chronicle'), 'the running Cronaca';
  assert v_payload -> 'chronicle' -> 'me' -> 'card' ->> 'opening_id' is not null, 'the pass card has its reveal';
  assert (v_payload -> 'chronicle' -> 'me' -> 'card' ->> 'seen')::boolean = false, 'the pass card is not seen yet';
  perform public.get_chronicle();
  perform pg_temp.as_user('00000000-0000-4000-8000-0000000c0b02');
  perform public.get_chronicle();
end $$;

reset role;

do $$
declare
  v_a uuid := '00000000-0000-4000-8000-0000000c0a01';
  v_card uuid;
begin
  assert (
    select count(*) = 1 from public.card_instances i join public.card_definitions d on d.id = i.definition_id
    where i.owner_id = v_a and d.code = 'P057'
  ), 'exactly one pass card';
  select i.id into v_card from public.card_instances i join public.card_definitions d on d.id = i.definition_id
  where i.owner_id = v_a and d.code = 'P057';
  assert (select is_starter and acquired_via = 'chronicle' and variant_id is null
          from public.card_instances where id = v_card), 'the pass card is bound and base';
  assert exists (select 1 from public.card_transfers where instance_id = v_card and reason = 'chronicle'), 'transfer ledger';
  assert (select convertible_copies from public.collection_summary(v_a) s
          where s.definition_id = (select definition_id from public.card_instances where id = v_card)) = 0,
    'the pass card is not convertible';
  perform set_config('test.card_a', v_card::text, true);
  perform set_config('test.card_b', (
    select i.id::text from public.card_instances i join public.card_definitions d on d.id = i.definition_id
    where i.owner_id = '00000000-0000-4000-8000-0000000c0b02' and d.code = 'P057'
  ), true);
end $$;

-- A match: the protagonist of A plays and wins a threat, the one of B plays and loses it.
do $$
declare
  v_a uuid := '00000000-0000-4000-8000-0000000c0a01';
  v_b uuid := '00000000-0000-4000-8000-0000000c0b02';
  v_chronicle uuid := current_setting('test.chronicle')::uuid;
  v_match uuid;
begin
  v_match := public.create_pvp_match('friendly',
    v_a, array[current_setting('test.card_a')::uuid] || pg_temp.starters(v_a, 4),
    v_b, array[current_setting('test.card_b')::uuid] || pg_temp.starters(v_b, 4),
    current_setting('test.threats')::uuid[]);
  perform pg_temp.a_wins(v_match);
  assert (select status = 'finished' from public.matches where id = v_match), 'the match did not finish';
  perform set_config('test.match', v_match::text, true);

  -- A: 10 played, 15 won, 25 first of the day. B: 10 and 25.
  assert public.chronicle_total(v_a, v_chronicle) = 50, 'A points: ' || public.chronicle_total(v_a, v_chronicle);
  assert public.chronicle_total(v_b, v_chronicle) = 35, 'B points: ' || public.chronicle_total(v_b, v_chronicle);
  assert public.chronicle_reached(v_a, v_chronicle) = 1 and public.chronicle_reached(v_b, v_chronicle) = 0, 'targets';
  assert (select sum(amount) from public.coin_ledger where user_id = v_a and reason = 'chronicle_reward') = 20,
    'the free prize of target 1';
  assert not exists (select 1 from public.chronicle_rewards where user_id = v_a and track = 'premium'),
    'premium paid without the purchase';
  assert not exists (select 1 from public.chronicle_rewards where user_id = v_b), 'B reached nothing';

  -- The same opponent: three matches in 24 hours, then nothing.
  assert public.award_chronicle_points(v_a, 'match', gen_random_uuid(), 0, v_b, 1, 0) = 10, 'second match';
  assert public.award_chronicle_points(v_a, 'match', gen_random_uuid(), 0, v_b, 1, 0) = 10, 'third match';
  assert public.award_chronicle_points(v_a, 'match', gen_random_uuid(), 0, v_b, 1, 0) = 0, 'fourth match vs the same player';
  -- Without the protagonist nothing counts.
  assert public.award_chronicle_points(v_a, 'match', gen_random_uuid(), 0, null, 0, 0) = 0, 'no protagonist';
  -- The daily cap: 100, the last award cut to what is left.
  assert public.award_chronicle_points(v_a, 'match', gen_random_uuid(), 0, null, 1, 1) = 25, 'a won threat';
  assert public.award_chronicle_points(v_a, 'match', gen_random_uuid(), 0, null, 1, 1) = 5, 'cut by the cap';
  assert public.award_chronicle_points(v_a, 'match', gen_random_uuid(), 0, null, 1, 1) = 0, 'over the cap';
  assert public.chronicle_total(v_a, v_chronicle) = 100, 'A at the cap';
  assert (select count(*) from public.chronicle_points where user_id = v_a and first_of_day) = 1, 'one first of the day';
  assert (select sum(amount) from public.shard_ledger where user_id = v_a and reason = 'chronicle_reward') = 2,
    'the free prize of target 2';

  -- Enough coins for the premium.
  insert into public.coin_ledger (user_id, amount, reason) values (v_a, 1000, 'admin_adjustment');
end $$;

set local role authenticated;

do $$
declare
  v_payload jsonb;
  v_pieces jsonb;
begin
  perform pg_temp.as_user('00000000-0000-4000-8000-0000000c0b02');
  v_pieces := public.get_chronicle() -> 'chronicle' -> 'pieces';
  assert (v_pieces -> 0 ->> 'locked')::boolean and not (v_pieces -> 0 ? 'text') and not (v_pieces -> 0 ? 'name'),
    'a locked piece shows its text or name';

  perform pg_temp.as_user('00000000-0000-4000-8000-0000000c0a01');
  assert (public.get_chronicle_points_for(current_setting('test.match')::uuid) ->> 'points')::integer = 50,
    'points of the match';
  v_payload := public.get_chronicle();
  v_pieces := v_payload -> 'chronicle' -> 'pieces';
  assert not (v_pieces -> 1 ->> 'locked')::boolean and v_pieces -> 1 -> 'card' -> 'variant' ->> 'style' = 'gold',
    'an unlocked piece shows its drawing';
  assert (v_payload -> 'chronicle' -> 'me' ->> 'reached')::integer = 2, 'two targets reached';
  assert jsonb_array_length(v_payload -> 'chronicle' -> 'tiers') = (v_payload -> 'chronicle' ->> 'tier_count')::integer,
    'one row per target';

  -- The premium track: paid in coins, the targets reached paid at once.
  v_payload := public.buy_chronicle_premium();
  assert (v_payload -> 'chronicle' -> 'me' ->> 'premium')::boolean, 'premium bought';
  begin
    perform public.buy_chronicle_premium();
    raise exception 'ASSERT: bought the premium twice';
  exception when raise_exception then
    if sqlerrm like 'ASSERT:%' then raise; end if;
    assert sqlerrm = 'chronicle_premium_owned', sqlerrm;
  end;

  perform public.mark_chronicle_rewards_seen(current_setting('test.chronicle')::uuid);
  v_payload := public.get_chronicle();
  assert jsonb_array_length(v_payload -> 'chronicle' -> 'me' -> 'unseen') = 0, 'prizes still unseen';
  assert (v_payload -> 'chronicle' -> 'me' -> 'card' ->> 'seen')::boolean, 'the pass card still unseen';
end $$;

reset role;

do $$
declare
  v_a uuid := '00000000-0000-4000-8000-0000000c0a01';
  v_b uuid := '00000000-0000-4000-8000-0000000c0b02';
  v_chronicle uuid := current_setting('test.chronicle')::uuid;
begin
  assert (select sum(amount) from public.coin_ledger where user_id = v_a and reason = 'chronicle_premium') = -200,
    'the premium price';
  assert exists (
    select 1 from public.card_instances i join public.card_definitions d on d.id = i.definition_id
    where i.owner_id = v_a and d.code = 'P055' and i.acquired_via = 'chronicle' and not i.is_starter
  ), 'the premium card of target 1';
  assert exists (
    select 1 from public.card_instances i join public.card_definitions d on d.id = i.definition_id
    join public.card_variants v on v.id = i.variant_id
    where i.owner_id = v_a and d.code = 'P057' and v.style = 'gold' and not i.is_starter
  ), 'the premium variant of target 2';

  -- B cannot afford it.
  update public.chronicles set premium_price = 100000 where id = v_chronicle;
end $$;

set local role authenticated;

do $$
begin
  perform pg_temp.as_user('00000000-0000-4000-8000-0000000c0b02');
  begin
    perform public.buy_chronicle_premium();
    raise exception 'ASSERT: bought the premium without the coins';
  exception when raise_exception then
    if sqlerrm like 'ASSERT:%' then raise; end if;
    assert sqlerrm = 'insufficient_coins', sqlerrm;
  end;
end $$;

reset role;

-- Started: the editor changes only the texts. In use: no deleting, only deactivating.
set local role authenticated;

do $$
declare
  v_chronicle uuid := current_setting('test.chronicle')::uuid;
  v_payload jsonb;
begin
  perform pg_temp.as_user('00000000-0000-4000-8000-0000000c0c03');
  v_payload := public.admin_save_chronicle(v_chronicle, jsonb_build_object(
    'title', 'Titolo nuovo', 'protagonist_code', 'P001', 'tier_points', 1,
    'pieces', jsonb_build_array(jsonb_build_object('tier', 1, 'kind', 'ally', 'name', 'Keelstone', 'code', 'P055'))
  ));
  assert (
    select c ->> 'title' = 'Titolo nuovo' and (c ->> 'tier_points')::integer = 50
       and c -> 'protagonist' ->> 'code' = 'P057'
    from jsonb_array_elements(v_payload -> 'chronicles') c where c ->> 'id' = v_chronicle::text
  ), 'a started Cronaca changed its rules';
  begin
    perform public.admin_delete_chronicle(v_chronicle);
    raise exception 'ASSERT: deleted a Cronaca in use';
  exception when raise_exception then
    if sqlerrm like 'ASSERT:%' then raise; end if;
    assert sqlerrm = 'chronicle_in_use', sqlerrm;
  end;
  perform public.admin_set_chronicle_active(v_chronicle, false);

  perform pg_temp.as_user('00000000-0000-4000-8000-0000000c0a01');
  assert public.get_chronicle() -> 'chronicle' = 'null'::jsonb, 'a deactivated Cronaca still runs';
  begin
    perform public.buy_chronicle_premium();
    raise exception 'ASSERT: bought the premium of no Cronaca';
  exception when raise_exception then
    if sqlerrm like 'ASSERT:%' then raise; end if;
    assert sqlerrm = 'chronicle_not_running', sqlerrm;
  end;

  -- Clients never read the tables.
  begin
    perform 1 from public.chronicle_points;
    raise exception 'ASSERT: a client read the points';
  exception when insufficient_privilege then null;
  end;
end $$;

reset role;

rollback;

select 'chronicle: all assertions passed' as result;
