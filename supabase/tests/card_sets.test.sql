-- Integration test for the expansions (20261128100000_card_sets.sql): every character
-- belongs to one of them, everyone can read them, only admins rename them, and an event
-- can have up to 15 targets. Runs inside a transaction that is rolled back:
--   npm run test:db
-- Any failed assertion aborts the script with an error.

begin;

insert into auth.users (id, aud, role, email, raw_user_meta_data, created_at, updated_at) values
  ('00000000-0000-4000-8000-0000000006c1', 'authenticated', 'authenticated', 'sets-admin@example.test',
   '{"full_name": "Sets Admin"}', now(), now()),
  ('00000000-0000-4000-8000-0000000006c2', 'authenticated', 'authenticated', 'sets-player@example.test',
   '{"full_name": "Sets Player"}', now(), now());

-- Every character has its expansion; the sixteen batches, from Delta to Omega.
do $$
begin
  assert not exists (
    select 1 from public.card_definitions d where d.code ~ '^P[0-9]+$' and d.set_code is null
  ), 'a character without an expansion: give the new batch its card_sets row';
  assert (select count(*) from public.card_sets) >= 16, 'sixteen expansions';
  assert (select d.set_code from public.card_definitions d where d.code = 'P001') = 'origini', 'P001';
  assert (select d.set_code from public.card_definitions d where d.code = 'P060') = 'nuova_megara', 'P060';
  assert (select d.set_code from public.card_definitions d where d.code = 'P061') = 'nuovi_volti', 'P061';
  assert (select d.set_code from public.card_definitions d where d.code = 'P351') = 'segnati', 'P351';
  assert (select count(*) from public.card_definitions d where d.set_code = 'segnati') = 60, 'sixty Segnati';
  assert (select d.set_code from public.card_definitions d where d.code = 'P411') = 'nuove_leve', 'P411';
  assert (select count(*) from public.card_definitions d where d.set_code = 'nuove_leve') = 60, 'sixty Nuove leve';
  assert (select count(distinct d.rarity_code) from public.card_definitions d where d.set_code = 'compendio_3') >= 4,
    'an expansion spans the rarities';
  assert public.config_int('events.max_tiers') = 15, 'fifteen targets';
end $$;

set local role authenticated;
select set_config('request.jwt.claims',
  '{"sub": "00000000-0000-4000-8000-0000000006c1", "role": "authenticated"}', true);
do $$ begin perform public.bootstrap_player(); end $$;

-- A player reads the expansions and the cards' expansion, but cannot rename or list them as admin.
select set_config('request.jwt.claims',
  '{"sub": "00000000-0000-4000-8000-0000000006c2", "role": "authenticated"}', true);
do $$
begin
  perform public.bootstrap_player();
  assert (select count(*) from public.card_sets) >= 15, 'players read the expansions';
  assert (select d.set_code from public.card_definitions d where d.code = 'P100') = 'alieni_macchine', 'players read set_code';

  begin
    perform public.admin_rename_card_set('origini', 'Prime carte');
    raise exception 'ASSERT: a player renamed an expansion';
  exception when insufficient_privilege then
    assert sqlerrm = 'not_admin', sqlerrm;
  end;
  begin
    perform public.admin_list_card_sets();
    raise exception 'ASSERT: a player listed the expansions as admin';
  exception when insufficient_privilege then
    assert sqlerrm = 'not_admin', sqlerrm;
  end;
  begin
    perform public.admin_card_sets_payload();
    raise exception 'ASSERT: a player read the payload directly';
  exception when insufficient_privilege then null;
  end;
  begin
    update public.card_sets set name = 'Pirata' where code = 'origini';
    raise exception 'ASSERT: a player updated an expansion';
  exception when insufficient_privilege then null;
  end;
  begin
    insert into public.card_sets (code, name, position) values ('pirata', 'Pirata', 999);
    raise exception 'ASSERT: a player created an expansion';
  exception when insufficient_privilege then null;
  end;
  begin
    update public.card_definitions set set_code = 'origini' where code = 'P351';
    raise exception 'ASSERT: a player moved a card';
  exception when insufficient_privilege then null;
  end;
end $$;

reset role;
insert into public.admin_users (user_id) values ('00000000-0000-4000-8000-0000000006c1');
-- No real event runs during the test.
update public.events set is_active = false where is_active and starts_at <= now() and ends_at > now();
set local role authenticated;
select set_config('request.jwt.claims',
  '{"sub": "00000000-0000-4000-8000-0000000006c1", "role": "authenticated"}', true);

-- The admin lists and renames; names are trimmed, checked and unique.
do $$
declare
  v_list jsonb;
  v_case text;
begin
  v_list := public.admin_list_card_sets();
  assert jsonb_array_length(v_list) = (select count(*) from public.card_sets), 'every expansion listed';
  assert v_list -> 0 ->> 'code' = 'origini' and (v_list -> 0 ->> 'cards')::integer = 12, 'in order, with the cards';

  v_list := public.admin_rename_card_set('origini', '  Prime carte  ');
  assert v_list -> 0 ->> 'name' = 'Prime carte', 'renamed and trimmed';
  assert (select s.name from public.card_sets s where s.code = 'origini') = 'Prime carte', 'saved';

  foreach v_case in array array['empty', 'long', 'taken', 'unknown'] loop
    begin
      case v_case
        when 'empty' then perform public.admin_rename_card_set('origini', '   ');
        when 'long' then perform public.admin_rename_card_set('origini', repeat('x', 41));
        when 'taken' then perform public.admin_rename_card_set('origini', 'segnati');
        else perform public.admin_rename_card_set('nessuna', 'Nuova');
      end case;
      raise exception 'ASSERT: % accepted', v_case;
    exception when raise_exception then
      assert sqlerrm = case v_case
        when 'empty' then 'card_set_invalid_name'
        when 'long' then 'card_set_invalid_name'
        when 'taken' then 'card_set_name_taken'
        else 'card_set_not_found' end, v_case || ': ' || sqlerrm;
    end;
  end loop;
end $$;

-- An event with 15 targets is saved; one with 16 is refused.
do $$
declare
  v_start timestamp := (now() at time zone 'Europe/Rome') + interval '900 days';
  v_tiers jsonb := (select jsonb_agg(jsonb_build_object('points', n * 10, 'coins', 5) order by n) from generate_series(1, 15) n);
  v_list jsonb;
begin
  v_list := public.admin_save_event('Quindici traguardi', '', v_start, v_start + interval '2 days',
    '{"bot": {"win": 10}}', v_tiers);
  assert exists (
    select 1 from jsonb_array_elements(v_list -> 'events') e
    where e ->> 'title' = 'Quindici traguardi' and jsonb_array_length(e -> 'tiers') = 15
  ), 'event saved with fifteen targets';

  begin
    perform public.admin_save_event('Sedici traguardi', '', v_start + interval '10 days', v_start + interval '12 days',
      '{"bot": {"win": 10}}', v_tiers || '[{"points": 1000, "coins": 5}]');
    raise exception 'ASSERT: sixteen targets accepted';
  exception when raise_exception then
    assert sqlerrm = 'event_invalid_tiers', sqlerrm;
  end;
end $$;

reset role;

rollback;

select 'card sets: all assertions passed' as result;
