# La Cronaca del mese (pass mensile) — progetto

*v0.3, 28 novembre 2026: **costruita**. Quello che gira è descritto in `docs/SPEC.md` §8.9; questo file resta il progetto con le ragioni delle scelte. Differenze dalla bozza qui sotto: i premi non hanno ancora cornici a scelta né titoli (al traguardo 25 premium vanno 3 Schegge, che bastano per una cornice, e all'ultimo traguardo gratis un pacchetto); per ora danno punti le partite e l'Emergenza del giorno, non le modalità in squadra; l'avviso di fine e l'archivio vengono dopo. Le varianti esclusive sono righe di `card_variants` con `is_active = false`, invece di una colonna nuova. Nella prima Cronaca, Holdout a dicembre 2026, ci sono tutte e tre le varianti esclusive: «Apre gli occhi» (traguardo 18), «Turno di notte» (26) e la speciale «Prima loro» (31).*

*Bozza v0.2, 28 novembre 2026. Proposta: niente è ancora costruito. Le regole del gioco (SPEC §5 e §6) non cambiano, tranne il limite di rarità della Conquista (§6.2), cambiato con l'approvazione dell'utente (§8). Quando la proposta sarà approvata, il riassunto entrerà in `docs/SPEC.md` come §8.9. Le decisioni aperte, con il valore che si usa se nessuno decide, sono in §11.*

*v0.2, scelte dell'utente del 28 novembre 2026: oltre alla pista gratis c'è una pista **premium** da 1000 monete (prezzo da valutare); i traguardi sono **tanti quanti i giorni del mese**; l'**ultimo traguardo** regala una **variante speciale** del protagonista, disegnata apposta; i punti si fanno **solo giocando la carta del pass**, che ogni giocatore riceve in regalo il primo giorno del mese. Rispetto alla v0.1 cambiano quindi le fonti dei punti (niente più tabella degli eventi né obiettivi del giorno), il numero dei traguardi e i premi.*

## 1. In una riga

Ogni mese un personaggio. Il primo del mese ogni giocatore riceve in regalo la sua carta; giocandola si fanno punti, e ogni giorno di gioco porta un traguardo. Ogni due traguardi si svela un pezzo della sua **tavola della storia**; la pista gratis paga piccoli premi, quella premium le carte dei personaggi della tavola e le varianti del protagonista, fino alla variante speciale dell'ultimo giorno.

## 2. Il nome

**Cronaca** («La Cronaca di Holdout»). «Stagione» è già della modalità Storia, le «tavole» sono le tavole dei risultati e «pass» non è italiano. Nel mondo: ogni mese Gazetteer (P088), che sa tutto di tutti, pubblica la cronaca di un superumano, un pezzo alla volta. Nel codice: `chronicle`.

## 3. La carta del pass

- **Il regalo:** il primo giorno del mese ogni giocatore riceve una copia del protagonista, con il disegno base. Chi apre l'app più tardi nel mese la riceve alla prima apertura, come gli obiettivi del giorno. La riceve anche chi ha già quel personaggio.
- **È legata all'account**, come le carte dello starter set: mai conquistabile, non si converte in monete, non si rompe in Schegge. Resta al giocatore anche dopo la fine del mese.
- **Quali copie fanno punti:** tutte le copie del protagonista, non solo quella del pass. Chi schiera la sua variante Oro di Holdout fa punti lo stesso; in squadra va comunque una copia sola per personaggio, come sempre.
- Mentre dura la Cronaca, la carta ha un segno («Cronaca») nella lista della squadra, così il giocatore la trova subito.

## 4. I punti

Si fanno solo quando una copia del protagonista gioca. Le partite valgono se chiuse normalmente: quelle abbandonate (`end_reason = 'forfeit'`) non danno punti a nessuno dei due, come negli eventi, e contro lo stesso giocatore valgono al massimo 3 partite ogni 24 ore.

| Cosa fa la carta | Punti |
|---|---|
| Gioca una Minaccia (un round della partita, un confronto dell'Allarme Triplo, una Minaccia dell'Emergenza) | 10 |
| La vince, o la supera in Emergenza | +15 |
| È la prima Minaccia giocata con la carta oggi | +25 |

- Nelle modalità in cui una Minaccia non la affronta una carta sola (Grande Minaccia, Operazioni, Caccia grossa, Scontro a squadre, e forse il Quadrante), la carta in squadra a fine partita vale 10 punti, e la vittoria +15. Il dettaglio va verificato modalità per modalità quando si costruisce (§10).
- **Tetto:** 100 punti al giorno, cioè due traguardi, con il reset a mezzanotte di Roma.
- In una partita classica ogni carta gioca una Minaccia sola, quindi la carta del pass fa al massimo 25 punti a partita, più i 25 della prima del giorno.

## 5. I traguardi

- **Tanti quanti i giorni del mese:** 28, 29, 30 o 31. Ognuno costa **50 punti**.
- **Il ritmo:** giocare la carta una volta al giorno e vincere la sua Minaccia fa 50 punti, cioè un traguardo: un giorno, un traguardo. Se la perde, ne fa 35 e gliene serve un'altra. Chi gioca di più arriva a due traguardi al giorno, quindi chi salta qualche giorno recupera, e chi gioca tutti i giorni finisce in circa due settimane. Nessuno la finisce in meno di metà mese.
- **Pagamento automatico:** ogni premio si paga appena il totale raggiunge il traguardo, nella stessa transazione che chiude la partita, come negli eventi. Niente da riscattare, niente che scade. Carte e pacchetti si mostrano con l'apertura dei pacchetti; a ogni traguardo compare il banner «Nuovo pezzo di Cronaca!» (SPEC §11.1).
- **Fine mese:** i premi presi restano; i traguardi non raggiunti si perdono. L'avviso a tutto schermo di fine (SPEC §11.7) mostra la tavola come il giocatore l'ha lasciata e annuncia il protagonista del mese dopo.

## 6. La pista premium

- **Prezzo:** 1000 monete (da valutare). Si compra una volta, in qualsiasi giorno del mese; i premi premium dei traguardi già raggiunti si pagano subito, nella stessa transazione dell'acquisto. Non si rimborsa e, finito il mese, non si compra più.
- **Sono monete del gioco, non soldi veri:** la SPEC (§8) esclude ancora gli acquisti con denaro reale, e la Cronaca resta dentro questa regola.
- Il prezzo vale circa sei pacchetti e mezzo (un pacchetto costa 150 monete), cioè due o tre giorni di monete di un giocatore attivo.
- L'acquisto passa dal registro delle monete (`coin_ledger`, motivo `chronicle_premium`); il server controlla saldo e mese.

## 7. Cosa c'è sulle due piste

Il modello di partenza, che l'amministratore cambia traguardo per traguardo (§9). Un premio speciale prende il posto di quello normale dello stesso traguardo; il pezzo della tavola resta sempre.

| Traguardo | Gratis | Premium |
|---|---|---|
| Pari | Un pezzo della tavola e 20 monete | La carta del personaggio appena svelato, fino ad Alfa; per un Omega, un passaggio della storia o qualcuno fuori dalle carte, 2 Schegge |
| Pari, quando il pezzo è un momento del protagonista | Il pezzo e 20 monete | Una sua variante disegnata su quel momento (nuova o già esistente); senza variante, 2 pacchetti |
| Dispari | 20 monete | 30 monete |
| 5, 11, 17, 23, 29 | 1 pacchetto | 2 pacchetti |
| 25 | 20 monete | Una cornice a scelta |
| L'ultimo | L'ultimo pezzo della tavola e il titolo del mese | **La variante speciale**, disegnata apposta, e il titolo premium |

- Le carte premio sono copie normali, conquistabili come tutte (`acquired_via = 'chronicle'`); così anche le varianti, compresa quella speciale (§11, punto 5).
- **Ogni due traguardi un pezzo della tavola**, sulla pista gratis: la storia è di tutti. Un mese di 30 giorni ha 15 pezzi, uno di 28 ne ha 14.
- **L'ordine dei pezzi è quello delle rivelazioni** della Storia (`docs/STORY.md`), così la Cronaca non anticipa niente a chi non ha ancora giocato quei capitoli. Il testo di ogni pezzo dice solo quello che la Storia ha già svelato nel capitolo indicato.
- In un mese di 30 giorni, chi finisce la pista gratis riceve la carta del pass, 480 monete, 5 pacchetti, i 15 pezzi della tavola e un titolo. Chi finisce anche la premium riceve in più 270 monete, 10 pacchetti, le carte dei collegati, Schegge, una cornice, le varianti dei momenti e la variante speciale: rende più di quanto costa, se la si finisce. Se è troppo, il primo taglio sono i pacchetti.

### Esempio: la Cronaca di Holdout, in un mese di 30 giorni

I pezzi della tavola stanno sui traguardi pari. S1·5 vuol dire Stagione 1, Capitolo 5.

| # | Pezzo della tavola | Si svela in | Premium |
|---|---|---|---|
| 2 | Keelstone: sorveglia una bomba | S1·5 | Carta Keelstone (Alfa) |
| 4 | Moth: gli porta da mangiare | S1·5 | Carta Moth (Alfa) |
| 6 | Sibilla: calcola quanto regge | S1·5 | Carta Sibilla (Alfa) |
| 8 | Renata: il permesso l'aveva firmato lei | S1·5 | 2 Schegge |
| 10 | ★ Holdout tiene la chiave di volta | S1·5 | Variante Oro (esiste già) |
| 12 | Mongibello: trattiene l'eruzione | S1·6 | 2 Schegge (è Omega) |
| 14 | Effigy: la pietra non trattiene niente | S1·6 | Carta Effigy (Alfa) |
| 16 | Nicola: guida i Figli, che vogliono farlo cedere | S1·6 | 2 Schegge |
| 18 | ★ Holdout apre gli occhi | S2·2 | Variante nuova «Apre gli occhi» |
| 20 | Eudaemon: dà l'ordine di trivellare | S2·4 | Carta Eudaemon (Beta) |
| 22 | Absentia: l'armatura del capoturno della trivella | S2·4 | 2 Schegge (è Omega) |
| 24 | La voce: «Quando saranno tutte e ventiquattro, potrò lasciare» | S2·6 | 2 Schegge |
| 26 | ★ Efisio Puddu, il suo nome | S3·3 | Variante nuova «Turno di notte» |
| 28 | Novenarium: «Camera Tre, siamo pronti» | S3·4 | 2 Schegge (è Omega) |
| 30 | ★ «Prima loro» | S3·6 | **Variante speciale «Prima loro»**, disegnata apposta: Holdout stacca una mano dalla chiave di volta e indica i quarantuno nella luce |

I traguardi dispari seguono il modello (monete, pacchetti al 5, 11, 17, 23 e 29, la cornice al 25). In un mese di 31 giorni l'ultimo traguardo è il 31: «Prima loro» e la variante speciale passano lì, e il 30 prende i premi di un pari normale. Le due varianti nuove dei momenti sono facoltative: senza, quei traguardi danno 2 pacchetti. La variante speciale è l'unico disegno che serve per forza ogni mese.

## 8. Un exploit da chiudere prima

**Il problema.** Il limite di rarità della Conquista (SPEC §6.2) si calcola sulla carta più rara della squadra del vincitore, comprese le carte protette (oggi `conquest.sql` prende il massimo su tutta la squadra; le starter e le carte di livello sono escluse solo da quelle che si possono prendere). La nota di §6.2 dice che il rischio è simmetrico perché chi schiera una carta rara per alzare il limite rischia quella stessa carta. Con la carta del pass non è più vero: se il protagonista è un Omega, ogni giocatore può schierare un Omega che nessuno gli può prendere e, se vince, prendere un Omega all'avversario.

**Deciso dall'utente il 28 novembre 2026:** il limite si calcola solo sulle carte conquistabili della squadra del vincitore, cioè senza starter, carte di livello e carte del pass. Chi vuole prendere un Omega deve rischiarne uno. Cambia la regola di SPEC §6.2, che va aggiornata quando si costruisce. Scartata l'alternativa di tenere la carta del pass fuori dalla Conquista.

**Il buco c'è già, in piccolo.** Le starter arrivano al massimo a Delta (`conquest.starter_set_max_rarity_rank` = 1), ma tra le carte di livello, protette anche loro, c'è un'Alfa: P078, al livello 10 (le altre sono P061 e P068, Delta, e P074, Beta). Fino a oggi un giocatore di livello 10 poteva schierare P078 senza rischiarla e prendere un'Alfa all'avversario. **Corretto il 28 novembre 2026**, prima della Cronaca: migrazione `20261128110000_conquest_limit_conquerable.sql` e SPEC §6.2. La carta del pass, protetta come le starter, sarà già coperta.

## 9. Le pagine

- **`/cronaca`**, due schede:
  - *Pista:* in alto protagonista, giorni che restano, punti di oggi (su 100) e totali, barra verso il prossimo traguardo e il tasto «Sblocca il premium · 1000 monete» (tieni premuto per confermare, come gli altri acquisti). Sotto i traguardi uno sotto l'altro, ognuno con il premio gratis a sinistra e quello premium a destra; i premi premium bloccati hanno un lucchetto.
  - *Tavola:* la tavola della storia. Sul telefono è una colonna: i momenti del protagonista uno sotto l'altro e sotto ognuno i suoi collegati, ciascuno come carta, freccia e testo, senza niente da scorrere di lato. Un pezzo non ancora svelato è una sagoma con il numero del suo traguardo, mai il disegno o il testo.
- **Home:** una casella *Cronaca* accanto a *Obiettivi* e all'evento («Holdout · 12 su 30» e una barra sottile), senza righe nuove: Gioca deve stare ancora in 375×667.
- **Dopo una partita:** «+N punti Cronaca» accanto ai punti evento.
- **Archivio:** le Cronache passate restano consultabili, ognuna al punto in cui il giocatore era arrivato.
- **Editor → Cronache** (`/gestione-cronache`, gruppo Eventi), solo amministratori, con ogni funzione verificata sul server: mese, protagonista, la tavola (pezzi presi dal catalogo o «fuori dalle carte», testi, capitoli, ordine), i premi delle due piste partendo dal modello di §7, il prezzo del premium, i punti e il tetto, con l'anteprima della pista e della tavola. Il server rifiuta due Cronache nello stesso mese; una Cronaca iniziata cambia solo testi e titolo, come gli eventi.

## 10. Tecnica (bozza)

Valgono le regole d'oro di `CLAUDE.md`: punti, traguardi, acquisto e premi li decide solo il server, ogni movimento passa dai registri, RLS attiva ovunque e scritture solo da funzioni `security definer`.

- **Tabelle:** `chronicles` (mese, titolo, protagonista, tavola in `jsonb`, punti, tetto, prezzo), `chronicle_tiers` (posizione, pezzo della tavola, premio gratis e premio premium, nello stesso modello dei premi di `event_tiers`), `chronicle_points` (registro: una riga per partita o Minaccia, unica, così niente conta due volte; il totale è sempre la somma), `chronicle_premium` (un acquisto per giocatore e mese), `chronicle_rewards` (traguardi pagati, uno per giocatore, traguardo e pista).
- **La carta del pass:** una colonna nuova `card_instances.is_bound` (o un'altra marca di protezione), controllata da Conquista, conversione dei doppioni e rottura in Schegge insieme a `is_starter`. Il regalo lo fa `grant_chronicle_card`, al primo uso del mese, una volta per giocatore (`card_transfers`, motivo `chronicle`).
- **Punti:** `award_chronicle_points`, nella transazione che chiude la partita. Per le partite le carte giocate e il vincitore di ogni round ci sono già (`round_plays` e `match_rounds.winner_side`, gli stessi che usano gli obiettivi «Vinci 3 Minacce con un Supercattivo»); per Emergenza, Quadrante, Operazioni, Caccia grossa e Scontro a squadre va verificato dove il server registra la carta di ogni Minaccia.
- **Premi:** `coin_ledger` e `shard_ledger` con motivo `chronicle_reward`, `card_transfers` con motivo `chronicle`, `pack_openings.pack_type = 'chronicle'`, che non conta come pacchetto aperto negli obiettivi.
- **Varianti della Cronaca:** una colonna nuova `card_variants.in_packs` (di serie vera, falsa per quelle della Cronaca). Il tiro della variante nei pacchetti, `grant_random_variants` e l'acquisto con le Schegge le saltano. Album e imprese («tutte le varianti di un personaggio», «stili completi») vanno controllati: una variante che non si trova più non deve rendere impossibile un'impresa.
- **Lettura:** `get_chronicle()` manda pista, punti e la tavola con i soli pezzi svelati del chiamante.
- **Conquista:** il limite di rarità si calcola già sulle sole carte conquistabili (§8). Se la carta del pass usa una marca diversa da `is_starter`, `open_conquest_claim` deve escludere anche quella.
- **Fine:** un tipo nuovo in `get_end_notices` (SPEC §11.7).
- **Test:** il regalo una volta sola per mese, la carta del pass mai conquistabile, convertibile o rompibile, punti solo dal protagonista e una volta per Minaccia, il bonus della prima del giorno una volta, il tetto a cavallo della mezzanotte di Roma, l'acquisto premium con saldo insufficiente rifiutato, i premi premium retroattivi pagati una volta, le partite abbandonate a zero, le varianti della Cronaca mai nei pacchetti.

## 11. Decisioni aperte

Si usa il default finché l'utente non decide.

1. **La variante speciale.** Default: solo per chi ha il premium; il gratis chiude con l'ultimo pezzo della tavola e il titolo. Alternativa: la variante speciale all'ultimo traguardo per tutti, e al premium qualcos'altro.
2. ~~**Il limite della Conquista** (§8).~~ Deciso il 28 novembre 2026: calcolato solo sulle carte conquistabili.
3. **Il protagonista a tutti, il primo del mese.** È la scelta dell'utente. Da sapere: con un protagonista Omega, ogni mese ogni giocatore riceve un Omega protetto. Si può alternare la rarità dei protagonisti da un mese all'altro.
4. **Quali copie fanno punti.** Default: tutte le copie del protagonista. Alternativa: solo la carta del pass.
5. **Varianti conquistabili.** Default: le varianti della Cronaca, compresa la speciale, sono copie normali e si possono perdere in Conquista, come tutte le varianti (SPEC §4.6). Alternativa: la variante speciale legata all'account come la carta del pass.
6. **Varianti esclusive.** Default: si trovano solo nella loro Cronaca, poi girano solo con la Conquista. Alternativa: entrano nei pacchetti qualche mese dopo.
7. **Prezzo e premi del premium.** Default: 1000 monete e il modello di §7. Da rivedere dopo il primo mese, guardando quanti lo comprano e quanti lo finiscono.
8. **Collegati Omega.** Default: niente carta, 2 Schegge. Alternativa: anche la loro carta.
9. **Dopo gli otto personaggi con una storia** (Holdout, Moth, Absentia, Mongibello, Xenolith, Multitude, Auctor, Vera Kross). Default: si scrive la storia del protagonista prima della sua Cronaca, con l'approvazione dell'utente, perché è canone nuovo. Alternativa: ripetere i primi otto con tavole e varianti nuove.
