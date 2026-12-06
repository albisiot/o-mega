-- Chapter 2 of season 4 "Lo strappo", "Il ghiaccio" (docs/STORY.md §8.5): the rho
-- lies under the ice of the Arctic, next to the drill that the Compagnia took there
-- after its conviction, which pumps the energy coming out of the letter; the Banco
-- rents the player there, in economy and with its fee, together with Ottavia. Under
-- the base the Thing in the ice is turning, a beast as big as a tanker, still in
-- the ice since before men, which the rho has woken. The opponents: the rival
-- Reggenti rented by the Banco, who take the last seats on the sledge at the
-- airstrip, with Glip; the guards of the Compagnia, who hold the road to the base
-- in the blizzard, with Malleus; the workers of the base, nearly all from the
-- Fosse, who do not let the player through, with Swarf; Lamprey, who keeps the
-- drill going while the Thing turns; and Blackbody as the boss, fielded by the
-- Reggente of the Compagnia in the well next to the rho; his card is the prize. The
-- ending is the reveal of the chapter (the drill stops, the Thing goes back down,
-- Kelvin carries the rho home in a box of his own invention and Renata puts it back
-- after the pi: seventeen letters, the rift narrows and the next step of Aion will
-- be shorter; in the chamber the light draws back, Corrado Musumeci, the shift
-- boss, finishes his step and his sentence, and five more come out behind him:
-- whoever is in the light is not dead) and its hook (Corrado finds his armour,
-- Absentia, sitting in a street of the Fosse and his house sold to the Banco, and
-- the Compagnia asks him to give back the compensation paid to his family; when the
-- rho goes back into place the eleventh floor of the Banco shakes).
--
-- The chapter is number 2 of season 4 and number 20 in the order of the whole
-- story, so C20M1 opens once C19M5 is completed. The migration adds only the
-- chapter and its missions: the ending of season 4 still says that the next chapter
-- is coming, and from now on it shows under chapter 20 and on the result of C20M5,
-- only to whoever has completed every mission of the season.
--
-- Stars: every mission has its rarity and trait rules, and its stars pay 40 coins
-- each, as in chapter 19 (docs/STORY.md §8.9). Only Delta against the rival
-- Reggenti, who field five Delta, as in the first mission of chapter 19; Delta or
-- Gamma in missions 2, 3 and 4; Delta, Gamma or Beta on the boss, where Delta or
-- Gamma won only 8.8% with a good team, under 13%, so the rule also allows Beta
-- (20%), as on the boss of chapter 18. Traits: Banco, like whoever rents the
-- player, against the rivals rented by the Banco; Creatura, the beasts that the
-- cold does not stop, in the blizzard; Mestiere, the workers, at the camp;
-- Tecnologia, to stop the drill, against the engineers of Lamprey; Lanterne, like
-- Kelvin, who carries the rho home, against Blackbody and the Compagnia (36% with a
-- good team). In mission 4 Mito, the first idea, as old as the Thing, stayed at 6%
-- with a good team, Lanterne at 27%, Custodi at 22%, Creatura at 12% and Magia at
-- 4%: only Tecnologia (31%) reaches the 28% of the other trait stars. On the boss
-- Segno stays at 16% with a good team, and Tecnologia, the origin of Absentia,
-- would win 84% with a good team and 30% with a random one, eight times a random
-- team of any kind: too easy for the star of a boss.
--
-- Teams, Threats and modifiers are tuned by simulation (SPEC §5.11) on the same
-- catalog and engine as chapter 19 (the 227 characters of the packs, 75 usual
-- Threats; the rare Threats never appear in story missions nor in what the bots
-- know): a player with a random team who always sends the highest score wins about
-- 46%, 20%, 23%, 5.5% and 3.3% of the time (10,000 matches with the Medio bot,
-- 6,000 with Difficile, 4,000 with Super Pro), on the targets that the user decided
-- on 22 November 2026 (docs/STORY.md §7.9 and §8.9): 46%, 20%, 23%, 5-6% and 3-4%,
-- with the first mission the easiest of the chapter and the boss the hardest. The
-- teams are the ones of the chapter's sheet, without changes. Only Threats of Nuova
-- Megara, none repeated in the chapter. The first Threat of every mission is on
-- theme: Fortezza volante (the plane the Banco rents, which the player wins about
-- two times in five), Caccia nel buio (the blizzard where nothing can be seen, a
-- little less than one time in two), Rivolta in carcere (the workers who do not let
-- the player through, about two times in five), Risveglio dell'antico (the Thing
-- waking up, about nine times in ten) and Reattore in fusione (Blackbody, a walking
-- reactor, about one time in twenty). Modifiers: none in mission 1; Sottovalutati
-- in round 4 of mission 2, the cold that blunts every talent, and Territorio ostile
-- for the villains, the guards, against the neutrals in round 5 (without them,
-- 32%); Territorio ostile for the villains, the Compagnia, against the heroes in
-- round 2 of mission 3 (without it, 32%); Territorio ostile for the heroes against
-- the neutrals in round 3 and for the neutrals against the heroes in round 5 of
-- mission 4 (without them, about 4%, under the 5% of the target); Sottovalutati in
-- round 2 and Territorio ostile for the villains against the heroes in round 4 of
-- the boss (without them, about 5%). In mission 4 the player almost never wins
-- Codice cifrato, Virus mutante and Spia infiltrata against the Compagnia: winning
-- means winning the first and the last round and one of those three. Coins from 220
-- to 270, ten more a mission than chapter 19; the story pays 14,700 in all, plus 40
-- coins for every star of the chapter.

insert into public.story_chapters (chapter, season, number, title, intro, outro) values (20, 4, 2, 'Il ghiaccio',
  'Aion ha posato il secondo passo sui ponti mobili del porto, con Bascule ferma sotto con le mani sulla manovella, e per accorciare il prossimo serve la rho, che è sotto il ghiaccio dell''Artico, accanto alla trivella che la Compagnia ci ha portato dopo la condanna. Il Banco ti ci affitta con Ottavia, in economy e con la provvigione, e sotto la base si gira la Cosa nel ghiaccio, una bestia grande come una petroliera che la rho ha svegliato. Se la trivella la sveglia del tutto la base finisce in mare con te dentro, e senza la rho il prossimo passo di Aion resta lungo, verso le Fosse, che con le bollette pagano anche la base.',
  'Battuto Blackbody la trivella si ferma, la Cosa torna giù nel ghiaccio e la rho esce dal pozzo ancora calda: Kelvin, gracile e mezzo congelato, la porta a casa in una scatola di sua invenzione, e Renata la rimette nell''anello dopo la pi, diciassette lettere, così lo strappo si stringe di un palmo e il prossimo passo di Aion sarà più corto. Nella camera la luce arretra e il capoturno finisce il passo: Corrado Musumeci, con la tuta arancione e gli anni di quella notte, finisce anche la frase che stava gridando, «...fuori tutti!», trova Nicola sul bordo della luce, e dietro di lui escono altri cinque, perché chi è nella luce non è morto, finisce il passo e torna. Corrado va a casa e in una strada delle Fosse trova la sua armatura, Absentia, seduta dove si è fermata, e la casa venduta al Banco; il giorno dopo la Compagnia gli scrive che il disperso è tornato e che il risarcimento pagato alla famiglia va restituito. Quando la rho torna al suo posto, trema l''undicesimo piano del Banco.');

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
  -- The rival Reggenti rented by the Banco take the last seats on the sledge: Glip, Higgler, Abeyance, Periplus, Jurat.
  ('C20M1', 20, 1, 'Economy',
   'Il Banco ti affitta all''Artico in economy, con la provvigione e con Ottavia, che conta quanto il Banco guadagna su di lei a ogni giorno di trasferta. Allo scalo i Reggenti rivali, affittati anche loro, si prendono gli ultimi posti sulla slitta: se perdi, alla base vai a piedi.',
   'Glip e la comitiva', 'medium',
   pg_temp.ids('card_definitions', array['P093', 'P152', 'P082', 'P154', 'P151']),
   pg_temp.ids('threat_definitions', array['T504', 'T205', 'T409', 'T109', 'T310']),
   '[null, null, null, null, null]', 220, null,
   array['delta'], array['group.banco'], 40),
  -- The guards of the Compagnia hold the road to the base in the blizzard: Malleus, Pyrrhic, Cullet, Onorario, Lacuna.
  ('C20M2', 20, 2, 'La tormenta',
   'Nella tormenta le guardie della Compagnia tengono l''unica strada per la base, e Malleus picchia chi prova a passare. Il gelo smussa ogni talento e non si vede a un metro: se ti perdi qui, la base non la trovi più.',
   'Malleus e le guardie', 'medium',
   pg_temp.ids('card_definitions', array['P029', 'P005', 'P019', 'P196', 'P014']),
   pg_temp.ids('threat_definitions', array['T508', 'T307', 'T101', 'T407', 'T203']),
   '[null, null, null, {"code": "underdogs", "bonus": 3, "malus": 3, "commonMaxRank": 1, "eliteMinRank": 4}, {"code": "hostile_ground", "favored": "villains", "hindered": "neutrals", "bonus": 3, "malus": 2}]', 230, null,
   array['delta', 'gamma'], array['nature.creatura'], 40),
  -- The workers of the base, nearly all from the Fosse, do not let you through: Swarf, Typo, Facsimile, Gantry, Billable.
  ('C20M3', 20, 3, 'Il campo',
   'Al campo della base gli operai sono quasi tutti delle Fosse, mandati lassù dalla Compagnia dopo la condanna, e Swarf li tiene in riga con i suoi robot. Se la base chiude restano senza stipendio, e non ti fanno passare: se perdi, la trivella continua a scavare.',
   'Swarf e il campo', 'hard',
   pg_temp.ids('card_definitions', array['P036', 'P024', 'P098', 'P001', 'P222']),
   pg_temp.ids('threat_definitions', array['T405', 'T201', 'T509', 'T105', 'T304']),
   '[null, {"code": "hostile_ground", "favored": "villains", "hindered": "heroes", "bonus": 3, "malus": 2}, null, null, null]', 240, null,
   array['delta', 'gamma'], array['origin.mestiere'], 40),
  -- The drill keeps teasing the Thing in the ice under the base: Lamprey (Beta), Errata (Beta), Semaphore, Byline, Bisque.
  ('C20M4', 20, 4, 'La Cosa',
   'Sotto la base si gira la Cosa nel ghiaccio, ferma lì da prima degli uomini, e Lamprey fa scavare la trivella anche adesso, perché ogni ora ferma è energia non venduta. Se la Cosa si gira del tutto la base finisce in mare, con te e con gli operai delle Fosse dentro.',
   'Lamprey e gli ingegneri', 'hard',
   pg_temp.ids('card_definitions', array['P090', 'P076', 'P108', 'P031', 'P128']),
   pg_temp.ids('threat_definitions', array['T609', 'T103', 'T406', 'T208', 'T305']),
   '[null, null, {"code": "hostile_ground", "favored": "heroes", "hindered": "neutrals", "bonus": 3, "malus": 2}, null, {"code": "hostile_ground", "favored": "neutrals", "hindered": "heroes", "bonus": 3, "malus": 2}]', 250, null,
   array['delta', 'gamma'], array['origin.tecnologia'], 40),
  -- The Reggente of the Compagnia fields Blackbody in the well next to the rho: Blackbody (Beta, the prize), Mekana (Alfa), Gavel (Beta), Signatory, Monopsony.
  ('C20M5', 20, 5, 'Il pozzo',
   'Nel pozzo accanto alla rho il Reggente della Compagnia schiera Blackbody, il dirigente che è un reattore e si nutre di quello che pompa. Se perdi, la rho resta sotto la trivella e le Fosse continuano a pagare la base in bolletta; se vinci, la sua lastra è tua.',
   'Blackbody e la Compagnia', 'super_pro',
   pg_temp.ids('card_definitions', array['P049', 'P056', 'P041', 'P156', 'P203']),
   pg_temp.ids('threat_definitions', array['T507', 'T207', 'T610', 'T110', 'T401']),
   '[null, {"code": "underdogs", "bonus": 3, "malus": 3, "commonMaxRank": 1, "eliteMinRank": 4}, null, {"code": "hostile_ground", "favored": "villains", "hindered": "heroes", "bonus": 3, "malus": 2}, null]', 270, (select id from public.card_definitions where code = 'P049'),
   array['delta', 'gamma', 'beta'], array['group.lanterne'], 40);
