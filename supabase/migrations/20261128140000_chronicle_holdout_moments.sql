-- La Cronaca di Holdout (20261128130000_chronicle_holdout_december.sql): the two moments of his
-- story that had no drawing get one, made for this Cronaca like «Prima loro» and kept out of every
-- random draw (is_active = false, SPEC §4.6).
--   «Apre gli occhi», S2 · Cap. 2: the piece of target 18 and its premium prize.
--   «Turno di notte», Efisio Puddu before the Ora Zero, S3 · Cap. 3: the piece of target 26 and
--   its premium prize.
-- Until now those two premium targets gave 2 packs. The Cronaca starts on 1 December 2026, so its
-- prizes can still change.

insert into public.card_variants (definition_id, style, style_name, art_url, is_active)
select d.id, v.style, v.style_name, '/cards/variants/P057-' || v.style || '.webp', false
from public.card_definitions d
cross join (values ('apre-gli-occhi', 'Apre gli occhi'), ('turno-di-notte', 'Turno di notte')) as v(style, style_name)
where d.code = 'P057';

-- The chart shows the moment with its drawing.
update public.chronicles c
set pieces = (
  select jsonb_agg(
    case (e.piece ->> 'tier')::integer
      when 18 then e.piece || '{"style": "apre-gli-occhi"}'::jsonb
      when 26 then e.piece || '{"style": "turno-di-notte"}'::jsonb
      else e.piece
    end
    order by e.ord
  )
  from jsonb_array_elements(c.pieces) with ordinality as e(piece, ord)
),
updated_at = now()
where c.month = date '2026-12-01';

-- The premium prize of those targets: the drawing, in place of the 2 packs.
update public.chronicle_tiers t
set packs = 0,
    card_definition_ids = array[d.id],
    card_variant_ids = array[v.id]
from public.chronicles c, public.card_definitions d
join public.card_variants v on v.definition_id = d.id
where t.chronicle_id = c.id and c.month = date '2026-12-01' and t.track = 'premium'
  and d.code = 'P057'
  and ((t.tier = 18 and v.style = 'apre-gli-occhi') or (t.tier = 26 and v.style = 'turno-di-notte'));
