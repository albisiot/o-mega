-- Chapter 3 of season 4 "Lo strappo", "L'affitto" (docs/STORY.md §8.5): whoever
-- comes back from the light finds their house sold to the Banco by their family, to
-- pay the debts, when by law they were missing, and the Banco does not register
-- them alive, because for its register whoever is missing has no house. The Banco
-- owns the player's building and doubles the rent, the Compagnia sends its
-- collectors to the families of the returned for the compensation, and in the vault
-- of the eleventh floor the Banco keeps the sigma and the tau, found at Giza and in
-- Yucatán by the Reggenti it rents and never declared. The opponents: Futures and
-- the surveyors of the Banco, who mark the doors of whoever is late; Herma and the
-- bailiffs, who want Insula, the last tenant of an empty block, out by evening;
-- Gradus, who carries the clients up the eleven floors of the Banco but not the
-- returned, who have no papers; Indemnity and the collectors of the Compagnia; and
-- Clepsydra as the boss, the hourglass automaton that repairs ruins, fielded by the
-- Reggente of the Banco in the vault; its card is the prize. The ending is the
-- reveal of the chapter (the Banco must register what the challenge decides, and it
-- decides that the returned are alive; by the Banco's own rules a house sold by
-- someone who was not its owner is not sold, so the houses of the forty-one go back
-- to them, and the player's building was Corrado Musumeci's, who puts the old rent
-- back; Spanò takes off his glasses: "Me lo segno."; the challenge gives the sigma
-- and the tau to the Comune and Renata puts them back after the rho: nineteen
-- letters, the light draws back again and twelve more come home) and its hook (when
-- the tau goes back into place the sky shakes: the ypsilon is up there among the
-- clock pieces turning around Aion, and that night his fourth step comes down on
-- the player's street).
--
-- The chapter is number 3 of season 4 and number 21 in the order of the whole
-- story, so C21M1 opens once C20M5 is completed. The migration adds only the
-- chapter and its missions: the ending of season 4 still says that the next chapter
-- is coming, and from now on it shows under chapter 21 and on the result of C21M5,
-- only to whoever has completed every mission of the season.
--
-- Stars: every mission has its rarity and trait rules, and its stars pay 40 coins
-- each, as in chapters 19 and 20 (docs/STORY.md §8.9). Only Delta against the
-- surveyors, who field five Delta, as in the first missions of chapters 19 and 20;
-- Delta or Gamma in missions 2, 3 and 4; Delta, Gamma, Beta or Alfa on the boss,
-- that is no Omega: on this boss the rarity hardly matters, and with a good team
-- Delta or Gamma won 11% and Delta, Gamma or Beta 12%, under the 13% of the other
-- rarity stars, while Delta, Gamma, Beta or Alfa won 13%. Traits: Lanterne, who
-- want the Fosse lived in, against the surveyors of the rent; Sciolti, like Insula,
-- the last tenant, against the bailiffs; Segno, like Nicola, who receives the
-- returned at the edge of the light, against whoever does not carry them up; Figli
-- dell'Ultima, the families of the returned, against the collectors of the
-- compensation; Custodi, who take the sigma and the tau to the Comune, against the
-- vault of the Banco (42% with a good team). In mission 3 Mestiere, the first idea,
-- never won, not even with a good team, and Magia would win 92% of the time even
-- with a random team, too easy; on the boss Banco, the first idea, stayed at 17%
-- with a good team and Segno at 7%.
--
-- Teams, Threats and modifiers are tuned by simulation (SPEC §5.11) on the same
-- catalog and engine as chapters 19 and 20 (the 227 characters of the packs, 75
-- usual Threats; the rare Threats never appear in story missions nor in what the
-- bots know): a player with a random team who always sends the highest score wins
-- about 47%, 21%, 22%, 6.1% and 2.9% of the time (10,000 matches with the Medio
-- bot, 6,000 with Difficile, 4,000 with Super Pro), on the targets that the user
-- decided on 22 November 2026 (docs/STORY.md §7.9 and §8.9): 46%, 20%, 23%, 5-6%
-- and 3-4%, with the first mission the easiest of the chapter and the boss the
-- hardest. The teams are the ones of the chapter's sheet, without changes. Only
-- Threats of Nuova Megara, none repeated in the chapter. The first Threat of every
-- mission is on theme: Ostaggio in banca (the building that the Banco holds
-- hostage, which the player wins a little more than two times in five), Muro
-- pericolante (the empty block falling to pieces around Insula, about one time in
-- ten), Labirinto di specchi (the eleven floors, a little less than one time in
-- two), Tribunale degli spettri (the returned, dead by law, judged for the
-- compensation, about one time in five) and Colpo al caveau (the vault, always: the
-- clerks of the Banco do not know how to defend it, and the boss is decided in the
-- other four rounds). Modifiers: none in mission 1; Territorio ostile for the
-- heroes against the neutrals in round 3 of mission 2 (without it, 16%); Territorio
-- ostile for the heroes against the villains in round 3 of mission 3 (without it,
-- about 21%); Territorio ostile for the villains, the Compagnia, against the
-- neutrals in round 3 of mission 4 (without it, about 9%; against the heroes,
-- 4.9%); Territorio ostile for the heroes against the villains in round 5 of the
-- boss (without it, about 2.5%; for the villains against the neutrals, 4.4%, above
-- the 4% of the target). On the boss the player almost never wins Sovraccarico
-- elettrico, Reattore in fusione and Robot impazzito: winning means winning Ultima
-- battaglia and one of those three. Coins from 230 to 280, ten more a mission than
-- chapter 20; the story pays 15,960 in all, plus 40 coins for every star of the
-- chapter.

insert into public.story_chapters (chapter, season, number, title, intro, outro) values (21, 4, 3, 'L''affitto',
  'Aion ha posato il terzo passo ai margini delle Fosse, più corto del secondo, e chi è uscito dalla luce ha trovato la casa venduta al Banco, dalle famiglie, per pagare i debiti, quando per la legge i loro erano spariti: il Banco i tornati non li registra vivi, perché per il suo registro chi è sparito non ha case. Sul portone del tuo palazzo c''è il cartello del Banco, che ne è padrone e da lunedì raddoppia l''affitto, e la Compagnia manda gli esattori alle famiglie dei tornati per riavere il risarcimento. E quando la rho è tornata al suo posto ha tremato l''undicesimo piano, perché nel caveau del Banco ci sono la sigma e la tau, trovate a Giza e nello Yucatán dai Reggenti che affitta e mai dichiarate.',
  'Battuto Clepsydra il Banco deve registrare quello che la sfida decide, e la sfida decide che i tornati sono vivi; e per le regole del Banco una casa venduta da chi non ne era il padrone non è venduta, così le case dei quarantuno tornano a loro. Una è il palazzo dove abiti: era di Corrado Musumeci, che lo affittava alle famiglie del turno e rimette l''affitto di prima, e il dottor Spanò, che non aveva mai perso, si toglie gli occhiali: «Me lo segno.» Nel caveau, registrate come reperti, ci sono la sigma e la tau, e la sfida le dà al Comune: Renata le rimette nell''anello dopo la rho, diciannove lettere, la luce arretra ancora e altri dodici tornano a casa. Quando la tau torna al suo posto la città non trema, trema il cielo: la ypsilon è lassù, tra i pezzi d''orologio che girano intorno ad Aion, e quella notte il quarto passo del gigante scende sulla tua via.');

create function pg_temp.ids(p_table text, p_codes text[]) returns uuid[] language plpgsql as $$
declare
  v_ids uuid[];
begin
  execute format('select array_agg(t.id order by u.ord) from unnest($1) with ordinality as u(code, ord) join public.%I t on t.code = u.code', p_table)
    into v_ids using p_codes;
  if coalesce(cardinality(v_ids), 0) <> cardinality(p_codes) then
    raise exception 'unknown codes in %: %', p_table, p_codes;
  end if;
  return v_ids;
end;
$$;

insert into public.story_missions
  (code, chapter, ord, title, intro, opponent, bot_difficulty, bot_definition_ids, threat_ids, threat_modifiers, reward_coins, reward_definition_id,
   star_rarities, star_traits, star_coins)
values
  -- The surveyors of the Banco mark the doors of whoever is late with the doubled rent: Futures, Custos, Abeyance, Portineria, Derelict.
  ('C21M1', 21, 1, 'Il cartello',
   'Sul portone del tuo palazzo c''è il cartello del Banco: affitto raddoppiato da lunedì, e Futures e i periti girano per le Fosse a segnare sulle porte chi è in ritardo. Se segnano la tua, lunedì la apre il Banco, con le sue chiavi.',
   'Futures e i periti', 'medium',
   pg_temp.ids('card_definitions', array['P106', 'P149', 'P082', 'P193', 'P081']),
   pg_temp.ids('threat_definitions', array['T203', 'T405', 'T107', 'T503', 'T307']),
   '[null, null, null, null, null]', 230, null,
   array['delta'], array['group.lanterne'], 40),
  -- The bailiffs of the Banco want Insula, the last tenant of an empty block, out by evening: Herma (Beta), Collateral, Regina Ix (Beta), Cursor, Warrant.
  ('C21M2', 21, 2, 'L''ultimo inquilino',
   'In un isolato vuoto comprato dal Banco è rimasto solo Insula, che resta vivo finché ci abita qualcuno, e Herma ha già piantato il confine dello sfratto davanti al suo portone. Se perdi, gli esattori lo mettono fuori entro sera, e l''isolato resta vuoto davvero.',
   'Herma e lo sfratto', 'medium',
   pg_temp.ids('card_definitions', array['P139', 'P073', 'P102', 'P110', 'P022']),
   pg_temp.ids('threat_definitions', array['T102', 'T409', 'T210', 'T501', 'T310']),
   '[null, null, {"code": "hostile_ground", "favored": "heroes", "hindered": "neutrals", "bonus": 3, "malus": 2}, null, null]', 240, null,
   array['delta', 'gamma'], array['group.sciolti'], 40),
  -- Gradus carries the clients up the eleven floors of the Banco, but not the returned: Gradus, Necropsy, Pentimento, Statera, Zeta Rax.
  ('C21M3', 21, 3, 'Undici piani',
   'Il caveau è all''undicesimo piano, e gli undici piani del Banco si salgono a piedi, dietro Gradus, che a ogni rampa perde un ricordo. I tornati non hanno documenti e lui non li porta su: se perdi, per il Banco restano spariti, e le loro case con loro.',
   'Gradus e i contabili', 'hard',
   pg_temp.ids('card_definitions', array['P119', 'P167', 'P170', 'P220', 'P099']),
   pg_temp.ids('threat_definitions', array['T308', 'T105', 'T506', 'T204', 'T408']),
   '[null, null, {"code": "hostile_ground", "favored": "heroes", "hindered": "villains", "bonus": 3, "malus": 2}, null, null]', 250, null,
   array['delta', 'gamma'], array['origin.segno'], 40),
  -- The collectors of the Compagnia ask the families of the returned for the compensation back: Indemnity, Almoner, Custodia, Ademption, Reus.
  ('C21M4', 21, 4, 'Il risarcimento',
   'Gli esattori della Compagnia bussano alle famiglie dei tornati con Indemnity: il disperso è tornato, e il risarcimento si restituisce entro trenta giorni, con gli interessi. Se perdi, chi ha riavuto i suoi paga due volte, prima la perdita e poi il ritorno.',
   'Indemnity e gli esattori', 'hard',
   pg_temp.ids('card_definitions', array['P136', 'P155', 'P202', 'P197', 'P219']),
   pg_temp.ids('threat_definitions', array['T510', 'T209', 'T608', 'T103', 'T404']),
   '[null, null, {"code": "hostile_ground", "favored": "villains", "hindered": "neutrals", "bonus": 3, "malus": 2}, null, null]', 260, null,
   array['delta', 'gamma'], array['group.figli'], 40),
  -- The Reggente of the Banco fields Clepsydra in the vault of the eleventh floor: Clepsydra (Beta, the prize), Residuo (Alfa), Injunction (Beta), Actuary (Beta), Depositum.
  ('C21M5', 21, 5, 'Il caveau',
   'Nel caveau il Reggente del Banco schiera Clepsydra, l''automa a clessidra che gira la sua sabbia e rimette a nuovo le case che il Banco compra. Se perdi, i tornati restano spariti per il registro, con le loro case, e la sigma e la tau restano nel caveau; se vinci, la sua lastra è tua.',
   'Clepsydra e il Banco', 'super_pro',
   pg_temp.ids('card_definitions', array['P178', 'P227', 'P179', 'P047', 'P192']),
   pg_temp.ids('threat_definitions', array['T402', 'T106', 'T507', 'T201', 'T610']),
   '[null, null, null, null, {"code": "hostile_ground", "favored": "heroes", "hindered": "villains", "bonus": 3, "malus": 2}]', 280, (select id from public.card_definitions where code = 'P178'),
   array['delta', 'gamma', 'beta', 'alfa'], array['group.custodi'], 40);
