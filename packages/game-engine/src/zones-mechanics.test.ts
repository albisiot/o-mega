// The mechanics the zone engine offers for future cards (docs/ZONES.md, «Meccaniche pronte»):
// tried here with test-only effects, since no card of the catalog uses them yet.

import { describe, expect, it } from "vitest";
import { mulberry32 } from "./rng.ts";
import type { AbilityFamilies, Side, Threat } from "./types.ts";
import {
  absorb,
  addCharge,
  addLastingCharge,
  addMark,
  addToDeck,
  addToHand,
  canActivateZoneUnit,
  changeSide,
  computeBoard,
  createZoneGame,
  discardFromDeck,
  discardFromHand,
  eliminate,
  exile,
  exileCard,
  extendZoneMatch,
  isZoneGameOver,
  makeUnit,
  randomPoolCard,
  resolveZoneTurn,
  revealOrder,
  startZoneTurn,
  takeCards,
  takeFromDiscard,
  transform,
  unspentCharge,
  validateZoneActivations,
  type ZoneCard,
  type ZoneEffects,
  type ZoneEvent,
  type ZoneGame,
  type ZoneRules,
} from "./zones.ts";
import { chooseZoneBotActivations } from "./zones-ai.ts";
import { parseZoneActivations, playZoneTurn, startZoneMatch, zoneView, type ZoneDeckCard, type ZoneMatchSetup } from "./zones-match.ts";
import { describeZoneChoice } from "./zones-choice.ts";

const RULES: ZoneRules = { turns: 6, zones: 3, slots: 4, deckSize: 12, startingHand: 3, handLimit: 7, affinity: { min: 8, perAbility: 1, max: 3 }, maxTurns: 8 };
const FAMILIES: AbilityFamilies = {
  FOR: "body", VEL: "body", RES: "body", INT: "mind", VOL: "mind", PER: "mind",
  ENE: "power", MAG: "power", PSI: "power", COM: "craft", TEC: "craft", FUR: "craft",
};
const threat = (id: string, abilities: string[]): Threat => ({ id, level: abilities.length, abilities });
const THREATS = [threat("t1", ["FOR"]), threat("t2", ["INT", "VOL"]), threat("t3", ["MAG", "PSI", "ENE"])];

function card(code: string, cost: number, presence: number, faction = "heroes"): ZoneCard {
  return { code, faction, rarityRank: 1, stats: { FOR: 5 }, cost, presence };
}

function deck(prefix: string): ZoneCard[] {
  return Array.from({ length: 12 }, (_, i) => card(`${prefix}${i}`, (i % 6) + 1, (i % 6) + 2));
}

function game(effects: ZoneEffects = {}, decks?: Record<Side, ZoneCard[]>, pool: ZoneCard[] = []): ZoneGame {
  return createZoneGame({ rules: RULES, threats: THREATS, decks: decks ?? { a: deck("A"), b: deck("B") }, families: FAMILIES, effects, rng: mulberry32(3), pool });
}

function place(g: ZoneGame, side: Side, zone: number, c: ZoneCard) {
  const u = makeUnit(g, side, zone, c);
  g.s.units.push(u);
  return u;
}

const none = { a: [], b: [] };

describe("discard", () => {
  it("moves a hand card to the discard pile, runs its own effect and tells the cards in play", () => {
    const heard: ZoneEvent[] = [];
    const ran: string[] = [];
    const g = game({ A0: { discarded: (_g, side, c, from) => ran.push(`${side}:${c.code}:${from}`) }, W: { react: (_g, _self, ev) => void heard.push(ev) } });
    place(g, "a", 0, card("W", 1, 1));
    const entry = g.s.sides.a.hand[0];
    entry.card = card("A0", 1, 2);
    expect(discardFromHand(g, "a", entry.hid, "b")).toBe(true);
    expect(g.s.sides.a.hand.some((h) => h === entry)).toBe(false);
    expect(g.s.sides.a.discarded.map((c) => c.code)).toEqual(["A0"]);
    expect(ran).toEqual(["a:A0:hand"]);
    expect(heard.some((e) => e.type === "discarded" && e.by === "b")).toBe(true);
    expect(discardFromHand(g, "a", 9999, null)).toBe(false);
  });

  it("discards from the top of the deck and brings a discarded card back", () => {
    const g = game();
    const top = g.s.sides.b.deck.slice(0, 2);
    expect(discardFromDeck(g, "b", 2, "a")).toBe(2);
    expect(g.s.sides.b.discarded).toEqual(top);
    const back = takeFromDiscard(g, "b", top[0])!;
    addToHand(g, "b", back);
    expect(g.s.sides.b.discarded).toEqual([top[1]]);
    expect(g.s.sides.b.hand.at(-1)!.card).toBe(top[0]);
    expect(takeFromDiscard(g, "b", top[0])).toBeNull();
  });
});

describe("exile", () => {
  it("takes a unit out for good: not among the eliminated, no «eliminated» event", () => {
    const heard: string[] = [];
    const g = game({ W: { react: (_g, _self, ev) => void heard.push(ev.type) } });
    place(g, "a", 0, card("W", 1, 1));
    const target = place(g, "b", 0, card("T", 2, 5));
    expect(exile(g, target, "a")).toBe(true);
    expect(g.s.units).not.toContain(target);
    expect(g.s.sides.b.eliminated).toHaveLength(0);
    expect(g.s.sides.b.exiled.map((c) => c.code)).toEqual(["T"]);
    expect(heard).toContain("exiled");
    expect(heard).not.toContain("eliminated");
  });

  it("is stopped by what protects from elimination, and works on hand and deck cards", () => {
    const g = game({ G: { guard: (_g, self, action, target) => action === "eliminate" && target === self } });
    const safe = place(g, "b", 1, card("G", 2, 5));
    expect(exile(g, safe, "a")).toBe(false);
    const inHand = g.s.sides.a.hand[0].card;
    expect(exileCard(g, "a", inHand)).toBe(true);
    expect(g.s.sides.a.hand.some((h) => h.card === inHand)).toBe(false);
    const inDeck = g.s.sides.a.deck[0];
    expect(exileCard(g, "a", inDeck)).toBe(true);
    expect(g.s.sides.a.exiled).toEqual([inHand, inDeck]);
    expect(exileCard(g, "a", inDeck)).toBe(false);
  });
});

describe("change of side", () => {
  it("brings an opposing unit over in the same district, if there is room", () => {
    const g = game();
    const target = place(g, "b", 2, card("T", 2, 6));
    expect(changeSide(g, target, "a")).toBe(true);
    expect(target.side).toBe("a");
    expect(computeBoard(g).totals[2]).toEqual({ a: 6, b: 0 });
    for (let i = 0; i < 4; i++) place(g, "b", 2, card(`F${i}`, 1, 1));
    expect(changeSide(g, target, "b")).toBe(false);
  });

  it("is stopped by a «control» protection", () => {
    const g = game({ G: { guard: (_g, self, action, target) => action === "control" && target === self } });
    const target = place(g, "b", 0, card("G", 2, 6));
    expect(changeSide(g, target, "a")).toBe(false);
  });

  it("shows in the preview of a choice", () => {
    const g = game();
    const target = place(g, "b", 0, card("T", 2, 6));
    const choice = describeZoneChoice(g, { side: "a", options: [target.uid], mustPick: true, apply: (copy, uid) => void changeSide(copy, copy.s.units.find((u) => u.uid === uid)!, "a") });
    expect(choice.options[0].changes.some((c) => c.kind === "side" && c.to === "a")).toBe(true);
  });
});

describe("transformation and fusion", () => {
  it("turns a unit into another card, effect included, keeping its lasting bonus", () => {
    const g = game({ NEW: { ongoing: (_g, self, add) => add(self, 3) } });
    const u = place(g, "a", 0, card("OLD", 1, 2));
    u.bonus = 1;
    expect(transform(g, u, card("NEW", 4, 5, "villains"))).toBe(true);
    expect(u.code).toBe("NEW");
    expect(u.faction).toBe("villains");
    expect(u.effect).toBe("NEW");
    expect(computeBoard(g).presence.get(u.uid)).toBe(5 + 1 + 3);
    transform(g, u, card("PLAIN", 1, 2), false);
    expect(computeBoard(g).presence.get(u.uid)).toBe(2);
  });

  it("absorbs the cards it takes from hands and decks", () => {
    const g = game();
    const self = place(g, "a", 0, card("ABYSS", 5, 5));
    const twos = takeCards(g, ["a", "b"], { hand: true, deck: true }, (c) => c.cost === 2);
    expect(twos.length).toBe(4);
    expect([...g.s.sides.a.deck, ...g.s.sides.b.deck].some((c) => c.cost === 2)).toBe(false);
    expect(absorb(g, self, twos)).toBe(twos.reduce((sum, c) => sum + c.presence, 0));
    expect(computeBoard(g).presence.get(self.uid)).toBe(5 + 4 * 3);
  });
});

describe("start of game and start of turn", () => {
  it("runs «Inizio partita» for every deck card before the first hand", () => {
    const seen: string[] = [];
    const a = deck("A");
    const g = game({
      A5: {
        gameStart: (g2, side, c) => {
          seen.push(`${side}:${c.code}:${g2.s.sides[side].hand.length}`);
          // Starts in the opening hand: to the top of the deck.
          g2.s.sides[side].deck = [c, ...g2.s.sides[side].deck.filter((x) => x !== c)];
        },
      },
    }, { a, b: deck("B") });
    expect(seen).toEqual(["a:A5:0"]);
    expect(g.s.sides.a.hand.map((h) => h.card.code)).toContain("A5");
  });

  it("runs «Inizio turno» for the cards in play from the turn after their arrival", () => {
    const g = game({ S: { startTurn: (g2, self) => addCharge(g2, self.side, 2) } });
    startZoneTurn(g);
    place(g, "a", 0, card("S", 1, 1));
    resolveZoneTurn(g, none);
    startZoneTurn(g);
    expect(g.s.sides.a.charge).toBe(4);
    expect(g.s.sides.b.charge).toBe(2);
  });
});

describe("activation", () => {
  const fx: ZoneEffects = {
    ACT: { activate: (g, self) => void g.s.units.filter((u) => u.side !== self.side && u.zone === self.zone).forEach((u) => eliminate(g, u, self.side)) },
    LATE: { activate: () => {}, canActivate: (g) => g.s.turn >= 5 },
  };

  it("may be used once, from the turn after the arrival", () => {
    const g = game(fx);
    startZoneTurn(g);
    const u = place(g, "a", 0, card("ACT", 1, 1));
    place(g, "b", 0, card("FOE", 1, 4));
    expect(canActivateZoneUnit(g, "a", u)).toBe(false);
    expect(() => validateZoneActivations(g, "a", [u.uid])).toThrow();
    resolveZoneTurn(g, none);
    startZoneTurn(g);
    expect(canActivateZoneUnit(g, "a", u)).toBe(true);
    expect(canActivateZoneUnit(g, "b", u)).toBe(false);
    resolveZoneTurn(g, none, { a: [u.uid] });
    expect(computeBoard(g).totals[0].b).toBe(0);
    startZoneTurn(g);
    expect(canActivateZoneUnit(g, "a", u)).toBe(false);
    expect(() => resolveZoneTurn(g, none, { a: [u.uid] })).toThrow();
  });

  it("follows its own condition and the silence", () => {
    const g = game(fx);
    startZoneTurn(g);
    const late = place(g, "a", 1, card("LATE", 1, 1));
    const act = place(g, "a", 2, card("ACT", 1, 1));
    resolveZoneTurn(g, none);
    startZoneTurn(g);
    expect(canActivateZoneUnit(g, "a", late)).toBe(false);
    act.silenced = true;
    expect(canActivateZoneUnit(g, "a", act)).toBe(false);
  });

  it("is chosen by the bot when it helps, and offered to the player in the view", () => {
    const g = game(fx);
    startZoneTurn(g);
    const mine = place(g, "b", 0, card("ACT", 1, 1));
    place(g, "a", 0, card("FOE", 1, 4));
    resolveZoneTurn(g, none);
    startZoneTurn(g);
    expect(chooseZoneBotActivations(g, "b")).toEqual([mine.uid]);
    expect(chooseZoneBotActivations(g, "a")).toEqual([]);
  });

  it("goes through the server's turn and replay", () => {
    const cards = (p: string): ZoneDeckCard[] => deck(p).map((c, i) => ({ ...c, code: i === 0 ? `${p}ACT` : c.code, cost: i === 0 ? 1 : c.cost, definitionId: `${p}${i}` }));
    const setup: ZoneMatchSetup = { rules: RULES, threats: THREATS, spareThreats: [], families: FAMILIES, decks: { a: cards("A"), b: cards("B") } };
    const effects: ZoneEffects = { AACT: { activate: (g, self) => addLastingCharge(g, self.side, 1) } };
    const m = startZoneMatch(setup, 5, effects);
    const g = m.g;
    // Put the activatable card in hand, play it, then activate it the next turn.
    const entry = g.s.sides.a.hand.find((h) => h.card.code === "AACT") ?? addToHand(g, "a", setup.decks.a[0])!;
    playZoneTurn(m, [{ hid: entry.hid, zone: 0 }]);
    const unit = g.s.units.find((u) => u.code === "AACT")!;
    expect(zoneView(m).districts[0].units.find((u) => u.uid === unit.uid)!.canActivate).toBe(true);
    playZoneTurn(m, [], [], [unit.uid]);
    expect(g.s.sides.a.charge).toBe(4);
    expect(() => playZoneTurn(m, [], [], [unit.uid])).toThrow();
    expect(parseZoneActivations([3, 4], 12)).toEqual([3, 4]);
    expect(() => parseZoneActivations([1.5], 12)).toThrow();
    expect(() => parseZoneActivations("1", 12)).toThrow();
  });
});

describe("objectives", () => {
  it("rewards once, the first time the objective is done, in hand or in play", () => {
    let rewards = 0;
    const g = game({
      A0: { objective: { done: (g2) => g2.s.turn >= 2, reward: (g2, side) => { rewards += 1; addLastingCharge(g2, side, 1); } } },
    });
    g.s.sides.a.hand[0].card = card("A0", 1, 1);
    startZoneTurn(g);
    resolveZoneTurn(g, none);
    expect(rewards).toBe(0);
    startZoneTurn(g);
    resolveZoneTurn(g, none);
    expect(rewards).toBe(1);
    expect(g.s.sides.a.objectives).toEqual(["A0"]);
    startZoneTurn(g);
    expect(g.s.sides.a.charge).toBe(4);
    resolveZoneTurn(g, none);
    expect(rewards).toBe(1);
  });
});

describe("Carica, deck, created cards, turns", () => {
  it("keeps a lasting Carica bonus and tells the unspent Carica", () => {
    const g = game();
    addLastingCharge(g, "a", 2);
    startZoneTurn(g);
    expect(g.s.sides.a.charge).toBe(3);
    const cheap = g.s.sides.a.hand.find((h) => h.card.cost === 1);
    resolveZoneTurn(g, { a: cheap ? [{ hid: cheap.hid, zone: 0 }] : [], b: [] });
    expect(unspentCharge(g, "a")).toBe(cheap ? 2 : 3);
  });

  it("puts cards into a deck on top, at the bottom or anywhere", () => {
    const g = game();
    const [x, y, z] = [card("X", 1, 1), card("Y", 1, 1), card("Z", 1, 1)];
    addToDeck(g, "a", x, "top");
    addToDeck(g, "a", y, "bottom");
    addToDeck(g, "a", z, "random");
    const d = g.s.sides.a.deck;
    expect(d[0]).toBe(x);
    expect(d.includes(z)).toBe(true);
    expect(d.at(-1) === y || d.at(-1) === z).toBe(true);
  });

  it("creates a random card of the pool, a copy", () => {
    const pool = [card("P1", 1, 1, "villains"), card("P2", 3, 3)];
    const g = game({}, undefined, pool);
    const made = randomPoolCard(g, (c) => c.faction === "villains")!;
    expect(made.code).toBe("P1");
    expect(made).not.toBe(pool[0]);
    expect(randomPoolCard(g, (c) => c.cost > 9)).toBeNull();
    expect(randomPoolCard(game())).toBeNull();
  });

  it("stretches the match up to maxTurns, never shortens it below the turn under way", () => {
    const g = game();
    extendZoneMatch(g, 1);
    expect(g.s.rules.turns).toBe(7);
    extendZoneMatch(g, 5);
    expect(g.s.rules.turns).toBe(8);
    expect(RULES.turns).toBe(6);
    for (let i = 0; i < 3; i++) {
      startZoneTurn(g);
      resolveZoneTurn(g, none);
    }
    extendZoneMatch(g, -9);
    expect(g.s.rules.turns).toBe(3);
    expect(isZoneGameOver(g)).toBe(true);
  });

  it("lets a «reveal first» mark decide who reveals first", () => {
    const g = game();
    startZoneTurn(g);
    place(g, "a", 0, card("BIG", 1, 9));
    expect(revealOrder(g)[0]).toBe("a");
    addMark(g, { kind: "reveal_first", side: "b", turn: null });
    expect(revealOrder(g)[0]).toBe("b");
  });
});
