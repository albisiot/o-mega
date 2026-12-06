import { describe, expect, it } from "vitest";
import { mulberry32 } from "./rng.ts";
import type { AbilityFamilies, Side, Threat } from "./types.ts";
import {
  addToHand,
  changePresence,
  computeBoard,
  createZoneGame,
  makeUnit,
  resolveZoneTurn,
  revealPlay,
  startZoneTurn,
  zonePlayCost,
  type ZoneCard,
  type ZoneGame,
  type ZoneRules,
} from "./zones.ts";
import { ZONE_EFFECTS } from "./zones-effects.ts";
import { ZONE_EFFECTS_DELTA_HEROES } from "./zones-effects-delta-heroes.ts";

const RULES: ZoneRules = { turns: 6, zones: 3, slots: 4, deckSize: 12, startingHand: 3, handLimit: 7, affinity: { min: 8, perAbility: 1, max: 3 } };
const FAMILIES: AbilityFamilies = {
  FOR: "body", VEL: "body", RES: "body", INT: "mind", VOL: "mind", PER: "mind",
  ENE: "power", MAG: "power", PSI: "power", COM: "craft", TEC: "craft", FUR: "craft",
};
const threat = (id: string, abilities: string[]): Threat => ({ id, level: abilities.length, abilities });
const THREATS = [threat("t1", ["FOR"]), threat("t2", ["INT", "VOL"]), threat("t3", ["MAG", "PSI", "ENE"])];

/** The 50 Delta Eroi of the brief. */
const DELTA_HEROES = [
  "P001", "P003", "P007", "P009", "P012", "P013", "P015", "P018", "P020", "P023",
  "P061", "P062", "P063", "P064", "P083", "P094", "P095", "P105", "P124", "P133",
  "P143", "P144", "P145", "P146", "P147", "P148", "P188", "P189", "P190", "P191",
  "P232", "P233", "P234", "P262", "P263", "P264", "P292", "P293", "P294", "P295",
  "P296", "P297", "P298", "P352", "P353", "P354", "P355", "P356", "P357", "P358",
];

function card(c: string, cost: number, presence: number, stats: Record<string, number> = { FOR: 5 }, faction = "heroes"): ZoneCard {
  return { code: c, faction, rarityRank: 1, stats, cost, presence };
}

function deck(prefix: string): ZoneCard[] {
  return Array.from({ length: 12 }, (_, i) => card(`${prefix}${i}`, (i % 6) + 1, (i % 6) + 2));
}

function game(threats: Threat[] = THREATS): ZoneGame {
  return createZoneGame({
    rules: RULES, threats, decks: { a: deck("A"), b: deck("B") }, families: FAMILIES,
    effects: { ...ZONE_EFFECTS, ...ZONE_EFFECTS_DELTA_HEROES }, rng: mulberry32(3),
  });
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

describe("zone effects (Delta Eroi)", () => {
  it("has an effect for each of the 50 Delta Eroi and nothing else", () => {
    expect(Object.keys(ZONE_EFFECTS_DELTA_HEROES).sort()).toEqual(DELTA_HEROES);
  });

  it("threat boosts: +N only while the revealed threat there asks for the ability", () => {
    const cases: [string, string[], number][] = [
      ["P001", ["FOR"], 2], ["P003", ["INT"], 1], ["P061", ["VEL"], 1], ["P062", ["VEL"], 2],
      ["P232", ["TEC"], 2], ["P263", ["RES"], 2], ["P264", ["PER", "FUR"], 2], ["P294", ["FOR", "RES"], 2],
      ["P295", ["PER"], 1], ["P352", ["MAG"], 1],
    ];
    for (const [c, abilities, delta] of cases) {
      for (const ability of abilities) {
        const g = game([threat("x", [ability]), threat("y", ["COM"]), threat("z", [ability])]);
        g.s.districts[0].revealed = true;
        g.s.districts[1].revealed = true;
        expect(presence(g, place(g, "a", 0, card(c, 2, 4)).uid), `${c} ${ability}`).toBe(4 + delta);
        expect(presence(g, place(g, "a", 1, card(c, 2, 4)).uid), `${c} other threat`).toBe(4);
        expect(presence(g, place(g, "a", 2, card(c, 2, 4)).uid), `${c} face down`).toBe(4);
      }
    }
  });

  it("turn boosts: Dogwatch in turn 5 or 6, Ignifuge in turn 2, Dosimeter in turn 6", () => {
    const cases: [string, number, number[], number[]][] = [
      ["P009", 1, [5, 6], [3, 4]],
      ["P023", 1, [2], [1, 3]],
      ["P144", 2, [6], [1, 5]],
    ];
    for (const [c, delta, yes, no] of cases) {
      for (const turn of [...yes, ...no]) {
        const g = game();
        g.s.turn = turn;
        expect(play(g, "a", 0, card(c, 2, 4)).bonus, `${c} turn ${turn}`).toBe(yes.includes(turn) ? delta : 0);
      }
    }
  });

  it("Suture gives +1 to each of your other cards there and -1 to itself", () => {
    const g = game();
    const m1 = place(g, "a", 0, card("m1", 1, 3));
    const m2 = place(g, "a", 0, card("m2", 2, 4));
    const far = place(g, "a", 1, card("far", 2, 4));
    const foe = place(g, "b", 0, card("foe", 2, 4));
    const s = play(g, "a", 0, card("P015", 1, 3));
    expect([m1.bonus, m2.bonus, far.bonus, foe.bonus, s.bonus]).toEqual([1, 1, 0, 0, -1]);
  });

  it("Hornbook and Strata only show information", () => {
    const g = game();
    const foe = place(g, "b", 0, card("foe", 2, 4));
    expect(play(g, "a", 0, card("P018", 1, 3)).bonus).toBe(0);
    expect(play(g, "a", 0, card("P188", 2, 4)).bonus).toBe(0);
    expect(foe.bonus).toBe(0);
  });

  it("Longwave gives +1 to one of your cards in another district only", () => {
    const g = game();
    const near = place(g, "a", 0, card("near", 2, 4));
    const far = place(g, "a", 1, card("far", 2, 4));
    const far2 = place(g, "a", 2, card("far2", 2, 4));
    play(g, "a", 0, card("P020", 1, 3));
    expect(near.bonus).toBe(0);
    expect(far.bonus + far2.bonus).toBe(1);
  });

  it("Tether pulls one of your Costo 1-2 cards here, not a dearer one", () => {
    const g = game();
    place(g, "b", 0, card("foe", 3, 6));
    const mate = place(g, "a", 1, card("mate", 2, 4));
    place(g, "a", 1, card("wall", 5, 20));
    play(g, "a", 0, card("P064", 1, 3));
    expect(mate.zone).toBe(0);
    const h = game();
    place(h, "b", 0, card("foe", 3, 6));
    const dear = place(h, "a", 1, card("dear", 3, 4));
    place(h, "a", 1, card("wall", 5, 20));
    play(h, "a", 0, card("P064", 1, 3));
    expect(dear.zone).toBe(1);
  });

  it("Febrifuge gives +1 to a mate there at the end of the turn after it arrived, only then", () => {
    const g = game();
    g.s.turn = 2;
    const mate = place(g, "a", 0, card("mate", 2, 4));
    play(g, "a", 0, card("P189", 1, 3));
    endTurn(g);
    expect(mate.bonus).toBe(0);
    g.s.turn = 3;
    endTurn(g);
    expect(mate.bonus).toBe(1);
    g.s.turn = 4;
    endTurn(g);
    expect(mate.bonus).toBe(1);
  });

  it("Signifer gives +1 to the next card you play there", () => {
    const g = game();
    play(g, "a", 0, card("P190", 1, 3));
    expect(play(g, "a", 1, card("far", 2, 4)).bonus).toBe(0);
    expect(play(g, "b", 0, card("foe", 2, 4)).bonus).toBe(0);
    expect(play(g, "a", 0, card("next", 2, 4)).bonus).toBe(1);
    expect(play(g, "a", 0, card("after", 2, 4)).bonus).toBe(0);
  });

  it("Diapason takes +1 for every opposing card there, at most +2", () => {
    const g = game();
    place(g, "b", 0, card("f1", 1, 3));
    expect(play(g, "a", 0, card("P356", 1, 3)).bonus).toBe(1);
    for (let i = 0; i < 3; i++) place(g, "b", 1, card(`g${i}`, 1, 3));
    expect(play(g, "a", 1, card("P356", 1, 3)).bonus).toBe(2);
    expect(play(g, "a", 2, card("P356", 1, 3)).bonus).toBe(0);
  });

  it("Vigil takes +2 only arriving in a district you are losing", () => {
    const g = game();
    place(g, "b", 0, card("foe", 3, 6));
    expect(play(g, "a", 0, card("P012", 2, 4)).bonus).toBe(2);
    place(g, "a", 1, card("mate", 2, 5));
    place(g, "b", 1, card("small", 1, 2));
    expect(play(g, "a", 1, card("P012", 2, 4)).bonus).toBe(0);
  });

  it("Azimuth pulls an opposing Costo 1 card here when it helps, not a dearer one", () => {
    const g = game();
    place(g, "a", 0, card("wall", 5, 20));
    const foe = place(g, "b", 1, card("foe", 1, 3));
    place(g, "a", 1, card("mate", 1, 2));
    play(g, "a", 0, card("P063", 2, 4));
    expect(foe.zone).toBe(0);
    const h = game();
    place(h, "a", 0, card("wall", 5, 20));
    const dear = place(h, "b", 1, card("dear", 2, 3));
    place(h, "a", 1, card("mate", 1, 2));
    play(h, "a", 0, card("P063", 2, 4));
    expect(dear.zone).toBe(1);
  });

  it("Censor takes 1 from every opposing Costo 4-or-more card there", () => {
    const g = game();
    place(g, "a", 0, card("P094", 2, 4));
    const big = place(g, "b", 0, card("big", 4, 7));
    const small = place(g, "b", 0, card("small", 3, 6));
    const far = place(g, "b", 1, card("far", 5, 9));
    expect([presence(g, big.uid), presence(g, small.uid), presence(g, far.uid)]).toEqual([6, 6, 9]);
  });

  it("Raster takes 1 from a single opposing card there", () => {
    const g = game();
    const f1 = place(g, "b", 0, card("f1", 2, 4));
    const f2 = place(g, "b", 0, card("f2", 2, 5));
    play(g, "a", 0, card("P095", 2, 4));
    expect(f1.bonus + f2.bonus).toBe(-1);
  });

  it("Maroon takes +2 only while it is your only card there", () => {
    const g = game();
    const m = place(g, "a", 0, card("P105", 2, 4));
    place(g, "b", 0, card("foe", 2, 4));
    expect(presence(g, m.uid)).toBe(6);
    place(g, "a", 0, card("mate", 1, 3));
    expect(presence(g, m.uid)).toBe(4);
  });

  it("Bascule makes the opposing cards cost 1 more there next turn only", () => {
    const g = game();
    g.s.turn = 2;
    play(g, "a", 1, card("P133", 2, 4));
    const hid = g.s.sides.b.hand[0].hid;
    const base = zonePlayCost(g, "b", hid, 0)!;
    expect(zonePlayCost(g, "b", hid, 1)).toBe(base);
    g.s.turn = 3;
    expect(zonePlayCost(g, "b", hid, 1)).toBe(base + 1);
    expect(zonePlayCost(g, "b", hid, 0)).toBe(base);
    const own = g.s.sides.a.hand[0].hid;
    expect(zonePlayCost(g, "a", own, 1)).toBe(zonePlayCost(g, "a", own, 0));
    g.s.turn = 4;
    expect(zonePlayCost(g, "b", hid, 1)).toBe(base);
  });

  it("Undercroft, Ropework and Isonomy read how many cards each side has there", () => {
    const g = game();
    const u = place(g, "a", 0, card("P145", 2, 4));
    const r = place(g, "a", 1, card("P146", 2, 4));
    const i = place(g, "a", 2, card("P147", 2, 4));
    place(g, "b", 2, card("foe", 2, 4));
    expect([presence(g, u.uid), presence(g, r.uid), presence(g, i.uid)]).toEqual([4, 4, 6]);
    place(g, "b", 0, card("f1", 1, 3));
    place(g, "b", 0, card("f2", 1, 3));
    place(g, "a", 1, card("m1", 1, 3));
    place(g, "a", 1, card("m2", 1, 3));
    place(g, "a", 2, card("m3", 1, 3));
    expect([presence(g, u.uid), presence(g, r.uid), presence(g, i.uid)]).toEqual([6, 6, 4]);
  });

  it("Ultravires takes 1 from the last card the opponent played there", () => {
    const g = game();
    const first = place(g, "b", 0, card("first", 2, 6));
    const last = place(g, "b", 0, card("last", 2, 4));
    play(g, "a", 0, card("P148", 2, 4));
    expect([first.bonus, last.bonus]).toEqual([0, -1]);
  });

  it("Diaria draws a card only with 2 cards in hand or fewer", () => {
    const g = game();
    g.s.sides.a.hand = [];
    const deckSize = g.s.sides.a.deck.length;
    play(g, "a", 0, card("P191", 2, 4));
    expect(g.s.sides.a.hand).toHaveLength(1);
    expect(g.s.sides.a.deck).toHaveLength(deckSize - 1);
    const h = game();
    play(h, "a", 0, card("P191", 2, 4));
    expect(h.s.sides.a.hand).toHaveLength(3);
  });

  it("Stoppia draws a card only arriving in turn 2", () => {
    const g = game();
    g.s.turn = 2;
    play(g, "a", 0, card("P262", 2, 4));
    expect(g.s.sides.a.hand).toHaveLength(4);
    g.s.turn = 3;
    play(g, "a", 1, card("P262", 2, 4));
    expect(g.s.sides.a.hand).toHaveLength(4);
  });

  it("Patella moves a mate from there to a district where it helps", () => {
    const g = game();
    const mate = place(g, "a", 0, card("mate", 2, 5));
    place(g, "b", 1, card("foe", 1, 3));
    play(g, "a", 0, card("P234", 2, 4));
    expect(mate.zone).toBe(1);
  });

  it("Acuto takes 1 from the strongest opposing card there", () => {
    const g = game();
    const weak = place(g, "b", 0, card("weak", 2, 4));
    const strong = place(g, "b", 0, card("strong", 3, 7));
    play(g, "a", 0, card("P296", 2, 4));
    expect([weak.bonus, strong.bonus]).toEqual([0, -1]);
  });

  it("Fionda: the next card the opponent plays there arrives with -1", () => {
    const g = game();
    play(g, "a", 0, card("P353", 2, 4));
    expect(play(g, "b", 1, card("far", 2, 4)).bonus).toBe(0);
    expect(play(g, "a", 0, card("mine", 2, 4)).bonus).toBe(0);
    expect(play(g, "b", 0, card("hit", 2, 4)).bonus).toBe(-1);
    expect(play(g, "b", 0, card("after", 2, 4)).bonus).toBe(0);
  });

  it("Botto takes 1 from every other card there, yours too", () => {
    const g = game();
    const mate = place(g, "a", 0, card("mate", 2, 4));
    const foe = place(g, "b", 0, card("foe", 2, 4));
    const far = place(g, "b", 1, card("far", 2, 4));
    const b = play(g, "a", 0, card("P355", 2, 4));
    expect([mate.bonus, foe.bonus, far.bonus, b.bonus]).toEqual([-1, -1, 0, 0]);
  });

  it("Macadam may move after arriving and loses 1 when it does", () => {
    const g = game();
    place(g, "a", 0, card("wall", 5, 20));
    place(g, "b", 1, card("foe", 2, 4));
    const m = play(g, "a", 0, card("P007", 3, 6));
    expect(m.zone).toBe(1);
    expect(m.bonus).toBe(-1);
    const h = game();
    place(h, "b", 0, card("foe", 3, 5));
    const stay = play(h, "a", 0, card("P007", 3, 6));
    expect(stay.zone).toBe(0);
    expect(stay.bonus).toBe(0);
  });

  it("Hawser takes +2 the first time the opponent plays a card there", () => {
    const g = game();
    const h = place(g, "a", 0, card("P013", 3, 6));
    play(g, "a", 0, card("mine", 2, 4));
    play(g, "b", 1, card("far", 2, 4));
    expect(h.bonus).toBe(0);
    play(g, "b", 0, card("first", 2, 4));
    play(g, "b", 0, card("second", 2, 4));
    expect(h.bonus).toBe(2);
  });

  it("Cicatrix gets back at the end of the turn what opposing effects took, not its own side's", () => {
    const g = game();
    g.s.turn = 3;
    const c = place(g, "a", 0, card("P083", 3, 6));
    const foe = place(g, "b", 0, card("foe", 2, 4));
    changePresence(g, c, -2, foe);
    expect(presence(g, c.uid)).toBe(4);
    endTurn(g);
    expect(c.bonus).toBe(0);
    changePresence(g, c, -1, c);
    endTurn(g);
    expect(c.bonus).toBe(-1);
  });

  it("Impound tows an opposing Costo 1 card out when it helps, not a dearer one", () => {
    const g = game();
    const cheap = place(g, "b", 0, card("cheap", 1, 5));
    place(g, "a", 1, card("wall", 5, 20));
    play(g, "a", 0, card("P124", 3, 6));
    expect(cheap.zone).not.toBe(0);
    const h = game();
    const dear = place(h, "b", 0, card("dear", 2, 5));
    place(h, "a", 1, card("wall", 5, 20));
    play(h, "a", 0, card("P124", 3, 6));
    expect(dear.zone).toBe(0);
  });

  it("Abdicant takes +2 only if no opposing card is there when it arrives", () => {
    const g = game();
    expect(play(g, "a", 0, card("P143", 3, 6)).bonus).toBe(2);
    place(g, "b", 1, card("foe", 1, 3));
    expect(play(g, "a", 1, card("P143", 3, 6)).bonus).toBe(0);
  });

  it("Raffica takes 1 from every opposing Costo 2-or-less card there", () => {
    const g = game();
    const c1 = place(g, "b", 0, card("c1", 1, 3));
    const c2 = place(g, "b", 0, card("c2", 2, 4));
    const c3 = place(g, "b", 0, card("c3", 3, 6));
    const far = place(g, "b", 1, card("far", 1, 3));
    play(g, "a", 0, card("P233", 3, 6));
    expect([c1.bonus, c2.bonus, c3.bonus, far.bonus]).toEqual([-1, -1, 0, 0]);
  });

  it("Volata gives +1 Carica next turn only arriving in turn 3", () => {
    const g = game();
    g.s.turn = 3;
    play(g, "a", 0, card("P292", 3, 6));
    endTurn(g);
    startZoneTurn(g);
    expect(g.s.sides.a.charge).toBe(5);
    expect(g.s.sides.b.charge).toBe(4);
    play(g, "a", 1, card("P292", 3, 6));
    endTurn(g);
    startZoneTurn(g);
    expect(g.s.sides.a.charge).toBe(5);
  });

  it("Ventosa may move at the end of the turn it arrived in, not later", () => {
    const g = game();
    g.s.turn = 2;
    place(g, "a", 0, card("wall", 5, 20));
    const v = place(g, "a", 0, card("P293", 3, 6));
    place(g, "b", 1, card("foe", 2, 4));
    endTurn(g);
    expect(v.zone).toBe(1);
    const h = game();
    h.s.turn = 2;
    place(h, "a", 0, card("wall", 5, 20));
    const late = place(h, "a", 0, card("P293", 3, 6));
    place(h, "b", 1, card("foe", 2, 4));
    h.s.turn = 3;
    endTurn(h);
    expect(late.zone).toBe(0);
  });

  it("Tensione takes 2 from an opposing card there with Tecnologia 8 or more only", () => {
    const g = game();
    const tech = place(g, "b", 0, card("tech", 2, 4, { TEC: 8 }));
    const plain = place(g, "b", 0, card("plain", 3, 7, { TEC: 7 }));
    play(g, "a", 0, card("P297", 3, 6));
    expect([tech.bonus, plain.bonus]).toEqual([-2, 0]);
  });

  it("Molla moves once per match only", () => {
    const g = game();
    g.s.turn = 1;
    place(g, "a", 0, card("wall", 5, 20));
    const m = place(g, "a", 0, card("P298", 3, 6));
    place(g, "b", 1, card("foe", 2, 4));
    endTurn(g);
    expect(m.zone).toBe(1);
    place(g, "a", 1, card("wall2", 5, 20));
    place(g, "b", 2, card("foe2", 2, 4));
    g.s.turn = 2;
    endTurn(g);
    expect(m.zone).toBe(1);
  });

  it("Impasto rises by 2 at the end of the turn after it arrived, once", () => {
    const g = game();
    g.s.turn = 3;
    const i = place(g, "a", 0, card("P354", 3, 6));
    endTurn(g);
    expect(i.bonus).toBe(0);
    g.s.turn = 4;
    endTurn(g);
    expect(i.bonus).toBe(2);
    g.s.turn = 5;
    endTurn(g);
    expect(i.bonus).toBe(2);
  });

  it("Idrante takes 1 from the 2 strongest opposing cards there", () => {
    const g = game();
    const a = place(g, "b", 0, card("a", 3, 7));
    const b = place(g, "b", 0, card("b", 2, 5));
    const c = place(g, "b", 0, card("c", 1, 3));
    play(g, "a", 0, card("P357", 3, 6));
    expect([a.bonus, b.bonus, c.bonus]).toEqual([-1, -1, 0]);
  });

  it("Calce gives +2 to one of your other cards there", () => {
    const g = game();
    const m1 = place(g, "a", 0, card("m1", 2, 4));
    const m2 = place(g, "a", 0, card("m2", 2, 4));
    const far = place(g, "a", 1, card("far", 2, 4));
    const c = play(g, "a", 0, card("P358", 3, 6));
    expect(m1.bonus + m2.bonus).toBe(2);
    expect([far.bonus, c.bonus]).toEqual([0, 0]);
  });
});
