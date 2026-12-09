"use client";

// Modalità a zone (docs/ZONES.md): the guide for the players, opened from the mode's page and
// from the match. Three tabs: how a match goes, when the effects act, and the words the effects
// use. The numbers come from balance.ts; the words follow the engine (zones.ts, zones-templates.ts),
// so a change of rule there needs a line here too.

import { useState, type ReactNode } from "react";
import { ZoneMomentBar, ZoneMomentTag } from "@/components/zone-moment";
import { balance } from "@/config/balance";

const Z = balance.zones;

/** `moment`: the term is shown as that moment's coloured tag (zone-moment.tsx). */
type Entry = { term: string; text: ReactNode; moment?: string };

const TABS = [
  { key: "rules", label: "Come si gioca" },
  { key: "moments", label: "Effetti" },
  { key: "words", label: "Parole chiave" },
] as const;
export type ZoneRulesTab = (typeof TABS)[number]["key"];
type Tab = ZoneRulesTab;

const RULES: Entry[] = [
  {
    term: "Lo scopo",
    text: `Tre quartieri di Nuova Megara, ${Z.turns} turni contro il bot. Alla fine vince chi ha più Presenza in 2 quartieri su 3.`,
  },
  {
    term: "Il mazzo",
    text: `${Z.deckSize} personaggi diversi della tua collezione. Parti con ${Z.startingHand} carte in mano e ne peschi una all'inizio di ogni turno (in mano al massimo ${Z.handLimit}). Le carte non si perdono: per ora non c'è niente in palio.`,
  },
  {
    term: "I quartieri e le Minacce",
    text: `Ogni quartiere ha una Minaccia: quella del primo si scopre al turno 1, del secondo al turno 2, del terzo al turno 3. In ogni quartiere ciascun lato ha ${Z.slots} posti.`,
  },
  {
    term: "Costo e Carica",
    text: `Ogni carta ha un Costo (il numero giallo). Ogni turno hai tanta Carica (⚡) quanto il numero del turno: 1 al primo, ${Z.turns} all'ultimo, più o meno quella che danno gli effetti. Con la Carica paghi le carte che giochi; quella che non spendi si perde.`,
  },
  {
    term: "Presenza",
    text: "Il numero bianco: quanto conta la carta nel quartiere. Il totale di un quartiere è la somma della Presenza delle tue carte lì.",
  },
  {
    term: "Affinità",
    text: `In un quartiere con la Minaccia scoperta, una carta prende +1 Presenza per ogni abilità richiesta dalla Minaccia in cui ha ${Z.affinity.min} o più, al massimo +${Z.affinity.max}. Il personaggio giusto nel posto giusto.`,
  },
  {
    term: "Il turno",
    text: "Tocca una carta della mano, poi il quartiere dove metterla; quando hai finito tocca «Fine turno» («Passa il turno» se non giochi niente). Il bot sceglie le sue carte nello stesso momento, senza vedere le tue.",
  },
  {
    term: "Si svela",
    text: "Le carte si scoprono insieme a fine turno: prima tutte quelle del lato che sta vincendo più quartieri (a parità si tira a sorte), poi quelle dell'altro. Le carte di un lato si scoprono nell'ordine in cui sono state giocate. Una carta che al momento di scoprirsi non trova più posto torna in mano, e la Carica spesa è persa.",
  },
  {
    term: "La fine",
    text: `Dopo il turno ${Z.turns} (qualche effetto allunga o accorcia la partita, al massimo fino al turno ${Z.maxTurns}). Vince chi ha più Presenza in 2 quartieri su 3. Un quartiere pari non è di nessuno; se così nessuno arriva a 2, vince chi ha più Presenza in tutti e tre insieme; se anche lì è pari, è pareggio.`,
  },
  {
    term: "Sullo schermo",
    text: "In alto le carte del bot, al centro le Minacce e i totali, in basso le tue. Tocca una carta in gioco per leggerne l'effetto. «Ultimo turno» racconta cosa è successo; «Visti» elenca ciò che i tuoi effetti ti hanno mostrato.",
  },
];

const MOMENTS: Entry[] = [
  { term: "All'arrivo", moment: "arrive", text: "Agisce una volta, quando la carta si scopre." },
  { term: "Sempre", moment: "ongoing", text: "Vale finché la carta è in gioco e non è zittita. Se la carta lascia il quartiere, l'effetto smette." },
  { term: "Quando… (reazione)", moment: "react", text: "Agisce ogni volta che succede il fatto scritto: una carta arriva, viene eliminata, spostata, scartata…" },
  { term: "A fine turno", moment: "end_turn", text: "Agisce alla fine di ogni turno, dopo che tutte le carte si sono scoperte." },
  { term: "A inizio turno", moment: "start_turn", text: "Agisce all'inizio di ogni turno dopo quello del suo arrivo, quando hai già pescato e sai quanta Carica hai." },
  {
    term: "Attiva",
    moment: "activate",
    text: "La usi tu, dal turno dopo l'arrivo: tocca la carta in gioco, poi «Attiva». Di solito è gratis e vale una volta per partita; se il testo dice «Costa N Carica» la paghi come una carta giocata, e può valere una volta per turno. La carta mostra «A» quando si può attivare e «ON» quando è prenotata; agisce quando il tuo lato si svela, prima delle carte che giochi.",
  },
  { term: "Inizio partita", moment: "game_start", text: "Agisce prima della prima mano, mentre la carta è ancora nel mazzo (per esempio per partire in mano)." },
  { term: "Allo scarto", moment: "discard", text: "Agisce quando un effetto scarta questa carta dalla mano o dal mazzo." },
  { term: "In mano", moment: "hand", text: "Vale mentre la carta è nella tua mano: ne cambia il Costo (quello che vedi sulla carta è già giusto) oppure dice dove e quando si può giocare (i quartieri dove non può andare restano spenti)." },
  { term: "Alla pesca", moment: "drawn", text: "Agisce quando peschi questa carta, a inizio turno o per un effetto." },
  { term: "Fine partita", moment: "game_end", text: "Agisce una volta sola, alla fine dell'ultimo turno, se la carta è in gioco: prima che si contino i quartieri." },
  { term: "Obiettivo", moment: "objective", text: "Un compito scritto sulla carta. Si controlla a fine turno, con la carta in mano o in gioco: la prima volta che è compiuto dà la ricompensa, una volta sola per partita." },
  {
    term: "«A tua scelta»",
    text: "Quando un tuo effetto ha più possibilità, il gioco si ferma e te le propone, ciascuna con ciò che cambia sul tabellone. Tocca quella che vuoi; se l'effetto è facoltativo c'è anche «Non usare l'effetto».",
  },
  { term: "«A caso»", text: "La carta colpita la estrae il gioco fra quelle possibili, per te come per il bot." },
  { term: "L'ordine", text: "Gli effetti agiscono nell'ordine in cui le carte si scoprono. Un effetto che non trova niente da fare non fa niente." },
];

const WORDS: Entry[] = [
  { term: "Affinità", text: "+1 Presenza per ogni abilità che la Minaccia chiede e in cui la carta ha 8 o più (al massimo +3). Vedi «Come si gioca»." },
  { term: "Assorbire", text: "La carta prende per sé la Presenza scritta di altre carte, prese dalla mano o dal mazzo come dice il testo: quelle carte lasciano la partita." },
  { term: "Cambiare lato", text: "La carta passa dall'altra parte, nello stesso quartiere, se lì c'è un posto libero." },
  { term: "Carica in più, Carica massima", text: "«Il prossimo turno hai +1 Carica» vale per un turno solo; la Carica massima in più vale per ogni turno da lì in poi." },
  { term: "Carta coperta", text: "Per l'avversario resta a faccia in giù: niente nome, Costo né Presenza. I totali del quartiere mostrano «+?» e non si sa chi conduce. A fine partita si scopre tutto." },
  { term: "Copia", text: "La carta prende un valore o l'effetto di un'altra, come scritto nel suo testo." },
  { term: "Costo", text: "La Carica che serve per giocare la carta. Qualche effetto lo abbassa (uno sconto) in un quartiere o per un turno." },
  { term: "Creare una carta", text: "Aggiunge una copia di un personaggio che non è in nessuno dei due mazzi. Esiste solo in questa partita." },
  { term: "Eliminare", text: "La carta lascia il tabellone e va fra le eliminate del suo lato. Le carte protette non si possono eliminare." },
  { term: "Esiliare", text: "Come eliminare, ma per sempre: la carta non va fra le eliminate e gli effetti «quando viene eliminata» non scattano. Le protezioni dall'eliminazione valgono anche qui." },
  {
    term: "Famiglia",
    text: "Le abilità sono in quattro famiglie: Corpo (Forza, Velocità, Resistenza), Mente (Intelligenza, Volontà, Percezione), Potere (Energia, Magia, Psiche), Mestiere (Combattimento, Tecnologia, Furtività). La famiglia di una carta è quella con la somma più alta delle sue tre abilità.",
  },
  { term: "Guardare, Visti", text: "Alcuni effetti ti mostrano carte della mano o del mazzo avversario, o una Minaccia ancora coperta («solo tu»). Non cambiano la partita: le ritrovi in «Visti»." },
  { term: "In questo quartiere", text: "Dove si trova la carta con l'effetto. «In gioco» o «in qualsiasi quartiere» vuol dire tutti e tre." },
  { term: "Minaccia", text: "Il pericolo di ogni quartiere, con le abilità che chiede. Dà l'Affinità e molti effetti la guardano («se la Minaccia chiede Forza»)." },
  { term: "Pedine", text: "Agenti, Armature, Vagoni e simili: le creano gli effetti, occupano un posto e hanno la loro Presenza. Esistono solo nella partita, non sono carte della collezione." },
  { term: "Più forte, più debole", text: "La carta con più (o meno) Presenza in quel momento. A parità, quella giocata prima." },
  { term: "Presenza scritta", text: "Il numero stampato sulla carta, senza i bonus e i malus del momento." },
  { term: "Pescare", text: `Prendi la prima carta del mazzo. Con la mano piena (${Z.handLimit}) o il mazzo vuoto non peschi.` },
  { term: "Proteggere", text: "Una carta protetta non può essere eliminata, spostata o indebolita, secondo ciò che dice l'effetto." },
  { term: "Riprendere in mano", text: "La carta lascia il tabellone e torna nella mano del suo giocatore, pronta per essere rigiocata (pagando di nuovo il Costo)." },
  { term: "Rubare Presenza", text: "Toglie Presenza a una carta e la dà a quella con l'effetto." },
  { term: "Scartare", text: "La carta va dalla mano (o dal mazzo) alla pila degli scarti del suo lato. Qualche effetto la riprende da lì." },
  { term: "Se stai vincendo / perdendo", text: "Se hai più (o meno) Presenza dell'avversario in quel quartiere, contando la Presenza senza gli effetti «Sempre»." },
  { term: "Se arriva al turno…", text: "L'effetto vale solo se la carta si scopre in quel turno (per esempio all'ultimo)." },
  { term: "Spostare", text: "La carta va in un altro quartiere dove il suo lato ha un posto libero. Se non c'è posto, non succede niente." },
  { term: "Trasformare", text: "La carta diventa un altro personaggio, con il suo Costo, la sua Presenza e il suo effetto (senza il suo «All'arrivo»)." },
  { term: "Vincere le parità", text: "In un quartiere pari, il quartiere va al lato di questa carta." },
  { term: "Zittire, perdere l'effetto", text: "Una carta zittita resta in gioco con la sua Presenza, ma il suo effetto non agisce più. «Gli effetti all'arrivo non scattano» ferma solo quelli." },
];

export function ZoneRulesSheet({ onClose, initialTab = "rules" }: { onClose: () => void; initialTab?: Tab }) {
  const [tab, setTab] = useState<Tab>(initialTab);
  const entries = tab === "rules" ? RULES : tab === "moments" ? MOMENTS : WORDS;
  return (
    <div className="absolute inset-0 z-30 flex flex-col bg-background text-foreground" role="dialog" aria-label="Come si gioca ai Quartieri">
      <header className="mx-auto flex w-full max-w-md shrink-0 items-center gap-2 px-3 pb-2 pt-2">
        <h2 className="min-w-0 flex-1 truncate font-display text-2xl uppercase leading-8">Guida ai Quartieri</h2>
        <button type="button" onClick={onClose} className="btn btn-ghost min-h-10 shrink-0 px-3 text-[13px]">
          Chiudi
        </button>
      </header>
      <nav className="mx-auto flex w-full max-w-md shrink-0 gap-1 px-3 pb-2" aria-label="Sezioni della guida">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            aria-pressed={tab === t.key}
            className={`btn min-h-10 flex-1 px-1 text-[12px] ${tab === t.key ? "btn-primary" : "btn-ghost"}`}
          >
            {t.label}
          </button>
        ))}
      </nav>
      <main className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <dl key={tab} className="mx-auto flex w-full max-w-md flex-col gap-2 px-3 pb-[calc(env(safe-area-inset-bottom)+16px)]">
          {tab === "moments" && (
            <p className="text-[12px] leading-4 text-muted">
              Ogni personaggio ha un effetto. L&apos;etichetta colorata prima del testo dice quando agisce, sempre con lo stesso colore; il testo dice che cosa fa. Sulle carte piccole (in mano, sul tabellone, nella scelta del mazzo) lo stesso colore è una barretta sotto l&apos;immagine. Una carta può avere più effetti: ognuno ha la sua etichetta, e la barretta è divisa in un pezzo per effetto.
            </p>
          )}
          {entries.map((e) => (
            <div key={e.term} className="rounded-md border-2 border-black bg-panel px-2.5 py-2">
              <dt className="text-[13px] font-extrabold leading-5 text-comic-yellow">
                {e.moment ? (
                  <span className="flex items-center gap-1">
                    <ZoneMomentTag moment={e.moment} />
                    <ZoneMomentBar moment={e.moment} className="w-9 ring-1 ring-black" />
                  </span>
                ) : (
                  e.term
                )}
              </dt>
              <dd className="text-[13px] leading-[18px]">{e.text}</dd>
            </div>
          ))}
        </dl>
      </main>
    </div>
  );
}
