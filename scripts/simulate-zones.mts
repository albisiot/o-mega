// Simulates the Modalità a zone (docs/ZONES.md) between the greedy bots of zones-ai.ts, with
// the Costo, Presenza and effects of zones-cards.ts / zones-effects-*.ts, on a catalog dump.
// It measures:
//   rarity  decks of 12 cards of a rarity against decks of the rarity below (sides swapped);
//   cards   random decks of one rarity: each card's wins when in the deck, against its
//           rarity's average, and how often the bots play it;
//   mixed   random decks from the whole catalog: the average wins of the cards of each rarity
//           (the realistic check of «più rara più forte»);
//   repeat  the same match twice from the same seed gives the same result.
// The threats are those of Nuova Megara (not rare), three per match; their rules (modifiers)
// do not act in phase 0, only the affinity.
//
// The dump: npx supabase db query --linked -f scripts/emergency-catalog.sql > emergency-raw.json
// Usage: node scripts/simulate-zones.mts <emergency-raw.json> [--matches 400] [--seed 1]
//   [--report rarity,cards,mixed,repeat] [--top 8] [--bonus gamma=1,beta=2,alfa=3,omega=4]
//
// --bonus adds Presenza to every card of a rarity, --cost adds to its Costo (at least 1), for this
// run only (to try a change): --cost beta=-1,alfa=-1. A rarity followed by a Costo limits the bonus
// to the cards of that rarity and Costo: --bonus delta1=1.

import { readFileSync } from "node:fs";
import { balance } from "../src/config/balance.ts";
import {
  chooseZoneBotPlays,
  createZoneGame,
  isZoneGameOver,
  mulberry32,
  resolveZoneTurn,
  shuffle,
  startZoneTurn,
  zoneResult,
  ZONE_CARD_PROPOSALS,
  ZONE_EFFECTS,
  type AbilityFamilies,
  type Rng,
  type Side,
  type Threat,
  type ZoneCard,
  type ZoneRules,
} from "../packages/game-engine/src/index.ts";

type DumpCard = { code: string; faction: string; rank: number; rarity: string; stats: Record<string, number>; active: boolean };
type DumpThreat = { id: string; code: string; level: number; abilities: string[]; active: boolean; region: string; rarity: string | null; district: string | null };
type Dump = { cards: DumpCard[]; threats: DumpThreat[]; abilities: { code: string; family: string }[] };

const args = process.argv.slice(2);
const option = (name: string, fallback: string) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : fallback;
};
const file = args[0];
if (!file || file.startsWith("--")) throw new Error("Usage: node scripts/simulate-zones.mts <emergency-raw.json> [--matches 400]");
const raw = JSON.parse(readFileSync(file, "utf8")) as { rows?: { data: Dump }[] } & Partial<Dump>;
const data: Dump = raw.rows ? raw.rows[0].data : (raw as Dump);
const MATCHES = Number(option("matches", "400"));
const SEED = Number(option("seed", "1"));
const TOP = Number(option("top", "8"));
const REPORTS = option("report", "rarity,cards,mixed,repeat").split(",");
const perRarity = (name: string): Record<string, number> =>
  Object.fromEntries(
    option(name, "").split(",").filter(Boolean).map((pair) => {
      const [rarity, value] = pair.split("=");
      return [rarity, Number(value)];
    }),
  );
const BONUS = perRarity("bonus");
const COST = perRarity("cost");

const Z = balance.zones;
const RULES: ZoneRules = { turns: Z.turns, zones: Z.zones, slots: Z.slots, deckSize: Z.deckSize, startingHand: Z.startingHand, handLimit: Z.handLimit, affinity: Z.affinity };
const FAMILIES: AbilityFamilies = Object.fromEntries(data.abilities.map((a) => [a.code, a.family]));
const RARITIES = ["delta", "gamma", "beta", "alfa", "omega"];
const NAMES: Record<string, string> = { delta: "Delta", gamma: "Gamma", beta: "Beta", alfa: "Alfa", omega: "Omega" };

const CARDS: (ZoneCard & { rarity: string })[] = data.cards
  .filter((c) => c.active && ZONE_CARD_PROPOSALS[c.code])
  .map((c) => {
    const cost = Math.max(1, ZONE_CARD_PROPOSALS[c.code].cost + (COST[c.rarity] ?? 0));
    const presence = ZONE_CARD_PROPOSALS[c.code].presence + (BONUS[c.rarity] ?? 0) + (BONUS[`${c.rarity}${cost}`] ?? 0);
    return { code: c.code, faction: c.faction, rarityRank: c.rank, rarity: c.rarity, stats: c.stats, cost, presence };
  });
const BY_RARITY = Object.fromEntries(RARITIES.map((r) => [r, CARDS.filter((c) => c.rarity === r)]));
const THREATS: Threat[] = data.threats
  .filter((t) => t.active && t.region === "megara" && !t.rarity)
  .map((t) => ({ id: t.id, level: t.level, abilities: t.abilities }));
const DISTRICT = new Map(data.threats.map((t) => [t.id, t.district]));
const missingEffects = Object.entries(ZONE_CARD_PROPOSALS).filter(([code, p]) => p.text && !ZONE_EFFECTS[code]).map(([code]) => code);

/** Three threats of different districts when possible, plus three spare ones (Millenario). */
function drawThreats(rng: Rng): { threats: Threat[]; spare: Threat[] } {
  const pool = shuffle(rng, THREATS);
  const threats: Threat[] = [];
  const seen = new Set<string | null | undefined>();
  for (const t of pool) {
    if (threats.length === 3) break;
    const d = DISTRICT.get(t.id);
    if (d && seen.has(d)) continue;
    seen.add(d);
    threats.push(t);
  }
  for (const t of pool) if (threats.length < 3 && !threats.includes(t)) threats.push(t);
  return { threats, spare: pool.filter((t) => !threats.includes(t)).slice(0, 3) };
}

const deckOf = (rng: Rng, pool: ZoneCard[]) => shuffle(rng, pool).slice(0, RULES.deckSize);

type Outcome = { winner: Side | null; played: Record<Side, string[]> };

function playMatch(decks: Record<Side, ZoneCard[]>, seed: number): Outcome {
  const rng = mulberry32(seed);
  const { threats, spare } = drawThreats(rng);
  const g = createZoneGame({ rules: RULES, threats, spareThreats: spare, decks, families: FAMILIES, effects: ZONE_EFFECTS, rng });
  const played: Record<Side, string[]> = { a: [], b: [] };
  while (!isZoneGameOver(g)) {
    startZoneTurn(g);
    const plays = { a: chooseZoneBotPlays(g, "a", mulberry32(seed + g.s.turn)), b: chooseZoneBotPlays(g, "b", mulberry32(seed * 7 + g.s.turn)) };
    for (const side of ["a", "b"] as Side[]) {
      for (const p of plays[side]) played[side].push(g.s.sides[side].hand.find((h) => h.hid === p.hid)!.card.code);
    }
    resolveZoneTurn(g, plays);
  }
  return { winner: zoneResult(g).winner, played };
}

const pct = (n: number, d: number) => (d ? `${((100 * n) / d).toFixed(1)}%` : "-");
console.log(`Modalità a zone — ${CARDS.length} carte, ${THREATS.length} Minacce di Nuova Megara, seme ${SEED}${Object.keys(BONUS).length ? `, bonus ${JSON.stringify(BONUS)}` : ""}${Object.keys(COST).length ? `, costo ${JSON.stringify(COST)}` : ""}`);
if (missingEffects.length) console.log(`Effetti non ancora scritti (contano come carte senza effetto): ${missingEffects.length}`);

const started = Date.now();
let matchesPlayed = 0;

if (REPORTS.includes("rarity")) {
  console.log(`\n## Rarità contro la rarità sotto (${MATCHES} partite ciascuna)`);
  const rng = mulberry32(SEED);
  for (let r = 1; r < RARITIES.length; r++) {
    const hi = RARITIES[r];
    const lo = RARITIES[r - 1];
    let wins = 0;
    let draws = 0;
    for (let i = 0; i < MATCHES; i++) {
      const hiSide: Side = i % 2 === 0 ? "a" : "b";
      const decks = { [hiSide]: deckOf(rng, BY_RARITY[hi]), [hiSide === "a" ? "b" : "a"]: deckOf(rng, BY_RARITY[lo]) } as Record<Side, ZoneCard[]>;
      const out = playMatch(decks, SEED * 100000 + r * 10000 + i);
      matchesPlayed++;
      if (out.winner === hiSide) wins++;
      else if (out.winner === null) draws++;
    }
    console.log(`${NAMES[hi]} contro ${NAMES[lo]}: vince la ${NAMES[hi]} ${pct(wins, MATCHES)}, pareggi ${pct(draws, MATCHES)}`);
  }
}

if (REPORTS.includes("cards")) {
  console.log(`\n## Carte dentro la loro rarità (${MATCHES} partite per rarità, mazzi a caso)`);
  const rng = mulberry32(SEED + 1);
  for (const rarity of RARITIES) {
    const pool = BY_RARITY[rarity];
    const stat = new Map<string, { games: number; wins: number; played: number }>();
    for (const c of pool) stat.set(c.code, { games: 0, wins: 0, played: 0 });
    let decisive = 0;
    for (let i = 0; i < MATCHES; i++) {
      const decks = { a: deckOf(rng, pool), b: deckOf(rng, pool) };
      const out = playMatch(decks, SEED * 200000 + RARITIES.indexOf(rarity) * 20000 + i);
      matchesPlayed++;
      if (out.winner) decisive++;
      for (const side of ["a", "b"] as Side[]) {
        for (const c of decks[side]) {
          const s = stat.get(c.code)!;
          s.games++;
          if (out.winner === side) s.wins++;
          else if (out.winner === null) s.wins += 0.5;
        }
        for (const code of out.played[side]) {
          const s = stat.get(code);
          if (s) s.played++;
        }
      }
    }
    const rows = [...stat.entries()].filter(([, s]) => s.games >= 10).map(([code, s]) => ({ code, rate: s.wins / s.games, playRate: s.played / s.games, games: s.games }));
    rows.sort((x, y) => y.rate - x.rate);
    const line = (r: (typeof rows)[number]) => {
      const p = ZONE_CARD_PROPOSALS[r.code];
      const text = p.text ? ` — ${p.text}` : "";
      return `  ${r.code} C${p.cost}/P${p.presence} vince ${(100 * r.rate).toFixed(1)}% giocata ${(100 * r.playRate).toFixed(0)}% (${r.games})${text}`;
    };
    console.log(`\n${NAMES[rarity]} (${pool.length} carte, partite decise ${pct(decisive, MATCHES)}):`);
    console.log(" le più forti:");
    rows.slice(0, TOP).forEach((r) => console.log(line(r)));
    console.log(" le più deboli:");
    rows.slice(-TOP).forEach((r) => console.log(line(r)));
    const rare = rows.filter((r) => r.playRate < 0.35);
    if (rare.length) console.log(` giocate poco (<35% delle partite in cui sono nel mazzo): ${rare.map((r) => r.code).join(", ")}`);
  }
}

if (REPORTS.includes("mixed")) {
  console.log(`
## Mazzi misti dal catalogo intero (${MATCHES} partite)`);
  const rng = mulberry32(SEED + 3);
  const stat = Object.fromEntries(RARITIES.map((r) => [r, { games: 0, wins: 0 }]));
  for (let i = 0; i < MATCHES; i++) {
    const decks = { a: deckOf(rng, CARDS), b: deckOf(rng, CARDS) };
    const out = playMatch(decks, SEED * 300000 + i);
    matchesPlayed++;
    for (const side of ["a", "b"] as Side[]) {
      for (const c of decks[side] as (ZoneCard & { rarity: string })[]) {
        stat[c.rarity].games++;
        stat[c.rarity].wins += out.winner === side ? 1 : out.winner === null ? 0.5 : 0;
      }
    }
  }
  for (const r of RARITIES) console.log(`${NAMES[r]}: le sue carte vincono ${pct(stat[r].wins, stat[r].games)} delle partite in cui sono nel mazzo`);
}

if (REPORTS.includes("repeat")) {
  const rng = mulberry32(SEED + 2);
  const decks = { a: deckOf(rng, CARDS), b: deckOf(rng, CARDS) };
  const one = playMatch(decks, 4242);
  const two = playMatch(decks, 4242);
  matchesPlayed += 2;
  console.log(`\n## Ripetizione: ${JSON.stringify(one) === JSON.stringify(two) ? "stesso risultato" : "RISULTATI DIVERSI"}`);
}

console.log(`\n${matchesPlayed} partite in ${((Date.now() - started) / 1000).toFixed(1)} s`);
