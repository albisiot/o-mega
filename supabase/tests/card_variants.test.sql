-- Integration test for artwork variants: drawn on the server without touching
-- the rarity odds, shown with their art, never converted, and part of the card
-- instance. Runs inside a transaction that is rolled back:
--   npm run test:db
-- Any failed assertion aborts the script with an error.

begin;

insert into auth.users (id, aud, role, email, raw_user_meta_data, created_at, updated_at) values
  ('00000000-0000-4000-8000-0000000000a1', 'authenticated', 'authenticated', 'variant-a@example.test',
   '{"full_name": "Varianti A"}', now(), now());

-- A running "Caccia alle varianti" would raise the chance this test sets: none here.
update public.events set variant_chance_percent = null where variant_chance_percent is not null;

-- The catalog: no variant on a level card, which no pack can give.
do $$
begin
  assert (select count(*) from public.card_variants where style = 'neon') = 25, 'neon series should have 25 variants';
  assert (select count(*) from public.card_variants where style = 'epic') = 13, 'epic series should have 13 variants';
  assert (
    select jsonb_object_agg(style, n) from (
      -- The drawings made for a Cronaca (is_active = false) are counted below, not here.
      select style, count(*) as n from public.card_variants where style not in ('neon', 'epic') and is_active group by style
    ) s
  ) = '{"cinema": 13, "pastel": 13, "gold": 12, "classic": 12, "retro": 13, "oil": 12, "cartoon": 12, "poster": 12, "inferno": 12, "graphite": 12, "marble": 12, "gothic": 13, "tarot": 14, "ink": 13, "fantasy": 12, "prism": 12, "comet": 12, "regal": 12, "render": 13, "phoenix": 12, "manga": 12, "stained": 13, "crimson": 12, "wraith": 13, "flame": 13, "shadow": 12, "etching": 13, "circuit": 12, "watercolor": 12, "tempera": 12, "zombie": 12, "portrait": 12, "iris": 9, "cyber": 9, "geometric": 9, "pulp": 9, "realism": 9, "ornate": 9, "nineties": 9, "anime": 9}'::jsonb,
    'every series has its expected number of variants (the eight styles of 20 November 2026 with the Marches, P262-P291, the Segnati, P292-P351, and the Nuove leve, P352-P411)';
  assert not exists (
    select 1 from public.card_variants v
    join public.card_definitions d on d.id = v.definition_id
    where d.unlock_level is not null
  ), 'a level card cannot be found in packs';
  assert (select variant_count from public.card_catalog where code = 'P072') = 1, 'catalog count of a variant';
  -- Level cards never come from packs, so they never get a variant.
  assert (select variant_count from public.card_catalog where code = 'P061') = 0, 'catalog count without a variant';
  -- An admin sets it in /gestione-ricompense; balance.ts has the default.
  assert (public.get_pack_odds() ->> 'variant_chance_percent')::integer = public.config_int('packs.variant_chance_percent'),
    'published chance';
  -- Only characters that packs can give (20261119240000_held_back_cards.sql).
  assert (public.get_pack_odds() ->> 'characters_with_variants')::integer = (
    select count(distinct v.definition_id) from public.card_variants v
    join public.card_definitions d on d.id = v.definition_id
    where v.is_active and public.is_pack_card(d)
  ), 'published characters';
end $$;

-- The draw follows the configured chance, and only for characters with a variant.
do $$
declare
  v_with uuid;
  v_without uuid;
begin
  select id into v_with from public.card_definitions where code = 'P072';
  select id into v_without from public.card_definitions where code = 'P061';

  update public.game_config set value = '0' where key = 'packs.variant_chance_percent';
  for i in 1..50 loop
    assert public.draw_variant(v_with) is null, 'chance 0 gave a variant';
  end loop;

  update public.game_config set value = '100' where key = 'packs.variant_chance_percent';
  for i in 1..50 loop
    assert public.draw_variant(v_with) is not null, 'chance 100 gave no variant';
    assert public.draw_variant(v_without) is null, 'a character without variants got one';
  end loop;
end $$;

set local role authenticated;
select set_config('request.jwt.claims',
  '{"sub": "00000000-0000-4000-8000-0000000000a1", "role": "authenticated"}', true);

-- With chance 100 a pack shows the art of every variant it holds.
do $$
declare
  v_pack jsonb;
  v_card jsonb;
  v_seen integer := 0;
begin
  perform public.bootstrap_player();
  v_pack := public.claim_daily_pack();
  for v_card in select * from jsonb_array_elements(v_pack -> 'cards') loop
    if exists (
      select 1 from public.card_variants v
      join public.card_definitions d on d.id = v.definition_id
      where d.code = v_card ->> 'code'
    ) then
      v_seen := v_seen + 1;
      assert v_card -> 'variant' ->> 'name' in (select style_name from public.card_variants), 'variant missing from the pack payload';
      assert v_card ->> 'art_url' = '/cards/variants/' || (v_card ->> 'code') || '-' || (v_card -> 'variant' ->> 'style') || '.webp',
        'variant art missing';
    else
      assert v_card -> 'variant' = 'null'::jsonb, 'a base card came with a variant';
      assert v_card ->> 'art_url' not like '/cards/variants/%', 'a base card showed a variant art';
    end if;
  end loop;
end $$;

reset role;

-- A variant cannot end up on another character, nor on a starter card.
do $$
declare
  v_user uuid := '00000000-0000-4000-8000-0000000000a1';
  v_variant uuid;
  v_other uuid;
  v_failed boolean := false;
begin
  select v.id into v_variant from public.card_variants v
  join public.card_definitions d on d.id = v.definition_id where d.code = 'P072';
  select id into v_other from public.card_definitions where code = 'P002';

  begin
    insert into public.card_instances (definition_id, owner_id, acquired_via, variant_id)
    values (v_other, v_user, 'pack', v_variant);
  exception when foreign_key_violation then
    v_failed := true;
  end;
  assert v_failed, 'a variant went on the wrong character';

  v_failed := false;
  begin
    insert into public.card_instances (definition_id, owner_id, acquired_via, is_starter, variant_id)
    select v.definition_id, v_user, 'starter', true, v.id from public.card_variants v where v.id = v_variant;
  exception when check_violation then
    v_failed := true;
  end;
  assert v_failed, 'a starter card got a variant';
end $$;

-- Conversion leaves variants and the base copy alone; the payload follows the instance.
do $$
declare
  v_user uuid := '00000000-0000-4000-8000-0000000000a1';
  v_definition uuid;
  v_variant uuid;
  v_copy uuid;
  v_payload jsonb;
  v_result record;
begin
  select id into v_definition from public.card_definitions where code = 'P072';
  select id into v_variant from public.card_variants where definition_id = v_definition;
  delete from public.card_transfers t using public.card_instances i
    where t.instance_id = i.id and i.owner_id = v_user and i.definition_id = v_definition;
  delete from public.pack_openings where user_id = v_user;
  delete from public.card_instances where owner_id = v_user and definition_id = v_definition;

  -- Only a variant: nothing to convert, and its art is the one shown.
  insert into public.card_instances (definition_id, owner_id, acquired_via, variant_id)
  values (v_definition, v_user, 'pack', v_variant)
  returning id into v_copy;
  assert (select s.convertible_copies from public.collection_summary(v_user) s where s.definition_id = v_definition) = 0,
    'a lone variant was convertible';

  v_payload := public.card_payload(v_definition, v_copy);
  assert v_payload ->> 'art_url' = '/cards/variants/P072-neon.webp', 'instance payload art';
  assert v_payload -> 'variant' ->> 'name' = 'Neon', 'instance payload variant';
  assert public.card_payload(v_definition, null) ->> 'art_url' = '/cards/P072.webp', 'a bot card is the base version';

  -- One base copy and one variant: the base copy is not a duplicate.
  insert into public.card_instances (definition_id, owner_id, acquired_via) values (v_definition, v_user, 'pack');
  assert (select s.convertible_copies from public.collection_summary(v_user) s where s.definition_id = v_definition) = 0,
    'the only base copy was convertible';

  -- Two base copies: one can go, the variant stays.
  insert into public.card_instances (definition_id, owner_id, acquired_via) values (v_definition, v_user, 'pack');
  assert (select s.convertible_copies from public.collection_summary(v_user) s where s.definition_id = v_definition) = 1,
    'expected one convertible duplicate';
  select * into v_result from public.convert_definition_duplicates(v_user, v_definition, null);
  assert v_result.converted = 1, 'expected one conversion';
  assert (select owner_id from public.card_instances where id = v_copy) = v_user, 'the variant was converted';

  -- The art belongs to the instance: changing hands leaves it where it is.
  update public.card_instances set owner_id = null, out_of_play_at = now() where id = v_copy;
  assert (select variant_id from public.card_instances where id = v_copy) = v_variant, 'the variant left the card';
end $$;

rollback;
