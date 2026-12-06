// Modalità a zone (docs/ZONES.md): the effects of the Nuove leve (P371-P411, the Gamma, Beta,
// Alfa and Omega among P352-P411; the Delta's are in zones-effects-delta-*.ts), one per card code. The Italian text of
// each is in zones-cards.ts; the comment repeats it in short.

import { otherSide } from "./match.ts";
import { bestDistrictFor, bestOption, unitByUid } from "./zones-ai.ts";
import {
  addMark,
  addToHand,
  affinityOf,
  basePresence,
  baseTotal,
  cardOfUnit,
  changePresence,
  effectOf,
  eliminate,
  freeSlots,
  hasFamily,
  isActive,
  isInPlay,
  moveUnit,
  presenceOf,
  putIntoPlay,
  returnToHand,
  strongest,
  threatRequires,
  unitsIn,
  unitsOf,
  ZONE_FAMILY_ORDER,
  type ZoneEffects,
  type ZoneGame,
  type ZoneUnit,
} from "./zones.ts";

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
/** A loss caused by an effect of the other side than `self`'s. */
const byOpponent = (self: ZoneUnit, source: ZoneUnit | null) => !!source && source.side !== self.side;
/** Every (unit, other district) pair for moving some units out of their district. */
const movesOut = (g: ZoneGame, units: ZoneUnit[]) => {
  const options: [number, number][] = [];
  for (const u of units) for (const z of otherZones(g, u.zone)) if (freeSlots(g, z, u.side) > 0) options.push([u.uid, z]);
  return options;
};

export const ZONE_EFFECTS_NUOVE_LEVE: ZoneEffects = {
  // ---------------------------------------------------------------- Gamma

  // Treccia: at the end of the turn, +1 to the weakest of your cards here, itself included.
  P371: {
    endTurn: (g, self) => {
      const t = strongest(g, unitsIn(g, self.zone, self.side), true);
      if (t) changePresence(g, t, 1, self);
    },
  },
  // Corallo: +2 while, without it, you would be losing this district.
  P372: {
    ongoing: (g, self, add) => {
      const without = baseTotal(g, self.zone, self.side) - Math.max(0, basePresence(g, self));
      if (baseTotal(g, self.zone, otherSide(self.side)) > without) add(self, 2);
    },
  },
  // Duna: if it is your only card here, +2 and the opponent cannot play cards here next turn.
  P373: {
    arrive: (g, self) => {
      if (friends(g, self).length > 0) return;
      changePresence(g, self, 2, self);
      addMark(g, { kind: "no_play", side: otherSide(self.side), zone: self.zone, turn: g.s.turn + 1 });
    },
  },
  // Spiraglio: a coin flip: heads +3; tails, may move to another district.
  P374: {
    arrive: (g, self) => {
      if (g.rng() < 0.5) {
        changePresence(g, self, 3, self);
        return;
      }
      const zone = bestDistrictFor(g, self, (copy, u, z) => moveUnit(copy, u, z, u.side));
      if (zone !== null) moveUnit(g, self, zone, self.side);
    },
  },
  // Balsamo: +1 to another of your cards here; +3 if it had lost Presenza.
  P375: {
    arrive: (g, self) => {
      const heal = (copy: ZoneGame, uid: number) => {
        const t = unitByUid(copy, uid);
        const me = mirror(copy, self);
        if (t && me) changePresence(copy, t, t.bonus < 0 ? 3 : 1, me);
      };
      const pick = bestOption(g, self.side, friends(g, self).map((u) => u.uid), heal, true);
      if (pick !== null) heal(g, pick);
    },
  },
  // Spugna: when an opposing effect takes Presenza from one of your cards here (itself too), +2.
  P376: {
    react: (g, self, ev) => {
      if (ev.type !== "lost" || ev.unit.side !== self.side || ev.unit.zone !== self.zone || !byOpponent(self, ev.source) || !isInPlay(g, self)) return;
      changePresence(g, self, 2, self);
    },
  },
  // Colata: from the turn after it arrived, +2 and it cannot be moved.
  P377: {
    ongoing: (g, self, add) => {
      if (g.s.turn > self.turn) add(self, 2);
    },
    guard: (g, self, action, target) => action === "move" && target === self && g.s.turn > self.turn,
  },
  // Mastice: +2 while you are 1, 2 or 3 points behind here.
  P378: {
    ongoing: (g, self, add) => {
      const gap = baseTotal(g, self.zone, otherSide(self.side)) - baseTotal(g, self.zone, self.side);
      if (gap >= 1 && gap <= 3) add(self, 2);
    },
  },
  // Mordente: the opposing cards here take no Presenza from the threat.
  P379: {
    ongoing: (g, self, add) => {
      for (const u of foes(g, self)) {
        const a = affinityOf(g, u);
        if (a > 0) add(u, -a);
      }
    },
  },
  // Mimo: +3 while the opponent has a card of its own family here.
  P380: {
    ongoing: (g, self, add) => {
      const family = self.family;
      if (family && foes(g, self).some((u) => hasFamily(u, family))) add(self, 3);
    },
  },
  // Copione: this turn and the next, the cards the opponent plays here do not fire their arrival effect.
  P381: {
    arrive: (g, self) => {
      for (const turn of [g.s.turn, g.s.turn + 1]) {
        addMark(g, { kind: "silence_next", side: otherSide(self.side), zone: self.zone, turn, count: null, arriveOnly: true });
      }
    },
  },
  // Specchio: when an opposing effect takes Presenza from it, it takes it back and may move to another district.
  P382: {
    react: (g, self, ev) => {
      if (ev.type !== "lost" || ev.unit !== self || !byOpponent(self, ev.source) || !isInPlay(g, self)) return;
      changePresence(g, self, ev.amount, self);
      const zone = bestDistrictFor(g, self, (copy, u, z) => moveUnit(copy, u, z, u.side));
      if (zone !== null) moveUnit(g, self, zone, self.side);
    },
  },
  // Miccia: -1 to every opposing card here and to one of your cards here at random, itself included.
  P383: {
    arrive: (g, self) => {
      for (const u of foes(g, self)) changePresence(g, u, -1, self);
      const mine = unitsIn(g, self.zone, self.side);
      if (mine.length) changePresence(g, mine[Math.floor(g.rng() * mine.length)], -1, self);
    },
  },
  // Scavo: at the end of the turn it arrived in, may move to another district.
  P384: {
    endTurn: (g, self) => {
      if (self.turn !== g.s.turn) return;
      const zone = bestDistrictFor(g, self, (copy, u, z) => moveUnit(copy, u, z, u.side));
      if (zone !== null) moveUnit(g, self, zone, self.side);
    },
  },
  // Polizza: +1 to itself and to each of your other cards here with less Presenza than it.
  P385: {
    ongoing: (g, self, add) => {
      const mine = basePresence(g, self);
      add(self, 1);
      for (const u of friends(g, self)) if (basePresence(g, u) < mine) add(u, 1);
    },
  },
  // Clausola: +2 while this district's threat asks for Intelligenza or Volontà.
  P386: {
    ongoing: (g, self, add) => {
      if (threatRequires(g, self.zone, "INT") || threatRequires(g, self.zone, "VOL")) add(self, 2);
    },
  },
  // Pizzica: at the end of the turn, may move an opposing Costo 2-or-less card from here to another district.
  P387: {
    endTurn: (g, self) => {
      const options = movesOut(g, foes(g, self).filter((u) => u.cost <= 2));
      const pick = bestOption(g, self.side, options, (copy, [uid, z]) => void moveByUid(copy, uid, z, self.side));
      if (pick) moveByUid(g, pick[0], pick[1], self.side);
    },
  },

  // ---------------------------------------------------------------- Beta

  // Faldone: may move another of your cards from another district to this one.
  P388: {
    arrive: (g, self) => {
      const options = unitsOf(g, self.side).filter((u) => u.zone !== self.zone).map((u) => u.uid);
      const pick = bestOption(g, self.side, options, (copy, uid) => void moveByUid(copy, uid, self.zone, self.side));
      if (pick !== null) moveByUid(g, pick, self.zone, self.side);
    },
  },
  // Strobo: at the end of the turn, +1 to one of your cards in another district.
  P389: {
    endTurn: (g, self) => {
      const options = unitsOf(g, self.side).filter((u) => u.zone !== self.zone).map((u) => u.uid);
      const boost = (copy: ZoneGame, uid: number) => {
        const t = unitByUid(copy, uid);
        const me = mirror(copy, self);
        if (t && me) changePresence(copy, t, 1, me);
      };
      const pick = bestOption(g, self.side, options, boost, true);
      if (pick !== null) boost(g, pick);
    },
  },
  // Faglia: at the end of the turn, each of your cards here that lost Presenza gets 1 back; if none did, +1 to itself.
  P390: {
    endTurn: (g, self) => {
      const hurt = unitsIn(g, self.zone, self.side).filter((u) => u.bonus < 0);
      if (hurt.length === 0) changePresence(g, self, 1, self);
      for (const u of hurt) changePresence(g, u, 1, self);
    },
  },
  // Cordata: +1 for every different family among your cards in play.
  P391: {
    ongoing: (g, self, add) => {
      const families = new Set<string>();
      for (const u of unitsOf(g, self.side)) {
        if (u.allFamilies) ZONE_FAMILY_ORDER.forEach((f) => families.add(f));
        else if (u.family) families.add(u.family);
      }
      if (families.size) add(self, families.size);
    },
  },
  // Protesi: takes Presenza from the threat also for the required abilities it has below 8.
  P392: {
    ongoing: (g, self, add) => {
      const d = g.s.districts[self.zone];
      if (!d.revealed) return;
      const { perAbility, max } = g.s.rules.affinity;
      const extra = Math.min(max, d.threat.abilities.length * perAbility) - affinityOf(g, self);
      if (extra > 0) add(self, extra);
    },
  },
  // Rapace: -2 to the strongest opposing card in play, in any district.
  P393: {
    arrive: (g, self) => {
      const t = strongest(g, unitsOf(g, otherSide(self.side)));
      if (t) changePresence(g, t, -2, self);
    },
  },
  // Sipario: at the end of the turn it arrived in, may move another of your cards from here to another district.
  P394: {
    endTurn: (g, self) => {
      if (self.turn !== g.s.turn) return;
      const options = movesOut(g, friends(g, self));
      const pick = bestOption(g, self.side, options, (copy, [uid, z]) => void moveByUid(copy, uid, z, self.side));
      if (pick) moveByUid(g, pick[0], pick[1], self.side);
    },
  },
  // Brivido: the opposing cards here with more Presenza than it have -1.
  P395: {
    ongoing: (g, self, add) => {
      const mine = basePresence(g, self);
      for (const u of foes(g, self)) if (basePresence(g, u) > mine) add(u, -1);
    },
  },
  // Sgombero: sends an opposing Costo 3-or-less card here back to the opponent's hand; it will cost 1 more.
  P396: {
    arrive: (g, self) => {
      const options = foes(g, self).filter((u) => u.code && u.cost <= 3).map((u) => u.uid);
      const evict = (copy: ZoneGame, uid: number) => {
        const t = unitByUid(copy, uid);
        if (t) returnToHand(copy, t, 1);
      };
      const pick = bestOption(g, self.side, options, evict, true);
      if (pick !== null) evict(g, pick);
    },
  },
  // Isobara: next turn, the cards the opponent plays here arrive with -1.
  P397: {
    arrive: (g, self) => {
      self.memo.hail = g.s.turn + 1;
    },
    react: (g, self, ev) => {
      if (ev.type !== "arrived" || ev.unit.side === self.side || ev.unit.zone !== self.zone || g.s.turn !== self.memo.hail || !isInPlay(g, self)) return;
      changePresence(g, ev.unit, -1, self);
    },
  },
  // Perizia: +1 for every opposing Costo 3-or-more card here.
  P398: {
    ongoing: (g, self, add) => {
      const n = foes(g, self).filter((u) => u.cost >= 3).length;
      if (n) add(self, n);
    },
  },
  // Mannaro: the first time the opponent plays a card here, -2 to that card and +2 to itself.
  P399: {
    react: (g, self, ev) => {
      if (ev.type !== "arrived" || ev.unit.side === self.side || ev.unit.zone !== self.zone || self.memo.used || !isInPlay(g, self)) return;
      self.memo.used = 1;
      changePresence(g, ev.unit, -2, self);
      changePresence(g, self, 2, self);
    },
  },

  // ---------------------------------------------------------------- Alfa

  // Lavagna: the opposing cards here with less than 5 Presenza count 0 (read without the «Sempre» effects).
  P400: {
    ongoing: (g, self, add) => {
      for (const u of foes(g, self)) {
        const p = basePresence(g, u);
        if (p > 0 && p < 5) add(u, -p);
      }
    },
  },
  // Pertica: +1 for every 3 points of opposing Presenza here.
  P401: {
    ongoing: (g, self, add) => {
      const n = Math.floor(baseTotal(g, self.zone, otherSide(self.side)) / 3);
      if (n) add(self, n);
    },
  },
  // Crogiolo: fuses with another of your cards here: takes its written Presenza, and that card goes back to your hand.
  P402: {
    arrive: (g, self) => {
      if (g.s.sides[self.side].hand.length >= g.s.rules.handLimit) return;
      // The one worth most: the highest written Presenza, then one whose arrival effect can fire again.
      const t = friends(g, self)
        .filter((u) => u.code)
        .sort((x, y) => y.base - x.base || Number(!!(y.effect && g.fx[y.effect]?.arrive)) - Number(!!(x.effect && g.fx[x.effect]?.arrive)) || x.order - y.order)[0];
      if (!t) return;
      const written = t.base;
      if (returnToHand(g, t)) changePresence(g, self, written, self);
    },
  },
  // Pastore: at the end of the turn, may move an opposing card from here to another district; at most 3 times.
  P403: {
    endTurn: (g, self) => {
      if ((self.memo.moves ?? 0) >= 3) return;
      const options = movesOut(g, foes(g, self));
      const pick = bestOption(g, self.side, options, (copy, [uid, z]) => void moveByUid(copy, uid, z, self.side));
      if (pick && moveByUid(g, pick[0], pick[1], self.side)) self.memo.moves = (self.memo.moves ?? 0) + 1;
    },
  },
  // Comparsa: steals 1 Presenza from every other card here, yours too.
  P404: {
    arrive: (g, self) => {
      let taken = 0;
      for (const u of unitsIn(g, self.zone)) if (u !== self) taken -= changePresence(g, u, -1, self);
      if (taken > 0) changePresence(g, self, taken, self);
    },
  },
  // Mattone: eliminates an opposing card here with Presenza no higher than this district's threat level.
  P405: {
    arrive: (g, self) => {
      const d = g.s.districts[self.zone];
      if (!d.revealed) return;
      const t = strongest(g, foes(g, self).filter((u) => presenceOf(g, u) <= d.threat.level));
      if (t) eliminate(g, t, self.side);
    },
  },
  // Rischio: looks at the top 3 of your deck: one goes to your hand, the others to the bottom.
  P406: {
    arrive: (g, self) => {
      const st = g.s.sides[self.side];
      const top = st.deck.slice(0, 3);
      if (top.length === 0 || st.hand.length >= g.s.rules.handLimit) return;
      // The strongest card playable next turn, else the cheapest.
      const charge = Math.min(g.s.rules.turns, g.s.turn + 1);
      const playable = top.filter((c) => c.cost <= charge).sort((x, y) => y.presence - x.presence);
      const pick = playable[0] ?? [...top].sort((x, y) => x.cost - y.cost)[0];
      st.deck = [...st.deck.slice(3), ...top.filter((c) => c !== pick)];
      addToHand(g, self.side, pick);
    },
  },
  // Malocchio: -2 to the strongest opposing card here and to the next card the opponent plays.
  P407: {
    arrive: (g, self) => {
      const t = strongest(g, foes(g, self));
      if (t) changePresence(g, t, -2, self);
      addMark(g, { kind: "next_boost", side: otherSide(self.side), zone: null, delta: -2 });
    },
  },

  // ---------------------------------------------------------------- Omega

  // Basalto: the opposing cards here are worth only their written Presenza: no threat, no bonus.
  P408: {
    ongoing: (g, self, add) => {
      for (const u of foes(g, self)) {
        if (effectOf(g, u)?.fixed) continue;
        const gain = affinityOf(g, u) + Math.max(0, u.bonus);
        if (gain > 0) add(u, -gain);
      }
    },
  },
  // Ricambio: at the end of the turn takes back the Presenza it lost; when eliminated, back in play in another district with +2.
  P409: {
    endTurn: (g, self) => {
      if (self.bonus < 0) changePresence(g, self, -self.bonus, self);
    },
    react: (g, self, ev) => {
      if (ev.type !== "eliminated" || ev.unit !== self) return;
      const card = cardOfUnit(self);
      const zones = otherZones(g, ev.zone).filter((z) => freeSlots(g, z, self.side) > 0);
      if (!card || zones.length === 0) return;
      const zone = bestOption(g, self.side, zones, (copy, z) => void putIntoPlay(copy, self.side, z, card, 2), true);
      if (zone === null || !putIntoPlay(g, self.side, zone, card, 2)) return;
      const st = g.s.sides[self.side];
      st.eliminated = st.eliminated.filter((u) => u !== self);
    },
  },
  // Moviola: at the end of the turn it arrived in, the opponent's last card played this turn goes back to their hand.
  P410: {
    endTurn: (g, self) => {
      if (self.turn !== g.s.turn) return;
      const last = unitsOf(g, otherSide(self.side))
        .filter((u) => u.code && u.turn === g.s.turn)
        .sort((x, y) => y.order - x.order)[0];
      if (last) returnToHand(g, last);
    },
  },
  // Sonnambula: the arrival effects of your cards played here after it fire twice.
  P411: {
    react: (g, self, ev) => {
      if (!isInPlay(g, self) || ev.unit === self || ev.unit.side !== self.side) return;
      const key = `d${ev.unit.uid}`;
      if (ev.type === "arrived" && ev.unit.zone === self.zone) {
        self.memo[key] = 1;
      } else if (ev.type === "arrive_effect" && self.memo[key]) {
        delete self.memo[key];
        const code = ev.unit.effect;
        if (code && isInPlay(g, ev.unit) && isActive(g, ev.unit)) g.fx[code]?.arrive?.(g, ev.unit);
      }
    },
  },
};
