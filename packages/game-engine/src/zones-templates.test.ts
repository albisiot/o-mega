import { describe, expect, it } from "vitest";
import { mulberry32 } from "./rng.ts";
import type { AbilityFamilies, Side, Threat } from "./types.ts";
import {
  acting,
  addToHand,
  addToken,
  atRandom,
  changeSide,
  freeSlots,
  canActivateZoneUnit,
  changePresence,
  computeBoard,
  createZoneGame,
  discardFromDeck,
  discardFromHand,
  drawCard,
  eliminate,
  isHiddenFrom,
  makeUnit,
  moveUnit,
  silence,
  resolveZoneTurn,
  returnToHand,
  startZoneTurn,
  zoneActivationCost,
  zoneLeaders,
  zonePlayCost,
  type ZoneCard,
  type ZoneGame,
  type ZoneUnit,
  type ZoneRules,
} from "./zones.ts";
import { chooseZoneBotActivations, chooseZoneBotPlays } from "./zones-ai.ts";
import { ZONE_EFFECTS } from "./zones-effects.ts";
import { isZoneMatchOver, playZoneTurn, replayZoneMatch, startZoneMatch, zoneView, type ZoneDeckCard, type ZoneMatchSetup, type ZoneTurnInput } from "./zones-match.ts";
import { ZoneChoiceNeeded } from "./zones-choice.ts";
import {
  checkZoneCardEffect,
  ZONE_REACT_TRIGGERS,
  zoneEffectSpecMoment,
  zoneOnMoment,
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
        const plays = chooseZoneBotPlays(m.g, "a", mulberry32(guard));
        const input: ZoneTurnInput = { plays, answers: [], activations: chooseZoneBotActivations(m.g, "a", plays) };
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

  describe("the templates for discards, eliminations, decks, plays, moves and copies", () => {
    const NEW = [
      "arrive_discard_pick", "arrive_eliminate_group", "arrive_to_deck", "arrive_deck_burn", "arrive_recycle", "arrive_copy_to_hand",
      "arrive_return_ally", "arrive_hand_cycle", "ongoing_protect", "end_eliminate", "react_played", "react_zone_move",
      "game_start_to_deck", "discard_back_to_deck",
      "ongoing_per", "ongoing_zone_total", "ongoing_double", "ongoing_discount", "arrive_double", "arrive_hand_cost", "activate_paid",
      "react_discard", "hand_cost",
      "end_move_self", "start_move_self", "arrive_scatter", "arrive_hand_position", "arrive_transform", "arrive_summon",
      "react_eliminated", "react_ally_eliminated",
      "end_unspent", "react_gained", "react_drawn", "arrive_boost_changed", "hand_play_limit", "drawn_effect", "game_end_effect",
      "arrive_presence",
      "ongoing_play_rule", "arrive_next_card", "arrive_side_change", "arrive_by_presence", "react_returned", "activate_by_turns",
      "ongoing_tokens", "ongoing_hide", "arrive_tokens_per", "arrive_silence_moment", "ongoing_allies", "end_grow", "objective",
      "react_silenced", "react_hand_added", "ongoing_nullify", "start_eliminate_self", "discard_into_play",
      "hand_cost_if", "ongoing_zone_scale", "ongoing_forfeit", "ongoing_wrap", "discard_rotate",
      "arrive_trigger_activations", "react_shuffled",
      "hand_end_turn", "hand_end_copy", "hand_react", "drawn_effect", "end_absorb_hand", "arrive_mark_hand", "arrive_replace_hand",
      "arrive_deck_change",
      "arrive_grow_per", "arrive_covered", "arrive_destroy_zone", "arrive_take_ongoing", "ongoing_rule", "react_moved",
      "ongoing_negative", "arrive_disguise", "arrive_force_next", "start_hook", "react_strongest_played", "react_negative", "deck_save",
      "drawn_not_before", "game_end_effect", "objective", "activate_move_self", "arrive_side_change",
    ];

    // One test per template: each plays a whole match for every choice of its values, bots on both sides.
    for (const code of NEW) {
      it(`plays whole matches with every choice of ${code}`, () => {
        const t = ZONE_EFFECT_TEMPLATES.find((x) => x.code === code)!;
        const base = defaultZoneParams(t);
        const variants = [base];
        for (const def of t.params) if (def.kind === "choice") for (const o of def.options) variants.push({ ...base, [def.key]: o.value });
        for (const params of variants) {
          const a = deck("A");
          const b = deck("B");
          const g = createZoneGame({
            rules: RULES, threats: THREATS, decks: { a, b }, families: FAMILIES, rng: mulberry32(3), pool: [card("POOL1", 2, 3)],
            effects: zoneEffectsWithSpecs({}, Object.fromEntries([...a, ...b].map((c) => [c.code, { template: code, params }]))),
          });
          let guard = 0;
          while (g.s.turn < g.s.rules.turns && guard++ < 12) {
            startZoneTurn(g);
            const plays = { a: chooseZoneBotPlays(g, "a", mulberry32(guard)), b: chooseZoneBotPlays(g, "b", mulberry32(guard + 50)) };
            resolveZoneTurn(g, plays, { a: chooseZoneBotActivations(g, "a", plays.a), b: chooseZoneBotActivations(g, "b", plays.b) });
          }
          expect(g.s.turn, `${code} ${JSON.stringify(params)}`).toBe(g.s.rules.turns);
        }
      }, 60_000);
    }

    it("discards the card it names, from the hand it names", () => {
      const g = game({ PICK: spec("arrive_discard_pick", { who: "foe", which: "priciest", maxCost: 9, cond: "always" }) });
      startZoneTurn(g);
      const hand = g.s.sides.b.hand;
      const top = Math.max(...hand.map((h) => h.card.cost));
      const self = place(g, "a", 0, card("PICK", 1, 1));
      g.fx.PICK.arrive!(g, self);
      expect(g.s.sides.b.discarded).toHaveLength(1);
      expect(g.s.sides.b.discarded[0].cost).toBe(top);
      // A condition that does not hold: nothing.
      const g2 = game({ PICK: spec("arrive_discard_pick", { who: "you", cond: "foe_played_here" }) });
      startZoneTurn(g2);
      const self2 = place(g2, "a", 0, card("PICK", 1, 1));
      g2.fx.PICK.arrive!(g2, self2);
      expect(g2.s.sides.a.discarded).toHaveLength(0);
    });

    it("eliminates a group and grows for each; at the end of the turn, the one foe alone", () => {
      const g = game({ GROUP: spec("arrive_eliminate_group", { who: "allies_here", max: 0, gain: 2 }) });
      startZoneTurn(g);
      place(g, "a", 0, card("X1", 1, 2));
      place(g, "a", 0, card("X2", 1, 2));
      const foe = place(g, "b", 0, card("Y", 1, 2));
      const self = place(g, "a", 0, card("GROUP", 1, 1));
      g.fx.GROUP.arrive!(g, self);
      expect(g.s.units.map((u) => u.code).sort()).toEqual(["GROUP", "Y"]);
      expect(self.bonus).toBe(4);

      const g2 = game({ RIOT: spec("end_eliminate", { target: "foe_weakest_here", max: 0, cond: "foe_alone" }) });
      startZoneTurn(g2);
      const riot = place(g2, "a", 0, card("RIOT", 1, 1));
      const one = place(g2, "b", 0, card("Y", 1, 9));
      g2.fx.RIOT.endTurn!(g2, riot);
      expect(g2.s.units).not.toContain(one);
      expect(foe).toBeDefined();
    });

    it("protects all your cards, or a card from every effect", () => {
      const g = game({ WALL: spec("ongoing_protect", { from: "eliminate", who: "allies_all", by: "foe" }), SELF: spec("ongoing_protect", { from: "all", who: "self", by: "any" }) });
      startZoneTurn(g);
      place(g, "a", 0, card("WALL", 1, 1));
      const far = place(g, "a", 2, card("X", 1, 1));
      expect(eliminate(g, far, "b")).toBe(false);
      const me = place(g, "b", 1, card("SELF", 1, 1));
      expect(eliminate(g, me, "b")).toBe(false);
      expect(eliminate(g, far, "a")).toBe(true);
    });

    it("puts cards into a deck, burns the top of yours, brings back the discarded", () => {
      const g = game({
        DUD: spec("arrive_to_deck", { whose: "foe", what: "dud", count: 2, where: "top" }),
        BURN: spec("arrive_deck_burn", { action: "discard", count: 1, gain: "cost" }),
        BACK: spec("arrive_recycle", { what: "discarded", whose: "you" }),
      });
      startZoneTurn(g);
      const before = g.s.sides.b.deck.length;
      g.fx.DUD.arrive!(g, place(g, "a", 0, card("DUD", 1, 1)));
      expect(g.s.sides.b.deck.length).toBe(before + 2);
      expect(g.s.sides.b.deck[0].presence).toBe(0);
      const topCost = g.s.sides.a.deck[0].cost;
      const burn = place(g, "a", 1, card("BURN", 1, 1));
      g.fx.BURN.arrive!(g, burn);
      expect(burn.bonus).toBe(topCost);
      expect(g.s.sides.a.discarded).toHaveLength(1);
      const deck = g.s.sides.a.deck.length;
      g.fx.BACK.arrive!(g, place(g, "a", 2, card("BACK", 1, 1)));
      expect(g.s.sides.a.discarded).toHaveLength(0);
      expect(g.s.sides.a.deck.length).toBe(deck + 1);
    });

    it("starts the match with cards in a deck, and goes back into the deck when discarded", () => {
      const a = deck("A");
      const g = createZoneGame({
        rules: RULES, threats: THREATS, decks: { a, b: deck("B") }, families: FAMILIES, rng: mulberry32(4), pool: [card("POOL1", 2, 3)],
        effects: zoneEffectsWithSpecs({}, { A0: spec("game_start_to_deck", { whose: "foe", what: "copy", count: 2, where: "random" }), A1: spec("discard_back_to_deck", { where: "top" }) }),
      });
      expect(g.s.sides.b.deck.length + g.s.sides.b.hand.length).toBe(12 + 2);
      expect([...g.s.sides.b.deck, ...g.s.sides.b.hand.map((h) => h.card)].filter((c) => c.code === "A0")).toHaveLength(2);
      const where = g.s.sides.a.hand.find((h) => h.card.code === "A1");
      const a1 = where?.card ?? g.s.sides.a.deck.find((c) => c.code === "A1")!;
      if (where) discardFromHand(g, "a", where.hid, "a");
      else {
        g.s.sides.a.deck = [a1, ...g.s.sides.a.deck.filter((c) => c !== a1)];
        discardFromDeck(g, "a", 1, "a");
      }
      expect(g.s.sides.a.deck[0]).toBe(a1);
      expect(g.s.sides.a.discarded).not.toContain(a1);
    });

    it("reacts to the card played: grows it, moves it, once a turn", () => {
      const g = game({ NOVA: spec("react_played", { who: "you", where: "all", filter: "any", what: "played_grow", amount: 1, limit: "turn" }) });
      startZoneTurn(g);
      const nova = place(g, "a", 0, card("NOVA", 1, 1));
      const first = place(g, "a", 1, card("X1", 1, 1));
      g.fx.NOVA.react!(g, nova, { type: "arrived", unit: first });
      const second = place(g, "a", 1, card("X2", 1, 1));
      g.fx.NOVA.react!(g, nova, { type: "arrived", unit: second });
      expect(first.bonus).toBe(1);
      expect(second.bonus).toBe(0);
      const foe = place(g, "b", 0, card("Y", 1, 1));
      g.fx.NOVA.react!(g, nova, { type: "arrived", unit: foe });
      expect(foe.bonus).toBe(0);

      const g2 = game({ PUNK: spec("react_played", { who: "foe", where: "here", filter: "any", what: "move_played", amount: 1, limit: "every" }) });
      startZoneTurn(g2);
      const punk = place(g2, "a", 0, card("PUNK", 1, 1));
      const played = place(g2, "b", 0, card("Y", 1, 1));
      g2.fx.PUNK.react!(g2, punk, { type: "arrived", unit: played });
      expect(played.zone).not.toBe(0);
    });

    it("reacts to moves from here and to here, and moves again only once a turn", () => {
      const g = game({ BLINK: spec("react_zone_move", { who: "foe_leaves", what: "self_grow", amount: 2 }), AGONY: spec("react_zone_move", { who: "foe_enters", what: "mover_eliminate", amount: 1 }) });
      startZoneTurn(g);
      const blink = place(g, "a", 0, card("BLINK", 1, 1));
      place(g, "a", 1, card("AGONY", 1, 1));
      const foe = place(g, "b", 0, card("Y", 1, 1));
      moveUnit(g, foe, 1, "b");
      expect(blink.bonus).toBe(2);
      expect(g.s.units).not.toContain(foe);

      const g2 = game({ SPIN: spec("react_zone_move", { who: "ally_moves", what: "move_again", amount: 1 }) });
      startZoneTurn(g2);
      place(g2, "a", 0, card("SPIN", 1, 1));
      place(g2, "a", 2, card("SPIN", 1, 1));
      const ally = place(g2, "a", 1, card("X", 1, 1));
      moveUnit(g2, ally, 0, "a");
      // Each SPIN moves it once more this turn, no more: it ends somewhere, the log stays short.
      expect(g2.s.log.filter((l) => l.text.startsWith("X spostata")).length).toBeLessThanOrEqual(3);
    });

    it("adds copies to the hand, sends your cards back cheaper, cycles the hand", () => {
      const g = game({
        COPY: spec("arrive_copy_to_hand", { what: "last_played", costDelta: -1 }),
        SHRIEK: spec("arrive_return_ally", { target: "ally_weakest_here", discount: 2 }),
        CYCLE: spec("arrive_hand_cycle", { count: "all", draw: 2 }),
      });
      startZoneTurn(g);
      const before = place(g, "a", 0, card("X", 3, 4));
      const copy = place(g, "a", 1, card("COPY", 1, 1));
      const hand = g.s.sides.a.hand.length;
      g.fx.COPY.arrive!(g, copy);
      expect(g.s.sides.a.hand).toHaveLength(hand + 1);
      expect(g.s.sides.a.hand.at(-1)!.card.code).toBe("X");
      expect(g.s.sides.a.hand.at(-1)!.costDelta).toBe(-1);
      expect(g.s.units).toContain(before);

      const shriek = place(g, "a", 0, card("SHRIEK", 1, 1));
      g.fx.SHRIEK.arrive!(g, shriek);
      expect(g.s.units).not.toContain(before);
      expect(g.s.sides.a.hand.at(-1)!.costDelta).toBe(-2);

      const deck = g.s.sides.a.deck.length;
      const now = g.s.sides.a.hand.length;
      g.fx.CYCLE.arrive!(g, place(g, "a", 2, card("CYCLE", 1, 1)));
      expect(g.s.sides.a.hand).toHaveLength(2);
      expect(g.s.sides.a.deck.length).toBe(deck + now - 2);
    });
  });

  describe("counts, district totals, doubling, paid activations and costs in hand", () => {
    it("counts more things «per ogni…», negative too", () => {
      const g = game({
        ARM: spec("ongoing_per", { amount: -2, per: "hand" }),
        LASH: spec("ongoing_per", { amount: 1, per: "cost_here" }),
        SIN: spec("ongoing_per", { amount: 2, per: "foe_adjacent" }),
        MAGMA: spec("ongoing_per", { amount: 1, per: "drawn" }),
      });
      startZoneTurn(g);
      const hand = g.s.sides.a.hand.length;
      const arm = place(g, "a", 0, card("ARM", 1, 20));
      expect(computeBoard(g).presence.get(arm.uid)).toBe(20 + 1 - 2 * hand);
      const lash = place(g, "a", 2, card("LASH", 1, 1));
      place(g, "a", 2, card("X", 4, 1));
      place(g, "a", 2, card("Z", 3, 1));
      // Only the first district's threat is revealed on turn 1: +1 of affinity there alone.
      expect(computeBoard(g).presence.get(lash.uid)).toBe(1 + 7);
      const sin = place(g, "a", 1, card("SIN", 1, 1));
      place(g, "b", 0, card("Y1", 1, 1));
      place(g, "b", 2, card("Y2", 1, 1));
      place(g, "b", 1, card("Y3", 1, 1));
      expect(computeBoard(g).presence.get(sin.uid)).toBe(1 + 4);
      const magma = place(g, "a", 1, card("MAGMA", 1, 1));
      g.s.sides.a.hand = [];
      drawCard(g, "a");
      drawCard(g, "a");
      drawCard(g, "b");
      expect(computeBoard(g).presence.get(magma.uid)).toBe(1 + 2);
    });

    it("changes the totals of the districts next to it, not the cards", () => {
      const g = game({ FLUX: spec("ongoing_zone_total", { where: "adjacent", side: "foe", amount: -2, cond: "always" }) });
      startZoneTurn(g);
      place(g, "a", 1, card("FLUX", 1, 1));
      const y0 = place(g, "b", 0, card("Y0", 1, 5));
      place(g, "b", 2, card("Y2", 1, 1));
      place(g, "b", 1, card("Y1", 1, 5));
      const board = computeBoard(g);
      expect(board.presence.get(y0.uid)).toBe(5 + 1);
      expect(board.totals[0].b).toBe(5 + 1 - 2);
      // Never below 0; its own district untouched.
      expect(board.totals[2].b).toBe(0);
      expect(board.totals[1].b).toBe(5);
    });

    it("doubles or halves Presenza, always or once", () => {
      const g = game({
        GOLIATH: spec("ongoing_double", { who: "cheapest", mode: "double", cond: "always" }),
        ACHEBE: spec("arrive_double", { target: "foes_here", mode: "halve" }),
      });
      startZoneTurn(g);
      const cheap = place(g, "a", 0, card("X", 1, 3));
      place(g, "a", 0, card("GOLIATH", 2, 1));
      expect(computeBoard(g).presence.get(cheap.uid)).toBe((3 + 1) * 2);
      const foe = place(g, "b", 2, card("Y", 3, 9));
      g.fx.ACHEBE.arrive!(g, place(g, "a", 2, card("ACHEBE", 5, 1)));
      expect(computeBoard(g).presence.get(foe.uid)).toBe(10 - 5);
      const g2 = game({ SCARAB: spec("react_discard", { amount: 1, mode: "double", limit: "turn" }) });
      startZoneTurn(g2);
      const scarab = place(g2, "a", 1, card("SCARAB", 1, 3));
      discardFromHand(g2, "a", g2.s.sides.a.hand[0].hid, "a");
      discardFromHand(g2, "a", g2.s.sides.a.hand[0].hid, "a");
      // Once a turn: doubled once, not twice.
      expect(computeBoard(g2).presence.get(scarab.uid)).toBe(3 * 2);
    });

    it("activates for Carica, again every turn, and never past the Carica", () => {
      const g = game({ PAID: spec("activate_paid", { cost: 2, repeat: "turn", what: "grow", amount: 3 }) });
      startZoneTurn(g);
      const paid = place(g, "a", 0, card("PAID", 1, 1));
      paid.turn = 0;
      startZoneTurn(g);
      expect(g.s.sides.a.charge).toBe(2);
      expect(zoneActivationCost(g, paid)).toBe(2);
      expect(canActivateZoneUnit(g, "a", paid)).toBe(true);
      const cheap = g.s.sides.a.hand.find((h) => zonePlayCost(g, "a", h.hid, 1) === 1);
      if (cheap) expect(() => resolveZoneTurn(g, { a: [{ hid: cheap.hid, zone: 1 }], b: [] }, { a: [paid.uid] })).toThrow("Not enough Carica");
      resolveZoneTurn(g, { a: [], b: [] }, { a: [paid.uid] });
      expect(paid.bonus).toBe(3);
      expect(g.s.sides.a.spent).toBe(2);
      expect(canActivateZoneUnit(g, "a", paid)).toBe(false);
      startZoneTurn(g);
      expect(canActivateZoneUnit(g, "a", paid)).toBe(true);
      // The bot keeps its plays' Carica for them.
      const all = g.s.sides.a.charge;
      const plays = g.s.sides.a.hand.filter((h) => (zonePlayCost(g, "a", h.hid, 1) ?? 99) === all).slice(0, 1).map((h) => ({ hid: h.hid, zone: 1 }));
      if (plays.length) expect(chooseZoneBotActivations(g, "a", plays)).toEqual([]);
    });

    it("costs less or more in hand, and changes the cost of hand cards", () => {
      const g = game({
        KHONSHU: spec("hand_cost", { mode: "less", amount: 1, per: "discarded" }),
        ZEMO: spec("arrive_hand_cost", { whose: "foe", which: "all", mode: "more", amount: 1 }),
        STAR: spec("ongoing_discount", { amount: 1, scope: "all", who: "both", minCost: 5 }),
      });
      startZoneTurn(g);
      const entry = addToHand(g, "a", card("KHONSHU", 6, 9))!;
      expect(zonePlayCost(g, "a", entry.hid, 0)).toBe(6);
      discardFromDeck(g, "b", 2, "a");
      expect(zonePlayCost(g, "a", entry.hid, 0)).toBe(4);
      const before = g.s.sides.b.hand.map((h) => zonePlayCost(g, "b", h.hid, 0)!);
      g.fx.ZEMO.arrive!(g, place(g, "a", 1, card("ZEMO", 1, 1)));
      expect(g.s.sides.b.hand.map((h) => zonePlayCost(g, "b", h.hid, 0)!)).toEqual(before.map((c) => c + 1));
      place(g, "a", 2, card("STAR", 1, 1));
      expect(zonePlayCost(g, "a", entry.hid, 0)).toBe(4 - 1);
      expect(describeZoneEffectSpec(spec("ongoing_discount"))).toBe("Le tue carte costano 1 in meno in questo quartiere.");
    });
  });

  describe("moves, hand positions, transformations, cards put into play and eliminations", () => {
    it("moves itself or a group of cards", () => {
      const g = game({
        ROAM: spec("start_move_self", { dest: "weakest", cond: "always" }),
        SCAT: spec("arrive_scatter", { who: "foes_here", cond: "always" }),
        MID: spec("arrive_scatter", { who: "all_here", cond: "center" }),
      });
      startZoneTurn(g);
      const roam = place(g, "a", 0, card("ROAM", 1, 1));
      place(g, "a", 1, card("X", 1, 5));
      g.fx.ROAM.startTurn!(g, roam);
      expect(roam.zone).toBe(2);

      const scat = place(g, "a", 1, card("SCAT", 1, 1));
      const ally = place(g, "a", 1, card("Z", 1, 1));
      const y1 = place(g, "b", 1, card("Y1", 1, 1));
      const y2 = place(g, "b", 1, card("Y2", 1, 1));
      g.fx.SCAT.arrive!(g, scat);
      expect([y1.zone, y2.zone]).not.toContain(1);
      expect(ally.zone).toBe(1);

      // «Se è nel quartiere centrale»: nothing from the first district, everything from the middle one.
      const w = place(g, "b", 0, card("W", 1, 1));
      g.fx.MID.arrive!(g, place(g, "a", 0, card("MID", 1, 1)));
      expect(w.zone).toBe(0);
      g.fx.MID.arrive!(g, place(g, "a", 1, card("MID", 1, 1)));
      expect([scat.zone, ally.zone]).not.toContain(1);
    });

    it("acts on the cards of a hand by their position", () => {
      const g = game({
        KINGO: spec("arrive_hand_position", { whose: "foe", which: "ends", action: "discard", draw: 1 }),
        SPIRAL: spec("arrive_hand_position", { whose: "you", which: "by_zone", action: "cost_zero", draw: 0 }),
        SWAP: spec("arrive_hand_position", { whose: "foe", which: "left", action: "swap_top", draw: 0 }),
      });
      startZoneTurn(g);
      const a = g.s.sides.a;
      const b = g.s.sides.b;
      b.hand = [];
      for (const [code, cost] of [["L", 1], ["M", 2], ["R", 3]] as const) addToHand(g, "b", card(code, cost, 1));
      g.fx.KINGO.arrive!(g, place(g, "a", 0, card("KINGO", 1, 1)));
      expect(b.hand.length).toBe(2);
      expect(b.hand[0].card.code).toBe("M");
      expect(b.discarded.map((c) => c.code)).toEqual(expect.arrayContaining(["L", "R"]));

      a.hand = [];
      for (const [code, cost] of [["P", 1], ["Q", 2], ["S", 3]] as const) addToHand(g, "a", card(code, cost, 1));
      g.fx.SPIRAL.arrive!(g, place(g, "a", 1, card("SPIRAL", 1, 1)));
      expect(a.hand.map((h) => h.costDelta)).toEqual([0, -2, 0]);

      const top = b.deck[0].code;
      g.fx.SWAP.arrive!(g, place(g, "a", 2, card("SWAP", 1, 1)));
      expect(b.hand[0].card.code).toBe(top);
      expect(b.deck[0].code).toBe("M");
    });

    it("transforms cards, and a played card into a dud", () => {
      const g = game({
        SAM: spec("arrive_transform", { who: "foes_played_here", into: "dud", cost: 2 }),
        ODIN: spec("arrive_transform", { who: "allies_cost", into: "cost_n", cost: 2 }),
        TOMI: spec("react_played", { who: "foe", where: "here", filter: "any", what: "transform_dud", amount: 1, limit: "turn" }),
      });
      startZoneTurn(g);
      const fresh = place(g, "b", 0, card("Y", 3, 6));
      const old = place(g, "b", 0, card("V", 3, 6));
      old.turn = g.s.turn - 1;
      g.fx.SAM.arrive!(g, place(g, "a", 0, card("SAM", 1, 1)));
      expect(["POOL1", "POOL2"]).toContain(fresh.code);
      expect(fresh.base).toBe(0);
      expect(old.code).toBe("V");

      const two = place(g, "a", 1, card("X", 2, 1));
      const three = place(g, "a", 1, card("X3", 3, 1));
      g.fx.ODIN.arrive!(g, place(g, "a", 2, card("ODIN", 2, 1)));
      expect(two.code).toBe("POOL1");
      expect(three.code).toBe("X3");

      const tomi = place(g, "a", 2, card("TOMI", 1, 1));
      const played = place(g, "b", 2, card("Y2", 4, 8));
      g.fx.TOMI.react!(g, tomi, { type: "arrived", unit: played });
      expect(played.base).toBe(0);
    });

    it("puts into play cards taken from a hand, a deck or the eliminated ones, where there is room", () => {
      const g = game({
        PURPLE: spec("arrive_summon", { from: "foe_hand_cheapest", side: "you", where: "here", count: 1 }),
        FAUST: spec("arrive_summon", { from: "foe_lost", side: "you", where: "random", count: 1 }),
        MOLE: spec("arrive_summon", { from: "foe_deck_top", side: "foe", where: "here", count: 2 }),
      });
      startZoneTurn(g);
      const b = g.s.sides.b;
      b.hand = [];
      addToHand(g, "b", card("BIG", 5, 5));
      addToHand(g, "b", card("SMALL", 1, 1));
      const purple = place(g, "a", 1, card("PURPLE", 1, 1));
      g.fx.PURPLE.arrive!(g, purple);
      expect(b.hand.map((h) => h.card.code)).toEqual(["BIG"]);
      expect(g.s.units.find((u) => u.code === "SMALL")).toMatchObject({ side: "a", zone: 1 });
      // A full district: the card stays where it was.
      place(g, "a", 1, card("F1", 1, 1));
      place(g, "a", 1, card("F2", 1, 1));
      g.fx.PURPLE.arrive!(g, purple);
      expect(b.hand.map((h) => h.card.code)).toEqual(["BIG"]);

      const victim = place(g, "b", 2, card("VIC", 2, 2));
      eliminate(g, victim, "a");
      g.fx.FAUST.arrive!(g, place(g, "a", 2, card("FAUST", 1, 1)));
      expect(g.s.units.find((u) => u.code === "VIC")?.side).toBe("a");
      expect(b.eliminated).not.toContain(victim);

      const [top1, top2] = b.deck.slice(0, 2).map((c) => c.code);
      g.fx.MOLE.arrive!(g, place(g, "a", 0, card("MOLE", 1, 1)));
      expect(g.s.units.filter((u) => u.side === "b" && u.zone === 0).map((u) => u.code)).toEqual([top1, top2]);
    });

    it("reacts to its own elimination and to an ally's", () => {
      const g = game({
        PHOBOS: spec("react_eliminated", { mode: "foe_eliminate", amount: 2 }),
        WONDER: spec("react_eliminated", { mode: "charge", amount: 2 }),
        KARNAK: spec("react_ally_eliminated", { amount: 2, mode: "retaliate", by: "foe" }),
      });
      startZoneTurn(g);
      const phobos = place(g, "a", 1, card("PHOBOS", 1, 1));
      const foe = place(g, "b", 1, card("Y", 1, 1));
      eliminate(g, phobos, "b");
      expect(g.s.units).not.toContain(foe);

      eliminate(g, place(g, "a", 0, card("WONDER", 1, 1)), "b");
      expect(g.s.marks).toContainEqual({ kind: "charge", side: "a", turn: g.s.turn + 1, delta: 2 });

      place(g, "a", 2, card("KARNAK", 1, 1));
      const z = place(g, "b", 2, card("Z", 1, 1));
      eliminate(g, place(g, "a", 2, card("X", 1, 1)), "a");
      expect(g.s.units).toContain(z);
      eliminate(g, place(g, "a", 2, card("X2", 1, 1)), "b");
      expect(g.s.units).not.toContain(z);
    });
  });

  describe("unspent Carica, gains, the end of the match, play limits and draws", () => {
    it("uses the Carica left at the end of the turn", () => {
      const g = game({
        DARWIN: spec("end_unspent", { whose: "you", mode: "transform", amount: 1 }),
        WISDOM: spec("end_unspent", { whose: "you", mode: "grow", amount: 2 }),
        MEGGAN: spec("end_unspent", { whose: "you", mode: "carry", amount: 1 }),
        FIRE: spec("end_unspent", { whose: "foe", mode: "double", amount: 1 }),
        KAROL: spec("end_grow", { amount: 2, cond: "unspent" }),
      });
      startZoneTurn(g);
      g.s.sides.a.charge = 3;
      g.s.sides.a.spent = 1;
      g.s.sides.b.spent = g.s.sides.b.charge;
      const darwin = place(g, "a", 1, card("DARWIN", 0, 0));
      const wisdom = place(g, "a", 1, card("WISDOM", 1, 1));
      const meggan = place(g, "a", 1, card("MEGGAN", 1, 1));
      const fire = place(g, "a", 2, card("FIRE", 1, 3));
      const karol = place(g, "a", 2, card("KAROL", 1, 1));
      for (const u of [darwin, wisdom, meggan, fire, karol]) g.fx[u.code!].endTurn!(g, u);
      expect(darwin.code).toBe("POOL1");
      expect(wisdom.bonus).toBe(4);
      expect(g.s.marks).toContainEqual({ kind: "charge", side: "a", turn: g.s.turn + 1, delta: 2 });
      // Nothing was left to the opponent.
      expect(fire.bonus).toBe(0);
      expect(karol.bonus).toBe(2);
      g.s.sides.b.spent = 0;
      g.fx.FIRE.endTurn!(g, fire);
      expect(fire.bonus).toBe(3);
    });

    it("reacts to lasting gains of Presenza, without feeding itself for ever", () => {
      const g = game({
        THENA: spec("react_gained", { who: "ally", mode: "grow", amount: 1 }),
        MANGOG: spec("react_gained", { who: "foe", mode: "same", amount: 1 }),
        SIXTH: spec("arrive_boost_changed", { which: "gained", amount: 2 }),
      });
      startZoneTurn(g);
      const t1 = place(g, "a", 0, card("THENA", 1, 1));
      const t2 = place(g, "a", 1, card("THENA", 1, 1));
      const x = place(g, "a", 2, card("X", 1, 1));
      changePresence(g, x, 2, null);
      expect([t1.bonus, t2.bonus]).toEqual([1, 1]);
      const mangog = place(g, "b", 0, card("MANGOG", 1, 1));
      changePresence(g, x, 3, null);
      expect(mangog.bonus).toBe(3);
      const plain = place(g, "a", 2, card("Y", 1, 1));
      g.fx.SIXTH.arrive!(g, place(g, "a", 2, card("SIXTH", 1, 1)));
      expect(x.bonus).toBe(2 + 3 + 2);
      expect(plain.bonus).toBe(0);
    });

    it("acts at the end of the last turn only", () => {
      const g = game({
        STONE: spec("game_end_effect", { mode: "grow", amount: 10, cond: "always" }),
        ALEX: spec("game_end_effect", { mode: "switch_side", amount: 1, cond: "always" }),
      });
      g.s.rules.turns = 2;
      startZoneTurn(g);
      const stone = place(g, "a", 0, card("STONE", 1, 0));
      const alex = place(g, "a", 1, card("ALEX", 1, 6));
      resolveZoneTurn(g, { a: [], b: [] });
      expect(stone.bonus).toBe(0);
      startZoneTurn(g);
      resolveZoneTurn(g, { a: [], b: [] });
      expect(stone.bonus).toBe(10);
      expect(alex.side).toBe("b");
    });

    it("may be played only where or when its rule says", () => {
      const g = game({
        ARISHEM: spec("hand_play_limit", { rule: "left", turn: 4 }),
        MAKKARI: spec("hand_play_limit", { rule: "by_turn", turn: 1 }),
        COLOSSUS: spec("hand_play_limit", { rule: "tied", turn: 4 }),
      });
      startZoneTurn(g);
      const arishem = addToHand(g, "a", card("ARISHEM", 1, 1))!;
      const makkari = addToHand(g, "a", card("MAKKARI", 1, 1))!;
      const colossus = addToHand(g, "a", card("COLOSSUS", 1, 1))!;
      expect(g.s.districts.map((_, z) => zonePlayCost(g, "a", arishem.hid, z) !== null)).toEqual([true, false, false]);
      place(g, "b", 2, card("Y", 1, 3));
      expect(g.s.districts.map((_, z) => zonePlayCost(g, "a", colossus.hid, z) !== null)).toEqual([true, true, false]);
      expect(zonePlayCost(g, "a", makkari.hid, 1)).not.toBeNull();
      g.s.turn = 2;
      expect(zonePlayCost(g, "a", makkari.hid, 1)).toBeNull();
    });

    it("acts when it is drawn, and knows it was drawn this turn", () => {
      const g = game({
        CHEAP: spec("drawn_effect", { mode: "cheaper", amount: 1 }),
        BOMB: spec("drawn_effect", { mode: "discard_random", amount: 1 }),
        COSMOS: spec("drawn_effect", { mode: "reshuffle", amount: 1 }),
        SURTHUR: spec("react_drawn", { who: "foe", which: "extra", mode: "grow", amount: 2, limit: "every" }),
        LONG: spec("arrive_presence", { target: "self", amount: 2, cond: "drawn_this_turn" }),
      });
      startZoneTurn(g);
      const a = g.s.sides.a;
      a.deck.unshift(card("CHEAP", 3, 1));
      expect(drawCard(g, "a")!.costDelta).toBe(-1);
      a.hand = [];
      addToHand(g, "a", card("X", 1, 1));
      a.deck.unshift(card("BOMB", 0, 0));
      drawCard(g, "a");
      expect(a.hand).toEqual([]);
      expect(a.discarded.map((c) => c.code)).toEqual(expect.arrayContaining(["BOMB", "X"]));
      const before = a.hand.length;
      a.deck.unshift(card("COSMOS", 6, 8));
      drawCard(g, "a");
      expect(a.once).toEqual(["drawn_COSMOS"]);
      expect(a.hand.length).toBe(before + 1);

      const surthur = place(g, "a", 0, card("SURTHUR", 1, 1));
      drawCard(g, "b", true);
      expect(surthur.bonus).toBe(0);
      drawCard(g, "b");
      expect(surthur.bonus).toBe(2);

      a.hand = [];
      a.deck.unshift(card("LONG", 1, 1));
      const long = drawCard(g, "a")!;
      resolveZoneTurn(g, { a: [{ hid: long.hid, zone: 1 }], b: [] });
      expect(g.s.units.find((u) => u.code === "LONG")?.bonus).toBe(2);
    });
  });

  describe("play rules, the next card, returns to the hand, sides and amounts from Presenza", () => {
    it("limits the plays in its district or on its side", () => {
      const g = game({
        ZEMO: spec("ongoing_play_rule", { rule: "max_here", count: 2 }),
        MINUTE: spec("ongoing_play_rule", { rule: "changed_cost", count: 3 }),
      });
      startZoneTurn(g);
      place(g, "a", 1, card("ZEMO", 1, 1));
      place(g, "a", 1, card("X", 1, 1));
      place(g, "a", 2, card("MINUTE", 1, 1));
      const plain = addToHand(g, "a", card("P", 1, 1))!;
      const cheap = addToHand(g, "a", card("C", 2, 1), -1)!;
      const foe = addToHand(g, "b", card("F", 1, 1))!;
      expect(g.s.districts.map((_, z) => zonePlayCost(g, "a", plain.hid, z) !== null)).toEqual([true, false, true]);
      expect(zonePlayCost(g, "b", foe.hid, 1)).not.toBeNull();
      expect(g.s.districts.map((_, z) => zonePlayCost(g, "a", cheap.hid, z) !== null)).toEqual([true, false, false]);

      const g2 = game({ WONDER: spec("ongoing_play_rule", { rule: "turn_cost", count: 3 }) });
      startZoneTurn(g2);
      place(g2, "a", 0, card("WONDER", 3, 8));
      const one = addToHand(g2, "a", card("ONE", 1, 1))!;
      const two = addToHand(g2, "a", card("TWO", 2, 1))!;
      expect(zonePlayCost(g2, "a", one.hid, 2)).not.toBeNull();
      expect(zonePlayCost(g2, "a", two.hid, 2)).toBeNull();
    });

    it("changes the next card played, or every card of the next turn", () => {
      const g = game({
        NEFARI: spec("arrive_next_card", { whose: "you", when: "next", where: "all", what: "zero", amount: 3 }),
        STRIKER: spec("arrive_next_card", { whose: "you", when: "next_turn", where: "all", what: "boost", amount: 3 }),
        DOGPOOL: spec("arrive_next_card", { whose: "you", when: "next", where: "here", what: "eliminate", amount: 3 }),
      });
      startZoneTurn(g);
      for (const [code, zone] of [["NEFARI", 0], ["STRIKER", 1], ["DOGPOOL", 2]] as const) {
        const u = place(g, "a", zone, card(code, 1, 1));
        g.fx[code].arrive!(g, u);
      }
      const x = addToHand(g, "a", card("X", 1, 5))!;
      resolveZoneTurn(g, { a: [{ hid: x.hid, zone: 1 }], b: [] });
      const xu = g.s.units.find((u) => u.code === "X")!;
      expect(xu.base).toBe(0);
      expect(xu.bonus).toBe(0);
      startZoneTurn(g);
      const y = addToHand(g, "a", card("Y", 1, 4))!;
      const z = addToHand(g, "a", card("Z", 1, 4))!;
      resolveZoneTurn(g, { a: [{ hid: y.hid, zone: 0 }, { hid: z.hid, zone: 2 }], b: [] });
      expect(g.s.units.find((u) => u.code === "Y")).toMatchObject({ base: 4, bonus: 3 });
      expect(g.s.units.find((u) => u.code === "Z")).toBeUndefined();
      expect(g.s.sides.a.eliminated.map((u) => u.code)).toContain("Z");

      const g2 = game({ TREVOR: spec("arrive_next_card", { whose: "you", when: "next", where: "all", what: "bounce", amount: 3 }) });
      startZoneTurn(g2);
      g2.fx.TREVOR.arrive!(g2, place(g2, "a", 0, card("TREVOR", 1, 1)));
      const w = addToHand(g2, "a", card("W", 1, 6))!;
      resolveZoneTurn(g2, { a: [{ hid: w.hid, zone: 1 }], b: [] });
      expect(g2.s.sides.a.hand.map((h) => h.card.code)).toContain("W");
      expect(g2.s.units.find((u) => u.zone === 1 && u.side === "a")).toMatchObject({ code: null, base: 0 });
    });

    it("changes sides", () => {
      const g = game({
        HYDRA: spec("arrive_side_change", { mode: "give_cost", cost: 1, amount: 4 }),
        GOBLIN: spec("arrive_side_change", { mode: "self_purge", cost: 1, amount: 4 }),
        TOXIN: spec("arrive_side_change", { mode: "weaken_take", cost: 1, amount: 4 }),
      });
      startZoneTurn(g);
      const cheap = place(g, "a", 2, card("C1", 1, 2));
      const dear = place(g, "a", 2, card("C2", 2, 2));
      g.fx.HYDRA.arrive!(g, place(g, "a", 2, card("HYDRA", 5, 7)));
      expect([cheap.side, dear.side]).toEqual(["b", "a"]);

      const goblin = place(g, "a", 1, card("GOBLIN", 4, 3));
      const weakAlly = place(g, "a", 1, card("W1", 2, 1));
      const weakFoe = place(g, "b", 1, card("W2", 2, 1));
      const strongFoe = place(g, "b", 1, card("S", 2, 9));
      g.fx.GOBLIN.arrive!(g, goblin);
      expect(goblin.side).toBe("b");
      expect(g.s.units).not.toContain(weakAlly);
      expect(g.s.units).not.toContain(weakFoe);
      expect(g.s.units).toContain(strongFoe);

      const last = place(g, "b", 0, card("LAST", 1, 3));
      g.fx.TOXIN.arrive!(g, place(g, "a", 0, card("TOXIN", 2, 1)));
      expect(last.bonus).toBe(-4);
      expect(last.side).toBe("a");
    });

    it("uses its own Presenza as the amount", () => {
      const g = game({
        JIGSAW: spec("arrive_by_presence", { mode: "weaken", target: "foe_strongest_here" }),
        AHURA: spec("arrive_by_presence", { mode: "level_here", target: "foe_random_here" }),
      });
      startZoneTurn(g);
      const strong = place(g, "b", 1, card("F", 1, 9));
      g.fx.JIGSAW.arrive!(g, place(g, "a", 1, card("JIGSAW", 3, 5)));
      expect(strong.bonus).toBe(-5);
      const low = place(g, "a", 2, card("L1", 1, 2));
      const high = place(g, "a", 2, card("L2", 1, 8));
      g.fx.AHURA.arrive!(g, place(g, "a", 2, card("AHURA", 5, 6)));
      expect([low.bonus, high.bonus]).toEqual([4, 0]);
    });

    it("reacts to cards going back to the hand", () => {
      const g = game({
        MORRIS: spec("react_returned", { who: "self", mode: "draw", amount: 2 }),
        XIALING: spec("react_returned", { who: "ally", mode: "boost_card", amount: 2 }),
      });
      startZoneTurn(g);
      const a = g.s.sides.a;
      const morris = place(g, "a", 0, card("MORRIS", 1, 1));
      const before = a.hand.length;
      returnToHand(g, morris);
      expect(a.hand.length).toBe(before + 2);
      place(g, "a", 1, card("XIALING", 2, 0));
      const x = place(g, "a", 1, card("X", 1, 1));
      returnToHand(g, x);
      expect(a.hand.find((h) => h.card.code === "X")!.bonus).toBe(2);
    });

    it("counts the turns it has been in play when activated", () => {
      const g = game({ AGENT: spec("activate_by_turns", { mode: "weaken" }) });
      startZoneTurn(g);
      const agent = place(g, "a", 0, card("AGENT", 4, 3));
      const foes = [place(g, "b", 0, card("F1", 1, 5)), place(g, "b", 1, card("F2", 1, 5)), place(g, "b", 2, card("F3", 1, 5))];
      g.s.turn = 3;
      g.fx.AGENT.activate!(g, agent);
      expect(foes.map((u) => u.bonus).sort()).toEqual([-2, -2, 0]);
    });
  });

  describe("tokens, weakening your own cards, covered cards, silencing by moment and random costs", () => {
    it("strengthens tokens and adds tokens for each token in play", () => {
      const g = game({
        GERT: spec("ongoing_tokens", { amount: 2, scope: "all" }),
        LILITH: spec("arrive_tokens_per", { whose: "all", where: "each", presence: 2 }),
      });
      startZoneTurn(g);
      place(g, "a", 1, card("GERT", 3, 3));
      const mine = addToken(g, "a", 2, "Pedina", 1)!;
      addToken(g, "b", 2, "Pedina", 1);
      expect(computeBoard(g).presence.get(mine.uid)).toBe(3);
      g.fx.LILITH.arrive!(g, place(g, "a", 0, card("LILITH", 6, 3)));
      expect(g.s.units.filter((u) => u.side === "a" && u.code === null).length).toBe(1 + 2 * 3);
    });

    it("may weaken your own cards, and checks for a card of another family", () => {
      const g = game({
        PRINCESS: spec("ongoing_allies", { amount: -3, scope: "here", cond: "always" }),
        TRITON: spec("end_grow", { amount: -2, cond: "mixed_family" }),
      });
      startZoneTurn(g);
      place(g, "a", 2, card("PRINCESS", 4, 12));
      const ally = place(g, "a", 2, card("X", 1, 5));
      expect(computeBoard(g).presence.get(ally.uid)).toBe(2);
      const triton = place(g, "a", 1, card("TRITON", 3, 8));
      place(g, "a", 1, card("SAME", 1, 1));
      g.fx.TRITON.endTurn!(g, triton);
      expect(triton.bonus).toBe(0);
      place(g, "a", 1, { ...card("MIND", 1, 1), stats: { INT: 9, VOL: 9 } });
      g.fx.TRITON.endTurn!(g, triton);
      expect(triton.bonus).toBe(-2);
    });

    it("covers its cards for the opponent, for a while", () => {
      const g = game({ SHROUD: spec("ongoing_hide", { who: "all_here", until: "next_turn" }) });
      startZoneTurn(g);
      const shroud = place(g, "a", 1, card("SHROUD", 2, 3));
      const here = place(g, "a", 1, card("X", 1, 1));
      const far = place(g, "a", 0, card("Y", 1, 1));
      expect([isHiddenFrom(g, shroud, "b"), isHiddenFrom(g, here, "b"), isHiddenFrom(g, far, "b"), isHiddenFrom(g, here, "a")]).toEqual([true, true, false, false]);
      g.s.turn = 3;
      expect(isHiddenFrom(g, here, "b")).toBe(false);
    });

    it("silences the cards of some moments only", () => {
      const g = game({
        LORELEI: spec("arrive_silence_moment", { who: "all_here", which: "not_arrive_ongoing_activate" }),
        REACT: spec("react_moved", {}),
        ON: spec("ongoing_self", { amount: 1, cond: "always" }),
        END: spec("end_grow", { amount: 1, cond: "always" }),
      });
      startZoneTurn(g);
      const react = place(g, "b", 1, card("REACT", 1, 1));
      const on = place(g, "b", 1, card("ON", 1, 1));
      const end = place(g, "a", 1, card("END", 1, 1));
      g.fx.LORELEI.arrive!(g, place(g, "a", 1, card("LORELEI", 3, 4)));
      expect([react.silenced, on.silenced, end.silenced]).toEqual([true, false, true]);
    });

    it("gives random costs to a hand, and rewards having less Carica", () => {
      const g = game({
        SPECTRUM: spec("arrive_hand_cost", { whose: "you", which: "all", mode: "random", amount: 1 }),
        BEDLAM: spec("objective", { goal: "less_charge", goalCount: 1, reward: "charge", amount: 2 }),
      });
      startZoneTurn(g);
      const a = g.s.sides.a;
      g.fx.SPECTRUM.arrive!(g, place(g, "a", 0, card("SPECTRUM", 1, 4)));
      for (const h of a.hand) expect(h.card.cost + h.costDelta).toBeGreaterThanOrEqual(1);
      for (const h of a.hand) expect(h.card.cost + h.costDelta).toBeLessThanOrEqual(6);
      const objective = g.fx.BEDLAM.objective!;
      a.charge = 1;
      g.s.sides.b.charge = 1;
      expect(objective.done(g, "a", card("BEDLAM", 1, 2), null)).toBe(false);
      g.s.sides.b.charge = 3;
      expect(objective.done(g, "a", card("BEDLAM", 1, 2), null)).toBe(true);
    });
  });

  describe("the last group: comebacks, nullifying, lost effects, cards into the hand, passed gains, free plays", () => {
    it("comes back elsewhere, halved or weaker, and may eliminate itself at the start of the turn", () => {
      const g = game({
        HONEY: spec("react_eliminated", { mode: "revive_random", amount: 1 }),
        WEAPON: spec("react_eliminated", { mode: "revive_half", amount: 2 }),
        SUGAR: spec("react_eliminated", { mode: "hand_weaker", amount: 2 }),
        FREAK: [spec("start_eliminate_self", { cond: "always" }), spec("react_eliminated", { mode: "revive", amount: 3 })],
      });
      startZoneTurn(g);
      eliminate(g, place(g, "a", 0, card("HONEY", 0, 1)), "b");
      expect(g.s.units.find((u) => u.code === "HONEY")).toMatchObject({ side: "a", bonus: 1 });
      eliminate(g, place(g, "a", 1, card("WEAPON", 6, 12)), "b");
      expect(g.s.units.find((u) => u.code === "WEAPON")).toMatchObject({ base: 12, bonus: -6 });
      eliminate(g, place(g, "a", 2, card("SUGAR", 2, 2)), "b");
      expect(g.s.sides.a.hand.find((h) => h.card.code === "SUGAR")).toMatchObject({ costDelta: -1, bonus: -1 });
      const freak = place(g, "a", 2, card("FREAK", 4, 2));
      g.fx.FREAK.startTurn!(g, freak);
      expect(g.s.units).not.toContain(freak);
      expect(g.s.units.find((u) => u.code === "FREAK")).toMatchObject({ zone: 2, bonus: 3 });
    });

    it("enters play when discarded, then weakens a card there and draws", () => {
      const g = game({ POISON: spec("discard_into_play", { amount: 0, weaken: 3, draw: 1 }) });
      startZoneTurn(g);
      const foes = [0, 1, 2].map((z) => place(g, "b", z, card(`Y${z}`, 1, 5)));
      const a = g.s.sides.a;
      a.hand = [];
      const poison = addToHand(g, "a", card("POISON", 3, 3))!;
      discardFromHand(g, "a", poison.hid, "b");
      const unit = g.s.units.find((u) => u.code === "POISON")!;
      expect(foes[unit.zone].bonus).toBe(-3);
      expect(a.hand.length).toBe(1);
    });

    it("makes the cards of its district count 0", () => {
      const g = game({ NULL: spec("ongoing_nullify", { who: "foes" }), ALL: spec("ongoing_nullify", { who: "all" }) });
      startZoneTurn(g);
      place(g, "a", 1, card("NULL", 6, 0));
      const ally = place(g, "a", 1, card("X", 1, 4));
      const foe = place(g, "b", 1, card("Y", 1, 9));
      let board = computeBoard(g);
      expect([board.presence.get(ally.uid), board.presence.get(foe.uid)]).toEqual([4, 0]);
      const all = place(g, "a", 2, card("ALL", 6, 5));
      const other = place(g, "b", 2, card("Z", 1, 5));
      board = computeBoard(g);
      expect([board.presence.get(all.uid), board.presence.get(other.uid), board.totals[2].a, board.totals[2].b]).toEqual([0, 0, 0, 0]);
    });

    it("reacts to lost effects and to cards entering a hand not from the deck", () => {
      const g = game({
        POSS: spec("react_silenced", { who: "ally", mode: "take", amount: 2 }),
        ON: spec("ongoing_self", { amount: 1, cond: "always" }),
        PROF: spec("react_hand_added", { who: "foe", amount: 1, limit: "every" }),
      });
      startZoneTurn(g);
      const poss = place(g, "a", 0, card("POSS", 4, 3));
      const on = place(g, "a", 1, card("ON", 1, 1));
      silence(g, on, "b");
      expect(poss.effect).toBe("ON");
      const prof = place(g, "a", 2, card("PROF", 2, 2));
      addToHand(g, "b", card("GIFT", 1, 1));
      expect(prof.bonus).toBe(1);
      drawCard(g, "b");
      expect(prof.bonus).toBe(1);
    });

    it("passes its gains on, and loses its effect when the condition fails", () => {
      const g = game({
        LIGHT: spec("react_gained", { who: "self", mode: "pass", amount: 1 }),
        KAROL: spec("end_grow", { amount: 2, cond: "unspent", otherwise: "silence" }),
      });
      startZoneTurn(g);
      const light = place(g, "a", 0, card("LIGHT", 2, 1));
      const x = place(g, "a", 1, card("X", 1, 1));
      const y = place(g, "a", 2, card("Y", 1, 1));
      changePresence(g, light, 2, null);
      expect([light.bonus, x.bonus, y.bonus]).toEqual([0, 2, 2]);
      const karol = place(g, "a", 2, card("KAROL", 2, 2));
      g.s.sides.a.spent = g.s.sides.a.charge;
      g.fx.KAROL.endTurn!(g, karol);
      expect(karol.silenced).toBe(true);
    });

    it("lets the next card ignore the play rules", () => {
      const g = game({
        SPOT: spec("arrive_next_card", { whose: "you", when: "next", where: "all", what: "free", amount: 3 }),
        LOCK: spec("ongoing_lock", { maxCost: 9 }),
      });
      startZoneTurn(g);
      place(g, "b", 1, card("LOCK", 2, 2));
      const x = addToHand(g, "a", card("X", 1, 3))!;
      const y = addToHand(g, "a", card("Y", 1, 3))!;
      expect(zonePlayCost(g, "a", x.hid, 1)).toBeNull();
      g.fx.SPOT.arrive!(g, place(g, "a", 0, card("SPOT", 1, 2)));
      expect(zonePlayCost(g, "a", x.hid, 1)).not.toBeNull();
      resolveZoneTurn(g, { a: [{ hid: x.hid, zone: 1 }], b: [] });
      expect(g.s.units.find((u) => u.code === "X")?.zone).toBe(1);
      expect(zonePlayCost(g, "a", y.hid, 1)).toBeNull();
    });
  });

  describe("costs in hand, district totals, rotating numbers, repeated activations, shuffles", () => {
    it("counts draws, returns, cards of a Costo and covered cards, down to a minimum", () => {
      const g = game({
        MAESTRO: spec("hand_cost", { mode: "less", amount: 1, per: "drawn" }),
        RAZOR: spec("hand_cost", { mode: "less", amount: 1, per: "returned" }),
        BATROC: spec("hand_cost", { mode: "less", amount: 1, per: "allies_cost", costN: 3, min: 1 }),
        JUSTICE: spec("hand_cost", { mode: "less", amount: 1, per: "covered" }),
        SHROUD: spec("ongoing_hide", { who: "allies_here", until: "always" }),
      });
      startZoneTurn(g);
      const a = g.s.sides.a;
      a.hand = [];
      const maestro = addToHand(g, "a", card("MAESTRO", 12, 20))!;
      const razor = addToHand(g, "a", card("RAZOR", 8, 11))!;
      const batroc = addToHand(g, "a", card("BATROC", 3, 4))!;
      const justice = addToHand(g, "a", card("JUSTICE", 6, 9))!;
      drawCard(g, "a");
      expect(zonePlayCost(g, "a", maestro.hid, 0)).toBe(12 - 2);
      returnToHand(g, place(g, "a", 0, card("X", 1, 1)));
      expect(zonePlayCost(g, "a", razor.hid, 0)).toBe(7);
      for (const z of [0, 1, 2]) place(g, "a", z, card(`T${z}`, 3, 1));
      expect(zonePlayCost(g, "a", batroc.hid, 0)).toBe(1);
      place(g, "a", 1, card("SHROUD", 1, 1));
      expect(zonePlayCost(g, "a", justice.hid, 0)).toBe(6 - 1);
    });

    it("costs 1 after a loss, and changes while it stays in the hand", () => {
      const g = game({
        GOLIATH: spec("hand_cost_if", { cost: 1, cond: "lost_card" }),
        TOXIN: spec("hand_end_turn", { cost: -1, presence: -2 }),
      });
      startZoneTurn(g);
      const goliath = addToHand(g, "a", card("GOLIATH", 6, 8))!;
      const toxin = addToHand(g, "a", card("TOXIN", 10, 18))!;
      expect(zonePlayCost(g, "a", goliath.hid, 0)).toBe(6);
      eliminate(g, place(g, "a", 0, card("X", 1, 1)), "b");
      expect(zonePlayCost(g, "a", goliath.hid, 0)).toBe(1);
      resolveZoneTurn(g, { a: [], b: [] });
      resolveZoneTurn(g, { a: [], b: [] });
      expect([toxin.costDelta, toxin.bonus]).toEqual([-2, -4]);
    });

    it("doubles a total, keeps a district from being won, and joins the first and last districts", () => {
      const g = game({
        ARNO: spec("ongoing_zone_scale", { side: "foe", how: "double", where: "here" }),
        MAKER: spec("ongoing_forfeit", { who: "self" }),
        GAUNT: spec("ongoing_zone_total", { where: "adjacent", side: "you", amount: 3, cond: "always" }),
        GWEN: spec("ongoing_wrap", {}),
      });
      startZoneTurn(g);
      const arno = place(g, "a", 0, card("ARNO", 0, 5));
      const y = place(g, "b", 0, card("Y", 1, 4));
      let board = computeBoard(g);
      expect(board.totals[0]).toEqual({ a: board.presence.get(arno.uid), b: 2 * board.presence.get(y.uid)! });
      place(g, "a", 1, card("MAKER", 7, 9));
      expect(zoneLeaders(g)[1]).toBeNull();
      place(g, "a", 2, card("GAUNT", 3, 1));
      const before = computeBoard(g).totals[0].a;
      place(g, "b", 1, card("GWEN", 2, 1));
      board = computeBoard(g);
      expect(board.totals[0].a).toBe(before + 3);
    });

    it("comes back to the hand with its numbers turned", () => {
      const g = game({ PUNK: spec("discard_rotate", { a: 12, b: 0 }) });
      startZoneTurn(g);
      const a = g.s.sides.a;
      a.hand = [];
      const seen: [number, number][] = [];
      let entry = addToHand(g, "a", card("PUNK", 6, 0))!;
      for (let i = 0; i < 4; i++) {
        discardFromHand(g, "a", entry.hid, "b");
        entry = a.hand.find((h) => h.card.code === "PUNK")!;
        seen.push([entry.card.cost + entry.costDelta, entry.card.presence + entry.bonus]);
      }
      expect(seen).toEqual([[0, 6], [12, 0], [0, 12], [6, 0]]);
    });

    it("sets off the activations of its cards, and doubles the next one", () => {
      const g = game({
        BOR: spec("arrive_trigger_activations", { where: "here" }),
        GROW: spec("activate_paid", { cost: 1, repeat: "turn", what: "grow", amount: 2 }),
        SCAT: spec("activate_paid", { cost: 1, repeat: "turn", what: "double_next", amount: 1 }),
      });
      startZoneTurn(g);
      const grow = place(g, "a", 1, card("GROW", 2, 1));
      g.fx.BOR.arrive!(g, place(g, "a", 1, card("BOR", 6, 11)));
      expect(grow.bonus).toBe(2);
      const scat = place(g, "a", 0, card("SCAT", 2, 1));
      scat.turn = 0;
      grow.turn = 0;
      g.s.sides.a.charge = 5;
      resolveZoneTurn(g, { a: [], b: [] }, { a: [scat.uid, grow.uid] });
      expect(grow.bonus).toBe(2 + 4);
    });

    it("hears shuffled decks", () => {
      const g = game({
        BAV: spec("activate_paid", { cost: 0, repeat: "turn", what: "shuffle", amount: 1 }),
        BRIT: spec("react_shuffled", { whose: "any", mode: "grow", amount: 2 }),
        GRIM: spec("react_shuffled", { whose: "you", mode: "weaken_foe", amount: 1 }),
        CYCLE: spec("arrive_hand_cycle", { count: "all", draw: 0 }),
      });
      startZoneTurn(g);
      const bav = place(g, "a", 0, card("BAV", 1, 2));
      bav.turn = 0;
      const brit = place(g, "a", 1, card("BRIT", 6, 0));
      place(g, "a", 2, card("GRIM", 2, 2));
      const foe = place(g, "b", 2, card("Y", 1, 5));
      resolveZoneTurn(g, { a: [], b: [] }, { a: [bav.uid] });
      expect([brit.bonus, foe.bonus]).toEqual([2, -1]);
      g.fx.CYCLE.arrive!(g, place(g, "b", 0, card("CYCLE", 1, 1)));
      expect([brit.bonus, foe.bonus]).toEqual([4, -1]);
    });
  });

  describe("effects on the cards in a hand and in a deck", () => {
    it("poisons, dooms and brands cards in the opponent's hand", () => {
      const g = game({
        DEALER: spec("arrive_mark_hand", { mark: "poison", which: "strongest", amount: 1 }),
        HARD: spec("arrive_mark_hand", { mark: "doom", which: "priciest", amount: 1 }),
        BRAND: spec("arrive_mark_hand", { mark: "brand", which: "random", amount: 1 }),
      });
      startZoneTurn(g);
      const b = g.s.sides.b;
      b.hand = [];
      const strong = addToHand(g, "b", card("S", 1, 9))!;
      const pricey = addToHand(g, "b", card("P", 6, 1))!;
      g.fx.DEALER.arrive!(g, place(g, "a", 0, card("DEALER", 3, 2)));
      g.fx.HARD.arrive!(g, place(g, "a", 1, card("HARD", 2, 0)));
      resolveZoneTurn(g, { a: [], b: [] });
      expect(strong.bonus).toBe(-1);
      expect(b.hand).toContain(pricey);
      startZoneTurn(g);
      resolveZoneTurn(g, { a: [], b: [] });
      expect(strong.bonus).toBe(-2);
      expect(b.hand).not.toContain(pricey);
      b.hand = [];
      const target = addToHand(g, "b", card("T", 1, 2))!;
      const brand = place(g, "a", 2, card("BRAND", 2, 3));
      g.fx.BRAND.arrive!(g, brand);
      startZoneTurn(g);
      g.s.sides.b.charge = 9;
      resolveZoneTurn(g, { a: [], b: [{ hid: target.hid, zone: 2 }] });
      expect(brand.bonus).toBeGreaterThanOrEqual(3);
    });

    it("replaces a hand, and changes the cards of a deck", () => {
      const g = game({
        ASMO: spec("arrive_replace_hand", { whose: "foe", what: "dud" }),
        ZEMO: spec("arrive_deck_change", { whose: "foe", which: "all", what: "cost_less", amount: 1 }),
        GRAV: spec("arrive_deck_change", { whose: "you", which: "bottom", what: "cost_zero", amount: 1 }),
        STAR: spec("arrive_deck_change", { whose: "you", which: "top", what: "presence_double", amount: 1 }),
      });
      startZoneTurn(g);
      g.fx.ASMO.arrive!(g, place(g, "a", 0, card("ASMO", 4, 5)));
      for (const h of g.s.sides.b.hand) expect(h.card.presence).toBe(0);
      const costs = g.s.sides.b.deck.map((c) => c.cost);
      g.fx.ZEMO.arrive!(g, place(g, "a", 1, card("ZEMO", 4, 10)));
      expect(g.s.sides.b.deck.map((c) => c.cost)).toEqual(costs.map((c) => Math.max(Math.min(c, 1), c - 1)));
      const deck = g.s.sides.a.deck;
      const top = deck[0].presence;
      g.fx.GRAV.arrive!(g, place(g, "a", 2, card("GRAV", 3, 0)));
      g.fx.STAR.arrive!(g, place(g, "a", 2, card("STAR", 5, 6)));
      expect([deck[deck.length - 1].cost, deck[0].presence]).toEqual([0, 2 * top]);
    });

    it("acts from the hand: discards itself, swaps, copies, absorbs", () => {
      const g = game({
        NYX: spec("hand_react", { when: "discard", what: "discard_self", amount: 1 }),
        LUNA: spec("hand_react", { when: "foe_draw", what: "swap_deck", amount: 1 }),
        FORGET: spec("hand_end_turn", { cost: 0, presence: 0, discard: "discard" }),
        CHAM: spec("hand_end_copy", {}),
        DORM: spec("end_absorb_hand", {}),
      });
      startZoneTurn(g);
      const a = g.s.sides.a;
      a.hand = [];
      addToHand(g, "a", card("NYX", 4, 7));
      const other = addToHand(g, "a", card("X", 1, 1))!;
      discardFromHand(g, "a", other.hid, "b");
      expect(a.hand.length).toBe(0);
      const luna = addToHand(g, "a", card("LUNA", 0, 1))!;
      drawCard(g, "b");
      expect(luna.card.code).not.toBe("LUNA");
      expect(a.deck.some((c) => c.code === "LUNA")).toBe(true);
      a.hand = [];
      const forget = addToHand(g, "a", card("FORGET", 2, 6))!;
      const cham = addToHand(g, "a", card("CHAM", 3, 0))!;
      place(g, "b", 0, card("FOE", 2, 7));
      resolveZoneTurn(g, { a: [], b: [] });
      expect(a.hand).not.toContain(forget);
      expect([cham.card.code, cham.card.cost, cham.card.presence]).toEqual(["FOE", 3, 7]);
    });

    it("absorbs the cheapest card of the hand, from the hand or from play", () => {
      const g = game({ DORM: spec("end_absorb_hand", {}) });
      startZoneTurn(g);
      const a = g.s.sides.a;
      a.hand = [];
      const dorm = addToHand(g, "a", card("DORM", 6, 0))!;
      addToHand(g, "a", card("X", 1, 4));
      addToHand(g, "a", card("Y", 2, 9));
      resolveZoneTurn(g, { a: [], b: [] });
      expect(dorm.bonus).toBe(4);
      expect(a.hand.map((h) => h.card.code)).toEqual(["DORM", "Y"]);
      const unit = place(g, "a", 0, card("DORM", 6, 0));
      g.fx.DORM.endTurn!(g, unit);
      expect(unit.bonus).toBe(9);
      expect(a.exiled.map((c) => c.code)).toEqual(["X", "Y"]);
    });

    it("becomes another card of the deck when drawn", () => {
      const g = game({ CHAM: spec("drawn_effect", { mode: "become_deck", amount: 1 }) });
      startZoneTurn(g);
      const a = g.s.sides.a;
      a.deck.unshift(card("CHAM", 3, 5));
      const entry = drawCard(g, "a")!;
      expect(entry.card.code).not.toBe("CHAM");
      expect([entry.card.cost, entry.card.presence]).toEqual([3, 5]);
    });
  });

  describe("covered cards, destroyed districts and rules for everybody", () => {
    it("acts on covered cards, counts them, and lets them take no room", () => {
      const g = game({
        SHROUD: spec("ongoing_hide", { who: "all_here", until: "always" }),
        SUN: spec("arrive_covered", { whose: "all", what: "grow", amount: 1 }),
        THRASH: spec("arrive_grow_per", { amount: 1, per: "covered" }),
        SCARLET: spec("arrive_covered", { whose: "you", what: "move_here", amount: 1 }),
        PENANCE: spec("arrive_covered", { whose: "you", what: "eliminate", amount: 1 }),
        NAMOR: spec("ongoing_rule", { rule: "covered_room" }),
      });
      startZoneTurn(g);
      const shroud = place(g, "a", 1, card("SHROUD", 2, 3));
      const x = place(g, "a", 1, card("X", 1, 2));
      g.fx.SUN.arrive!(g, place(g, "b", 0, card("SUN", 1, 1)));
      expect([shroud.bonus, x.bonus]).toEqual([1, 1]);
      const thrash = place(g, "b", 2, card("THRASH", 2, 3));
      g.fx.THRASH.arrive!(g, thrash);
      expect(thrash.bonus).toBe(2);
      for (let i = 0; i < 2; i++) place(g, "a", 1, card(`F${i}`, 1, 1));
      expect(freeSlots(g, 1, "a")).toBe(0);
      place(g, "a", 0, card("NAMOR", 1, 2));
      expect(freeSlots(g, 1, "a")).toBe(4);
      g.fx.PENANCE.arrive!(g, place(g, "a", 2, card("PENANCE", 3, 10)));
      expect(g.s.units.filter((u) => u.zone === 1 && u.side === "a")).toEqual([]);
    });

    it("moves a covered card into its district", () => {
      const g = game({ SHROUD: spec("ongoing_hide", { who: "allies_here", until: "always" }), SCARLET: spec("arrive_covered", { whose: "you", what: "move_here", amount: 1 }) });
      startZoneTurn(g);
      place(g, "a", 1, card("SHROUD", 2, 3));
      const x = place(g, "a", 1, card("X", 1, 2));
      g.fx.SCARLET.arrive!(g, place(g, "a", 0, card("SCARLET", 2, 3)));
      expect(x.zone).toBe(0);
    });

    it("destroys districts: on arrival when ahead, paying Carica, and where it moved from", () => {
      const g = game({
        HYPER: spec("arrive_destroy_zone", { cond: "leading" }),
        MORG: spec("activate_paid", { cost: 6, repeat: "match", what: "destroy_zone", amount: 1 }),
        SURTUR: spec("react_moved", { amount: 2, mode: "destroy_from" }),
      });
      startZoneTurn(g);
      place(g, "b", 1, card("Y", 1, 3));
      g.fx.HYPER.arrive!(g, place(g, "a", 1, card("HYPER", 6, 15)));
      expect(g.s.districts[1].destroyed).toBe(true);
      expect(g.s.units.filter((u) => u.zone === 1)).toEqual([]);
      expect(zoneLeaders(g)[1]).toBeNull();
      const h = addToHand(g, "a", card("Z", 1, 1))!;
      expect(zonePlayCost(g, "a", h.hid, 1)).toBeNull();
      expect(freeSlots(g, 1, "a")).toBe(0);
      const surtur = place(g, "a", 0, card("SURTUR", 5, 7));
      moveUnit(g, surtur, 2, null);
      expect(g.s.districts[0].destroyed).toBe(true);
      expect(surtur.zone).toBe(2);
      const morg = place(g, "a", 2, card("MORG", 4, 5));
      morg.turn = 0;
      g.s.sides.a.charge = 6;
      resolveZoneTurn(g, { a: [], b: [] }, { a: [morg.uid] });
      expect(g.s.districts[2].destroyed).toBe(true);
    });

    it("applies the rules for everybody", () => {
      const g = game({
        ANTI: spec("ongoing_rule", { rule: "convert" }),
        DAN: spec("ongoing_rule", { rule: "failed_side" }),
        JAK: spec("ongoing_rule", { rule: "halves" }),
        DOUBLE: spec("arrive_double", { target: "self", mode: "double" }),
      });
      startZoneTurn(g);
      place(g, "a", 0, card("ANTI", 3, 2));
      const foe = place(g, "b", 1, card("Y", 1, 3));
      eliminate(g, foe, "a");
      expect(foe.side).toBe("a");
      const second = place(g, "b", 2, card("W", 1, 3));
      eliminate(g, second, "a");
      expect(g.s.units).not.toContain(second);
      place(g, "a", 0, card("DAN", 1, 1));
      for (let i = 0; i < 4; i++) place(g, "a", 2, card(`F${i}`, 1, 1));
      const stuck = place(g, "b", 2, card("V", 1, 1));
      expect(changeSide(g, stuck, "a")).toBe(false);
      expect(g.s.units).not.toContain(stuck);
      place(g, "b", 0, card("JAK", 2, 2));
      const d = place(g, "a", 1, card("DOUBLE", 3, 8));
      g.fx.DOUBLE.arrive!(g, d);
      expect(computeBoard(g).presence.get(d.uid)).toBeLessThan(8 + 1);
    });

    it("makes symmetric effects one-sided, random picks prefer a district, hand picks the strongest", () => {
      const g = game({
        ORIGIN: spec("ongoing_rule", { rule: "own" }),
        NULL: spec("ongoing_nullify", { who: "all" }),
        WAR: spec("ongoing_rule", { rule: "random_here" }),
        HELL: spec("ongoing_rule", { rule: "hand_strongest" }),
        DEALER: spec("arrive_mark_hand", { mark: "poison", which: "cheapest", amount: 1 }),
      });
      startZoneTurn(g);
      place(g, "b", 0, card("ORIGIN", 1, 0));
      place(g, "a", 1, card("NULL", 2, 5));
      const mine = place(g, "a", 1, card("X", 1, 4));
      const theirs = place(g, "b", 1, card("Y", 1, 4));
      const board = computeBoard(g);
      expect([board.presence.get(mine.uid), board.presence.get(theirs.uid)]).toEqual([4, 0]);
      const war = place(g, "a", 2, card("WAR", 3, 4));
      for (let i = 0; i < 8; i++) expect(acting(g, war, () => atRandom(g, [0, 1, 2]))).toBe(2);
      place(g, "b", 2, card("HELL", 2, 2));
      const b = g.s.sides.b;
      b.hand = [];
      const weak = addToHand(g, "b", card("S", 1, 1))!;
      const strong = addToHand(g, "b", card("T", 5, 9))!;
      const dealer = place(g, "a", 2, card("DEALER", 3, 2));
      acting(g, dealer, () => g.fx.DEALER.arrive!(g, dealer));
      expect([weak.marks, strong.marks?.length]).toEqual([undefined, 1]);
    });

    it("takes an ongoing card from the other deck, doubled, and raises the numbers of the next card", () => {
      const g = game({
        XMAN: spec("arrive_take_ongoing", { double: "double" }),
        B5: spec("ongoing_self", { amount: 2, cond: "always" }),
        FRANK: spec("arrive_next_card", { whose: "you", when: "next", where: "all", what: "numbers", amount: 1 }),
        A7: spec("ongoing_self", { amount: 2, cond: "always" }),
      });
      startZoneTurn(g);
      const bdeck = g.s.sides.b.deck;
      if (!bdeck.some((c) => c.code === "B5")) bdeck.unshift(card("B5", 1, 2));
      g.s.sides.a.hand = [];
      g.fx.XMAN.arrive!(g, place(g, "a", 0, card("XMAN", 3, 2)));
      const taken = g.s.sides.a.hand.find((h) => h.card.code === "B5")!;
      expect(taken.marks?.[0].kind).toBe("double");
      g.fx.FRANK.arrive!(g, place(g, "a", 0, card("FRANK", 3, 2)));
      const a7 = addToHand(g, "a", card("A7", 1, 3))!;
      g.s.sides.a.charge = 9;
      resolveZoneTurn(g, { a: [{ hid: a7.hid, zone: 1 }, { hid: taken.hid, zone: 2 }], b: [] });
      const board = computeBoard(g);
      const u7 = g.s.units.find((u) => u.code === "A7")!;
      const u5 = g.s.units.find((u) => u.code === "B5")!;
      expect(u7.effect).toBe("A7+1");
      expect(board.presence.get(u7.uid)! - board.presence.get(u5.uid)!).toBe(3 + 3 - (taken.card.presence + 4));
    });
  });

  describe("single effects, negative Presenza and forced plays", () => {
    it("unlocks a doubling with an objective, and hits the strongest card just played", () => {
      const g = game({
        SUN: [spec("objective", { goal: "doubled", goalCount: 1, reward: "none", amount: 1 }), spec("ongoing_double", { who: "self", mode: "double", cond: "objective_done" })],
        KID: spec("react_strongest_played", { amount: 1 }),
      });
      startZoneTurn(g);
      const sun = place(g, "a", 0, card("SUN", 3, 4));
      const big = place(g, "a", 1, card("X", 1, 2));
      resolveZoneTurn(g, { a: [], b: [] });
      const before = computeBoard(g).presence.get(sun.uid)!;
      changePresence(g, big, 10, null);
      resolveZoneTurn(g, { a: [], b: [] });
      expect(g.s.sides.a.objectives).toContain("SUN");
      expect(computeBoard(g).presence.get(sun.uid)).toBe(before * 2);

      const h = game({ KID: spec("react_strongest_played", { amount: 1 }) });
      startZoneTurn(h);
      place(h, "a", 0, card("KID", 1, 0));
      const strong = addToHand(h, "b", card("S", 1, 20))!;
      h.s.sides.b.charge = 5;
      resolveZoneTurn(h, { a: [], b: [{ hid: strong.hid, zone: 1 }] });
      const s1 = h.s.units.find((u) => u.code === "S")!;
      expect(s1.bonus).toBe(-1);
      const stronger = addToHand(h, "b", card("T", 1, 30))!;
      h.s.sides.b.charge = 5;
      resolveZoneTurn(h, { a: [], b: [{ hid: stronger.hid, zone: 2 }] });
      expect([s1.bonus, h.s.units.find((u) => u.code === "T")!.bonus]).toEqual([-2, -1]);
    });

    it("spreads its Presenza at the end to win districts, inverts totals, copies end effects", () => {
      const g = game({ ELIXIR: spec("game_end_effect", { mode: "spread", amount: 1, cond: "always" }) });
      startZoneTurn(g);
      const elixir = place(g, "a", 0, card("ELIXIR", 6, 9));
      place(g, "b", 0, card("Y", 1, 2));
      const x1 = place(g, "a", 1, card("X1", 1, 2));
      place(g, "b", 1, card("Y1", 1, 4));
      place(g, "a", 2, card("X2", 1, 2));
      place(g, "b", 2, card("Y2", 1, 5));
      g.s.turn = g.s.rules.turns;
      const led = (copy: ZoneGame) => zoneLeaders(copy).filter((w) => w === "a").length;
      const before = led(g);
      resolveZoneTurn(g, { a: [], b: [] });
      expect(led(g)).toBeGreaterThan(before);
      expect(x1.bonus).toBeGreaterThan(0);
      expect(elixir.bonus).toBeLessThan(0);

      const k = game({
        KILLIAN: [spec("ongoing_negative", { amount: 6 }), spec("game_end_effect", { mode: "invert", amount: 1, cond: "always" })],
        DORM: spec("game_end_effect", { mode: "copy", amount: 1, cond: "always" }),
        GROW: spec("game_end_effect", { mode: "grow", amount: 3, cond: "always" }),
      });
      startZoneTurn(k);
      const killian = place(k, "a", 0, card("KILLIAN", 6, 0));
      const x = place(k, "a", 0, card("X", 1, 2));
      const start = computeBoard(k);
      const raw = start.presence.get(killian.uid)! + start.presence.get(x.uid)!;
      expect(start.presence.get(killian.uid)).toBeLessThan(0);
      expect(raw).toBeLessThan(0);
      expect(start.totals[0].a).toBe(0);
      const dorm = place(k, "b", 1, card("DORM", 6, 6));
      place(k, "b", 2, card("GROW", 1, 1));
      k.s.turn = k.s.rules.turns;
      resolveZoneTurn(k, { a: [], b: [] });
      expect(computeBoard(k).totals[0].a).toBe(-raw);
      expect(dorm.bonus).toBe(3);
    });

    it("can't be drawn early, disguises itself in the other deck, and stands in from the deck", () => {
      const g = game({
        JIM: spec("drawn_not_before", { turn: 4 }),
        TALOS: spec("arrive_disguise"),
        TIGRA: spec("deck_save"),
      });
      const a = g.s.sides.a;
      a.hand = [];
      a.deck.unshift(card("JIM", 4, 6));
      drawCard(g, "a");
      expect(a.hand.map((h) => h.card.code)).not.toContain("JIM");
      expect(a.deck[0].code).toBe("JIM");
      g.s.turn = 4;
      drawCard(g, "a");
      expect(a.hand.map((h) => h.card.code)).toContain("JIM");
      g.s.turn = 1;
      const talos = place(g, "a", 0, card("TALOS", 2, 1));
      g.fx.TALOS.arrive!(g, talos);
      expect(g.s.units).not.toContain(talos);
      const fake = g.s.sides.b.deck.find((c) => c.disguise)!;
      expect(fake.disguise).toEqual({ code: "TALOS", presence: 1 });
      const unit = place(g, "b", 1, fake);
      expect(unit.memo.trueBase).toBe(1);
      g.s.turn = g.s.rules.turns;
      resolveZoneTurn(g, { a: [], b: [] });
      expect(unit.base).toBe(1);

      const h = game({ TIGRA: spec("deck_save") });
      startZoneTurn(h);
      h.s.sides.a.deck.push(card("TIGRA", 1, 2));
      const x = place(h, "a", 1, card("X", 3, 5));
      expect(eliminate(h, x, "b")).toBe(false);
      expect(h.s.units).toContain(x);
      expect(h.s.sides.a.eliminated.map((u) => u.code)).toEqual(["TIGRA"]);
      expect(eliminate(h, x, "b")).toBe(true);
    });

    it("pulls a hooked card along when it moves", () => {
      const g = game({ TOAD: [spec("start_hook"), spec("activate_move_self", { amount: 0, repeat: "turn" })] });
      startZoneTurn(g);
      const toad = place(g, "a", 0, card("TOAD", 2, 1));
      const friend = place(g, "a", 0, card("X", 3, 6));
      resolveZoneTurn(g, { a: [], b: [] });
      startZoneTurn(g);
      expect(toad.memo.hooked).toBe(friend.uid);
      moveUnit(g, toad, 2, "a");
      expect(friend.zone).toBe(2);
      expect(g.fx.TOAD.activateEachTurn).toBe(true);
    });

    it("lets Presenza go below 0, changes side when moved or on arrival, transforms below 0", () => {
      const g = game({
        AZAZEL: [spec("ongoing_negative", { amount: 5 }), spec("react_moved", { amount: 2, mode: "switch_side" })],
        BOLA: [spec("ongoing_negative", { amount: 2 }), spec("arrive_side_change", { mode: "self", cost: 1, amount: 4 })],
        HOGAN: spec("react_negative", { amount: 11 }),
      });
      startZoneTurn(g);
      const az = place(g, "a", 0, card("AZAZEL", 3, 0));
      place(g, "a", 0, card("X", 1, 3));
      expect(computeBoard(g).totals[0].a).toBe(0);
      moveUnit(g, az, 1, "a");
      expect([az.side, az.zone]).toEqual(["b", 1]);
      expect(computeBoard(g).presence.get(az.uid)).toBe(-5);
      const bola = place(g, "a", 2, card("BOLA", 1, 0));
      g.fx.BOLA.arrive!(g, bola);
      expect(bola.side).toBe("b");
      const hogan = place(g, "a", 2, card("HOGAN", 2, 2));
      changePresence(g, hogan, -3, null);
      expect([hogan.base, hogan.bonus, hogan.effect]).toEqual([11, 0, null]);
    });

    it("forces plays: at least one card, the first one elsewhere, at random", () => {
      const g = game({
        BEAK: spec("ongoing_rule", { rule: "must_play" }),
        PRESTIGE: spec("ongoing_rule", { rule: "first_elsewhere" }),
        PURPLE: spec("arrive_force_next", { what: "autoplay", cond: "always" }),
        BEN: spec("arrive_force_next", { what: "first_elsewhere", cond: "always" }),
      });
      startZoneTurn(g);
      place(g, "b", 0, card("BEAK", 1, 2));
      g.s.sides.a.charge = 3;
      const before = g.s.units.filter((u) => u.side === "a").length;
      resolveZoneTurn(g, { a: [], b: [] });
      expect(g.s.units.filter((u) => u.side === "a").length).toBe(before + 1);

      const h = game({ PRESTIGE: spec("ongoing_rule", { rule: "first_elsewhere" }), BEN: spec("arrive_force_next", { what: "first_elsewhere", cond: "always" }) });
      startZoneTurn(h);
      place(h, "b", 1, card("PRESTIGE", 3, 3));
      const c1 = addToHand(h, "a", card("C1", 1, 1))!;
      h.s.sides.a.charge = 3;
      resolveZoneTurn(h, { a: [{ hid: c1.hid, zone: 1 }], b: [] });
      expect(h.s.units.find((u) => u.code === "C1")!.zone).not.toBe(1);

      const k = game({ PURPLE: spec("arrive_force_next", { what: "autoplay", cond: "always" }), BEN: spec("arrive_force_next", { what: "first_elsewhere", cond: "always" }) });
      startZoneTurn(k);
      const purple = place(k, "b", 0, card("PURPLE", 4, 3));
      k.fx.PURPLE.arrive!(k, purple);
      const ben = place(k, "b", 2, card("BEN", 4, 6));
      k.fx.BEN.arrive!(k, ben);
      resolveZoneTurn(k, { a: [], b: [] });
      startZoneTurn(k);
      const a = k.s.sides.a;
      const chosen = a.hand.find((x) => zonePlayCost(k, "a", x.hid, 2) !== null && zonePlayCost(k, "a", x.hid, 2)! <= a.charge);
      const arrivedBefore = k.s.units.filter((u) => u.side === "a").length;
      resolveZoneTurn(k, { a: chosen ? [{ hid: chosen.hid, zone: 2 }] : [], b: [] });
      const mine = k.s.units.filter((u) => u.side === "a" && u.turn === k.s.turn);
      expect(k.s.units.filter((u) => u.side === "a").length).toBeGreaterThan(arrivedBefore);
      expect(mine.every((u) => u.turn === k.s.turn)).toBe(true);
    });
  });

  describe("«All'arrivo» effects at other moments", () => {
    const moved = (template: string, params: Record<string, number | string>, on: string) => ({ ...spec(template, params), on });

    it("checks, describes and builds them", () => {
      expect(checkZoneEffectSpec(moved("arrive_draw", { count: 2 }, "end_turn"))).toEqual({ template: "arrive_draw", params: { count: 2 }, on: "end_turn" });
      expect(() => checkZoneEffectSpec({ ...spec("end_grow"), on: "end_turn" })).toThrow();
      expect(() => checkZoneEffectSpec(moved("arrive_draw", {}, "react:nope"))).toThrow();
      expect(() => checkZoneEffectSpec(moved("arrive_draw", {}, "activate:9:turn"))).toThrow();
      expect(() => checkZoneCardEffect([moved("arrive_draw", {}, "activate:0:match"), spec("activate_draw")])).toThrow("two activations");
      expect(describeZoneEffectSpec(moved("arrive_draw", { count: 2 }, "end_turn"))).toBe("A fine turno: pesca 2 carte.");
      expect(describeZoneEffectSpec(moved("arrive_draw", { count: 1 }, "activate:2:turn"))).toMatch(/^Attivazione \(costa 2 Carica, una volta per turno\): pesca/);
      expect(describeZoneEffectSpec(moved("arrive_draw", { count: 1 }, "react:foe_played_here"))).toMatch(/^Ogni volta che l'avversario gioca una carta qui: pesca/);
      expect(zoneEffectSpecMoment(moved("arrive_draw", {}, "game_end"))).toBe("game_end");
      for (const x of ZONE_REACT_TRIGGERS) expect(zoneOnMoment(`react:${x.value}`)).toBe("react");
    });

    it("act at the end of the turn, when an ally is played, when activated", () => {
      const g = game({
        END: moved("arrive_draw", { count: 2 }, "end_turn"),
        FAN: moved("arrive_presence", { target: "self", amount: 2, cond: "always" }, "react:ally_played_here"),
        ACT: moved("arrive_presence", { target: "self", amount: 4, cond: "always" }, "activate:2:turn"),
      });
      startZoneTurn(g);
      const a = g.s.sides.a;
      a.hand = [];
      place(g, "a", 0, card("END", 2, 1));
      const fan = place(g, "a", 1, card("FAN", 2, 1));
      const act = place(g, "a", 2, card("ACT", 2, 1));
      act.turn = 0;
      const x = addToHand(g, "a", card("X", 1, 1))!;
      a.charge = 5;
      resolveZoneTurn(g, { a: [{ hid: x.hid, zone: 1 }], b: [] }, { a: [act.uid] });
      expect(a.hand.length).toBe(2);
      expect(fan.bonus).toBe(2);
      expect(act.bonus).toBe(4);
      expect(g.fx.ACT.activateCost).toBe(2);
      expect(g.fx.ACT.activateEachTurn).toBe(true);
    });

    const ONS = ["end_turn", "start_turn", "game_end", "activate:1:turn", ...ZONE_REACT_TRIGGERS.map((x) => `react:${x.value}`)];
    for (const on of ONS) {
      it(`plays whole matches with «All'arrivo» effects moved to ${on}`, () => {
        for (const template of ["arrive_presence", "arrive_eliminate", "arrive_draw", "arrive_move_foe", "arrive_weaken"]) {
          const a = deck("A");
          const b = deck("B");
          const g = createZoneGame({
            rules: RULES, threats: THREATS, decks: { a, b }, families: FAMILIES, rng: mulberry32(5), pool: [card("POOL1", 2, 3)],
            effects: zoneEffectsWithSpecs({}, Object.fromEntries([...a, ...b].map((c) => [c.code, { template, params: {}, on }]))),
          });
          let guard = 0;
          while (g.s.turn < g.s.rules.turns && guard++ < 12) {
            startZoneTurn(g);
            const plays = { a: chooseZoneBotPlays(g, "a", mulberry32(guard)), b: chooseZoneBotPlays(g, "b", mulberry32(guard + 50)) };
            resolveZoneTurn(g, plays, { a: chooseZoneBotActivations(g, "a", plays.a), b: chooseZoneBotActivations(g, "b", plays.b) });
          }
          expect(g.s.turn, `${template} ${on}`).toBe(g.s.rules.turns);
        }
      }, 60_000);
    }
  });

  describe("objectives: more goals, more rewards, effects that wait for them", () => {
    it("checks the new goals", () => {
      const goal = (goalName: string, goalCount: number) => ({ OBJ: spec("objective", { goal: goalName, goalCount, reward: "none", amount: 1 }) });
      const done = (g: ZoneGame, unit: ZoneUnit | null = null) => g.fx.OBJ.objective!.done(g, "a", card("OBJ", 1, 1), unit);
      let g = game(goal("same_cost", 2));
      startZoneTurn(g);
      place(g, "a", 0, card("X", 3, 1));
      expect(done(g)).toBe(false);
      place(g, "a", 1, card("Y", 3, 1));
      expect(done(g)).toBe(true);
      g = game(goal("strong", 10));
      startZoneTurn(g);
      place(g, "a", 0, card("X", 3, 6));
      expect(done(g)).toBe(false);
      place(g, "a", 0, card("Z", 3, 12));
      expect(done(g)).toBe(true);
      g = game(goal("led_here", 1));
      startZoneTurn(g);
      const u = place(g, "a", 2, card("OBJ", 1, 5));
      expect([done(g), done(g, u)]).toEqual([false, true]);
      g = game(goal("turn", 3));
      startZoneTurn(g);
      expect(done(g)).toBe(false);
      g.s.turn = 3;
      expect(done(g)).toBe(true);
    });

    it("gives the new rewards", () => {
      const g = game({ OBJ: spec("objective", { goal: "in_play", goalCount: 1, reward: "hand_cheaper", amount: 2 }) });
      startZoneTurn(g);
      const h = addToHand(g, "a", card("H", 4, 2))!;
      place(g, "a", 0, card("OBJ", 1, 1));
      resolveZoneTurn(g, { a: [], b: [] });
      expect(h.costDelta).toBe(-2);
    });

    it("changes the card itself, in the hand or in play", () => {
      const g = game({
        CHEAP: spec("objective", { goal: "turn", goalCount: 1, reward: "self_cheaper", amount: 2 }),
        BIG: spec("objective", { goal: "turn", goalCount: 1, reward: "self_both", amount: 3 }),
      });
      startZoneTurn(g);
      const cheap = addToHand(g, "a", card("CHEAP", 5, 4))!;
      const big = place(g, "a", 0, card("BIG", 2, 3));
      resolveZoneTurn(g, { a: [], b: [] });
      expect([cheap.costDelta, cheap.bonus]).toEqual([-2, 0]);
      expect([big.cost, big.bonus]).toEqual([5, 3]);
    });

    it("runs the effects marked «Solo dopo l'obiettivo» once it is done", () => {
      const effects = [
        spec("objective", { goal: "in_play", goalCount: 2, reward: "none", amount: 1 }),
        { ...spec("arrive_presence", { target: "self", amount: 3, cond: "always" }), after: "objective" as const },
        { ...spec("ongoing_self", { amount: 5, cond: "always" }), after: "objective" as const },
      ];
      expect(checkZoneCardEffect(effects).map((x) => x.after ?? null)).toEqual([null, "objective", "objective"]);
      expect(() => checkZoneCardEffect([{ ...spec("arrive_presence"), after: "objective" }])).toThrow("reward without objective");
      expect(() => checkZoneCardEffect([spec("objective"), { ...spec("hand_cost"), after: "objective" }])).toThrow();
      const g = game({ OBJ: effects });
      startZoneTurn(g);
      const obj = place(g, "a", 0, card("OBJ", 2, 2));
      g.fx.OBJ.arrive?.(g, obj);
      const p0 = computeBoard(g).presence.get(obj.uid)!;
      expect(obj.bonus).toBe(0);
      resolveZoneTurn(g, { a: [], b: [] });
      expect(computeBoard(g).presence.get(obj.uid)).toBe(p0);
      place(g, "a", 1, card("X", 1, 1));
      resolveZoneTurn(g, { a: [], b: [] });
      expect(obj.effect).toBe("OBJ+obj");
      expect(obj.bonus).toBe(3);
      expect(computeBoard(g).presence.get(obj.uid)).toBe(p0 + 3 + 5);
      startZoneTurn(g);
      const second = addToHand(g, "a", card("OBJ", 2, 2))!;
      g.s.sides.a.charge = 9;
      resolveZoneTurn(g, { a: [{ hid: second.hid, zone: 2 }], b: [] });
      const copy = g.s.units.find((u) => u !== obj && u.code === "OBJ")!;
      expect([copy.effect, copy.bonus]).toEqual(["OBJ+obj", 3]);
      expect(describeZoneCardEffect("OBJ", effects).map((part) => part.text.slice(0, 18))).toEqual(["Obiettivo (in mano", "Quando completi l'", "Dopo l'obiettivo, "]);
    });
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
