import { describe, expect, it } from "vitest";
import { mulberry32 } from "./rng.ts";
import type { AbilityFamilies, Side, Threat } from "./types.ts";
import {
  addToHand,
  changePresence,
  computeBoard,
  createZoneGame,
  eliminate,
  makeUnit,
  moveUnit,
  resolveZoneTurn,
  revealPlay,
  zoneLeaders,
  zonePlayCost,
  type ZoneCard,
  type ZoneGame,
  type ZoneRules,
} from "./zones.ts";
import { ZONE_CARD_PROPOSALS } from "./zones-cards.ts";
import { ZONE_EFFECTS } from "./zones-effects.ts";
import { ZONE_EFFECTS_BETA } from "./zones-effects-beta.ts";

const RULES: ZoneRules = { turns: 6, zones: 3, slots: 4, deckSize: 12, startingHand: 3, handLimit: 7, affinity: { min: 8, perAbility: 1, max: 3 } };
const FAMILIES: AbilityFamilies = {
  FOR: "body", VEL: "body", RES: "body", INT: "mind", VOL: "mind", PER: "mind",
  ENE: "power", MAG: "power", PSI: "power", COM: "craft", TEC: "craft", FUR: "craft",
};
const threat = (id: string, abilities: string[]): Threat => ({ id, level: abilities.length, abilities });
const THREATS = [threat("t1", ["FOR"]), threat("t2", ["INT", "VOL"]), threat("t3", ["MAG", "PSI", "ENE"])];

const BETA = [
  "P041", "P042", "P043", "P044", "P045", "P046", "P047", "P048", "P049", "P050",
  "P074", "P075", "P076", "P077", "P089", "P090", "P101", "P102", "P111", "P112",
  "P115", "P116", "P120", "P129", "P130", "P139", "P140",
  "P171", "P172", "P173", "P174", "P175", "P176", "P177", "P178", "P179",
  "P207", "P208", "P209", "P210", "P211", "P212", "P223", "P224", "P225", "P226",
  "P251", "P252", "P253", "P254", "P255", "P256", "P281", "P282", "P283", "P284", "P285", "P286",
  "P328", "P329", "P330", "P331", "P332", "P333", "P334", "P335", "P336", "P337", "P338", "P339",
];

function card(code: string, cost: number, presence: number, stats: Record<string, number> = { FOR: 5 }, faction = "heroes"): ZoneCard {
  return { code, faction, rarityRank: 2, stats, cost, presence };
}

function deck(prefix: string): ZoneCard[] {
  return Array.from({ length: 12 }, (_, i) => card(`${prefix}${i}`, (i % 6) + 1, (i % 6) + 2));
}

function game(): ZoneGame {
  return createZoneGame({ rules: RULES, threats: THREATS, decks: { a: deck("A"), b: deck("B") }, families: FAMILIES, effects: ZONE_EFFECTS, rng: mulberry32(3) });
}

/** Puts a card straight on the board (tests only). */
function place(g: ZoneGame, side: Side, zone: number, c: ZoneCard) {
  const u = makeUnit(g, side, zone, c);
  g.s.units.push(u);
  return u;
}

/** Plays a card from the hand as a normal reveal (arrival effects and reactions run). */
function play(g: ZoneGame, side: Side, zone: number, c: ZoneCard) {
  const entry = addToHand(g, side, c)!;
  return revealPlay(g, side, { hid: entry.hid, zone })!;
}

const presence = (g: ZoneGame, uid: number) => computeBoard(g).presence.get(uid);

describe("zone effects (Beta)", () => {
  it("has an effect for every Beta card with a text", () => {
    expect(BETA).toHaveLength(70);
    const missing = BETA.filter((code) => ZONE_CARD_PROPOSALS[code]?.text && !(code in ZONE_EFFECTS_BETA));
    expect(missing).toEqual([]);
  });

  it("Gavel takes +3 only from turn 5", () => {
    const g = game();
    g.s.turn = 4;
    expect(play(g, "a", 0, card("P041", 4, 6)).bonus).toBe(0);
    g.s.turn = 5;
    expect(play(g, "a", 1, card("P041", 4, 6)).bonus).toBe(3);
  });

  it("Truss cannot be moved and Carillon cannot be eliminated", () => {
    const g = game();
    const truss = place(g, "a", 0, card("P075", 5, 8));
    const carillon = place(g, "a", 1, card("P101", 5, 7));
    expect(moveUnit(g, truss, 1, "a")).toBe(false);
    expect(eliminate(g, carillon, "b")).toBe(false);
    expect(eliminate(g, truss, "b")).toBe(true);
  });

  it("Errata takes 2 from an opposing Costo 4+ card played in its district", () => {
    const g = game();
    place(g, "a", 0, card("P076", 2, 3));
    expect(play(g, "b", 0, card("big", 4, 7)).bonus).toBe(-2);
    expect(play(g, "b", 0, card("small", 3, 5)).bonus).toBe(0);
    expect(play(g, "b", 1, card("far", 5, 8)).bonus).toBe(0);
  });

  it("Codicil silences only the next opposing card played there", () => {
    const g = game();
    play(g, "a", 1, card("P115", 2, 3));
    const first = play(g, "b", 1, card("P120", 5, 8));
    const second = play(g, "b", 1, card("P207", 4, 6));
    expect(first.silenced).toBe(true);
    expect(second.silenced).toBe(false);
  });

  it("Gauger makes the opposing cards cost 1 more in its district only", () => {
    const g = game();
    place(g, "a", 2, card("P130", 2, 3));
    const hid = g.s.sides.b.hand[0].hid;
    const base = g.s.sides.b.hand[0].card.cost;
    expect(zonePlayCost(g, "b", hid, 2)).toBe(base + 1);
    expect(zonePlayCost(g, "b", hid, 0)).toBe(base);
    expect(zonePlayCost(g, "a", g.s.sides.a.hand[0].hid, 2)).toBe(g.s.sides.a.hand[0].card.cost);
  });

  it("Recesso sends a loss back to the opposing card that caused it", () => {
    const g = game();
    const r = place(g, "a", 0, card("P224", 4, 5));
    const foe = place(g, "b", 0, card("foe", 3, 6));
    changePresence(g, r, -2, foe);
    expect(r.bonus).toBe(-2);
    expect(foe.bonus).toBe(-2);
  });

  it("Egida never loses more than 1 to a single effect", () => {
    const g = game();
    const e = place(g, "a", 0, card("P252", 4, 6));
    changePresence(g, e, -4, null);
    expect(e.bonus).toBe(-1);
  });

  it("Antidoto stops the opposing «Sempre» effects there, and frees them when it goes", () => {
    const g = game();
    const tribune = place(g, "b", 1, card("P207", 4, 6));
    const mate = place(g, "b", 1, card("m", 1, 3));
    expect(presence(g, mate.uid)).toBe(4);
    const antidoto = play(g, "a", 1, card("P330", 5, 7));
    expect(tribune.silenced).toBe(true);
    expect(presence(g, mate.uid)).toBe(3);
    eliminate(g, antidoto, "b");
    expect(tribune.silenced).toBe(false);
    expect(presence(g, mate.uid)).toBe(4);
  });

  it("Emendatio becomes a copy of the weakest opposing card there", () => {
    const g = game();
    place(g, "b", 0, card("big", 5, 9));
    const weak = place(g, "b", 0, card("P120", 2, 4));
    weak.bonus = 1;
    const e = play(g, "a", 0, card("P209", 2, 3));
    expect(e.base + e.bonus).toBe(5);
    expect(e.effect).toBe("P120");
  });

  it("Viaticum brings another of your cards eliminated there back to hand", () => {
    const g = game();
    place(g, "a", 2, card("P208", 2, 3));
    const friend = place(g, "a", 2, card("friend", 3, 5));
    const before = g.s.sides.a.hand.length;
    eliminate(g, friend, "b");
    expect(g.s.sides.a.hand).toHaveLength(before + 1);
    expect(g.s.sides.a.hand.at(-1)!.card.code).toBe("friend");
    expect(g.s.sides.a.eliminated).not.toContain(friend);
  });

  it("Concordato gives a tied district to the side with fewer cards, at the end only", () => {
    const g = game();
    place(g, "a", 0, card("P282", 5, 8));
    place(g, "b", 0, card("x", 2, 4));
    place(g, "b", 0, card("y", 2, 4));
    expect(zoneLeaders(g)[0]).toBeNull();
    g.s.turn = 6;
    expect(zoneLeaders(g)[0]).toBe("a");
  });

  it("Decana lowers your costs next turn and raises them the turn after", () => {
    const g = game();
    g.s.turn = 2;
    play(g, "a", 0, card("P284", 2, 3));
    const entry = g.s.sides.a.hand[0];
    g.s.turn = 3;
    expect(zonePlayCost(g, "a", entry.hid, 1)).toBe(Math.max(0, entry.card.cost - 1));
    g.s.turn = 4;
    expect(zonePlayCost(g, "a", entry.hid, 1)).toBe(entry.card.cost + 1);
  });

  it("Praesidium stops next turn's arrival effects in its district, for both sides", () => {
    const g = game();
    g.s.turn = 4;
    play(g, "a", 0, card("P226", 5, 8));
    g.s.turn = 5;
    expect(play(g, "b", 0, card("P041", 4, 6)).bonus).toBe(0);
    expect(play(g, "a", 1, card("P041", 4, 6)).bonus).toBe(3);
  });

  it("Hospes puts an Ospite on the opponent's side, taking a place", () => {
    const g = game();
    play(g, "a", 1, card("P176", 3, 5));
    const guest = g.s.units.find((u) => u.name === "Ospite")!;
    expect(guest.side).toBe("b");
    expect(guest.zone).toBe(1);
    expect(guest.base).toBe(2);
  });

  it("Seppia swaps places even when both districts are full", () => {
    const g = game();
    for (let i = 0; i < 3; i++) place(g, "a", 0, card(`f${i}`, 1, 1));
    for (let i = 0; i < 4; i++) place(g, "a", 2, card(`g${i}`, 1, 1));
    place(g, "b", 2, card("wall", 5, 7));
    const s = play(g, "a", 0, card("P335", 4, 6));
    expect(s.zone).toBe(2);
    expect(g.s.units.filter((u) => u.side === "a" && u.zone === 0).map((u) => u.name)).toContain("g0");
    expect(g.s.units.filter((u) => u.side === "a" && u.zone === 2)).toHaveLength(4);
  });

  it("Holloway moves on at the end of the turn but not past the last district", () => {
    const g = game();
    const h = place(g, "a", 1, card("P177", 5, 7));
    g.s.turn = 1;
    resolveZoneTurn(g, { a: [], b: [] });
    expect(h.zone).toBe(2);
    resolveZoneTurn(g, { a: [], b: [] });
    expect(h.zone).toBe(2);
  });

  it("Sanctuary gives +1 to each of your cards there once you have 3", () => {
    const g = game();
    const s = place(g, "a", 0, card("P173", 3, 5));
    const x = place(g, "a", 0, card("x", 1, 2));
    expect(presence(g, x.uid)).toBe(2);
    place(g, "a", 0, card("y", 1, 2));
    expect(presence(g, x.uid)).toBe(3);
    expect(presence(g, s.uid)).toBe(6);
  });

  it("Lamprey drains 1 from an opposing card there at the end of the turn", () => {
    const g = game();
    const l = place(g, "a", 0, card("P090", 2, 3));
    const foe = place(g, "b", 0, card("foe", 3, 5));
    g.s.turn = 1;
    resolveZoneTurn(g, { a: [], b: [] });
    expect(foe.bonus).toBe(-1);
    expect(l.bonus).toBe(1);
  });

  it("Bianchetto eliminates a token, the one whose loss helps its owner", () => {
    const g = game();
    // An Ospite on each side: b's Hospes leaves one on a's side (district 2), a's on b's (district 3).
    play(g, "b", 1, card("P176", 3, 5));
    place(g, "b", 2, card("wall", 3, 3));
    play(g, "a", 2, card("P176", 3, 5));
    play(g, "a", 1, card("P339", 3, 5));
    const tokens = g.s.units.filter((u) => u.code === null);
    expect(tokens).toHaveLength(1);
    expect(tokens[0].side).toBe("a");
  });
});
