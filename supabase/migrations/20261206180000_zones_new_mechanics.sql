-- Modalità a zone (docs/ZONES.md): the engine learns the mechanics it was missing (discard, exile,
-- change of side, transformation, fusion, start of game and of turn, activation, objectives,
-- lasting Carica, cards created from outside the decks, a longer match). For the server:
--   * zones.max_turns: the most turns an effect may stretch a match to; zones.pool_size: the
--     characters drawn into each match for the effects that create «una carta a caso»
--     (balance.ts zones.maxTurns, zones.poolSize);
--   * zone_record accepts a turn with the player's activations and stops at the match's own
--     maxTurns (its setup), no longer at zones.turns: the Edge Function's replay already refuses a
--     turn after the end, this is the second lock.

insert into public.game_config (key, value, description) values
  ('zones.max_turns', '9', 'Modalità a zone (balance.ts zones)'),
  ('zones.pool_size', '24', 'Modalità a zone (balance.ts zones)')
on conflict (key) do nothing;

create or replace function public.zone_record(p_match uuid, p_user uuid, p_from integer, p_turn jsonb, p_result jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_match public.zone_matches;
  v_status text;
  v_max integer;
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
     or jsonb_typeof(coalesce(p_turn -> 'answers', '[]'::jsonb)) <> 'array'
     or jsonb_typeof(coalesce(p_turn -> 'activations', '[]'::jsonb)) <> 'array' then
    raise exception 'invalid_request' using errcode = '22023';
  end if;
  if jsonb_array_length(v_match.turns) <> p_from then
    raise exception 'zone_stale' using errcode = '40001';
  end if;
  -- The match's own limit (an effect may stretch it up to maxTurns); older matches: zones.turns.
  v_max := coalesce((v_match.setup -> 'rules' ->> 'maxTurns')::integer, public.config_int('zones.turns'));
  if p_from >= v_max then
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

revoke execute on function public.zone_record(uuid, uuid, integer, jsonb, jsonb) from public, anon, authenticated;
