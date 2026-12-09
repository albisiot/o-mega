# Modalità a zone (tre quartieri) — progetto

*Nome provvisorio («Quartieri» nel menu). Fase 1 pronta sul branch (5 dicembre 2026): partite contro il bot decise dal server, ma la modalità parte **spenta** («Prossimamente») e la migrazione e la Edge Function vanno ancora applicate e pubblicate.*

## Da dove viene

Il 28 novembre 2026 l'utente ha chiesto una modalità «nello stile» dei giochi di carte a zone con energia che cresce, rivelazione simultanea ed effetti all'arrivo o continui, e ha portato un foglio Excel di riferimento (`Marvel_Snap_Carte_Effetti_Draft_2026-11-26 (1).xlsx`, nei Download: **non** va copiato né committato). Dal foglio si prendono solo il **genere** e le **categorie di meccaniche** (quando scatta un effetto, cosa fa); nomi, testi, carte e grafica sono tutti di O-MEGA.

## Decisioni dell'utente (28-30 novembre 2026)

| Decisione | Scelta |
|---|---|
| Rarità | **Più rara più forte**, come la partita classica (§4.3), non alla pari come lo Scontro |
| Costo e valore | **Scritti carta per carta, ritoccati dall'admin**, senza formula nel gioco. La prima proposta l'ha scritta Claude |
| Effetti | **Effetti nuovi, solo per questa modalità**, nello stile del foglio di riferimento; **non** i Poteri della partita classica. Uno per personaggio, come i kit dello Scontro |
| Nomi | **Presenza** (il valore della carta in un quartiere) e **Carica** (la risorsa di ogni turno), per non confonderli con le abilità Forza ed Energia |
| Regole base | Mazzo di **12** personaggi diversi, **6** turni, **4** posti per lato in ogni quartiere |
| Posta in gioco | **Nessuna** per ora: niente carte, Fama o monete in palio. Si può aggiungere dopo |

**Decisioni del 6 dicembre 2026:**
- **Anche le Delta hanno un effetto** (semplice), con 1 di Presenza in meno in cambio: scritti il 6 dicembre per tutte le 132 Delta (`zones-effects-delta-heroes.ts`, `-villains.ts`, `-neutrals.ts`); vedi Risultati.
- Confermati: nessun effetto identico due volte nella stessa fazione; ogni effetto richiama la storia o il Potere del personaggio.
- **Affinità confermata** così com'è (8 o più, +1 per abilità, al massimo +3).
- **Carte fuori misura** (P231, P288, Scavo e Pastore intorno al 60%, P118 al 38%): nessun ritocco ora, si corregge dall'EDITOR guardando le partite vere.

## Le regole

- **Quartieri:** tre quartieri di Nuova Megara, ognuno con una Minaccia pescata come nell'Allarme Triplo. La Minaccia del primo quartiere si scopre al turno 1, quella del secondo al turno 2, quella del terzo al turno 3.
- **Affinità:** in un quartiere con la Minaccia scoperta, una carta prende +1 Presenza per ogni abilità richiesta in cui ha 8 o più, al massimo +3. È l'identità di O-MEGA: il personaggio giusto nel posto giusto.
- **Mano e mazzo:** 12 personaggi diversi, mescolati dal server. Si parte con 3 carte in mano; all'inizio di ogni turno se ne pesca una (mano al massimo 7).
- **Turni e Carica:** 6 turni. Ogni turno dà tanta Carica quanto il suo numero (1, 2, … 6), più gli effetti; la Carica non spesa si perde.
- **Giocate:** in segreto e insieme, come nella partita classica. Ogni carta va in un quartiere dove il proprio lato ha un posto libero (4 per lato). Si scopre prima il lato che sta vincendo più quartieri (a parità, a caso); dentro un lato, le carte si scoprono nell'ordine in cui sono state giocate. Una carta che al momento di scoprirsi non trova più posto (o non può più entrare) torna in mano e la Carica è persa.
- **Effetti:** quattro momenti — **All'arrivo** (una volta, quando la carta si scopre), **Sempre** (finché la carta è in gioco), **Quando…** (reazione a un fatto), **A fine turno**.
- **Fine:** dopo il turno 6 vince chi ha più Presenza in **2 quartieri su 3**. Un quartiere pari non è di nessuno; se così nessuno arriva a 2, vince chi ha più Presenza in tutto; poi è pareggio.
- **Pedine:** Agenti, Schegge, Armature e simili sono creati dagli effetti ed esistono solo nella partita: non sono carte della collezione.

## Costo e Presenza

Fasce di Costo per rarità e Presenza di partenza, **dopo la correzione del 30 novembre 2026** approvata dall'utente (Beta, Alfa e Omega 1 di Costo in meno; Presenza +1 a Gamma e Beta, +2 ad Alfa e Omega: vedi Risultati). Nel gioco ogni carta ha i suoi due numeri scritti; la tabella è solo il punto di partenza:

| Rarità | Costo | Presenza per Costo |
|---|---|---|
| Delta (effetto semplice) | 1-3 | 1→2, 2→3, 3→5 (fino al 6 dicembre, senza effetto: 1→3, 2→4, 3→6) |
| Gamma | 1-4 | 1→3, 2→4, 3→6, 4→7 |
| Beta | 1-4 | 1→4, 2→6, 3→7, 4→9 |
| Alfa | 2-5 | 2→7, 3→9, 4→10, 5→12 |
| Omega | 3-5 | 3→9, 4→11, 5→13 |

Dentro la fascia costano di più i personaggi più fisici (somma di Forza, Velocità e Resistenza); un effetto da inizio partita toglie 1 al Costo, uno da fine partita lo aggiunge. Gli effetti forti tolgono da 1 a 3 punti di Presenza (Alfa e Omega), le Beta al massimo 2, le Gamma niente.

Costi nel catalogo (411 personaggi, con le Nuove leve): 102 carte da 1, 99 da 2, 111 da 3, 81 da 4, 18 da 5; nessuna da 6. Prima delle Nuove leve: 89, 83, 97, 66, 16 (la proposta prima della correzione: 70, 76, 89, 60, 40, 16).

**Nuove leve (P352-P411, 5 dicembre 2026):** stesse fasce; dentro la fascia il Costo segue il percentile di Corpo del personaggio fra le carte già esistenti della sua rarità. Le 19 Delta (P352-P370) hanno avuto l'effetto il 6 dicembre con le altre Delta. Provata e **non** applicata: le Delta da 1 di Costo a Presenza 4 (dentro le Delta da 43,8% a 48,4%, ma nei mazzi misti le Delta superavano le Gamma); l'utente ha deciso di lasciarle come sono.

## Effetti

411 effetti, uno per personaggio: 279 per Gamma, Beta, Alfa e Omega (238 + 41 delle Nuove leve, in `zones-effects-nuove-leve.ts`) e 132 semplici per le Delta (dal 6 dicembre, un file per fazione). Dati e testi: `packages/game-engine/src/zones-cards.ts` (Costo, Presenza, momento, tipo, testo); comportamento: `zones-effects-*.ts`, una funzione per carta, chiave = codice della carta. Nel gioco valgono i numeri della tabella `zone_cards` (vedi Fase 1); quelli del file sono la proposta di partenza e il simulatore.

| Tipo | Carte (di cui Delta) | Tipo | Carte (di cui Delta) |
|---|---|---|---|
| Rinforzo | 136 (45) | Regola di quartiere | 15 (3) |
| Indebolire | 63 (28) | Mano | 13 (5) |
| Mondo O-MEGA | 50 (27) | Energia/Carica | 11 (5) |
| Spostare | 39 (12) | Silenzio | 10 |
| Informazione | 24 (5) | Ritorno | 9 |
| Protezione | 18 (2) | Aiuti (pedine), Copia | 8 ciascuno |
| | | Eliminare | 7 |

Le Delta hanno effetti di una sola frase, con al più una condizione e un valore intorno a +1/+2 Presenza; mai eliminare, copiare, silenziare o creare pedine.

**Termini dei testi:**
- **Famiglia di una carta:** la famiglia (Corpo, Mente, Potere, Mestiere) con la somma più alta delle sue tre abilità; a parità, la prima in quest'ordine.
- **Eliminare:** la carta lascia il tabellone e va tra le eliminate del suo lato.
- **Spostare:** in un altro quartiere dove quel lato ha un posto libero; se non c'è, non succede niente.
- **Più forte / più debole:** con più / meno Presenza in quel momento; a parità, la prima giocata.
- **«Se stai vincendo»:** guardando la Presenza senza gli effetti «Sempre» (così due effetti «Sempre» non si inseguono).

**Scelte dentro gli effetti** («scegli una carta», «spostala dove vuoi»): per i bot e nel simulatore le fa il motore con una regola fissa (di solito la più utile a chi gioca); per la persona, dal 6 dicembre, le fa la persona (vedi Fase 1). Sono 64 effetti. Un effetto che non ha opzioni, o che ne ha una sola obbligata, non chiede niente.

**Bersaglio a caso** (decisione dell'utente, 6 dicembre): in 11 effetti la carta colpita non la sceglie nessuno, la estrae il motore a caso fra quelle possibili, per entrambi i lati; il testo lo dice («a caso»). P071, P142, P169, P215, P259, P288, P322, P340, P402, P405, P406. Il caso usa il generatore della partita (`atRandom`), quindi il server, rigiocando, estrae le stesse carte.

**Effetti d'informazione** (dal 6 dicembre, `zones-intel.ts`): non cambiano il tabellone, ma il motore tiene in `ZoneState.seen` ciò che ciascun lato ha visto, e la schermata lo mostra al giocatore. Tipi: carte della mano avversaria (a caso, una scelta da una regola, o tutta la mano), Costi della mano, prime carte di un mazzo, carte pescate dall'avversario (P328), Minaccia non ancora scoperta (il quartiere la mostra con «solo tu»). I bot usano ciò che vedono (vedi sotto).

**Come legge il tabellone il bot** (`zones-ai.ts`, dal 6 dicembre): vede solo ciò che vedrebbe una persona al suo posto. Una carta avversaria coperta vale per lui 4 di Presenza (una carta media), non quella vera; una Minaccia sbirciata da un suo effetto conta come scoperta (sa cosa chiede); le carte della mano avversaria che ha visto (mano, carte pescate, cima del mazzo) sono le giocate che si aspetta dall'avversario in quel turno, e sceglie le sue tenendone conto. Non usa i soli Costi della mano (P246). Piccola approssimazione: dimentica una carta vista appena lascia la mano avversaria, anche se è stata giocata coperta.

**Simulazione dopo questi due cambi** (6 dicembre, 3000 partite miste, seme 1): Delta 47,5% · Gamma 48,3% · Beta 51,7% · Alfa 54,6% · Omega 56,1%, quasi uguale a prima. Gli 11 effetti a caso, dentro la loro rarità (1000 partite): P288 59,7%, P322 54,5%, P169 53,7%, P406 53,2%, P402 50,1%, P259 49,9%, P142 47,7%, P215 46,7%, P340 45,7%, P405 45,6%, P071 45,2%: nessuno fuori dalla fascia 40-60%.

**Carte coperte** (P260 Caligine, P311 Filigrana, hook `hides`): per l'avversario la carta resta a faccia in giù: niente nome, Presenza e Costo; i totali del quartiere la lasciano fuori («10+?») e chi conduce resta sconosciuto. Le righe del registro che la nominano dicono «carta coperta». A fine partita si scopre tutto.

**Meccaniche pronte per carte future** (6 dicembre, richiesta dell'utente dopo il confronto con il file di effetti di riferimento): il motore sa fare anche ciò che nessuna carta usa ancora. Le userà chi scrive i poteri dei nuovi personaggi (mai cambiati su carte esistenti); test in `zones-mechanics.test.ts`, con effetti di prova.
- **Scarto:** ogni lato ha una pila degli scarti (`discarded`). `discardFromHand`, `discardFromDeck` (dalla cima), `takeFromDiscard` per riprenderne una. Hook della carta stessa `discarded` («Allo scarto»); evento `discarded` per le carte in gioco.
- **Esilio:** `exile` toglie una carta dal tabellone per sempre: non va tra le eliminate, niente evento «eliminata», niente ritorno; `exileCard` per una carta di mano, mazzo o scarti. Le protezioni dall'eliminazione proteggono anche dall'esilio.
- **Cambio di lato:** `changeSide` porta una carta dall'altra parte nello stesso quartiere, se lì c'è posto; protezione apposta (`guard` con azione `control`). Le protezioni che non guardano l'azione la fermano già.
- **Trasformazione:** `transform` fa diventare una carta un'altra (abilità, Costo, Presenza scritta, effetto), di solito tenendo i bonus; niente effetto «All'arrivo».
- **Fusione:** `takeCards` prende da mani e mazzi (di uno o entrambi i lati) le carte che vuole, `absorb` ne somma la Presenza scritta.
- **Inizio partita:** hook `gameStart`, per ogni carta dei mazzi prima della prima mano (può per esempio mettersi in cima per partire in mano).
- **Alla pesca, Fine partita, limiti di giocata:** hook della carta stessa `drawn` (in `drawCard`, dopo l'evento `drawn`, che ora dice `start` per la pescata di inizio turno; la carta in mano ricorda `drawnTurn`, che passa in `memo.drawnTurn` quando si gioca), `gameEnd` (una volta, alla fine dell'ultimo turno, dopo gli obiettivi, per le carte in gioco) e `playSelf` (in `zonePlayCost`: i quartieri dove la carta non può andare ora; vale quando si sceglie la giocata, non allo svelamento). Evento `gained` per i guadagni permanenti di Presenza (`changePresence`), accanto a `lost`. `ZoneSideState.once` tiene gli effetti una volta per partita delle carte fuori dal gioco. L'evento `returned` dice la carta tornata in mano (`hid`) e lo sente anche la carta stessa, come `eliminated`. Segno `next_card` per la prossima carta (o le carte di un turno) di un lato, qui o ovunque: Presenza scritta 0 o +N prima dell'arrivo, eliminata o rimandata in mano con una pedina «Esca» da 0 dopo l'arrivo; non tocca mai la carta che l'ha lasciato.
- **Inizio turno:** hook `startTurn`, per le carte in gioco dal turno dopo il loro arrivo, quando le carte sono pescate e la Carica è fissata.
- **All'attivazione:** hook `activate` (e `canActivate` per una condizione). Il giocatore la usa una volta per partita, dal turno dopo l'arrivo, senza Carica: tocca la carta, poi «Attiva» (la carta mostra «A» quando si può, «ON» quando è prenotata). Si risolve quando il suo lato si svela, prima delle sue giocate. Il server la riceve con il turno (`activations`), la controlla e la salva; il bot attiva quando gli conviene subito.
- **Obiettivo:** hook `objective` (`done`, `reward`): controllato a fine turno per le carte in mano e in gioco; la prima volta che è compiuto dà la ricompensa, una volta sola per partita.
- **Carica:** `addCharge` (solo questo turno), `addLastingCharge` (ogni turno da qui in poi, «Carica massima»), `unspentCharge` (la Carica non spesa nel turno, per farla restare con un segno `charge` sul turno dopo).
- **Mazzo:** `addToDeck` in cima, in fondo o in un punto a caso, anche nel mazzo avversario.
- **Carte create:** a inizio partita il server estrae `zones.pool_size` (24) personaggi fuori dai mazzi (`setup.pool`); `randomPoolCard` ne dà una copia a caso, con un filtro (per Costo, fazione…). Le partite cominciate prima non hanno la riserva: l'effetto non crea niente.
- **Durata e ordine:** `extendZoneMatch` allunga (o accorcia, mai sotto il turno in corso) la partita fino a `zones.max_turns` (9); il segno `reveal_first` decide chi si svela per primo.
- **Eventi nuovi** per le reazioni: `discarded`, `exiled`, `side_changed`, `transformed`, `activated`, `drawn`.

Le scelte dentro gli effetti di inizio partita e di inizio turno le fa sempre il motore: in quei momenti il server non aspetta risposte. Restano fuori, perché non sono effetti di carta: le regole proprie delle Minacce (decisione a parte), i Potenziamenti e le altre regole della modalità Draft.

### Effetti cambiati dall'EDITOR

Da **EDITOR → Quartieri** (`/gestione-zone`) si tocca una carta e si apre la sua scheda: Costo, Presenza e l'effetto. L'effetto è «Originale» (quello scritto nel motore, `zones-effects-*.ts`) o «Personalizzato»: si sceglie quando agisce (all'arrivo, sempre, a fine o inizio turno, reazione, attivazione, inizio partita, allo scarto, obiettivo, nessun effetto), che cosa fa e i suoi valori (quanto, su chi, a quale condizione), e la scheda mostra il testo che leggeranno i giocatori.

**Più effetti su una carta:** in «Personalizzato» si possono mettere fino a 3 effetti (`ZONE_MAX_CARD_EFFECTS`) con «+ Aggiungi un effetto» e toglierli con «Togli». Agiscono nell'ordine della lista. Fra i momenti c'è «Effetto originale della carta»: tiene quello del motore e gli aggiunge gli altri. Al massimo uno «Attiva» e un «Obiettivo» per carta, l'effetto originale una volta sola, «Nessun effetto» solo da solo. Il motore li unisce (`mergeZoneEffects`): ogni momento esegue tutte le parti; le protezioni valgono se ne vale una; le perdite passano per tutte le protezioni; le regole di giocata sommano gli sconti; la carta conta come «Sempre» se ha una parte «Sempre». Sulla carta ogni effetto ha la sua etichetta, e la barretta è divisa in un pezzo per effetto.

- **Modelli:** `packages/game-engine/src/zones-templates.ts`, 102 modelli costruiti sulle meccaniche del motore. Ciascuno ha i suoi valori con limiti (numeri con minimo e massimo, oppure scelte fra opzioni fisse), un testo generato dai valori e la funzione che diventa l'effetto. Un nuovo modello si aggiunge solo nel codice.
- **Modelli presi dagli effetti custom** (foglio «Effetti custom» dei file Marvel Snap, i cinque gruppi più numerosi fra quelli quasi pronti): scarto mirato dalla mano (`arrive_discard_pick`: la carta con più Presenza, quella di Costo più basso o più alto, con un tetto di Costo e una condizione); eliminazione di un gruppo con Presenza in più per ognuna (`arrive_eliminate_group`) e a fine turno (`end_eliminate`); protezione di tutte le tue carte, di tutte le carte qui o da qualsiasi effetto (valori nuovi di `ongoing_protect`); carte nel mazzo, proprio o avversario, all'arrivo o a inizio partita (`arrive_to_deck`, `game_start_to_deck`: un personaggio a caso, uno con 0 Presenza che ingombra e basta, o copie della carta), la cima del proprio mazzo scartata o esiliata con Presenza pari al Costo (`arrive_deck_burn`), scarti ed eliminate rimessi nel mazzo (`arrive_recycle`), ritorno nel mazzo allo scarto (`discard_back_to_deck`); reazione alle giocate che agisce sulla carta giocata (`react_played`: +/− Presenza, pesca, scarto, Carica, spostamento, carte nel mazzo; filtro sul Costo rispetto al turno; ogni volta, una volta per turno o per partita); reazione agli spostamenti da qui, verso qui o di questa carta (`react_zone_move`; «si sposta ancora» al massimo una volta per turno per ogni carta, così due carte non si rimbalzano all'infinito); copie in mano (`arrive_copy_to_hand`: di sé, dell'ultima giocata, dell'ultima scartata, della più cara nella mano avversaria, di una carta avversaria qui), ritorno in mano più economico (`arrive_return_ally`) e mano rimescolata nel mazzo (`arrive_hand_cycle`). Condizioni nuove per tutti i modelli: l'avversario ha una sola carta qui, ha i posti pieni, ha giocato qui in questo turno o no. Non servono migrazioni: il database controlla solo la forma.
- **Secondo giro dagli effetti custom:** «Presenza per ogni…» conta anche quartieri pieni, pedine, carte a 0 Presenza, carte in mano (anche in negativo), i Costi delle altre tue carte qui, la Presenza degli scarti, le tue carte «All'arrivo» o «Sempre» giocate, le carte con Costo unico, le carte avversarie nei quartieri vicini, le carte pescate e quelle spostate da quando è in gioco. Il totale di un quartiere (vicini, a sinistra, a destra, questo, gli altri) per te o per l'avversario cambia senza toccare le carte (`ongoing_zone_total`, nuovo gancio del motore `zoneBonus` in `computeBoard`; il totale non scende sotto 0). Presenza doppia o dimezzata, sempre (`ongoing_double`) o all'arrivo (`arrive_double`), e «Quando scarti» che raddoppia o pesca, anche una volta per turno. Attivazione a pagamento (`activate_paid`, ganci `activateCost` e `activateEachTurn`): costa Carica come una carta giocata (il server rifiuta giocate più attivazioni oltre la Carica, il bot tiene la Carica delle sue giocate, lo schermo mostra «Attiva (N)» e la toglie dalla Carica rimasta) e può valere una volta per turno. Nuovo momento «In mano» (`hand_cost`, gancio `handCost` in `zonePlayCost`): la carta costa meno o più per ogni carta scartata, turno passato, carta in gioco, carta indebolita, carta eliminata o altra carta in mano; il Costo cambia anche all'arrivo per le carte di una mano (`arrive_hand_cost`) e lo sconto «Sempre» vale anche in tutti i quartieri, per tutti, solo dalle carte di un certo Costo in su o come rincaro all'avversario (`ongoing_discount`).
- **Terzo giro dagli effetti custom:** la carta si sposta da sola a fine o inizio turno (`end_move_self`, `start_move_self`: in un quartiere a caso, dove hai meno Presenza o dove stai perdendo) e all'arrivo sposta a caso tutte le altre carte qui, solo le avversarie o solo le tue (`arrive_scatter`); nuova condizione «se è nel quartiere centrale». Carte della mano scelte per posizione (`arrive_hand_position`: la più a sinistra, la più a destra, entrambe, oppure a sinistra, al centro o a destra come il quartiere della carta), nella tua mano, in quella avversaria o in entrambe: scartate, messe in cima al mazzo, a Costo 0 o scambiate con la prima carta del mazzo, poi una pesca facoltativa. Trasformazioni (`arrive_transform`, con `transform` del motore senza bonus): le tue carte di Costo N, le carte avversarie giocate qui nel turno, le carte più forti di questa o una carta avversaria qui diventano un personaggio a caso con 0 Presenza, dello stesso Costo, di Costo N o una copia di questa carta; «Quando qualcuno gioca» può trasformare la carta giocata in un personaggio con 0 Presenza. Carte messe in gioco da mano, mazzo o eliminate (`arrive_summon`: la carta più economica della mano avversaria, la prima del mazzo avversario o del tuo, l'ultima scartata o eliminata dall'avversario), dalla tua parte o da quella avversaria, qui o in un quartiere a caso, senza il loro «All'arrivo»; la carta resta dov'era se non c'è posto. «Quando viene eliminata» pesca, dà Carica il turno dopo, indebolisce tutte le altre carte o elimina un'avversaria a caso; «Quando un'altra tua carta viene eliminata» può anche pescare, eliminare un'avversaria in quel quartiere o mettere in gioco una copia, e valere solo per le eliminazioni dell'avversario.
- **Quarto giro dagli effetti custom:** Carica avanzata a fine turno (`end_unspent`: la tua o quella dell'avversario; +N Presenza o −N a una carta avversaria qui per ogni Carica avanzata, la Carica che passa al turno dopo, il raddoppio, o la carta che diventa un personaggio di Costo pari alla Carica avanzata) e condizioni «se ti è avanzata Carica», «se all'avversario è avanzata Carica». Reazioni ai guadagni permanenti di Presenza (`react_gained`: di questa carta, di un'altra tua, di un'altra tua qui o di un'avversaria; +N, altrettanta o +N a un'altra tua carta; i guadagni causati da una di queste reazioni non ne avviano altre, così due carte non si alimentano all'infinito) e il rinforzo all'arrivo delle carte che hanno già guadagnato o perso Presenza (`arrive_boost_changed`). Nuovo momento «Fine partita» (`game_end_effect`: +N, raddoppio, una pedina con la sua Presenza, il passaggio all'avversario, una possibilità su due di sparire). Limiti di giocata scritti sulla carta, nel momento «In mano» (`hand_play_limit`: solo a sinistra, al centro o a destra, al più tardi o non prima del turno N, solo dove c'è parità, dove perdi o dove vinci). Nuovo momento «Alla pesca» (`drawn_effect`: +N Presenza, Costo più basso, altre pescate, scarti avversari, la carta che si scarta con un'altra della mano, o che la prima volta torna nel mazzo e fa pescare), la reazione alle pescate, anche solo a quelle fuori dalla pescata di inizio turno (`react_drawn`), e la condizione «se l'hai pescata in questo turno»; «Dà Presenza» all'arrivo ha ora anche una condizione (predefinita: sempre).
- **Quinto giro dagli effetti custom:** regole di giocata «Sempre» (`ongoing_play_rule`: chi ha già N carte in questo quartiere non ne gioca altre qui; nessuno gioca qui carte con il Costo cambiato; giochi solo carte con Costo pari al turno; l'avversario gioca qui solo carte con Costo pari al turno; come le altre regole di giocata valgono anche allo svelamento, quindi una carta che non può più entrare resta in mano). La prossima carta o le carte del prossimo turno, tue o avversarie, qui o ovunque (`arrive_next_card`: +N o −N, Presenza scritta 0, eliminata o rimandata in mano dopo l'arrivo con una pedina al suo posto). Cambi di lato (`arrive_side_change`: le tue carte di Costo N all'avversario; la carta passa all'avversario ed elimina qui le carte più deboli di lei; l'ultima carta giocata dall'avversario perde N e, se arriva a 0, passa a te). La Presenza della carta come numero (`arrive_by_presence`: una carta avversaria perde tanta Presenza quanta ne ha questa; le altre tue carte qui o della sua famiglia salgono alla sua Presenza) e i turni in gioco come numero di un'attivazione (`activate_by_turns`: N carte avversarie perdono N, +N, o N pescate). Reazioni al ritorno in mano (`react_returned`: di questa carta o di una tua; pesca, la carta tornata più forte o più economica, −N a una carta avversaria qui).
- **Sesto giro dagli effetti custom:** pedine (`ongoing_tokens`: +N alle tue pedine, tutte o di questo quartiere; `arrive_tokens_per`: per ogni pedina in gioco, tua o di chiunque, una pedina in ogni quartiere o qui). Presenza negativa alle tue carte: «Rinforza le tue carte» (`ongoing_allies`) e «Cresce» a fine turno (`end_grow`) accettano anche valori negativi, con la condizione nuova «se qui hai una carta di un'altra famiglia». Carte coperte per l'avversario (`ongoing_hide`, gancio `hides`: le altre tue carte qui o anche questa, finché è in gioco o fino alla fine del turno dopo il suo arrivo). Silenzio per momento (`arrive_silence_moment`: le altre carte qui, le avversarie qui o tutte le avversarie, con un effetto che non sia «All'arrivo», «Sempre» o «Attiva», oppure solo «Sempre», «Quando…», i due momenti di turno o «Attiva»). Costo a caso da 1 a 6 alle carte di una mano (`arrive_hand_cost`, modo nuovo) e l'obiettivo «avere meno Carica dell'avversario». Restano fuori le pedine in mano (servirebbero carte senza catalogo) e le carte avversarie coperte (Haechi: una carta coperta è nascosta solo all'avversario di chi la gioca, quindi coprire le carte avversarie le nasconderebbe a te, senza vantaggio).
- **Settimo giro, ultimo del gruppo B:** «Quando viene eliminata» ha tre modi nuovi (torna in gioco in un quartiere a caso più forte, o con metà della sua Presenza scritta; torna in mano con Costo −1 e Presenza −1); «Si elimina da sola» a inizio turno (`start_eliminate_self`); «Entra in gioco quando viene scartata» può poi togliere Presenza a una carta avversaria lì e far pescare. «Le carte qui valgono 0» (`ongoing_nullify`, campo `nullifies`: tutte le carte del quartiere o solo le avversarie). «Quando una carta perde l'effetto» (`react_silenced`: ne prende l'effetto, o +N Presenza) e «Quando una carta entra in una mano non dal mazzo» (`react_hand_added`). «Quando guadagna Presenza» ha il modo «lo passa invece alle altre carte del suo lato». «Cresce (o cala)» può far perdere l'effetto quando la condizione non vale. «La tua prossima carta» ha il caso «si può giocare ignorando i limiti di giocata». Resta fuori la condizione sui mazzi iniziali senza carte in comune (First Firmament) e «solo la prima carta avversaria altrove».
- **Ottavo giro (regole nuove, gruppi 1–5):** Costo in mano: «Costa meno (o più) per ogni…» conta anche le carte pescate dopo la mano iniziale, le carte tornate in mano dal gioco, le tue carte in gioco di un certo Costo e le carte ancora coperte, con un Costo minimo; «Costa N a una condizione» (`hand_cost_if`: dopo una tua carta eliminata dall'avversario, se l'avversario conduce più quartieri, se ha più carte in gioco); «Cambia mentre resta in mano» (`hand_end_turn`: Costo e Presenza a ogni fine turno). Quartieri: totale raddoppiato o dimezzato (`ongoing_zone_scale`), «Nessuno può vincere questo quartiere» (`ongoing_forfeit`: se il lato escluso sarebbe in vantaggio, il quartiere non è di nessuno), il primo e l'ultimo quartiere vicini (`ongoing_wrap`; vale per i modelli dell'EDITOR, non per gli effetti scritti a mano). «Torna in mano facendo girare i suoi numeri» (`discard_rotate`: Costo, Presenza e due numeri girano di un posto a ogni scarto). «Fa scattare gli effetti Attiva delle tue carte» (`arrive_trigger_activations`), e «Attiva pagando Carica» può essere gratis, far scattare due volte la prossima attivazione o mescolare il tuo mazzo. «Quando un mazzo viene mescolato» (`react_shuffled`). Sin e il +10 ai vicini di The Maker erano già coperti.
- **Motore, ottavo giro:** `ZoneEffect.zoneScale` (moltiplica il totale di un quartiere dopo `zoneBonus`), `forfeit` (con `ZoneBoard.barred` calcolato in `computeBoard`), `wrapsDistricts` con `adjacentDistricts`, `handEndTurn` (chiamato a fine turno per ogni carta in mano); contatori `ZoneSideState.counts` («drawn», «returned»); `memo.lostTurn` sulle carte eliminate dall'avversario; `shuffleZoneDeck` ed evento `shuffled` (emesso anche quando i modelli rimescolano carte nel mazzo); `triggerActivation` e il segno `double_activation`.
- **Motore, settimo giro:** eventi `silenced` (emesso da `silence` solo quando la carta aveva ancora l'effetto, con chi l'ha tolto) e `hand_added` (emesso da `addToHand` per ogni carta che entra in mano senza essere pescata dal mazzo); segno `next_card` con `what: "free"`, che fa saltare le regole di giocata (quartieri chiusi e limiti della carta stessa) alla prossima carta.
- **Database:** colonna `zone_cards.effect` (`{template, params}`, oppure una lista da 1 a 3 di questi, `{"template": "own"}` per l'effetto originale; `null` = effetto del motore), scritta solo da `admin_save_zone_effect` (admin; controlla la forma con `zone_effect_ok`, migrazione `20261209100000_zones_card_effect_lists.sql`; il motore controlla il resto). Un effetto solo si salva ancora come oggetto singolo.
- **Server:** la funzione `match` legge gli effetti salvati, li controlla con `checkZoneCardEffect` (un modello sconosciuto o valori fuori limite: la carta tiene il suo effetto e il server lo scrive nel log) e li copia nella preparazione della partita (`setup.effects`). Così una partita già cominciata, rigiocata a ogni turno, tiene gli effetti con cui è nata; le modifiche valgono dalle partite dopo. Il testo sulla carta però arriva dal catalogo attuale, quindi in una partita già cominciata può non corrispondere fino alla fine.
- **Su chi:** «a tua scelta» chiede al giocatore (come Postilla), «a caso» o «la più forte/debole» decide il motore. Un effetto «Sempre» fatto dall'EDITOR conta come «Sempre» per le carte che li zittiscono.
- **Regola delle carte nuove:** i poteri nuovi vanno su personaggi nuovi; cambiare l'effetto di una carta esistente è una scelta dell'admin dall'EDITOR.

## Simulatore

```
npx supabase db query --linked -f scripts/emergency-catalog.sql > emergency-raw.json
node scripts/simulate-zones.mts emergency-raw.json [--matches 400] [--seed 1] [--report rarity,cards,mixed,repeat]
  [--bonus gamma=1,beta=2] [--cost beta=-1]
```

- **rarity:** mazzi di 12 carte della stessa rarità contro mazzi della rarità sotto (atteso: vince la più rara, come nella partita classica).
- **cards:** mazzi a caso della stessa rarità; per ogni carta le vittorie quando è nel mazzo, contro la media della sua rarità. Segnala le carte troppo forti o troppo deboli.
- **mixed:** mazzi a caso dal catalogo intero; per ogni rarità quanto vincono le sue carte (la prova realistica di «più rara più forte»).
- **repeat:** la stessa partita due volte con lo stesso seme dà lo stesso risultato.

I bot giocano in modo goloso: provano ogni carta in ogni quartiere, tengono la mossa che migliora di più il tabellone, e ripetono finché c'è Carica.

## Risultati

Prime simulazioni, 30 novembre 2026, con i numeri prima della correzione (seme 1, bot golosi, regole delle Minacce spente; `--matches 400`, i mazzi misti 1000):

| Prova | Gamma/Delta | Beta/Gamma | Alfa/Beta | Omega/Alfa | Mazzi misti: vittorie delle carte Delta → Omega |
|---|---|---|---|---|---|
| Proposta approvata | 40,8% | 24,5% | 42,0% | 53,3% | 52,5 · 50,1 · 47,7 · 47,1 · 49,5 |
| Presenza +1/+2/+3/+4 | 82,5% | 35,5% | 54,3% | 58,8% | 50,0 · 50,4 · 48,6 · 50,3 · 52,0 |
| Presenza +2/+4/+6/+8 | 95,0% | 48,0% | 62,8% | 60,5% | 47,5 · 50,4 · 51,9 · 49,8 · 54,8 |
| Costo −1 a Beta, Alfa, Omega | 40,8% | 88,3% | 31,5% | 52,0% | 49,4 · 47,0 · 51,4 · 54,9 · 53,3 |
| Costo −1 a Beta, Alfa, Omega e Presenza +1/+1/+2/+2 | 82,5% | 85,8% | 42,3% | 46,8% | 47,7 · 48,4 · 51,2 · 54,8 · 55,8 |

(Le colonne «X/Y»: quanto vince un mazzo tutto di X contro uno tutto di Y. Le Presenze in più sono per Gamma/Beta/Alfa/Omega.)

**Cosa dicono:**
- **Con la proposta approvata le carte rare non sono più forti.** Il motivo è il Costo: le fasce salgono con la rarità (Omega 4-6), quindi un mazzo raro gioca poco nei primi turni e la Presenza per punto di Carica scende (Delta 2 per punto, Omega 1,8).
- **Gli scontri «tutto di una rarità» dipendono soprattutto dalla curva dei Costi**: cambiano da 25% a 88% spostando un solo punto di Costo. La misura più vicina al gioco vero sono i **mazzi misti**.
- **La prova migliore finora** è l'ultima: Beta, Alfa e Omega costano 1 in meno e prendono un po' di Presenza. Nei mazzi misti le carte vincono in ordine di rarità (47,7% → 55,8%). È da confermare con più partite e da far decidere all'utente, perché cambia lo schema approvato.
- **Effetti fuori misura** dentro la propria rarità (vincono più del 60% o meno del 40%): Gamma P169, P165, P206, P198 in alto, P273, P246, P037 in basso; Beta P090 in alto, P177, P226 in basso. Gli effetti di sola informazione risultano deboli perché i bot non li usano.
- **Carte che i bot giocano poco** (meno di una partita su tre in cui sono nel mazzo): soprattutto quelle da 5-6 di Costo e quelle che reagiscono a fatti rari. Da guardare insieme alla curva.

**Conferma della correzione, 30 novembre 2026** (Costo −1 a Beta, Alfa, Omega e Presenza +1/+1/+2/+2 a Gamma/Beta/Alfa/Omega; mazzi misti da 3.000 partite, due semi):

| Prova | Delta | Gamma | Beta | Alfa | Omega |
|---|---|---|---|---|---|
| Proposta approvata (seme 2) | 51,8% | 50,1% | 48,6% | 47,6% | 49,0% |
| Correzione, seme 1 | 47,9% | 48,2% | 51,7% | 53,9% | 56,2% |
| Correzione, seme 2 | 47,9% | 48,3% | 51,3% | 53,9% | 56,7% |

- **Nei mazzi misti la correzione funziona** e regge su due semi: le carte vincono in ordine di rarità, da 48% a 56-57%.
- **Gli scontri «tutto di una rarità» restano storti** (800 partite): Gamma/Delta 80,5%, Beta/Gamma 84,5%, Alfa/Beta 45,4%, Omega/Alfa 47,4%. Un mazzo di sole Beta batte uno di sole Alfa: dipende dalla curva dei Costi (le Alfa costano ancora 2-5). Da tenere d'occhio se i giocatori costruiscono mazzi di una sola rarità.
- **Dentro la propria rarità** (800 partite) le carte stanno quasi tutte fra il 40% e il 62%. Fuori: le Delta da 1 di Costo (33-40%) contro quelle da 3 (60-67%), cioè le Delta da 1 hanno poca Presenza; Gamma P118 (38%); Omega P231 (60%) e Alfa P288 (61%) un po' forti.

**Effetti delle Delta (6 dicembre 2026, 3000 partite per seme, semi 1 e 2):**
- **Nei mazzi misti l'ordine regge:** Delta 47,5% / 47,0%, Gamma 48,1% / 48,6%, Beta 51,7% / 51,5%, Alfa 54,9% / 54,8%, Omega 56,2% / 57,1% (prima, Delta senza effetto: 47,3, 48,8, 50,9, 55,1, 56,3 sul seme 1).
- **Mazzi di sole Gamma contro sole Delta:** vince la Gamma 86,0% (prima 81,5%). Le altre coppie non cambiano.
- **Dentro le Delta** (800 partite) lo squilibrio di Costo resta e cresce: le Delta da 1 (Presenza 2) vincono 31-41%, quelle da 3 (Presenza 5) 58-66%. Le più forti: P270 Ruba 1 Presenza (66%), P265, P294, P305, P358, P354 (60-65%). Le più deboli: P068 (31%), P061 (34%), P011, P361, P364, P003, P362 (37-39%).
- **Provata e non applicata:** Delta da 1 a Presenza 3 e da 3 a Presenza 4 (`--bonus delta1=1,delta3=-1`): l'ordine fra rarità resta (Delta 47,2 / 47,6 contro Gamma 48,3 / 48,0), ma dentro le Delta cambia poco (38-67%). L'utente ha deciso (6 dicembre) di lasciare le Delta così per ora.

**Limiti:** i bot sono golosi (non prevedono l'avversario), nel simulatore le scelte dentro gli effetti sono automatiche, e le regole delle Minacce (modificatori) non agiscono ancora; 400 partite danno circa ±2-3 punti di errore.

## Fasi

0. **Decisioni e simulatore** (questo file).
1. **MVP contro il bot** (fatto sul branch, vedi sotto).
2. Bot a quattro livelli, tavole a fumetto e mappa, amichevole online.
3. Classificata, obiettivi, eventi; eventuale posta.

## Fase 1: com'è fatta

- **Valori nel database:** tabella `zone_cards` (una riga per personaggio: `cost` 0-9, `presence` 0-30), non colonne di `card_definitions`, così la modalità non tocca il catalogo. Leggibile da tutti; la cambia solo `admin_save_zone_card` (admin, controlla gli intervalli) da **EDITOR → Quartieri** (`/gestione-zone`). Un personaggio senza riga non entra nel mazzo. Le regole (`zones.*`) sono in `game_config`, uguali a `balance.ts`.
- **Server autoritativo:** Edge Function `match`, azioni `zones_start`, `zones_play`, `zones_state`. Come nello Scontro, la tabella `zone_matches` tiene la preparazione (Minacce, mazzi), un seme nascosto e le giocate del giocatore turno per turno; a ogni chiamata il server rigioca la partita col motore e manda solo ciò che il giocatore può vedere (mano propria, Minacce scoperte, carte giocate). Le giocate del bot nascono dal seme. Le scritture passano da funzioni `security definer` solo per il servizio (`zone_create`, `zone_record`); il client può solo `zone_active` e `zone_abandon`. Un turno già giocato o fuori ordine è rifiutato (`zone_stale`). Ogni turno è salvato come `{plays, answers}` (`zone_record` accetta solo quella forma). I client non leggono `threat_definitions` (le Minacce restano nascoste finché non si scoprono): ogni risposta del server porta i nomi delle sole Minacce che la vista o la scelta mostrano (`threats`).
- **Scelte della persona:** il motore chiede a un «decisore» (`ZoneGame.decide`) quando un effetto del giocatore ha più opzioni. Sul server il decisore usa le risposte arrivate col turno (`answers`, indici delle opzioni, `-1` per «non usare l'effetto» quando è facoltativo); se ne serve una in più, il server risponde con la `choice` (le opzioni, ciascuna descritta da cosa cambia sul tabellone) e il tabellone a metà turno, senza salvare niente. La pagina rimanda lo stesso turno con una risposta in più finché il turno si chiude. Così il server resta l'unico a decidere gli esiti e non serve uno stato «turno a metà» nel database.
- **Mazzo:** 12 personaggi diversi della collezione (il server controlla che siano del giocatore); quello del bot ha la stessa rarità carta per carta, pescata fra i personaggi dei pacchetti. «Mazzo automatico» sceglie i più rari e forti con una curva di Costo 2-3-3-2-2. L'ultimo mazzo resta sul dispositivo.
- **Schermata:** tre colonne (bot in alto, Minaccia e totali al centro, giocatore in basso), mano e «Fine turno»; registro del turno con i nomi; esito in pagina. Durante una scelta la mano lascia il posto alle opzioni; «Visti» elenca ciò che hanno mostrato gli effetti d'informazione; prima del testo di ogni effetto un'etichetta colorata dice quando agisce (`zone-moment.tsx`, presa dai dati della carta, non dal testo: All'arrivo giallo, Sempre ciano, A fine turno arancione, Quando… magenta, A inizio turno verde, Attiva viola, Obiettivo bianco, Inizio partita e Allo scarto grigi, In mano color pesca, Alla pesca azzurro, Fine partita rosso; sulle carte in mano, su quelle scoperte del tabellone, nella scelta del mazzo e nell'EDITOR dei quartieri (elenco e scheda) una barretta dello stesso colore, mostrata anche accanto all'etichetta nella guida, grigia se la carta è zittita); «Come si gioca» (nella pagina) e «?» (in partita) aprono la guida per i giocatori (`zone-rules.tsx`: regole, momenti degli effetti, parole chiave; da aggiornare quando cambia una regola o arriva una parola nuova); le carte coperte sono un dorso con «?». Prove fisse in `/prova-zone` (solo `next dev`, scene `partita`, `meta`, `fine`, `scelta`, `coperte`, la guida `guida`, `guida-effetti`, `guida-parole`, e la scheda dell'EDITOR `scheda`, `scheda-mod`, `scheda-piu` con tre effetti; Raster vi ha due effetti, il suo e uno aggiunto), controllate da `npm run test:layout`.
- **Spenta:** riga `zones` in `mode_availability` con «Prossimamente»; il trigger `guard_mode_start` rifiuta le partite finché un admin non la accende (EDITOR → Modalità di gioco).
- **Niente posta:** nessuna carta, moneta o Fama in palio; nessuna ricompensa.
- **Non ancora:** il timer di 25 secondi non è applicato contro il bot; le regole delle Minacce (modificatori) non agiscono; nessuna animazione di rivelazione.
- **Da fare prima di provarla dal vivo:** applicare la migrazione `20261206100000_zones_mode.sql` e pubblicare la funzione (`npm run functions:deploy`), poi accenderla da EDITOR → Modalità di gioco (non c'è uno stato «solo admin»: accesa vale per tutti).
