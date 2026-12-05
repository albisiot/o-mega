import { describe, expect, it } from "vitest";
import { mulberry32 } from "./rng.ts";
import type { AbilityFamilies } from "./types.ts";
import type { ZoneRules } from "./zones.ts";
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
    const live = startZoneMatch(s, 1234, ZONE_EFFECTS);
    const turns = [];
    while (!zoneView(live).over) {
      const plays = cheapest(zoneView(live));
      turns.push(plays);
      playZoneTurn(live, plays);
    }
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
});
