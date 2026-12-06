// Modalità a zone (docs/ZONES.md): the simple effects of the Neutral Delta characters (decided on
// 6 December 2026: every Delta gets a small effect, worth less than a Gamma one of the same Costo,
// for a little less Presenza). One per card code; the comment repeats the Italian text in short.

import { otherSide } from "./match.ts";
import { askChoice, bestDistrictFor, bestOption, hasDecider, unitByUid } from "./zones-ai.ts";
import {
  addMark,
  basePresence,
  changePresence,
  computeBoard,
  drawCard,
  freeSlots,
  hasFamily,
  isInPlay,
  moveUnit,
  threatRequires,
  unitsIn,
  unitsOf,
  type ZoneEffect,
  type ZoneEffects,
  type ZoneGame,
  type ZoneUnit,
} from "./zones.ts";
import { peekNextThreat, seeDeckTop } from "./zones-intel.ts";

const foes = (g: ZoneGame, self: ZoneUnit) => unitsIn(g, self.zone, otherSide(self.side));
const friends = (g: ZoneGame, self: ZoneUnit) => unitsIn(g, self.zone, self.side).filter((u) => u !== self);
const otherZones = (g: ZoneGame, zone: number) => g.s.districts.map((_, z) => z).filter((z) => z !== zone);
/** The same unit in a copy of the game (the source of a change tried by bestOption). */
const mirror = (copy: ZoneGame, unit: ZoneUnit) => unitByUid(copy, unit.uid);
/** Moves the unit `uid` of a game (or a copy) to `zone`, for side `by`. */
const moveByUid = (copy: ZoneGame, uid: number, zone: number, by: ZoneUnit["side"]) => {
  const u = unitByUid(copy, uid);
  return !!u && moveUnit(copy, u, zone, by);
};
/** Every (unit, other district) pair for moving some units out of their district. */
const movesOut = (g: ZoneGame, units: ZoneUnit[]) => {
  const options: [number, number][] = [];
  for (const u of units) for (const z of otherZones(g, u.zone)) if (freeSlots(g, z, u.side) > 0) options.push([u.uid, z]);
  return options;
};
/** How far behind `self`'s side is in its district now (negative: ahead). */
const gapHere = (g: ZoneGame, self: ZoneUnit) => {
  const t = computeBoard(g).totals[self.zone];
  return t[otherSide(self.side)] - t[self.side];
};
/** "+N if it arrives in turn…": a lasting boost when `when` holds for the arrival turn. */
const onTurn = (when: (turn: number) => boolean, delta: number): ZoneEffect => ({
  arrive: (g, self) => {
    if (when(self.turn)) changePresence(g, self, delta, self);
  },
});
/** "+N if this district's threat asks for one of these abilities" (Sempre). */
const threatBoost = (abilities: string[], delta: number): ZoneEffect => ({
  ongoing: (g, self, add) => {
    if (abilities.some((a) => threatRequires(g, self.zone, a))) add(self, delta);
  },
});
/** `delta` to the opposing card (by uid) the owner of `self` gains most from; tried on copies by bestOption. */
const hitByUid = (self: ZoneUnit, delta: number) => (copy: ZoneGame, uid: number) => {
  const t = unitByUid(copy, uid);
  const me = mirror(copy, self);
  if (t && me) changePresence(copy, t, delta, me);
};

export const ZONE_EFFECTS_DELTA_NEUTRALS: ZoneEffects = {
  // ---------------------------------------------------------------- Costo 1

  // Wardmother: looks at the next threat still covered (shown on the player's screen).
  P004: {
    arrive: (g, self) => {
      peekNextThreat(g, self);
    },
  },
  // Ephemeris: if it arrives in turn 6, +2.
  P006: onTurn((t) => t === 6, 2),
  // Nimbus: may move to another district.
  P068: {
    arrive: (g, self) => {
      const zone = bestDistrictFor(g, self, (copy, u, z) => moveUnit(copy, u, z, u.side));
      if (zone !== null) moveUnit(g, self, zone, self.side);
    },
  },
  // Abeyance: next turn, the opponent's cards played here cost 1 more.
  P082: {
    playRule: (g, self, side, zone) => (side !== self.side && zone === self.zone && g.s.turn === self.turn + 1 ? { costDelta: 1 } : null),
  },
  // Glip: +1 for every other card of yours here (at most +2).
  P093: {
    ongoing: (g, self, add) => {
      const n = Math.min(2, friends(g, self).length);
      if (n) add(self, n);
    },
  },
  // Busker: +2 while this district's threat asks for one ability only.
  P123: {
    ongoing: (g, self, add) => {
      const d = g.s.districts[self.zone];
      if (d.revealed && d.threat.abilities.length === 1) add(self, 2);
    },
  },
  // Heading: +2 while this district's threat asks for Tecnologia.
  P134: threatBoost(["TEC"], 2),
  // Custos: looks at the top card of your deck and may put it at the bottom.
  P149: {
    arrive: (g, self) => {
      const st = g.s.sides[self.side];
      const top = st.deck[0];
      seeDeckTop(g, self, 1, true);
      if (!top || st.deck.length < 2) return;
      // A person decides; the bot keeps it unless it cannot be played next turn.
      const bottom = hasDecider(g, self.side)
        ? askChoice(g, self.side, ["bottom"], [{ kind: "deck_bottom", code: top.code }]) === "bottom"
        : top.cost > Math.min(g.s.rules.turns, g.s.turn + 1);
      if (bottom) st.deck = [...st.deck.slice(1), top];
    },
  },
  // Jurat: when an opposing effect takes Presenza from another of your cards here, +1 to itself.
  P151: {
    react: (g, self, ev) => {
      if (ev.type !== "lost" || ev.unit === self || ev.unit.side !== self.side || ev.unit.zone !== self.zone) return;
      if (!ev.source || ev.source.side === self.side || !isInPlay(g, self)) return;
      changePresence(g, self, 1, self);
    },
  },
  // Recusant: +2 while it is your only card here.
  P153: {
    ongoing: (g, self, add) => {
      if (friends(g, self).length === 0) add(self, 2);
    },
  },
  // Periplus: +2 while this district's threat asks for Intelligenza.
  P154: threatBoost(["INT"], 2),
  // Ostinato: at the end of the turn, if you are losing this district, +1 to itself (at most +2).
  P239: {
    endTurn: (g, self) => {
      if ((self.memo.gained ?? 0) >= 2 || gapHere(g, self) <= 0) return;
      if (changePresence(g, self, 1, self) > 0) self.memo.gained = (self.memo.gained ?? 0) + 1;
    },
  },
  // Ortica: -1 to an opposing card here.
  P269: {
    arrive: (g, self) => {
      const hit = hitByUid(self, -1);
      const pick = bestOption(g, self.side, foes(g, self).map((u) => u.uid), hit, true);
      if (pick !== null) hit(g, pick);
    },
  },
  // Timbro: if it arrives in turn 4 or 5, the opponent has -1 Carica in their next turn.
  P367: {
    arrive: (g, self) => {
      if (self.turn === 4 || self.turn === 5) addMark(g, { kind: "charge", side: otherSide(self.side), turn: g.s.turn + 1, delta: -1 });
    },
  },
  // Fatuo: -1 to the next card the opponent plays here.
  P369: {
    arrive: (g, self) => addMark(g, { kind: "next_boost", side: otherSide(self.side), zone: self.zone, delta: -1 }),
  },

  // ---------------------------------------------------------------- Costo 2

  // Ferryman: may move an opposing Costo 1 card from here to another district.
  P010: {
    arrive: (g, self) => {
      const options = movesOut(g, foes(g, self).filter((u) => u.code && u.cost === 1));
      const pick = bestOption(g, self.side, options, (copy, [uid, z]) => void moveByUid(copy, uid, z, self.side));
      if (pick) moveByUid(g, pick[0], pick[1], self.side);
    },
  },
  // Publican: +2 while there are at least one Eroe and one Cattivo here, of any player.
  P017: {
    ongoing: (g, self, add) => {
      const here = unitsIn(g, self.zone);
      if (here.some((u) => u.faction === "heroes") && here.some((u) => u.faction === "villains")) add(self, 2);
    },
  },
  // Warrant: at the end of turn 6, if you are losing this district, +2 to itself.
  P022: {
    endTurn: (g, self) => {
      if (g.s.turn === g.s.rules.turns && gapHere(g, self) > 0) changePresence(g, self, 2, self);
    },
  },
  // Derelict: +1 while this district's threat asks for Tecnologia or Forza.
  P081: threatBoost(["TEC", "FOR"], 1),
  // Blotter: -1 to every opposing Mente-family card here.
  P150: {
    arrive: (g, self) => {
      for (const u of foes(g, self)) if (hasFamily(u, "mind")) changePresence(g, u, -1, self);
    },
  },
  // Depositum: if you have 2 cards or fewer in hand, draws a card.
  P192: {
    arrive: (g, self) => {
      if (g.s.sides[self.side].hand.length <= 2) drawCard(g, self.side);
    },
  },
  // Portineria: the first time an opposing card arrives here, +1 to itself.
  P193: {
    react: (g, self, ev) => {
      if (ev.type !== "arrived" || ev.unit.side === self.side || ev.unit.zone !== self.zone || self.memo.used || !isInPlay(g, self)) return;
      self.memo.used = 1;
      changePresence(g, self, 1, self);
    },
  },
  // Tariffario: if it arrives in turn 3 or 4, +1 Carica next turn.
  P194: {
    arrive: (g, self) => {
      if (self.turn === 3 || self.turn === 4) addMark(g, { kind: "charge", side: self.side, turn: g.s.turn + 1, delta: 1 });
    },
  },
  // Saldatrice: +1 for every other Mestiere-family card of yours here (at most +2).
  P307: {
    ongoing: (g, self, add) => {
      const n = Math.min(2, friends(g, self).filter((u) => hasFamily(u, "craft")).length);
      if (n) add(self, n);
    },
  },
  // Dado: rolls a die: on 4, 5 or 6, +3.
  P308: {
    arrive: (g, self) => {
      if (g.rng() < 0.5) changePresence(g, self, 3, self);
    },
  },
  // Guinzaglio: -1 to every opposing Costo 1 card here.
  P310: {
    arrive: (g, self) => {
      for (const u of foes(g, self)) if (u.code && u.cost === 1) changePresence(g, u, -1, self);
    },
  },
  // Polvere: +2 while you have cards in every district.
  P365: {
    ongoing: (g, self, add) => {
      const mine = unitsOf(g, self.side);
      if (g.s.districts.every((_, z) => mine.some((u) => u.zone === z))) add(self, 2);
    },
  },
  // Arnia: -1 to an opposing card in another district.
  P368: {
    arrive: (g, self) => {
      const options = unitsOf(g, otherSide(self.side)).filter((u) => u.zone !== self.zone).map((u) => u.uid);
      const hit = hitByUid(self, -1);
      const pick = bestOption(g, self.side, options, hit, true);
      if (pick !== null) hit(g, pick);
    },
  },
  // Campana: +1 while this district's threat asks for Energia or Volontà.
  P370: threatBoost(["ENE", "VOL"], 1),

  // ---------------------------------------------------------------- Costo 3

  // Futures: +2 while this district's threat asks for Combattimento.
  P106: threatBoost(["COM"], 2),
  // Higgler: draws a card.
  P152: {
    arrive: (g, self) => void drawCard(g, self.side),
  },
  // Ferraglia: when another card here is eliminated, +2 to itself.
  P240: {
    react: (g, self, ev) => {
      if (ev.type === "eliminated" && ev.unit !== self && ev.zone === self.zone && isInPlay(g, self)) changePresence(g, self, 2, self);
    },
  },
  // Alaggio: may move another Costo 1 or 2 card of yours from another district to this one.
  P241: {
    arrive: (g, self) => {
      const options = unitsOf(g, self.side).filter((u) => u.zone !== self.zone && u.code && u.cost <= 2).map((u) => u.uid);
      const pick = bestOption(g, self.side, options, (copy, uid) => void moveByUid(copy, uid, self.zone, self.side));
      if (pick !== null) moveByUid(g, pick, self.zone, self.side);
    },
  },
  // Guado: +2 while this district's threat asks for Percezione.
  P268: threatBoost(["PER"], 2),
  // Postilla: steals 1 Presenza from an opposing card here.
  P270: {
    arrive: (g, self) => {
      const steal = (copy: ZoneGame, uid: number) => {
        const t = unitByUid(copy, uid);
        const me = mirror(copy, self);
        if (!t || !me) return;
        const taken = -changePresence(copy, t, -1, me);
        if (taken > 0) changePresence(copy, me, taken, me);
      };
      const pick = bestOption(g, self.side, foes(g, self).map((u) => u.uid), steal, true);
      if (pick !== null) steal(g, pick);
    },
  },
  // Brina: +2 while it is the card with the most Presenza here (read without the «Sempre» effects).
  P271: {
    ongoing: (g, self, add) => {
      const mine = basePresence(g, self);
      const top = unitsIn(g, self.zone).every((u) => {
        if (u === self) return true;
        const p = basePresence(g, u);
        return p < mine || (p === mine && u.order > self.order);
      });
      if (top) add(self, 2);
    },
  },
  // Scavalco: the next card you play takes +1.
  P305: {
    arrive: (g, self) => addMark(g, { kind: "next_boost", side: self.side, zone: null, delta: 1 }),
  },
  // Cascata: an opposing effect that takes Presenza from it takes 1 less.
  P306: {
    guardLoss: (_g, self, target, delta, by) => (target === self && by !== null && by !== self.side && delta < 0 ? Math.min(0, delta + 1) : delta),
  },
  // Buttafuori: the opponent cannot play Costo 1 cards here.
  P309: {
    playRule: (_g, self, side, zone, card) => (side !== self.side && zone === self.zone && card.cost === 1 ? { blocked: true } : null),
  },
  // Scheggia: -1 to 2 random opposing cards here.
  P366: {
    arrive: (g, self) => {
      const pool = foes(g, self);
      for (let i = 0; i < 2 && pool.length > 0; i++) {
        const [t] = pool.splice(Math.floor(g.rng() * pool.length), 1);
        changePresence(g, t, -1, self);
      }
    },
  },
};
