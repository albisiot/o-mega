-- Conquista: the rarity limit counts only the cards the winner could lose (SPEC §6.2,
-- decided by the user on 28 November 2026, docs/PASS.md §8).
--
-- Until now the limit was the rarest card of the winner's whole team, protected copies
-- included. A protected copy (a starter or a level card, both `is_starter`) could raise
-- the limit at no risk: a level-10 player fielded P078 (Alfa), which nobody can take, and
-- could take an Alfa from the loser. The limit now comes from the winner's cards that are
-- not protected, so whoever wants to take a rare card has to risk one. A winning bot owns
-- no copies and has nothing protected: its whole team still counts.
--
-- Same function as in 20261119240000_held_back_cards.sql; only the limit changes.

create or replace function public.open_conquest_claim(p_match_id uuid, p_winner_side text)
returns void
language plpgsql
volatile
set search_path = ''
as $$
declare
  v_winner public.match_teams;
  v_loser public.match_teams;
  v_limit integer;
  v_eligible uuid[];
  v_bonus integer;
  v_definition uuid;
  v_copy uuid;
  v_copies uuid[] := '{}';
begin
  select * into v_winner from public.match_teams where match_id = p_match_id and side = p_winner_side;
  select * into v_loser from public.match_teams where match_id = p_match_id and side <> p_winner_side;

  if v_loser.user_id is null then
    foreach v_definition in array v_loser.definition_ids loop
      insert into public.card_instances (definition_id, owner_id, acquired_via, out_of_play_at)
      values (v_definition, null, 'conquest', now())
      returning id into v_copy;
      v_copies := v_copies || v_copy;
    end loop;
    update public.match_teams set card_instance_ids = v_copies where match_id = p_match_id and side = v_loser.side;
    v_loser.card_instance_ids := v_copies;
  end if;

  -- Rank limit: up to the rarest card the winner could lose (SPEC §6.2).
  if v_winner.user_id is null then
    select max(r.rank) into v_limit
    from unnest(v_winner.definition_ids) as u(id)
    join public.card_definitions d on d.id = u.id
    join public.rarity_definitions r on r.code = d.rarity_code;
  else
    select max(r.rank) into v_limit
    from public.card_instances i
    join public.card_definitions d on d.id = i.definition_id
    join public.rarity_definitions r on r.code = d.rarity_code
    where i.id = any (v_winner.card_instance_ids) and not i.is_starter;
  end if;
  v_limit := coalesce(v_limit, 0);

  select coalesce(array_agg(i.id), '{}') into v_eligible
  from public.card_instances i
  join public.card_definitions d on d.id = i.definition_id
  join public.rarity_definitions r on r.code = d.rarity_code
  where i.id = any (v_loser.card_instance_ids) and not i.is_starter and r.rank <= v_limit
    and (v_loser.user_id is not null or public.is_pack_card(d));

  if cardinality(v_eligible) = 0 then
    if v_loser.user_id is null then
      delete from public.card_instances where id = any (v_copies);
      update public.match_teams set card_instance_ids = null where match_id = p_match_id and side = v_loser.side;
    end if;
    -- A winning bot has no use for the bonus.
    v_bonus := case when v_winner.user_id is null then 0 else public.config_int('conquest.no_card_bonus_coins') end;
    insert into public.conquest_claims (match_id, winner_id, loser_id, deadline_at, bonus_coins, resolved_at)
    values (p_match_id, v_winner.user_id, v_loser.user_id, now(), v_bonus, now());
    if v_bonus > 0 then
      insert into public.coin_ledger (user_id, amount, reason, ref_id)
      values (v_winner.user_id, v_bonus, 'conquest_bonus', p_match_id);
    end if;
  elsif v_winner.user_id is null then
    insert into public.conquest_claims (match_id, winner_id, loser_id, eligible_instance_ids, deadline_at)
    values (p_match_id, null, v_loser.user_id, v_eligible, now());
    perform public.resolve_conquest_claim(
      p_match_id,
      (select u.id from unnest(v_eligible) as u(id) order by random() limit 1),
      false
    );
  else
    insert into public.conquest_claims (match_id, winner_id, loser_id, eligible_instance_ids, deadline_at)
    values (
      p_match_id, v_winner.user_id, v_loser.user_id, v_eligible,
      now() + make_interval(secs => public.config_int('conquest.pick_timer_seconds'))
    );
  end if;
end;
$$;
