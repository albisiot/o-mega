// Modalità a zone (docs/ZONES.md): the simple effects of the Delta Eroi (decision of 6 December
// 2026: the Delta get a small effect and a little less Presenza). One per card code; each is
// worth less than a typical Gamma effect of the same Costo. The Italian text of each is in
// zones-cards.ts; the comment repeats it in short.

import { otherSide } from "./match.ts";
import { bestDistrictFor, bestOption, unitByUid } from "./zones-ai.ts";
import {
  addMark,
  changePresence,
  computeBoard,
  drawCard,
  freeSlots,
  isInPlay,
  moveUnit,
  strongest,
  threatRequires,
  unitsIn,
  unitsOf,
  type ZoneEffect,
  type ZoneEffects,
  type ZoneGame,
  type ZoneUnit,
} from "./zones.ts";
import { peekNextThreat, seeRandomHandCards } from "./zones-intel.ts";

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
/** A loss caused by an effect of the other side than `self`'s. */
const byOpponent = (self: ZoneUnit, source: ZoneUnit | null) => !!source && source.side !== self.side;
/** "If it arrives in turn…: +N". */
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
/** `delta` to one of `units` (yours or opposing): the one that helps `self`'s side most. */
const boostOne = (g: ZoneGame, self: ZoneUnit, units: ZoneUnit[], delta: number) => {
  const boost = (copy: ZoneGame, uid: number) => {
    const t = unitByUid(copy, uid);
    const me = mirror(copy, self);
    if (t && me) changePresence(copy, t, delta, me);
  };
  const pick = bestOption(g, self.side, units.map((u) => u.uid), boost, true);
  if (pick !== null) boost(g, pick);
};
/** Moves the unit itself to the district where it does most good, if any. */
const moveSelf = (g: ZoneGame, self: ZoneUnit): boolean => {
  const zone = bestDistrictFor(g, self, (copy, u, z) => moveUnit(copy, u, z, u.side));
  return zone !== null && moveUnit(g, self, zone, self.side);
};
/** Pulls into `self`'s district one of `units` (from other districts), moved by `self`'s side. */
const pullHere = (g: ZoneGame, self: ZoneUnit, units: ZoneUnit[]) => {
  const options = units.filter((u) => u.zone !== self.zone).map((u) => u.uid);
  const pick = bestOption(g, self.side, options, (copy, uid) => void moveByUid(copy, uid, self.zone, self.side));
  if (pick !== null) moveByUid(g, pick, self.zone, self.side);
};
/** Moves out of `self`'s district one of `units`, if it helps `self`'s side. */
const pushOut = (g: ZoneGame, self: ZoneUnit, units: ZoneUnit[]) => {
  const pick = bestOption(g, self.side, movesOut(g, units), (copy, [uid, z]) => void moveByUid(copy, uid, z, self.side));
  if (pick) moveByUid(g, pick[0], pick[1], self.side);
};

export const ZONE_EFFECTS_DELTA_HEROES: ZoneEffects = {
  // ---------------------------------------------------------------- Costo 1

  // Kelvin: +1 while this district's threat asks for Intelligenza.
  P003: threatBoost(["INT"], 1),
  // Suture: +1 to each of your other cards here, -1 to itself.
  P015: {
    arrive: (g, self) => {
      for (const u of friends(g, self)) changePresence(g, u, 1, self);
      changePresence(g, self, -1, self);
    },
  },
  // Hornbook: looks at a random card in the opponent's hand (shown on the player's screen).
  P018: {
    arrive: (g, self) => seeRandomHandCards(g, self, 1),
  },
  // Longwave: +1 to one of your cards in another district.
  P020: {
    arrive: (g, self) => boostOne(g, self, unitsOf(g, self.side).filter((u) => u.zone !== self.zone), 1),
  },
  // Nadir: +1 while this district's threat asks for Velocità.
  P061: threatBoost(["VEL"], 1),
  // Tether: may pull here another of your Costo 1-or-2 cards from another district.
  P064: {
    arrive: (g, self) => pullHere(g, self, unitsOf(g, self.side).filter((u) => u !== self && u.cost >= 1 && u.cost <= 2)),
  },
  // Dosimeter: if it arrives in turn 6, +2.
  P144: onTurn((t) => t === 6, 2),
  // Febrifuge: at the end of the turn after it arrived, +1 to another of your cards here.
  P189: {
    endTurn: (g, self) => {
      if (g.s.turn === self.turn + 1) boostOne(g, self, friends(g, self), 1);
    },
  },
  // Signifer: the next card you play here takes +1.
  P190: {
    arrive: (g, self) => addMark(g, { kind: "next_boost", side: self.side, zone: self.zone, delta: 1 }),
  },
  // Aliante: +1 while this district's threat asks for Percezione.
  P295: threatBoost(["PER"], 1),
  // Radice: +1 while this district's threat asks for Magia.
  P352: threatBoost(["MAG"], 1),
  // Diapason: +1 for every opposing card here, at most +2.
  P356: {
    arrive: (g, self) => {
      const n = Math.min(2, foes(g, self).length);
      if (n) changePresence(g, self, n, self);
    },
  },

  // ---------------------------------------------------------------- Costo 2

  // Dogwatch: if it arrives in turn 5 or 6, +1.
  P009: onTurn((t) => t >= 5, 1),
  // Vigil: if it arrives in a district you are losing, +2.
  P012: {
    arrive: (g, self) => {
      const board = computeBoard(g);
      const t = board.totals[self.zone];
      const mine = t[self.side] - (board.presence.get(self.uid) ?? 0);
      if (t[otherSide(self.side)] > mine) changePresence(g, self, 2, self);
    },
  },
  // Ignifuge: if it arrives in turn 2, +1.
  P023: onTurn((t) => t === 2, 1),
  // Azimuth: may pull here an opposing Costo 1 card from another district.
  P063: {
    arrive: (g, self) => pullHere(g, self, unitsOf(g, otherSide(self.side)).filter((u) => u.cost === 1)),
  },
  // Censor: -1 to every opposing Costo 4-or-more card here.
  P094: {
    ongoing: (g, self, add) => {
      for (const u of foes(g, self)) if (u.cost >= 4) add(u, -1);
    },
  },
  // Raster: -1 to an opposing card here.
  P095: {
    arrive: (g, self) => {
      boostOne(g, self, foes(g, self), -1);
    },
  },
  // Maroon: +2 while it is your only card here.
  P105: {
    ongoing: (g, self, add) => {
      if (friends(g, self).length === 0) add(self, 2);
    },
  },
  // Bascule: next turn, the opposing cards cost 1 more in this district.
  P133: {
    arrive: (g, self) => {
      self.memo.toll = g.s.turn + 1;
    },
    playRule: (g, self, side, zone) => (side !== self.side && zone === self.zone && g.s.turn === self.memo.toll ? { costDelta: 1 } : null),
  },
  // Undercroft: +2 while you have fewer cards here than the opponent.
  P145: {
    ongoing: (g, self, add) => {
      if (unitsIn(g, self.zone, self.side).length < foes(g, self).length) add(self, 2);
    },
  },
  // Ropework: +2 while you have at least 3 cards here.
  P146: {
    ongoing: (g, self, add) => {
      if (unitsIn(g, self.zone, self.side).length >= 3) add(self, 2);
    },
  },
  // Isonomy: +2 while you have as many cards here as the opponent.
  P147: {
    ongoing: (g, self, add) => {
      if (unitsIn(g, self.zone, self.side).length === foes(g, self).length) add(self, 2);
    },
  },
  // Ultravires: -1 to the last card the opponent played here.
  P148: {
    arrive: (g, self) => {
      const last = foes(g, self)
        .filter((u) => u.code)
        .sort((x, y) => y.order - x.order)[0];
      if (last) changePresence(g, last, -1, self);
    },
  },
  // Strata: looks at the next threat still face down (shown on the player's screen).
  P188: {
    arrive: (g, self) => {
      peekNextThreat(g, self);
    },
  },
  // Diaria: if you have 2 cards in hand or fewer, draws a card.
  P191: {
    arrive: (g, self) => {
      if (g.s.sides[self.side].hand.length <= 2) drawCard(g, self.side);
    },
  },
  // Patella: may move another of your cards from here to another district.
  P234: {
    arrive: (g, self) => pushOut(g, self, friends(g, self)),
  },
  // Stoppia: if it arrives in turn 2, draws a card.
  P262: {
    arrive: (g, self) => {
      if (self.turn === 2) drawCard(g, self.side);
    },
  },
  // Acuto: -1 to the strongest opposing card here.
  P296: {
    arrive: (g, self) => {
      const t = strongest(g, foes(g, self));
      if (t) changePresence(g, t, -1, self);
    },
  },
  // Fionda: the next card the opponent plays here takes -1.
  P353: {
    arrive: (g, self) => addMark(g, { kind: "next_boost", side: otherSide(self.side), zone: self.zone, delta: -1 }),
  },
  // Botto: -1 to every other card here, yours too.
  P355: {
    arrive: (g, self) => {
      for (const u of unitsIn(g, self.zone)) if (u !== self) changePresence(g, u, -1, self);
    },
  },

  // ---------------------------------------------------------------- Costo 3

  // Gantry: +2 while this district's threat asks for Forza.
  P001: threatBoost(["FOR"], 2),
  // Macadam: after arriving may move to another district, losing 1.
  P007: {
    arrive: (g, self) => {
      const zone = bestDistrictFor(g, self, (copy, u, z) => {
        if (moveUnit(copy, u, z, u.side)) changePresence(copy, u, -1, u);
        return true;
      });
      if (zone !== null && moveUnit(g, self, zone, self.side)) changePresence(g, self, -1, self);
    },
  },
  // Hawser: the first time the opponent plays a card here, +2.
  P013: {
    react: (g, self, ev) => {
      if (ev.type !== "arrived" || ev.unit.side === self.side || ev.unit.zone !== self.zone || self.memo.used || !isInPlay(g, self)) return;
      self.memo.used = 1;
      changePresence(g, self, 2, self);
    },
  },
  // Headway: +2 while this district's threat asks for Velocità.
  P062: threatBoost(["VEL"], 2),
  // Cicatrix: whenever an opposing effect takes Presenza from it, it gets it back at the end of the turn.
  P083: {
    react: (g, self, ev) => {
      if (ev.type !== "lost" || ev.unit !== self || !byOpponent(self, ev.source) || !isInPlay(g, self)) return;
      self.memo.lost = (self.memo.lost ?? 0) + ev.amount;
    },
    endTurn: (g, self) => {
      const lost = self.memo.lost ?? 0;
      if (lost <= 0) return;
      self.memo.lost = 0;
      changePresence(g, self, lost, self);
    },
  },
  // Impound: may move an opposing Costo 1 card from here to another district.
  P124: {
    arrive: (g, self) => pushOut(g, self, foes(g, self).filter((u) => u.cost === 1)),
  },
  // Abdicant: if there is no opposing card here when it arrives, +2.
  P143: {
    arrive: (g, self) => {
      if (foes(g, self).length === 0) changePresence(g, self, 2, self);
    },
  },
  // Calafato: +2 while this district's threat asks for Tecnologia.
  P232: threatBoost(["TEC"], 2),
  // Raffica: -1 to every opposing Costo 2-or-less card here.
  P233: {
    arrive: (g, self) => {
      for (const u of foes(g, self)) if (u.cost <= 2) changePresence(g, u, -1, self);
    },
  },
  // Torrione: +2 while this district's threat asks for Resistenza.
  P263: threatBoost(["RES"], 2),
  // Muschio: +2 while this district's threat asks for Percezione or Furtività.
  P264: threatBoost(["PER", "FUR"], 2),
  // Volata: if it arrives in turn 3, +1 Carica next turn.
  P292: {
    arrive: (g, self) => {
      if (self.turn === 3) addMark(g, { kind: "charge", side: self.side, turn: g.s.turn + 1, delta: 1 });
    },
  },
  // Ventosa: at the end of the turn it arrived in, may move to another district.
  P293: {
    endTurn: (g, self) => {
      if (self.turn === g.s.turn) moveSelf(g, self);
    },
  },
  // Trasloco: +2 while this district's threat asks for Forza or Resistenza.
  P294: threatBoost(["FOR", "RES"], 2),
  // Tensione: -2 to an opposing card here with Tecnologia 8 or more (the strongest).
  P297: {
    arrive: (g, self) => {
      const t = strongest(g, foes(g, self).filter((u) => (u.stats?.TEC ?? 0) >= 8));
      if (t) changePresence(g, t, -2, self);
    },
  },
  // Molla: once per match, at the end of a turn, may move to another district.
  P298: {
    endTurn: (g, self) => {
      if (!self.memo.jumped && moveSelf(g, self)) self.memo.jumped = 1;
    },
  },
  // Impasto: at the end of the turn after it arrived, +2.
  P354: {
    endTurn: (g, self) => {
      if (g.s.turn === self.turn + 1) changePresence(g, self, 2, self);
    },
  },
  // Idrante: -1 to the 2 strongest opposing cards here.
  P357: {
    arrive: (g, self) => {
      const first = strongest(g, foes(g, self));
      const second = first ? strongest(g, foes(g, self).filter((u) => u !== first)) : null;
      for (const t of [first, second]) if (t) changePresence(g, t, -1, self);
    },
  },
  // Calce: +2 to another of your cards here.
  P358: {
    arrive: (g, self) => boostOne(g, self, friends(g, self), 2),
  },
};
