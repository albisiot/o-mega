import { describe, expect, it } from "vitest";
import { mulberry32 } from "./rng.ts";
import type { AbilityFamilies, Side, Threat } from "./types.ts";
import {
  addToHand,
  computeBoard,
  createZoneGame,
  makeUnit,
  resolveZoneTurn,
  revealPlay,
  startZoneTurn,
  type ZoneCard,
  type ZoneGame,
  type ZoneRules,
} from "./zones.ts";
import { ZONE_EFFECTS } from "./zones-effects.ts";
import { ZONE_EFFECTS_DELTA_VILLAINS } from "./zones-effects-delta-villains.ts";

const RULES: ZoneRules = { turns: 6, zones: 3, slots: 4, deckSize: 12, startingHand: 3, handLimit: 7, affinity: { min: 8, perAbility: 1, max: 3 } };
const FAMILIES: AbilityFamilies = {
  FOR: "body", VEL: "body", RES: "body", INT: "mind", VOL: "mind", PER: "mind",
  ENE: "power", MAG: "power", PSI: "power", COM: "craft", TEC: "craft", FUR: "craft",
};
const threat = (id: string, abilities: string[]): Threat => ({ id, level: abilities.length, abilities });
const THREATS = [threat("t1", ["FOR"]), threat("t2", ["INT", "VOL"]), threat("t3", ["MAG", "PSI", "ENE"])];

/** The 42 Delta Cattivi. */
const DELTA_VILLAINS = [
  "P002", "P005", "P008", "P011", "P014", "P016", "P019", "P021", "P024", "P065", "P066", "P067", "P084", "P096",
  "P107", "P125", "P135", "P155", "P156", "P157", "P195", "P196", "P197", "P235", "P236", "P237", "P238", "P265",
  "P266", "P267", "P299", "P300", "P301", "P302", "P303", "P304", "P359", "P360", "P361", "P362", "P363", "P364",
];

const EFFECTS = { ...ZONE_EFFECTS, ...ZONE_EFFECTS_DELTA_VILLAINS };

function card(c: string, cost: number, presence: number, stats: Record<string, number> = { FOR: 5 }, faction = "villains"): ZoneCard {
  return { code: c, faction, rarityRank: 1, stats, cost, presence };
}

function deck(prefix: string): ZoneCard[] {
  return Array.from({ length: 12 }, (_, i) => card(`${prefix}${i}`, (i % 6) + 1, (i % 6) + 2));
}

function game(seed = 3): ZoneGame {
  return createZoneGame({ rules: RULES, threats: THREATS, decks: { a: deck("A"), b: deck("B") }, families: FAMILIES, effects: EFFECTS, rng: mulberry32(seed) });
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

/** Sets the threat of a district and reveals it. */
function reveal(g: ZoneGame, zone: number, abilities: string[]) {
  g.s.districts[zone] = { threat: threat(`x${zone}`, abilities), revealed: true, silenced: false };
}

const presence = (g: ZoneGame, uid: number) => computeBoard(g).presence.get(uid);
const endTurn = (g: ZoneGame) => resolveZoneTurn(g, { a: [], b: [] });

describe("zone effects (Delta Cattivi)", () => {
  it("has an effect for each of the 42 Delta Cattivi, and nothing else", () => {
    expect(Object.keys(ZONE_EFFECTS_DELTA_VILLAINS).sort()).toEqual([...DELTA_VILLAINS].sort());
    expect(DELTA_VILLAINS).toHaveLength(42);
    expect(DELTA_VILLAINS.filter((c) => ZONE_EFFECTS[c] !== ZONE_EFFECTS_DELTA_VILLAINS[c])).toEqual([]);
  });

  it("threat effects: +2 when the district's threat asks for one of their abilities, nothing otherwise", () => {
    const cases: [string, string, string][] = [
      ["P016", "MAG", "FOR"], ["P066", "COM", "MAG"], ["P125", "PER", "TEC"], ["P125", "RES", "TEC"],
      ["P266", "FOR", "RES"], ["P300", "ENE", "MAG"], ["P303", "PSI", "INT"], ["P359", "TEC", "COM"],
      ["P359", "FOR", "VEL"], ["P364", "MAG", "PSI"], ["P364", "FUR", "COM"],
    ];
    for (const [c, yes, no] of cases) {
      const g = game();
      reveal(g, 0, [yes]);
      reveal(g, 1, [no]);
      const hit = place(g, "a", 0, card(c, 1, 3, {}));
      const miss = place(g, "a", 1, card(c, 1, 3, {}));
      const hidden = place(g, "a", 2, card(c, 1, 3, {}));
      expect([c, presence(g, hit.uid)]).toEqual([c, 5]);
      expect([c, presence(g, miss.uid)]).toEqual([c, 3]);
      expect([c, presence(g, hidden.uid)]).toEqual([c, 3]);
    }
  });

  it("Latchkey takes +1 under a revealed threat that does not ask for Tecnologia", () => {
    const g = game();
    reveal(g, 0, ["FOR"]);
    reveal(g, 1, ["TEC", "FOR"]);
    const free = place(g, "a", 0, card("P021", 2, 3));
    const locked = place(g, "a", 1, card("P021", 2, 3));
    const hidden = place(g, "a", 2, card("P021", 2, 3));
    expect(presence(g, free.uid)).toBe(4);
    expect(presence(g, locked.uid)).toBe(3);
    expect(presence(g, hidden.uid)).toBe(3);
  });

  it("Fuliggine takes +2 only where the threat is still hidden", () => {
    const g = game();
    g.s.districts[0].revealed = true;
    expect(play(g, "a", 0, card("P301", 2, 3)).bonus).toBe(0);
    expect(play(g, "a", 1, card("P301", 2, 3)).bonus).toBe(2);
  });

  it("Foundling steals 1 Presenza from an opposing card there", () => {
    const g = game();
    const foe = place(g, "b", 0, card("foe", 2, 4));
    const f = play(g, "a", 0, card("P002", 2, 3));
    expect(foe.bonus).toBe(-1);
    expect(f.bonus).toBe(1);
    expect(play(g, "a", 1, card("P002", 2, 3)).bonus).toBe(0);
  });

  it("Pyrrhic hits the strongest opposing card there for -2 only in turn 6", () => {
    const g = game();
    const small = place(g, "b", 0, card("small", 1, 3));
    const big = place(g, "b", 0, card("big", 3, 6));
    g.s.turn = 5;
    play(g, "a", 0, card("P005", 3, 5));
    expect(big.bonus).toBe(0);
    g.s.turn = 6;
    play(g, "a", 0, card("P005", 3, 5));
    expect(big.bonus).toBe(-2);
    expect(small.bonus).toBe(0);
  });

  it("Understudy takes +2 next to one of your Costo 4-or-more cards", () => {
    const g = game();
    const u = place(g, "a", 0, card("P008", 1, 2));
    place(g, "a", 0, card("cheap", 3, 6));
    place(g, "b", 0, card("foeBig", 5, 9));
    expect(presence(g, u.uid)).toBe(2);
    place(g, "a", 0, card("star", 4, 7));
    expect(presence(g, u.uid)).toBe(4);
  });

  it("Epigone takes +2 next to one of your cards of its own family", () => {
    const g = game();
    const e = place(g, "a", 0, card("P011", 1, 2, { ENE: 6, MAG: 6, INT: 5 }));
    place(g, "a", 0, card("mind", 1, 3, { INT: 7 }));
    place(g, "b", 0, card("foePower", 1, 3, { MAG: 7 }));
    expect(presence(g, e.uid)).toBe(2);
    place(g, "a", 0, card("power", 1, 3, { PSI: 7 }));
    expect(presence(g, e.uid)).toBe(4);
  });

  it("Lacuna takes +2 while the opponent has more cards there", () => {
    const g = game();
    const l = place(g, "a", 0, card("P014", 2, 3));
    place(g, "b", 0, card("x", 1, 3));
    expect(presence(g, l.uid)).toBe(3);
    place(g, "b", 0, card("y", 1, 3));
    expect(presence(g, l.uid)).toBe(5);
  });

  it("Cullet takes 1 from every opposing card there and from itself", () => {
    const g = game();
    const a = place(g, "b", 0, card("a", 1, 3));
    const b = place(g, "b", 0, card("b", 2, 4));
    const mate = place(g, "a", 0, card("mate", 2, 4));
    const c = play(g, "a", 0, card("P019", 3, 5));
    expect([a.bonus, b.bonus, mate.bonus, c.bonus]).toEqual([-1, -1, 0, -1]);
  });

  it("Typo's coin gives +3 or -1, and both happen", () => {
    const seen = new Set<number>();
    for (let seed = 1; seed <= 20; seed++) seen.add(play(game(seed), "a", 0, card("P024", 1, 2)).bonus);
    expect([...seen].sort()).toEqual([-1, 3]);
  });

  it("Quicklime, Hecatomb, Trivella and Bracco each pick their own opposing target for -1", () => {
    const setup = () => {
      const g = game();
      const strong = place(g, "b", 0, card("strong", 2, 8));
      const weak = place(g, "b", 0, card("weak", 1, 2));
      const dear = place(g, "b", 0, card("dear", 4, 5));
      const last = place(g, "b", 0, card("last", 2, 4));
      return { g, strong, weak, dear, last };
    };
    const q = setup();
    play(q.g, "a", 0, card("P065", 2, 3));
    expect([q.strong.bonus, q.weak.bonus, q.dear.bonus, q.last.bonus]).toEqual([-1, 0, 0, 0]);
    const h = setup();
    play(h.g, "a", 0, card("P135", 1, 2));
    expect([h.strong.bonus, h.weak.bonus, h.dear.bonus, h.last.bonus]).toEqual([0, -1, 0, 0]);
    const t = setup();
    play(t.g, "a", 0, card("P304", 3, 5));
    expect([t.strong.bonus, t.weak.bonus, t.dear.bonus, t.last.bonus]).toEqual([0, 0, -1, 0]);
    const b = setup();
    play(b.g, "a", 0, card("P238", 2, 3));
    expect([b.strong.bonus, b.weak.bonus, b.dear.bonus, b.last.bonus]).toEqual([0, 0, 0, -1]);
  });

  it("Odonate takes +2 only arriving where you already have 2 cards", () => {
    const g = game();
    place(g, "a", 0, card("x", 1, 3));
    expect(play(g, "a", 0, card("P067", 1, 2)).bonus).toBe(0);
    place(g, "a", 1, card("y", 1, 3));
    place(g, "a", 1, card("z", 1, 3));
    expect(play(g, "a", 1, card("P067", 1, 2)).bonus).toBe(2);
  });

  it("Patina grows by 1 at the end of the turn, twice at most", () => {
    const g = game();
    const p = place(g, "a", 0, card("P084", 1, 2));
    g.s.turn = 1;
    endTurn(g);
    expect(p.bonus).toBe(1);
    endTurn(g);
    endTurn(g);
    expect(p.bonus).toBe(2);
  });

  it("Huckster gives you +1 Carica next turn; Gabella takes 1 from the opponent only up to turn 3", () => {
    const g = game();
    g.s.turn = 2;
    play(g, "a", 0, card("P096", 1, 2));
    play(g, "a", 1, card("P237", 1, 2));
    endTurn(g);
    startZoneTurn(g);
    expect(g.s.sides.a.charge).toBe(4);
    expect(g.s.sides.b.charge).toBe(2);
    endTurn(g);
    startZoneTurn(g);
    play(g, "a", 2, card("P237", 1, 2));
    endTurn(g);
    startZoneTurn(g);
    expect(g.s.turn).toBe(5);
    expect(g.s.sides.b.charge).toBe(5);
    expect(g.s.sides.a.charge).toBe(5);
  });

  it("Procura draws a card only arriving in turn 1 or 2", () => {
    const g = game();
    g.s.turn = 2;
    const before = g.s.sides.a.hand.length;
    play(g, "a", 0, card("P107", 1, 2));
    expect(g.s.sides.a.hand.length).toBe(before + 1);
    g.s.turn = 3;
    play(g, "a", 1, card("P107", 1, 2));
    expect(g.s.sides.a.hand.length).toBe(before + 1);
  });

  it("Almoner gives +1 to another of your cards there; Signatory +1 to one of yours in each other district", () => {
    const g = game();
    const mate = place(g, "a", 0, card("mate", 2, 4));
    const foe = place(g, "b", 0, card("foe", 2, 4));
    expect(play(g, "a", 0, card("P155", 1, 2)).bonus).toBe(0);
    expect(mate.bonus).toBe(1);
    expect(foe.bonus).toBe(0);
    const one = place(g, "a", 1, card("one", 2, 4));
    const far = place(g, "a", 2, card("far", 2, 4));
    const s = play(g, "a", 0, card("P156", 2, 3));
    expect([one.bonus, far.bonus, s.bonus, mate.bonus]).toEqual([1, 1, 0, 1]);
  });

  it("Hollowbone hits only the opposing Eroe cards there", () => {
    const g = game();
    const hero = place(g, "b", 0, card("hero", 2, 4, { FOR: 5 }, "heroes"));
    const other = place(g, "b", 0, card("other", 2, 4, { FOR: 5 }, "neutrals"));
    const farHero = place(g, "b", 1, card("farHero", 2, 4, { FOR: 5 }, "heroes"));
    play(g, "a", 0, card("P157", 3, 5));
    expect([hero.bonus, other.bonus, farHero.bonus]).toEqual([-1, 0, 0]);
  });

  it("Sottovento hits for -2 only an opposing card alone there", () => {
    const g = game();
    const alone = place(g, "b", 0, card("alone", 2, 4));
    const x = place(g, "b", 1, card("x", 2, 4));
    const y = place(g, "b", 1, card("y", 2, 4));
    play(g, "a", 0, card("P195", 1, 2));
    play(g, "a", 1, card("P195", 1, 2));
    expect([alone.bonus, x.bonus, y.bonus]).toEqual([-2, 0, 0]);
  });

  it("Onorario takes +2 against an opposing Costo 3-or-more card; Ademption while there is no opposing card", () => {
    const g = game();
    const o = place(g, "a", 0, card("P196", 2, 3));
    const a = place(g, "a", 0, card("P197", 2, 3));
    expect(presence(g, o.uid)).toBe(3);
    expect(presence(g, a.uid)).toBe(5);
    place(g, "b", 0, card("cheap", 2, 4));
    expect(presence(g, o.uid)).toBe(3);
    expect(presence(g, a.uid)).toBe(3);
    place(g, "b", 0, card("dear", 3, 6));
    expect(presence(g, o.uid)).toBe(5);
  });

  it("Sentinella takes +2 only as the first of your cards played there", () => {
    const g = game();
    const first = place(g, "a", 0, card("P235", 3, 5));
    place(g, "a", 0, card("later", 1, 3));
    place(g, "a", 1, card("earlier", 1, 3));
    const second = place(g, "a", 1, card("P235", 3, 5));
    expect(presence(g, first.uid)).toBe(7);
    expect(presence(g, second.uid)).toBe(5);
  });

  it("Sortita takes 1 from the next card the opponent plays, in any district", () => {
    const g = game();
    play(g, "a", 0, card("P236", 3, 5));
    expect(play(g, "b", 2, card("next", 2, 4)).bonus).toBe(-1);
    expect(play(g, "b", 2, card("after", 2, 4)).bonus).toBe(0);
  });

  it("Ceralacca takes +1 from the turn after it arrived", () => {
    const g = game();
    g.s.turn = 3;
    const c = place(g, "a", 0, card("P265", 3, 5));
    expect(presence(g, c.uid)).toBe(5);
    g.s.turn = 4;
    expect(presence(g, c.uid)).toBe(6);
  });

  it("Anagrafe is information only: it changes nothing on the board", () => {
    const g = game();
    const foe = place(g, "b", 0, card("foe", 2, 4));
    const a = play(g, "a", 0, card("P267", 1, 2));
    expect([a.bonus, foe.bonus]).toEqual([0, 0]);
  });

  it("Vernice takes +2 only arriving in turn 5 or 6", () => {
    const g = game();
    g.s.turn = 4;
    expect(play(g, "a", 0, card("P299", 2, 3)).bonus).toBe(0);
    g.s.turn = 5;
    expect(play(g, "a", 1, card("P299", 2, 3)).bonus).toBe(2);
    g.s.turn = 6;
    expect(play(g, "a", 2, card("P299", 2, 3)).bonus).toBe(2);
  });

  it("Pulce moves where it helps at the end of the turn it arrived in only", () => {
    const g = game();
    g.s.turn = 2;
    const p = place(g, "a", 0, card("P302", 3, 5));
    place(g, "a", 0, card("wall", 5, 20));
    place(g, "b", 1, card("foe", 2, 4));
    endTurn(g);
    expect(p.zone).toBe(1);
    place(g, "b", 2, card("foe2", 2, 4));
    g.s.turn = 3;
    endTurn(g);
    expect(p.zone).toBe(1);
  });

  it("Mirino takes 1 from an opposing card in another district", () => {
    const g = game();
    const here = place(g, "b", 0, card("here", 2, 4));
    const far = place(g, "b", 1, card("far", 2, 4));
    play(g, "a", 0, card("P360", 2, 3));
    expect(here.bonus).toBe(0);
    expect(far.bonus).toBe(-1);
  });

  it("Miasma: next turn the opposing cards played there arrive with -1", () => {
    const g = game();
    g.s.turn = 2;
    play(g, "a", 1, card("P361", 1, 2));
    expect(play(g, "b", 1, card("now", 2, 4)).bonus).toBe(0);
    g.s.turn = 3;
    expect(play(g, "b", 1, card("hit", 2, 4)).bonus).toBe(-1);
    expect(play(g, "b", 1, card("hit2", 2, 4)).bonus).toBe(-1);
    expect(play(g, "b", 0, card("far", 2, 4)).bonus).toBe(0);
    g.s.turn = 4;
    expect(play(g, "b", 1, card("late", 2, 4)).bonus).toBe(0);
  });

  it("Pupazzo takes +2 next to one of your cards that arrived in its same turn", () => {
    const g = game();
    g.s.turn = 2;
    const p = place(g, "a", 0, card("P362", 1, 2));
    g.s.turn = 1;
    place(g, "a", 0, card("old", 1, 3));
    expect(presence(g, p.uid)).toBe(2);
    g.s.turn = 2;
    place(g, "a", 0, card("twin", 1, 3));
    expect(presence(g, p.uid)).toBe(4);
  });

  it("Fondale moves an opposing Costo 1 card out of its district when that helps", () => {
    const g = game();
    const cheap = place(g, "b", 0, card("cheap", 1, 5));
    const dear = place(g, "b", 0, card("dear", 2, 2));
    place(g, "b", 1, card("wall", 5, 20));
    play(g, "a", 0, card("P363", 1, 2));
    expect(cheap.zone).toBe(1);
    expect(dear.zone).toBe(0);
  });
});
