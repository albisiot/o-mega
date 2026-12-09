"use client";

// Modalità a zone (docs/ZONES.md), phase 1: the test page, played in the browser with the engine
// (the real match is played by the server). A development-only page: next.config.ts serves
// *.dev.tsx pages in `next dev` only, so it is never part of the published site. Nothing is saved.
// Twenty-eight characters with their real Costo, Presenza and effect. The match is kept as the
// server keeps it (setup, seed, turns with their answers) and replayed at every step, so a choice
// an effect asks works as on the real page. Scenes:
//   /prova-zone/              build a deck of twelve, then play against the bot
//   /prova-zone/?s=partita    turn 1 of a match, the deck already chosen
//   /prova-zone/?s=meta       turn 4, the board half full (both sides played by the bot)
//   /prova-zone/?s=fine       the end of a match played by the bot on both sides
//   /prova-zone/?s=scelta     turn 4: Postilla asks which card to take 1 Presenza from
//   /prova-zone/?s=coperte    turn 6: covered cards of the bot's, and what the player has seen
//   /prova-zone/?s=guida      the players' guide (also -effetti, -parole for its other tabs)
//   /prova-zone/?s=scheda     EDITOR → Quartieri: Postilla's sheet with its own effect
//   /prova-zone/?s=scheda-mod the same sheet with an effect built from a template
//   /prova-zone/?s=scheda-piu the same sheet with three effects: its own and two built here
// Raster (P095) has two effects everywhere here (its own and one added), to see a card with more.

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import {
  ZONE_CARD_PROPOSALS,
  ZONE_EFFECTS,
  ZoneChoiceNeeded,
  checkZoneCardEffect,
  checkZoneEffectSpec,
  chooseZoneBotPlays,
  drawZoneBotDeck,
  mulberry32,
  playZoneTurn,
  replayZoneMatch,
  zoneView,
  type ZoneChoice,
  type ZoneDeckCard,
  type ZoneEffectSpec,
  type ZoneMatchSetup,
  type ZonePlay,
  type ZoneTurnInput,
  type ZoneView,
} from "@o-mega/game-engine";
import { ZoneCardEditor } from "@/components/zone-card-editor";
import { ZoneDeckPicker } from "@/components/zone-deck-picker";
import { ZoneMatchScreen } from "@/components/zone-match-screen";
import { ZoneRulesSheet } from "@/components/zone-rules";
import { balance } from "@/config/balance";
import { useLockedScreen } from "@/lib/use-locked-screen";
import { zoneEffectInfo, type ZoneCardInfo, type ZoneOwnedCard, type ZoneThreatInfo } from "@/lib/zones";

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
  // Added on 6 December 2026 for the information effects and the covered cards.
  ["P004", "Wardmother", "neutrals", "delta", { COM:2,ENE:6,FOR:0,FUR:3,INT:5,MAG:10,PER:4,PSI:9,RES:3,TEC:1,VEL:2,VOL:9 }],
  ["P053", "Moth", "heroes", "alfa", { COM:1,ENE:1,FOR:2,FUR:10,INT:10,MAG:4,PER:8,PSI:5,RES:2,TEC:4,VEL:10,VOL:1 }],
  ["P260", "Caligine", "heroes", "omega", { COM:0,ENE:3,FOR:0,FUR:8,INT:8,MAG:9,PER:8,PSI:10,RES:3,TEC:1,VEL:2,VOL:9 }],
  ["P311", "Filigrana", "heroes", "gamma", { COM:4,ENE:5,FOR:2,FUR:10,INT:6,MAG:1,PER:8,PSI:3,RES:3,TEC:1,VEL:7,VOL:5 }],
];

const THREATS = [
  { id: "t-porto", name: "Rapina al treno blindato", level: 3, abilities: ["FOR", "VEL", "COM"] },
  { id: "t-centro", name: "Inseguimento sui tetti", level: 2, abilities: ["VEL", "FUR"] },
  { id: "t-alti", name: "Robot impazzito", level: 4, abilities: ["FOR", "TEC", "INT", "PER"] },
  { id: "t-extra", name: "Golem di cemento", level: 5, abilities: ["FOR", "RES", "ENE", "COM", "VOL"] },
];

/** The EDITOR's effects of this page: Raster keeps its own and gets a «Sempre» one more. */
const SPECS: Record<string, ZoneEffectSpec[]> = {
  P095: checkZoneCardEffect([{ template: "own" }, { template: "ongoing_self", params: { amount: 1, cond: "winning" } }]),
};

const CARDS: ZoneOwnedCard[] = CHARACTERS.map(([code, name, faction, rarity]) => ({
  instanceId: `i-${code}`,
  definitionId: `d-${code}`,
  code,
  name,
  faction,
  rarity,
  cost: ZONE_CARD_PROPOSALS[code].cost,
  presence: ZONE_CARD_PROPOSALS[code].presence,
  ...zoneEffectInfo(code, SPECS[code] ?? null),
  effectSpec: SPECS[code] ?? null,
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

/** A match as the server keeps it: replayed from these at every step. */
type Local = { setup: ZoneMatchSetup; seed: number; turns: ZoneTurnInput[]; pending: ZoneTurnInput | null };

function newMatch(definitionIds: string[], seed: number, botCodes?: string[]): Local {
  const rng = mulberry32(seed);
  const a = definitionIds.map((id) => DECK_CARDS.find((c) => c.definitionId === id)!);
  const setup: ZoneMatchSetup = {
    rules: RULES,
    threats: THREATS.slice(0, 3).map(({ id, level, abilities }) => ({ id, level, abilities })),
    spareThreats: THREATS.slice(3).map(({ id, level, abilities }) => ({ id, level, abilities })),
    families: FAMILIES,
    decks: { a, b: botCodes ? botCodes.map((code) => DECK_CARDS.find((c) => c.code === code)!) : drawZoneBotDeck(rng, DECK_CARDS, a) },
    effects: SPECS,
  };
  return { setup, seed, turns: [], pending: null };
}

/** The turn played (or waiting for one more answer, kept as `pending`). */
function advance(local: Local, input: ZoneTurnInput): Local {
  const { match } = replayZoneMatch(local.setup, local.seed, local.turns, ZONE_EFFECTS);
  try {
    playZoneTurn(match, input.plays, input.answers ?? [], input.activations ?? []);
    return { ...local, turns: [...local.turns, input], pending: null };
  } catch (error) {
    if (error instanceof ZoneChoiceNeeded) return { ...local, pending: input };
    throw error;
  }
}

/** What the screen shows: the board (half-way through the turn when a choice waits) and the choice. */
function showOf(local: Local): { view: ZoneView; choice: ZoneChoice | null } {
  const { match, lastTurn } = replayZoneMatch(local.setup, local.seed, local.turns, ZONE_EFFECTS);
  if (local.pending) {
    try {
      playZoneTurn(match, local.pending.plays, local.pending.answers ?? [], local.pending.activations ?? []);
    } catch (error) {
      if (error instanceof ZoneChoiceNeeded) return { view: zoneView(match, error.lines), choice: error.choice };
      throw error;
    }
  }
  return { view: zoneView(match, lastTurn), choice: null };
}

/** Plays `turns` turns with the bot's choices on the player's side too (first option at every choice). */
function autoplay(local: Local, turns: number, stopAtChoice = false): Local {
  for (let i = 0; i < turns; i++) {
    const { match } = replayZoneMatch(local.setup, local.seed, local.turns, ZONE_EFFECTS);
    const input = { plays: chooseZoneBotPlays(match.g, "a", mulberry32(100 + i)), answers: [] as number[] };
    let next = advance(local, input);
    if (next.pending && stopAtChoice) return next;
    while (next.pending) next = advance(local, { ...input, answers: [...(next.pending.answers ?? []), 0] });
    local = next;
  }
  return local;
}

const ADDED = new Set(["P004", "P053", "P260", "P311"]);
const FIRST_DECK = CARDS.filter((c) => !ADDED.has(c.code))
  .slice(0, 12)
  .map((c) => c.definitionId);
/** A deck with the information effects (Bisque, Wardmother, Moth, Vulgate) and Postilla's choice. */
const SEEING_DECK = ["P128", "P004", "P053", "P027", "P270", "P144", "P095", "P244", "P033", "P251", "P172", "P121"].map((code) => `d-${code}`);
/** A bot with the covering cards (Filigrana, Caligine). */
const COVERING_BOT = ["P311", "P260", "P014", "P067", "P155", "P036", "P072", "P128", "P181", "P104", "P048", "P338"];

/** A match where the player's cheap cards destroy their district on arrival (the «Distrutto» look). */
function destroyingMatch(): Local {
  const local = newMatch(FIRST_DECK, 7);
  const cheap = local.setup.decks.a.filter((c) => c.cost <= 2).map((c) => c.code);
  const effects = { ...SPECS, ...Object.fromEntries(cheap.map((code) => [code, { template: "arrive_destroy_zone", params: { cond: "always" } }])) };
  return { ...local, setup: { ...local.setup, effects } };
}

const SCENES: Record<string, () => { deck: string[]; local: Local } | null> = {
  "": () => null,
  partita: () => ({ deck: FIRST_DECK, local: newMatch(FIRST_DECK, 7) }),
  meta: () => ({ deck: FIRST_DECK, local: autoplay(newMatch(FIRST_DECK, 7), 3) }),
  fine: () => ({ deck: FIRST_DECK, local: autoplay(newMatch(FIRST_DECK, 7), 6) }),
  scelta: () => ({ deck: SEEING_DECK, local: autoplay(newMatch(SEEING_DECK, 1), 6, true) }),
  coperte: () => ({ deck: SEEING_DECK, local: autoplay(newMatch(SEEING_DECK, 2, COVERING_BOT), 5) }),
  distrutto: () => ({ deck: FIRST_DECK, local: autoplay(destroyingMatch(), 1) }),
  guida: () => null,
  "guida-effetti": () => null,
  "guida-parole": () => null,
  scheda: () => null,
  "scheda-mod": () => null,
  "scheda-piu": () => null,
};

function Scene() {
  const scene = useSearchParams().get("s") ?? "";
  const start = useMemo(() => (SCENES[scene] ?? SCENES[""])(), [scene]);
  const [deck, setDeck] = useState<string[]>(start?.deck ?? []);
  const [state, setState] = useState(() => (start ? { local: start.local, round: 0 } : null));
  useLockedScreen(true);
  useEffect(() => {
    (window as unknown as { __SCENES: string[] }).__SCENES = Object.keys(SCENES);
    document.documentElement.dataset.done = "1";
  }, []);

  if (scene.startsWith("guida")) {
    const tab = scene === "guida-effetti" ? "moments" : scene === "guida-parole" ? "words" : "rules";
    return (
      <main className="game-shell relative">
        <ZoneRulesSheet initialTab={tab} onClose={() => undefined} />
      </main>
    );
  }

  if (scene.startsWith("scheda")) {
    const effect =
      scene === "scheda-mod"
        ? [checkZoneEffectSpec({ template: "ongoing_foes", params: { amount: 2, scope: "here", cond: "losing" } })]
        : scene === "scheda-piu"
          ? checkZoneCardEffect([{ template: "own" }, { template: "end_grow" }, { template: "activate_draw" }])
          : null;
    return (
      <main className="game-shell relative">
        <ZoneCardEditor
          code="P270"
          name="Postilla"
          rarity="Delta"
          initial={{ cost: 2, presence: 4, effect }}
          busy={false}
          message={null}
          onSave={() => undefined}
          onClose={() => undefined}
        />
      </main>
    );
  }

  if (state) {
    const { view, choice } = showOf(state.local);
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
          onPlay={(plays: ZonePlay[], activations: number[]) => setState({ ...state, local: advance(state.local, { plays, answers: [], activations }) })}
          choice={choice}
          onAnswer={(answer) => {
            const pending = state.local.pending;
            if (pending) setState({ ...state, local: advance(state.local, { ...pending, answers: [...(pending.answers ?? []), answer] }) });
          }}
          onNewMatch={() => setState({ local: newMatch(deck, 7 + state.round + 1), round: state.round + 1 })}
          onChangeDeck={() => setState(null)}
          leading={<span className="btn btn-ghost h-8 w-8 shrink-0 px-0 text-[15px]">←</span>}
          trailing={
            <>
              <span className="btn btn-ghost h-8 w-8 shrink-0 px-0 text-[15px]">?</span>
              {status === "active" && <span className="btn btn-ghost h-8 shrink-0 px-2 text-[11px]">Abbandona</span>}
            </>
          }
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
            onClick={() => setState({ local: newMatch(deck, 7), round: 0 })}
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
