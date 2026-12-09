-- Integration test for the modalità a zone, phase 1 (docs/ZONES.md): the Costo and Presenza of
-- every character, the matches against the bot (the twelve cards must be the player's, one match at
-- a time, the turns appended in order, at most six), the seed closed to clients, the mode switch,
-- and the EDITOR's function for admins only. Client functions read auth.uid() from the request
-- claims; service-only functions are called as the owner. Rolled back:
--   npm run test:db

begin;

-- Whatever an admin set in the real database: the mode is open.
update public.mode_availability set state = 'on' where key = 'zones';

insert into auth.users (id, aud, role, email, raw_user_meta_data, created_at, updated_at)
select ('00000000-0000-4000-8000-0000000007e' || n)::uuid, 'authenticated', 'authenticated',
       'zones-' || n || '@example.test', jsonb_build_object('full_name', 'Zone ' || n), now(), now()
from generate_series(1, 2) as n;

set local role authenticated;
select set_config('request.jwt.claims', jsonb_build_object('sub', '00000000-0000-4000-8000-0000000007e' || n, 'role', 'authenticated')::text, true),
       public.bootstrap_player()
from generate_series(1, 2) as n;
reset role;

create function pg_temp.as_user(p_user uuid) returns void language sql as $$
  select set_config('request.jwt.claims', jsonb_build_object('sub', p_user, 'role', 'authenticated')::text, true)
$$;

create function pg_temp.u(p_n integer) returns uuid language sql as $$
  select ('00000000-0000-4000-8000-0000000007e' || p_n)::uuid
$$;

-- New copies of characters for a player, in the order of the codes; their instance ids.
create function pg_temp.give(p_user uuid, p_codes text[]) returns uuid[] language plpgsql as $$
declare
  v_ids uuid[] := '{}';
  v_id uuid;
  v_code text;
begin
  foreach v_code in array p_codes loop
    insert into public.card_instances (definition_id, owner_id, acquired_via)
    select d.id, p_user, 'pack' from public.card_definitions d where d.code = v_code
    returning id into v_id;
    v_ids := v_ids || v_id;
  end loop;
  return v_ids;
end $$;

-- The setup the Edge Function would build: deck a with these characters in order (only what the
-- database checks: their definition ids), the rest anything.
create function pg_temp.setup(p_codes text[]) returns jsonb language sql as $$
  select jsonb_build_object(
    'decks', jsonb_build_object(
      'a', (select jsonb_agg(jsonb_build_object('definitionId', d.id, 'code', d.code) order by u.ord)
            from unnest(p_codes) with ordinality as u(code, ord) join public.card_definitions d on d.code = u.code),
      'b', '[]'::jsonb))
$$;

create temporary table deck (n integer, codes text[]) on commit drop;
insert into deck values (1, array['P001', 'P002', 'P003', 'P004', 'P005', 'P006', 'P007', 'P008', 'P009', 'P010', 'P011', 'P012']);
create temporary table cards (n integer, ids uuid[]) on commit drop;
insert into cards select 1, pg_temp.give(pg_temp.u(1), (select codes from deck));
grant select on deck, cards to authenticated;

-- ---------------------------------------------------------------------------
-- The values: every character has them; everybody reads them, nobody writes them
-- ---------------------------------------------------------------------------

do $$
begin
  assert (select count(*) from public.card_definitions d where not exists (select 1 from public.zone_cards z where z.definition_id = d.id)) = 0,
    'every character has its Costo and Presenza';
  assert (select z.cost from public.zone_cards z join public.card_definitions d on d.id = z.definition_id where d.code = 'P351') = 4, 'Controluce costs 4';
  assert (select z.presence from public.zone_cards z join public.card_definitions d on d.id = z.definition_id where d.code = 'P351') = 11, 'Controluce has Presenza 11';
  assert (select count(*) from public.game_config where key like 'zones.%') = 12, 'the twelve numbers of the mode';
  assert has_table_privilege('service_role', 'public.zone_matches', 'select'), 'the service role reads the matches';
  assert not has_table_privilege('service_role', 'public.zone_matches', 'insert'), 'the service role writes only through the functions';
  assert not has_table_privilege('authenticated', 'public.zone_matches', 'select'), 'players do not read the matches (nor their seed)';
  assert not has_table_privilege('authenticated', 'public.zone_cards', 'update'), 'players do not write the values';
end $$;

set local role anon;
do $$
begin
  assert (select count(*) from public.zone_cards) > 400, 'the values are public';
end $$;
reset role;

-- ---------------------------------------------------------------------------
-- A match: created by the Edge Function, then turn by turn
-- ---------------------------------------------------------------------------

create temporary table made (id uuid) on commit drop;
insert into made select public.zone_create(pg_temp.u(1), (select ids from cards), pg_temp.setup((select codes from deck)), 4242);
grant select on made to authenticated;

do $$
declare
  v_match uuid := (select id from made);
begin
  assert (select status from public.zone_matches where id = v_match) = 'active', 'the match is under way';

  -- Cards that are not the player's, eleven cards, a setup in another order.
  begin
    perform public.zone_create(pg_temp.u(2), (select ids from cards), pg_temp.setup((select codes from deck)), 1);
    assert false, 'another player''s cards';
  exception when others then
    assert sqlerrm = 'card_not_owned', sqlerrm;
  end;
  begin
    perform public.zone_create(pg_temp.u(1), (select ids[1:11] from cards), pg_temp.setup((select codes from deck)), 1);
    assert false, 'eleven cards';
  exception when others then
    assert sqlerrm = 'invalid_team_size', sqlerrm;
  end;
  begin
    perform public.zone_create(pg_temp.u(1), (select ids from cards),
      pg_temp.setup((select array['P002', 'P001'] || codes[3:12] from deck)), 1);
    assert false, 'a setup that is not the cards';
  exception when others then
    assert sqlerrm = 'invalid_request', sqlerrm;
  end;

  -- A turn is {plays, answers}: a bare list of plays, or answers that are not a list, are refused.
  begin
    perform public.zone_record(v_match, pg_temp.u(1), 0, '[]'::jsonb, null);
    assert false, 'a bare list';
  exception when others then
    assert sqlerrm = 'invalid_request', sqlerrm;
  end;
  begin
    perform public.zone_record(v_match, pg_temp.u(1), 0, '{"plays": [], "answers": 1}'::jsonb, null);
    assert false, 'answers not a list';
  exception when others then
    assert sqlerrm = 'invalid_request', sqlerrm;
  end;

  -- Turn 1, then a stale call for turn 1 again.
  assert public.zone_record(v_match, pg_temp.u(1), 0, '{"plays": [{"hid": 1, "zone": 0}], "answers": [0]}'::jsonb, null) ->> 'status' = 'active', 'turn 1';
  begin
    perform public.zone_record(v_match, pg_temp.u(1), 0, '{"plays": []}'::jsonb, null);
    assert false, 'turn 1 twice';
  exception when others then
    assert sqlerrm = 'zone_stale', sqlerrm;
  end;
  begin
    perform public.zone_record(v_match, pg_temp.u(2), 1, '{"plays": []}'::jsonb, null);
    assert false, 'someone else''s match';
  exception when others then
    assert sqlerrm = 'zone_not_found', sqlerrm;
  end;

  -- Turns 2-5, then the last one with the result.
  for t in 1..4 loop
    perform public.zone_record(v_match, pg_temp.u(1), t, '{"plays": []}'::jsonb, null);
  end loop;
  assert public.zone_record(v_match, pg_temp.u(1), 5, '{"plays": []}'::jsonb, '{"winner": "a"}'::jsonb) ->> 'status' = 'won', 'won';
  assert (select jsonb_array_length(turns) from public.zone_matches where id = v_match) = 6, 'six turns kept';
  assert (select finished_at is not null from public.zone_matches where id = v_match), 'finished';
  begin
    perform public.zone_record(v_match, pg_temp.u(1), 6, '{"plays": []}'::jsonb, null);
    assert false, 'a seventh turn';
  exception when others then
    assert sqlerrm = 'zone_finished', sqlerrm;
  end;
end $$;

-- A new match abandons the one under way; the player sees it and can give it up.
do $$
declare
  v_first uuid := public.zone_create(pg_temp.u(1), (select ids from cards), pg_temp.setup((select codes from deck)), 7);
  v_second uuid := public.zone_create(pg_temp.u(1), (select ids from cards), pg_temp.setup((select codes from deck)), 8);
begin
  assert (select status from public.zone_matches where id = v_first) = 'abandoned', 'the old match is abandoned';
  perform pg_temp.as_user(pg_temp.u(1));
  set local role authenticated;
  assert public.zone_active() = v_second, 'the player finds the match under way';
  assert public.zone_abandon(v_second), 'and gives it up';
  assert public.zone_active() is null, 'nothing under way';
  reset role;
end $$;

-- ---------------------------------------------------------------------------
-- Clients cannot call the service functions; the mode switch closes new matches
-- ---------------------------------------------------------------------------

select pg_temp.as_user(pg_temp.u(1));
set local role authenticated;
do $$
begin
  begin
    perform public.zone_create(pg_temp.u(1), (select ids from cards), pg_temp.setup((select codes from deck)), 1);
    assert false, 'a client creates a match';
  exception when insufficient_privilege then
    null;
  end;
  begin
    perform public.zone_record((select id from made), pg_temp.u(1), 0, '{"plays": []}'::jsonb, null);
    assert false, 'a client records a turn';
  exception when insufficient_privilege then
    null;
  end;
  begin
    perform public.admin_save_zone_card((select id from public.card_definitions where code = 'P001'), 2, 5);
    assert false, 'a player changes the values';
  exception when others then
    assert sqlerrm = 'not_admin', sqlerrm;
  end;
  begin
    perform public.admin_save_zone_effect((select id from public.card_definitions where code = 'P001'), '{"template": "none"}'::jsonb);
    assert false, 'a player changes an effect';
  exception when others then
    assert sqlerrm = 'not_admin', sqlerrm;
  end;
end $$;
reset role;

update public.mode_availability set state = 'off' where key = 'zones';
do $$
begin
  perform public.zone_create(pg_temp.u(1), (select ids from cards), pg_temp.setup((select codes from deck)), 1);
  assert false, 'the mode is closed';
exception when others then
  assert sqlerrm = 'mode_unavailable', sqlerrm;
end $$;

-- ---------------------------------------------------------------------------
-- EDITOR: an admin changes a character's numbers
-- ---------------------------------------------------------------------------

insert into public.admin_users (user_id) values (pg_temp.u(2));
select pg_temp.as_user(pg_temp.u(2));
set local role authenticated;
do $$
declare
  v_def uuid := (select id from public.card_definitions where code = 'P001');
begin
  perform public.admin_save_zone_card(v_def, 2, 5);
  assert (select cost from public.zone_cards where definition_id = v_def) = 2, 'new Costo';
  assert (select presence from public.zone_cards where definition_id = v_def) = 5, 'new Presenza';
  begin
    perform public.admin_save_zone_card(v_def, 10, 5);
    assert false, 'Costo 10';
  exception when others then
    assert sqlerrm = 'invalid_request', sqlerrm;
  end;
  perform public.admin_save_zone_effect(v_def, '{"template": "arrive_presence", "params": {"target": "self", "amount": 3}}'::jsonb);
  assert (select effect ->> 'template' from public.zone_cards where definition_id = v_def) = 'arrive_presence', 'effect saved';
  assert (select cost from public.zone_cards where definition_id = v_def) = 2, 'the values stay';
  begin
    perform public.admin_save_zone_effect(v_def, '{"template": "Drop table"}'::jsonb);
    assert false, 'a template that is no code';
  exception when others then
    assert sqlerrm = 'invalid_request', sqlerrm;
  end;
  begin
    perform public.admin_save_zone_effect(v_def, '{"template": "arrive_draw", "params": [1]}'::jsonb);
    assert false, 'values that are no object';
  exception when others then
    assert sqlerrm = 'invalid_request', sqlerrm;
  end;
  perform public.admin_save_zone_effect(v_def, '[{"template": "own"}, {"template": "arrive_draw", "params": {"count": 2}}]'::jsonb);
  assert (select jsonb_array_length(effect) from public.zone_cards where definition_id = v_def) = 2, 'two effects saved';
  begin
    perform public.admin_save_zone_effect(v_def, '[]'::jsonb);
    assert false, 'an empty list';
  exception when others then
    assert sqlerrm = 'invalid_request', sqlerrm;
  end;
  begin
    perform public.admin_save_zone_effect(v_def, '[{"template": "own"}, {"template": "own"}, {"template": "own"}, {"template": "own"}]'::jsonb);
    assert false, 'four effects';
  exception when others then
    assert sqlerrm = 'invalid_request', sqlerrm;
  end;
  begin
    perform public.admin_save_zone_effect(v_def, '[{"template": "arrive_draw"}, "own"]'::jsonb);
    assert false, 'a list item that is no object';
  exception when others then
    assert sqlerrm = 'invalid_request', sqlerrm;
  end;
  perform public.admin_save_zone_effect(v_def, null);
  assert (select effect from public.zone_cards where definition_id = v_def) is null, 'back to the engine''s effect';
end $$;
reset role;

rollback;
