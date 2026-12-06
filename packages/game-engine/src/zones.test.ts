import { describe, expect, it } from "vitest";
import { mulberry32 } from "./rng.ts";
import type { AbilityFamilies, Side, Threat } from "./types.ts";
import {
  addToHand,
  addToken,
  changePresence,
  computeBoard,
  createZoneGame,
  drawCard,
  eliminate,
  isHiddenFrom,
  isZoneGameOver,
  makeUnit,
  moveUnit,
  resolveZoneTurn,
  revealPlay,
  startZoneTurn,
  validateZonePlays,
  zonePlayCost,
  zoneResult,
  type ZoneCard,
  type ZoneEffects,
  type ZoneGame,
  type ZoneRules,
} from "./zones.ts";
import { boardScore, chooseZoneBotPlays } from "./zones-ai.ts";
import { ZONE_CARD_PROPOSALS } from "./zones-cards.ts";
import { ZONE_EFFECTS } from "./zones-effects.ts";
import { ZoneChoiceNeeded, zoneAnswerDecider } from "./zones-choice.ts";

const RULES: ZoneRules = { turns: 6, zones: 3, slots: 4, deckSize: 12, startingHand: 3, handLimit: 7, affinity: { min: 8, perAbility: 1, max: 3 } };
const FAMILIES: AbilityFamilies = {
  FOR: "body", VEL: "body", RES: "body", INT: "mind", VOL: "mind", PER: "mind",
  ENE: "power", MAG: "power", PSI: "power", COM: "craft", TEC: "craft", FUR: "craft",
};
const threat = (id: string, abilities: string[]): Threat => ({ id, level: abilities.length, abilities });
const THREATS = [threat("t1", ["FOR"]), threat("t2", ["INT", "VOL"]), threat("t3", ["MAG", "PSI", "ENE"])];

function card(code: string, cost: number, presence: number, stats: Record<string, number> = { FOR: 5 }, faction = "heroes", rarityRank = 1): ZoneCard {
  return { code, faction, rarityRank, stats, cost, presence };
}

function deck(prefix: string): ZoneCard[] {
  return Array.from({ length: 12 }, (_, i) => card(`${prefix}${i}`, (i % 6) + 1, (i % 6) + 2));
}

function game(effects: ZoneEffects = {}, decks?: Record<Side, ZoneCard[]>): ZoneGame {
  return createZoneGame({ rules: RULES, threats: THREATS, decks: decks ?? { a: deck("A"), b: deck("B") }, families: FAMILIES, effects, rng: mulberry32(3) });
}

/** Puts a card straight on the board (tests only). */
function place(g: ZoneGame, side: Side, zone: number, c: ZoneCard) {
  const u = makeUnit(g, side, zone, c);
  g.s.units.push(u);
  return u;
}

describe("zone match flow", () => {
  it("deals 3 cards, then one per turn, and gives the turn number as Carica", () => {
    const g = game();
    expect(g.s.sides.a.hand).toHaveLength(3);
    startZoneTurn(g);
    expect(g.s.sides.a.hand).toHaveLength(4);
    expect(g.s.sides.a.charge).toBe(1);
    expect(g.s.districts.map((d) => d.revealed)).toEqual([true, false, false]);
  });

  it("refuses a play beyond the Carica or into a full district", () => {
    const g = game();
    startZoneTurn(g);
    const dear = g.s.sides.a.hand.find((h) => h.card.cost > 1)!;
    expect(() => validateZonePlays(g, "a", [{ hid: dear.hid, zone: 0 }])).toThrow("Carica");
    for (let i = 0; i < 4; i++) place(g, "a", 1, card(`X${i}`, 1, 1));
    const cheap = { ...g.s.sides.a.hand[0], card: card("C", 0, 1) };
    g.s.sides.a.hand[0] = cheap;
    expect(() => validateZonePlays(g, "a", [{ hid: cheap.hid, zone: 1 }])).toThrow("room");
  });

  it("adds affinity once the threat is revealed, at most 3", () => {
    const g = game();
    const u = place(g, "a", 2, card("M", 3, 5, { MAG: 9, PSI: 8, ENE: 10, FOR: 1 }));
    expect(computeBoard(g).presence.get(u.uid)).toBe(5);
    g.s.districts[2].revealed = true;
    expect(computeBoard(g).presence.get(u.uid)).toBe(8);
  });

  it("wins with two districts out of three, then on total", () => {
    const g = game();
    place(g, "a", 0, card("a0", 1, 5));
    place(g, "a", 1, card("a1", 1, 5));
    place(g, "b", 2, card("b2", 1, 20));
    expect(zoneResult(g).winner).toBe("a");
    const h = game();
    place(h, "a", 0, card("a0", 1, 5));
    place(h, "b", 1, card("b1", 1, 3));
    expect(zoneResult(h).winner).toBe("a");
  });

  it("plays six turns with the bots and always ends the same way from the same seed", () => {
    const play = () => {
      const pool = Object.entries(ZONE_CARD_PROPOSALS).filter(([, p]) => p.text).slice(0, 24);
      const mk = (from: number) => pool.slice(from, from + 12).map(([code, p]) => card(code, p.cost, p.presence, { FOR: 8, INT: 6, MAG: 9 }, "villains", 4));
      const g = createZoneGame({ rules: RULES, threats: THREATS, spareThreats: [threat("s", ["FOR", "MAG"])], decks: { a: mk(0), b: mk(12) }, families: FAMILIES, effects: ZONE_EFFECTS, rng: mulberry32(11) });
      while (!isZoneGameOver(g)) {
        startZoneTurn(g);
        resolveZoneTurn(g, { a: chooseZoneBotPlays(g, "a", mulberry32(g.s.turn)), b: chooseZoneBotPlays(g, "b", mulberry32(g.s.turn + 50)) });
      }
      return { result: zoneResult(g), units: g.s.units.length };
    };
    const first = play();
    expect(play()).toEqual(first);
    expect(first.units).toBeGreaterThan(0);
  });
});

describe("zone effects (Alfa and Omega)", () => {
  it("Galaverna caps the opposing cards in its district at 6", () => {
    const g = game(ZONE_EFFECTS);
    place(g, "a", 0, card("P342", 5, 8));
    const big = place(g, "b", 0, card("big", 6, 11));
    expect(computeBoard(g).presence.get(big.uid)).toBe(6);
  });

  it("Keelstone keeps your cards there from being eliminated", () => {
    const g = game(ZONE_EFFECTS);
    place(g, "a", 1, card("P055", 4, 7));
    const friend = place(g, "a", 1, card("f", 1, 2));
    expect(eliminate(g, friend, "b")).toBe(false);
  });

  it("Vetrix leaves two Schegge when eliminated", () => {
    const g = game(ZONE_EFFECTS);
    const v = place(g, "a", 1, card("P051", 6, 9));
    expect(eliminate(g, v, "b")).toBe(true);
    expect(g.s.units.filter((u) => u.name === "Scheggia")).toHaveLength(2);
  });

  it("Controluce turns a loss into a gain", () => {
    const g = game(ZONE_EFFECTS);
    const c = place(g, "a", 0, card("P351", 5, 9));
    changePresence(g, c, -3, null);
    expect(c.bonus).toBe(3);
  });

  it("Favilla comes back once with +2", () => {
    const g = game(ZONE_EFFECTS);
    const f = place(g, "a", 2, card("P349", 5, 8));
    eliminate(g, f, "b");
    const back = g.s.units.find((u) => u.code === "P349")!;
    expect(back.bonus).toBe(2);
    expect(eliminate(g, back, "b")).toBe(true);
    expect(g.s.units.some((u) => u.code === "P349")).toBe(false);
  });

  it("Mordacchia closes its district to the opponent", () => {
    const g = game(ZONE_EFFECTS);
    startZoneTurn(g);
    const m = place(g, "a", 0, card("P186", 6, 10));
    ZONE_EFFECTS.P186.arrive!(g, m);
    const hid = g.s.sides.b.hand[0].hid;
    expect(zonePlayCost(g, "b", hid, 0)).toBeNull();
    expect(zonePlayCost(g, "b", hid, 1)).not.toBeNull();
  });

  it("Antecessor stops every move in its district; tokens need room", () => {
    const g = game(ZONE_EFFECTS);
    place(g, "b", 0, card("P184", 6, 10));
    const u = place(g, "a", 0, card("x", 1, 2));
    expect(moveUnit(g, u, 1, "a")).toBe(false);
    for (let i = 0; i < 4; i++) addToken(g, "a", 2, "Agente", 2);
    expect(addToken(g, "a", 2, "Agente", 2)).toBeNull();
  });
});

describe("zone catalog", () => {
  const all = Object.entries(ZONE_CARD_PROPOSALS);

  it("gives every character an effect, with its text and its behaviour (the Delta too, since 6 December 2026)", () => {
    expect(all.length).toBeGreaterThanOrEqual(411);
    expect(all.filter(([code, p]) => !p.text || !p.when || !p.kind || !(code in ZONE_EFFECTS)).map(([code]) => code)).toEqual([]);
    expect(Object.keys(ZONE_EFFECTS).filter((code) => !(code in ZONE_CARD_PROPOSALS))).toEqual([]);
  });

  it("uses the mode's words, never Forza or Energia for its values", () => {
    for (const [, p] of all) expect(p.text).not.toMatch(/\d+ (Forza|Energia)|(Forza|Energia) \d/);
  });
});

describe("the zone bot reads the board as it sees it", () => {
  it("counts an opposing covered card as an average card, not its real Presenza", () => {
    const plain = game();
    const covered = game({ HIDE: { hides: (_g, self, unit) => unit === self } });
    for (const g of [plain, covered]) {
      startZoneTurn(g);
      place(g, "a", 0, card("HIDE", 3, 20));
      place(g, "b", 0, card("mine", 3, 6));
    }
    expect(boardScore(covered, "b")).toBeGreaterThan(boardScore(plain, "b"));
    // The side that owns the card sees it as it is.
    expect(boardScore(covered, "a")).toBeCloseTo(boardScore(plain, "a"));
  });

  it("counts a threat it peeked as revealed, and leaves it covered", () => {
    const g = game();
    startZoneTurn(g);
    place(g, "b", 1, card("smart", 2, 4, { INT: 9, VOL: 9 }));
    const before = boardScore(g, "b");
    g.s.seen.b.push({ kind: "threat", turn: 1, source: "P004", zone: 1 });
    expect(boardScore(g, "b")).toBeGreaterThan(before);
    expect(g.s.districts[1].revealed).toBe(false);
  });

  it("expects the opposing cards it has seen in hand and plays around them", () => {
    const g = game();
    startZoneTurn(g);
    g.s.sides.b.hand = [{ hid: 900, card: card("small", 1, 3), costDelta: 0, bonus: 0 }];
    g.s.sides.a.hand = [{ hid: 901, card: card("big", 1, 10), costDelta: 0, bonus: 0 }];
    // Not knowing it, the bot takes the revealed district, the one the big card goes to as well.
    expect(chooseZoneBotPlays(g, "b", mulberry32(1))).toEqual([{ hid: 900, zone: 0 }]);
    g.s.seen.b.push({ kind: "hand", turn: 1, source: "P037", codes: ["big"] });
    const plays = chooseZoneBotPlays(g, "b", mulberry32(1));
    expect(plays).toHaveLength(1);
    expect(plays[0].zone).not.toBe(0);
  });
});

describe("zone information effects", () => {
  /** Plays a card from the hand as a normal reveal (its arrival effect runs). */
  function play(g: ZoneGame, side: Side, zone: number, c: ZoneCard) {
    const entry = addToHand(g, side, c)!;
    return revealPlay(g, side, { hid: entry.hid, zone })!;
  }
  const foeHand = (g: ZoneGame) => g.s.sides.b.hand.map((h) => h.card.code);

  it("look at cards of the opponent's hand: at random, the dearest, the rarest, the strongest, the last drawn", () => {
    const g = game(ZONE_EFFECTS);
    g.s.turn = 2;
    play(g, "a", 0, card("P047", 1, 4));
    const two = g.s.seen.a[0];
    expect(two).toMatchObject({ kind: "hand", source: "P047", turn: 2 });
    expect(two.kind === "hand" && two.codes.length === 2 && two.codes.every((c) => foeHand(g).includes(c))).toBe(true);
    const hand = g.s.sides.b.hand;
    hand[0].card = card("rare", 1, 9, { FOR: 1 }, "villains", 5);
    play(g, "a", 1, card("P070", 1, 3));
    play(g, "a", 1, card("P159", 1, 3));
    play(g, "a", 1, card("P248", 1, 3));
    const dearest = [...hand].sort((x, y) => y.card.cost - x.card.cost || x.hid - y.hid)[0].card.code;
    expect(g.s.seen.a.slice(1).map((i) => (i.kind === "hand" ? i.codes : []))).toEqual([[dearest], ["rare"], ["rare"]]);
    drawCard(g, "b");
    play(g, "a", 2, card("P164", 1, 3));
    expect(g.s.seen.a.at(-1)).toMatchObject({ kind: "hand", codes: [hand.at(-1)!.card.code] });
  });

  it("look at the Costo of the whole hand and at the top of the opponent's deck", () => {
    const g = game(ZONE_EFFECTS);
    play(g, "a", 0, card("P246", 1, 3));
    play(g, "a", 0, card("P202", 1, 3));
    expect(g.s.seen.a[0]).toMatchObject({ kind: "hand_costs", costs: g.s.sides.b.hand.map((h) => h.card.cost) });
    expect(g.s.seen.a[1]).toMatchObject({ kind: "deck", own: false, codes: g.s.sides.b.deck.slice(0, 2).map((c) => c.code) });
  });

  it("Brusio sees every card the opponent draws from then on, once", () => {
    const g = game(ZONE_EFFECTS);
    play(g, "a", 0, card("P328", 2, 5));
    play(g, "a", 1, card("P328", 2, 5));
    const next = g.s.sides.b.deck[0].code;
    drawCard(g, "b");
    drawCard(g, "a");
    expect(g.s.seen.a).toEqual([{ kind: "draw", turn: 0, source: "P328", codes: [next] }]);
  });

  it("P311 stays covered for the opponent until the end of the turn after it arrives; Caligine covers its district", () => {
    const g = game(ZONE_EFFECTS);
    g.s.turn = 2;
    const shy = play(g, "b", 0, card("P311", 2, 4));
    expect(isHiddenFrom(g, shy, "a")).toBe(true);
    expect(isHiddenFrom(g, shy, "b")).toBe(false);
    g.s.turn = 3;
    expect(isHiddenFrom(g, shy, "a")).toBe(true);
    g.s.turn = 4;
    expect(isHiddenFrom(g, shy, "a")).toBe(false);
    const veil = play(g, "b", 1, card("P260", 4, 9));
    const mate = play(g, "b", 1, card("m", 1, 2));
    const away = play(g, "b", 2, card("n", 1, 2));
    expect([veil, mate, away].map((u) => isHiddenFrom(g, u, "a"))).toEqual([true, true, false]);
    veil.silenced = true;
    expect(isHiddenFrom(g, mate, "a")).toBe(false);
  });

  it("Moth lets a person pick the card of the opponent's hand; the bot takes the dearest", () => {
    const bot = game(ZONE_EFFECTS);
    play(bot, "a", 0, card("P053", 3, 8));
    const dearest = [...bot.s.sides.b.hand].sort((x, y) => y.card.cost - x.card.cost)[0];
    expect(bot.s.marks.at(-1)).toMatchObject({ kind: "cost", side: "b", hid: dearest.hid });
    expect(bot.s.seen.a[0]).toMatchObject({ kind: "hand", all: true });

    const g = game(ZONE_EFFECTS);
    const person = zoneAnswerDecider([]);
    g.decide = { a: person.decide };
    let asked: ZoneChoiceNeeded | null = null;
    try {
      play(g, "a", 0, card("P053", 3, 8));
    } catch (error) {
      asked = error as ZoneChoiceNeeded;
    }
    expect(asked).toBeInstanceOf(ZoneChoiceNeeded);
    expect(asked!.choice.source).toBe("P053");
    expect(asked!.choice.optional).toBe(false);
    expect(asked!.choice.options.map((o) => o.changes[0])).toEqual(
      g.s.sides.b.hand.map((h) => ({ kind: "label", label: { kind: "hand_card", code: h.card.code, side: "b" } })),
    );
    const again = game(ZONE_EFFECTS);
    again.decide = { a: zoneAnswerDecider([1]).decide };
    play(again, "a", 0, card("P053", 3, 8));
    expect(again.s.marks.at(-1)).toMatchObject({ kind: "cost", hid: again.s.sides.b.hand[1].hid });
  });

  it("Custos lets a person send the top of their deck to the bottom, or keep it", () => {
    const g = game(ZONE_EFFECTS);
    const top = g.s.sides.a.deck[0];
    g.decide = { a: zoneAnswerDecider([0]).decide };
    play(g, "a", 0, card("P149", 1, 2));
    expect(g.s.sides.a.deck.at(-1)).toBe(top);
    expect(g.s.seen.a[0]).toMatchObject({ kind: "deck", own: true, codes: [top.code] });
    const k = game(ZONE_EFFECTS);
    const keep = k.s.sides.a.deck[0];
    k.decide = { a: zoneAnswerDecider([-1]).decide };
    play(k, "a", 0, card("P149", 1, 2));
    expect(k.s.sides.a.deck[0]).toBe(keep);
  });

  it("a person's choice shows what each option changes on the board", () => {
    const g = game(ZONE_EFFECTS);
    const foe = place(g, "b", 0, card("f", 2, 5));
    const foe2 = place(g, "b", 0, card("f2", 2, 3));
    let asked: ZoneChoiceNeeded | null = null;
    g.decide = { a: zoneAnswerDecider([]).decide };
    try {
      // Fiammifero (Delta Cattivo): takes 1 Presenza from an opposing card here and gives it to itself.
      play(g, "a", 0, card("P002", 2, 3));
    } catch (error) {
      asked = error as ZoneChoiceNeeded;
    }
    expect(asked).not.toBeNull();
    const touched = asked!.choice.options.map((o) => o.changes.filter((c) => c.kind === "presence").map((c) => c.kind === "presence" && [c.unit.uid, c.to]));
    expect(touched).toContainEqual(expect.arrayContaining([[foe.uid, 4]]));
    expect(touched).toContainEqual(expect.arrayContaining([[foe2.uid, 2]]));
  });
});

