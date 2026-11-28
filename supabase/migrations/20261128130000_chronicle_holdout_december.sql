-- La Cronaca di Holdout, dicembre 2026 (docs/PASS.md §7): the first Cronaca. Holdout (P057) is the
-- protagonist; the chart follows the order in which the Storia reveals him (docs/STORY.md,
-- Stagioni 1-3), one piece every two targets and «Prima loro» on the last one. The prizes follow
-- the starting model of the editor (src/lib/chronicle-admin.ts, templateTiers), with the Oro
-- variant on the moment of target 10. Admins change texts from Editor → Cronache, and the rules
-- until 1 December.
--
-- The special variant of the last premium target, «Prima loro», is made for this Cronaca:
-- is_active = false, so packs, prizes and Schegge never draw it.

insert into public.card_variants (definition_id, style, style_name, art_url, is_active)
select d.id, 'prima-loro', 'Prima loro', '/cards/variants/P057-prima-loro.webp', false
from public.card_definitions d where d.code = 'P057';

insert into public.chronicles (
  month, starts_at, ends_at, title, description, protagonist_id, pieces,
  premium_price, tier_points, daily_cap, play_points, win_points, first_of_day_points
)
select
  date '2026-12-01',
  timezone('Europe/Rome', timestamp '2026-12-01 00:00'),
  timezone('Europe/Rome', timestamp '2027-01-01 00:00'),
  'La Cronaca di Holdout',
  'Efisio Puddu era al centro dell''Ora Zero, e da allora tiene la chiave di volta del sigillo. Gioca Holdout per svelare la sua storia: un pezzo ogni due traguardi.',
  d.id,
  $pieces$[
  {
    "tier": 2,
    "kind": "ally",
    "name": "Keelstone",
    "sub": "Alfa · P055",
    "code": "P055",
    "tag": "S1 · Cap. 5",
    "text": "Sta davanti alla porta del tempio. Non sorveglia un rudere: sorveglia una bomba."
  },
  {
    "tier": 4,
    "kind": "ally",
    "name": "Moth",
    "sub": "Alfa · P053",
    "code": "P053",
    "tag": "S1 · Cap. 5",
    "text": "Entra nel tempio ogni notte e gli porta da mangiare."
  },
  {
    "tier": 6,
    "kind": "oracle",
    "name": "Sibilla",
    "sub": "Alfa · P103",
    "code": "P103",
    "tag": "S1 · Cap. 5",
    "text": "Calcola da anni quanto regge il sigillo: ogni lettera tolta lo indebolisce, e una scossa abbastanza forte lo farebbe cedere."
  },
  {
    "tier": 8,
    "kind": "ally",
    "name": "Renata Abbate",
    "sub": "Fuori dalle carte",
    "initial": "R",
    "tag": "S1 · Cap. 5",
    "text": "Il permesso alla trivella l'aveva firmato lei. Ora sta davanti alla porta, al posto di Keelstone."
  },
  {
    "tier": 10,
    "kind": "moment",
    "name": "Holdout",
    "sub": "Tiene la chiave di volta",
    "code": "P057",
    "tag": "S1 · Cap. 5",
    "text": "Al centro di una palla di luce, con i detriti fermi a mezz'aria, tiene con le mani la pietra dell'Omega. Se cede, Nuova Megara salta in aria."
  },
  {
    "tier": 12,
    "kind": "ally",
    "name": "Mongibello",
    "sub": "Omega · P060",
    "code": "P060",
    "tag": "S1 · Cap. 6",
    "text": "Sale sul cratere e trattiene l'eruzione dentro di sé: la scossa non arriva, e Holdout regge."
  },
  {
    "tier": 14,
    "kind": "enemy",
    "name": "Effigy",
    "sub": "Alfa · P079",
    "code": "P079",
    "tag": "S1 · Cap. 6",
    "text": "Holdout non può morire, ma può diventare pietra. E la pietra non trattiene niente."
  },
  {
    "tier": 16,
    "kind": "enemy",
    "name": "Nicola Lenti",
    "sub": "Fuori dalle carte",
    "initial": "N",
    "tag": "S1 · Cap. 6",
    "text": "Il capo dei Figli dell'Ultima è il fratello di Ottavia. Vuole che l'esplosione finisca: torneranno tutti, dice."
  },
  {
    "tier": 18,
    "kind": "moment",
    "name": "Holdout",
    "sub": "Apre gli occhi",
    "code": "P057",
    "tag": "S2 · Cap. 2",
    "text": "Ogni lettera rimessa nell'anello lo fa respirare meglio. Con quattro lettere l'esplosione torna indietro di un battito, e lui apre gli occhi."
  },
  {
    "tier": 20,
    "kind": "enemy",
    "name": "Eudaemon",
    "sub": "Beta · P175",
    "code": "P175",
    "tag": "S2 · Cap. 4",
    "text": "La Compagnia trivellò sapendo cosa c'era sotto. L'ordine lo diede lui."
  },
  {
    "tier": 22,
    "kind": "shift",
    "name": "Absentia",
    "sub": "Omega · P058",
    "code": "P058",
    "tag": "S2 · Cap. 4",
    "text": "Era l'armatura del capoturno della trivella. Il capoturno è sparito quella notte, e da allora la muove una lettera."
  },
  {
    "tier": 24,
    "kind": "passage",
    "name": "La voce",
    "sub": "Otto lettere",
    "initial": "Ω",
    "tag": "S2 · Cap. 6",
    "text": "Con otto lettere muove una mano e parla per la prima volta: «Quando saranno tutte e ventiquattro, potrò lasciare.»"
  },
  {
    "tier": 26,
    "kind": "moment",
    "name": "Efisio Puddu",
    "sub": "Il suo nome",
    "code": "P057",
    "tag": "S3 · Cap. 3",
    "text": "Quella notte sulla trivella c'era il turno di notte: quarantadue operai delle Fosse. Quarantuno sono spariti, e tra loro c'è Efisio Puddu, che da allora nessuno chiamava più per nome."
  },
  {
    "tier": 28,
    "kind": "shift",
    "name": "Novenarium",
    "sub": "Omega · P217",
    "code": "P217",
    "tag": "S3 · Cap. 4",
    "text": "I nove secondi dell'Ora Zero, che non sono mai finiti. L'ultima chiamata del turno alla radio: «Camera Tre, siamo pronti.»"
  },
  {
    "tier": 30,
    "kind": "shift",
    "name": "I quarantuno",
    "sub": "Il turno di notte",
    "initial": "41",
    "tag": "S3 · Cap. 4",
    "text": "Moth li vede, al buio, dentro la luce dell'esplosione: fermi a metà di un passo, come i detriti. Non sono morti: per loro l'Ora Zero non è ancora finita."
  },
  {
    "tier": 31,
    "kind": "moment",
    "name": "Holdout",
    "sub": "«Prima loro»",
    "code": "P057",
    "style": "prima-loro",
    "tag": "S3 · Cap. 6",
    "text": "Stacca una mano dalla chiave di volta, per la prima volta dall'Ora Zero, e indica i quarantuno. «Prima loro.»"
  }
]$pieces$::jsonb,
  1000, 50, 100, 10, 15, 25
from public.card_definitions d where d.code = 'P057';

-- Cards as 'P055' or 'P057:gold': the code, and the drawing when it is a variant.
insert into public.chronicle_tiers (chronicle_id, tier, track, coins, packs, shards, card_definition_ids, card_variant_ids)
select
  c.id, t.tier, t.track, t.coins, t.packs, t.shards,
  coalesce((
    select array_agg(d.id order by u.ord)
    from unnest(t.cards) with ordinality as u(entry, ord)
    join public.card_definitions d on d.code = split_part(u.entry, ':', 1)
  ), '{}'),
  coalesce((
    select array_agg(v.id order by u.ord)
    from unnest(t.cards) with ordinality as u(entry, ord)
    join public.card_definitions d on d.code = split_part(u.entry, ':', 1)
    left join public.card_variants v on v.definition_id = d.id and v.style = nullif(split_part(u.entry, ':', 2), '')
  ), '{}')
from public.chronicles c
cross join (values
  (1, 'free', 20, 0, 0, '{}'::text[]),
  (1, 'premium', 30, 0, 0, '{}'::text[]),
  (2, 'free', 20, 0, 0, '{}'::text[]),
  (2, 'premium', 0, 0, 0, array['P055']::text[]),
  (3, 'free', 20, 0, 0, '{}'::text[]),
  (3, 'premium', 30, 0, 0, '{}'::text[]),
  (4, 'free', 20, 0, 0, '{}'::text[]),
  (4, 'premium', 0, 0, 0, array['P053']::text[]),
  (5, 'free', 0, 1, 0, '{}'::text[]),
  (5, 'premium', 0, 2, 0, '{}'::text[]),
  (6, 'free', 20, 0, 0, '{}'::text[]),
  (6, 'premium', 0, 0, 0, array['P103']::text[]),
  (7, 'free', 20, 0, 0, '{}'::text[]),
  (7, 'premium', 30, 0, 0, '{}'::text[]),
  (8, 'free', 20, 0, 0, '{}'::text[]),
  (8, 'premium', 0, 0, 2, '{}'::text[]),
  (9, 'free', 20, 0, 0, '{}'::text[]),
  (9, 'premium', 30, 0, 0, '{}'::text[]),
  (10, 'free', 20, 0, 0, '{}'::text[]),
  (10, 'premium', 0, 0, 0, array['P057:gold']::text[]),
  (11, 'free', 0, 1, 0, '{}'::text[]),
  (11, 'premium', 0, 2, 0, '{}'::text[]),
  (12, 'free', 20, 0, 0, '{}'::text[]),
  (12, 'premium', 0, 0, 2, '{}'::text[]),
  (13, 'free', 20, 0, 0, '{}'::text[]),
  (13, 'premium', 30, 0, 0, '{}'::text[]),
  (14, 'free', 20, 0, 0, '{}'::text[]),
  (14, 'premium', 0, 0, 0, array['P079']::text[]),
  (15, 'free', 20, 0, 0, '{}'::text[]),
  (15, 'premium', 30, 0, 0, '{}'::text[]),
  (16, 'free', 20, 0, 0, '{}'::text[]),
  (16, 'premium', 0, 0, 2, '{}'::text[]),
  (17, 'free', 0, 1, 0, '{}'::text[]),
  (17, 'premium', 0, 2, 0, '{}'::text[]),
  (18, 'free', 20, 0, 0, '{}'::text[]),
  (18, 'premium', 0, 2, 0, '{}'::text[]),
  (19, 'free', 20, 0, 0, '{}'::text[]),
  (19, 'premium', 30, 0, 0, '{}'::text[]),
  (20, 'free', 20, 0, 0, '{}'::text[]),
  (20, 'premium', 0, 0, 0, array['P175']::text[]),
  (21, 'free', 20, 0, 0, '{}'::text[]),
  (21, 'premium', 30, 0, 0, '{}'::text[]),
  (22, 'free', 20, 0, 0, '{}'::text[]),
  (22, 'premium', 0, 0, 2, '{}'::text[]),
  (23, 'free', 0, 1, 0, '{}'::text[]),
  (23, 'premium', 0, 2, 0, '{}'::text[]),
  (24, 'free', 20, 0, 0, '{}'::text[]),
  (24, 'premium', 0, 0, 2, '{}'::text[]),
  (25, 'free', 20, 0, 0, '{}'::text[]),
  (25, 'premium', 0, 0, 3, '{}'::text[]),
  (26, 'free', 20, 0, 0, '{}'::text[]),
  (26, 'premium', 0, 2, 0, '{}'::text[]),
  (27, 'free', 20, 0, 0, '{}'::text[]),
  (27, 'premium', 30, 0, 0, '{}'::text[]),
  (28, 'free', 20, 0, 0, '{}'::text[]),
  (28, 'premium', 0, 0, 2, '{}'::text[]),
  (29, 'free', 0, 1, 0, '{}'::text[]),
  (29, 'premium', 0, 2, 0, '{}'::text[]),
  (30, 'free', 20, 0, 0, '{}'::text[]),
  (30, 'premium', 0, 0, 2, '{}'::text[]),
  (31, 'free', 0, 1, 0, '{}'::text[]),
  (31, 'premium', 0, 0, 0, array['P057:prima-loro']::text[])
) as t(tier, track, coins, packs, shards, cards)
where c.month = date '2026-12-01'
  and (t.coins + t.packs + t.shards > 0 or cardinality(t.cards) > 0);
