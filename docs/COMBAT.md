# Scontro a squadre (5 contro 5) — progetto

*Nome provvisorio. In progettazione: non è ancora giocabile. Il riassunto è in `docs/SPEC.md` §5.19.*

## Da dove viene

Il 24 novembre 2026 l'utente ha portato un documento di progetto, «COMBAT SYSTEM – Game Design & Technical Design Document»: un combattimento a squadre 5 contro 5 con le carte della collezione, 4 mosse per personaggio, barre del turno e combattimento automatico, ispirato a Marvel Strike Force. Una sessione di analisi l'ha confrontato con il catalogo reale e con un simulatore; poi l'utente ha deciso i punti qui sotto.

Questo file prende il posto dei sei `COMBAT_*.md` proposti dal documento: progetto, decisioni, formule, simulazioni e piano dei test stanno qui; la storia delle modifiche resta nei commit e, quando ci sarà qualcosa da giocare, nelle note di versione.

## Decisioni

**Dal documento, approvate dall'utente:** squadre di 5 personaggi, scontro 5 contro 5, prima e seconda linea, le 12 abilità come base dei numeri, sistema ibrido (valori + mosse), 4 mosse per personaggio tutte personalizzate, combattimento manuale, automatico e automatico tattico con lo stesso motore, ordine delle azioni dato dalla velocità, personaggi della collezione.

**Dell'utente, dopo l'analisi (24 novembre 2026):**

| Decisione | Scelta |
|---|---|
| Posto nel gioco | **Modalità a parte**, senza carte in palio: la partita (§5), la Conquista (§6) e le altre modalità non cambiano |
| Rarità | **Alla pari**: nello Scontro la rarità è solo collezione (diverso da §4.3, dove la carta più rara è più forte) |
| Identità | Il **campo di battaglia è una Minaccia** di Nuova Megara e i **danni sono delle 4 famiglie** (Corpo, Mente, Potere, Mestiere), per staccarsi da Marvel Strike Force |
| Mosse | **Un kit per ogni personaggio**, tutti (411 dal 3 dicembre 2026), a gruppi, ognuno simulato sulla sua carta e approvato dall'utente. Il Potere del minigioco non cambia |
| Prima prova | 10 personaggi veri del catalogo, non i 9 inventati del documento (valore consigliato, non chiesto) |

**Correzioni al documento:**

| Documento | Qui | Perché |
|---|---|---|
| 217 personaggi, 868 abilità | 351 personaggi (227 nei pacchetti), 1.404 mosse | Il catalogo è cresciuto (P218-P351) |
| COM = Competenza, INT = Intelligenza | COM = **Combattimento**, INT = **Intelletto** | I nomi ufficiali (§4.3) |
| «Fazione Delta» | Delta è la **rarità**; la fazione è Eroi, Cattivi o Neutrali; il gruppo è un tratto (§4.7) | |
| «Abilità» = le 4 mosse | **Mosse**; le abilità sono le 12 statistiche e il **Potere** è il passivo del minigioco | Evitare due significati della stessa parola |
| Vita 100 + 20×RES + 5×VOL | 260 + 6×RES + 3×VOL | Con il documento un punto di RES valeva 2-3 volte gli altri (simulazione) |
| Velocità 100 + 6×VEL, barra a 0 | 100 + VEL, barra che parte in un punto a caso | Con la barra a 0 chi agiva per primo vinceva il 71% degli specchi e un punto di VEL valeva più di ogni altra abilità: anche a 1 per punto, finché la partenza era uguale per tutti |
| 5 tipi di danno (fisico, energetico, magico, psichico, tecnologico) | Le 4 famiglie, difese con la stessa famiglia | Identità di O-MEGA, e ogni abilità difende qualcosa |
| Precisione con −0,6×VEL del bersaglio | Senza VEL | VEL faceva già troppo |
| Nessuna regola per la rarità | Valori avvicinati ai 54 punti della Delta, per il 95% (l'80% fino al 25 novembre 2026) | Scelta «alla pari»: fino in fondo le carte rare diventavano più deboli |
| Infiltrazione e Penetrazione | Solo Infiltrazione | Le due avevano lo stesso effetto |
| Danno minimo, eliminazione simultanea non definiti | Minimo 1; simultanea = pareggio | |

## Le regole, versione 0

I numeri sono in `src/config/balance.ts` (`combat`); il motore li riceve come `CombatRules`. Fra parentesi la chiave.

### Squadra e schieramento

- 5 personaggi diversi (`definition_id` tutti diversi, come §5.2), presi dalla collezione. Nessun livello, nessun potenziamento, nessun doppione usato (D03-D06 del documento).
- Due posti in **prima linea** (F1, F2) e tre in **seconda linea** (R1, R2, R3). Qualsiasi personaggio va in qualsiasi posto; nessun movimento durante lo scontro.
- **Adiacenze:** F1 con F2, R1, R2; F2 con F1, R2, R3; R1 con F1, R2; R2 con F1, F2, R1, R3; R3 con F2, R2. Il posto di chi cade resta vuoto.

### Valori di combattimento

Le 12 abilità della carta non cambiano mai; lo Scontro ne ricava i suoi valori.

- **Rarità alla pari:** ogni abilità si avvicina ai 54 punti della Delta (`referenceBudget`; il budget della carta è in `rarity_definitions.ability_budget`) per il 95% della differenza (`rarityScalePercent`): Delta ×1, Gamma ×0,983, Beta ×0,950, Alfa ×0,934, Omega ×0,891. Fino in fondo (×54/budget) le carte rare perdevano: i loro punti in più stanno sui picchi, che fanno la Potenza (Omega su Alfa 34% nella tappa 1, 40% nella tappa 2). Era il 60% nella tappa 1; con effetti e passive Omega batteva Delta il 64%, e all'80% tornava al 59%; con i kit veri di tutti i personaggi dei pacchetti all'80% era di nuovo al 63%, e al 95% (25 novembre 2026) è al 58%. Arrotondamenti solo alla fine dei calcoli.
- **Vita** = 260 + 6×RES + 3×VOL (`vita`), da 260 a 350.
- **Velocità** = 100 + VEL (`speed`), da 100 a 110.
- **Potenza** di una mossa = 20 + 8 × Σ(abilità × peso) (`power`); i pesi di una mossa sommano a 1, così usare più abilità non rende una mossa più forte.
- **Difesa** contro una famiglia = somma delle 3 abilità del bersaglio in quella famiglia × il coefficiente della famiglia (`familyDefense`: Corpo 3,37, Mente 2,65, Potere 5,03, Mestiere 4,10). I coefficienti portano la difesa media del catalogo a 50 in ogni famiglia, così nessuna famiglia di danno è svantaggiata in partenza.
- **Precisione** = 85 + PER dell'attaccante − 0,5×FUR del bersaglio, tra 70% e 97% (`hit`).
- **Critico** = 5 + FUR + 0,5×PER, in percentuale, al massimo 28%; un critico fa ×1,5 (`crit`).

### Turni

- Ogni personaggio ha una **barra del turno** da 1000 (`turnMeter`) che si riempie alla sua Velocità; all'inizio parte in un punto a caso, tra 0 e 1000 (`startMeterMaxPercent` 100, estratto dal server con il seme della battaglia): il primo giro non premia sempre il più veloce.
- Il motore non scorre il tempo a passi: calcola chi arriva prima a 1000, porta avanti tutte le barre di quel tempo, e quel personaggio agisce; gli toglie 1000 e l'eccedenza resta.
- **Parità:** prima la Velocità più alta, poi il lato estratto all'inizio della battaglia, poi l'ordine dei posti (F1, F2, R1, R2, R3).
- Ogni turno di un personaggio è un suo **turno personale**, anche quando lo perde per uno stordimento: un turno perso conta anche come azione per il limite.

### Mosse

Ogni personaggio avrà 4 mosse: **base**, **speciale**, **suprema** e una **passiva**. I nomi da mostrare ai giocatori sono da decidere, nella voce di Nuova Megara.

- **Base:** sempre disponibile, +2 Carica.
- **Speciale:** ha un tempo di ricarica in turni personali (usata al turno 1 con ricarica 3, torna al turno 4); disponibile dall'inizio; +1 Carica.
- **Suprema:** costa tutta la Carica (6).
- **Carica:** parte da 2, al massimo 6, mai sotto 0 (`charge`). È una risorsa del personaggio, diversa dall'abilità Energia.

Una mossa è un dato, non codice (`CombatMove`): nome, posto, pesi delle abilità, famiglia del danno (di solito quella dell'abilità che pesa di più), portata (corpo a corpo, distanza, infiltrazione), bersaglio (un nemico, un nemico e i suoi adiacenti, tutti i nemici, sé, un alleato, tutti gli alleati), effetti (danno, cura, scudo, effetto di stato, ognuno con il suo moltiplicatore o la sua durata e su chi: il bersaglio, i suoi adiacenti, tutti, o chi usa la mossa) e ricarica. Il motore controlla ogni mossa (`validateCombatMove`): pesi a somma 1, abilità esistenti, moltiplicatori positivi, effetti coerenti con il bersaglio (quelli negativi sui nemici, quelli positivi sugli alleati), durate tra 1 e 3 turni, probabilità solo sugli effetti negativi. Mai codice eseguibile preso dal database.

Intervalli dei moltiplicatori (dal documento, da verificare con le simulazioni): base singola 0,85-1,10; speciale singola 1,20-1,60; speciale con adiacenti 1,10-1,40 sul bersaglio e circa 0,3 di quello sugli adiacenti; speciale ad area 0,45-0,65; suprema singola 1,70-2,20; suprema ad area 0,70-0,95; cura singola 0,80-1,30; cura di squadra 0,40-0,75.

### Bersagli e copertura

- Finché in prima linea c'è almeno un personaggio vivo, la seconda linea è **protetta**: un **corpo a corpo** non la sceglie come bersaglio; a **distanza** e ad **area** la colpiscono a ×0,8 (`coverPercent`); l'**infiltrazione** la colpisce piena.
- Gli adiacenti di una mossa con adiacenti si colpiscono anche in seconda linea, con la stessa copertura.
- La copertura si fotografa all'inizio della mossa: l'ordine in cui cadono i bersagli di un colpo ad area non cambia il danno degli altri.

### Danno, cure, scudi

- **Danno** = Potenza × moltiplicatore × 100 / (100 + difesa) × copertura × critico, arrotondato alla fine, almeno 1 (il campo è già nella Potenza). Ogni bersaglio ha i suoi tiri (prima colpito o mancato, poi critico), nell'ordine: bersaglio principale, poi gli altri per posto.
- Lo **scudo** assorbe il danno prima della Vita. Uno scudo vale Potenza × moltiplicatore, e lo scudo di un personaggio non supera il 30% della sua Vita (`shieldMaxPercent`).
- Una **cura** vale Potenza × moltiplicatore e non supera la Vita mancante. Chi cade non si cura e non torna in gioco.

### Effetti di stato (tappa 2)

Otto effetti, quattro positivi e quattro negativi (`statuses`; i nomi da mostrare ai giocatori sono da decidere):

| Effetto | Codice | Cosa fa |
|---|---|---|
| Potenziamento | `empower` | +25% ai danni che fa |
| Fortificazione | `fortify` | +50% alla sua difesa |
| Accelerazione | `haste` | +20% alla Velocità |
| Provocazione | `taunt` | Le mosse su un solo nemico devono sceglierlo, se lo raggiungono (un corpo a corpo non lo raggiunge dietro una prima linea in piedi) |
| Indebolimento | `weaken` | −20% ai danni che fa |
| Vulnerabilità | `vulnerable` | −30% alla sua difesa |
| Stordimento | `stun` | Perde il prossimo turno |
| Bruciatura | `burn` | All'inizio di ogni suo turno perde il 6% della Vita massima, passando sopra lo scudo; può cadere |

- **Durata** in turni personali di chi lo porta, da 1 a 3 (`maxTurns`): cala alla fine di ogni suo turno. Un effetto messo durante il suo stesso turno (per esempio su di sé) non perde quel turno.
- Lo **stesso effetto non si somma**: una nuova applicazione rinnova la durata (la più lunga delle due). Effetti diversi convivono; uno positivo e uno negativo sullo stesso numero si sommano (+25% e −20% fanno +5%).
- **Probabilità** di un effetto negativo = base della mossa + 3 × (abilità di chi lo usa − media del bersaglio nelle tre abilità della stessa famiglia), tra 10% e 90% (`effectChance`). Senza probabilità l'effetto è sicuro; quelli positivi sono sempre sicuri.
- Un effetto negativo su un nemico che la mossa ha provato a colpire arriva solo se almeno un colpo è andato a segno.
- **Stordimento:** dopo un turno perso il personaggio gioca almeno il turno seguente (un nuovo stordimento prima di allora non attecchisce).
- Chi cade perde tutti i suoi effetti.

### Passive (tappa 2)

La passiva di un personaggio (`CombatPassive`, nel kit) è un dato come le mosse. Può fare due cose, anche insieme:

- **rispondere a un innesco:** inizio dello scontro, inizio di ogni suo turno, dopo che una sua mossa ha colpito un nemico, dopo che una mossa nemica lo ha colpito, quando mette KO un nemico con una sua mossa, quando cade un alleato, la prima volta che la sua Vita scende sotto una soglia. Gli effetti: scudo, cura, danno (con i suoi tiri), effetto di stato, Carica; su di sé, sui compagni, sui nemici, o sul personaggio dell'innesco (quello colpito, o chi l'ha colpito). Può avere un limite di volte per scontro;
- **cambiare i suoi numeri** finché è in piedi: danni, critico, precisione, cure, Velocità, probabilità degli effetti, danni in più sui nemici con un certo effetto.

Gli effetti di una passiva **non fanno scattare altre passive**: niente catene. Le passive dell'inizio dello scontro agiscono per posto, prima il lato a; le altre nell'ordine in cui sono scattate. Il motore le controlla (`validateCombatPassive`).

Per Gantry il documento propone «Uomo del porto»: uno scudo a inizio scontro pari a metà della Potenza su Combattimento.

### Campo di battaglia

Ogni Scontro si gioca su una **Minaccia normale di Nuova Megara** (niente luoghi, rare o modificatori nella prima versione), visibile prima di scegliere la squadra. Le mosse che usano le abilità richieste dalla Minaccia hanno fino a +20% di Potenza (`fieldBonusPercent`), in proporzione al peso di quelle abilità nella mossa: una mossa FOR 70% e COM 30% su un campo «FOR + TEC» ha +14%.

### Fine dello scontro

- Vince chi elimina tutta la squadra avversaria. Se cadono insieme le due squadre, è pareggio.
- Dopo 100 azioni (`maxActions`): vince chi ha più personaggi in piedi; a parità la percentuale di Vita rimasta della squadra (scudi esclusi); a parità ancora, pareggio.

### Registro

Ogni scontro ha un **seme** e un registro di eventi: inizio, turno, mossa, mancato, danno (con critico e scudo assorbito), cura, scudo, effetto messo, effetto resistito (o non attecchito dopo uno stordimento), effetto finito, bruciatura, turno perso, passiva, Carica, caduto, fine. Stesso seme, stesse squadre, stessa versione delle regole e stesse scelte danno lo stesso registro. Il **replay** è il registro salvato, non una nuova simulazione: un cambio di regole non rovina gli scontri vecchi.

## Chi decide

- Il motore è puro e deterministico, in `packages/game-engine/src/combat.ts` e `combat-ai.ts`, con il resto delle regole: lo usano i test, il simulatore e (dalla tappa 4) l'Edge Function.
- **Automatico e tattico:** una chiamata all'Edge Function gioca tutto lo scontro, salva il registro e paga i premi; il telefono riproduce il registro.
- **Manuale contro il computer:** una chiamata per ogni mossa del giocatore; il seme resta sul server, altrimenti il telefono potrebbe prevedere colpi e critici.
- **Allenamento senza premi:** può girare tutto nel browser.
- **Sfide fra giocatori:** asincrone, contro squadre in difesa salvate; niente sfide dal vivo turno per turno.
- L'IA (`chooseCombatAction`) sceglie solo tra le mosse permesse, con i valori attesi, senza conoscere i tiri. Ogni azione vale cinque parti, in punti di Vita: **danni** attesi (mai più di quanto resta al bersaglio; le bruciature contano qui), **KO** (150 punti per un KO probabile), **cure** che servono, **controllo** (effetti negativi sui nemici, per la loro probabilità: uno stordimento vale un'azione del bersaglio) e **protezione** (scudi che ci stanno, a 0,7, ed effetti positivi sui compagni). In parità preferisce la suprema, poi la speciale.
- **Strategie** (`COMBAT_STRATEGIES`): pesano le cinque parti (danni · KO · cure · controllo · protezione) con i numeri del documento. Equilibrata 0,7 · 0,85 · 0,75 · 0,7 · 0,65; aggressiva 1 · 1 · 0,35 · 0,45 · 0,25; difensiva 0,35 · 0,65 · 1 · 0,65 · 1; controllo 0,45 · 0,7 · 0,6 · 1 · 0,55; assassinio 0,85 · 1 · 0,35 · 0,7 · 0,25.
- **Priorità dei bersagli** del lato: meno Vita, meno Vita in percentuale, il più pericoloso, la seconda linea, chi cura, chi ha la suprema pronta. Un'azione sul nemico preferito vale una volta e mezza; mai un'azione non permessa.
- **Ordini** a un singolo personaggio, per posto (l'automatico tattico): cura solo chi è sotto una certa percentuale di Vita; usa la suprema su tutti i nemici solo se ne restano almeno tanti in piedi; una sua priorità dei bersagli.
- Per le simulazioni (e per i personaggi del computer) la formazione mette in prima linea i due con più Vita (`autoCombatFormation`).

## Simulatore

`node scripts/simulate-combat.mts <dump.json>`, con il catalogo di `scripts/emergency-catalog.sql`. Gioca scontri automatici con kit generici, finché non ci sono i kit veri (`genericCombatKit`): ogni mossa sulle due abilità migliori del personaggio, e la forma dal **ruolo** dell'abilità migliore. **Difensore** (Resistenza): scudo e provocazione, suprema ad area che indebolisce, scudo quando la Vita scende sotto il 40%. **Picchiatore** (le altre di Corpo): colpo sugli adiacenti, suprema che stordisce, scudo a inizio scontro. **Controllore** (Mente): indebolisce e stordisce, suprema che cura e potenzia la squadra. **Artigliere** (Potere): speciale ad area che brucia, suprema ad area. **Specialista** (Mestiere): vulnerabilità, poi un colpo singolo pesante. Misura:

- **durata:** azioni per scontro, scontri arrivati al limite, errori;
- **valore di un punto:** squadre identiche, un punto in più in un'abilità a tutti e cinque i personaggi di un lato (lati scambiati);
- **rarità:** squadre di una rarità contro quella sotto;
- **carte:** vittorie di ogni personaggio in squadre a caso, e il legame con ogni abilità;
- **campo:** quanto conta avere punti nelle abilità della Minaccia;
- **ripetibilità:** lo stesso scontro due volte con lo stesso seme;
- **ruoli:** vittorie dei personaggi di ogni ruolo dei kit generici;
- **piloti** (tappa 3): ogni personaggio della prova con il suo kit in una squadra a caso, contro la stessa squadra con il suo kit generico, e le due squadre della prova una contro l'altra (`--pilots` usa i kit veri anche negli altri conteggi);
- **strategie:** ogni strategia contro l'equilibrata sulle stesse squadre, e cosa fa il suo lato in uno scontro (danni, cure, scudi, effetti, supreme).

I risultati sono nella sezione seguente, aggiornati a ogni taratura.

## Risultati delle simulazioni

Vedi «Risultati della tappa 1» in fondo.

## Decisioni aperte

| Decisione | Valore usato finché non si decide |
|---|---|
| Nome della modalità e delle mosse | «Scontro a squadre»; nel codice base, special, supreme, passive |
| Effetti di stato | Gli 8 della tappa 2; altri (silenzio, blocco cure, rigenerazione, immunità…) quando un kit vero li chiede |
| Passive | Una per personaggio; una passiva identica al massimo su un Eroe, un Cattivo e un Neutrale, come i Poteri |
| Sinergie | Solo dentro le mosse; nessun bonus automatico di fazione o di gruppo |
| Danni nel tempo contro gli scudi | Uno solo, la bruciatura, che passa sopra gli scudi (fatto nella tappa 2) |
| Stordimento continuo | Dopo un turno perso si gioca almeno il seguente (fatto nella tappa 2) |
| Premi | Contro il computer: 20 XP e 15 monete una vittoria, 8 XP una sconfitta o un pareggio, per le prime 5 battaglie finite del giorno; nessuna carta (fatto nella tappa 4) |
| Regole dei luoghi sul campo | Non nella prima versione |

## Tappe

| Tappa | Contenuto | Dipende da | Finita quando |
|---|---|---|---|
| 1 (fatta) | Motore (valori, turni, bersagli, copertura, Carica, ricarica, danno, cure, scudi, fine, registro), IA avida, simulatore | Decisioni del 24 novembre | Test superati; 10.000 scontri senza errori; stesso seme = stesso registro; valore di un punto e rarità misurati e vicini all'obiettivo |
| 2 (fatta) | Effetti di stato, passive, IA con strategie e ordini tattici | 1 | Le mosse sbagliate sono rifiutate; l'IA fa solo mosse permesse; strategie diverse danno risultati misurabilmente diversi |
| 3 (fatta) | 10 personaggi veri con il loro kit; pagina di prova in locale (manuale e automatico, registro, replay) | 2 | Uno scontro si gioca su iPhone in 2-4 minuti; `npm run test:layout` senza testi coperti |
| 4 (fatta) | Tabelle, Edge Function, scontri contro il computer con premi, editor delle mosse solo per gli admin | 3 | Test del database: proprietà delle carte, seme nascosto, `not_admin`; nessun risultato deciso dal telefono |
| 5 (fatta: 14 gruppi, tutti i 351 personaggi hanno un kit; rarità lasciate così dopo il controllo generale; le Nuove leve, P352-P411, sono arrivate con il loro kit nei gruppi 15-17) | Kit per tutti i personaggi, a gruppi di 20-30 | 2, 4 | Ogni gruppo simulato sulla sua carta e approvato dall'utente |
| 6 (progettata il 26 novembre 2026; 6a, 6b e 6c fatte lo stesso giorno) | Sfide asincrone contro le squadre in difesa, classifica a stagioni, obiettivi | 4, 5 | Test del database: difesa valida, avversari proposti, punti di attacco e difesa, premi del giorno, stagione, obiettivi; nessun risultato deciso dal telefono |

## Piano dei test

- **Valori:** abilità da 0 a 10, riduzione per rarità, Vita, Velocità, difese per famiglia, limiti di precisione e critico, Potenza con pesi e campo, danno con l'esempio di Gantry, danno minimo, arrotondamenti.
- **Scontro:** ordine dei turni e parità, eccedenza della barra, corpo a corpo e seconda linea protetta, copertura a distanza e ad area, infiltrazione, adiacenti, Carica, ricarica della speciale, suprema, scudi prima della Vita e loro limite, cure fino alla Vita mancante, chi cade non agisce e non si sceglie, vittoria, limite di azioni e spareggi, mosse non permesse rifiutate.
- **IA:** solo mosse permesse, scontri completi senza errori.
- **Ripetibilità:** stesso seme e stesse scelte, stesso registro.
- Dalla tappa 2: effetti, passive e cicli di passive; dalla tappa 4: test SQL del database.

## Originalità rispetto a Marvel Strike Force

Il documento parte da Marvel Strike Force: squadre da 5, barra del turno, base, speciale, suprema e passiva con l'energia, e un elenco di effetti molto vicino al suo. Per restare O-MEGA:

- le due linee con la copertura (Marvel Strike Force non ha linee);
- il campo di battaglia è una Minaccia di Nuova Megara, con le sue abilità richieste;
- i danni sono le 4 famiglie delle abilità;
- da decidere: nomi delle mosse e degli effetti nella voce di Nuova Megara (non traduzioni) e il racconto dello scontro nelle tavole a fumetti del gioco;
- gli ordini tattici programmati prima dello scontro come tratto distintivo.

## Risultati della tappa 1

24 novembre 2026, numeri v0.1 di `balance.ts`, 351 personaggi, kit generici, nessun effetto né passiva, campo pescato tra le Minacce normali di Nuova Megara di livello 2-4: `node scripts/simulate-combat.mts <dump> --battles 10000 --pairs 2000`. La colonna «Documento» viene dal simulatore grezzo dell'analisi, con le formule del documento.

| Misura | Documento | v0.1 |
|---|---|---|
| Un punto di VEL in più a tutti e cinque | 76% | 55% |
| Un punto di RES in più | 65% | 56% |
| Un punto nelle altre abilità | 49-55% | 51-56% |
| Ogni rarità contro quella sotto | 50-60% | 45-57% |
| Omega contro Delta | 69% | 57% |
| Carte (dal 5% al 95%) | 35-65% | 38-58% |
| Legame tra rarità e vittorie di una carta | 0,05 | 0,11 |
| Azioni per scontro | 30 | 37 (32-42) |

- **10.000 scontri, nessun errore**, nessuno arrivato al limite di 100 azioni, nessun pareggio.
- **Ripetibilità:** 100 scontri su 100 identici rigiocati dallo stesso seme.
- **Valore di un punto:** FOR 51,6 · VEL 55,2 · RES 55,7 · INT 53,5 · VOL 54,1 · PER 56,1 · ENE 52,1 · MAG 51,7 · PSI 51,5 · COM 52,1 · TEC 52,2 · FUR 54,7. Le abilità che servono a tutti (Velocità, Resistenza, Percezione, Volontà, Furtività) pesano un po' più di quelle che contano solo per chi le usa nelle mosse: è anche un limite della misura, con i kit generici.
- **Rarità:** Gamma su Delta 54,1 · Beta su Gamma 49,1 · Alfa su Beta 56,6 · Omega su Alfa 44,9 · Omega su Delta 56,6.
- **Carte:** le vittorie seguono un po' RES, VOL e PER (+0,30) e calano con ENE (−0,27), TEC (−0,23), MAG e PSI (−0,17): con mosse generiche le carte di Potere e Tecnologia restano sotto la media. I kit veri (controllo, supporto, effetti della tappa 2) devono riportarle su.
- **Campo:** la squadra con almeno 5 punti in più nelle abilità della Minaccia vince il 56,0% (50,5% sugli stessi scontri senza campo): il campo conta, senza decidere.

**Come ci si è arrivati** (le prove intermedie):
- con la barra che partiva al massimo al 30%, un punto di VEL valeva il 61% con qualsiasi peso sulla Velocità (1, 1,5 o 2 per punto), e il 70% con la barra a 0 per tutti: contava arrivare primi, non quanto. Con la partenza in tutto il giro scende al 54-55%;
- con la riduzione delle rarità fino in fondo Omega batteva Alfa solo il 31-34% e Delta il 34-38%; al 50% Omega su Delta 53-60%, al 70% 47-52%; al 60% il miglior equilibrio tra i gradini;
- i gradini a zig-zag (Beta e Omega sotto) seguono la Velocità media delle rarità: Gamma 4,9, Delta 4,4, Alfa 4,5, Beta 3,7, Omega 3,2. Con la Velocità meno decisiva si sono stretti.

**Da tenere d'occhio nella tappa 2:** le carte di Potere e Tecnologia; il valore di un punto misurato su un personaggio alla volta (con i kit veri); la durata, che con cure, scudi ed effetti si allungherà.

## Risultati della tappa 2

24 novembre 2026, numeri v0.2 di `balance.ts` (riduzione delle rarità all'80%), 351 personaggi, kit generici per ruolo con effetti e passive: `node scripts/simulate-combat.mts <dump> --battles 10000 --pairs 2000`.

| Misura | Tappa 1 | Tappa 2 |
|---|---|---|
| Azioni per scontro | 37 (32-42) | 48 (36-62), al limite 0,1% |
| Un punto di VEL / RES in più | 55% / 56% | 56% / 55% |
| Un punto nelle altre abilità | 51-56% | 52-54% |
| Ogni rarità contro quella sotto | 45-57% | 47-59% |
| Omega contro Delta | 57% | 59% |
| Carte (dal 5% al 95%) | 38-58% | 40-60% |
| Legame tra rarità e vittorie di una carta | 0,11 | 0,10 |

- **10.000 scontri, nessun errore**; ripetibilità 100 su 100.
- **Ruoli:** picchiatore 53,1% (72 personaggi), difensore 53,2% (50), artigliere 52,0% (49), specialista 49,7% (46), controllore 46,5% (134). Il controllore è il ruolo di chi ha la Volontà, la Percezione o l'Intelletto come abilità migliore, quindi di molte carte; con i kit generici resta sotto anche con danni alzati (base 1,0, speciale 0,9): i kit veri dovranno dargli di più.
- **Carte:** le più deboli sono quasi tutte Delta dei primi numeri (P009-P023), con Resistenza e Velocità basse; le vittorie seguono RES (+0,27), FOR (+0,20) e VEL (+0,19) e calano con INT (−0,30) e TEC (−0,28).
- **Campo:** con almeno 5 punti in più nelle abilità della Minaccia si vince il 55,4% (50,6% senza campo).
- **Strategie contro l'equilibrata** (stesse squadre): aggressiva 47,4%, difensiva 48,1%, controllo 48,4%, assassinio 47,5%. Nessuna strategia batte l'equilibrata, che resta la più solida, e nessuna perde nettamente. Giocano in modo diverso: in uno scontro il lato aggressivo cura 105 e dà 106 di scudi, 2,0 effetti ai compagni, 2,5 supreme; il difensivo cura 198, dà 168 di scudi, 5,6 effetti ai compagni, 3,3 supreme. Gli effetti sui nemici restano uguali (7,6): con i kit generici stanno sulle mosse di danno, quindi la strategia non li sposta.

**Da tenere d'occhio nella tappa 3:** il controllore e le carte di Intelletto e Tecnologia; i kit veri cambieranno questi numeri, quindi ogni gruppo di kit va simulato di nuovo, sulla sua carta.

## I dieci personaggi della prova (tappa 3)

I kit veri dei primi dieci personaggi sono in `src/lib/combat-pilot.ts`, scritti dalla loro scheda (abilità, Poteri, testo di colore). Abilità e rarità sono copiate dal catalogo del 24 novembre 2026; dalla tappa 4 i kit vanno nel database e le abilità si leggono dalle carte. Due squadre: **Porto** (la squadra del porto della Storia, Delta e Gamma) e **Rivali** (da Beta a Omega).

| Personaggio | Rarità | Base | Speciale | Suprema | Passiva |
|---|---|---|---|---|---|
| Gantry | Delta | Spallata | Carico pesante (bersaglio e vicini) | Container in caduta (tutti, indebolisce) | Uomo del porto: scudo a inizio scontro |
| Lagan | Delta | Presa (indebolisce) | Fondale (scudo e provocazione) | Risacca (colpo pesante, stordisce) | Non molla niente: +1 Carica quando lo colpiscono (3 volte) |
| Deadweight | Gamma | Bilancia truccata | Senza peso (colpisce e accelera sé) | Cassa vuota (accelera e protegge la squadra) | La bilancia non mente: precisione e critico |
| Higgler | Delta | Mercanzia | Aria di casa (cura e fortifica un compagno) | Il carro (cura e fortifica la squadra) | Sette giorni: cura la squadra quando cade un compagno (2 volte) |
| Busker | Delta | Strimpellata (indebolisce) | La canzone giusta (tutti, indebolisce) | Ninna nanna (tutti, stordisce) | Una canzone sola: effetti più probabili |
| Fathom | Beta | Rumore di fondo | Pensiero letto (vulnerabilità) | Tutte le voci (tutti) | Prima di te: precisione e critico |
| Kiln | Beta | Mani roventi (brucia) | Serratura fusa (brucia) | Stanza gelata (tutti, stordisce) | Il primo fuoco: più danni a chi brucia |
| Sordina | Gamma | Lama silenziosa (dietro le linee) | Fascicolo (vulnerabilità) | Chi paga di più (colpo pesante dietro le linee) | La lealtà si vende a parte: accelera dopo un KO; critico |
| Unbidden | Alfa | Braccio di scarto | Quaranta braccia (scudo alla squadra) | Nessuno me l'ha chiesto (scudo, provocazione, fortificazione su di sé) | Solo ciò che è di scarto: scudo alla squadra quando cade un compagno (1 volta) |
| Aion | Omega | Eco della fine | Tempo fermo (stordisce) | È già finito (tutti) | Si annoia: +1 Carica a inizio turno (3 volte) |

Nessuna passiva è uguale a un'altra, quindi la regola «una passiva identica al massimo su un Eroe, un Cattivo e un Neutrale» è rispettata (`src/lib/combat-pilot.test.ts`).

**Ogni kit simulato sulla sua carta** (`--report pilots`, 1500 coppie, lati scambiati): il personaggio con il suo kit in una squadra a caso, contro la stessa squadra con il suo kit generico. Prima prova: Deadweight 42%, Kiln 43%, Sordina 41% (troppo deboli), Higgler 58%. Ritoccati (Deadweight colpisce e si accelera, Cassa vuota protegge di più; Kiln brucia di più; Sordina colpisce di più e ha critico; Higgler cura un po' meno; Aion un po' più forte):

| Personaggio | Con il suo kit | Con il kit generico |
|---|---|---|
| Gantry | 55,0% | 55,6% |
| Lagan | 48,7% | 54,0% |
| Deadweight | 47,3% | 46,0% |
| Higgler | 55,9% | 60,2% |
| Busker | 51,1% | 59,5% |
| Fathom | 53,6% | 50,3% |
| Kiln | 48,2% | 45,0% |
| Sordina | 45,7% | 46,6% |
| Unbidden | 50,1% | 50,9% |
| Aion | 45,8% | 40,1% |

Tutti tra il 46% e il 56%. Porto contro Rivali: 55,1% (la squadra di Delta e Gamma un po' avanti: la rarità non decide).

**Durata** con le due squadre della prova (400 scontri): 50 azioni (dal 10% al 90%: 42-60), di cui 24 scelte del giocatore. A ×1 ogni azione resta 1,1 secondi: con 3 secondi per scelta lo scontro dura 2,1 minuti, con 5 secondi 3,0, con 8 secondi 4,2; tutto in automatico 0,9 minuti a ×1. È una stima fatta con il motore, non uno scontro cronometrato su un iPhone vero.

## La pagina di prova (tappa 3)

`/prova-scontro`, solo in `next dev` (`src/app/prova-scontro/page.dev.tsx`); lo schermo è `src/components/combat-screen.tsx`, le parole in `src/lib/combat-text.ts`. Lo scontro gira tutto nel browser con il motore: niente viene salvato né pagato.

- **Squadra:** si scelgono cinque dei dieci e si mettono ai posti (F1, F2 davanti; R1, R2, R3 dietro); gli altri cinque sono gli avversari, messi dal computer. Il campo si cambia con un tocco; manuale o automatico; la strategia del proprio lato.
- **Scontro:** i nemici in alto (seconda linea più lontana), i propri in basso; ogni casella ha disegno, nome, Vita (verde) con lo scudo (azzurro), la Carica (sei puntini) e fino a quattro effetti (sigle di tre lettere sul disegno). In mezzo i prossimi turni. Nel proprio turno, tre pulsanti: la mossa, poi un tocco sul bersaglio evidenziato; sotto, una riga che dice cosa fa la mossa. Automatico, velocità ×1 ×2 ×3, Salta (finisce lo scontro in automatico) e Registro (ogni evento in italiano, una vista a sé).
- **Fine:** Vittoria, Sconfitta o Pareggio, in quante azioni, chi è in piedi e chi ha fatto più danni; Rivedi (il replay passo per passo), Di nuovo, Squadra.
- **Scene** per `npm run test:layout` (che ora controlla anche questa pagina): squadra, manuale, bersaglio, effetti, auto, fine, replay, registro. Tutte senza testi coperti, a 375×812 e a 375×667.

## Contro il computer, sul server (tappa 4)

Migrazione `20261124100000_scontro_stage_four.sql`, Edge Function `match`, pagine `/scontro` e `/gestione-scontro`. La modalità nasce **spenta** («combat» in EDITOR → Modalità di gioco, con «Prossimamente»): finché un admin non la apre, nessuno scontro parte e la pagina lo dice.

- **Numeri:** le chiavi `combat.*` di `game_config`, le stesse di `balance.ts` (`npm run test:db` le confronta). In più: il campo è una Minaccia normale di Nuova Megara di livello da 2 a 4 (`combat.field.*`), e i premi (`combat.rewards.*`).
- **Kit:** `combat_kits`, uno per personaggio (il `CombatKit` del motore come dato), leggibili da ogni giocatore e cambiati solo dagli admin; all'inizio i dieci della tappa 3. Si schierano solo i personaggi con un kit, e il computer ne prende cinque a caso tra quelli.
- **Scontri:** `combat_battles` tiene le due squadre, i numeri di quel momento, il **seme** e ogni scelta dei due lati, in ordine. Nessun client legge la tabella: il seme resta sul server, altrimenti il telefono potrebbe prevedere colpi e critici. Le scelte salvate sono anche il replay.
- **Edge Function** (azioni `combat_start`, `combat_act`, `combat_finish`, `combat_state`): a ogni chiamata ricostruisce lo scontro dal seme e dalle scelte con il motore, gioca la scelta del giocatore (o tutto il resto in automatico, con la sua tattica), poi i turni del computer fino al turno successivo del giocatore, e li aggiunge con `combat_record`: due chiamate sullo stesso turno non scrivono entrambe (`combat_stale`). Al telefono arrivano i passi da mostrare e i kit, mai il seme.
- **Database:** `combat_create` controlla che le cinque carte siano del giocatore, cinque personaggi diversi, nessuna in palio in una Conquista, tutti con un kit, e che la squadra mandata sia quella; uno scontro alla volta (uno nuovo lascia il vecchio, senza premi). `combat_record` chiude lo scontro e paga: XP sempre (vittoria o sconfitta), monete solo per una vittoria, per le prime `combat.rewards.daily_battles` battaglie finite della giornata di gioco (Europe/Rome). `combat_active` e `combat_abandon` per il giocatore.
- **Pagina `/scontro`:** si scelgono cinque dei propri personaggi con un kit, ai loro posti, manuale o automatico e la strategia; lo schermo è quello della tappa 3, che manda le scelte al server e mostra i passi che tornano. Uno scontro lasciato a metà si riprende da dove era; «Abbandona» lo chiude senza premi. Alla fine i premi, o «niente premi» oltre le battaglie premiate del giorno. In Gioca (dal 26 novembre 2026) la casella **«Scontro»** («5 contro 5») sta sulla riga dell'Emergenza della settimana, accanto a «Insieme», che per stare in un terzo della riga dice «Dal vivo»: Gioca non ha righe in più. Finché la modalità è chiusa la casella resta sotto il velo con l'etichetta dell'admin («Prossimamente», sulla seconda riga per non coprire il nome) e un tocco dice che non è disponibile.
- **EDITOR → Scontro (`/gestione-scontro`):** l'elenco dei kit; un kit si apre in un modulo con una scheda per mossa (Base, Speciale, Suprema, Passiva: nome, bersaglio, portata, ricarica, abilità usate in percento, tipo di danno, effetti in ordine, bonus sempre attivi e l'anteprima con le parole dei giocatori) e la scheda Testo con il JSON, per ciò che il modulo non raggiunge (dal 28 novembre 2026, chiesto dall'utente: `src/components/combat-kit-form.tsx`, scelte in `src/lib/combat-kit-form.ts`; prova senza account in `/prova-kit/?s=editor`). Il modulo offre solo le combinazioni che il motore accetta (gli effetti seguono il bersaglio, un effetto passa da positivo a negativo quando cambia lato); il motore lo controlla mentre lo si modifica (`validateCombatKit`, errori in italiano con le parole del modulo, un pallino sulla scheda che ne ha) e si salva solo se è valido (`admin_save_combat_kit`, una versione in più a ogni salvataggio); si toglie con «Togli» (`admin_delete_combat_kit`). Un kit nuovo parte da quello generico del simulatore, da riscrivere dalla carta. Il server controlla l'admin e la forma del kit; l'Edge Function lo ricontrolla con il motore quando uno scontro parte.
- **Test:** `supabase/tests/combat.test.sql` (kit leggibili, scontri e seme chiusi ai client e alle loro chiamate, carte di altri, personaggi senza kit, squadra in un altro ordine, modalità spenta, uno scontro alla volta, scelte in ordine e chiamata vecchia rifiutata, premi di vittoria e sconfitta, limite del giorno, abbandono, funzioni dell'EDITOR solo per gli admin).

**Prova dal vivo** (24 novembre 2026, con l'account dell'utente, la modalità aperta solo per la prova e poi rispenta): la prima chiamata dell'Edge Function falliva perché il ruolo del server non poteva leggere `combat_battles` e `combat_kits` (in questo progetto ogni tabella gli va concessa una per una): migrazione `20261124110000_scontro_service_reads.sql` e un controllo nel test del database. Poi uno scontro manuale (squadra del porto contro cinque scelti dal computer, campo «Laboratorio in fiamme»), ripreso dopo aver ricaricato la pagina esattamente dov'era, finito in automatico dal server: vittoria in 55 azioni, +20 XP e +15 monete, nel database lo scontro con le sue 52 scelte e una riga `combat_reward`. L'editor delle mosse ha aperto i kit e rifiutato un kit con i pesi sbagliati (senza salvare). Corretti dopo la prova: «indietro» e «Abbandona» nella riga in alto dello schermo (la pagina sta in 375×667 senza scorrere, e la pagina di prova ha la stessa riga), «Abbandona» sparisce a scontro finito, «Replay» compare solo dopo «Rivedi», gli errori dell'editor in italiano.

## Sfide fra giocatori (tappa 6): progetto

Decise dall'utente il 26 novembre 2026, sulle proposte consigliate: sfide **asincrone** (mai in diretta turno per turno), avversari **vicini in classifica**, classifica a **stagione mensile**, **sfide premiate al giorno** e una **difesa che muove i punti**. Il resto sono proposte con un valore di partenza, da confermare o cambiare; i numeri andranno in `balance.ts` (`combatArena`) e `game_config`, quelli di premi e limiti cambiabili da un admin.

- **Squadra in difesa:** ogni giocatore salva cinque personaggi con il kit sbloccato, ai loro posti, con strategia, priorità e ordini tattici (quelli del motore). Per sfidare bisogna averne salvata una, così chi gioca è anche sfidabile. Una difesa con una carta che il giocatore non ha più (persa in Conquista) non compare finché non la si rifà.
- **Sfida:** si sceglie uno dei **3 avversari proposti**, con i punti più vicini ai propri (entro 150, poi entro 400, poi chiunque), mai sé stessi. La lista si rinnova dopo ogni sfida finita e con un pulsante, al massimo 5 volte al giorno. Si combatte come contro il computer (manuale o automatico, la propria strategia): il lato dell'avversario lo gioca il computer con la difesa salvata e i suoi ordini. Decide il server, con il seme nascosto; una sfida abbandonata è una sconfitta.
- **Punti** (nome da decidere; proposta: *Gloria*), separati dalla Fama della Classificata e con la stessa regola: contro chi ha gli stessi punti +25 vincendo e −20 perdendo, un punto in più o in meno ogni 20 di differenza, tra 10 e 40 vincendo e tra 5 e 35 perdendo; sotto 300 una sconfitta non toglie niente. Lo stesso avversario muove i punti al massimo 3 volte al giorno.
- **Difesa:** chi difende guadagna o perde **un terzo** dei punti che l'attaccante perde o guadagna (almeno 1). Entrando nello Scontro si trova il resoconto delle difese dall'ultima visita (chi ha attaccato, com'è finita, i punti), e la casella in Gioca lo segnala.
- **Premi:** le prime **5 sfide finite del giorno** (Europe/Rome), separate dalle 5 battaglie contro il computer: 25 XP e 20 monete vincendo, 10 XP perdendo. Le difese non danno monete. **Nessuna carta in palio**, come deciso il 24 novembre.
- **Stagione:** un mese di calendario (Europe/Rome), come il Mandato della Classificata: alla nuova stagione si tengono i punti fino a 700 più metà del resto; leghe e premi di fine stagione come la Classificata (da Recluta a Omega; servono almeno 5 sfide nella stagione).
- **Classifica:** i primi 10 e il proprio posto, in Classifiche, con la stagione in corso e quelle finite.
- **Pochi giocatori:** finché non ci sono 3 difese vicine, la lista si completa con **squadre del computer** al livello dei propri punti, presentate come tali (decisione aperta: farle sembrare giocatori come gli avversari del server della Classificata, oppure no).
- **Obiettivi:** nuovi tipi di obiettivo nel catalogo che gli admin già gestiscono (`/gestione-obiettivi`), per esempio «vinci N sfide dello Scontro», «vinci N difese», «gioca N scontri contro il computer»: il gioco conta, gli admin scelgono quali mettere e con quali premi.

**Sotto-tappe proposte:** **6a)** squadra in difesa, sfide con gli avversari proposti, punti, resoconto delle difese e premi del giorno, con test del database; **6b)** stagioni, premi di fine stagione e classifica; **6c)** obiettivi dello Scontro.

**6a, fatta il 26 novembre 2026** (migrazione `20261126130000_scontro_arena.sql`), con i valori proposti sopra e i punti chiamati per ora *Gloria*:

- **Numeri:** `balance.ts` `combatArena`, le stesse chiavi `combat_arena.*` di `game_config` (`npm run test:db` le confronta).
- **Tabelle** (chiuse ai client; le legge il ruolo del server): `combat_defenses` (la difesa di ogni giocatore: carte ai loro posti, personaggi, ordini), `combat_arena_players` (la Gloria e quando si sono lette le difese), `combat_arena_offers` (i 3 avversari di oggi e i rinnovi del giorno). `combat_battles` ha in più il tipo (`computer` o `arena`), l'avversario, i suoi ordini e la Gloria mossa ai due lati.
- **Database:** `combat_defense_save` (difesa con carte proprie, personaggi con il kit sbloccato, modalità aperta), `combat_arena_make_offers` (giocatori con una difesa che può combattere, i più vicini in Gloria, completati da squadre del computer con la Gloria del giocatore ±100, presentate come «Squadra del computer»), `combat_arena_create` (la propria difesa deve poter combattere, l'avversario deve essere fra quelli di oggi, il lato avversario deve essere la sua difesa ai suoi posti; poi la lista si rinnova), `combat_arena_score` (Gloria ai due lati alla fine: come la Fama senza serie e senza soglie di lega; un pareggio o la quarta sfida del giorno contro lo stesso giocatore non muovono niente; sotto 300 una sconfitta non toglie). `combat_record` paga a parte le sfide e le battaglie contro il computer; `combat_give_up` chiude una battaglia lasciata, e una sfida lasciata è una sconfitta (anche quando se ne comincia un'altra). Per il telefono: `get_combat_arena` (Gloria, difesa, avversari di oggi senza i loro id, rinnovi rimasti, sfide premiate di oggi, le ultime 10 difese con le nuove segnate), `combat_arena_refresh`, `combat_arena_seen`, `combat_arena_news` (per la casella in Gioca).
- **Edge Function** `match`: `combat_defense_save` (controlla gli ordini con il motore, poi il database il resto) e `arena_start` (costruisce il lato avversario: la difesa di un giocatore ai suoi posti con i suoi ordini, o una squadra del computer nei posti del motore); `combat_act` e `combat_finish` fanno giocare al computer la difesa con gli ordini di chi l'ha salvata. Nuovi errori: `combat_no_defense`, `combat_offer_gone`, `combat_no_refresh`.
- **Schermate:** `/scontro` ha due schede, «Contro il computer» e «Sfide» (`src/components/combat-arena.tsx`): la Gloria e le sfide premiate di oggi, la difesa (preparala o cambiala: cinque personaggi sbloccati e la strategia), i 3 avversari con i loro personaggi e la Gloria, «Nuovi avversari» con i rinnovi rimasti, e «Le tue difese» con chi ti ha sfidato, com'è finita e la Gloria. Una sfida si gioca come contro il computer (manuale o automatico, «Ritirati» invece di «Abbandona»); alla fine lo schermo mostra anche la Gloria, e si torna alle sfide. In Gioca la casella dice «2 difese» quando qualcuno ha sfidato la tua difesa dall'ultima visita. La scelta dei cinque è un componente comune (`src/components/combat-team-picker.tsx`).
- **Test:** `supabase/tests/combat_arena.test.sql` (tabelle e funzioni del server chiuse ai client, difesa di altri o bloccata o con ordini sbagliati, avversari del computer senza altre difese, un giocatore offerto dopo il rinnovo, lato avversario in altri posti, Gloria dei due lati, premi a parte, sfida lasciata, quarta sfida contro lo stesso giocatore, squadre del computer nei posti del motore, difese lette, difesa rotta non più offerta, rinnovi finiti, modalità spenta).

**6b, fatta il 26 novembre 2026** (migrazione `20261126140000_scontro_arena_seasons.sql`), come il Mandato della Classificata e senza titoli:

- **Stagione:** un mese di calendario, ora di Roma (le stesse funzioni della Classificata per il nome, «novembre 2026», e la fine). A una nuova stagione si tiene la Gloria fino a 700 più metà del resto (`combat_arena_player_state`, alla prima sfida o difesa; la lettura la conta già prima).
- **Leghe:** da Recluta a O-MEGA, alle stesse soglie della Classificata ma con chiavi proprie (`combat_arena.leagues.*`).
- **Registro:** `combat_arena_ledger`, ogni movimento di Gloria (sfida, difesa, taglio di stagione) con la Gloria dopo; le sfide della 6a ci sono state riportate. Le classifiche delle stagioni passate si leggono da qui.
- **Fine stagione:** alla prima lettura dopo la fine del mese (`combat_arena_close_seasons`, una volta per stagione) si scrivono posto, Gloria e lega di chi ha sfidato o è stato sfidato; il premio della lega (25-100 monete, da 1 a 3 pacchetti per Asso, Leggenda e O-MEGA) a chi ha fatto almeno 5 sfide nella stagione; una notifica a tutti («Stagione dello Scontro conclusa!», che porta allo Scontro). Il premio si ritira nella scheda «Sfide» (`claim_combat_arena_prize`: monete nel registro, pacchetti aperti subito, una volta sola).
- **Classifica:** in Classifiche una scheda «Scontro» accanto all'Albo, visibile mentre lo Scontro è aperto (o aprendo `/classifiche/?scheda=scontro`): i primi 10 per Gloria con la lega, le sfide e le vinte, il proprio posto sotto, e la scelta fra la stagione in corso e quelle finite (`get_combat_arena_board`, `src/components/combat-arena-board.tsx`).
- **Scheda «Sfide»:** accanto alla Gloria la lega; sotto la stagione, il proprio posto, le sfide che mancano al premio («3/5 sfide per il premio», poi «premio di fine stagione assicurato») e il collegamento alla classifica; i premi da ritirare in giallo con «Ritira».
- **Numeri:** `balance.ts` `combatArena.boardSize`, `leagues`, `season` (`keepUpTo`, `keepSharePercent`, `minChallenges`, `rewards`), le stesse chiavi di `game_config`.
- **Test:** `supabase/tests/combat_arena_seasons.test.sql` (registro e funzioni chiuse ai client, righe dei due lati, classifica della stagione, una stagione passata chiusa una volta con posti, leghe, premi e notifiche, classifica passata, stagione che non esiste, premio ritirato una volta e solo da chi ce l'ha, taglio di una nuova stagione). La pagina di prova `/prova-arena` ha le scene `premio` e `classifica`.

**Prova dal vivo della 6a** (26 novembre 2026, con l'account dell'utente, dal browser; la modalità aperta e i kit «sempre attivi» solo per la prova, poi tutto rimesso com'era: chiusa con «Prossimamente», sblocco con le partite): la scheda «Sfide» compare, la difesa si salva dal sito (passando dall'Edge Function), arrivano 3 avversari «Computer» (nessun'altra difesa ancora), una sfida in automatico sul campo «Hacker del metrò» è vinta in 57 azioni e lo schermo dice «+25 XP · +20 monete · +25 Gloria»; nel database la sfida è «arena», con +25 Gloria, il premio e la riga del registro delle monete, e la lista degli avversari si è rinnovata. Nessun errore, e nessun altro giocatore è entrato mentre era aperta. Restano sull'account dell'utente la difesa, 25 Gloria e il premio della sfida.

**6c, fatta il 26 novembre 2026** (migrazione `20261126150000_scontro_objectives.sql`): quattro tipi di obiettivo del giorno nel catalogo degli admin (`/gestione-obiettivi`, solo amministratori, come tutto il catalogo). Il gioco conta, gli admin scelgono quali mettere, a quale difficoltà, con quale soglia e quale premio; il catalogo di partenza non ne ha.

- **Cosa contano:** gli Scontri a squadre contro il computer giocati e vinti (`combat_played`, `combat_won`) e le sfide giocate e vinte (`arena_played`, `arena_won`), senza filtri. Contano le battaglie finite (vittoria, sconfitta o pareggio, trigger su `combat_battles`); una battaglia lasciata, o chiusa cominciandone un'altra, non conta niente, anche quando per la Gloria una sfida lasciata è una sconfitta.
- **A chi vanno:** un obiettivo dello Scontro si estrae (anche al cambio) solo per chi può giocarlo (`combat_objective_available`): modalità aperta, almeno 5 personaggi con il kit sbloccato e, per le sfide, una difesa che può combattere. Gli altri ricevono un altro obiettivo della stessa difficoltà; con la modalità chiusa nessuno li riceve. L'editor lo scrive sotto «Cosa conta».
- **Lasciato fuori:** «vinci N difese», proposto nel progetto: una difesa dipende da chi ti sfida, e un obiettivo che il giocatore non può far avanzare da sé non è un buon obiettivo del giorno.
- **Test:** `supabase/tests/combat_objectives.test.sql` (i quattro tipi salvati solo senza filtri, il controllo chiuso ai client, a chi vanno con la modalità chiusa, i kit bloccati e senza difesa, l'estrazione, battaglie vinte, perse, pari e lasciate contro il computer e nelle sfide, una difesa che non muove le sfide di chi difende).

## Sblocco dei kit (26 novembre 2026)

Chiesto dall'utente il 26 novembre 2026, con le sue scelte: un personaggio si schiera solo con il kit **sbloccato giocando le altre modalità**, e senza 5 personaggi sbloccati non si entra nello Scontro, neanche se la modalità è aperta. Migrazione `20261126120000_scontro_kit_unlock.sql`.

- **Cosa conta:** ogni partita finita (tabella `matches`, quindi Classica, Grande Minaccia, Allarme Triplo, Quadrante, Storia e Sfide a tema; contro il bot, amichevoli, Classificata e Conquista) con il personaggio nella squadra del giocatore (`match_teams`): vinta, se conta le vittorie; finita in qualunque modo, se conta le partite giocate. Una vittoria vale per tutti i personaggi della squadra; un pareggio non è una vittoria. Le Operazioni, la Caccia grossa e l'Emergenza non contano.
- **Per personaggio:** le copie dello stesso personaggio si sommano, e lo sblocco resta al giocatore anche se perde la carta (in Conquista, per esempio).
- **Da quando:** si parte da zero, dalle partite finite dal 26 novembre 2026 (`combat_unlock.since`); un admin può spostare la data, anche indietro, o contare tutte le partite mai giocate. Il 26 novembre, contando tutte le partite, 2 giocatori su 12 avrebbero avuto almeno 5 personaggi con 50 vittorie (4 contando le partite giocate).
- **Regole** (`game_config`, predefinite in `balance.ts` `combatUnlock`): `combat_unlock.mode` («progress» a sblocco, «always» sempre attivi), `combat_unlock.basis` («wins» vittorie, «played» partite giocate), `combat_unlock.count` (50), `combat_unlock.since` (un istante, o null per tutte). Le cambia un admin da **EDITOR → Scontro** (`/gestione-scontro`, riquadro *Sblocco dei kit*, `admin_save_combat_unlock`, che controlla l'admin e i valori: numero da 1 a 10000); `npm run test:db` le tratta come numeri da admin (diverse da `balance.ts`, solo segnalate).
- **Server:** `combat_unlock_counts` conta vittorie e partite di ogni personaggio di un giocatore, `combat_kit_unlocked` dice se è sbloccato (solo il server le chiama); `combat_create` rifiuta una squadra con un personaggio bloccato (`combat_locked`). Per i giocatori `get_combat_unlocks`: le regole, le partite che contano di ogni personaggio e quanti dei propri personaggi con un kit sono sbloccati.
- **Schermate:** in Gioca la casella dice «Kit 3/5» finché non se ne hanno 5; la pagina `/scontro` dice quanti ne servono, la regola e i 10 personaggi più vicini con la barra («37/50 vittorie»); con 5 sbloccati si scelgono solo quelli, e sotto la squadra ci sono i 6 più vicini da sbloccare. In Collezione, nella *Scheda* della carta (il foglio del vero nome, dopo Poteri e Tratti), la sezione «Scontro a squadre» mostra il kit (base, speciale, suprema e passiva, descritte da `describeCombatMove` e `describeCombatPassive`) solo per i personaggi che il giocatore ha sbloccato; per gli altri soltanto «Kit bloccato: 12/50 vittorie con … in squadra», la barra e la regola, mai le mosse (chiesto dall'utente il 26 novembre 2026; `src/components/combat-kit-panel.tsx`, pagina di prova `/prova-kit` solo in sviluppo). I kit restano leggibili dal database per ogni giocatore (servono allo schermo dello scontro): nasconderli è una scelta della schermata.
- **Notifica** (chiesta dall'utente il 27 novembre 2026, `20261127100000_scontro_kit_notices.sql`): alla fine di ogni partita il server guarda se qualche personaggio del giocatore ha raggiunto lo sblocco e non è ancora stato annunciato, e li annuncia insieme in un avviso (`player_notifications`, tipo `combat_kit`): «Kit sbloccato: Gantry» con un tocco che apre la sua carta, dove ci sono le mosse; «Kit sbloccati: 3 personaggi» con un tocco che apre lo Scontro; «Lo Scontro a squadre ti aspetta!» quando si arriva ai 5 personaggi pronti per entrare. Ogni personaggio si annuncia una volta sola per giocatore (`combat_kit_notices`). Solo con lo sblocco «progress» e con la modalità aperta: quelli raggiunti mentre è chiusa si annunciano tutti insieme alla prima partita dopo l'apertura. Test: `supabase/tests/combat_kit_notices.test.sql`.
- **Test:** `supabase/tests/combat_unlock.test.sql` (conteggi e controllo chiusi ai client, vittorie e partite giocate, pareggi, squadra bloccata rifiutata, data di partenza, modo «sempre attivi», impostazioni solo per gli admin e controllate); `combat.test.sql` gioca con i kit sempre attivi. `src/lib/combat-unlock.test.ts` per le funzioni del telefono.

## Campo in 3D (27 novembre 2026)

Deciso dall'utente il 27 novembre 2026, dopo le foto di una prova a misura di iPhone (diorama intero con il nome sotto, con il nome sopra, solo il personaggio): ogni personaggio sta sul campo con il suo **diorama intero**, scena compresa, e il **nome in 3D** su una targhetta davanti alla basetta, nel carattere e nei colori del nome sulla carta. Il nome sopra copre la scena vista dall'alto; il solo personaggio, separato in automatico dalla scena, perde chi non è una persona (Matins, una torre di ossa) e chi è in volo (Headway).

- **Campo** (`src/lib/combat-board-3d.ts`, scaricato con three.js solo quando si apre uno scontro): i nemici lontani, la propria squadra vicina, le prime linee al centro, come nelle carte. Sopra il canvas (`src/components/combat-board.tsx`): sotto ogni targhetta la vita con lo scudo, la Carica e gli effetti; sul diorama i numeri del passo e «KO». Chi agisce ha un anello giallo e si alza un poco; i bersagli possibili un anello azzurro che pulsa, e si toccano sul diorama; chi è colpito trema e si accende di rosso; chi è KO diventa grigio e si abbassa (e torna a colori nel replay). All'apertura i diorami si alzano uno dopo l'altro, come un libro pop-up.
- **Peso:** disegnati pezzo per pezzo, dieci diorami sono circa 2.500 disegni a fotogramma, troppi per un telefono. All'apertura ogni diorama prova il suo movimento in qualche istante e unisce, colore per colore, tutto ciò che non cambia mai, contorni neri compresi; restano a parte solo le parti che si muovono, e anche dentro di esse ciò che non cambia è unito. Un diorama passa così da circa 210 disegni a circa 20 (a metà dei 351; i più animati sui 100); i dieci della prova fanno circa 190 disegni più le targhette, con circa 190.000 triangoli. Se il telefono va troppo piano i diorami smettono di muoversi da soli e resta solo ciò che serve alla battaglia; senza WebGL, o se il disegno si interrompe, la battaglia torna alle carte. Un movimento di un diorama che dà errore si ferma senza fermare la battaglia.
- **Diorami 3D o carte:** ogni giocatore sceglie dal suo dispositivo come vedere le battaglie, con le carte e i loro disegni come prima della tappa: nella pagina dello Scontro («Battaglie con: Diorami 3D · Carte», per il computer e per le sfide) e durante la battaglia, a destra della fila dei turni («3D · Carte»). La scelta resta su quel dispositivo (`localStorage`, `o-mega.combat-view`); di partenza i diorami. Con le carte three.js non si scarica nemmeno.
- **Test:** `src/lib/combat-board-3d.test.ts` (posti sul campo, colore dei nomi, unione delle parti ferme, parti che si muovono tenute a parte); `npm run test:layout -- scontro` passa in tutte le scene, a misura di iPhone e di iPhone basso. Resta da provare sul telefono vero.

## Chi colpisce chi (28 novembre 2026)

Chiesto dall'utente il 28 novembre 2026: «vorrei che durante la partita si capissero bene cosa fanno le abilità e che si capisse chi colpisce chi in che modo». Dopo un'analisi e un mock animato con tre direzioni, ha scelto **A più B**: correggere ciò che inganna e dire meglio, poi far vedere chi colpisce chi. Vale per il campo in 3D e per le carte; la logica è pura, in `src/lib/combat-clarity.ts` (con i suoi test), e quello che si disegna sopra i personaggi in `src/components/combat-overlays.tsx`.

- **Un solo anello giallo:** su chi agisce nel passo mostrato (o su chi sceglie ora); chi tocca dopo sta nella fila dei turni. Prima gli anelli erano due.
- **Il colpo mancato** non fa più tremare né lampeggiare di rosso il bersaglio: sopra compare «MANCATO» in grigio.
- **Le parole sopra i personaggi:** «−66», «CRITICO −133», «46 sullo scudo», «+40 Vita», «+46 scudo», «brucia −12», l'effetto quando arriva («Bruciatura!» in rosso, «Accelerazione!» in verde), «resiste», «stordito», e il nome della passiva quando scatta.
- **Gli effetti di stato** stanno sulla basetta del loro personaggio, sopra la targhetta, con i turni che restano («IND 2»); con le carte il nome intero quando è uno solo. La Fortificazione ha la sigla «FRT», perché «FOR» è la Forza delle carte.
- **L'azione intera in una riga,** nel riquadro sotto il campo e nel Registro (raggruppato per azione), con i nomi nel colore della squadra: «Kiln → Higgler · Serratura fusa: −100, Bruciatura 2 turni»; «Busker → tutti i nemici · La canzone giusta: Sordina −24; Kiln −35 critico, resiste a Indebolimento; Aion mancato»; una passiva e gli effetti del turno dopo (bruciatura, effetti che finiscono) in righe proprie.
- **Le mosse a parole:** sotto ogni pulsante chi raggiunge e cosa fa («1 nemico a distanza · danno normale»), anche la Suprema ancora da caricare; scelta una mossa, una frase con le regole delle linee («in seconda linea, finché la prima è in piedi, fa il 20% in meno»; «la seconda è protetta»). I moltiplicatori diventano parole: leggero (sotto ×0,6), normale (fino a ×1,05), forte (fino a ×1,5), molto forte.
- **Una freccia da chi agisce a ogni personaggio che raggiunge:** rossa per i danni, verde per le cure, azzurra per gli scudi, gialla per gli effetti, grigia e tratteggiata per i colpi mancati; chi agisce si sporge verso il bersaglio; un **fumetto** con il nome della mossa sopra di lui (arancione per la Suprema).
- **Prima di confermare,** su ogni bersaglio possibile il danno atteso senza critico e la probabilità di colpire («~66 / 87%», «coperto» in seconda linea), o la cura e lo scudo sui compagni; «protetto» sui nemici che una mossa corpo a corpo non raggiunge. Li calcolano le formule del motore; l'esito lo decide sempre il server.
- **La scheda di un personaggio:** tenendolo premuto (o toccandolo quando non è un bersaglio): Vita, scudo, Carica, linea, effetti con i turni che restano, le tre mosse a parole con quando sono pronte, la passiva.
- **Controlli:** `npm run test:layout -- scontro` passa in tutte le scene a misura di iPhone e di iPhone basso; nel 3D, sui telefoni bassi, gli effetti restano in sigla perché i nomi interi si coprivano tra vicini.

## I kit di tutti (tappa 5)

Gli altri 341 personaggi ricevono il loro kit a gruppi di 20-30, cominciando da quelli che i giocatori possiedono di più. L'elenco dei kit approvati, in italiano, è in [COMBAT-KITS.md](COMBAT-KITS.md).

- **Come nasce un gruppo:** i kit si scrivono dalla carta (abilità più alte, Potere, testo) in `src/lib/combat-kits-batch-N.ts`, con lo stesso costruttore dei piloti, e si aggiungono all'elenco dei gruppi in `src/lib/combat-kits.ts`. Ogni personaggio è provato con il suo kit in 1200 squadre a caso contro le stesse squadre con il kit generico, a lati scambiati (`node scripts/simulate-combat.mts <dump> --pairs 1200 --report kits --batch N`), e ritoccato finché vince fra il 46% e il 56%. Poi si controlla che le rarità restino alla pari con tutti i kit veri (`--report rarity,duration --pilots`). `node scripts/describe-combat-kits.mts N <uscita della simulazione>` scrive la scheda per COMBAT-KITS.md; l'utente approva il gruppo e una migrazione lo carica in `combat_kits` (senza toccare un kit che un admin abbia già salvato dall'EDITOR).
- **Regole dei gruppi:** da 20 a 30 personaggi, nessuno in due gruppi; ogni mossa ha l'id del suo personaggio; una passiva identica (innesco, numeri ed effetti) non si ripete nella stessa fazione, piloti compresi, come per i Poteri (`src/lib/combat-kits.test.ts`). Il test del database schiera P002, P004 e P006 come personaggi senza kit: toglie i loro kit dentro la sua transazione, così vale anche quando tutti ne avranno uno.
- **Gruppo 1** (24 novembre 2026, migrazione `20261124120000_scontro_kits_batch_one.sql`): i 25 Delta più posseduti. Alla prima simulazione molti erano sotto la fascia (Understudy, Ferryman e Lacuna intorno al 29%, Glip e Dogwatch al 33%: carte deboli anche con il kit generico, che il kit deve compensare) e Cullet sopra (64%); dopo due giri di ritocchi tutti fra il 46,0% e il 55,4%. Con i 35 kit veri al posto di quelli generici Gamma su Delta passa dal 51,6% al 50,1%, le altre rarità e la durata (circa 48 azioni) non cambiano.
- **Gruppo 2** (24 novembre 2026, migrazione `20261124130000_scontro_kits_batch_two.sql`): i 25 Delta più posseduti dopo il primo gruppo. Alla prima simulazione sei erano sopra la fascia (Foundling 64,5%, Wardmother, Longwave, Isonomy, Belladonna, Portineria) e cinque sotto (Publican e Suture intorno al 38%, Epigone, Azimuth, Latchkey intorno al 43%); dopo due giri tutti fra il 46,2% e il 55,8%. Con 60 kit veri Gamma su Delta scende al 46,7%: i Delta hanno già il loro kit, i Gamma ancora quello generico, e si riequilibra con i gruppi dei Gamma; Omega su Delta scende dal 59,5% al 55,9%, le altre rarità non cambiano, durata circa 50 azioni.
- **Gruppo 3** (24 novembre 2026, migrazione `20261124140000_scontro_kits_batch_three.sql`): gli ultimi 18 Delta e i primi 7 Gamma più posseduti. Alla prima simulazione guaritori e protettori erano sopra la fascia (Bascule 65,3%, Heading 64,1%, Abdicant 62,8%, poi Dosimeter, Febrifuge, Ropework e Cerbero) e tre sotto (Gridwitch 36,2%, Custos 45,5%, Cineris 45,7%); dopo due giri tutti fra il 46,9% e il 55,8%. Con 85 kit veri Gamma su Delta torna alla pari (50,8%); Beta su Gamma scende al 47,1%, perché qualche Gamma ha il suo kit e i Beta ancora quello generico, e si riequilibra con i gruppi dei Beta; Omega su Delta 55,5%, Alfa su Beta resta al 58,3%, durata circa 50 azioni.
- **Gruppo 4** (24 novembre 2026, migrazione `20261124150000_scontro_kits_batch_four.sql`): i 25 Gamma più posseduti dopo il gruppo 3. I Gamma hanno abilità più alte e già con il kit generico vincono di più: alla prima simulazione molti erano sotto la fascia (Nightward 34,0%, Lullaby 36,0%, Escrow 36,6%, poi Heirloom, Overdue, Interpres, Parallasse, Facsimile e Necropsy) e tre sopra (Wick 62,3%, Theriarch 57,9%, Cursor 57,5%). Per Wick contava la passiva che potenziava tutta la squadra a inizio scontro, cambiata in un piccolo scudo a tutti. Dopo tre giri tutti fra il 48,3% e il 55,5%. Con 110 kit veri Beta su Gamma risale al 49,3% e Gamma su Delta fa 49,3%; le altre rarità non cambiano, durata circa 50 azioni.
- **Gruppo 5** (25 novembre 2026, migrazione `20261125100000_scontro_kits_batch_five.sql`): altri 16 Gamma, i primi 5 Beta e i primi 4 Alfa più posseduti. Scritti partendo da valori più alti, alla prima simulazione 15 su 25 erano già nella fascia; sopra c'erano Katabatic (64,3%), Erasure (60,0%), Moth e Insula (58%), sotto Codicil (39,8%, debole anche con il kit generico: la sua Suprema ora colpisce e indebolisce tutti i nemici invece di proteggere la squadra), Milewright e Byline (44,0%). Dopo tre giri tutti fra il 48,2% e il 55,0%. Con 135 kit veri Beta su Gamma fa 50,0%, Gamma su Delta 49,3%, Alfa su Beta 57,5%; Omega su Alfa scende al 45,2% perché quattro Alfa hanno il loro kit e gli Omega ancora no, da ricontrollare con i gruppi degli Omega; durata circa 49 azioni.
- **Gruppo 6** (25 novembre 2026, migrazione `20261125110000_scontro_kits_batch_six.sql`): altri 13 Gamma, 11 Beta e 1 Alfa più posseduti. La prima passiva di Sanctuary ripeteva quella di Isonomy (fortificazione a tutti a inizio scontro) ed è diventata un indebolimento dei nemici. Alla prima simulazione sopra la fascia c'erano Larceny (66,8%), Contumax, Indemnity e Lure (circa 58%) e Plinth (56,3%), sotto Attainder (39,8%), Actuary (41,9%), Carillon (43,1%), Rubicon e Dredge (circa 45%); dopo tre giri tutti fra il 46,6% e il 55,3%. Con 160 kit veri Alfa su Beta migliora al 54,6%, Beta su Gamma sale al 52,4%, Gamma su Delta 51,9%, Omega su Alfa resta al 44,7%; durata circa 48,5 azioni.
- **Gruppo 7** (25 novembre 2026, migrazione `20261125120000_scontro_kits_batch_seven.sql`): gli ultimi 5 Gamma, 10 Beta e 10 Alfa più posseduti. Due passive ripetevano quelle di personaggi della stessa fazione (Gavel quella di Lagan, Contromano quella di Ephemeris) e sono state cambiate. Alla prima simulazione sopra la fascia c'erano Warren (63,5%: la sua Speciale colpiva tutti i nemici), Emendatio (59,0%), Antecessor, Keelstone, Hospes ed Effigy (fra il 56% e il 58%), sotto Gauger (38,1%); dopo tre giri tutti fra il 48,5% e il 55,8%. Con 185 kit veri Omega su Alfa risale al 48,8%, Alfa su Beta scende al 52,4%, Beta su Gamma sale al 53,6% (i Beta vincono in media un po' più dei Gamma: da ricontrollare dopo gli ultimi Beta), Gamma su Delta 51,6%; durata circa 48 azioni.
- **Gruppo 8** (25 novembre 2026, migrazione `20261125130000_scontro_kits_batch_eight.sql`): altri 15 Beta e 6 Alfa più posseduti (21, per dividere i 42 rimasti in due gruppi). Alla prima simulazione sopra la fascia c'erano Tribune (64,6%: la Speciale stordiva e colpiva anche i vicini) e Regina Ix (59,8%: partiva con 2 Cariche, ora 1), sotto Errata (35,6%) e Sibilla (42,4%), deboli anche con il kit generico, poi Vulnerary, Xenolith e Portitor; dopo tre giri tutti fra il 47,5% e il 55,1%. Con 206 kit veri Beta su Gamma scende al 51,8%, Alfa su Beta 50,9%, Omega su Alfa 47,6%, Gamma su Delta 51,6%; durata circa 47 azioni. Lo script della scheda non leggeva i nomi con uno spazio (Zeta Rax, Vera Kross, Regina Ix restavano senza percentuale): corretto.
- **Gruppo 9** (25 novembre 2026, migrazione `20261125140000_scontro_kits_batch_nine.sql`): gli ultimi 21 personaggi dei pacchetti, 16 Omega, 3 Alfa e 2 Beta. Due passive ripetevano quelle di altri Eroi (Recesso quella di Macadam, Mongibello quella di Impound) e sono state cambiate. Alla prima simulazione sopra la fascia c'erano Wirepuller (65,6%: potenziava i compagni, e ancora di più quando ne cadeva uno), Multitude (61,2%), Mischance (59,8%), Thicket e Matins (circa 57%), sotto Parabellum (42,1%), Mordacchia e Absentia; dopo tre giri tutti fra il 47,5% e il 55,4%. Con i 227 kit veri le rarità vicine sono alla pari (Gamma su Delta 51,6%, Beta su Gamma 51,4%, Alfa su Beta 48,5%, Omega su Alfa 50,7%), durata circa 47 azioni; ma Omega su Delta sale dal 55,5% al 63,4% (nella tappa 1 si puntava a circa il 57%). Con i kit generici agli Omega torna al 55,5% mentre Omega su Alfa non cambia, e togliendo un kit Omega alla volta resta fra il 61% e il 64%: nessun kit da solo. Non dipende dalla regola degli effetti: con 2,5, 2 o 1,5 punti di probabilità per punto di abilità invece di 3 (`effectChance.perPoint`) Omega su Delta resta fra il 62% e il 63%. Dipende dal divario di abilità fra le due rarità, che i kit veri, con più effetti, scudi e cure, probabilmente sfruttano più di quelli generici. Abbassare i kit Omega porterebbe Omega su Alfa sotto la parità; la leva è la riduzione delle carte rare (`rarityScalePercent`, ora 80): a 85 Omega su Delta 61,9%, a 90 59,9%, a 95 57,7%, con le rarità vicine fra il 47,9% e il 50,7%, la durata uguale e 215 kit su 217 ancora nella fascia (Sottovento 56,2% e Abdicant 56,5% appena sopra). Portata a 95 il 25 novembre 2026 (migrazione `20261125150000_scontro_rarity_scale_95.sql`), con Sottovento e Abdicant abbassati di poco (55,5% e 55,8%): Omega su Delta 57,7%, Gamma su Delta 50,8%, Beta su Gamma 49,8%, Alfa su Beta 47,9%, Omega su Alfa 48,7%, durata circa 47 azioni.
- **Gruppo 10** (25 novembre 2026, migrazione `20261125160000_scontro_kits_batch_ten.sql`): i primi 25 personaggi che non escono nei pacchetti, prima i tre che qualcuno possiede (Nadir, Nimbus, Tempestas), poi in ordine di codice: 12 Delta, 9 Gamma, 3 Beta e 1 Alfa, quasi tutti della serie dei mondi oltre lo strappo. Il primo gruppo provato con la riduzione delle rarità al 95%. Alla prima simulazione sopra la fascia c'erano Novissima (65,2%) e Tempestas (62,7%: accelera tutta la squadra), poi Virata, Folata e Taglia (circa 57%), sotto diversi Delta deboli anche con il kit generico (Nadir 35,7%, Gabella 39,1%, Nimbus 40,0%, Ferraglia, Ostinato, Sentinella); dopo tre giri tutti fra il 47,0% e il 55,5%. Con 252 kit veri Omega su Delta 57,5%, le rarità vicine fra il 48,6% e il 51,4%, durata circa 46 azioni.
- **Gruppo 11** (25 novembre 2026, migrazione `20261125170000_scontro_kits_batch_eleven.sql`): altri 25 fuori dai pacchetti, da Plancia (P253) a Mantice (P277): 10 Delta, 6 Gamma, 4 Beta, 3 Alfa e 2 Omega. Alla prima simulazione sopra la fascia c'erano Sferza (62,7%: la frusta stordiva anche i vicini), Cocca (59,5%), Sperone (58,0%), Macigno e Muschio (circa 57%), sotto Glossa (42,7%), Ortica (43,9%), Plancia, Franchigia, Interregno e Stoppia; dopo tre giri tutti fra il 48,2% e il 55,7%. Con 277 kit veri le rarità restano nei limiti della tappa 1 ma un po' meno alla pari (Gamma su Delta 47,7%, Beta su Gamma 53,3%, Alfa su Beta 46,9%, Omega su Alfa 49,3%, Omega su Delta 58,9%) e la durata scende a circa 45 azioni (era circa 50 con i primi gruppi): da ricontrollare tutto insieme quando tutti i 351 avranno il loro kit.
- **Gruppo 12** (25 novembre 2026, migrazione `20261125180000_scontro_kits_batch_twelve.sql`): altri 25 fuori dai pacchetti, da Pertugio (P278) a Pulce (P302): 11 Delta, 3 Gamma, 6 Beta, 3 Alfa e 2 Omega. Alla prima simulazione sopra la fascia c'erano Gerla (67,1%: la sua carta vince il 60% anche con il kit generico, per questo il suo kit è il più sobrio del gruppo), Fuliggine (59,0%), Pulce (58,6%), Volata (56,8%) e Nomina (56,4%), sotto Aliante (42,0%) e Bifora (44,7%); dopo sei giri tutti fra il 46,6% e il 55,8%. Tre passivi ripetevano quelli di altri personaggi della stessa fazione (Trasloco, Molla e Vernice) e sono stati cambiati. Con 302 kit veri le rarità vicine restano fra il 46,9% e il 53,5% (Gamma su Delta 48,8%, Beta su Gamma 53,5%, Alfa su Beta 46,9%, Omega su Alfa 51,6%), ma Omega su Delta sale al 60,8% (era 58,9% dopo il gruppo 11); la durata resta di circa 45 azioni. Da ricontrollare tutto insieme con tutti i 351 kit.
- **Gruppo 13** (26 novembre 2026, migrazione `20261126100000_scontro_kits_batch_thirteen.sql`): altri 25 fuori dai pacchetti, da Imbonitore (P303) a Esca (P327): 8 Delta e 17 Gamma. Alla prima simulazione sopra la fascia c'erano Fischio (66,5%: fermava i nemici sia con la speciale sia con la suprema; ora la speciale ferma tutti solo di rado e la suprema solo a volte), Dardo (60,3%), Briciola, Scavalco, Recapito, Guinzaglio e Calco (fra il 58% e il 59,4%) e di poco Imbonitore, Filigrana e Doppione, sotto Esca (45,8%); dopo quattro giri tutti fra il 47,0% e il 55,8%. Cinque passivi ripetevano quelli di altri personaggi della stessa fazione (Imbonitore, Filigrana, Paratia, Briciola e Recapito) e sono stati cambiati. Con 327 kit veri le rarità vicine restano fra il 46,9% e il 54,3% (Gamma su Delta 48,9%, Beta su Gamma 54,3%, Alfa su Beta 46,9%, Omega su Alfa 51,6%), ma Omega su Delta arriva al 61,8% (60,8% dopo il gruppo 12); la durata è di circa 44 azioni. Da ricontrollare tutto insieme con tutti i 351 kit, dopo l'ultimo gruppo (12 Beta, 8 Alfa e 4 Omega).
- **Gruppo 14** (26 novembre 2026, migrazione `20261126110000_scontro_kits_batch_fourteen.sql`): gli ultimi 24 fuori dai pacchetti, da Brusio (P328) a Controluce (P351): 12 Beta, 8 Alfa e 4 Omega. Con loro tutti i 351 personaggi hanno un kit. Alla prima simulazione sopra la fascia c'erano Batiscafo (61,2%: dava Carica ai compagni a ogni turno) e Caleido (60,0%: potenziava la squadra a ogni compagno caduto), Brusio (57,5%) e Lattice (57,1%), sotto Stoccata (43,5%); dopo cinque giri tutti fra il 48,0% e il 55,4%. Con tutti i 351 kit veri: Gamma su Delta 48,9%, Beta su Gamma 54,0%, Alfa su Beta 45,8%, Omega su Alfa 54,3% e Omega su Delta 64,0%, oltre la soglia del 62%; la durata è di 43,6 azioni. Con rarityScalePercent al 100 (il massimo che il motore accetta) Omega su Delta scende solo al 61,9%: la scala da sola non basta. La correzione si decide nel controllo generale.
- **Gruppo 15** (3 dicembre 2026, migrazione `20261203130000_scontro_kits_batch_fifteen.sql`): le prime 20 Nuove leve, create con il loro kit e fuori dai pacchetti, da Radice (P352) a Treccia (P371): 19 Delta e 1 Gamma. Alla prima simulazione sotto la fascia c'erano Sagoma (41,4%), Miasma (42,1%), Timbro (43,5%), Pinza (44,4%), Botto (45,2%) e Arnia (45,8%), nessuno sopra; dopo tre giri tutti fra il 47,3% e il 55,3%.
- **Gruppo 16** (3 dicembre 2026, migrazione `20261203140000_scontro_kits_batch_sixteen.sql`): altre 20 Nuove leve, da Corallo (P372) a Cordata (P391): 16 Gamma e 4 Beta. Alla prima simulazione sopra la fascia c'erano Strobo (74,4%: potenziava tutta la squadra all'inizio e stordiva tutti i nemici), Mimo (57,5%), Miccia (57,2%) e Faglia (56,5%), sotto Spiraglio (34,0%: la suprema era uno scudo di squadra, ora è un attacco), Balsamo (41,1%), Clausola (43,8%), Mastice e Mordente (44,0%), Specchio (45,0%) e Duna (45,5%); dopo quattro giri tutti fra il 47,0% e il 55,0%.
- **Gruppo 17** (3 dicembre 2026, migrazione `20261203150000_scontro_kits_batch_seventeen.sql`): le ultime 20 Nuove leve, da Protesi (P392) a Sonnambula (P411): 8 Beta, 8 Alfa e 4 Omega. Alla prima simulazione sopra la fascia c'erano Rischio (60,2%), Basalto (58,0%), Isobara (57,2%) e Pertica (56,2%), sotto Moviola (43,8%), Lavagna (45,4%) e Malocchio (45,5%); dopo quattro giri tutti fra il 47,1% e il 55,5%. Con loro tutti i 411 personaggi hanno un kit. Come nei gruppi precedenti, chi cura o protegge parte più debole di chi attacca: Balsamo, Spiraglio e Moviola hanno avuto bisogno dei ritocchi più grandi.
- **Controllo generale** (26 novembre 2026, nel simulatore, niente cambiato nel gioco): mescolate in squadre a caso le rarità sono alla pari (ogni rarità vince in media fra il 49,5% e il 50,7%); lo squilibrio si vede solo fra squadre tutte della stessa rarità, dove il piccolo vantaggio di ogni carta si somma sui cinque posti. Correzioni misurate (2000 coppie): un peso in combattimento per rarità con Beta al 99% e Omega al 98% (abilità ridotte di tanto, gli altri al 100%) porta Gamma su Delta 48,9%, Beta su Gamma 50,6%, Alfa su Beta 49,0%, Omega su Alfa 47,5% e Omega su Delta 57,6% (57,4% con un altro seme); ritoccare i numeri dei kit per rarità (Gamma +0,5%, Beta −1,3%, Alfa +0,6%, Omega −2,5%) dà quasi lo stesso (Omega su Delta 58,8%) ma riscrive circa 280 kit e si perde negli arrotondamenti. Omega su Delta resta intorno al 57-58% anche con le rarità vicine alla pari: per scendere ancora Omega perderebbe contro Alfa (con Omega al 97%: 55,5% su Delta, 44,8% su Alfa). Decisione dell'utente: per ora si lascia così (Omega su Delta 64,0% fra squadre tutte Omega e tutte Delta); il peso per rarità resta la correzione pronta se servirà.
