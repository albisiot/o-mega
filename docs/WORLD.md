# WORLD — La bibbia di O-MEGA

*Documento narrativo v0.1. Tutto è una proposta finché non entra nel catalogo. Le regole del gioco restano in `docs/SPEC.md`: questo file le spiega nella storia, non le cambia.*

---

## 1. In una riga

Nuova Megara è una megalopoli costruita sulle rovine della Magna Grecia. Dall'Ora Zero la città ha i superumani e le emergenze che loro stessi causano, e i Reggenti si contendono gli Echi per risolverle.

## 2. Il mondo

**Nuova Megara.** Città portuale in un'Italia alternativa: gru e container accanto ai templi greci, metropolitane che attraversano necropoli, quartieri alti che guardano il vulcano.

**L'Ora Zero.** Sotto la città si scava un tempio oracolare; accanto si costruisce una centrale sperimentale. Quando i due cantieri si toccano, avviene l'evento che cambia tutto. Da quel momento alcune persone portano un **Segno**.

**Il nome.** O-MEGA nasce come scritta sui muri: "O" è l'Ora Zero, "MEGA" è Megara con le ultime lettere cancellate.

**L'Alfabeto.** Negli scavi affiorano pietre incise con le lettere greche. Ognuna corrisponde a un tipo di Segno. Nessuno sa quante siano davvero sepolte, né cosa succeda quando l'alfabeto è completo.

**Il grande conflitto.** Energia, Magia e Psiche potrebbero essere la stessa forza letta in tre modi. Scienziati, mistici e psichici si combattono su chi abbia ragione. Chi non ha il Segno compensa con il **Mestiere**: addestramento, tecnologia, astuzia.

**Il tono.** Avventura ironica e molto italiana, con il cuore nei quartieri e non nello spazio. Riferimenti: *PK*, *Lo chiamavano Jeeg Robot*. I superpoteri non risolvono le bollette.

## 3. Le regole dentro la storia

| Regola (SPEC) | Spiegazione nel mondo |
|---|---|
| Carta personaggio | Un'**Eco**: l'impronta di un superumano fissata su una lastra, non la persona |
| Giocatore | Un **Reggente**, autorizzato dal Comune a usare gli Echi nelle emergenze |
| Eroi e cattivi nella stessa squadra | Gli Echi obbediscono a chi li possiede, non alla loro morale |
| Tante copie dello stesso personaggio | Una persona lascia molti Echi |
| Niente doppioni in squadra | Due Echi della stessa persona si annullano |
| Ogni personaggio gioca una volta | Un'Eco regge una sola prova, poi si spegne fino alla partita dopo |
| Squadre segrete | Le lastre restano coperte finché l'Eco non entra in campo |
| Solo i livelli delle Minacce sono noti | Il **sismografo** misura la forza di un evento, non la sua natura |
| Due giocatori sulla stessa Minaccia | Il Comune manda due Reggenti: chi risolve l'emergenza viene pagato |
| Conquista | **Diritto di Presa**: chi vince prende una lastra schierata dal rivale |
| Si rischia solo ciò che è in campo | Il Diritto di Presa vale solo per le lastre scoperte |
| Limite di rarità | Una lastra troppo rara brucia chi non ne ha già una in squadra |
| Starter set | Lastre legate al Reggente, che nessuno può prendere |
| Blocco di 48 ore | Una lastra conquistata deve "raffreddarsi" |
| Pacchetto giornaliero | A mezzanotte suona il **Rintocco** e arrivano nuovi Echi |
| Conversione dei doppioni | Il Banco fonde le lastre e paga in monete |
| Nuove rarità | Ogni espansione è una nuova lettera ritrovata negli scavi |

### Rarità

**La rarità indica potenza** (SPEC §4.3): più una carta è rara, più punti ha in totale (Delta 54, Gamma 55, Beta 57, Alfa 58, Omega 61). Omega significa anche "più deformato dal potere": i profili sono più estremi e ogni dono ha un prezzo, visibile nelle statistiche. **Regola da non violare mai:** i valori 0 e 1 sono il prezzo del personaggio e non crescono con la rarità; i punti in più vanno ai suoi doni.

| Rarità | Nella storia |
|---|---|
| Delta | Gente comune con un Segno o un mestiere: se ne incontrano ogni giorno |
| Gamma | Professionisti riconosciuti nel loro quartiere |
| Beta | Figure note in tutta la città |
| Alfa | Leggende vive, vicine all'origine dell'evento |
| Omega | Casi unici: quello che resta di chi l'Ora Zero ha cambiato del tutto |

## 4. Fazioni

Le tre fazioni del catalogo restano `heroes`, `villains`, `neutrals`. Ogni personaggio appartiene anche a uno dei sei gruppi interni, salvato come tratto Gruppo nella scheda del personaggio (SPEC §4.7): chi non aveva un gruppo, come buona parte delle carte da P061 in poi, ne ha ricevuto uno coerente con la sua storia. Un personaggio può essere schierato con una fazione diversa da quella del suo gruppo, come gli Sciolti schierati con i Cattivi.

- **Eroi**
  - **I Custodi:** guardia civica, onesta e senza fondi.
  - **Le Lanterne:** volontari dei quartieri poveri, senza divisa né permessi.
- **Cattivi**
  - **La Compagnia Lete:** ha privatizzato l'energia dell'Ora Zero e vende la soluzione ai problemi che crea.
  - **I Figli dell'Ultima:** vogliono che l'Ora Zero arrivi alla sua ultima ora, convinti che restituirà chi si è presa (vedi `docs/STORY.md` §2).
- **Neutrali**
  - **Il Banco:** gestisce licenze, sfide e Diritto di Presa. Vince sempre.
  - **Gli Sciolti:** contrabbandieri, mercenari e chiunque abbia smesso di scegliere.

## 5. Personaggi

### Metodo

Le 60 carte hanno già valori bilanciati. **Si parte dalle statistiche**: si leggono i valori e si inventa il personaggio che li spiega. Zeri e uno sono la parte più interessante. Cambiano solo nome, testo di colore e immagine, mai i valori.

### Scheda

```text
Codice carta:
Nome di battaglia:
Vero nome:
Fazione e gruppo:
Cosa vuole:
Di cosa ha paura:
Il dono:
Il prezzo (i valori più bassi):
Un alleato / un nemico:
Testo di colore (una frase):
```

### Regole di scrittura

- Nomi in codice, nello stile del compendio *THE FRACTURE* (`THE_FRACTURE_Compendio_v4.1.xlsx`): una sola parola inglese o latina, come un nome di battaglia (Nightward, Gridwitch, Latchkey, Holdout). Il nome evoca il personaggio senza descriverlo: niente "nome di persona + parola che dice cosa fa" (com'erano Marta Scudo o Tom Magnete) e niente "Il Qualcosa". Restano validi i nomi del mito e quelli inventati di una parola (Talos, Mongibello, Vetrix).
- Prima di inventare un nome si cerca nel compendio un personaggio con un ruolo simile: Dogwatch è un tecnico del turno di notte, Latchkey un ladro d'appartamento, Gazetteer una giornalista di pettegolezzi.
- Evitare i nomi già usati da personaggi famosi (per questo sono stati scartati Tallyman, Parallax, Solaris e Vector).
- Nomi brevi: nel formato piccolo della carta ci stanno circa 10 caratteri, oltre vengono tagliati.
- Testo di colore in una sola frase, come una battuta che faccia capire il personaggio.
- I 60 personaggi si dividono in 6-8 gruppi da 7-10, ognuno con un conflitto interno.
- Il Potere della carta deve avere senso per il personaggio: chi ha "Riscossa" torna dopo una sconfitta, chi ha "Sfavorito" dà il meglio quando è in svantaggio.

### Omega: il cast principale

| Carta | Valori chiave | Personaggio |
|---|---|---|
| P057, Neutrali | RES 10, VOL 10, COM 10, VEL 1, ENE 0 | **Holdout:** era al centro dell'Ora Zero e non può morire. Si muove a fatica e il suo potere è solo non cedere. |
| P058, Eroi | VEL 10, COM 10, TEC 10, PER 0, VOL 1 | **Absentia:** un'armatura perfetta che protegge la città. Dentro non c'è nessuno. |
| P059, Cattivi | PSI 10, PER 10, FUR 10, VOL 0 | **Multitude:** legge ogni mente e non ha volontà propria. Obbedisce all'ultima che ha ascoltato. |
| P060, Eroi | FOR 10, ENE 10, MAG 10, TEC 0, COM 1 | **Mongibello:** contiene un vulcano. Non sa combattere e non sa usare un telefono. |

### Alfa: le leggende

| Carta | Valori chiave | Potere | Personaggio |
|---|---|---|---|
| P051, Cattivi | VEL 10, COM 10, FOR 10, RES 1, VOL 1 | Riscossa | **Vetrix** (Compagnia Lete): il combattente più veloce della città, con ossa di vetro. Quando si rompe, i frammenti colpiscono il prossimo bersaglio. |
| P052, Neutrali | ENE 10, TEC 10, INT 10, VOL 1, MAG 1 | Sabotatore | **Auctor** (Sciolti): ha progettato la centrale e vende il proprio genio a chiunque paghi. |
| P053, Eroi | FUR 10, INT 10, VEL 10, COM 1, VOL 1 | Riscossa | **Moth** (Lanterne): nessuno riesce a vederla. Scappa sempre, poi torna sempre. |
| P054, Cattivi | VOL 10, PER 10, COM 10, TEC 1, MAG 1 | Sfavorito | **Vera Kross** (Figli dell'Ultima): trova chiunque e non si ferma mai, soprattutto quando sta perdendo. |
| P055, Eroi | RES 10, VOL 10, MAG 10, VEL 1, INT 1 | Riscossa | **Keelstone** (Custodi): sta davanti alla porta del tempio. Da lì non passa nessuno, e da lì non si sposta. |
| P056, Cattivi | ENE 10, MAG 10, TEC 10, RES 1, VOL 1 | Sabotatore | **Mekana** (Compagnia Lete): costruisce macchine che funzionano a incantesimi, e ormai è più macchina che persona. |

### Beta: figure note in città

| Carta | Valori chiave | Potere | Personaggio |
|---|---|---|---|
| P041, Cattivi | RES 10, COM 10, PER 1 | Ultimo baluardo | **Gavel** (Compagnia Lete): esattore che incassa ogni colpo e ci vede pochissimo. |
| P042, Neutrali | VEL 8, COM 8, INT 1 | Apripista | **Postmark** (Sciolti): corriere su moto elettrica truccata. |
| P043, Eroi | PSI 10, PER 10, INT 1 | Terreno favorevole | **Fathom** (Lanterne): sente i pensieri, ma non sempre li capisce. |
| P044, Cattivi | ENE 8, MAG 8, INT 1 | Nemesi | **Kiln** (Figli dell'Ultima): piromane. |
| P045, Eroi | FOR 10, RES 10, INT 1 | Legame | **Apostate** (Custodi): ex campione di lotta. |
| P046, Cattivi | VEL 10, FUR 10, RES 1 | Legame | **Larceny** (Sciolti, schierata con i Cattivi): la ladra più rapida di Nuova Megara. |
| P047, Neutrali | INT 8, TEC 8, ENE 1 | Spia | **Actuary** (Banco): analista. |
| P048, Eroi | MAG 10, PSI 10, PER 1 | Terreno favorevole | **Hapax** (Lanterne): mago di strada quasi cieco. |
| P049, Cattivi | ENE 8, RES 8, FUR 1 | Schermato | **Blackbody** (Compagnia Lete): dirigente, è un reattore che cammina. |
| P050, Eroi | PSI 10, VOL 10, COM 1 | Terreno favorevole | **Parley** (Custodi): negoziatrice telepatica. |

### Gamma: professionisti di quartiere

Hanno il potere Specialità (+2 contro le Minacce che richiedono la prima abilità indicata), tranne: Milewright e Rubicon (Apripista), Bulwark (Ultimo baluardo), Aerie (Nemesi), Sordina (Spia), Ambit e Swarf (Legame), Malleus e Collateral (Implacabile). Tra le carte aggiunte dopo, Truss ha Implacabile, Novissima ed Effigy hanno Veggente. Dopo il secondo gruppo di poteri: Errata ha Nemesi, Dredge, Heirloom e Cursor hanno Tuttofare, Carillon ha Schermato. Dal 16 novembre 2026 ogni potere preciso è al massimo su un personaggio per fazione: molte di queste carte hanno lo stesso potere con altri numeri o condizioni (elenco in docs/POWERS-BACKLOG.md, «Poteri tutti diversi»).

| Carta | Valori chiave | Personaggio |
|---|---|---|
| P025, Eroi | RES 10, COM 8, FUR 1 | **Bulwark** (Custodi): agente con lo scudo antisommossa. |
| P026, Cattivi | VEL 8, TEC 6, RES 2 | **Rubicon** (Sciolti, schierato con i Cattivi): capo di una gang di motociclisti. |
| P027, Neutrali | PSI 10, PER 8, INT 1 | **Vulgate** (Sciolti): medium che vende segreti senza capirli. |
| P028, Eroi | ENE 8, MAG 6, VEL 2 | **Juncture** (Lanterne): elettricista, ripara i cavi a mani nude. |
| P029, Cattivi | FOR 10, RES 8, INT 1 | **Malleus** (Compagnia Lete): picchiatore. |
| P030, Eroi | VEL 8, PER 6, MAG 2 | **Milewright** (Lanterne): staffetta che corre sui tetti. |
| P031, Cattivi | INT 10, TEC 8, FUR 1 | **Byline** (Compagnia Lete): hacker vanitosa. |
| P032, Neutrali | MAG 8, PSI 6, COM 2 | **Escrow** (Sciolti): rigattiera di maledizioni. |
| P033, Eroi | ENE 10, RES 8, COM 1 | **Cathode** (Lanterne): ex operaio della centrale, gigante gentile. |
| P034, Cattivi | PSI 8, INT 6, COM 2 | **Lullaby** (Figli dell'Ultima): ipnotizzatore e reclutatore. |
| P035, Eroi | COM 10, VEL 8, VOL 2 | **Ambit** (Lanterne): lottatore di strada, testa calda. |
| P036, Cattivi | TEC 8, ENE 6, FUR 2 | **Swarf** (Compagnia Lete): costruttore di robot. |
| P037, Neutrali | FUR 10, INT 8, VOL 2 | **Sordina** (Sciolti): spia su commissione. |
| P038, Eroi | PER 8, COM 6, FOR 2 | **Nightward** (Custodi): investigatrice. |
| P039, Cattivi | VOL 10, RES 8, PSI 1 | **Credo** (Figli dell'Ultima): fanatico. |
| P040, Eroi | MAG 8, TEC 6, VEL 2 | **Gridwitch** (Lanterne): tecnomaga. |

### Delta: la gente della città

I Delta non hanno poteri.

| Carta | Valori chiave | Personaggio |
|---|---|---|
| P001, Eroi | FOR 10, RES 9, COM 9, MAG 0, PSI 1 | **Gantry** (Sciolti di porto, schierati con gli Eroi): solleva container a spalla, con un sorriso. |
| P002, Cattivi | VEL 10, FUR 9, MAG 0 | **Foundling** (Sciolti, schierato con i Cattivi): scippatore adulto con la faccia da ragazzino. |
| P003, Eroi | INT 10, PER 9, FOR 0 | **Kelvin** (Lanterne): inventore geniale e gracile. |
| P004, Neutrali | MAG 10, PSI 9, VOL 9, FOR 0, TEC 1 | **Wardmother** (Sciolti): legge il futuro al mercato e non riesce a sollevare la propria borsa. |
| P005, Cattivi | ENE 10, FOR 9, FUR 0 | **Pyrrhic** (Compagnia Lete): bomba umana. |
| P006, Neutrali | PSI 10, VOL 9, FOR 0 | **Ephemeris** (Sciolti): veggente fragile, ispirata a Cassandra. |
| P007, Eroi | COM 8, TEC 7, PSI 1 | **Macadam** (Custodi): autista e meccanico. |
| P008, Cattivi | FUR 8, INT 7, FOR 1 | **Understudy** (Compagnia Lete): infiltrata. |
| P009, Eroi | Generalista: FOR 6, VOL 6, gli altri da 3 a 5 | **Dogwatch** (Custodi): nessun Segno, solo tanta pazienza. |
| P010, Neutrali | TEC 6, VEL 6, MAG 3 | **Ferryman** (Sciolti): contrabbandiere del porto. |
| P011, Cattivi | ENE 6, MAG 6, FUR 3 | **Epigone** (Figli dell'Ultima): nuovo adepto. |
| P012, Eroi | Generalista: COM 6, PER 6, gli altri da 3 a 5 | **Vigil** (Lanterne): la volontaria che arriva quando manca la luce. |
| P013, Eroi | FOR 10, RES 9, VEL 0 | **Hawser** (Custodi): colosso del porto con tatuaggi magici, sempre fermo. |
| P014, Cattivi | VEL 6, FUR 6, PSI 3 | **Lacuna** (Compagnia Lete): uomo qualunque, nessuno se lo ricorda. |
| P015, Eroi | INT 8, TEC 7, RES 1 | **Suture** (Lanterne): dottoressa di salute fragile. |
| P016, Cattivi | MAG 10, VOL 9, FUR 0 | **Belladonna** (Figli dell'Ultima): strega annunciata dalle campane. |
| P017, Neutrali | ENE 6, RES 6, VOL 3 | **Publican** (Sciolti): barista, il suo locale è terreno neutrale. |
| P018, Eroi | PSI 8, VOL 7, COM 1 | **Hornbook** (Lanterne): maestro di scuola telepate. |
| P019, Cattivi | COM 10, FOR 9, RES 0 | **Cullet** (Compagnia Lete): pugile imbattibile con la mascella di vetro. |
| P020, Eroi | ENE 6, TEC 6, COM 3 | **Longwave** (Lanterne): radioamatrice. |
| P021, Cattivi | FUR 8, VEL 7, TEC 1 | **Latchkey** (Sciolti, schierato con i Cattivi): scassinatore all'antica. |
| P022, Neutrali | PER 10, VOL 9, FUR 0 | **Warrant** (Sciolti): cacciatore di taglie. |
| P023, Eroi | RES 6, VOL 6, PSI 3 | **Ignifuge** (Custodi): pompiere. |
| P024, Cattivi | MAG 8, ENE 7, INT 1 | **Typo** (Compagnia Lete): apprendista pasticcione. |

### La nuova ondata: 20 personaggi più in costume

Da P061 a P080. Stesse proporzioni di rarità, stessi totali di valori e stessi tipi di Potere delle prime 60 carte. I disegni sono più da fumetto di supereroi: costumi, mantelli e poteri in azione. I Delta sono esordienti in costume fatto in casa.

| Carta | Rarità e fazione | Personaggio | Sblocco |
|---|---|---|---|
| P061 | Delta, Eroi | **Nadir:** ali di lamiera, vola finché regge la saldatura. | Livello 3 |
| P062 | Delta, Eroi | **Headway:** zaino fatto di estintori, sa partire ma non fermarsi. | |
| P063 | Delta, Eroi | **Azimuth:** attira il metallo, comprese le chiavi di tutti. | |
| P064 | Delta, Eroi | **Tether:** si allunga e ci mette molto a tornare. | |
| P065 | Delta, Cattivi | **Quicklime:** scioglie tutto, anche i propri guanti. | |
| P066 | Delta, Cattivi | **Falx:** lame fatte in casa, si taglia spesso. | |
| P067 | Delta, Cattivi | **Odonate:** comanda vespe meccaniche e ne ha paura. | |
| P068 | Delta, Neutrali | **Nimbus:** diventa nebbia e non sa dove si ricompone. | Livello 5 |
| P069 | Gamma, Eroi | **Noctiluca:** luce accecante, di giorno vale poco. | |
| P070 | Gamma, Eroi | **Aerie:** ali retrattili, vista perfetta da lontano e pessima da vicino. | |
| P071 | Gamma, Cattivi | **Cineris:** brucia ciò che tocca, comprese le proprie mani. | |
| P072 | Gamma, Cattivi | **Tacet:** voce ipnotica, ogni parola le costa. | |
| P073 | Gamma, Neutrali | **Collateral:** cacciatore di taglie col braccio cromato, in debito con il Banco. | |
| P074 | Beta, Eroi | **Tempestas:** comanda il vento e non riesce a stare fermo. | Livello 7 |
| P075 | Beta, Eroi | **Truss:** esoscheletro fortissimo, dipende dalle batterie. | |
| P076 | Beta, Cattivi | **Errata:** una macchina che piega il caso, i suoi piani saltano sempre. | |
| P077 | Beta, Cattivi | **Dredge:** tentacoli d'acciaio, lentissimo fuori dall'acqua. | |
| P078 | Alfa, Eroi | **Novissima:** la forza di una stella, che la consuma. | Livello 10 |
| P079 | Alfa, Cattivi | **Effigy:** pietrifica con lo sguardo, e la pietra sale anche su di lei. | |
| P080 | Omega, Cattivi | **Re Tifeo:** gigante del mito sepolto sotto il vulcano, non può lasciare la sua prigione. | |

Regola nuova: le carte con un livello di sblocco non escono dai pacchetti né dallo starter set. Ogni giocatore ne riceve una copia al livello indicato, legata all'account come una starter: non si conquista e non si converte in monete.

### Robot, mostri e mutanti

Da P081 a P092: chi non è più del tutto una persona, o non lo è mai stato. L'Ora Zero ha svegliato quello che dormiva negli scavi (Talos, Polifemo, Cerbero, Cariddi), ha dato coscienza alle macchine e ha cambiato il corpo di chi era vicino. Stessi totali di valori e stessi tipi di Potere del resto del catalogo. Si trovano tutti nei pacchetti.

| Carta | Rarità e fazione | Personaggio | Il difetto nei valori |
|---|---|---|---|
| P081 | Delta, Neutrali | **Derelict:** robot assemblato con gli scarti del porto, cerca lavoro. | VEL 1, MAG 0 |
| P082 | Delta, Neutrali | **Abeyance:** robot contabile del Banco, non trova mai il tuo pagamento. | PER 0 |
| P083 | Delta, Eroi | **Cicatrix:** mutante mezzo geco, la coda gli ricresce. | TEC 1 |
| P084 | Delta, Cattivi | **Patina:** creatura di muffa viva cresciuta nella metro, dei Figli dell'Ultima. | VEL 0, FOR 1 |
| P085 | Gamma, Eroi | **Heirloom:** vecchio robot domestico, ha cresciuto mezzo quartiere con le Lanterne. | COM 1, FUR 1 |
| P086 | Gamma, Eroi | **Precinct:** vigile dei Custodi, licantropo con la luna piena. | INT 1 |
| P087 | Gamma, Neutrali | **Cerbero:** cane a tre teste delle necropoli sotto la metro. | INT 1, TEC 1 |
| P088 | Gamma, Cattivi | **Gazetteer:** arpia di quartiere, sa tutto di tutti. | FOR 1, TEC 1 |
| P089 | Beta, Cattivi | **Polifemo:** gigante con un occhio solo, scaricatore per la Compagnia Lete. | PER 1 |
| P090 | Beta, Cattivi | **Lamprey:** vampiro e dirigente della Compagnia Lete. | RES 0 |
| P091 | Alfa, Eroi | **Talos:** automa di bronzo trovato negli scavi, un solo punto debole. | RES 1, VEL 1 |
| P092 | Omega, Neutrali | **Cariddi:** vortice con i denti nel porto, quello che l'Ora Zero ha fatto del mare. | INT 0, VEL 1 |

### Alieni, macchine e gente del futuro

Da P093 a P104: l'Ora Zero non ha aperto solo gli scavi. Dallo strappo arriva chi viene da lontano (Glip, Huckster, Zeta Rax, Regina Ix) e chi viene da dopo (Retrograde, Aion). Le macchine di Nuova Megara, intanto, hanno iniziato a farsi un'idea propria. Il tono resta quello dei quartieri: anche gli alieni devono fare la fila. Stessi totali di valori e stessi tipi di Potere del resto del catalogo. Si trovano tutti nei pacchetti.

| Carta | Rarità e fazione | Personaggio | Il difetto nei valori |
|---|---|---|---|
| P093 | Delta, Neutrali | **Glip:** piccolo alieno turista, ha sbagliato pianeta. | FOR 0, RES 1 |
| P094 | Delta, Eroi | **Censor:** robot dei Custodi, multa chiunque. | MAG 0, PSI 0 |
| P095 | Delta, Eroi | **Raster:** esordiente in costume, spara laser dagli occhi e ci vede poco. | PER 1 |
| P096 | Delta, Cattivi | **Huckster:** alieno gelatinoso, venditore porta a porta. | FOR 0, COM 1 |
| P097 | Gamma, Eroi | **Sextant:** astronauta tornata in armatura dopo l'Ora Zero. | FUR 0 |
| P098 | Gamma, Cattivi | **Facsimile:** androide della Compagnia Lete che ha preso il posto di un ingegnere. | PSI 0 |
| P099 | Gamma, Neutrali | **Zeta Rax:** cacciatrice di taglie aliena, non si ferma mai. | PSI 0, VOL 1 |
| P100 | Gamma, Eroi | **Retrograde:** anziano eroe arrivato dal futuro, con il jetpack. | FUR 0, FOR 1, VEL 1 |
| P101 | Beta, Eroi | **Carillon:** suora delle Lanterne, pilota un robot gigante fatto di impalcature e campane. | FUR 0, VEL 1 |
| P102 | Beta, Cattivi | **Regina Ix:** imperatrice aliena a quattro braccia, bloccata dalla burocrazia. | FUR 0 |
| P103 | Alfa, Neutrali | **Sibilla:** intelligenza artificiale cresciuta nel tempio oracolare, vede cosa succederà. | FOR 0, VEL 0 |
| P104 | Omega, Cattivi | **Aion:** quello che resta del tempo dopo la fine, arrivato dallo strappo. | FOR 0 |

### Dal compendio

Da P105 a P114: dieci schede prese dal compendio *THE FRACTURE* (`THE_FRACTURE_Compendio_v4.1.xlsx`) e portate a Nuova Megara. Dal compendio vengono nome in codice, aspetto, colori, potere e frase, che diventa il testo di colore. Le dodici statistiche del compendio sono riportate in scala sui valori della carta: Tenuta Mentale diventa Volontà, Controllo diventa Percezione, Agilità diventa Furtività e la Potenza Anomala va a Energia, Magia o Psiche secondo il tipo di potere. Il livello di potere del compendio decide la rarità (Ω-I Delta, Ω-II Gamma, Ω-III Beta, Ω-IV Alfa, Ω-V Omega). Nel compendio molti vengono da altre Terre: qui sono arrivati dallo strappo dell'Ora Zero. Si trovano tutti nei pacchetti.

| Carta | Scheda | Rarità e fazione | Personaggio | Il difetto nei valori |
|---|---|---|---|---|
| P105 | TF-256 | Delta, Eroi | **Maroon:** tecnico alieno lasciato indietro dalla sua flotta, ripara qualunque macchina toccandola. | MAG 0 |
| P106 | TF-066 | Delta, Neutrali | **Futures:** esattore del porto ed ex pugile, per novanta secondi ha di nuovo ventidue anni. | MAG 0, PSI 0 |
| P107 | TF-657 | Delta, Cattivi | **Procura:** gestore di un motel, imita voce e firma di chi ascolta abbastanza a lungo. | MAG 0 |
| P108 | TF-057 | Gamma, Cattivi | **Semaphore:** dirigente della Compagnia Lete, i suoi specchi ti fanno credere tue le sue idee. | FOR 1, MAG 1 |
| P109 | TF-447 | Gamma, Eroi | **Parallasse:** ufficiale scientifico alieno, prende su di sé la paura degli altri e la sente il giorno dopo. | FOR 1, COM 1 |
| P110 | TF-141 | Gamma, Neutrali | **Cursor:** atleta e corriera, sulle linee antiche della città corre più veloce di un treno. | PSI 0 |
| P111 | TF-054 | Beta, Cattivi | **Antiphon:** eresiarca dei Figli dell'Ultima, ripete al contrario le formule e le ritorce contro chi le ha dette. | ENE 0, FOR 1 |
| P112 | TF-293 | Beta, Eroi | **Plinth:** colonna vivente più antica della città, regge i crolli finché i soccorsi finiscono. | TEC 0, VEL 1 |
| P113 | TF-353 | Alfa, Neutrali | **Harrow:** mietitrebbia senza guidatore venerata come un dio dei campi fuori città. | FUR 0, VEL 1 |
| P114 | TF-387 | Omega, Eroi | **Perpetuum:** regge da solo il campo magnetico sotto la centrale, seduto sul suo trono di rame. | VEL 0, FUR 0 |

### Per i nuovi poteri

Da P115 a P122: otto personaggi creati per i quattro poteri nuovi, due per potere, senza togliere il potere alle carte che già ce l'hanno. Il potere sceglie la rarità (Annullatore e Crescendo semplici su Gamma e Beta, Slancio distintivo su Alfa) e il personaggio nasce dal potere: chi annulla è un burocrate, chi batte i giganti è piccolo, chi cresce paga ogni gradino. I nomi in codice vengono dal compendio *THE FRACTURE* quando c'era un ruolo simile (Codicil, Attainder, Subsong, Lure, Xenolith, Katabatic); Gradus e Impetus sono nuovi. Si trovano tutti nei pacchetti.

| Carta | Rarità e fazione | Potere | Personaggio | Il difetto nei valori |
|---|---|---|---|---|
| P115 | Beta, Eroi | Annullatore | **Codicil** (Custodi): archivista del Comune, aggiunge una clausola a quello che sta succedendo e lo fa finire. | FOR 1 |
| P116 | Beta, Cattivi | Annullatore | **Attainder** (Compagnia Lete): esecutore dei decreti, chi viene nominato perde il nome e quello che sapeva fare. | FUR 1 |
| P117 | Gamma, Eroi | Davide | **Subsong** (Lanterne): traduttrice dei richiami dei colossi, mente ai giganti con gli infrasuoni. | FOR 0, MAG 1, COM 1, TEC 1 |
| P118 | Gamma, Neutrali | Davide | **Lure** (Sciolti): esca vivente pagata per farsi inseguire dai colossi lontano dalla città. | PSI 0, MAG 1, TEC 1 |
| P119 | Gamma, Neutrali | Crescendo | **Gradus** (Banco): facchino che porta i clienti su per gli undici piani del Banco; ogni rampa gli costa un ricordo. | MAG 1 |
| P120 | Beta, Neutrali | Crescendo | **Xenolith** (Sciolti): cavatore con una pietra degli scavi nel petto, che cresce a ogni uso. | FUR 1 |
| P121 | Alfa, Eroi | Slancio | **Impetus** (Custodi): parte piano, ma dopo la prima vittoria non si ferma più. | MAG 0, PSI 0, INT 1, TEC 1 |
| P122 | Alfa, Cattivi | Slancio | **Katabatic** (Compagnia Lete): il vento che scende dal vulcano, venduto alla città come servizio climatico. | TEC 0, FUR 0, PSI 1, COM 1 |

### Dagli spunti

Da P123 a P132: dieci personaggi nati da immagini raccolte dall'utente (cartella `immagini varie`, copie rinominate con il nome della carta in `immagini varie/immagini utilizzate`). Le immagini sono servite solo come spunto per forma, sagoma e colori: i disegni sono nuovi, nello stile base, e niente ricorda personaggi esistenti (Impound, per esempio, ha perso i baffi e la tuta rossa che ricordavano un idraulico famoso). Sono personaggi di quartiere molto italiani: il carrozziere contro la doppia fila, il treno che arriva tardi, la statua che legge gli avvisi del Comune, il gatto nero. Poteri esistenti con i parametri già in uso; il nome in codice di Gauger viene dal compendio, dove è un doganiere. Si trovano tutti nei pacchetti.

| Carta | Rarità e fazione | Potere | Personaggio | Il difetto nei valori |
|---|---|---|---|---|
| P123 | Delta, Neutrali | | **Busker** (Sciolti): alieno arrivato dallo strappo, suona il mandolino ai semafori e calma la folla. Sa una canzone sola. | FOR 0, COM 0, TEC 1 |
| P124 | Delta, Eroi | | **Impound** (Lanterne): carrozziere che sfonda le auto in doppia fila davanti agli ospedali, poi le ripara nella sua officina. | INT 1, MAG 0, PSI 0 |
| P125 | Delta, Cattivi | | **Lagan** (Sciolti): bestia del porto con la pelle incrostata di tutto quello che cade in acqua. | VEL 1, PSI 1, TEC 0 |
| P126 | Gamma, Eroi | Ultimo baluardo | **Overdue** (Lanterne): capotreno dell'ultimo treno a vapore della notte, arriva sempre tardi ma con tutto il treno. | FUR 0, MAG 1, PSI 1 |
| P127 | Gamma, Eroi | Legame | **Stentore** (Custodi): statua di piazza che legge ogni avviso del Comune con un megafono di bronzo, con i piedi ancora nel piedistallo. | VEL 0, FUR 0 |
| P128 | Gamma, Cattivi | Spia | **Bisque** (Compagnia Lete): automa di porcellana che serve il caffè nelle riunioni e riferisce tutto. | RES 0, FOR 1 |
| P129 | Beta, Eroi | Apripista | **Bubalus** (Sciolti): bufalo meccanico costruito per arare la Piana, carica chiunque la tocchi e non sa frenare. | INT 1, FUR 0, MAG 0, PSI 1 |
| P130 | Beta, Neutrali | Annullatore | **Gauger** (Banco): doganiera aliena dello strappo, il suo timbro spegne i poteri alla frontiera; è incatenata alla scrivania. | FOR 1, VEL 1, FUR 0 |
| P131 | Alfa, Neutrali | Sabotatore | **Mischance** (Sciolti): il gatto nero che la notte dell'Ora Zero attraversò la strada agli ingegneri; a chi gli sta davanti va storto un po' tutto. | FOR 1, ENE 1, COM 1, TEC 0 |
| P132 | Omega, Cattivi | Riscossa | **Wirepuller** (Figli dell'Ultima): vecchio puparo che muove le persone come pupi con fili di luce; le sue mani sono diventate di legno. | FOR 0, COM 0, RES 1 |

### Dal compendio, secondo gruppo

Da P133 a P142: altre dieci schede del compendio *THE FRACTURE*, con lo stesso metodo di P105-P114 (valori in scala dalle dodici statistiche, rarità dal livello Ω, vero nome e frase dalla scheda; le frasi troppo lunghe per la carta sono accorciate). Il disegno segue il prompt per l'illustrazione della scheda (foglio CARTE): figura, luce, palette e i dettagli da leggere a misura di carta restano quelli del compendio; lo stile diventa quello base, le ambientazioni di Vesper diventano Nuova Megara e l'inquadratura tiene sempre il volto in alto. Scartate Glebe (la scheda descrive una bambina) e Numen (troppo vicino a Re Tifeo). Poteri esistenti con i parametri già in uso. Si trovano tutti nei pacchetti.

| Carta | Scheda | Rarità e fazione | Potere | Personaggio | Il difetto nei valori |
|---|---|---|---|---|---|
| P133 | TF-207 | Delta, Eroi | | **Bascule** (Custodi): capoponti di 68 anni, l'unica che sa alzare a mano i ponti mobili del porto. | VEL 1, MAG 0, PSI 0 |
| P134 | TF-229 | Delta, Neutrali | | **Heading** (Sciolti): ingegnera di scavo della metropolitana, tocca la roccia e sa dove la galleria regge. | COM 1, MAG 0, PSI 0 |
| P135 | TF-163 | Delta, Cattivi | | **Hecatomb** (Figli dell'Ultima): conosce il tariffario dei tributi alle creature svegliate negli scavi. | ENE 0, PSI 1 |
| P136 | TF-140 | Gamma, Cattivi | Schermato | **Indemnity** (Compagnia Lete): assicura contro le maledizioni, ripartendole fra tutti gli assicurati. | COM 0, ENE 1, PSI 1 |
| P137 | TF-136 | Gamma, Eroi | Legame | **Collegium** (Lanterne): sindacalista dei portatori di rune, regge il carico di nove colleghi. | VEL 1, MAG 1, PSI 1 |
| P138 | TF-221 | Gamma, Neutrali | Specialità (PER) | **Dowser** (Sciolti): anziana con la bacchetta di ferro, trova il punto in cui qualcuno è sparito. | ENE 0, COM 1 |
| P139 | TF-237 | Beta, Cattivi | Implacabile | **Herma** (Banco, schierato con i Cattivi): cippo di confine vivente, esiste solo lungo i confini. | VEL 0, TEC 0, INT 1, FUR 1 |
| P140 | TF-303 | Beta, Eroi | Ultimo baluardo | **Vulnerary** (Lanterne): guaritore che prende su di sé il tempo di guarigione degli altri. | COM 1, ENE 1 |
| P141 | TF-393 | Alfa, Eroi | Riscossa | **Palladium** (Custodi): appeso nella Sala del Palladio regge lo scudo sulla città; quando cede, tocca al prossimo della famiglia. | VEL 0, TEC 0, FUR 1 |
| P142 | TF-382 | Omega, Neutrali | Sfavorito | **Parabellum** (Banco): arma di undici metri su zampe da mantide, chiusa nel caveau del Banco. | PER 0, PSI 0, FUR 0, VEL 1 |

### Dal compendio, terzo gruppo

Da P143 a P187: quarantacinque schede del compendio, con lo stesso metodo dei due gruppi precedenti (valori in scala dalle statistiche, rarità dal livello Ω, vero nome e frase dalla scheda, frasi accorciate per la carta, disegno dal prompt del foglio CARTE nello stile base e a Nuova Megara). Molti Delta sono persone senza Segno, di mestiere: nel compendio hanno statistiche simili, e la carta le riporta così. Ordito, Mordacchia e Ansa tengono il nome in codice italiano del compendio, perché le schede Ω-V con nome inglese erano fenomeni senza figura. Scartate Unwritten (un uomo senza volto con cappello e cappotto ricorda un personaggio esistente) e, per non avere troppi funzionari, Surrogate, Overtime, Floodline, Mulct e Misericord. Poteri esistenti con i parametri già in uso. Si trovano tutti nei pacchetti.

| Carta | Scheda | Rarità e fazione | Potere | Personaggio | Il difetto nei valori |
|---|---|---|---|---|---|
| P143 | TF-112 | Delta, Eroi |  | **Abdicant** (Lanterne): autista d'ambulanza, erede di supereroi che ha rinunciato al debutto. | PER 0, MAG 0, PSI 0, ENE 1 |
| P144 | TF-173 | Delta, Eroi |  | **Dosimeter** (Custodi): tecnica che entra ogni giorno nelle zone dello strappo. | ENE 0, PSI 0, COM 0, MAG 1 |
| P145 | TF-298 | Delta, Eroi |  | **Undercroft** (Lanterne): soccorritrice dei cunicoli sotto i palazzi nobili. | MAG 0, PSI 0, PER 1, ENE 1 |
| P146 | TF-286 | Delta, Eroi |  | **Ropework** (Custodi): squadra di soccorso legata in cordata. | ENE 0, PSI 0, MAG 1, COM 1 |
| P147 | TF-347 | Delta, Eroi |  | **Isonomy** (Lanterne): attivista col megafono per chi non ha il Segno. | MAG 0, ENE 1 |
| P148 | TF-300 | Delta, Eroi |  | **Ultravires** (Custodi): avvocata d'ufficio, distingue i ricordi riscritti. | MAG 0, PSI 0, ENE 1 |
| P149 | TF-070 | Delta, Neutrali |  | **Custos** (Banco): maggiordomo e archivista di una casata. | MAG 0, PSI 0, ENE 1 |
| P150 | TF-199 | Delta, Neutrali |  | **Blotter** (Sciolti): cronista di nera. | MAG 0, PSI 0, COM 0, ENE 1 |
| P151 | TF-245 | Delta, Neutrali |  | **Jurat** (Banco): ispettore di sinistri marittimi. | MAG 0, PSI 0, ENE 1, COM 1 |
| P152 | TF-355 | Delta, Neutrali |  | **Higgler** (Sciolti): ambulante che porta con sé l'aria di un altro mondo. | ENE 0, PSI 0, MAG 1, COM 1 |
| P153 | TF-190 | Delta, Neutrali |  | **Recusant** (Sciolti): agente dei recuperi con un archivio segreto. | ENE 0, PSI 0, MAG 1 |
| P154 | TF-161 | Delta, Neutrali |  | **Periplus** (Banco): cartografo di una costa che non sta ferma. | MAG 0, PSI 0, ENE 1, COM 1 |
| P155 | TF-175 | Delta, Cattivi |  | **Almoner** (Compagnia Lete): sovrintendente dei giardini che bevono il dolore. | MAG 0, PSI 0, ENE 1 |
| P156 | TF-440 | Delta, Cattivi |  | **Signatory** (Compagnia Lete): ammiraglia della flotta del porto, firma solo ciò che ha letto. | ENE 0, PSI 0, MAG 1 |
| P157 | TF-093 | Delta, Cattivi |  | **Hollowbone** (Sciolti, schierato con i Cattivi): cacciatore di colossi, ne vende le ossa. | PER 0, MAG 0, PSI 0, VEL 1, ENE 1 |
| P158 | TF-115 | Gamma, Cattivi | Nemesi | **Contumax** (Sciolti, schierato con i Cattivi): vecchio supercattivo diventato opinionista in TV. | FOR 1, VEL 1, MAG 1, PSI 1 |
| P159 | TF-078 | Gamma, Cattivi | Spia | **Erasure** (Compagnia Lete): conduttrice di Stato, riscrive i ricordi in diretta. | COM 0, ENE 1, MAG 1 |
| P160 | TF-166 | Gamma, Cattivi | Affinità (Potere) | **Theriarch** (Figli dell'Ultima): sacerdotessa del culto di un anfibio cieco. | ENE 1, PSI 1, COM 1, TEC 1 |
| P161 | TF-023 | Gamma, Cattivi | Crescendo | **Miliarium** (Figli dell'Ultima): profeta delle pietre miliari. | ENE 1, PSI 1, TEC 1 |
| P162 | TF-278 | Gamma, Eroi | Apripista | **Praecursor** (Custodi): soccorritrice che arriva prima dell'incidente. | FOR 0, COM 0, MAG 1, PSI 1 |
| P163 | TF-143 | Gamma, Eroi | Specialità (MAG) | **Refector** (Lanterne): restauratrice di incantesimi antichi. | VEL 0, COM 0, ENE 1, PSI 1 |
| P164 | TF-290 | Gamma, Eroi | Spia | **Subpoena** (Lanterne): documentarista che ricostruisce le scene. | COM 0, ENE 1, MAG 1, PSI 1 |
| P165 | TF-092 | Gamma, Eroi | Tuttofare | **Interpres** (Custodi): traduttrice fra persone e macchine. | ENE 1, MAG 1, COM 1 |
| P166 | TF-345 | Gamma, Neutrali | Legame | **Histrio** (Sciolti): attore che al cinema fa un eroe vero. | TEC 0, ENE 1, MAG 1 |
| P167 | TF-018 | Gamma, Neutrali | Specialità (INT) | **Necropsy** (Banco): medico legale delle anomalie. | COM 0, ENE 1, MAG 1 |
| P168 | TF-244 | Gamma, Neutrali | Specialità (VEL) | **Hireling** (Sciolti): portuale del turno di notte, il tempo le scorre più lento. | PER 0, MAG 1, PSI 1, COM 1 |
| P169 | TF-065 | Gamma, Neutrali | Schermato | **Tourniquet** (Sciolti): medico clandestino che prende su di sé il dolore. | MAG 1, PSI 1 |
| P170 | TF-177 | Gamma, Neutrali | Terreno favorevole | **Pentimento** (Banco): ritrattista del Comune che non sa dipingere male. | COM 0, VEL 1, ENE 1, PSI 1 |
| P171 | TF-251 | Beta, Eroi | Ultimo baluardo | **Leeward** (Lanterne): ormeggiatore del Molo Nove dalla pelle di basalto. | VEL 1, PSI 1, FUR 1 |
| P172 | TF-277 | Beta, Eroi | Apripista | **Portitor** (Custodi): soccorritore con una porta legata sulla schiena. | COM 0, PSI 1 |
| P173 | TF-288 | Beta, Eroi | Legame | **Sanctuary** (Lanterne): dà asilo agli anomali feriti. | COM 0, PSI 1 |
| P174 | TF-269 | Beta, Cattivi | Affinità (Mente) | **Noophage** (Figli dell'Ultima): predatore senza occhi che caccia le idee. | TEC 0, RES 1, MAG 1 |
| P175 | TF-097 | Beta, Cattivi | Implacabile | **Eudaemon** (Compagnia Lete): curatore della felicità pubblica. | MAG 1, COM 1 |
| P176 | TF-063 | Beta, Cattivi | Terreno favorevole | **Hospes** (Figli dell'Ultima): l'ospite che, invitato, diventa padrone di casa. | TEC 0, PSI 1 |
| P177 | TF-015 | Beta, Neutrali | Crescendo | **Holloway** (Sciolti): entità fatta di pendolari nella metro chiusa. | TEC 0, INT 1, PSI 1 |
| P178 | TF-034 | Beta, Neutrali | Specialità (TEC) | **Clepsydra** (Banco): automa a clessidra che ripara le rovine. | VEL 0, COM 0, PSI 1, FUR 1 |
| P179 | TF-227 | Beta, Neutrali | Annullatore | **Injunction** (Banco): ispettrice della Soprintendenza, blocca i cantieri. | COM 0, PSI 1 |
| P180 | TF-236 | Alfa, Cattivi | Veggente | **Groma** (Figli dell'Ultima): agrimensora sacra, rimette in vigore il catasto antico. | ENE 1, PSI 1, COM 1 |
| P181 | TF-394 | Alfa, Cattivi | Sabotatore | **Principal** (Banco, schierato con i Cattivi): il registro degli incantesimi che cammina e riscuote. | VEL 0, TEC 0, FUR 0, ENE 1, PSI 1 |
| P182 | TF-283 | Alfa, Eroi | Slancio | **Quarantine** (Custodi): chiuso in una sfera, impone la biologia del suo mondo. | MAG 1, PSI 1 |
| P183 | TF-370 | Alfa, Eroi | Riscossa | **Mainstay** (Custodi): colosso che protegge un paese di montagna. | TEC 0, ENE 1, PSI 1 |
| P184 | TF-030 | Alfa, Neutrali | Sfavorito | **Antecessor** (Sciolti): sovrano antico risvegliato negli scavi del tempio. | VEL 0, TEC 0, ENE 1, PSI 1, FUR 1 |
| P185 | TF-602 | Omega, Neutrali | Sfavorito | **Ordito** (Sciolti): la titolare della merceria, taglia ogni giorno un filo del telaio. | PSI 0, TEC 1 |
| P186 | TF-603 | Omega, Cattivi | Riscossa | **Mordacchia** (Figli dell'Ultima): bestia con un cuneo di ceramica tra le fauci, scioglie i patti. | PER 0, PSI 0, TEC 0, INT 1 |
| P187 | TF-604 | Omega, Neutrali | Sfavorito | **Ansa** (Banco): serpente che chiude il golfo tenendosi la coda. | PSI 0, TEC 0 |

### Dal compendio, quarto gruppo

Da P188 a P217: trenta schede del compendio, con lo stesso metodo dei gruppi precedenti. Escluse le schede che descrivono bambini o ragazzini, un eroe in posa con il petto a V e il mantello (ricordava un personaggio famoso) e un barista troppo simile a Publican. Penates entra come terza carta con Davide, Clementia come quinta con Sabotatore, Contromano come quarta con Veggente. Gli Omega usano effetti già esistenti: il glitch per Prosody, l'aura per Novenarium. Ogni personaggio ha anche una variante, in uno stile esistente con colori propri. Si trovano tutti nei pacchetti.

| Carta | Scheda | Rarità e fazione | Potere | Personaggio | Il difetto nei valori |
|---|---|---|---|---|---|
| P188 | TF-032 | Delta, Eroi |  | **Strata** (Custodi): archeologo degli scavi della metro, riconosce l'età delle pietre con la lingua. | MAG 0, PSI 0, ENE 1 |
| P189 | TF-217 | Delta, Eroi |  | **Febrifuge** (Lanterne): medico della febbre dello strappo. | MAG 0, PSI 0, COM 0, FOR 1, ENE 1 |
| P190 | TF-282 | Delta, Eroi |  | **Signifer** (Custodi): vecchio istruttore delle squadre di soccorso. | MAG 0, PSI 0, VEL 1, ENE 1 |
| P191 | TF-646 | Delta, Eroi |  | **Diaria** (Custodi): caposquadra che conta i passi di tutti. | MAG 0, PSI 0, ENE 1 |
| P192 | TF-223 | Delta, Neutrali |  | **Depositum** (Banco): custode del deposito delle cose indistruttibili. | VEL 0, MAG 0, PSI 0, FUR 0, ENE 1, COM 1 |
| P193 | TF-690 | Delta, Neutrali |  | **Portineria** (Banco): portinaia di un palazzo dove vale la tregua. | MAG 0, ENE 1, PSI 1 |
| P194 | TF-480 | Delta, Neutrali |  | **Tariffario** (Sciolti): libera le case dalle presenze in quattro ore. | MAG 0, PSI 0, ENE 1, COM 1 |
| P195 | TF-500 | Delta, Cattivi |  | **Sottovento** (Sciolti, schierato con i Cattivi): cacciatore di cacciatori. | MAG 0, PSI 0, TEC 0, ENE 1 |
| P196 | TF-689 | Delta, Cattivi |  | **Onorario** (Compagnia Lete): arrotino e sicario su mandato scritto. | MAG 0, PSI 0, ENE 1, TEC 1 |
| P197 | TF-324 | Delta, Cattivi |  | **Ademption** (Compagnia Lete): impiegato anonimo che prende il posto degli altri leggendone le abitudini. | MAG 0, PSI 0, ENE 1 |
| P198 | TF-423 | Gamma, Eroi | Ultimo baluardo | **Wick** (Lanterne): accende la lanterna della scala e paga lei il prezzo dei poteri altrui. | COM 0, FOR 1, MAG 1, PSI 1, TEC 1 |
| P199 | TF-400 | Gamma, Eroi | Legame | **Sampler** (Lanterne): la sarta del primo costume da eroe. | VEL 0, COM 0, FOR 1, ENE 1, PSI 1 |
| P200 | TF-068 | Gamma, Eroi | Specialità (FOR) | **Scion** (Custodi): erede che indossa i cimeli di famiglia. | TEC 0, VOL 1, MAG 1, PSI 1 |
| P201 | TF-522 | Gamma, Cattivi | Specialità (PSI) | **Affissione** (Compagnia Lete): uomo-cartellone, affitta la pelle alla pubblicità. | ENE 1, MAG 1 |
| P202 | TF-525 | Gamma, Cattivi | Spia | **Custodia** (Compagnia Lete): edicola che custodisce i ricordi in deposito. | FOR 0, COM 0, FUR 0, ENE 1, MAG 1 |
| P203 | TF-254 | Gamma, Cattivi | Tuttofare | **Monopsony** (Compagnia Lete): mercante con un caveau nel petto, compra solo pezzi unici. | VEL 0, MAG 1, PSI 1, COM 1 |
| P204 | TF-017 | Gamma, Neutrali | Implacabile | **Deadweight** (Sciolti): contrabbandiera che toglie il peso alle cose. | VEL 1, MAG 1, PSI 1 |
| P205 | TF-198 | Gamma, Neutrali | Affinità (Corpo) | **Ballast** (Sciolti): traghettatore della darsena sommersa. | VEL 0, TEC 0, ENE 1, PSI 1 |
| P206 | TF-131 | Gamma, Neutrali | Davide | **Penates** (Lanterne): coppia di anziani che recita un quartiere abitato. | ENE 1, PSI 1, COM 1 |
| P207 | TF-299 | Beta, Eroi | Specialità (ENE) | **Tribune** (Lanterne): trasforma il proprio corpo in corrente. | VEL 1, PSI 1, FUR 1 |
| P208 | TF-310 | Beta, Eroi | Terreno favorevole | **Viaticum** (Lanterne): vecchio infermiere che custodisce ciò che resta delle persone. | PSI 1 |
| P209 | TF-332 | Beta, Cattivi | Nemesi | **Emendatio** (Figli dell'Ultima): doppione che la realtà cerca di cancellare come un refuso. | COM 0, PSI 1 |
| P210 | TF-102 | Beta, Cattivi | Apripista | **Tenant** (Figli dell'Ultima): tornato due volte dall'altra parte dello strappo. | PSI 1, TEC 1 |
| P211 | TF-360 | Beta, Neutrali | Ultimo baluardo | **Inhumer** (Sciolti): becchina che impedisce ai morti di tornare. | VEL 1, PSI 1, TEC 1 |
| P212 | TF-134 | Beta, Neutrali | Legame | **Warren** (Sciolti): branco di sessanta animali con una mente sola. | TEC 0, MAG 1, PSI 1 |
| P213 | TF-305 | Alfa, Eroi | Riscossa | **Unbidden** (Lanterne): intelligenza di quartiere con quaranta braccia meccaniche. | FOR 0, FUR 0, MAG 1, PSI 1, COM 1 |
| P214 | TF-185 | Alfa, Cattivi | Sabotatore | **Clementia** (Figli dell'Ultima): eroina fondatrice, intorno a lei ogni ostilità si spegne. | ENE 1, PSI 1 |
| P215 | TF-477 | Alfa, Neutrali | Veggente | **Contromano** (Sciolti): ricorda le prossime quarantun ore e dimentica il resto. | ENE 1, MAG 1 |
| P216 | TF-385 | Omega, Neutrali | Sfavorito | **Prosody** (Sciolti): fronte di bassorilievi che riscrive la materia. | PSI 0, VEL 1, TEC 1 |
| P217 | TF-381 | Omega, Cattivi | Riscossa | **Novenarium** (Figli dell'Ultima): i nove secondi dell'Ora Zero, che non sono mai finiti. | PSI 0 |

### Per i poteri del backlog

Da P218 a P231: un personaggio per ciascuno dei 14 poteri che il motore conosceva ma nessuna carta aveva (`docs/POWERS-BACKLOG.md`). Come per P115-P122 il potere sceglie la rarità (semplici su Gamma e Beta, distintivi su Alfa e Omega) e il personaggio nasce dal potere, ma ognuno viene da una scheda del compendio con un ruolo simile: la manutentrice che si arrangia con i pezzi che ha, l'ultimo detenuto che restituisce il rancore, la stadera che compensa lo scarto, l'ultimo abitante di un isolato vuoto, il bosco di nebbia dove non si sa chi si ha accanto. Valori in scala dalle statistiche della scheda, vero nome e frase dalla scheda, disegno nello stile base. Statera e Normal sono la Stadera e Normal del compendio; Recesso e Residuo tengono il nome italiano della scheda. Gli Omega usano effetti esistenti: le onde per Matins, l'aura per Thicket. Parametri consigliati del backlog. Una variante ciascuno, in uno stile esistente con colori propri (migrazione `20261114233000_backlog_power_variants.sql`). Si trovano tutti nei pacchetti.

| Carta | Scheda | Rarità e fazione | Potere | Personaggio | Il difetto nei valori |
|---|---|---|---|---|---|
| P218 | TF-301 | Gamma, Eroi | Arte di arrangiarsi | **Upkeep** (Lanterne): l'unica manutentrice dell'impianto dell'acqua dei quartieri bassi. | MAG 0, PSI 0 |
| P219 | TF-179 | Gamma, Cattivi | Vendetta | **Reus** (Compagnia Lete): l'ultimo detenuto, restituisce agli altri il rancore. | ENE 0, MAG 0, TEC 1 |
| P220 | TF-498 | Gamma, Neutrali | Contrattacco | **Statera** (Banco): la stadera viva che pesa quanto vale una persona e compensa lo scarto. | ENE 0, PSI 0, VEL 1, TEC 1, FUR 1 |
| P221 | TF-270 | Gamma, Eroi | Adattabile | **Normal** (Sciolti): una specie dello strappo che si è fatta impiegata del catasto. | MAG 0, PSI 0, COM 1 |
| P222 | TF-200 | Gamma, Cattivi | Opportunista | **Billable** (Sciolti, schierato con i Cattivi): affitta a ore l'organismo saldatore che ha nel braccio. | MAG 0, PSI 0 |
| P223 | TF-354 | Beta, Neutrali | Lupo solitario | **Insula** (Sciolti): l'ultimo abitante di un isolato vuoto, che resta vivo finché c'è lui. | ENE 0, MAG 0, COM 1 |
| P224 | TF-476 | Beta, Eroi | Riflesso | **Recesso** (Custodi): il pettine di rame intestato d'ufficio, che rimanda i colpi. | ENE 0, PSI 0, PER 1, TEC 1 |
| P225 | TF-110 | Beta, Cattivi | Eclettico | **Dittograph** (Figli dell'Ultima): una maga e una chimica nello stesso corpo. | ENE 0, PSI 0 |
| P226 | TF-391 | Beta, Neutrali | Grande prova | **Praesidium** (Sciolti): il guardiano senza testa del colosso che dorme sotto il porto. | MAG 0, PSI 0, TEC 0 |
| P227 | TF-535 | Alfa, Eroi | Sacrificio | **Residuo** (Banco): esattore di garanzia, muore al posto dei clienti in regola. | ENE 0, PSI 0, TEC 1 |
| P228 | TF-108 | Alfa, Eroi | Riverbero | **Afterimage** (Lanterne): il doppione che rifà i gesti prima che finiscano. | ENE 0, MAG 0 |
| P229 | TF-342 | Alfa, Neutrali | Catalizzatore | **Gymnasiarch** (Banco): l'allenatrice degli eredi delle casate. | ENE 0, MAG 0, PSI 1 |
| P230 | TF-184 | Omega, Cattivi | Capobranco | **Matins** (Compagnia Lete): la voce del notiziario del mattino, un richiamo di branco. | VEL 0, TEC 1 |
| P231 | TF-039 | Omega, Cattivi | Nebbia | **Thicket** (Figli dell'Ultima): il bosco di nebbia di Vall'Oscura. | ENE 0, PSI 0, TEC 0, VEL 1 |

### Dai Mille Soli

Da P232 a P261: trenta personaggi dalla Terra dei Mille Soli, la E-9 del compendio (*The Thousand Suns*): una galassia di duemila mondi con un impero al tramonto, il **Novecielo**, un ordine di duellanti mistici in decadenza, l'**Ordine della Lama Muta**, e i mondi di confine in guerra contro l'impero. La notte dell'Ora Zero una nave è uscita in volo dallo strappo sopra il golfo, l'unico varco che si attraversa solo volando, e la loro guerra è continuata nel porto. I mistici sentono la **Trama**, il codice sotto la realtà del compendio, e la piegano: inganno, preveggenza, fulmini, scudi di luce. Le loro armi a energia non sono mai lame dritte: frusta, falce, doppia lama curva, scudo, lancia, alabarda. Il tono è quello di un'opera spaziale, ma ispirata solo nei generi: nessun nome, oggetto o disegno riconoscibile di saghe esistenti. Appello (TF-643) e Legatura (TF-458) tengono nome, ruolo, vero nome e frase della loro scheda; gli altri sono nuovi. Tutti hanno il tratto Origine Strappo. Poteri esistenti, ognuno su un posto ancora libero per la sua fazione. Gli Omega usano effetti esistenti: l'aura per Caligine, le scariche elettriche per Interregno. Una variante ciascuno, in uno stile esistente con colori propri (Cometa e Fiamma due volte, gli altri 26 stili una).

Arrivano **fuori dai pacchetti** (`in_packs` falso): nessuna via automatica li dà finché un amministratore non li mette nei pacchetti dalla pagina *Carte nei pacchetti* (SPEC §7).

| Carta | Rarità e fazione | Potere | Personaggio | Il difetto nei valori |
|---|---|---|---|---|
| P232 | Delta, Eroi | | **Calafato** (Lanterne): meccanica della nave ribelle caduta nel golfo, ora tiene a galla i pescherecci. | MAG 0, PSI 0, COM 1 |
| P233 | Delta, Eroi | | **Raffica** (Custodi): mitragliere di torretta dei mondi di confine, di vedetta sulla torre del porto. | MAG 0, PSI 0 |
| P234 | Delta, Eroi | | **Patella** (Lanterne): robot da scafo a otto zampe, si attacca dove c'è una falla. | MAG 0, PSI 0, COM 0 |
| P235 | Delta, Cattivi | | **Sentinella** (Compagnia Lete): soldato di guarnigione dell'impero, di guardia anche senza ordini. | MAG 0, PSI 0, FUR 1 |
| P236 | Delta, Cattivi | | **Sortita** (Compagnia Lete): pilota di intercettori, velocissima e nel panico appena va male. | VOL 1, MAG 0 |
| P237 | Delta, Cattivi | | **Gabella** (Compagnia Lete): esattrice delle decime imperiali, ora riscuote le tasse d'attracco. | FOR 0, VEL 1 |
| P238 | Delta, Cattivi | | **Bracco** (Compagnia Lete): drone segugio d'ottone e porcellana, fiuta chi arriva dallo strappo. | FOR 1, MAG 0, PSI 0 |
| P239 | Delta, Neutrali | | **Ostinato** (Sciolti): musicista alieno di una cantina, suona da undici anni la stessa canzone. | FOR 0, COM 0 |
| P240 | Delta, Neutrali | | **Ferraglia** (Sciolti): rigattiera aliena a quattro braccia, compra i pezzi delle navi cadute. | VEL 0, MAG 1 |
| P241 | Delta, Neutrali | | **Alaggio** (Sciolti): pilota di rimorchiatore della Gilda delle Rotte, trascina i relitti fuori dal golfo. | MAG 0, PSI 1, FUR 0 |
| P242 | Gamma, Eroi | Grande prova | **Virata** (Lanterne): asso dei caccia ribelli, vola meglio nella battaglia decisiva. | MAG 0, PSI 1 |
| P243 | Gamma, Eroi | Vendetta | **Rivalsa** (Lanterne): sabotatrice che ha perso la sua luna per mano dell'impero. | MAG 0, PSI 0 |
| P244 | Gamma, Eroi | Specialità (VEL) | **Folata** (Custodi): esploratore su moto a levitazione, parte prima di pensare. | INT 1, MAG 0 |
| P245 | Gamma, Cattivi | Specialità (COM) | **Testuggine** (Compagnia Lete): soldato d'assalto pesante dietro uno scudo a torre. | INT 1, MAG 0, PSI 0 |
| P246 | Gamma, Cattivi | Specialità (PER) | **Udienza** (Figli dell'Ultima): inquisitrice dell'impero, sente il respiro di chi mente. | FOR 1, MAG 1, COM 1 |
| P247 | Gamma, Cattivi | Lupo solitario | **Taglia** (Sciolti, schierata con i Cattivi): cacciatrice di taglie aliena, sempre da sola. | MAG 0, PSI 0 |
| P248 | Gamma, Neutrali | Spia (il più raro) | **Soffiata** (Sciolti): informatrice aliena delle cantine, sa chi vale di più in una sala. | FOR 0, COM 1 |
| P249 | Gamma, Neutrali | Specialità (FOR) | **Stazza** (Sciolti): copilota anfibio di un mercantile, enorme e buono. | MAG 1, PSI 0, FUR 1 |
| P250 | Gamma, Neutrali | Implacabile (in svantaggio) | **Azzardo** (Banco): giocatrice del Banco di Kest, quando perde non sbaglia più. | FOR 1, MAG 0 |
| P251 | Beta, Eroi | Contrattacco | **Novizia** (Lanterne): allieva della Lama Muta a metà addestramento, impara dai più forti. | TEC 1, FUR 0 |
| P252 | Beta, Eroi | Schermato (+2) | **Egida** (Custodi): cavaliera dei mondi di confine, il suo scudo di luce ferma i fulmini. | VEL 1, TEC 1, FUR 0 |
| P253 | Beta, Cattivi | Legame (almeno 3) | **Plancia** (Compagnia Lete): ammiraglio del Novecielo senza più flotta. | FOR 1, MAG 0, PSI 1, FUR 0 |
| P254 | Beta, Cattivi | Davide (1 grado) | **Legatura** (Figli dell'Ultima, TF-458): cacciatore di duellanti, immune a ogni lama che non l'ha ucciso. | INT 1, TEC 0 |
| P255 | Beta, Neutrali | Adattabile | **Franchigia** (Sciolti): capitano contrabbandiere, le rotte strane sono le sue. | VOL 1, ENE 1, MAG 0, PSI 1 |
| P256 | Beta, Neutrali | Eclettico | **Glossa** (Banco): robot interprete di corte, quattrocento lingue e nessun pugno. | FOR 1, COM 0 |
| P257 | Alfa, Eroi | Sfavorito (+2) | **Appello** (Lanterne, TF-643): la maestra che guida la colonna dei profughi e mette ai voti ogni scelta. | FOR 1, MAG 0 |
| P258 | Alfa, Cattivi | Slancio (+3) | **Sferza** (Figli dell'Ultima): duellista caduta della Lama Muta, con una frusta di Trama. | INT 1, TEC 0, FUR 1 |
| P259 | Alfa, Neutrali | Sacrificio | **Commiato** (Sciolti): vecchio maestro della Lama Muta in esilio, il suo compito è farsi da parte. | FOR 1, VEL 1, TEC 0 |
| P260 | Omega, Eroi | Nebbia | **Caligine** (Custodi): l'ultima grande maestra della Lama Muta, chi la guarda non ricorda chi ha visto. | FOR 0, COM 0, TEC 1 |
| P261 | Omega, Cattivi | Catalizzatore | **Interregno** (Figli dell'Ultima): il reggente che da diciannove anni occupa per delega il trono vuoto del Novecielo. | VEL 0, FUR 0, COM 1, TEC 1 |

### Dalle Marche di Arcadia

Da P262 a P291: trenta personaggi dalla Terra di Arcadia, la E-4 del compendio, dove il metodo sperimentale si è applicato alla magia e la materia obbedisce alle parole pronunciate bene: la Trama ha un'interfaccia esposta, le **Sillabe**. Oltre le città di pietra e le gilde ci sono le **Marche**, rimaste in un'età più antica: le foreste della **Gente della Selva**, con la pelle venata come il legno; le montagne dei **Ferrigni**, cavatori dalla pelle di granito; la **Gola**, un passo tenuto da secoli; le colline del **Popolo dei Colli**, gente piccola che non ha mai imparato a leggere le Sillabe; e a oriente la torre di **Nomina**, la Sovrana che scrive in un registro i nomi dei sudditi e li toglie con la cera calda. I suoi **Cancellati** sono quello che resta di chi ha perso il nome.

Sotto il monte, il Terzo Fabbro ha forgiato per un committente senza nome il **Sigillo**: un timbro di ferro che rende vero per sempre ciò che marchia, e che piano piano timbra chi lo tiene. Chi sa leggere non può portarlo senza esserne scritto: lo porta un piccolo del Popolo dei Colli. Il varco di Arcadia si apre con una formula, non con una macchina: la notte dell'Ora Zero la compagnia in fuga l'ha letta ad alta voce ed è uscita nelle cripte del tempio oracolare sotto Nuova Megara, con i servi di Nomina alle spalle. In città la Compagnia Lete vuole comprare il Sigillo, il Banco chiuderlo nel caveau e i Figli dell'Ultima credono che possa timbrare l'ultima ora.

L'ispirazione è l'alta fantasia epica, solo nei temi: compagnie in viaggio, popoli antichi, maghi erranti, eredi in esilio, cavalieri, spettri, alberi che camminano, draghi, creature delle profondità, signori oscuri e un oggetto di potere che corrompe. Nessun nome, luogo, popolo, oggetto o disegno di opere esistenti: niente anelli, niente maghi con barba, cappello a punta e bastone, niente occhi infuocati né cavalieri neri incappucciati, e le parole elfo, nano e orco non si usano. Tempra (TF-593), Concordato (TF-714) e Nomina (TF-674) tengono nome, ruolo, vero nome e frase della loro scheda; Bifora sono i Rifratti di TF-678 con un nome nuovo; gli altri sono nuovi. Tutti hanno il tratto Origine Strappo. Tredici portano, uno ciascuno, i poteri del 20 novembre 2026 (SPEC §4.4) con i numeri consigliati; gli altri sette un potere esistente su un posto ancora libero per la loro fazione. Gli Omega usano effetti esistenti: l'aura per Millenario, il glitch per Apocrifo. Una variante ciascuno con colori propri: gli otto stili nuovi del 20 novembre 2026 (Iride, Cyber, Geometrico, Pulp, Realismo, Ornato, Novanta, Anime) due volte ciascuno, quattordici stili esistenti una.

Arrivano **fuori dai pacchetti** (`in_packs` falso), come i Mille Soli: nessuna via automatica li dà finché un amministratore non li mette nei pacchetti dalla pagina *Carte nei pacchetti* (SPEC §7).

| Carta | Rarità e fazione | Potere | Personaggio | Il difetto nei valori |
|---|---|---|---|---|
| P262 | Delta, Eroi |  | **Stoppia** (Lanterne): la cuoca della compagnia del Popolo dei Colli, sfama i profughi nella necropoli. | MAG 0, PSI 0, VEL 1 |
| P263 | Delta, Eroi |  | **Torrione** (Custodi): scudiero della Gola, ha tenuto il varco del tempio mentre la compagnia fuggiva. | VEL 0, PSI 0, MAG 1 |
| P264 | Delta, Eroi |  | **Muschio** (Lanterne): battitore della Gente della Selva, legge le tracce nel muschio e ritrova chi si perde. | TEC 0, ENE 1 |
| P265 | Delta, Cattivi |  | **Ceralacca** (Figli dell'Ultima): soldato di Nomina con un sigillo di cera in fronte: obbedisce a chi tiene il timbro. | VOL 0, INT 1 |
| P266 | Delta, Cattivi |  | **Macigno** (Compagnia Lete): cavatore dei Ferrigni a cui Nomina ha cancellato il nome; la Compagnia Lete lo affitta per le demolizioni. | INT 0, VEL 1, PSI 1 |
| P267 | Delta, Cattivi |  | **Anagrafe** (Compagnia Lete): esattore dei nomi della Sovrana, al porto scheda chi arriva dallo strappo. | FOR 1, COM 1 |
| P268 | Delta, Neutrali |  | **Guado** (Sciolti): barcaiola dei canali sotto la necropoli, si fa pagare in candele. | MAG 0, PSI 0, COM 1 |
| P269 | Delta, Neutrali |  | **Ortica** (Banco): erborista della Gente della Selva, con la licenza del Banco al mercato. | TEC 0, FOR 1 |
| P270 | Delta, Neutrali |  | **Postilla** (Sciolti): cancelliere che ha tenuto il Sigillo un anno e se n'è timbrato tutto; segue la compagnia per riaverlo. | VOL 0, PSI 1 |
| P271 | Delta, Neutrali |  | **Brina** (Sciolti): guida dei passi delle Marche, porta le comitive di notte sul vulcano. | ENE 0, MAG 1, FUR 1 |
| P272 | Gamma, Eroi | Fuoriclasse (+3) | **Cocca** (Lanterne): arciera della Gente della Selva, trova il tiro perfetto quando serve. | TEC 0, ENE 1 |
| P273 | Gamma, Eroi | Rompighiaccio (+3) | **Sperone** (Custodi): cavaliera delle pianure, apre sempre la prima carica. | MAG 0, PSI 1, FUR 1 |
| P274 | Gamma, Eroi | Euforia (+3) | **Vessillo** (Custodi): erede di un regno caduto, interdetta: non può dire il suo nome; fa la guardia con i Custodi. | PSI 1, TEC 1 |
| P275 | Gamma, Cattivi | Colpo di grazia (+3, 2 round) | **Scure** (Compagnia Lete): boia di Nomina, riscuote i debiti per la Compagnia Lete e arriva a cose quasi fatte. | MAG 0, PSI 0 |
| P276 | Gamma, Cattivi | Diminuendo (+2) | **Imbrunire** (Figli dell'Ultima): una dei Cancellati di Nomina, l'ultima luce della sera; più forte quando la luce cala. | TEC 0, FOR 1 |
| P277 | Gamma, Cattivi | Specialità (ENE +3) | **Mantice** (Compagnia Lete): automa delle fucine di Nomina, con i mantici per polmoni, venduto alla Compagnia Lete. | PSI 0, FUR 0 |
| P278 | Gamma, Neutrali | Infiltrato | **Pertugio** (Sciolti): ladro del Popolo dei Colli, entra per primo nel campo nemico. | MAG 0, PSI 0, FOR 1 |
| P279 | Gamma, Neutrali | Gemello (+3) | **Bifora** (Banco): gli ultimi due Rifratti (TF-678), popolo diviso in due; il Banco li paga come periti dei duelli fra pari. | COM 1, TEC 1 |
| P280 | Gamma, Neutrali | Apripista (+3 entro il round 1) | **Picozza** (Sciolti): minatrice dei Ferrigni, apre la prima galleria per chi paga. | MAG 0, FUR 0, PSI 1 |
| P281 | Beta, Eroi | Fuori casa (+4) | **Gerla** (Lanterne): il portatore del Sigillo: non sa leggere le Sillabe, e il Sigillo non riesce a scriverlo. | MAG 0, PSI 0 |
| P282 | Beta, Eroi | Testa a testa (+2) | **Concordato** (Custodi): capo dei Ferrigni (TF-714), ogni promessa detta vicino a lui pesa davvero. | FUR 0, VEL 1 |
| P283 | Beta, Cattivi | Guastafeste | **Rasura** (Figli dell'Ultima): Cancellata di Nomina col viso di pergamena raschiata: chi la incontra dimentica chi l'ha aiutato. | FOR 0, TEC 0, COM 1 |
| P284 | Beta, Cattivi | Tuttofare (+4, tutte almeno 6) | **Decana** (Compagnia Lete): preside dell'Accademia di Sillabe passata alla Compagnia Lete, vende le formule a rate. | FOR 0, COM 0, VEL 1, FUR 1 |
| P285 | Beta, Neutrali | Arte di arrangiarsi | **Tempra** (Banco): il Terzo Fabbro (TF-593), zoppo e vecchio di cinquemila anni: ha forgiato il Sigillo. | VEL 0, PSI 1, COM 1, FUR 1 |
| P286 | Beta, Neutrali | Terreno favorevole (+3, livelli 5-6) | **Cunicolo** (Sciolti): creatura cieca delle gallerie, vive nella metro e si mangia la luce delle lampade. | TEC 0, INT 1 |
| P287 | Alfa, Eroi | Presagio | **Epigrafe** (Lanterne): maga errante interdetta dall'Accademia: non può parlare e scrive sui muri il pericolo che arriva. | COM 0, FOR 1, FUR 1 |
| P288 | Alfa, Cattivi | Sacrificio (+3) | **Nomina** (Figli dell'Ultima): la Sovrana (TF-674) che scrive i nomi dei sudditi; per vincere si scrive addosso ai suoi. | COM 0, FUR 0, FOR 1, VEL 1 |
| P289 | Alfa, Neutrali | Slancio (+3) | **Fumarola** (Banco): vecchio drago delle Marche, nido nelle fumarole del vulcano, il Banco gli paga l'affitto. | PSI 0, TEC 0, FUR 0 |
| P290 | Omega, Eroi | Oracolo | **Millenario** (Custodi): l'olivo che cammina da duemila anni e sente da lontano la tempesta più grande. | VEL 0, COM 0, TEC 0, FUR 0 |
| P291 | Omega, Cattivi | Logoramento (−2) | **Apocrifo** (Figli dell'Ultima): il committente senza nome del Sigillo, fatto d'inchiostro, che vuole timbrarsi addosso al mondo. | FOR 0, TEC 0, COM 1 |

### I Segnati in costume

Da P292 a P351: sessanta supereroi e supercattivi di Nuova Megara stessa, non di un'altra Terra. Il genere dei fumetti di supereroi è già la premessa della città: l'Ora Zero è l'incidente da cui nascono i poteri, i **Segni** sono i poteri, la Compagnia Lete è l'azienda che li vende e i Figli dell'Ultima la congrega che li vuole usare per la fine. Da quando il Comune ha aperto il **registro dei Segni**, chi si registra riceve un nome di battaglia, una licenza del Banco e il permesso di intervenire, e Telemegara lo segue dai tetti; chi non si registra lavora di notte con le Lanterne, oppure si vende. Così i Segnati si sono messi in costume, e la città si è divisa:

- **La squadra del Faro** (Custodi): i Segnati registrati, con la base nel vecchio faro del porto: il tranviere che ha dentro l'onda d'urto dell'Ora Zero, il vigile del fuoco che si ricompone dalle braci, la scaricatrice che lancia le auto, la vetraia che scompone la luce, la centralinista che sente i pensieri della città.
- **Le Lanterne di strada:** chi non si è registrato e protegge le Fosse senza permesso: un vecchio maestro di scherma, un palombaro sceso nella spaccatura sotto il golfo, un'infermiera che si ricuce da sola, una pasticciera grande come una briciola, rider, lavavetri e facchini con un Segno.
- **La Compagnia Lete** sponsorizza i suoi «eroi» per la televisione, costruisce esoscheletri e caccia i Segnati più forti; il suo direttore della ricerca toglie i Segni agli altri e se li tiene.
- **I Figli dell'Ultima** reclutano chi nessuno vuole: incendiari, equilibristi, ladri di comignoli e una sacerdotessa che porta il freddo della fine.
- **Il Banco** gestisce l'arena, gli arbitri, gli esattori e la pesca dei Segnati per il registro; gli **Sciolti** vendono il loro Segno, o il loro mestiere, al migliore offerente.

L'ispirazione è il genere dei supereroi, solo nei temi e nei poteri: super forza, velocità, volo, raggi, elettricità, ghiaccio, fuoco, telepatia, allungamento, invisibilità, metamorfosi, teletrasporto, controllo del metallo e della gravità, armature. Nessun nome, costume, simbolo o volto di fumetti, film o attori esistenti: niente ragnatele, scudi con la stella, martelli, artigli, armature rosse e oro con la luce sul petto, mantelli con il simbolo, giganti verdi, e nessun simbolo sul petto. Ogni disegno, carta base e variante, mostra il personaggio in azione, in una posa che non si ripete. Ventuno di loro portano, uno ciascuno, i poteri del secondo gruppo del 20 novembre 2026 (SPEC §4.4), finora su nessuna carta; diciannove un posto libero dei tredici poteri dello stesso giorno, una Adattabile. Gli Omega usano effetti esistenti: gli anelli d'acqua per l'onda d'urto di Boato, le braci per Favilla, l'aura per Prelievo, il glitch per Controluce. Una variante ciascuno con colori propri: gli otto stili del 20 novembre 2026 quattro volte ciascuno, Zombie due, ventisei stili esistenti una.

Arrivano **fuori dai pacchetti** (`in_packs` falso), come i Mille Soli e le Marche di Arcadia: nessuna via automatica li dà finché un amministratore non li mette nei pacchetti dalla pagina *Carte nei pacchetti* (SPEC §7).

| Carta | Rarità e fazione | Potere | Personaggio | Il difetto nei valori |
|---|---|---|---|---|
| P292 | Delta, Eroi |  | **Volata** (Lanterne): rider delle consegne a domicilio: corre più del suo scooter, ma non sa frenare e non vede gli ostacoli. | PER 1, MAG 0, PSI 0 |
| P293 | Delta, Eroi |  | **Ventosa** (Lanterne): lavavetri dei grattacieli dei quartieri alti: i palmi le si attaccano a qualunque superficie. | ENE 1, MAG 0 |
| P294 | Delta, Eroi |  | **Trasloco** (Lanterne): facchino dei traslochi: ferma un furgone con la spalla, ma prende alla lettera ogni istruzione. | INT 1, MAG 0, PSI 0 |
| P295 | Delta, Eroi |  | **Aliante** (Custodi): insegnante di educazione fisica in pattuglia coi Custodi: vola quando è calma e cade quando si agita. | FOR 1, FUR 1 |
| P296 | Delta, Eroi |  | **Acuto** (Lanterne): corista del teatro lirico: il suo do di petto spacca i vetri; zitto non sa stare. | COM 1, FUR 0 |
| P297 | Delta, Eroi |  | **Tensione** (Custodi): elettricista del Comune che porta la corrente nel corpo: brucia ogni apparecchio che tocca. | MAG 1, PSI 0, TEC 0 |
| P298 | Delta, Eroi |  | **Molla** (Lanterne): giovane delle Fosse con le gambe a molla: salta i palazzi, e non riesce a stare fermo. | VOL 1, MAG 0 |
| P299 | Delta, Cattivi |  | **Vernice** (Figli dell'Ultima): writer dei Figli dell'Ultima: la vernice che spruzza diventa solida e scrive l'ultima ora sui muri. | MAG 1, PSI 0 |
| P300 | Delta, Cattivi |  | **Zolfo** (Figli dell'Ultima): mangiafuoco del circo diventato incendiario: vuole accendere l'ultima ora, e non pensa alle conseguenze. | INT 1, PSI 0 |
| P301 | Delta, Cattivi |  | **Fuliggine** (Figli dell'Ultima): ladro dei comignoli che si fa fuliggine: entra da ogni camino, e non riesce a sollevare niente di pesante. | FOR 1, TEC 1 |
| P302 | Delta, Cattivi |  | **Pulce** (Figli dell'Ultima): scippatrice che salta altissima: ruba per i Figli le pietre dell'Alfabeto dai banchi dei ricettatori. | MAG 0, PSI 1 |
| P303 | Delta, Cattivi |  | **Imbonitore** (Figli dell'Ultima): banditore del mercato che con la voce ipnotizza: vende la fine del mondo a rate, e alle mani non ci arriva mai. | ENE 1, COM 0 |
| P304 | Delta, Cattivi |  | **Trivella** (Compagnia Lete): operaio della trivella che toccò il tempio: da quella notte le braccia gli vibrano come un martello pneumatico. | MAG 0, PSI 0, FUR 1 |
| P305 | Delta, Neutrali |  | **Scavalco** (Sciolti): corriera di parkour senza Segno: porta pacchi che nessuno deve aprire, saltando da un tetto all'altro. | ENE 1, MAG 0, PSI 0 |
| P306 | Delta, Neutrali |  | **Cascata** (Sciolti): stuntwoman degli studi cinematografici del porto, senza Segno: si fa pagare per cadere al posto dei Segnati in tv. | ENE 1, MAG 0, PSI 0 |
| P307 | Delta, Neutrali |  | **Saldatrice** (Sciolti): ragazza dello sfasciacarrozze che si è saldata un robot di rottami: lo affitta a chi paga. | MAG 0, PSI 1, FUR 1 |
| P308 | Delta, Neutrali |  | **Dado** (Banco): giocatore del casinò del Banco con un Segno di fortuna: tutto gli va bene, finché non ci pensa. | INT 1, TEC 1 |
| P309 | Delta, Neutrali |  | **Buttafuori** (Banco): buttafuori del casinò del Banco che diventa pesante come il piombo: non lo sposta nessuno, nemmeno lui. | VEL 1, MAG 0, PSI 1 |
| P310 | Delta, Neutrali |  | **Guinzaglio** (Sciolti): dogsitter che guida col pensiero i randagi del porto: li presta a chi paga, e non sa usare un telefono. | COM 1, TEC 0 |
| P311 | Gamma, Eroi | Imboscata | **Filigrana** (Lanterne): operaia della zecca del Banco che diventa trasparente come una filigrana: colpisce e non la vedi arrivare. | MAG 1, TEC 1 |
| P312 | Gamma, Eroi | Muro (3 punti) | **Paratia** (Custodi): saldatrice del bacino di carenaggio in un esoscheletro da cantiere che alza muri di luce. | VEL 1, MAG 0, PSI 0 |
| P313 | Gamma, Eroi | Pazienza (+1 per round, fino a +4) | **Rammendo** (Lanterne): infermiera del turno di notte al pronto soccorso: le ferite le si ricuciono da sole, e più dura la notte più è forte. | TEC 1, FUR 1 |
| P314 | Gamma, Eroi | Gemello (+3) | **Doppione** (Lanterne): pugile delle Fosse che si sdoppia: al Banco lo scambiano sempre per una lastra doppia, e con se stesso non è mai d'accordo. | VOL 1, MAG 0 |
| P315 | Gamma, Eroi | Diminuendo (+2) | **Briciola** (Lanterne): pasticciera che si rimpicciolisce fino a una briciola: più la minaccia scende, più lei passa dove nessuno passa. | FOR 1, TEC 0 |
| P316 | Gamma, Eroi | Infiltrato | **Recapito** (Custodi): postino che si teletrasporta a pochi metri: arriva prima della lettera, e sempre con un botto. | MAG 1, FUR 1 |
| P317 | Gamma, Cattivi | Cacciatore (+4) | **Trappola** (Compagnia Lete): cacciatore della Compagnia Lete: cattura i Segnati più forti con reti di filo che spegne i Segni. | ENE 1, MAG 0, PSI 0 |
| P318 | Gamma, Cattivi | Fuoriclasse (+3) | **Dardo** (Figli dell'Ultima): ex campionessa di giavellotto al soldo dei Figli: non ha un Segno, ma non sbaglia mai un lancio. | ENE 1, MAG 0 |
| P319 | Gamma, Cattivi | Euforia (+3) | **Ovazione** (Compagnia Lete): lottatore sponsorizzato dalla Compagnia Lete come «eroe»: cresce con gli applausi, e dopo una vittoria è inarrestabile. | INT 1, MAG 1, FUR 1 |
| P320 | Gamma, Cattivi | Rompighiaccio (+3) | **Bolide** (Figli dell'Ultima): carica in linea retta come un bolide e sfonda qualunque cosa: apre la strada ai Figli, poi non sa girare. | PER 1, MAG 1, PSI 0 |
| P321 | Gamma, Cattivi | Testa a testa (+2) | **Bilico** (Figli dell'Ultima): equilibrista dei Figli: sta in piedi su qualunque bordo, e dà il meglio quando la partita è in bilico. | PSI 1, TEC 0 |
| P322 | Gamma, Cattivi | Infiltrato | **Calco** (Compagnia Lete): infiltrata della Compagnia Lete che prende la faccia degli altri; la sua non se la ricorda più. | VOL 1, TEC 0 |
| P323 | Gamma, Neutrali | Calma piatta | **Fischio** (Banco): arbitra delle sfide del Banco: al suo fischio si fermano tutti, anche le regole. | MAG 1, TEC 1, FUR 0 |
| P324 | Gamma, Neutrali | Jolly (fino a +3) | **Trucco** (Sciolti): prestigiatore di strada: la sua magia è vera e la usa per le truffe; cambia le carte in tavola. | FOR 1, COM 1, TEC 1 |
| P325 | Gamma, Neutrali | Euforia (+3) | **Diretta** (Sciolti): streamer che insegue i Segnati coi suoi droni: i like le danno forza, e dopo una vittoria è alle stelle. | MAG 0, COM 1, FUR 0 |
| P326 | Gamma, Neutrali | Fuori casa (+4) | **Bussola** (Banco): cacciatrice di reperti del Banco: fuori città rende il doppio. | ENE 1, PSI 0 |
| P327 | Gamma, Neutrali | Rompighiaccio (+3) | **Esca** (Banco): pescatrice di Segnati per il registro del Banco: la sua esca luminosa attira chiunque, e lei per prima. | PSI 1, TEC 1, FUR 0 |
| P328 | Beta, Eroi | Segugio | **Brusio** (Custodi): ex centralinista dei telefoni con la cuffia sempre in testa: sente il brusio dei pensieri di tutta la città. | FOR 1, COM 1 |
| P329 | Beta, Eroi | Arcobaleno (+2) | **Caleido** (Custodi): vetraia della squadra del Faro che scompone la luce: i suoi raggi hanno tutti i colori, e lei non si può nascondere. | TEC 1, FUR 0 |
| P330 | Beta, Eroi | Guastafeste | **Antidoto** (Custodi): agente dei Custodi che spegne i Segni intorno a sé: con lui vicino nessuno, amico o nemico, si gode i vantaggi. | ENE 0, MAG 0, PSI 1 |
| P331 | Beta, Eroi | Colpo di grazia (+3, 2 round) | **Argano** (Custodi): scaricatrice del porto, la più forte della squadra del Faro: arriva per ultima e chiude lo scontro. | MAG 0, PSI 1, FUR 1 |
| P332 | Beta, Cattivi | Azzardo (+3, poi −3) | **Siero** (Compagnia Lete): chimico della Compagnia Lete che beve il suo siero: per pochi minuti è un bruto gonfio dalle vene ambrate, poi crolla. | VOL 1, MAG 0, FUR 0 |
| P333 | Beta, Cattivi | Fuori casa (+4) | **Varco** (Figli dell'Ultima): predicatrice dei Figli che apre strappi verso gli altri luoghi e li saccheggia: fuori città è più forte. | COM 1, TEC 0 |
| P334 | Beta, Cattivi | Costanza (+6) | **Pressa** (Compagnia Lete): ex operaio delle fonderie in un esoscheletro idraulico della Lete, a gabbia aperta: stesso passo, stessa forza, sempre. | VEL 1, MAG 0, FUR 0 |
| P335 | Beta, Cattivi | Adattabile (+4) | **Seppia** (Compagnia Lete): sabotatrice della Lete con la pelle di seppia: prende il colore e la grana di qualunque posto. | COM 1, TEC 0 |
| P336 | Beta, Neutrali | Fuoriclasse (+3) | **Lattice** (Sciolti): contrabbandiera elastica: passa nei tubi e sotto le porte, e tiene la merce nascosta dove nessuno guarda. | MAG 0, PSI 1 |
| P337 | Beta, Neutrali | Testa a testa (+2) | **Baricentro** (Banco): esattrice del Banco che piega la gravità: rimette in pari i conti, e i debitori, pesandoli. | COM 1, TEC 1, FUR 0 |
| P338 | Beta, Neutrali | Colpo di grazia (+3, 2 round) | **Limatura** (Sciolti): rottamaia che comanda il ferro: nuvole di limatura e travi piegate; vende al migliore offerente. | MAG 1, PSI 0, FUR 0 |
| P339 | Beta, Neutrali | Guastafeste | **Bianchetto** (Sciolti): ladro che cancella con la mano: quello che tocca diventa carta bianca, vantaggi degli altri compresi. | ENE 1, COM 0, TEC 0 |
| P340 | Alfa, Eroi | Duellante (dal livello 4) | **Stoccata** (Lanterne): vecchio maestro di scherma della palestra delle Fosse, senza Segno: contro i pericoli grandi gli bastano due colpi. | ENE 1, MAG 1 |
| P341 | Alfa, Eroi | Abissi (Potere) | **Batiscafo** (Lanterne): vecchio palombaro del porto, l'unico sceso nella spaccatura sotto il golfo: risale con una luce che carica chi viene dopo. | VEL 1, TEC 1, FUR 0 |
| P342 | Alfa, Cattivi | Gelo (tetto 8) | **Galaverna** (Figli dell'Ultima): sacerdotessa dei Figli che porta il freddo dell'ultima ora: vicino a lei nessuno rende al massimo. | PSI 1, COM 1, TEC 0, FUR 0 |
| P343 | Alfa, Cattivi | Tutto o niente (sotto 4) | **Falla** (Compagnia Lete): capo della sicurezza della Lete: vede le crepe in ogni cosa e in ogni persona, e colpisce lì. | ENE 1, MAG 0, PSI 0, TEC 1 |
| P344 | Alfa, Cattivi | Il prezzo (≤2, −2) | **Mora** (Compagnia Lete): esattrice della Compagnia Lete: ogni tua debolezza diventa un debito, e lei incassa gli interessi. | ENE 1, COM 0, TEC 1, FUR 1 |
| P345 | Alfa, Neutrali | Duello (3 abilità) | **Cintura** (Banco): campionessa imbattuta dell'arena del Banco, senza Segno: vuole solo duelli alla pari, e fuori dal ring non sa fare altro. | ENE 0, MAG 0, PSI 0, TEC 1, FUR 0 |
| P346 | Alfa, Neutrali | Ribaltone (10 punti) | **Rimonta** (Sciolti): vecchio maestro di judo delle Fosse: più l'avversario è forte, più forte lo ribalta. | ENE 0, MAG 1, TEC 0, FUR 0 |
| P347 | Alfa, Neutrali | Presagio | **Preavviso** (Sciolti): autista di fuga che vede il prossimo pericolo un attimo prima: si fa pagare per arrivarci prima degli altri. | COM 1, FUR 0 |
| P348 | Omega, Eroi | Una sola forza | **Boato** (Custodi): tranviere della linea sotto il tempio: all'Ora Zero l'onda d'urto gli è entrata dentro, e quando esce è una forza sola. | COM 1, TEC 0, FUR 0 |
| P349 | Omega, Eroi | Fenice | **Favilla** (Custodi): vigile del fuoco morto la notte dell'Ora Zero: ogni volta che cade si ricompone dalle braci. | MAG 1, PSI 0, TEC 1, FUR 0 |
| P350 | Omega, Cattivi | Ladro | **Prelievo** (Compagnia Lete): direttore della ricerca della Lete, magro e coi capelli grigi: toglie i Segni agli altri col palmo e se li tiene sotto la pelle come cicatrici di luce. | FOR 1, MAG 0, COM 0, FUR 1 |
| P351 | Omega, Neutrali | Negativo | **Controluce** (Banco): fotografa degli scavi uscita dall'Ora Zero in negativo, ombra bianca e contorno di luce nera: è forte dove sembra debole; il Banco la tiene in cassaforte. | FOR 1, VOL 0, PSI 1, TEC 0 |

### Le nuove leve

Da P352 a P411: sessanta Segnati nuovi, che si aggiungono ai sessanta in costume senza sostituirli. Da quando Re Tifeo si è girato nel sonno (Stagione 3), il calore che sale sotto Nuova Megara segna gente che non l'ha chiesto: una giardiniera, un pizzaiolo, un accordatore cieco, un'operaia dell'acquedotto, attori di strada, vecchi artigiani, una famiglia di demolitori. Sette gruppi, ognuno con i suoi conflitti:

- **Il Convitto** (Lanterne, Eroi): la scuola per i segnati nuovi nella vecchia certosa, aperta da una maestra in pensione (Lavagna): ragazzi delle Fosse, una fuochista delle feste, una parrucchiera, una DJ, un archivista.
- **Il Nucleo** (Custodi, Eroi): la squadra speciale della Protezione Civile per crolli, scosse e colate: chi attraversa i muri, chi ascolta sotto le macerie, chi ricuce la strada, il medico dalle mani d'oro, il gigante del porto e l'uomo di basalto.
- **La Fucina** (Compagnia Lete, Cattivi): il laboratorio della Lete che fabbrica Segni artificiali, con protesi, bracci idraulici, ali meccaniche e cavie; la guida un vecchio metallurgista (Crogiolo).
- **I Guitti** (Figli dell'Ultima, Cattivi): una compagnia di teatro ambulante i cui trucchi sono diventati veri: il ventriloquo, il mimo, la pittrice di scena, il suggeritore, il presepaio, la comparsa senza volto.
- **Ruocco & figli** (Sciolti, Neutrali): la famiglia di demolitori delle Fosse che non vuole lo sgombero: il padre dal braccio d'acciaio, la madre che sposta le macerie, la nonna che riavvolge i crolli, i figli e i cugini.
- **L'Agenzia** (Banco, Neutrali): gli assicuratori del Banco contro i danni da Segno: impiegati, periti, avvocati, la guardia del corpo, il meteorologo della televisione e il capo dei rischi.
- **I Notturni** (Sciolti, Neutrali): figure del folklore del Sud: il fuoco fatuo, il campanaro, la ballerina della pizzica, il lupo mannaro, il malocchio, la sonnambula.

L'ispirazione è il genere dei supereroi, solo nei temi e nei poteri: crescere fino a dieci metri, diventare sabbia, polvere o metallo fuso, attraversare i muri, bracci meccanici, colla, ruggine, telecinesi, meteo, sogni, ombre che si staccano dal muro. Nessun nome, costume, simbolo o volto di fumetti, film o attori esistenti; i costumi coprono tutto, niente sangue. Ogni disegno, carta base e variante, mostra il personaggio mentre combatte o usa il suo potere, in una posa che non si ripete e diversa da quelle dei personaggi precedenti. I Gamma e i Beta portano poteri semplici in posti liberi, uno per fazione, con una variante numerica nuova (Pazienza fino a +3 su Treccia); gli Alfa e gli Omega poteri distintivi in posti liberi, ciascuno misurato in simulazione sulla sua carta, con una variante numerica nuova (Tutto o niente sotto 5 su Lavagna) e Ribaltone anche su Comparsa; Vampiro resta su nessuna carta. Gli Omega usano effetti esistenti: le braci per Basalto, le scariche elettriche per Ricambio, il glitch per Moviola, l'aura per Sonnambula. Una variante ciascuno con colori propri: tutti i quarantadue stili, gli otto del 20 novembre 2026 tre volte ciascuno, Retrò e Cinema due, gli altri una. Fin dal primo giorno hanno il loro kit dello Scontro a squadre (gruppi 15-17, `docs/COMBAT-KITS.md`) e il loro diorama in 3D.

Arrivano **fuori dai pacchetti** (`in_packs` falso) come sedicesima espansione, *Nuove leve*: nessuna via automatica li dà finché un amministratore non li mette nei pacchetti dalla pagina *Carte nei pacchetti* (SPEC §7).

| Carta | Rarità e fazione | Potere | Personaggio | Il difetto nei valori |
|---|---|---|---|---|
| P352 | Delta, Eroi |  | **Radice** (Convitto): giardiniera del chiostro della vecchia certosa, sessant'anni: radici e rampicanti le obbediscono, ma corre poco e con gli attrezzi a motore non va d'accordo. | VEL 1, TEC 0 |
| P353 | Delta, Eroi |  | **Fionda** (Convitto): ragazzo delle Fosse che non sbaglia un colpo con la fionda: dal primo terremoto i suoi pallini esplodono di calore. Impulsivo, di pazienza non ne ha. | VOL 1, MAG 0 |
| P354 | Delta, Eroi |  | **Impasto** (Convitto): pizzaiolo dei vicoli, sbarbato e infarinato: quando si arrabbia le mani gli lievitano come impasto, grandi come portoni. Delicato non sa essere. | TEC 1, FUR 0 |
| P355 | Delta, Eroi |  | **Botto** (Convitto): fuochista delle feste di quartiere, in tuta ignifuga: dalle mani le escono razzi e stelle colorate. Silenziosa non riesce a essere, e nelle teste degli altri non entra. | PSI 1, FUR 0 |
| P356 | Delta, Eroi |  | **Diapason** (Nucleo): accordatore di pianoforti cieco, sessantacinque anni, testa rasata e occhi lattei: batte il diapason e l'eco gli disegna il mondo, e chi è sotto le macerie. | VEL 1, MAG 0 |
| P357 | Delta, Eroi |  | **Idrante** (Nucleo): operaia dell'acquedotto: spara getti dai palmi e dalla vita in giù diventa un'onda. Ogni apparecchio che tocca va in corto. | PSI 1, TEC 0 |
| P358 | Delta, Eroi |  | **Calce** (Nucleo): muratore dei puntellamenti: quello che tocca diventa pietra solida, e i palazzi che crollano stanno su. Lento, e silenzioso mai. | VEL 0, FUR 1 |
| P359 | Delta, Cattivi |  | **Pinza** (Fucina): ex gruista del porto con quattro bracci idraulici gialli innestati su un'imbracatura dalla Fucina. Di magia e di menti non sa niente, e fa un rumore d'inferno. | MAG 0, PSI 0, FUR 0 |
| P360 | Delta, Cattivi |  | **Mirino** (Fucina): guardia giurata della Lete con una lente d'ottone innestata sull'occhio destro che spara un raggio di calore. Obbedisce a qualunque ordine. | VOL 1, MAG 0 |
| P361 | Delta, Cattivi |  | **Miasma** (Fucina): operaio dei forni della Fucina, rimasto nei fumi del vulcano: il suo fiato è un gas viola che addormenta. Ha i polmoni a pezzi e a mani nude non vale niente. | FOR 1, COM 1 |
| P362 | Delta, Cattivi |  | **Pupazzo** (Guitti): ventriloquo dei Guitti: il suo pupazzo di legno è vivo, cattivo e decide tutto lui. Senza pupazzo non sa né parlare né difendersi. | VOL 1, COM 0 |
| P363 | Delta, Cattivi |  | **Fondale** (Guitti): pittrice di scena dei Guitti: i fondali che dipinge diventano veri per un minuto. Forza e fiato niente, e passare inosservata non le riesce. | FOR 0, RES 1, FUR 0 |
| P364 | Delta, Cattivi |  | **Sagoma** (Guitti): vecchio delle ombre cinesi dei Guitti: le ombre che fa con le mani si staccano dal muro e combattono. Alla luce piena non è niente, e le gambe non lo reggono. | VEL 1, ENE 0 |
| P365 | Delta, Neutrali |  | **Polvere** (Ruocco): cugina dei Ruocco: diventa una nuvola di polvere di calcinacci e si rifà dove vuole. Non riesce a tenere niente in mano, e coi congegni è negata. | FOR 0, TEC 1 |
| P366 | Delta, Neutrali |  | **Scheggia** (Ruocco): il più giovane dei Ruocco: dal crollo gli girano intorno schegge di pietra e vetro che spara come una mitraglia. Testa calda, nelle menti non legge niente. | VOL 1, PSI 0 |
| P367 | Delta, Neutrali |  | **Timbro** (Agenzia): impiegato allo sportello dell'Agenzia del Banco: il suo timbro lascia sigilli di luce che inchiodano chiunque. Di corsa non va, e lo senti arrivare. | FOR 1, VEL 1, FUR 0 |
| P368 | Delta, Neutrali |  | **Arnia** (Agenzia): apicoltrice dell'Agenzia: i suoi sciami trovano chiunque e qualunque cosa. A mani nude non combatte, e le macchine le odia. | COM 1, TEC 0, FUR 1 |
| P369 | Delta, Neutrali |  | **Fatuo** (Notturni): custode della necropoli sotto le Fosse: la notte diventa un fuoco fatuo e porta fuori strada chi profana le tombe. Debole di braccia, e non sa fare a pugni. | FOR 0, COM 1 |
| P370 | Delta, Neutrali |  | **Campana** (Notturni): campanaro di un paese sul vulcano, sessant'anni, calvo e con la barba di tre giorni: le sue campane chiamano il fulmine. È sordo da anni e di corsa non va. | VEL 1, PER 1, FUR 1 |
| P371 | Gamma, Eroi | Pazienza (+1, fino a +3) | **Treccia** (Convitto): parrucchiera del Convitto: le trecce nere e argento le si muovono come fruste. Coi congegni è negata e di magia non sa niente; i capelli però crescono per tutta la serata. | MAG 0, TEC 1 |
| P372 | Gamma, Eroi | Implacabile (anche sotto di 1) | **Corallo** (Convitto): incisore di corallo: dal primo terremoto gli crescono addosso placche e spine di corallo rosso. Non lo butti giù, ma è lento e nelle menti non entra. | VEL 1, PSI 0, FUR 1 |
| P373 | Gamma, Eroi | Lupo solitario (+5) | **Duna** (Convitto): bagnina del lido: diventa sabbia. Da sola sulla spiaggia è fortissima; coi congegni niente, e nelle teste non legge. | PSI 1, TEC 0 |
| P374 | Gamma, Eroi | Azzardo (+3/−3) | **Spiraglio** (Nucleo): soccorritrice del Nucleo che passa attraverso muri e macerie. Quando è attraversabile non può reggere niente, e per litigare non è fatta; si gioca tutto ogni volta. | FOR 1, COM 1 |
| P375 | Gamma, Eroi | Annullatore (round dopo) | **Balsamo** (Nucleo): farmacista del Nucleo: dalle mani gli esce una luce d'oro che guarisce gli altri. Non sa far male a nessuno, e si muove piano. | COM 0, FUR 1 |
| P376 | Gamma, Eroi | Cacciatore (+4) | **Spugna** (Nucleo): guardalinee dell'elettricità in giubbotto catarifrangente: assorbe fuoco, scariche e colpi e li restituisce. Senza niente da assorbire non ha forza, e non si nasconde. | FOR 1, FUR 0 |
| P377 | Gamma, Cattivi | Pazienza (+1, fino a +4) | **Colata** (Fucina): fonditore della Fucina che è diventato metallo liquido: più a lungo resta in campo, più si raffredda e si fa duro. Non sente niente e non sa nascondersi. | MAG 1, PSI 0, FUR 0 |
| P378 | Gamma, Cattivi | Muro (3 punti) | **Mastice** (Fucina): chimica della Fucina: dai palmi spruzza una colla ambrata che fa presa in un attimo. È lenta e di magia non sa niente. | VEL 1, MAG 0 |
| P379 | Gamma, Cattivi | Calma piatta | **Mordente** (Fucina): conciatore della Fucina: quello che tocca si corrode e cade a pezzi, metallo e pietra. Nessuno lo può toccare, e con le persone non ci sa fare. | PSI 1, COM 1 |
| P380 | Gamma, Cattivi | Gemello (+3) | **Mimo** (Guitti): mimo dei Guitti in biacca: copia ogni mossa che vede una volta sola. Non parla e idee sue non ne ha. | INT 1, MAG 0 |
| P381 | Gamma, Cattivi | Segugio | **Copione** (Guitti): suggeritore dei Guitti, sessantacinque anni: sente la battuta prima che venga detta, e sa chi entra in scena dopo. Vecchio e timido, sul palco non sale. | FOR 1, COM 0 |
| P382 | Gamma, Cattivi | Riflesso | **Specchio** (Guitti): prima attrice dei Guitti che entra in uno specchio ed esce da un altro: i colpi le tornano indietro. È fragile come il vetro e coi congegni non ci sa fare. | RES 1, TEC 0 |
| P383 | Gamma, Neutrali | Azzardo (+3/−3) | **Miccia** (Ruocco): figlia dei Ruocco, artificiera: carica di calore esplosivo tutto quello che tocca. Pazienza zero, nelle menti non entra; e ogni volta è un azzardo. | VOL 0, PSI 1 |
| P384 | Gamma, Neutrali | Diminuendo (+2) | **Scavo** (Ruocco): figlio dei Ruocco: scava la terra più veloce di una ruspa. Sottoterra vede benissimo, alla luce del giorno quasi niente. | PER 1, ENE 0 |
| P385 | Gamma, Neutrali | Muro (3 punti) | **Polizza** (Agenzia): guardia del corpo dell'Agenzia, in completo grigio scuro: finché il premio è pagato niente lo ferisce. Gratis non muove un dito, e la magia non la capisce. | MAG 0, PSI 1, FUR 1 |
| P386 | Gamma, Neutrali | Costanza (+6) | **Clausola** (Agenzia): avvocata dell'Agenzia: le clausole in piccolo che legge diventano nastri di luce che legano. Il corpo non l'aiuta: niente forza e niente gambe. | FOR 0, VEL 1 |
| P387 | Gamma, Neutrali | Pazienza (+1, fino a +4) | **Pizzica** (Notturni): ballerina di pizzica dei Notturni: quando gira diventa un vortice, e più dura la notte più gira forte. Una volta partita non si ferma, e coi congegni niente. | VOL 1, TEC 0 |
| P388 | Beta, Eroi | Calma piatta | **Faldone** (Convitto): archivista del Convitto, sessantacinque anni, cardigan e capelli grigi: muove col pensiero carte, libri e faldoni. Ha le gambe e le braccia di un vecchio. | FOR 0, VEL 1 |
| P389 | Beta, Eroi | Jolly (fino a +3) | **Strobo** (Convitto): dJ delle serate all'aperto delle Fosse, italo-senegalese, rasata ai lati con le treccine scure: la sua musica diventa luce. Senza musica è persa; di nascosto mai. | VOL 1, FUR 0 |
| P390 | Beta, Eroi | Costanza (+6) | **Faglia** (Nucleo): sismologa dell'Osservatorio, cinquantadue anni: sente arrivare le scosse e le ferma. Di nascosto non sa stare e con le persone è brusca; sui terreni che non cambiano è imbattibile. | COM 1, FUR 0 |
| P391 | Beta, Eroi | Eclettico (+3) | **Cordata** (Nucleo): soccorritore alpino del vulcano, senza Segno: corda, ramponi e niente paura. Di poteri non ne ha e non li vuole. | ENE 1, MAG 0, PSI 0 |
| P392 | Beta, Cattivi | Jolly (fino a +3) | **Protesi** (Fucina): ex militare con un avambraccio idraulico di rame e ottone della Fucina, che spara vampate di calore. La protesi supplisce a ciò che manca; magia e furtività niente. | MAG 0, PSI 1, FUR 0 |
| P393 | Beta, Cattivi | Grande prova (+3) | **Rapace** (Fucina): ex paracadutista con ali meccaniche a piume d'acciaio grigio canna di fucile e arancio: dà il meglio contro le prede più grosse. Leggera e fragile; di magia niente. | RES 1, MAG 0 |
| P394 | Beta, Cattivi | Imboscata | **Sipario** (Guitti): capocomica dei Guitti, sessant'anni: cala un sipario di velluto nero, e chi c'è dietro sparisce e riappare altrove. Vecchia e coi congegni negata. | FOR 1, TEC 0 |
| P395 | Beta, Cattivi | Contrattacco (+1, fino a +3) | **Brivido** (Guitti): attore horror dei Guitti: ti fa vedere la cosa di cui hai più paura. Lui ha paura di tutto, e più l'avversario è forte, più lo spaventa. | VOL 1, TEC 1 |
| P396 | Beta, Neutrali | Imboscata | **Sgombero** (Ruocco): madre dei Ruocco: fa sparire cumuli di macerie e li fa ricomparire altrove. Il Comune la vuole per lo sgombero delle Fosse e lei dice di no. Non fa a botte. | COM 0, FUR 1 |
| P397 | Beta, Neutrali | Arcobaleno (+2) | **Isobara** (Agenzia): meteorologo di Telemegara, cinquantacinque anni, baffi grigi: le previsioni le fa lui, nel senso che le decide. Dopo il temporale viene l'arcobaleno. Fisico niente, e passa sempre in tv. | FOR 1, FUR 0 |
| P398 | Beta, Neutrali | Cacciatore (+4) | **Perizia** (Agenzia): perita dell'Agenzia, italo-cinese: vede attraverso i muri e attraverso le bugie. Cerca le frodi più grosse; a mani nude non combatte. | FOR 1, COM 1 |
| P399 | Beta, Neutrali | Segugio | **Mannaro** (Notturni): pastore delle pendici del vulcano che diventa lupo quando il gigante si gira nel sonno, non con la luna. Annusa chi arriva; non ragiona e coi congegni niente. | INT 1, TEC 0 |
| P400 | Alfa, Eroi | Tutto o niente (sotto 5) | **Lavagna** (Convitto): maestra elementare in pensione, settant'anni, fondatrice del Convitto: col gesso scrive segni di luce nell'aria che legano e fermano. Sotto il cinque, per lei, è zero. | FOR 0, VEL 1, COM 1, FUR 1 |
| P401 | Alfa, Eroi | Ribaltone (10 punti) | **Pertica** (Nucleo): portuale del Nucleo, in tuta catarifrangente: cresce quanto il pericolo che ha davanti. Più il disastro è grande, più diventa grande lui; delicato e furbo non è. | PSI 1, TEC 0, FUR 0 |
| P402 | Alfa, Cattivi | Una sola forza | **Crogiolo** (Fucina): capo metallurgista della Fucina, sessant'anni: fonde il calore della montagna in una luce liquida e la versa nelle cavie. Nel crogiolo tutto diventa una cosa sola. Il corpo è finito da anni. | FOR 1, VEL 0, FUR 0 |
| P403 | Alfa, Cattivi | Duello (3 abilità) | **Pastore** (Guitti): vecchio artigiano dei presepi, ottant'anni, coppola e baffi bianchi: le sue statuine muovono le persone che ritraggono, e chi è appeso ai suoi fili fa solo le tre mosse che lui gli lascia. Le mani sono svelte, il corpo non lo regge più. | FOR 0, VEL 1, COM 1, FUR 0 |
| P404 | Alfa, Cattivi | Ribaltone (10 punti) | **Comparsa** (Guitti): comparsa dei Guitti, quarantacinque anni, mai avuto una battuta: ruba il talento a chi le sta accanto, e quando la scena è tutta di un altro se la prende lei. Una faccia sua non ce l'ha. | VOL 0, MAG 1, TEC 1, FUR 0 |
| P405 | Alfa, Neutrali | Duellante (dal livello 4) | **Mattone** (Ruocco): padre dei Ruocco, sessant'anni: diventa il materiale che tocca, mattone, acciaio, vetro. Nei lavori grossi conta solo quello che sa fare meglio. Lento, e nelle teste non legge. | PSI 0, FUR 1 |
| P406 | Alfa, Neutrali | Oracolo | **Rischio** (Agenzia): capo dei rischi dell'Agenzia, cinquant'anni: vede il disastro peggiore prima che succeda. Sa tutto e non fa niente con le mani. | FOR 0, COM 0, FUR 1 |
| P407 | Alfa, Neutrali | Logoramento (−2) | **Malocchio** (Notturni): vecchia dei vicoli in nero, settantacinque anni, dignitosa: getta il malocchio, e chi guarda inciampa per un pezzo, anche quello che viene dopo. Le gambe non la reggono. | FOR 1, VEL 0, TEC 0, FUR 1 |
| P408 | Omega, Eroi | Gelo (tetto 8) | **Basalto** (Nucleo): vulcanologo caduto in una bocca del cratere e uscito di basalto nero con crepe di magma: raffredda le colate, e accanto a lui nessuno rende al massimo. Pesante, lento e senza mezze misure. | VEL 0, PSI 1, FUR 0 |
| P409 | Omega, Cattivi | Fenice | **Ricambio** (Fucina): la prima cavia della Fucina: la Lete lo ricostruisce ogni volta con pezzi nuovi, e ogni volta torna. Di sé ricorda poco, di magia e di menti niente. | VOL 1, MAG 0, PSI 0, FUR 0 |
| P410 | Omega, Neutrali | Fenice | **Moviola** (Ruocco): nonna dei Ruocco, ottantadue anni: riavvolge gli ultimi secondi di qualunque cosa, i palazzi che crollano e sé stessa quando cade. Il corpo è vecchio, la testa no. | FOR 0, VEL 1, COM 0, FUR 0 |
| P411 | Omega, Neutrali | Abissi (Potere) | **Sonnambula** (Notturni): ragazza di ventiquattro anni che dorme dal primo terremoto: il suo corpo di sogno gira la città di notte ed entra nei sogni degli altri, e chi gioca dopo di lei sogna in grande. Il corpo vero è in un letto. | FOR 0, RES 1, COM 1, TEC 0 |

## 6. Minacce

Il nome deve far capire perché servono quelle abilità: "Robot impazzito" richiede Forza e Tecnologia. Molti nomi attuali funzionano già e vanno solo ambientati a Nuova Megara. Il testo di colore può usare il tono di un bollettino del sismografo.

| Livello | Portata | Esempio |
|---|---|---|
| 1-2 | Un vicolo, una persona | Rissa al porto |
| 3-4 | Un quartiere, un'istituzione | Rapina al treno blindato |
| 5-6 | Tutta la città | Invasione dimensionale |

### Oltre Nuova Megara

Il sismografo comincia a registrare scosse lontane: altre pietre dell'Alfabeto affiorano nel resto del mondo, e quello che dormiva accanto a loro si sveglia. Il Banco affitta i Reggenti all'estero, si tiene la provvigione e li fa viaggiare in economy. Nessuna cultura o religione reale fa da cattivo: le Minacce sono meccanismi e creature risvegliati dall'Ora Zero. Dal 21 novembre il Banco li affitta anche oltre lo strappo, nel **Novecielo**, l'impero al tramonto dei Mille Soli: il varco si passa solo volando, al traino dei rimorchiatori della Gilda delle Rotte, a tariffa piena. Ogni luogo ha una regola che si spiega nella storia:

| Luogo | Regola | Perché |
|---|---|---|
| Giza | Silenzio della tomba | Nelle camere sepolte i Segni si spengono |
| Yucatán | Il conto lungo | Il calendario di pietra rimette in pari i conti |
| Atlantide | Abissi | Sott'acqua contano le forze antiche: Energia, Magia, Psiche |
| Artico | Gelo | Il freddo smussa ogni talento |
| Giappone | Duello | Uno contro uno: vince il colpo migliore |
| Novecielo | Una sola forza | Oltre lo strappo la Trama è scoperta: Energia e Psiche sono la stessa forza |

Le regole e le Minacce sono in `docs/SPEC.md` §5.4.

### Le Minacce rare

Ogni tanto l'ago del sismografo esce dalla carta: il Comune chiama queste scosse **fuori scala** e le classifica per quanto sono rare, dalle Rare alle Uniche. Alcune hanno una regola tutta loro, spiegata nella storia: nella Sala degli specchi rotti ognuno combatte con la forza di chi ha davanti, nel Mondo capovolto vince chi fa meno, sotto Megara Due i deboli sono forti. La più temuta è **La Fine del Mondo**: la Montagna erutta, il cielo si spacca e l'Alfabeto gira sopra la città, e per fermarla serve tutto, tutte e dodici le abilità. I Reggenti tengono il conto di ciò che hanno affrontato nel **Bestiario**. Nomi e testi sono segnaposto; regole e probabilità in `docs/SPEC.md` §5.15.

### La Grande Minaccia

A volte il sismografo non segna una scossa, ma cinque nello stesso punto: qualcosa di grande sta premendo su Nuova Megara da più lati. Il Comune la chiama **Grande Minaccia** e la pubblica intera, perché non c'è tempo per i segreti: i cinque fronti e quanto paga ognuno, ora per ora, perché più si aspetta più il danno cresce. Due Reggenti ricevono l'incarico insieme e ognuno piazza un Eco alla volta su un fronte, dove resta di guardia fino alla fine. Il Comune paga ogni ora chi tiene ogni fronte: chi è da solo, o l'Eco più forte se ce ne sono due. Regole in `docs/SPEC.md` §5.12.

I sei Boss iniziali sono segnaposto, come tutti i testi: il Colosso del porto, la Signora dell'Eclissi, la Mente Madre, la Fortezza nel cielo, il Gigante sotto Megara e l'Ombra nella rete. Ognuno ha cinque fronti tra le Minacce di Nuova Megara che ne raccontano i lati (il Colosso: rissa al porto, robot impazzito, contrabbando, androidi, titano di metallo).

## 7. Sceneggiature

### Stagione 1: *Il Rintocco*

La trama, i capitoli e il cast ricorrente sono in `docs/STORY.md`. Ogni capitolo della modalità Storia ha il suo albo; i cinque albi previsti all'inizio sono confluiti lì:

1. **Il Reggente** e **Rissa al porto:** Capitolo 1, *Il porto*.
2. **Il sismografo:** Capitolo 2.
3. **Multitude:** Capitolo 4.
4. **Mongibello:** Capitolo 6, finale di stagione.

### Formato del copione

```text
PAGINA 1 (3 vignette)

VIGNETTA 1 — Campo largo. Nuova Megara di notte, gru del porto
contro le rovine greche illuminate.
DIDASCALIA: A mezzanotte la città trattiene il fiato.

VIGNETTA 2 — Primo piano. Un sismografo si impenna: LIVELLO 5.
SUONO: DONNN

VIGNETTA 3 — Una mano apre un pacchetto. Dentro, un'Eco che brilla.
RENATA (fuori campo): Non sai chi è. Non sai cosa dovrà affrontare.
RENATA (fuori campo): Però è tuo. Finché non lo perdi.
```

### Regole per gli albi

- Ogni pagina finisce con un motivo per girarla.
- Una vignetta porta una sola azione.
- Ogni albo presenta 2-3 carte, così chi legge vuole trovarle nei pacchetti.
- Al massimo 25 parole per vignetta, perché si legge da telefono.
- Gli albi accompagnano i capitoli della modalità Storia (SPEC §5.11) e non cambiano nessuna regola.

## 8. Guida di stile delle immagini

Da applicare a ogni illustrazione, così le carte sembrano dello stesso universo.

- **Riferimento:** l'immagine di **Multitude** (Higgsfield, job `0eed7ac1-e223-4cd6-bed5-e4c76f1e693b`) va passata come riferimento di stile a ogni generazione.
- **Stile:** locandina a fumetto dai toni cupi, inchiostro fitto, grana a retino, resa dipinta.
- **Palette:** fondo quasi nero, magenta e ciano come colori base, un solo accento caldo (giallo o arancio).
- **Inquadratura:** una sola figura, intera o a tre quarti, leggibile anche a schermo piccolo. La carta mostra soprattutto la parte alta dell'immagine: volto e dettaglio chiave devono stare nella metà superiore.
- **Formato:** verticale 3:4, modello `gpt_image_2_5`, qualità media, 1k.
- **Sfondo:** semplice, con un solo elemento di Nuova Megara (gru, colonne, vulcano, metropolitana).
- **Il prezzo si vede:** il difetto del personaggio deve stare nell'immagine (l'armatura vuota, le ossa di vetro).
- **Mai nell'immagine:** testo, loghi, cornici, personaggi o simboli di fumetti esistenti.

### Effetti delle carte

Gli effetti cambiano solo l'aspetto, mai valori o regole. L'abbinamento è in `src/lib/card-effects.ts`.

| Rarità | Carta grande | Carta piccola (album, elenchi) |
|---|---|---|
| Delta | Nessuno | Nessuno |
| Gamma | Lampo di luce | Nessuno |
| Beta | Lampo di luce, inclinazione 3D | Nessuno |
| Alfa | Olografico, inclinazione 3D | Olografico |
| Omega | Olografico, inclinazione 3D, effetto personale | Olografico |

Effetti personali Omega: Holdout l'aura, Absentia le scariche elettriche, Multitude il glitch, Mongibello le braci, Wirepuller i fili da puparo che pendono dall'alto e ogni tanto vengono tirati, Parabellum il mirino di dodici lenti che si sposta sulla carta e aggancia un bersaglio, Ordito i fili come Wirepuller, Mordacchia le braci, Ansa gli anelli d'acqua che si allargano. Tra gli Omega aggiunti dopo, Prosody il glitch, Novenarium, Thicket e Caligine l'aura, Matins gli anelli d'acqua, Interregno le scariche elettriche, Millenario l'aura, Apocrifo il glitch, Boato gli anelli d'acqua, Favilla le braci, Prelievo l'aura, Controluce il glitch, Basalto le braci, Ricambio le scariche elettriche, Moviola il glitch, Sonnambula l'aura.

### Nomi delle carte

Ogni personaggio ha una scritta del nome sua: carattere, colori, materiale ed estrusione 3D che ricordano chi è (la lava di Mongibello, il vetro di Vetrix, la visiera vuota di Absentia). Gli stili sono in `src/lib/card-names.ts`, indicizzati per codice carta: un personaggio nuovo ne riceve uno, altrimenti usa lo stile base della sua fazione. Quando una carta vince un round, il suo nome appare in 3D vero con lo stesso stile (`src/lib/winner-name-3d.ts`). Se si aggiunge un carattere, le forme 3D delle lettere si rigenerano con `node scripts/build-name-fonts.mjs`.

## 9. Prima di pubblicare

- Controllare che O-MEGA, Nuova Megara e i nomi delle carte non siano già marchi o personaggi esistenti.
- Non usare religioni, organizzazioni criminali o persone reali come base per i cattivi.
- Sostituire i testi segnaposto con una migrazione che aggiorna solo `name`, `flavor` e `art_url`, mai `stats`.
