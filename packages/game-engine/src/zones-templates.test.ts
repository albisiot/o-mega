import { describe, expect, it } from "vitest";
import { mulberry32 } from "./rng.ts";
import type { AbilityFamilies, Side, Threat } from "./types.ts";
import { computeBoard, createZoneGame, eliminate, makeUnit, resolveZoneTurn, startZoneTurn, type ZoneCard, type ZoneGame, type ZoneRules } from "./zones.ts";
import { chooseZoneBotActivations, chooseZoneBotPlays } from "./zones-ai.ts";
import { ZONE_EFFECTS } from "./zones-effects.ts";
import { isZoneMatchOver, playZoneTurn, replayZoneMatch, startZoneMatch, zoneView, type ZoneDeckCard, type ZoneMatchSetup, type ZoneTurnInput } from "./zones-match.ts";
import { ZoneChoiceNeeded } from "./zones-choice.ts";
import {
  checkZoneCardEffect,
  checkZoneEffectSpec,
  defaultZoneParams,
  describeZoneCardEffect,
  describeZoneEffectSpec,
  mergeZoneEffects,
  ZONE_EFFECT_TEMPLATES,
  ZONE_MAX_CARD_EFFECTS,
  zoneEffectsWithSpecs,
  type ZoneCardEffect,
  type ZoneEffectSpec,
} from "./zones-templates.ts";

const RULES: ZoneRules = { turns: 6, zones: 3, slots: 4, deckSize: 12, startingHand: 3, handLimit: 7, affinity: { min: 8, perAbility: 1, max: 3 }, maxTurns: 8 };
const FAMILIES: AbilityFamilies = {
  FOR: "body", VEL: "body", RES: "body", INT: "mind", VOL: "mind", PER: "mind",
  ENE: "power", MAG: "power", PSI: "power", COM: "craft", TEC: "craft", FUR: "craft",
};
const threat = (id: string, abilities: string[]): Threat => ({ id, level: abilities.length, abilities });
const THREATS = [threat("t1", ["FOR"]), threat("t2", ["INT", "VOL"]), threat("t3", ["MAG", "PSI", "ENE"])];
const card = (code: string, cost: number, presence: number, faction = "heroes"): ZoneCard => ({ code, faction, rarityRank: 1, stats: { FOR: 9, INT: 3 }, cost, presence });
const deck = (prefix: string): ZoneDeckCard[] =>
  Array.from({ length: 12 }, (_, i) => ({ ...card(`${prefix}${i}`, (i % 6) + 1, (i % 6) + 2, ["heroes", "villains", "neutrals"][i % 3]), definitionId: `${prefix}${i}` }));
const spec = (template: string, params: Record<string, number | string> = {}): ZoneEffectSpec => checkZoneEffectSpec({ template, params });

function game(specs: Record<string, ZoneCardEffect>): ZoneGame {
  return createZoneGame({
    rules: RULES,
    threats: THREATS,
    decks: { a: deck("A"), b: deck("B") },
    families: FAMILIES,
    effects: zoneEffectsWithSpecs({}, specs),
    rng: mulberry32(9),
    pool: [card("POOL1", 2, 3, "villains"), card("POOL2", 5, 7)],
  });
}
function place(g: ZoneGame, side: Side, zone: number, c: ZoneCard) {
  const u = makeUnit(g, side, zone, c);
  g.s.units.push(u);
  return u;
}

describe("the EDITOR's effect templates", () => {
  it("each has a text for every choice of its values, and its defaults check out", () => {
    for (const t of ZONE_EFFECT_TEMPLATES) {
      const base = defaultZoneParams(t);
      expect(() => checkZoneEffectSpec({ template: t.code, params: base })).not.toThrow();
      const variants = [base];
      for (const def of t.params) {
        if (def.kind === "choice") for (const o of def.options) variants.push({ ...base, [def.key]: o.value });
        else variants.push({ ...base, [def.key]: def.min }, { ...base, [def.key]: def.max });
      }
      for (const params of variants) {
        const text = describeZoneEffectSpec({ template: t.code, params });
        if (t.code === "none") expect(text).toBeNull();
        else expect(text, t.code).toMatch(/^[A-ZÈ+−]/);
        expect(text ?? "", t.code).not.toMatch(/undefined|NaN|\[object/);
      }
    }
  });

  it("refuses an unknown template, an unknown value or one out of range, and fills the missing ones", () => {
    expect(() => checkZoneEffectSpec({ template: "nope" })).toThrow();
    expect(() => checkZoneEffectSpec({ template: "arrive_draw", params: { count: 9 } })).toThrow();
    expect(() => checkZoneEffectSpec({ template: "arrive_draw", params: { count: 1.5 } })).toThrow();
    expect(() => checkZoneEffectSpec({ template: "arrive_draw", params: { extra: 1 } })).toThrow();
    expect(() => checkZoneEffectSpec({ template: "arrive_presence", params: { target: "everyone" } })).toThrow();
    expect(() => checkZoneEffectSpec(["arrive_draw"])).toThrow();
    expect(checkZoneEffectSpec({ template: "arrive_draw" })).toEqual({ template: "arrive_draw", params: { count: 1 } });
  });

  it("replaces a card's own effect, or takes it away, and leaves aside a spec that does not check out", () => {
    const fx = zoneEffectsWithSpecs(ZONE_EFFECTS, { P001: spec("none"), P002: spec("arrive_draw"), P003: { template: "nope", params: {} } });
    expect(fx.P001).toBeUndefined();
    expect(fx.P002.moment).toBe("arrive");
    expect(fx.P002.arrive).toBeDefined();
    expect(fx.P003).toBe(ZONE_EFFECTS.P003);
    expect(zoneEffectsWithSpecs(ZONE_EFFECTS, undefined)).toBe(ZONE_EFFECTS);
  });

  it("does what the text says (a few of them)", () => {
    const g = game({
      UP: spec("arrive_presence", { target: "allies_here", amount: 3 }),
      FOES: spec("ongoing_foes", { amount: 2, scope: "here", cond: "always" }),
      SAFE: spec("ongoing_protect", { from: "eliminate", who: "self" }),
      KILL: spec("arrive_eliminate", { target: "foe_weakest_here", max: 0 }),
    });
    startZoneTurn(g);
    const ally = place(g, "a", 0, card("X", 1, 2));
    const up = place(g, "a", 0, card("UP", 1, 1));
    g.fx.UP.arrive!(g, up);
    // +1 of affinity each (FOR 9, the threat asks FOR).
    expect(computeBoard(g).presence.get(ally.uid)).toBe(2 + 1 + 3);
    expect(computeBoard(g).presence.get(up.uid)).toBe(1 + 1);
    const foe = place(g, "b", 0, card("Y", 1, 6));
    place(g, "a", 0, card("FOES", 1, 1));
    expect(computeBoard(g).presence.get(foe.uid)).toBe(6 + 1 - 2);
    const safe = place(g, "b", 1, card("SAFE", 1, 1));
    expect(eliminate(g, safe, "a")).toBe(false);
    expect(eliminate(g, safe, "b")).toBe(true);
    const kill = place(g, "a", 0, card("KILL", 1, 1));
    g.fx.KILL.arrive!(g, kill);
    expect(g.s.units).not.toContain(foe);
  });

  it("counts an EDITOR «Sempre» effect as one for the cards that silence those (P116)", () => {
    const g = createZoneGame({
      rules: RULES,
      threats: THREATS,
      decks: { a: deck("A"), b: deck("B") },
      families: FAMILIES,
      effects: zoneEffectsWithSpecs(ZONE_EFFECTS, { B0: spec("ongoing_self", { amount: 3, cond: "always" }) }),
      rng: mulberry32(1),
    });
    startZoneTurn(g);
    const always = place(g, "b", 0, card("B0", 1, 1));
    const attainder = place(g, "a", 0, { ...card("P116", 3, 3) });
    g.fx.P116.arrive!(g, attainder);
    expect(always.silenced).toBe(true);
  });

  // About a second alone; a minute so it holds when the whole suite runs at once.
  it("plays whole matches with every template on every card, bots on both sides", () => {
    for (const t of ZONE_EFFECT_TEMPLATES) {
      const a = deck("A");
      const b = deck("B");
      const effects = Object.fromEntries([...a, ...b].map((c) => [c.code, { template: t.code, params: defaultZoneParams(t) }]));
      const setup: ZoneMatchSetup = { rules: RULES, threats: THREATS, spareThreats: [], families: FAMILIES, decks: { a, b }, pool: [card("POOL1", 2, 3)], effects };
      // As the server: each turn replayed from the start, the player's choices answered one by one (the first option).
      const turns: ZoneTurnInput[] = [];
      let m = startZoneMatch(setup, 3, {});
      let guard = 0;
      while (!isZoneMatchOver(m) && guard++ < 12) {
        const input: ZoneTurnInput = { plays: chooseZoneBotPlays(m.g, "a", mulberry32(guard)), answers: [], activations: chooseZoneBotActivations(m.g, "a") };
        for (let tries = 0; ; tries++) {
          const replay = replayZoneMatch(setup, 3, turns, {}).match;
          try {
            playZoneTurn(replay, input.plays, input.answers, input.activations);
            m = replay;
            break;
          } catch (error) {
            if (!(error instanceof ZoneChoiceNeeded) || tries > 20) throw new Error(`${t.code}: ${String(error)}`);
            input.answers!.push(0);
          }
        }
        turns.push(input);
      }
      expect(isZoneMatchOver(m), t.code).toBe(true);
      expect(zoneView(m).result, t.code).not.toBeNull();
    }
  }, 60_000);

  it("keeps the match's own effects: the setup's specs, not the engine's", () => {
    const a = deck("A");
    const b = deck("B");
    const setup: ZoneMatchSetup = {
      rules: RULES, threats: THREATS, spareThreats: [], families: FAMILIES, decks: { a, b },
      effects: Object.fromEntries(a.map((c) => [c.code, spec("ongoing_self", { amount: 5, cond: "always" })])),
    };
    const m = startZoneMatch(setup, 3, {});
    const cheap = m.g.s.sides.a.hand.find((h) => h.card.cost === 1) ?? m.g.s.sides.a.hand[0];
    m.g.s.sides.a.charge = 9;
    resolveZoneTurn(m.g, { a: [{ hid: cheap.hid, zone: 0 }], b: [] });
    const u = m.g.s.units.find((x) => x.side === "a")!;
    expect(computeBoard(m.g).presence.get(u.uid)).toBe(cheap.card.presence + 5 + 1);
  });

  describe("more than one effect on a card", () => {
    it("checks the list: 1 to the most, «none» alone, «own» once, one activation and one objective", () => {
      expect(checkZoneCardEffect({ template: "arrive_draw" })).toEqual([{ template: "arrive_draw", params: { count: 1 } }]);
      expect(checkZoneCardEffect([{ template: "own" }, { template: "arrive_draw", params: { count: 2 } }])).toEqual([
        { template: "own", params: {} },
        { template: "arrive_draw", params: { count: 2 } },
      ]);
      expect(() => checkZoneCardEffect([])).toThrow();
      expect(() => checkZoneCardEffect(Array.from({ length: ZONE_MAX_CARD_EFFECTS + 1 }, () => ({ template: "arrive_draw" })))).toThrow();
      expect(() => checkZoneCardEffect([{ template: "none" }, { template: "arrive_draw" }])).toThrow();
      expect(() => checkZoneCardEffect([{ template: "own" }, { template: "own" }])).toThrow();
      expect(() => checkZoneCardEffect([{ template: "own", params: { amount: 1 } }])).toThrow();
      expect(() => checkZoneCardEffect([{ template: "activate_draw" }, { template: "activate_charge" }])).toThrow();
      expect(() => checkZoneCardEffect([{ template: "objective" }, { template: "objective" }])).toThrow();
      expect(() => checkZoneCardEffect([{ template: "arrive_draw" }, { template: "nope" }])).toThrow();
    });

    it("writes one text per effect, with its moment; «own» is the card's own text", () => {
      expect(describeZoneCardEffect("P002", null)).toEqual([{ moment: "arrive", text: "Togli 1 Presenza a una carta avversaria in questo quartiere e dalla a questa carta." }]);
      const parts = describeZoneCardEffect("P002", checkZoneCardEffect([{ template: "own" }, { template: "ongoing_self", params: { amount: 2, cond: "always" } }]));
      expect(parts.map((p) => p.moment)).toEqual(["arrive", "ongoing"]);
      expect(parts[1].text).toBe("+2 Presenza.");
      expect(describeZoneCardEffect("P002", checkZoneCardEffect({ template: "none" }))).toEqual([]);
    });

    it("runs every effect: the card's own and the added ones", () => {
      const g = game({
        TWO: [spec("arrive_presence", { target: "self", amount: 3 }), spec("ongoing_self", { amount: 2, cond: "always" })],
      });
      startZoneTurn(g);
      const two = place(g, "a", 0, card("TWO", 1, 1));
      g.fx.TWO.arrive!(g, two);
      // 1 + 3 (arrival) + 2 (Sempre) + 1 of affinity.
      expect(computeBoard(g).presence.get(two.uid)).toBe(1 + 3 + 2 + 1);
      expect(g.fx.TWO.moment).toBe("ongoing");

      const fx = zoneEffectsWithSpecs(ZONE_EFFECTS, { P002: [spec("arrive_draw", { count: 1 }), { template: "own", params: {} }] });
      const own = ZONE_EFFECTS.P002.arrive!;
      expect(fx.P002).not.toBe(ZONE_EFFECTS.P002);
      expect(fx.P002.arrive).toBeDefined();
      expect(own).toBeDefined();
      // «own» alone is the engine's own effect, unchanged.
      expect(zoneEffectsWithSpecs(ZONE_EFFECTS, { P002: [{ template: "own", params: {} }] }).P002).toBe(ZONE_EFFECTS.P002);
    });

    it("merges the rules: guards, losses, play rules, tie-breaks, caps", () => {
      const merged = mergeZoneEffects([
        { guardLoss: (_g, _s, _t, d) => d + 1, playRule: () => ({ costDelta: -1 }), capOpponents: 5, tieBreak: () => null },
        { guardLoss: (_g, _s, _t, d) => d * 2, playRule: () => ({ costDelta: -1 }), capOpponents: 3, tieBreak: () => "b", fixed: true },
      ]);
      const g = game({});
      const u = place(g, "a", 0, card("X", 1, 1));
      expect(merged.guardLoss!(g, u, u, -3, "b")).toBe((-3 + 1) * 2);
      expect(merged.playRule!(g, u, "a", 0, card("Y", 1, 1))).toEqual({ costDelta: -2 });
      expect(merged.capOpponents).toBe(3);
      expect(merged.tieBreak!(g, u, 0)).toBe("b");
      expect(merged.fixed).toBe(true);
      expect(merged.arrive).toBeUndefined();
    });

    it("plays whole matches with three effects on every card", () => {
      const a = deck("A");
      const b = deck("B");
      const three = [spec("arrive_draw"), spec("ongoing_self", { amount: 1, cond: "winning" }), spec("activate_charge")];
      const setup: ZoneMatchSetup = {
        rules: RULES, threats: THREATS, spareThreats: [], families: FAMILIES, decks: { a, b }, pool: [card("POOL1", 2, 3)],
        effects: Object.fromEntries([...a, ...b].map((c) => [c.code, three])),
      };
      const m = startZoneMatch(setup, 5, {});
      let guard = 0;
      while (!isZoneMatchOver(m) && guard++ < 12) {
        playZoneTurn(m, chooseZoneBotPlays(m.g, "a", mulberry32(guard)), [], chooseZoneBotActivations(m.g, "a"));
      }
      expect(isZoneMatchOver(m)).toBe(true);
    });
  });
});
