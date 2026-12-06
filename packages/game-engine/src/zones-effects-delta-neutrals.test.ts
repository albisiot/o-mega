import { describe, expect, it } from "vitest";
import { mulberry32 } from "./rng.ts";
import type { AbilityFamilies, Side, Threat } from "./types.ts";
import { chooseZoneBotPlays } from "./zones-ai.ts";
import {
  addToHand,
  changePresence,
  computeBoard,
  createZoneGame,
  eliminate,
  isZoneGameOver,
  makeUnit,
  resolveZoneTurn,
  revealPlay,
  startZoneTurn,
  zonePlayCost,
  zoneResult,
  type ZoneCard,
  type ZoneGame,
  type ZoneRules,
} from "./zones.ts";
import { ZONE_EFFECTS } from "./zones-effects.ts";
import { ZONE_EFFECTS_DELTA_NEUTRALS } from "./zones-effects-delta-neutrals.ts";

const RULES: ZoneRules = { turns: 6, zones: 3, slots: 4, deckSize: 12, startingHand: 3, handLimit: 7, affinity: { min: 8, perAbility: 1, max: 3 } };
const FAMILIES: AbilityFamilies = {
  FOR: "body", VEL: "body", RES: "body", INT: "mind", VOL: "mind", PER: "mind",
  ENE: "power", MAG: "power", PSI: "power", COM: "craft", TEC: "craft", FUR: "craft",
};
const threat = (id: string, abilities: string[]): Threat => ({ id, level: abilities.length, abilities });
const THREATS = [threat("t1", ["FOR"]), threat("t2", ["INT", "VOL"]), threat("t3", ["MAG", "PSI", "ENE"])];
const EFFECTS = { ...ZONE_EFFECTS, ...ZONE_EFFECTS_DELTA_NEUTRALS };

/** The 40 Neutral Delta and their Costo. */
const DELTA_COST: Record<string, number> = {
  P004: 1, P006: 1, P068: 1, P082: 1, P093: 1, P123: 1, P134: 1, P149: 1, P151: 1, P153: 1,
  P154: 1, P239: 1, P269: 1, P367: 1, P369: 1,
  P010: 2, P017: 2, P022: 2, P081: 2, P150: 2, P192: 2, P193: 2, P194: 2, P307: 2, P308: 2,
  P310: 2, P365: 2, P368: 2, P370: 2,
  P106: 3, P152: 3, P240: 3, P241: 3, P268: 3, P270: 3, P271: 3, P305: 3, P306: 3, P309: 3,
  P366: 3,
};
const PRESENCE_OF_COST = [0, 3, 4, 6];

function card(c: string, cost: number, presence: number, stats: Record<string, number> = { FOR: 5 }, faction = "neutrals"): ZoneCard {
  return { code: c, faction, rarityRank: 1, stats, cost, presence };
}

/** A Neutral Delta card with its Costo and its present Presenza. */
const delta = (c: string, stats?: Record<string, number>) => card(c, DELTA_COST[c], PRESENCE_OF_COST[DELTA_COST[c]], stats);

function deck(prefix: string): ZoneCard[] {
  return Array.from({ length: 12 }, (_, i) => card(`${prefix}${i}`, (i % 6) + 1, (i % 6) + 2));
}

function game(): ZoneGame {
  return createZoneGame({ rules: RULES, threats: THREATS, decks: { a: deck("A"), b: deck("B") }, families: FAMILIES, effects: EFFECTS, rng: mulberry32(3) });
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

describe("zone effects (Neutral Delta)", () => {
  it("has an effect for each of the 40 Neutral Delta, and nothing else", () => {
    expect(Object.keys(ZONE_EFFECTS_DELTA_NEUTRALS).sort()).toEqual(Object.keys(DELTA_COST).sort());
    expect(Object.keys(DELTA_COST)).toHaveLength(40);
  });

  it("Wardmother shows its owner the next threat still covered", () => {
    const g = game();
    g.s.turn = 1;
    g.s.districts[0].revealed = true;
    play(g, "a", 0, delta("P004"));
    expect(g.s.seen.a).toEqual([{ kind: "threat", turn: 1, source: "P004", zone: 1 }]);
    expect(g.s.seen.b).toEqual([]);
  });

  it("Ephemeris takes +2 only when it arrives in turn 6", () => {
    const g = game();
    g.s.turn = 5;
    expect(play(g, "a", 0, delta("P006")).bonus).toBe(0);
    g.s.turn = 6;
    expect(play(g, "a", 1, delta("P006")).bonus).toBe(2);
  });

  it("Nimbus moves where it helps most", () => {
    const g = game();
    place(g, "a", 0, card("big", 5, 10));
    place(g, "b", 1, card("foe", 1, 2));
    const n = play(g, "a", 0, delta("P068"));
    expect(n.zone).toBe(1);
  });

  it("Abeyance makes the opponent's cards cost 1 more there in the next turn only", () => {
    const g = game();
    g.s.turn = 2;
    play(g, "a", 0, delta("P082"));
    const b = g.s.sides.b.hand[0];
    const a = g.s.sides.a.hand[0];
    expect(zonePlayCost(g, "b", b.hid, 0)).toBe(b.card.cost);
    g.s.turn = 3;
    expect(zonePlayCost(g, "b", b.hid, 0)).toBe(b.card.cost + 1);
    expect(zonePlayCost(g, "b", b.hid, 1)).toBe(b.card.cost);
    expect(zonePlayCost(g, "a", a.hid, 0)).toBe(a.card.cost);
    g.s.turn = 4;
    expect(zonePlayCost(g, "b", b.hid, 0)).toBe(b.card.cost);
  });

  it("Glip takes +1 for every other card of yours there, at most +2", () => {
    const g = game();
    const glip = place(g, "a", 0, delta("P093"));
    place(g, "b", 0, card("foe", 2, 4));
    expect(presence(g, glip.uid)).toBe(3);
    place(g, "a", 0, card("m1", 1, 3));
    expect(presence(g, glip.uid)).toBe(4);
    place(g, "a", 0, card("m2", 1, 3));
    place(g, "a", 0, card("m3", 1, 3));
    expect(presence(g, glip.uid)).toBe(5);
  });

  it("Busker takes +2 only while the threat there asks for one ability", () => {
    const g = game();
    const one = place(g, "a", 0, delta("P123"));
    const two = place(g, "a", 1, delta("P123"));
    expect(presence(g, one.uid)).toBe(3);
    g.s.districts[0].revealed = true;
    g.s.districts[1].revealed = true;
    expect(presence(g, one.uid)).toBe(5);
    expect(presence(g, two.uid)).toBe(3);
  });

  it.each([
    ["P134", "TEC", 2],
    ["P154", "INT", 2],
    ["P081", "TEC", 1],
    ["P081", "FOR", 1],
    ["P370", "ENE", 1],
    ["P370", "VOL", 1],
    ["P106", "COM", 2],
    ["P268", "PER", 2],
  ])("%s takes +%s… while the threat asks for %s", (c, ability, bonus) => {
    const g = game();
    g.s.districts[0] = { threat: threat("x", [ability as string]), revealed: true, silenced: false };
    g.s.districts[1] = { threat: threat("y", ["MAG"]), revealed: true, silenced: false };
    const yes = place(g, "a", 0, delta(c as string));
    const no = place(g, "a", 1, delta(c as string));
    expect(presence(g, yes.uid)).toBe(yes.base + (bonus as number));
    expect(presence(g, no.uid)).toBe(no.base);
  });

  it("Custos puts the top card of the deck at the bottom only if it cannot be played next turn", () => {
    const g = game();
    g.s.turn = 1;
    const st = g.s.sides.a;
    const heavy = card("heavy", 5, 9);
    const light = card("light", 2, 4);
    st.deck = [heavy, light, card("x", 1, 3)];
    play(g, "a", 0, delta("P149"));
    expect(st.deck[0]).toBe(light);
    expect(st.deck[2]).toBe(heavy);
    play(g, "a", 1, delta("P149"));
    expect(st.deck[0]).toBe(light);
  });

  it("Jurat takes +1 when an opposing effect hurts another of your cards there", () => {
    const g = game();
    const j = place(g, "a", 0, delta("P151"));
    const mate = place(g, "a", 0, card("mate", 2, 4));
    const foe = place(g, "b", 0, card("foe", 2, 4));
    changePresence(g, mate, -1, foe);
    expect(j.bonus).toBe(1);
    changePresence(g, mate, -1, j);
    expect(j.bonus).toBe(1);
    changePresence(g, j, -1, foe);
    expect(j.bonus).toBe(0);
  });

  it("Recusant takes +2 only while it is your only card there", () => {
    const g = game();
    const r = place(g, "a", 0, delta("P153"));
    place(g, "b", 0, card("foe", 2, 4));
    expect(presence(g, r.uid)).toBe(5);
    place(g, "a", 0, card("mate", 1, 3));
    expect(presence(g, r.uid)).toBe(3);
  });

  it("Ostinato grows by 1 at the end of each turn it is losing, at most +2", () => {
    const g = game();
    g.s.turn = 1;
    const losing = place(g, "a", 0, delta("P239"));
    place(g, "b", 0, card("foe", 5, 10));
    const winning = place(g, "a", 1, delta("P239"));
    endTurn(g);
    expect(losing.bonus).toBe(1);
    endTurn(g);
    endTurn(g);
    expect(losing.bonus).toBe(2);
    expect(winning.bonus).toBe(0);
  });

  it("Ortica takes 1 from one opposing card there", () => {
    const g = game();
    const f1 = place(g, "b", 0, card("f1", 2, 4));
    const f2 = place(g, "b", 0, card("f2", 3, 6));
    const far = place(g, "b", 1, card("far", 3, 6));
    play(g, "a", 0, delta("P269"));
    expect(f1.bonus + f2.bonus).toBe(-1);
    expect(far.bonus).toBe(0);
  });

  it("Timbro takes 1 Carica from the opponent's next turn only when it arrives in turn 4 or 5", () => {
    const g = game();
    g.s.turn = 4;
    play(g, "a", 0, delta("P367"));
    startZoneTurn(g);
    expect(g.s.sides.b.charge).toBe(4);
    expect(g.s.sides.a.charge).toBe(5);
    const h = game();
    h.s.turn = 3;
    play(h, "a", 0, delta("P367"));
    startZoneTurn(h);
    expect(h.s.sides.b.charge).toBe(4);
  });

  it("Fatuo takes 1 from the next card the opponent plays there", () => {
    const g = game();
    play(g, "a", 0, delta("P369"));
    expect(play(g, "b", 1, card("x", 2, 4)).bonus).toBe(0);
    expect(play(g, "b", 0, card("y", 2, 4)).bonus).toBe(-1);
    expect(play(g, "b", 0, card("z", 2, 4)).bonus).toBe(0);
  });

  it("Ferryman moves an opposing Costo 1 card away from its district, never a dearer one", () => {
    const g = game();
    place(g, "a", 1, card("big", 5, 10));
    const c1 = place(g, "b", 0, card("c1", 1, 3));
    const c2 = place(g, "b", 0, card("c2", 2, 4));
    play(g, "a", 0, delta("P010"));
    expect(c1.zone).toBe(1);
    expect(c2.zone).toBe(0);
  });

  it("Publican takes +2 while an Eroe and a Cattivo are both there, of any player", () => {
    const g = game();
    const p = place(g, "a", 0, delta("P017"));
    place(g, "a", 0, card("hero", 2, 4, { FOR: 5 }, "heroes"));
    expect(presence(g, p.uid)).toBe(4);
    place(g, "b", 0, card("villain", 2, 4, { FOR: 5 }, "villains"));
    expect(presence(g, p.uid)).toBe(6);
  });

  it("Warrant takes +2 at the end of turn 6 if you are losing there", () => {
    const g = game();
    const w = place(g, "a", 0, delta("P022"));
    place(g, "b", 0, card("foe", 5, 10));
    const ahead = place(g, "a", 1, delta("P022"));
    g.s.turn = 5;
    endTurn(g);
    expect(w.bonus).toBe(0);
    g.s.turn = 6;
    endTurn(g);
    expect(w.bonus).toBe(2);
    expect(ahead.bonus).toBe(0);
  });

  it("Blotter takes 1 from every opposing Mente card there", () => {
    const g = game();
    const mind = place(g, "b", 0, card("mind", 2, 4, { INT: 6 }));
    const body = place(g, "b", 0, card("body", 2, 4, { FOR: 6 }));
    play(g, "a", 0, delta("P150"));
    expect(mind.bonus).toBe(-1);
    expect(body.bonus).toBe(0);
  });

  it("Depositum draws a card only with 2 cards or fewer in hand", () => {
    const g = game();
    const st = g.s.sides.a;
    play(g, "a", 0, delta("P192"));
    expect(st.hand).toHaveLength(3);
    st.hand = st.hand.slice(0, 2);
    const left = st.deck.length;
    play(g, "a", 1, delta("P192"));
    expect(st.hand).toHaveLength(3);
    expect(st.deck).toHaveLength(left - 1);
  });

  it("Portineria takes +1 the first time an opposing card arrives there", () => {
    const g = game();
    const p = place(g, "a", 0, delta("P193"));
    play(g, "a", 0, card("mate", 1, 3));
    play(g, "b", 1, card("far", 1, 3));
    expect(p.bonus).toBe(0);
    play(g, "b", 0, card("foe", 1, 3));
    play(g, "b", 0, card("foe2", 1, 3));
    expect(p.bonus).toBe(1);
  });

  it("Tariffario gives +1 Carica next turn only when it arrives in turn 3 or 4", () => {
    const g = game();
    g.s.turn = 3;
    play(g, "a", 0, delta("P194"));
    startZoneTurn(g);
    expect(g.s.sides.a.charge).toBe(5);
    expect(g.s.sides.b.charge).toBe(4);
    const h = game();
    h.s.turn = 2;
    play(h, "a", 0, delta("P194"));
    startZoneTurn(h);
    expect(h.s.sides.a.charge).toBe(3);
  });

  it("Saldatrice takes +1 for every other Mestiere card of yours there, at most +2", () => {
    const g = game();
    const s = place(g, "a", 0, delta("P307"));
    place(g, "a", 0, card("mind", 1, 3, { INT: 6 }));
    place(g, "b", 0, card("foe", 1, 3, { TEC: 6 }));
    expect(presence(g, s.uid)).toBe(4);
    place(g, "a", 0, card("c1", 1, 3, { TEC: 6 }));
    expect(presence(g, s.uid)).toBe(5);
    place(g, "a", 0, card("c2", 1, 3, { COM: 6 }));
    expect(presence(g, s.uid)).toBe(6);
  });

  it("Dado takes +3 on 4, 5 or 6 and nothing otherwise", () => {
    const g = game();
    g.rng = () => 0.2;
    expect(play(g, "a", 0, delta("P308")).bonus).toBe(3);
    g.rng = () => 0.7;
    expect(play(g, "a", 1, delta("P308")).bonus).toBe(0);
  });

  it("Guinzaglio takes 1 from every opposing Costo 1 card there", () => {
    const g = game();
    const c1 = place(g, "b", 0, card("c1", 1, 3));
    const c2 = place(g, "b", 0, card("c2", 2, 4));
    const far = place(g, "b", 1, card("far", 1, 3));
    play(g, "a", 0, delta("P310"));
    expect(c1.bonus).toBe(-1);
    expect(c2.bonus).toBe(0);
    expect(far.bonus).toBe(0);
  });

  it("Polvere takes +2 while you have cards in every district", () => {
    const g = game();
    const p = place(g, "a", 0, delta("P365"));
    place(g, "a", 1, card("m1", 1, 3));
    place(g, "b", 2, card("foe", 1, 3));
    expect(presence(g, p.uid)).toBe(4);
    place(g, "a", 2, card("m2", 1, 3));
    expect(presence(g, p.uid)).toBe(6);
  });

  it("Arnia takes 1 from an opposing card in another district", () => {
    const g = game();
    const here = place(g, "b", 0, card("here", 2, 4));
    const there = place(g, "b", 1, card("there", 2, 4));
    play(g, "a", 0, delta("P368"));
    expect(here.bonus).toBe(0);
    expect(there.bonus).toBe(-1);
  });

  it("Higgler draws a card", () => {
    const g = game();
    play(g, "a", 0, delta("P152"));
    expect(g.s.sides.a.hand).toHaveLength(4);
  });

  it("Ferraglia takes +2 when another card in its district is eliminated", () => {
    const g = game();
    const f = place(g, "a", 0, delta("P240"));
    const foe = place(g, "b", 0, card("foe", 2, 4));
    const far = place(g, "b", 1, card("far", 2, 4));
    eliminate(g, far, "a");
    expect(f.bonus).toBe(0);
    eliminate(g, foe, "a");
    expect(f.bonus).toBe(2);
  });

  it("Alaggio brings one of your Costo 1-2 cards from another district, never a dearer one", () => {
    const g = game();
    place(g, "b", 0, card("foe", 5, 8));
    const small = place(g, "a", 1, card("small", 1, 3));
    const big = place(g, "a", 2, card("big", 3, 6));
    play(g, "a", 0, delta("P241"));
    expect(small.zone).toBe(0);
    expect(big.zone).toBe(2);
  });

  it("Postilla steals 1 Presenza from an opposing card there", () => {
    const g = game();
    const foe = place(g, "b", 0, card("foe", 2, 5));
    const p = play(g, "a", 0, delta("P270"));
    expect(foe.bonus).toBe(-1);
    expect(p.bonus).toBe(1);
  });

  it("Brina takes +2 while it is the card with the most Presenza there", () => {
    const g = game();
    const b = place(g, "a", 0, delta("P271"));
    place(g, "b", 0, card("small", 2, 4));
    expect(presence(g, b.uid)).toBe(8);
    place(g, "b", 0, card("big", 4, 7));
    expect(presence(g, b.uid)).toBe(6);
  });

  it("Scavalco gives +1 to the next card you play, in any district", () => {
    const g = game();
    play(g, "a", 0, delta("P305"));
    expect(play(g, "b", 2, card("foe", 1, 3)).bonus).toBe(0);
    expect(play(g, "a", 2, card("x", 1, 3)).bonus).toBe(1);
    expect(play(g, "a", 2, card("y", 1, 3)).bonus).toBe(0);
  });

  it("Cascata loses 1 less to every opposing effect, not to its own side's", () => {
    const g = game();
    const c = place(g, "a", 0, delta("P306"));
    const foe = place(g, "b", 0, card("foe", 2, 4));
    const mate = place(g, "a", 0, card("mate", 2, 4));
    changePresence(g, c, -2, foe);
    expect(c.bonus).toBe(-1);
    changePresence(g, c, -1, foe);
    expect(c.bonus).toBe(-1);
    changePresence(g, c, -1, mate);
    expect(c.bonus).toBe(-2);
  });

  it("Buttafuori stops the opponent's Costo 1 cards from being played there", () => {
    const g = game();
    place(g, "a", 0, delta("P309"));
    const cheap = addToHand(g, "b", card("cheap", 1, 3))!;
    const dear = addToHand(g, "b", card("dear", 2, 4))!;
    const mine = addToHand(g, "a", card("mine", 1, 3))!;
    expect(zonePlayCost(g, "b", cheap.hid, 0)).toBeNull();
    expect(zonePlayCost(g, "b", cheap.hid, 1)).toBe(1);
    expect(zonePlayCost(g, "b", dear.hid, 0)).toBe(2);
    expect(zonePlayCost(g, "a", mine.hid, 0)).toBe(1);
  });

  it("Scheggia takes 1 from two random opposing cards there", () => {
    const g = game();
    const foes = [place(g, "b", 0, card("f1", 1, 3)), place(g, "b", 0, card("f2", 1, 3)), place(g, "b", 0, card("f3", 1, 3))];
    play(g, "a", 0, delta("P366"));
    expect(foes.map((u) => u.bonus).sort()).toEqual([-1, -1, 0]);
    const h = game();
    const lone = place(h, "b", 1, card("lone", 1, 3));
    play(h, "a", 1, delta("P366"));
    expect(lone.bonus).toBe(-1);
  });

  it("the bots play whole matches with these cards", () => {
    const codes = Object.keys(DELTA_COST);
    const mk = (from: number) => codes.slice(from, from + 12).map((c) => delta(c, { FOR: 8, INT: 6, MAG: 9, PER: 9, TEC: 8 }));
    for (const [a, b] of [[0, 12], [24, 28]]) {
      const g = createZoneGame({ rules: RULES, threats: THREATS, decks: { a: mk(a), b: mk(b) }, families: FAMILIES, effects: EFFECTS, rng: mulberry32(a + 5) });
      while (!isZoneGameOver(g)) {
        startZoneTurn(g);
        resolveZoneTurn(g, { a: chooseZoneBotPlays(g, "a", mulberry32(g.s.turn)), b: chooseZoneBotPlays(g, "b", mulberry32(g.s.turn + 50)) });
      }
      expect(g.s.units.length).toBeGreaterThan(0);
      expect(zoneResult(g).totals).toHaveLength(3);
    }
  });
});
