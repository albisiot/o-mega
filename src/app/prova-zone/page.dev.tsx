"use client";

// Modalità a zone (docs/ZONES.md), phase 1: the test page, played in the browser with the engine
// (the real match is played by the server). A development-only page: next.config.ts serves
// *.dev.tsx pages in `next dev` only, so it is never part of the published site. Nothing is saved.
// Twenty-four characters with their real Costo, Presenza and effect. Scenes:
//   /prova-zone/              build a deck of twelve, then play against the bot
//   /prova-zone/?s=partita    turn 1 of a match, the deck already chosen
//   /prova-zone/?s=meta       turn 4, the board half full (both sides played by the bot)
//   /prova-zone/?s=fine       the end of a match played by the bot on both sides

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import {
  ZONE_CARD_PROPOSALS,
  ZONE_EFFECTS,
  chooseZoneBotPlays,
  drawZoneBotDeck,
  mulberry32,
  playZoneTurn,
  startZoneMatch,
  zoneView,
  type ZoneDeckCard,
  type ZoneMatch,
  type ZoneMatchSetup,
  type ZonePlay,
} from "@o-mega/game-engine";
import { ZoneDeckPicker } from "@/components/zone-deck-picker";
import { ZoneMatchScreen } from "@/components/zone-match-screen";
import { balance } from "@/config/balance";
import { useLockedScreen } from "@/lib/use-locked-screen";
import type { ZoneCardInfo, ZoneOwnedCard, ZoneThreatInfo } from "@/lib/zones";

const FAMILIES = { FOR: "body", VEL: "body", RES: "body", INT: "mind", VOL: "mind", PER: "mind", ENE: "power", MAG: "power", PSI: "power", COM: "craft", TEC: "craft", FUR: "craft" };
const RANK: Record<string, number> = { delta: 1, gamma: 2, beta: 3, alfa: 4, omega: 5 };
const Z = balance.zones;
const RULES = { turns: Z.turns, zones: Z.zones, slots: Z.slots, deckSize: Z.deckSize, startingHand: Z.startingHand, handLimit: Z.handLimit, affinity: Z.affinity };

/** Code, name, faction, rarity, abilities (from the catalog on 5 December 2026). */
const CHARACTERS: [string, string, string, string, Record<string, number>][] = [
  ["P014", "Lacuna", "villains", "delta", { COM:4,ENE:4,FOR:5,FUR:6,INT:5,MAG:4,PER:5,PSI:3,RES:3,TEC:5,VEL:6,VOL:4 }],
  ["P027", "Vulgate", "neutrals", "gamma", { COM:5,ENE:3,FOR:2,FUR:7,INT:1,MAG:2,PER:8,PSI:10,RES:6,TEC:3,VEL:4,VOL:4 }],
  ["P033", "Cathode", "heroes", "gamma", { COM:1,ENE:10,FOR:7,FUR:2,INT:3,MAG:4,PER:4,PSI:5,RES:8,TEC:2,VEL:3,VOL:6 }],
  ["P036", "Swarf", "villains", "gamma", { COM:4,ENE:6,FOR:5,FUR:2,INT:6,MAG:5,PER:4,PSI:3,RES:4,TEC:8,VEL:5,VOL:3 }],
  ["P048", "Hapax", "heroes", "beta", { COM:6,ENE:3,FOR:2,FUR:4,INT:3,MAG:10,PER:1,PSI:10,RES:1,TEC:2,VEL:7,VOL:8 }],
  ["P057", "Holdout", "neutrals", "omega", { COM:10,ENE:0,FOR:1,FUR:6,INT:10,MAG:1,PER:4,PSI:1,RES:10,TEC:7,VEL:1,VOL:10 }],
  ["P067", "Odonate", "villains", "delta", { COM:3,ENE:5,FOR:2,FUR:5,INT:7,MAG:3,PER:6,PSI:7,RES:3,TEC:8,VEL:4,VOL:1 }],
  ["P072", "Tacet", "villains", "gamma", { COM:2,ENE:3,FOR:2,FUR:8,INT:6,MAG:4,PER:6,PSI:10,RES:1,TEC:3,VEL:5,VOL:5 }],
  ["P078", "Novissima", "heroes", "alfa", { COM:5,ENE:10,FOR:10,FUR:3,INT:4,MAG:2,PER:4,PSI:2,RES:1,TEC:1,VEL:10,VOL:6 }],
  ["P095", "Raster", "heroes", "delta", { COM:6,ENE:10,FOR:4,FUR:5,INT:4,MAG:2,PER:1,PSI:1,RES:4,TEC:4,VEL:6,VOL:7 }],
  ["P104", "Aion", "villains", "omega", { COM:1,ENE:10,FOR:0,FUR:1,INT:10,MAG:8,PER:8,PSI:10,RES:1,TEC:5,VEL:1,VOL:6 }],
  ["P121", "Impetus", "heroes", "alfa", { COM:9,ENE:8,FOR:10,FUR:5,INT:1,MAG:0,PER:4,PSI:0,RES:7,TEC:1,VEL:10,VOL:3 }],
  ["P128", "Bisque", "villains", "gamma", { COM:2,ENE:3,FOR:1,FUR:8,INT:8,MAG:2,PER:10,PSI:4,RES:0,TEC:6,VEL:5,VOL:6 }],
  ["P144", "Dosimeter", "heroes", "delta", { COM:0,ENE:0,FOR:2,FUR:6,INT:10,MAG:1,PER:5,PSI:0,RES:8,TEC:10,VEL:3,VOL:9 }],
  ["P155", "Almoner", "villains", "delta", { COM:2,ENE:1,FOR:4,FUR:4,INT:9,MAG:0,PER:7,PSI:0,RES:5,TEC:9,VEL:3,VOL:10 }],
  ["P168", "Hireling", "neutrals", "gamma", { COM:1,ENE:9,FOR:4,FUR:8,INT:7,MAG:1,PER:0,PSI:1,RES:6,TEC:5,VEL:10,VOL:3 }],
  ["P172", "Portitor", "heroes", "beta", { COM:0,ENE:2,FOR:5,FUR:3,INT:6,MAG:9,PER:10,PSI:1,RES:6,TEC:4,VEL:2,VOL:9 }],
  ["P181", "Principal", "villains", "alfa", { COM:4,ENE:1,FOR:8,FUR:0,INT:6,MAG:10,PER:9,PSI:1,RES:10,TEC:0,VEL:0,VOL:9 }],
  ["P182", "Quarantine", "heroes", "alfa", { COM:2,ENE:10,FOR:5,FUR:5,INT:8,MAG:1,PER:2,PSI:1,RES:7,TEC:4,VEL:4,VOL:9 }],
  ["P244", "Folata", "heroes", "gamma", { COM:5,ENE:4,FOR:4,FUR:8,INT:1,MAG:0,PER:7,PSI:3,RES:4,TEC:4,VEL:10,VOL:5 }],
  ["P251", "Novizia", "heroes", "beta", { COM:9,ENE:2,FOR:4,FUR:0,INT:3,MAG:7,PER:7,PSI:5,RES:4,TEC:1,VEL:9,VOL:6 }],
  ["P270", "Postilla", "neutrals", "delta", { COM:2,ENE:2,FOR:3,FUR:8,INT:8,MAG:5,PER:9,PSI:1,RES:6,TEC:2,VEL:8,VOL:0 }],
  ["P336", "Lattice", "neutrals", "beta", { COM:6,ENE:2,FOR:5,FUR:10,INT:4,MAG:0,PER:6,PSI:1,RES:10,TEC:3,VEL:7,VOL:3 }],
  ["P338", "Limatura", "neutrals", "beta", { COM:4,ENE:10,FOR:4,FUR:0,INT:7,MAG:1,PER:6,PSI:0,RES:6,TEC:8,VEL:3,VOL:8 }],
];

const THREATS = [
  { id: "t-porto", name: "Rapina al treno blindato", level: 3, abilities: ["FOR", "VEL", "COM"] },
  { id: "t-centro", name: "Inseguimento sui tetti", level: 2, abilities: ["VEL", "FUR"] },
  { id: "t-alti", name: "Robot impazzito", level: 4, abilities: ["FOR", "TEC", "INT", "PER"] },
  { id: "t-extra", name: "Golem di cemento", level: 5, abilities: ["FOR", "RES", "ENE", "COM", "VOL"] },
];

const CARDS: ZoneOwnedCard[] = CHARACTERS.map(([code, name, faction, rarity]) => ({
  instanceId: `i-${code}`,
  definitionId: `d-${code}`,
  code,
  name,
  faction,
  rarity,
  cost: ZONE_CARD_PROPOSALS[code].cost,
  presence: ZONE_CARD_PROPOSALS[code].presence,
  effect: ZONE_CARD_PROPOSALS[code].text,
})).sort((x, y) => x.cost - y.cost || x.code.localeCompare(y.code));
const BY_CODE = new Map<string, ZoneCardInfo>(CARDS.map((c) => [c.code, c]));
const DECK_CARDS: ZoneDeckCard[] = CHARACTERS.map(([code, , faction, rarity, stats]) => ({
  code,
  definitionId: `d-${code}`,
  faction,
  rarityRank: RANK[rarity],
  stats,
  cost: ZONE_CARD_PROPOSALS[code].cost,
  presence: ZONE_CARD_PROPOSALS[code].presence,
}));
const THREAT_INFO = new Map<string, ZoneThreatInfo>(THREATS.map((t) => [t.id, { name: t.name, district: null }]));

function newMatch(definitionIds: string[], seed: number): ZoneMatch {
  const rng = mulberry32(seed);
  const a = definitionIds.map((id) => DECK_CARDS.find((c) => c.definitionId === id)!);
  const setup: ZoneMatchSetup = {
    rules: RULES,
    threats: THREATS.slice(0, 3).map(({ id, level, abilities }) => ({ id, level, abilities })),
    spareThreats: THREATS.slice(3).map(({ id, level, abilities }) => ({ id, level, abilities })),
    families: FAMILIES,
    decks: { a, b: drawZoneBotDeck(rng, DECK_CARDS, a) },
  };
  return startZoneMatch(setup, seed, ZONE_EFFECTS);
}

/** Plays `turns` turns with the bot's choices on the player's side too. */
function autoplay(m: ZoneMatch, turns: number) {
  let last = [] as ReturnType<typeof playZoneTurn>;
  for (let i = 0; i < turns; i++) last = playZoneTurn(m, chooseZoneBotPlays(m.g, "a", mulberry32(100 + i)));
  return last;
}

const FIRST_DECK = CARDS.slice(0, 12).map((c) => c.definitionId);

const SCENES: Record<string, () => { deck: string[]; turns: number } | null> = {
  "": () => null,
  partita: () => ({ deck: FIRST_DECK, turns: 0 }),
  meta: () => ({ deck: FIRST_DECK, turns: 3 }),
  fine: () => ({ deck: FIRST_DECK, turns: 6 }),
};

function Scene() {
  const scene = useSearchParams().get("s") ?? "";
  const start = useMemo(() => (SCENES[scene] ?? SCENES[""])(), [scene]);
  const [deck, setDeck] = useState<string[]>(start?.deck ?? []);
  const [state, setState] = useState(() => {
    if (!start) return null;
    const m = newMatch(start.deck, 7);
    return { m, lastTurn: autoplay(m, start.turns), round: 0 };
  });
  useLockedScreen(true);
  useEffect(() => {
    (window as unknown as { __SCENES: string[] }).__SCENES = Object.keys(SCENES);
    document.documentElement.dataset.done = "1";
  }, []);

  if (state) {
    const view = zoneView(state.m, state.lastTurn);
    const status = view.result ? (view.result.winner === "a" ? "won" : view.result.winner === "b" ? "lost" : "draw") : "active";
    return (
      <main className="game-shell">
        <ZoneMatchScreen
          view={view}
          status={status}
          cardOf={(code) => BY_CODE.get(code)}
          threatOf={(id) => THREAT_INFO.get(id)}
          busy={false}
          error={null}
          onPlay={(plays: ZonePlay[]) => {
            const lastTurn = playZoneTurn(state.m, plays);
            setState({ m: state.m, lastTurn, round: state.round + 1 });
          }}
          onNewMatch={() => {
            const m = newMatch(deck, 7 + state.round + 1);
            setState({ m, lastTurn: [], round: state.round + 1 });
          }}
          onChangeDeck={() => setState(null)}
        />
      </main>
    );
  }
  return (
    <div className="game-shell text-foreground">
      <header className="mx-auto flex w-full max-w-md shrink-0 items-center gap-2 px-3 pb-1 pt-2">
        <h1 className="font-display text-2xl uppercase leading-8">Quartieri · prova</h1>
      </header>
      <main className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <div className="mx-auto flex w-full max-w-md flex-col gap-2 px-3 pb-4 pt-1">
          <button
            type="button"
            disabled={deck.length < Z.deckSize}
            onClick={() => setState({ m: newMatch(deck, 7), lastTurn: [], round: 0 })}
            className="btn btn-primary min-h-12 px-2 text-[15px] disabled:opacity-45"
          >
            {deck.length < Z.deckSize ? `Scegli ancora ${Z.deckSize - deck.length}` : "Gioca contro il bot"}
          </button>
          <ZoneDeckPicker cards={CARDS} chosen={deck} size={Z.deckSize} onChange={setDeck} />
        </div>
      </main>
    </div>
  );
}

export default function ProvaZonePage() {
  return (
    <Suspense>
      <Scene />
    </Suspense>
  );
}
