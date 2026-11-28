"use client";

// Fixed scenes of the Cronaca del mese, to look at it without a server. A development-only page:
// next.config.ts serves *.dev.tsx pages in `next dev` only, so it is never part of the published
// site. The chart is Holdout's (supabase/migrations/20261128130000_chronicle_holdout_december.sql).
//   /prova-cronaca/?s=inizio    first visit of the month: the pass card waits, nothing reached
//   /prova-cronaca/?s=meta      12 targets of 31, free track only (the default)
//   /prova-cronaca/?s=premium   premium bought, 25 targets, two prizes to open
//   /prova-cronaca/?s=fine      every target reached
//   /prova-cronaca/?s=nessuna   no Cronaca running, the next one announced
//   /prova-cronaca/?s=casella   the home row: objectives, event and the Cronaca tile

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { ChronicleHomeTile, ChronicleView } from "@/components/chronicle-view";
import type { Chronicle, ChronicleCard, ChroniclePiece, ChronicleReward, ChronicleStatus, ChronicleTier } from "@/lib/chronicle";

const RARITIES = {
  beta: { code: "beta", name: "Beta", rank: 3, color: "#4f8fe0" },
  alfa: { code: "alfa", name: "Alfa", rank: 4, color: "#b06ad9" },
  omega: { code: "omega", name: "Omega", rank: 5, color: "#e8a23a" },
} as const;

function card(code: string, name: string, faction: string, rarity: keyof typeof RARITIES, style?: [string, string]): ChronicleCard {
  return {
    code,
    name,
    faction,
    flavor: "",
    art_url: style ? `/cards/variants/${code}-${style[0]}.webp` : `/cards/${code}.webp`,
    variant: style ? { style: style[0], name: style[1] } : undefined,
    stats: {},
    rarity: RARITIES[rarity],
    power: null,
  };
}

const HOLDOUT = card("P057", "Holdout", "neutrals", "omega");

type Piece = Omit<Extract<ChroniclePiece, { locked: false }>, "locked">;

const PIECES: Piece[] = [
  { tier: 2, kind: "ally", name: "Keelstone", sub: "Alfa · P055", tag: "S1 · Cap. 5", card: card("P055", "Keelstone", "heroes", "alfa"),
    text: "Sta davanti alla porta del tempio. Non sorveglia un rudere: sorveglia una bomba." },
  { tier: 4, kind: "ally", name: "Moth", sub: "Alfa · P053", tag: "S1 · Cap. 5", card: card("P053", "Moth", "heroes", "alfa"),
    text: "Entra nel tempio ogni notte e gli porta da mangiare." },
  { tier: 6, kind: "oracle", name: "Sibilla", sub: "Alfa · P103", tag: "S1 · Cap. 5", card: card("P103", "Sibilla", "neutrals", "alfa"),
    text: "Calcola da anni quanto regge il sigillo: ogni lettera tolta lo indebolisce, e una scossa abbastanza forte lo farebbe cedere." },
  { tier: 8, kind: "ally", name: "Renata Abbate", sub: "Fuori dalle carte", initial: "R", tag: "S1 · Cap. 5", card: null,
    text: "Il permesso alla trivella l'aveva firmato lei. Ora sta davanti alla porta, al posto di Keelstone." },
  { tier: 10, kind: "moment", name: "Holdout", sub: "Tiene la chiave di volta", tag: "S1 · Cap. 5", card: HOLDOUT,
    text: "Al centro di una palla di luce, con i detriti fermi a mezz'aria, tiene con le mani la pietra dell'Omega. Se cede, Nuova Megara salta in aria." },
  { tier: 12, kind: "ally", name: "Mongibello", sub: "Omega · P060", tag: "S1 · Cap. 6", card: card("P060", "Mongibello", "heroes", "omega"),
    text: "Sale sul cratere e trattiene l'eruzione dentro di sé: la scossa non arriva, e Holdout regge." },
  { tier: 14, kind: "enemy", name: "Effigy", sub: "Alfa · P079", tag: "S1 · Cap. 6", card: card("P079", "Effigy", "villains", "alfa"),
    text: "Holdout non può morire, ma può diventare pietra. E la pietra non trattiene niente." },
  { tier: 16, kind: "enemy", name: "Nicola Lenti", sub: "Fuori dalle carte", initial: "N", tag: "S1 · Cap. 6", card: null,
    text: "Il capo dei Figli dell'Ultima è il fratello di Ottavia. Vuole che l'esplosione finisca: torneranno tutti, dice." },
  { tier: 18, kind: "moment", name: "Holdout", sub: "Apre gli occhi", tag: "S2 · Cap. 2",
    card: card("P057", "Holdout", "neutrals", "omega", ["apre-gli-occhi", "Apre gli occhi"]),
    text: "Ogni lettera rimessa nell'anello lo fa respirare meglio. Con quattro lettere l'esplosione torna indietro di un battito, e lui apre gli occhi." },
  { tier: 20, kind: "enemy", name: "Eudaemon", sub: "Beta · P175", tag: "S2 · Cap. 4", card: card("P175", "Eudaemon", "villains", "beta"),
    text: "La Compagnia trivellò sapendo cosa c'era sotto. L'ordine lo diede lui." },
  { tier: 22, kind: "shift", name: "Absentia", sub: "Omega · P058", tag: "S2 · Cap. 4", card: card("P058", "Absentia", "heroes", "omega"),
    text: "Era l'armatura del capoturno della trivella. Il capoturno è sparito quella notte, e da allora la muove una lettera." },
  { tier: 24, kind: "passage", name: "La voce", sub: "Otto lettere", initial: "Ω", tag: "S2 · Cap. 6", card: null,
    text: "Con otto lettere muove una mano e parla per la prima volta: «Quando saranno tutte e ventiquattro, potrò lasciare.»" },
  { tier: 26, kind: "moment", name: "Efisio Puddu", sub: "Il suo nome", tag: "S3 · Cap. 3",
    card: card("P057", "Holdout", "neutrals", "omega", ["turno-di-notte", "Turno di notte"]),
    text: "Quella notte sulla trivella c'era il turno di notte: quarantadue operai delle Fosse. Quarantuno sono spariti, e tra loro c'è Efisio Puddu." },
  { tier: 28, kind: "shift", name: "Novenarium", sub: "Omega · P217", tag: "S3 · Cap. 4", card: card("P217", "Novenarium", "villains", "omega"),
    text: "I nove secondi dell'Ora Zero, che non sono mai finiti. L'ultima chiamata del turno alla radio: «Camera Tre, siamo pronti.»" },
  { tier: 30, kind: "shift", name: "I quarantuno", sub: "Il turno di notte", initial: "41", tag: "S3 · Cap. 4", card: null,
    text: "Moth li vede, al buio, dentro la luce dell'esplosione: fermi a metà di un passo, come i detriti." },
  { tier: 31, kind: "moment", name: "Holdout", sub: "«Prima loro»", tag: "S3 · Cap. 6",
    card: card("P057", "Holdout", "neutrals", "omega", ["prima-loro", "Prima loro"]),
    text: "Stacca una mano dalla chiave di volta, per la prima volta dall'Ora Zero, e indica i quarantuno. «Prima loro.»" },
];

const MILESTONES = new Set([5, 11, 17, 23, 29]);

function reward(parts: Partial<ChronicleReward>): ChronicleReward {
  return { coins: 0, packs: 0, shards: 0, cards: [], ...parts };
}

function tiers(reached: number): ChronicleTier[] {
  return Array.from({ length: 31 }, (_, index) => {
    const tier = index + 1;
    const piece = PIECES.find((candidate) => candidate.tier === tier);
    const last = tier === 31;
    const free = last || MILESTONES.has(tier) ? reward({ packs: 1 }) : reward({ coins: 20 });
    let premium: ChronicleReward;
    if (last) premium = reward({ cards: [card("P057", "Holdout", "neutrals", "omega", ["prima-loro", "Prima loro"])] });
    else if (MILESTONES.has(tier)) premium = reward({ packs: 2 });
    else if (tier === 10) premium = reward({ cards: [card("P057", "Holdout", "neutrals", "omega", ["gold", "Oro"])] });
    else if (piece?.card && piece.kind !== "moment" && piece.card.rarity.rank <= 4) premium = reward({ cards: [piece.card] });
    else if (piece?.kind === "moment") premium = piece.card?.variant ? reward({ cards: [piece.card] }) : reward({ packs: 2 });
    else if (piece) premium = reward({ shards: 2 });
    else if (tier === 25) premium = reward({ shards: 3 });
    else premium = reward({ coins: 30 });
    return { tier, points: tier * 50, free, premium, reached: tier <= reached };
  });
}

function chronicle(now: number, reached: number, extra: { total?: number; premium?: boolean; cardSeen?: boolean; unseen?: number }): Chronicle {
  const total = extra.total ?? reached * 50 + 35;
  return {
    id: "prova",
    month: "2026-12-01",
    title: "La Cronaca di Holdout",
    description:
      "Efisio Puddu era al centro dell'Ora Zero, e da allora tiene la chiave di volta del sigillo. Gioca Holdout per svelare la sua storia: un pezzo ogni due traguardi.",
    starts_at: new Date(now - 12 * 86_400_000).toISOString(),
    ends_at: new Date(now + 19 * 86_400_000 + 5 * 3_600_000).toISOString(),
    protagonist: HOLDOUT,
    tier_count: 31,
    tier_points: 50,
    daily_cap: 100,
    points: { play: 10, win: 15, first_of_day: 25 },
    premium_price: 1000,
    pieces: PIECES.map((piece) =>
      piece.tier <= reached ? { ...piece, locked: false as const } : { tier: piece.tier, kind: piece.kind, locked: true as const },
    ),
    tiers: tiers(reached),
    me: {
      total,
      today: Math.min(100, total % 120),
      reached,
      premium: extra.premium ?? false,
      card: { opening_id: "prova-carta", seen: extra.cardSeen ?? true, granted_at: new Date(now).toISOString() },
      unseen: Array.from({ length: extra.unseen ?? 0 }, (_, index) => ({
        tier: reached - index,
        track: "premium" as const,
        coins: 0,
        packs: 1,
        shards: 0,
        opening_ids: [`prova-${index}`],
      })),
    },
  };
}

function scene(name: string, now: number): ChronicleStatus {
  const next = {
    month: "2027-01-01",
    title: "La Cronaca di Moth",
    starts_at: new Date(now + 20 * 86_400_000).toISOString(),
    protagonist: card("P053", "Moth", "heroes", "alfa"),
  };
  const base = { next, server_now: new Date(now).toISOString() };
  switch (name) {
    case "inizio":
      return { ...base, chronicle: chronicle(now, 0, { total: 0, cardSeen: false }) };
    case "premium":
      return { ...base, chronicle: chronicle(now, 25, { premium: true, unseen: 2 }) };
    case "fine":
      return { ...base, chronicle: chronicle(now, 31, { total: 1550, premium: true }) };
    case "nessuna":
      return { ...base, chronicle: null };
    default:
      return { ...base, chronicle: chronicle(now, 12, {}) };
  }
}

export default function ChronicleTestPage() {
  return (
    <Suspense fallback={null}>
      <ChronicleTestScene />
    </Suspense>
  );
}

function ChronicleTestScene() {
  const name = useSearchParams().get("s") ?? "meta";
  // A fixed instant, so the scene is the same at every reload.
  const now = Date.parse("2026-12-12T15:00:00Z");
  if (name === "casella") {
    const status = scene("meta", now);
    const news = scene("premium", now);
    return (
      <main className="flex flex-col gap-3 p-3">
        <p className="text-sm font-bold text-muted">La riga della home, con la Cronaca:</p>
        <div className="flex gap-2">
          <span className="flex min-h-12 flex-1 items-center bg-panel px-3 font-display text-[17px] uppercase">Obiettivi</span>
          <span className="tile flex min-h-12 flex-[1.6_1_0] items-center bg-comic-yellow px-3 font-display text-[15px] uppercase text-black">
            Evento
          </span>
          <ChronicleHomeTile status={status} />
        </div>
        <p className="text-sm font-bold text-muted">Con un premio da aprire:</p>
        <div className="flex gap-2">
          <span className="flex min-h-12 flex-1 items-center bg-panel px-3 font-display text-[17px] uppercase">Obiettivi</span>
          <ChronicleHomeTile status={news} />
        </div>
      </main>
    );
  }
  return <ChronicleView key={name} fixed={scene(name, now)} />;
}
