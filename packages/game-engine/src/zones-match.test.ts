import { describe, expect, it } from "vitest";
import { mulberry32 } from "./rng.ts";
import type { AbilityFamilies } from "./types.ts";
import { makeUnit, type ZoneRules } from "./zones.ts";
import { parseZoneAnswers, ZoneChoiceNeeded } from "./zones-choice.ts";
import { ZONE_CARD_PROPOSALS } from "./zones-cards.ts";
import { ZONE_EFFECTS } from "./zones-effects.ts";
import {
  drawZoneBotDeck,
  drawZoneThreats,
  parseZonePlays,
  playZoneTurn,
  replayZoneMatch,
  startZoneMatch,
  zoneView,
  type ZoneDeckCard,
  type ZoneMatchSetup,
  type ZoneThreatOption,
  type ZoneTurnInput,
} from "./zones-match.ts";

const RULES: ZoneRules = { turns: 6, zones: 3, slots: 4, deckSize: 12, startingHand: 3, handLimit: 7, affinity: { min: 8, perAbility: 1, max: 3 } };
const FAMILIES: AbilityFamilies = {
  FOR: "body", VEL: "body", RES: "body", INT: "mind", VOL: "mind", PER: "mind",
  ENE: "power", MAG: "power", PSI: "power", COM: "craft", TEC: "craft", FUR: "craft",
};
const THREATS: ZoneThreatOption[] = [
  { id: "t1", level: 1, abilities: ["FOR"], district: "porto" },
  { id: "t2", level: 2, abilities: ["INT", "VOL"], district: "porto" },
  { id: "t3", level: 3, abilities: ["MAG", "PSI", "ENE"], district: "centro" },
  { id: "t4", level: 2, abilities: ["TEC", "COM"], district: "collina" },
  { id: "t5", level: 1, abilities: ["PER"], district: null },
];

const POOL: ZoneDeckCard[] = Object.entries(ZONE_CARD_PROPOSALS).slice(0, 120).map(([code, p], i) => ({
  code,
  definitionId: `def-${code}`,
  faction: ["heroes", "villains", "neutral"][i % 3],
  rarityRank: 1 + (i % 5),
  stats: { FOR: 3 + (i % 7), INT: 2 + (i % 5), MAG: 1 + (i % 9), TEC: i % 6 },
  cost: p.cost,
  presence: p.presence,
}));

function setup(seed: number): ZoneMatchSetup {
  const rng = mulberry32(seed);
  const player = POOL.slice(0, 12);
  const { threats, spare } = drawZoneThreats(rng, THREATS, 3);
  return { rules: RULES, threats, spareThreats: spare, families: FAMILIES, decks: { a: player, b: drawZoneBotDeck(rng, POOL, player) } };
}

/** The cheapest play the player can afford, or none. */
function cheapest(view: ReturnType<typeof zoneView>) {
  for (const h of view.hand) {
    const zone = h.costs.findIndex((c) => c !== null && c <= view.charge);
    if (zone >= 0) return [{ hid: h.hid, zone }];
  }
  return [];
}

/**
 * A whole match as the server plays it: each turn replayed from the start with the answers
 * given so far; every choice asked gets `answer(options)` and the turn is played again.
 */
function serverMatch(s: ZoneMatchSetup, seed: number, answer: (count: number, optional: boolean) => number) {
  const turns: ZoneTurnInput[] = [];
  let asked = 0;
  for (;;) {
    const { match } = replayZoneMatch(s, seed, turns, ZONE_EFFECTS);
    if (zoneView(match).over) return { turns, asked, match };
    const plays = cheapest(zoneView(match));
    const answers: number[] = [];
    for (;;) {
      const { match: m } = replayZoneMatch(s, seed, turns, ZONE_EFFECTS);
      try {
        playZoneTurn(m, plays, answers);
        break;
      } catch (error) {
        if (!(error instanceof ZoneChoiceNeeded)) throw error;
        asked += 1;
        expect(error.answered).toBe(answers.length);
        answers.push(answer(error.choice.options.length, error.choice.optional));
      }
    }
    turns.push({ plays, answers });
  }
}

describe("zone match on the server", () => {
  it("draws threats of different districts and a bot deck of the same rarities", () => {
    const s = setup(5);
    const districts = s.threats.map((t) => THREATS.find((x) => x.id === t.id)!.district);
    expect(new Set(districts).size).toBe(3);
    expect(s.decks.b).toHaveLength(12);
    expect(new Set(s.decks.b.map((c) => c.code)).size).toBe(12);
    expect(s.decks.b.map((c) => c.rarityRank).sort()).toEqual(s.decks.a.map((c) => c.rarityRank).sort());
  });

  it("replays to the same state from the seed and the player's plays", () => {
    const s = setup(9);
    const { turns, match: live } = serverMatch(s, 1234, () => 0);
    const again = replayZoneMatch(s, 1234, turns, ZONE_EFFECTS).match;
    expect(zoneView(again)).toEqual(zoneView(live));
    expect(turns).toHaveLength(6);
    expect(zoneView(again).turn).toBe(6);
    expect(zoneView(again).result).not.toBeNull();
    expect(() => playZoneTurn(again, [])).toThrow("over");
  });

  it("shows the player only what they may see", () => {
    const view = zoneView(startZoneMatch(setup(3), 77, ZONE_EFFECTS));
    expect(view.turn).toBe(1);
    expect(view.charge).toBe(1);
    expect(view.hand).toHaveLength(4);
    expect(view.foe.hand).toBe(4);
    expect(view.districts.map((d) => d.threat !== null)).toEqual([true, false, false]);
    expect(JSON.stringify(view)).not.toContain("deckOrder");
    expect(view.hand.every((h) => h.costs.length === 3)).toBe(true);
  });

  it("refuses an illegal play and leaves the match as it was", () => {
    const m = startZoneMatch(setup(4), 8, ZONE_EFFECTS);
    const dear = m.g.s.sides.a.hand.find((h) => h.card.cost > 1)!;
    const before = zoneView(m);
    expect(() => playZoneTurn(m, [{ hid: dear.hid, zone: 0 }])).toThrow();
    expect(zoneView(m)).toEqual(before);
    expect(() => playZoneTurn(m, [{ hid: 999, zone: 0 }])).toThrow();
    expect(m.played).toBe(0);
  });

  it("reads the client's plays as plain numbers only", () => {
    expect(parseZonePlays([{ hid: 3, zone: 1 }], 7)).toEqual([{ hid: 3, zone: 1 }]);
    expect(() => parseZonePlays([{ hid: "3", zone: 1 }], 7)).toThrow();
    expect(() => parseZonePlays({ hid: 3 }, 7)).toThrow();
    expect(() => parseZonePlays(Array.from({ length: 8 }, (_, i) => ({ hid: i, zone: 0 })), 7)).toThrow();
  });

  it("stops for every choice of the player's effects and replays the same with the answers", () => {
    let asked = 0;
    for (let seed = 1; seed <= 30 && asked === 0; seed++) {
      const s = setup(seed);
      const first = serverMatch(s, seed * 11, (count, optional) => (optional ? -1 : count - 1));
      asked = first.asked;
      const again = replayZoneMatch(s, seed * 11, first.turns, ZONE_EFFECTS).match;
      expect(zoneView(again)).toEqual(zoneView(first.match));
    }
    expect(asked).toBeGreaterThan(0);
  });

  it("refuses answers nobody asked for, and answers out of range", () => {
    const m = startZoneMatch(setup(2), 5, ZONE_EFFECTS);
    expect(() => playZoneTurn(m, [], [0])).toThrow("Too many answers");
    expect(() => parseZoneAnswers([0, "1"], 9)).toThrow();
    expect(() => parseZoneAnswers([-2], 9)).toThrow();
    expect(parseZoneAnswers(undefined, 9)).toEqual([]);
    expect(parseZoneAnswers([2, -1], 9)).toEqual([2, -1]);
  });

  it("covers the cards an effect of the bot hides, and their Presenza, until the match is over", () => {
    const m = startZoneMatch(setup(6), 3, ZONE_EFFECTS);
    const g = m.g;
    const card = (code: string, presence: number) => ({ code, faction: "villains", rarityRank: 4, stats: { FOR: 1 }, cost: 3, presence });
    const veil = makeUnit(g, "b", 0, card("P260", 6));
    const friend = makeUnit(g, "b", 0, card("P001", 5));
    const other = makeUnit(g, "b", 1, card("P002", 4));
    g.s.units.push(veil, friend, other);
    g.s.log.push({ turn: 1, text: "b: P001 nel quartiere 1", uid: friend.uid });
    const view = zoneView(m, g.s.log.slice(-1));
    const zone0 = view.districts[0];
    expect(zone0.units.map((u) => u.covered)).toEqual([true, true]);
    expect(zone0.units.every((u) => u.code === null && u.presence === null && u.cost === null)).toBe(true);
    expect(zone0.covered).toBe(2);
    expect(zone0.totals.b).toBe(0);
    expect(zone0.leader).toBeNull();
    expect(view.districts[1].units[0]).toMatchObject({ code: "P002", covered: false, presence: 4 });
    expect(view.lastTurn[0].text).toBe("b: carta coperta nel quartiere 1");
    expect(JSON.stringify(view.districts[0])).not.toContain("P260");
    expect(zoneView(m, [], "b").districts[0].units.every((u) => !u.covered)).toBe(true);
    m.played = 6;
    expect(zoneView(m).districts[0].units.every((u) => !u.covered)).toBe(true);
  });

  it("shows the player what their effects let them see, and the threat they peeked at", () => {
    const m = startZoneMatch(setup(7), 4, ZONE_EFFECTS);
    m.g.s.seen.a.push({ kind: "threat", turn: 1, source: "P004", zone: 2 }, { kind: "hand", turn: 1, source: "P037", codes: ["P009"] });
    m.g.s.seen.b.push({ kind: "threat", turn: 1, source: "P088", zone: 1 });
    const view = zoneView(m);
    expect(view.districts.map((d) => [d.threat !== null, d.peeked])).toEqual([[true, false], [false, false], [true, true]]);
    expect(view.seen).toHaveLength(2);
  });

  it("asks sensible choices across the whole catalog, and replays them exactly", () => {
    const all: ZoneDeckCard[] = Object.entries(ZONE_CARD_PROPOSALS).map(([code, p], i) => ({
      code,
      definitionId: `def-${code}`,
      faction: ["heroes", "villains", "neutrals"][i % 3],
      rarityRank: 1 + (i % 5),
      stats: { FOR: (i * 7) % 11, INT: (i * 3) % 11, MAG: (i * 5) % 11, TEC: i % 11, PER: (i * 2) % 11 },
      cost: p.cost,
      presence: p.presence,
    }));
    let asked = 0;
    const sources = new Set<string>();
    for (let seed = 1; seed <= 8; seed++) {
      const rng = mulberry32(seed * 101);
      const player = [...all].sort(() => rng() - 0.5).slice(0, 12);
      const { threats, spare } = drawZoneThreats(rng, THREATS, 3);
      const s: ZoneMatchSetup = { rules: RULES, threats, spareThreats: spare, families: FAMILIES, decks: { a: player, b: drawZoneBotDeck(rng, all, player) } };
      const pick = mulberry32(seed);
      const turns: ZoneTurnInput[] = [];
      for (;;) {
        const { match } = replayZoneMatch(s, seed, turns, ZONE_EFFECTS);
        if (zoneView(match).over) break;
        const view = zoneView(match);
        const plays: ZoneTurnInput["plays"] = [];
        let left = view.charge;
        for (const h of view.hand) {
          const zone = h.costs.findIndex((c, z) => c !== null && c <= left && !plays.some((p) => p.zone === z));
          if (zone >= 0) {
            plays.push({ hid: h.hid, zone });
            left -= h.costs[zone]!;
          }
        }
        const answers: number[] = [];
        for (;;) {
          try {
            playZoneTurn(replayZoneMatch(s, seed, turns, ZONE_EFFECTS).match, plays, answers);
            break;
          } catch (error) {
            if (!(error instanceof ZoneChoiceNeeded)) throw error;
            const { choice } = error;
            asked += 1;
            expect(choice.options.length).toBeGreaterThan(0);
            expect(choice.optional || choice.options.length > 1).toBe(true);
            if (choice.source) sources.add(choice.source);
            const n = choice.options.length + (choice.optional ? 1 : 0);
            const k = Math.floor(pick() * n);
            answers.push(k >= choice.options.length ? -1 : k);
          }
        }
        turns.push({ plays, answers });
      }
      const a = replayZoneMatch(s, seed, turns, ZONE_EFFECTS).match;
      const b = replayZoneMatch(s, seed, turns, ZONE_EFFECTS).match;
      expect(zoneView(a)).toEqual(zoneView(b));
      expect(zoneView(a).over).toBe(true);
    }
    expect(asked).toBeGreaterThan(2);
    expect(sources.size).toBeGreaterThan(1);
  }, 30_000);
});
