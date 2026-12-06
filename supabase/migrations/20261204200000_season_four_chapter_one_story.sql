-- Chapter 1 of season 4 "Lo strappo", "Lo strappo" (docs/STORY.md §8.5): with the
-- sea and the volcano closed, the energy has only one way out, the rift in the sky
-- over the gulf, and the rift widens. One night a foot as big as a block comes down
-- from it onto molo 7: it is Aion, a hooded giant made of night sky, and where he
-- puts his foot everything stops, the morning shift of the port among them, half
-- through a step. The Comune wants to declare the shift missing so as not to pay
-- it. The opponents: the Custodi of Hawser, who hold the cordon around the
-- footprint, the nets of the Compagnia under the rift with Signatory, the Figli of
-- Lullaby, who welcome Aion singing and lead the families into the footprint,
-- Larceny and the Sciolti, who empty the evacuated houses on his way, and Codicil
-- as the boss, fielded by the Reggente of the Comune to add a clause to the morning
-- shift and declare it missing; his card is the prize. The ending is the reveal of
-- the chapter (whoever stops under Aion does not die: when he lifts his foot they
-- go on, and the shift finishes its step; Retrograde has seen him at the end of
-- everything, bored; he walks to the temple, six steps, and if he touches the light
-- of the chamber the nine seconds of the Ora Zero finish and the city blows up;
-- only the last seven letters, from rho to psi, close the rift, and Nicola felt
-- them go up into the sky that night) and its hook: the far shake of the pi came
-- from the Arctic, where the rho lies under the ice next to the drill of the
-- Compagnia.
--
-- This is the first chapter of season 4: the migration adds the season, gives
-- season 3 an ending that points to it, and gives season 4 an ending that says
-- the next chapter is coming, since it shows under the last chapter there is.
-- The chapter is number 1 of season 4 and number 19 in the order of the whole
-- story, so C19M1 opens once C18M5 is completed.
--
-- Stars: every mission has its rarity and trait rules, and its stars pay 40 coins
-- each, written here instead of the 50 of the starting formula
-- (story_default_star_coins), as docs/STORY.md §8.9 decided for chapters 19-22.
-- Only Delta at the cordon, where the Custodi field four Delta and a Gamma, as in
-- the first missions of chapters 16 and 18; Delta or Gamma in missions 2, 3 and 4;
-- Delta, Gamma or Beta on the boss, where Delta or Gamma only just reached 13% with
-- a good team (13.5%), so the rule also allows Beta (18%), as on the boss of
-- chapter 17. Traits: Mestiere, the dockers of the morning shift, at the cordon;
-- Tecnologia against the nets of the Compagnia; Custodi, who hold the cordon,
-- against the choir of the Figli; Lanterne, who want the Fosse lived in, against
-- whoever empties the houses; Segno, like Nicola, who thinks of the forty-one,
-- against whoever wants the morning shift declared missing. On the boss only Segno
-- (41% with a good team) and Banco (32%) reach the 28% of the other trait stars:
-- Sciolti, the first idea, stayed at 14%, Magia at 14%, Figli dell'Ultima at 17%,
-- Strappo at 7%.
--
-- Teams, Threats and modifiers are tuned by simulation (SPEC §5.11) on the catalog
-- of 4 December 2026 (the 227 characters of the packs: the 180 of P232-P411 are not
-- in packs and stay out of the player's team too; 75 usual Threats; the rare
-- Threats never appear in story missions nor in what the bots know): a player with
-- a random team who always sends the highest score wins about 46%, 21%, 23%, 5.4%
-- and 3.9% of the time. Chapter 18, measured again the same way, gives 45%, 21%,
-- 22% and 3% in missions 1, 2, 3 and 5, as when it was tuned: the new characters
-- are not in packs. As the user decided on 22 November 2026 (docs/STORY.md §7.9 and
-- §8.9) the chapter is tuned on the same targets as season 3 (46%, 20%, 23%, 5-6%
-- and 3-4%), with the first mission the easiest of the chapter and the boss the
-- hardest, under mission 4. The teams are the ones of the chapter's sheet, without
-- changes. Only Threats of Nuova Megara, none repeated in the chapter. The first
-- Threat of every mission is on theme: Rissa al porto (the families pushing at the
-- cordon, about two times in five), Sovraccarico elettrico (the nets that fish the
-- energy, about one time in two), Culto dell'eclissi (the choir of the Figli, a
-- little more than one time in two), Allarme silenzioso (the emptied houses, about
-- one time in four) and Cospirazione globale (the file that declares the shift
-- missing, about one time in three). Modifiers: Sottovalutati in round 4 of mission
-- 1 (without it, 51%); Colpo mirato in rounds 3 and 5 of mission 2 (with round 3
-- only, 22%; without, about 27%; Robot impazzito, where the robots of Swarf and the
-- fists of Malleus win, is the round that makes the mission: with another Threat of
-- level 2 in its place the player wins 43% to 68%); none in mission 3; Territorio
-- ostile for the villains, the Sciolti, against the neutrals in rounds 1 and 5 of
-- mission 4 (without them, 11%); Territorio ostile for the heroes, the Custodi of
-- the Comune, against the villains in round 1 of the boss (without it, about 7%; in
-- round 2 against the neutrals instead, 2.4%). In mission 4 the player almost never
-- wins Colpo al caveau against the thieves, and in the boss Mostro delle fogne and
-- Guerra tra bande against the brawlers of the Custodi: winning means winning the
-- other three rounds. Coins from 210 to 260, ten more a mission than chapter 18;
-- the story pays 13,490 in all, plus 40 coins for every star of the chapter.

insert into public.story_seasons (season, title, ending) values
  (4, 'Lo strappo', 'Il prossimo capitolo della Stagione 4, Lo strappo, arriva presto.');

update public.story_seasons
set ending = 'Hai finito la Stagione 3, La montagna. Ti aspetta la Stagione 4, Lo strappo.'
where season = 3;

insert into public.story_chapters (chapter, season, number, title, intro, outro) values (19, 4, 1, 'Lo strappo',
  'Chiusi il mare e il vulcano, alle Fosse si dorme tranquilli due notti: la terza lo strappo sopra il golfo si allarga, e ne scende un piede grande come un isolato che si posa sul molo 7. È Aion, un gigante incappucciato fatto di cielo notturno, e dove posa il piede tutto si ferma: sotto c''è il turno del mattino del porto, quasi tutti delle Fosse, fermo a metà di un passo, e il Comune, invece di tirarlo fuori, vuole dichiararlo disperso per non pagarlo. E il gigante guarda verso il tempio: se fa un altro passo, la strada passa per le Fosse e per casa tua.',
  'Battuto Codicil la clausola non si scrive, e al Rintocco Aion rialza il piede e fa il secondo passo, sui ponti mobili del porto: sul molo il turno del mattino finisce il passo, posa le casse e non sa di aver perso un giorno, perché chi si ferma sotto Aion non muore, riparte, e Nicola lo guarda e pensa ai quarantuno. Retrograde, volato fino allo strappo, torna giù bianco: Aion l''ha già visto, alla fine di tutto, seduto ad annoiarsi. Sibilla spiega perché è sceso adesso: chiusi il mare e il vulcano l''energia esce tutta dallo strappo, che si è allargato abbastanza da farlo passare, e Aion va verso il tempio, sei passi in tutto; se tocca la luce della camera i nove secondi dell''Ora Zero finiscono di succedere e la città salta in aria, e lo fermano solo le ultime sette lettere, dalla rho alla psi, che chiudono lo strappo e che Nicola non sente più perché quella notte le ha sentite salire in cielo. La scossa lontana registrata quando si è rimessa la pi veniva dall''Artico, dove la rho è sotto il ghiaccio accanto alla trivella che la Compagnia ci ha portato dopo la condanna, e il Banco ti ci affitta, in economy.');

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
  -- The Custodi hold the cordon around the footprint on molo 7: Hawser, Bascule, Dogwatch, Ignifuge, Hireling.
  ('C19M1', 19, 1, 'Il cordone',
   'Sul molo 7 il turno del mattino è fermo a metà di un passo, le casse a mezz''aria, e chi passa il cordone di Hawser si ferma anche lui. Se i Custodi mandano via le famiglie, nessuno resta a dire che lì sotto c''è gente viva.',
   'Hawser e il cordone', 'medium',
   pg_temp.ids('card_definitions', array['P013', 'P133', 'P009', 'P023', 'P168']),
   pg_temp.ids('threat_definitions', array['T107', 'T301', 'T502', 'T202', 'T407']),
   '[null, null, null, {"code": "underdogs", "bonus": 3, "malus": 3, "commonMaxRank": 1, "eliteMinRank": 4}, null]', 210, null,
   array['delta'], array['origin.mestiere'], 40),
  -- The Compagnia hangs its nets under the rift to fish the energy: Signatory, Odonate, Swarf, Indemnity, Malleus.
  ('C19M2', 19, 2, 'Le reti',
   'La Compagnia tende reti sotto lo strappo per pescare l''energia che ci passa, e Signatory, l''ammiraglia della flotta, firma già la bolletta per le Fosse. Se continuano a tirare, lo strappo si allarga, e il prossimo passo di Aion arriva più vicino alle Fosse.',
   'Signatory e le reti', 'medium',
   pg_temp.ids('card_definitions', array['P156', 'P067', 'P036', 'P136', 'P029']),
   pg_temp.ids('threat_definitions', array['T106', 'T505', 'T201', 'T409', 'T307']),
   '[null, null, {"code": "focus"}, null, {"code": "focus"}]', 220, null,
   array['delta', 'gamma'], array['origin.tecnologia'], 40),
  -- The Figli welcome Aion singing and lead the families into the footprint: Lullaby, Credo, Epigone, Tacet, Hecatomb.
  ('C19M3', 19, 3, 'Il canto',
   'I Figli accolgono Aion sul molo cantando, e Lullaby convince le famiglie del turno del mattino a entrare con loro nell''impronta: per i Figli è la fine, e la fine restituisce chi ha preso. Se entrano, si fermano anche loro, e nessuno sa per quanto.',
   'Lullaby e il coro', 'hard',
   pg_temp.ids('card_definitions', array['P034', 'P039', 'P011', 'P072', 'P135']),
   pg_temp.ids('threat_definitions', array['T503', 'T305', 'T105', 'T403', 'T207']),
   '[null, null, null, null, null]', 230, null,
   array['delta', 'gamma'], array['group.custodi'], 40),
  -- The Sciolti empty the evacuated houses on the way of Aion: Larceny (Beta), Latchkey, Foundling, Tariffario, Rubicon.
  ('C19M4', 19, 4, 'Case vuote',
   'Il Comune evacua le vie tra il porto e le Fosse, sulla strada di Aion, e Larceny e gli Sciolti svuotano le case prima che ci arrivi il gigante. Se finiscono con quelle vie, dopo ci sono le Fosse, e casa tua.',
   'Larceny e gli Sciolti', 'hard',
   pg_temp.ids('card_definitions', array['P046', 'P021', 'P002', 'P194', 'P026']),
   pg_temp.ids('threat_definitions', array['T108', 'T504', 'T310', 'T402', 'T204']),
   '[{"code": "hostile_ground", "favored": "villains", "hindered": "neutrals", "bonus": 3, "malus": 2}, null, null, null, {"code": "hostile_ground", "favored": "villains", "hindered": "neutrals", "bonus": 3, "malus": 2}]', 240, null,
   array['delta', 'gamma'], array['group.lanterne'], 40),
  -- The Reggente of the Comune fields Codicil to declare the morning shift missing: Codicil (Beta, the prize), Impetus (Alfa), Apostate (Beta), Precinct, Ultravires.
  ('C19M5', 19, 5, 'Disperso',
   'Il Reggente del Comune schiera Codicil, che aggiunge una clausola a quello che succede e lo fa finire, e stavolta deve far finire, sulla carta, il turno del mattino. Se perdi, quelli fermi sul molo sono dispersi per legge; se vinci, la sua lastra è tua.',
   'Codicil e i Custodi', 'super_pro',
   pg_temp.ids('card_definitions', array['P115', 'P121', 'P045', 'P086', 'P148']),
   pg_temp.ids('threat_definitions', array['T608', 'T203', 'T401', 'T104', 'T506']),
   '[{"code": "hostile_ground", "favored": "heroes", "hindered": "villains", "bonus": 3, "malus": 2}, null, null, null, null]', 260, (select id from public.card_definitions where code = 'P115'),
   array['delta', 'gamma', 'beta'], array['origin.segno'], 40);
