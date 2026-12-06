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
  zonePlayCost,
  type ZoneCard,
  type ZoneGame,
  type ZoneRules,
} from "./zones.ts";
import { ZONE_CARD_PROPOSALS } from "./zones-cards.ts";
import { ZONE_EFFECTS } from "./zones-effects.ts";
import { ZONE_EFFECTS_NUOVE_LEVE } from "./zones-effects-nuove-leve.ts";

const RULES: ZoneRules = { turns: 6, zones: 3, slots: 4, deckSize: 12, startingHand: 3, handLimit: 7, affinity: { min: 8, perAbility: 1, max: 3 } };
const FAMILIES: AbilityFamilies = {
  FOR: "body", VEL: "body", RES: "body", INT: "mind", VOL: "mind", PER: "mind",
  ENE: "power", MAG: "power", PSI: "power", COM: "craft", TEC: "craft", FUR: "craft",
};
const threat = (id: string, abilities: string[]): Threat => ({ id, level: abilities.length, abilities });
const THREATS = [threat("t1", ["FOR"]), threat("t2", ["INT", "VOL"]), threat("t3", ["MAG", "PSI", "ENE"])];

const code = (n: number) => `P${n}`;
const NUOVE_LEVE = Array.from({ length: 60 }, (_, i) => code(352 + i));
const WITH_EFFECT = Array.from({ length: 41 }, (_, i) => code(371 + i));

function card(c: string, cost: number, presence: number, stats: Record<string, number> = { FOR: 5 }, faction = "heroes"): ZoneCard {
  return { code: c, faction, rarityRank: 2, stats, cost, presence };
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
const endTurn = (g: ZoneGame) => resolveZoneTurn(g, { a: [], b: [] });

describe("zone effects (Nuove leve)", () => {
  it("has an effect here for each of the 41 non-Delta new characters; the 19 Delta have theirs in zones-effects-delta-*", () => {
    const missing = WITH_EFFECT.filter((c) => !ZONE_CARD_PROPOSALS[c]?.text || !(c in ZONE_EFFECTS_NUOVE_LEVE));
    expect(missing).toEqual([]);
    const delta = NUOVE_LEVE.filter((c) => !WITH_EFFECT.includes(c));
    expect(delta).toHaveLength(19);
    expect(delta.filter((c) => !ZONE_CARD_PROPOSALS[c].text || !(c in ZONE_EFFECTS) || c in ZONE_EFFECTS_NUOVE_LEVE)).toEqual([]);
    expect(Object.keys(ZONE_EFFECTS_NUOVE_LEVE).sort()).toEqual(WITH_EFFECT);
  });

  it("uses the mode's words, never Forza or Energia for its values", () => {
    for (const c of WITH_EFFECT) expect(ZONE_CARD_PROPOSALS[c].text).not.toMatch(/\d+ (Forza|Energia)|(Forza|Energia) \d/);
  });

  it("Treccia gives +1 to the weakest of your cards there at the end of the turn, itself when alone", () => {
    const g = game();
    const t = place(g, "a", 0, card("P371", 4, 7));
    const strong = place(g, "a", 0, card("s", 3, 5));
    const weak = place(g, "a", 0, card("w", 1, 3));
    const alone = place(g, "a", 1, card("P371", 4, 7));
    g.s.turn = 1;
    endTurn(g);
    expect(weak.bonus).toBe(1);
    expect(strong.bonus).toBe(0);
    expect(t.bonus).toBe(0);
    expect(alone.bonus).toBe(1);
  });

  it("Corallo takes +2 only while you would lose the district without it", () => {
    const g = game();
    const c = place(g, "a", 0, card("P372", 4, 7));
    place(g, "b", 0, card("foe", 4, 10));
    expect(presence(g, c.uid)).toBe(9);
    place(g, "a", 0, card("mate", 5, 12));
    expect(presence(g, c.uid)).toBe(7);
  });

  it("Duna closes its district to the opponent next turn only if it is alone there", () => {
    const g = game();
    g.s.turn = 4;
    expect(play(g, "a", 1, card("P373", 4, 7)).bonus).toBe(2);
    place(g, "a", 2, card("mate", 1, 3));
    expect(play(g, "a", 2, card("P373", 4, 7)).bonus).toBe(0);
    g.s.turn = 5;
    const hid = g.s.sides.b.hand[0].hid;
    expect(zonePlayCost(g, "b", hid, 1)).toBeNull();
    expect(zonePlayCost(g, "b", hid, 2)).not.toBeNull();
    expect(zonePlayCost(g, "a", g.s.sides.a.hand[0].hid, 1)).not.toBeNull();
  });

  it("Balsamo heals a wounded card for +3, otherwise gives +1", () => {
    const g = game();
    const hurt = place(g, "a", 0, card("hurt", 2, 5));
    hurt.bonus = -2;
    play(g, "a", 0, card("P375", 2, 4));
    expect(hurt.bonus).toBe(1);
    const fine = place(g, "a", 1, card("fine", 2, 5));
    play(g, "a", 1, card("P375", 2, 4));
    expect(fine.bonus).toBe(1);
  });

  it("Spugna takes +2 when an opposing effect hurts one of your cards there, not your own effects", () => {
    const g = game();
    const s = place(g, "a", 0, card("P376", 3, 6));
    const mate = place(g, "a", 0, card("mate", 2, 4));
    const foe = place(g, "b", 0, card("foe", 2, 4));
    changePresence(g, mate, -1, foe);
    expect(s.bonus).toBe(2);
    changePresence(g, s, -1, foe);
    expect(s.bonus).toBe(3);
    changePresence(g, mate, -1, s);
    expect(s.bonus).toBe(3);
  });

  it("Colata hardens from the turn after it arrived: +2 and it cannot be moved", () => {
    const g = game();
    g.s.turn = 4;
    const c = place(g, "a", 0, card("P377", 4, 7));
    expect(presence(g, c.uid)).toBe(7);
    expect(moveUnit(g, c, 1, "a")).toBe(true);
    g.s.turn = 5;
    expect(presence(g, c.uid)).toBe(9);
    expect(moveUnit(g, c, 2, "b")).toBe(false);
  });

  it("Mastice takes +2 only while 1 to 3 points behind", () => {
    const g = game();
    const m = place(g, "a", 0, card("P378", 2, 4));
    const foe = place(g, "b", 0, card("foe", 2, 6));
    expect(presence(g, m.uid)).toBe(6);
    foe.bonus = 4;
    expect(presence(g, m.uid)).toBe(4);
  });

  it("Mordente and Basalto take away the opposing cards' threat Presenza; Basalto their bonuses too", () => {
    const g = game();
    g.s.districts[0].revealed = true;
    const foe = place(g, "b", 0, card("foe", 3, 6, { FOR: 9 }));
    foe.bonus = 2;
    expect(presence(g, foe.uid)).toBe(9);
    const mordente = place(g, "a", 0, card("P379", 3, 6));
    expect(presence(g, foe.uid)).toBe(8);
    eliminate(g, mordente, "b");
    place(g, "a", 0, card("P408", 4, 11));
    expect(presence(g, foe.uid)).toBe(6);
    foe.bonus = -1;
    expect(presence(g, foe.uid)).toBe(5);
  });

  it("Mimo takes +3 against an opposing card of its own family", () => {
    const g = game();
    const m = place(g, "a", 0, card("P380", 4, 7, { VEL: 8, COM: 3 }));
    place(g, "b", 0, card("mind", 2, 4, { INT: 6 }));
    expect(presence(g, m.uid)).toBe(7);
    place(g, "b", 0, card("body", 2, 4, { RES: 6 }));
    expect(presence(g, m.uid)).toBe(10);
  });

  it("Copione stops the opposing arrival effects there this turn and the next, not after", () => {
    const g = game();
    g.s.turn = 1;
    const c = play(g, "a", 1, card("P381", 1, 3));
    play(g, "b", 1, card("P318", 3, 6));
    play(g, "b", 0, card("P318", 3, 6));
    expect(c.bonus).toBe(0);
    g.s.turn = 2;
    play(g, "b", 1, card("P318", 3, 6));
    expect(c.bonus).toBe(0);
    g.s.turn = 3;
    play(g, "b", 1, card("P318", 3, 6));
    expect(c.bonus).toBe(-2);
  });

  it("Specchio takes back what an opposing effect took from it", () => {
    const g = game();
    const s = place(g, "a", 0, card("P382", 2, 4));
    const foe = place(g, "b", 0, card("foe", 3, 6));
    changePresence(g, s, -2, foe);
    expect(s.bonus).toBe(0);
  });

  it("Polizza gives +1 to itself and to your weaker cards there", () => {
    const g = game();
    const p = place(g, "a", 0, card("P385", 4, 7));
    const weak = place(g, "a", 0, card("weak", 2, 5));
    const strong = place(g, "a", 0, card("strong", 4, 9));
    const far = place(g, "a", 1, card("far", 2, 5));
    expect(presence(g, weak.uid)).toBe(6);
    expect(presence(g, strong.uid)).toBe(9);
    expect(presence(g, far.uid)).toBe(5);
    expect(presence(g, p.uid)).toBe(8);
  });

  it("Pizzica throws a cheap opposing card out at the end of the turn", () => {
    const g = game();
    place(g, "a", 0, card("P387", 4, 7));
    const cheap = place(g, "b", 0, card("cheap", 1, 5));
    place(g, "b", 0, card("big", 4, 4));
    place(g, "b", 1, card("wall", 5, 20));
    g.s.turn = 1;
    endTurn(g);
    expect(cheap.zone).toBe(1);
  });

  it("Faglia mends 1 of every loss there each turn, or grows when nothing is hurt", () => {
    const g = game();
    const f = place(g, "a", 0, card("P390", 3, 7));
    const mate = place(g, "a", 0, card("mate", 2, 5));
    mate.bonus = -2;
    g.s.turn = 1;
    endTurn(g);
    expect(mate.bonus).toBe(-1);
    expect(f.bonus).toBe(0);
    endTurn(g);
    endTurn(g);
    expect(mate.bonus).toBe(0);
    expect(f.bonus).toBe(1);
  });

  it("Cordata counts the families among your cards in play", () => {
    const g = game();
    const c = place(g, "a", 0, card("P391", 4, 9));
    expect(presence(g, c.uid)).toBe(10);
    place(g, "a", 2, card("mind", 1, 3, { INT: 6 }));
    place(g, "a", 1, card("craft", 1, 3, { TEC: 6 }));
    expect(presence(g, c.uid)).toBe(12);
  });

  it("Protesi takes the threat's Presenza for every required ability, at most 3", () => {
    const g = game();
    g.s.districts[2].revealed = true;
    g.s.districts[1].revealed = true;
    const p = place(g, "a", 2, card("P392", 4, 9, { FOR: 10, MAG: 9 }));
    const q = place(g, "a", 1, card("P392", 4, 9, { FOR: 10 }));
    expect(presence(g, p.uid)).toBe(12);
    expect(presence(g, q.uid)).toBe(11);
  });

  it("Sipario moves a mate out at the end of the turn it arrived in only", () => {
    const g = game();
    g.s.turn = 2;
    place(g, "a", 0, card("P394", 2, 6));
    const mate = place(g, "a", 0, card("mate", 1, 3));
    place(g, "b", 1, card("foe", 1, 2));
    endTurn(g);
    expect(mate.zone).toBe(1);
    moveUnit(g, mate, 0, "a");
    g.s.turn = 3;
    endTurn(g);
    expect(mate.zone).toBe(0);
  });

  it("Rapace hits the strongest opposing card in any district", () => {
    const g = game();
    place(g, "b", 0, card("x", 2, 5));
    const top = place(g, "b", 2, card("top", 5, 12));
    play(g, "a", 1, card("P393", 4, 9));
    expect(top.bonus).toBe(-2);
  });

  it("Brivido weakens only the opposing cards stronger than it", () => {
    const g = game();
    place(g, "a", 0, card("P395", 3, 7));
    const big = place(g, "b", 0, card("big", 4, 9));
    const small = place(g, "b", 0, card("small", 2, 5));
    expect(presence(g, big.uid)).toBe(8);
    expect(presence(g, small.uid)).toBe(5);
  });

  it("Sgombero sends a Costo 3-or-less opposing card back to the opponent's hand, 1 dearer", () => {
    const g = game();
    const cheap = place(g, "b", 0, card("cheap", 3, 6));
    const dear = place(g, "b", 0, card("dear", 4, 7));
    play(g, "a", 0, card("P396", 4, 9));
    expect(g.s.units).not.toContain(cheap);
    expect(g.s.units).toContain(dear);
    const back = g.s.sides.b.hand.at(-1)!;
    expect(back.card.code).toBe("cheap");
    expect(zonePlayCost(g, "b", back.hid, 1)).toBe(4);
  });

  it("Isobara: next turn the opposing cards played there arrive with -1", () => {
    const g = game();
    g.s.turn = 2;
    play(g, "a", 1, card("P397", 1, 4));
    expect(play(g, "b", 1, card("now", 2, 4)).bonus).toBe(0);
    g.s.turn = 3;
    expect(play(g, "b", 1, card("hit", 2, 4)).bonus).toBe(-1);
    expect(play(g, "b", 0, card("far", 2, 4)).bonus).toBe(0);
    g.s.turn = 4;
    expect(play(g, "b", 1, card("late", 2, 4)).bonus).toBe(0);
  });

  it("Mannaro pounces on the first opposing card played there only", () => {
    const g = game();
    const m = place(g, "a", 0, card("P399", 4, 9));
    expect(play(g, "b", 0, card("first", 2, 4)).bonus).toBe(-2);
    expect(play(g, "b", 0, card("second", 2, 4)).bonus).toBe(0);
    expect(m.bonus).toBe(2);
  });

  it("Lavagna: the opposing cards there under 5 count 0; Pertica grows with the opposing Presenza", () => {
    const g = game();
    place(g, "a", 0, card("P400", 2, 7));
    const small = place(g, "b", 0, card("small", 2, 4));
    const big = place(g, "b", 0, card("big", 3, 6));
    expect(presence(g, small.uid)).toBe(0);
    expect(presence(g, big.uid)).toBe(6);
    const p = place(g, "a", 1, card("P401", 5, 12));
    place(g, "b", 1, card("x", 3, 7));
    place(g, "b", 1, card("y", 2, 4));
    expect(presence(g, p.uid)).toBe(15);
  });

  it("Crogiolo takes a mate's written Presenza and sends it back to hand", () => {
    const g = game();
    const mate = place(g, "a", 0, card("mate", 3, 5));
    mate.bonus = 2;
    const c = play(g, "a", 0, card("P402", 2, 7));
    expect(c.bonus).toBe(5);
    expect(g.s.units).not.toContain(mate);
    expect(g.s.sides.a.hand.at(-1)!.card.code).toBe("mate");
  });

  it("Pastore moves opposing cards out at the end of the turn, at most 3 times", () => {
    const g = game();
    place(g, "a", 0, card("P403", 2, 7));
    for (let i = 0; i < 4; i++) place(g, "b", 0, card(`f${i}`, 1, 3));
    place(g, "b", 1, card("w1", 5, 30));
    place(g, "b", 2, card("w2", 5, 30));
    g.s.turn = 1;
    for (let t = 0; t < 5; t++) endTurn(g);
    expect(g.s.units.filter((u) => u.side === "b" && u.zone === 0)).toHaveLength(1);
  });

  it("Comparsa steals 1 from every other card there, yours too", () => {
    const g = game();
    const mate = place(g, "a", 0, card("mate", 2, 4));
    const foe = place(g, "b", 0, card("foe", 2, 4));
    const c = play(g, "a", 0, card("P404", 5, 12));
    expect(mate.bonus).toBe(-1);
    expect(foe.bonus).toBe(-1);
    expect(c.bonus).toBe(2);
  });

  it("Mattone breaks an opposing card no stronger than the threat level", () => {
    const g = game();
    for (const d of g.s.districts) d.revealed = true;
    const low = place(g, "b", 2, card("low", 1, 3));
    const high = place(g, "b", 2, card("high", 2, 4));
    const first = place(g, "b", 0, card("one", 1, 3));
    play(g, "a", 2, card("P405", 4, 10));
    play(g, "a", 0, card("P405", 4, 10));
    expect(g.s.units).not.toContain(low);
    expect(g.s.units).toContain(high);
    expect(g.s.units).toContain(first);
  });

  it("Rischio takes one of the top 3 at random and sends the rest to the bottom", () => {
    const g = game();
    g.s.turn = 1;
    const top = [card("dear", 5, 9), card("good", 2, 4), card("cheap", 1, 3)];
    g.s.sides.a.deck = [...top, ...g.s.sides.a.deck.slice(3)];
    play(g, "a", 0, card("P406", 2, 7));
    const taken = g.s.sides.a.hand.at(-1)!.card.code;
    expect(top.map((c) => c.code)).toContain(taken);
    expect(g.s.sides.a.deck.slice(-2).map((c) => c.code)).toEqual(top.map((c) => c.code).filter((code) => code !== taken));
    expect(g.s.sides.a.deck).toHaveLength(9 - 3 + 2);
  });

  it("Malocchio hits the strongest opposing card there and the next one the opponent plays", () => {
    const g = game();
    const foe = place(g, "b", 0, card("foe", 3, 6));
    play(g, "a", 0, card("P407", 2, 7));
    expect(foe.bonus).toBe(-2);
    expect(play(g, "b", 2, card("next", 2, 4)).bonus).toBe(-2);
    expect(play(g, "b", 2, card("after", 2, 4)).bonus).toBe(0);
  });

  it("Ricambio mends at the end of the turn and comes back in another district when eliminated", () => {
    const g = game();
    const r = place(g, "a", 0, card("P409", 4, 11));
    changePresence(g, r, -3, null);
    g.s.turn = 1;
    endTurn(g);
    expect(r.bonus).toBe(0);
    eliminate(g, r, "b");
    const back = g.s.units.find((u) => u.code === "P409")!;
    expect(back.zone).not.toBe(0);
    expect(back.bonus).toBe(2);
    expect(g.s.sides.a.eliminated).toHaveLength(0);
  });

  it("Moviola sends the opponent's last card of the turn back to hand, only in its own turn", () => {
    const g = game();
    g.s.turn = 3;
    const x = play(g, "b", 0, card("x", 1, 3));
    const y = play(g, "b", 1, card("y", 1, 3));
    play(g, "a", 2, card("P410", 3, 9));
    endTurn(g);
    expect(g.s.units).toContain(x);
    expect(g.s.units).not.toContain(y);
    expect(g.s.sides.b.hand.at(-1)!.card.code).toBe("y");
    g.s.turn = 4;
    const z = play(g, "b", 1, card("z", 1, 3));
    endTurn(g);
    expect(g.s.units).toContain(z);
  });

  it("Sonnambula makes the arrival effects of your later cards there fire twice", () => {
    const g = game();
    const near = place(g, "b", 0, card("near", 4, 9));
    const far = place(g, "b", 1, card("far", 4, 9));
    place(g, "a", 0, card("P411", 3, 9));
    play(g, "a", 0, card("P318", 3, 6));
    play(g, "a", 1, card("P318", 3, 6));
    expect(near.bonus).toBe(-4);
    expect(far.bonus).toBe(-2);
  });
});
