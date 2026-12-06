// Modalità a zone (docs/ZONES.md): the effects of the Gamma characters, one per card code.
// The Italian text of each is in zones-cards.ts; the comment repeats it in short.

import { otherSide } from "./match.ts";
import { bestDistrictFor, bestOption, unitByUid } from "./zones-ai.ts";
import {
  addMark,
  addToHand,
  addToken,
  basePresence,
  baseTotal,
  cardOfUnit,
  changePresence,
  computeBoard,
  drawCard,
  eliminate,
  freeSlots,
  hasFamily,
  isInPlay,
  leadsOnBase,
  moveUnit,
  presenceOf,
  putIntoPlay,
  strongest,
  threatRequires,
  unitsIn,
  unitsOf,
  zoneLeaders,
  type ZoneEffects,
  type ZoneGame,
  type ZoneUnit,
} from "./zones.ts";
import { peekNextThreat, seeDeckTop, seeHandCardBy, seeHandCosts, seeRandomHandCards } from "./zones-intel.ts";

const foes = (g: ZoneGame, self: ZoneUnit) => unitsIn(g, self.zone, otherSide(self.side));
const friends = (g: ZoneGame, self: ZoneUnit) => unitsIn(g, self.zone, self.side).filter((u) => u !== self);
const highestCost = (g: ZoneGame, units: ZoneUnit[]) =>
  [...units].sort((x, y) => y.cost - x.cost || presenceOf(g, y) - presenceOf(g, x) || x.order - y.order)[0] ?? null;
/** How far behind `self`'s side is in its district now (negative: ahead). */
const gapHere = (g: ZoneGame, self: ZoneUnit) => {
  const t = computeBoard(g).totals[self.zone];
  return t[otherSide(self.side)] - t[self.side];
};
/** "+N if it arrives in turn…": a lasting boost when `when` holds for the arrival turn. */
const onTurn = (when: (turn: number) => boolean, delta: number) => ({
  arrive: (g: ZoneGame, self: ZoneUnit) => {
    if (when(self.turn)) changePresence(g, self, delta, self);
  },
});
/** "+N if this district's threat asks for one of these abilities" (Sempre). */
const threatBoost = (abilities: string[], delta: number) => ({
  ongoing: (g: ZoneGame, self: ZoneUnit, add: (target: ZoneUnit, delta: number) => void) => {
    if (abilities.some((a) => threatRequires(g, self.zone, a))) add(self, delta);
  },
});
const districtsLedOnBase = (g: ZoneGame, self: ZoneUnit) => g.s.districts.filter((_, z) => leadsOnBase(g, self.side, z)).length;
const otherZones = (g: ZoneGame, self: ZoneUnit) => g.s.districts.map((_, z) => z).filter((z) => z !== self.zone);

export const ZONE_EFFECTS_GAMMA: ZoneEffects = {
  // P025: if it arrives in turn 6, +3.
  P025: onTurn((t) => t === 6, 3),
  // P026: if it arrives in turn 1, +2.
  P026: onTurn((t) => t === 1, 2),
  // P027: +2 while this district's threat asks for Psiche.
  P027: threatBoost(["PSI"], 2),
  // P028: +2 while this district's threat asks for Energia.
  P028: threatBoost(["ENE"], 2),
  // P029: -1 to an opposing Costo 1-2 card here (the strongest).
  P029: {
    arrive: (g, self) => {
      const t = strongest(g, foes(g, self).filter((u) => u.cost >= 1 && u.cost <= 2));
      if (t) changePresence(g, t, -1, self);
    },
  },
  // P030: if it arrives in turn 2, may move to another district.
  P030: {
    arrive: (g, self) => {
      if (self.turn !== 2) return;
      const zone = bestDistrictFor(g, self, (copy, u, z) => moveUnit(copy, u, z, u.side));
      if (zone !== null) moveUnit(g, self, zone, self.side);
    },
  },
  // P031: the opponent has -1 Carica in their next turn.
  P031: {
    arrive: (g, self) => addMark(g, { kind: "charge", side: otherSide(self.side), turn: g.s.turn + 1, delta: -1 }),
  },
  // P032: +2 while this district's threat asks for Magia.
  P032: threatBoost(["MAG"], 2),
  // P033: +3 while this district's threat asks for Energia.
  P033: threatBoost(["ENE"], 3),
  // P034: -1 to the next card the opponent plays here.
  P034: {
    arrive: (g, self) => addMark(g, { kind: "next_boost", side: otherSide(self.side), zone: self.zone, delta: -1 }),
  },
  // P035: the next card you play here takes +2.
  P035: {
    arrive: (g, self) => addMark(g, { kind: "next_boost", side: self.side, zone: self.zone, delta: 2 }),
  },
  // P036: +1 for every other Cattivo of yours here.
  P036: {
    ongoing: (g, self, add) => {
      const n = friends(g, self).filter((u) => u.faction === "villains").length;
      if (n) add(self, n);
    },
  },
  // P037: looks at a random card in the opponent's hand (shown on the player's screen).
  P037: {
    arrive: (g, self) => seeRandomHandCards(g, self, 1),
  },
  // P038: +2 while this district's threat asks for Percezione.
  P038: threatBoost(["PER"], 2),
  // P039: if it arrives in turn 6, +2.
  P039: onTurn((t) => t === 6, 2),
  // P040: if this district's threat asks for Magia or Energia, +2.
  P040: {
    arrive: (g, self) => {
      if (threatRequires(g, self.zone, "MAG") || threatRequires(g, self.zone, "ENE")) changePresence(g, self, 2, self);
    },
  },
  // P069: +4 while this district's threat asks for Energia, -1 while it does not.
  P069: {
    ongoing: (g, self, add) => add(self, threatRequires(g, self.zone, "ENE") ? 4 : -1),
  },
  // P070: looks at the dearest card in the opponent's hand (shown on the player's screen).
  P070: {
    arrive: (g, self) => seeHandCardBy(g, self, (x, y) => y.card.cost + y.costDelta - (x.card.cost + x.costDelta)),
  },
  // P071: eliminates another of your cards here (the weakest) and takes +3.
  P071: {
    arrive: (g, self) => {
      const t = strongest(g, friends(g, self), true);
      if (t && eliminate(g, t, self.side)) changePresence(g, self, 3, self);
    },
  },
  // P072: -2 to an opposing card here (the strongest), then -1 to itself.
  P072: {
    arrive: (g, self) => {
      const t = strongest(g, foes(g, self));
      if (t) changePresence(g, t, -2, self);
      changePresence(g, self, -1, self);
    },
  },
  // P073: the opposing Costo 0-2 cards here have -1.
  P073: {
    ongoing: (g, self, add) => {
      for (const u of foes(g, self)) if (u.cost <= 2) add(u, -1);
    },
  },
  // P085: +1 to each of your Costo 1 cards in play.
  P085: {
    arrive: (g, self) => {
      for (const u of unitsOf(g, self.side)) if (u !== self && u.cost === 1) changePresence(g, u, 1, self);
    },
  },
  // P086: when an opposing card is moved into this district, +2.
  P086: {
    react: (g, self, ev) => {
      if (ev.type !== "moved" || ev.to !== self.zone || ev.unit.side === self.side || !isInPlay(g, self)) return;
      changePresence(g, self, 2, self);
    },
  },
  // P087: +1 for every opposing card here, at most +3.
  P087: {
    ongoing: (g, self, add) => {
      const n = Math.min(3, foes(g, self).length);
      if (n) add(self, n);
    },
  },
  // P088: looks at the next hidden threat (shown on the player's screen).
  P088: {
    arrive: (g, self) => {
      peekNextThreat(g, self);
    },
  },
  // P097: if it arrives in turn 1, +3.
  P097: onTurn((t) => t === 1, 3),
  // P098: takes the written Presenza of another of your cards here, if higher.
  P098: {
    arrive: (g, self) => {
      const best = [...friends(g, self)].filter((u) => u.code).sort((x, y) => y.base - x.base)[0];
      if (best && best.base > self.base) self.base = best.base;
    },
  },
  // P099: +2 while you lead this district.
  P099: {
    ongoing: (g, self, add) => {
      if (leadsOnBase(g, self.side, self.zone)) add(self, 2);
    },
  },
  // P100: if it arrives in turn 5 or 6, +2.
  P100: onTurn((t) => t >= 5, 2),
  // P108: +2 while this district's threat asks for Tecnologia.
  P108: threatBoost(["TEC"], 2),
  // P109: if it arrives in turn 1, 2 or 3, +1.
  P109: onTurn((t) => t <= 3, 1),
  // P110: may move to the district where you have fewest cards.
  P110: {
    arrive: (g, self) => {
      const counts = g.s.districts.map((_, z) => unitsIn(g, z, self.side).length);
      const min = Math.min(...counts);
      if (counts[self.zone] === min) return;
      const zones = otherZones(g, self).filter((z) => counts[z] === min);
      const pick = bestOption(g, self.side, zones, (copy, z) => {
        const u = unitByUid(copy, self.uid);
        if (u) moveUnit(copy, u, z, self.side);
      });
      if (pick !== null) moveUnit(g, self, pick, self.side);
    },
  },
  // P117: if an opposing Costo 5+ card is here, +3.
  P117: {
    arrive: (g, self) => {
      if (foes(g, self).some((u) => u.cost >= 5)) changePresence(g, self, 3, self);
    },
  },
  // P118: the first time an opposing card arrives here, moves to another district with room.
  P118: {
    react: (g, self, ev) => {
      if (ev.type !== "arrived" || ev.unit.side === self.side || ev.unit.zone !== self.zone || self.memo.used || !isInPlay(g, self)) return;
      self.memo.used = 1;
      const zones = otherZones(g, self).filter((z) => freeSlots(g, z, self.side) > 0);
      const pick = bestOption(g, self.side, zones, (copy, z) => {
        const u = unitByUid(copy, self.uid);
        if (u) moveUnit(copy, u, z, self.side);
      }, true);
      if (pick !== null) moveUnit(g, self, pick, self.side);
    },
  },
  // P119: at the end of the turn +1, at most +3 in all.
  P119: {
    endTurn: (g, self) => {
      if ((self.memo.grown ?? 0) < 3) self.memo.grown = (self.memo.grown ?? 0) + changePresence(g, self, 1, self);
    },
  },
  // P126: if it arrives in turn 6, a Vagone (2) here.
  P126: {
    arrive: (g, self) => {
      if (self.turn === 6) addToken(g, self.side, self.zone, "Vagone", 2);
    },
  },
  // P127: +1 for every card of yours already played here.
  P127: {
    arrive: (g, self) => {
      const n = friends(g, self).filter((u) => u.code).length;
      if (n) changePresence(g, self, n, self);
    },
  },
  // P128: looks at 2 random cards in the opponent's hand (shown on the player's screen).
  P128: {
    arrive: (g, self) => seeRandomHandCards(g, self, 2),
  },
  // P136: never loses more than 1 Presenza in all.
  P136: {
    guardLoss: (_g, self, target, delta) => (target === self ? Math.max(delta, -Math.max(0, 1 - (self.memo.lost ?? 0))) : delta),
    react: (_g, self, ev) => {
      if (ev.type === "lost" && ev.unit === self) self.memo.lost = (self.memo.lost ?? 0) + ev.amount;
    },
  },
  // P137: +2 while you have 3 or more cards in hand.
  P137: {
    ongoing: (g, self, add) => {
      if (g.s.sides[self.side].hand.length >= 3) add(self, 2);
    },
  },
  // P138: +2 while this district's threat asks for Percezione or Magia.
  P138: threatBoost(["PER", "MAG"], 2),
  // P158: the opposing Eroe cards here have -1.
  P158: {
    ongoing: (g, self, add) => {
      for (const u of foes(g, self)) if (u.faction === "heroes") add(u, -1);
    },
  },
  // P159: looks at the rarest card in the opponent's hand (shown on the player's screen).
  P159: {
    arrive: (g, self) => seeHandCardBy(g, self, (x, y) => y.card.rarityRank - x.card.rarityRank),
  },
  // P160: +2 while you have at least 2 Mente-family cards in play.
  P160: {
    ongoing: (g, self, add) => {
      if (unitsOf(g, self.side).filter((u) => hasFamily(u, "mind")).length >= 2) add(self, 2);
    },
  },
  // P161: at the end of the turn, +1 if the opponent played a card here this turn.
  P161: {
    react: (g, self, ev) => {
      if (ev.type === "arrived" && ev.unit.side !== self.side && ev.unit.zone === self.zone && isInPlay(g, self)) self.memo.foePlayed = g.s.turn;
    },
    endTurn: (g, self) => {
      const before = self.turn === g.s.turn && foes(g, self).some((u) => u.code && u.turn === g.s.turn && u.order < self.order);
      if (self.memo.foePlayed === g.s.turn || before) changePresence(g, self, 1, self);
    },
  },
  // P162: if it arrives in turn 1, draws a card.
  P162: {
    arrive: (g, self) => {
      if (self.turn === 1) drawCard(g, self.side);
    },
  },
  // P163: if another of your cards was eliminated this match, it comes back into play here.
  P163: {
    arrive: (g, self) => {
      const st = g.s.sides[self.side];
      if (st.eliminated.length === 0 || freeSlots(g, self.zone, self.side) <= 0) return;
      const pick = bestOption(g, self.side, st.eliminated.map((_, i) => i), (copy, i) => {
        const card = cardOfUnit(copy.s.sides[self.side].eliminated[i]);
        if (card) putIntoPlay(copy, self.side, self.zone, card);
      }, true);
      if (pick === null) return;
      const gone = st.eliminated[pick];
      const card = cardOfUnit(gone);
      if (card && putIntoPlay(g, self.side, self.zone, card)) st.eliminated = st.eliminated.filter((u) => u !== gone);
    },
  },
  // P164: looks at the card the opponent drew last (shown on the player's screen).
  P164: {
    // The most recent card in the hand is the last one in (drawn or given back).
    arrive: (g, self) => seeHandCardBy(g, self, (x, y) => y.hid - x.hid),
  },
  // P165: +2 while this district holds cards of all 3 factions (either side).
  P165: {
    ongoing: (g, self, add) => {
      const factions = new Set(unitsIn(g, self.zone).map((u) => u.faction).filter((f) => f));
      if (factions.size >= 3) add(self, 2);
    },
  },
  // P166: +1 for every other Neutrale card here, opposing ones too.
  P166: {
    ongoing: (g, self, add) => {
      const n = unitsIn(g, self.zone).filter((u) => u !== self && u.faction === "neutrals").length;
      if (n) add(self, n);
    },
  },
  // P167: when another card here is eliminated, draws a card.
  P167: {
    react: (g, self, ev) => {
      if (ev.type === "eliminated" && ev.unit !== self && ev.zone === self.zone && isInPlay(g, self)) drawCard(g, self.side);
    },
  },
  // P168: next turn +1 Carica, but you cannot play cards here.
  P168: {
    arrive: (g, self) => {
      addMark(g, { kind: "charge", side: self.side, turn: g.s.turn + 1, delta: 1 });
      addMark(g, { kind: "no_play", side: self.side, zone: self.zone, turn: g.s.turn + 1 });
    },
  },
  // P169: removes every malus from another of your cards here (the most weakened).
  P169: {
    arrive: (g, self) => {
      const t = [...friends(g, self)].filter((u) => u.bonus < 0).sort((x, y) => x.bonus - y.bonus || x.order - y.order)[0];
      if (t) changePresence(g, t, -t.bonus, self);
    },
  },
  // P170: +2 while this district's threat asks for 2 abilities or fewer.
  P170: {
    ongoing: (g, self, add) => {
      const d = g.s.districts[self.zone];
      if (d.revealed && d.threat.abilities.length <= 2) add(self, 2);
    },
  },
  // P198: if it arrives in turn 4, +4.
  P198: onTurn((t) => t === 4, 4),
  // P199: +1 to another Eroe of yours here (the strongest).
  P199: {
    arrive: (g, self) => {
      const t = strongest(g, friends(g, self).filter((u) => u.faction === "heroes"));
      if (t) changePresence(g, t, 1, self);
    },
  },
  // P200: +2 while you have another Corpo-family card here.
  P200: {
    ongoing: (g, self, add) => {
      if (friends(g, self).some((u) => hasFamily(u, "body"))) add(self, 2);
    },
  },
  // P201: next turn the opponent has +1 Carica; +2 to this card.
  P201: {
    arrive: (g, self) => {
      addMark(g, { kind: "charge", side: otherSide(self.side), turn: g.s.turn + 1, delta: 1 });
      changePresence(g, self, 2, self);
    },
  },
  // P202: looks at the top 2 cards of the opponent's deck (shown on the player's screen).
  P202: {
    arrive: (g, self) => seeDeckTop(g, self, 2, false),
  },
  // P203: when the opponent eliminates one of your cards, +2.
  P203: {
    react: (g, self, ev) => {
      if (ev.type !== "eliminated" || ev.unit === self || ev.unit.side !== self.side || ev.by !== otherSide(self.side) || !isInPlay(g, self)) return;
      changePresence(g, self, 2, self);
    },
  },
  // P204: +2 while you are 3 or more points behind here.
  P204: {
    ongoing: (g, self, add) => {
      if (baseTotal(g, self.zone, otherSide(self.side)) - baseTotal(g, self.zone, self.side) >= 3) add(self, 2);
    },
  },
  // P205: +1 to each of your other Corpo-family cards in play.
  P205: {
    ongoing: (g, self, add) => {
      for (const u of unitsOf(g, self.side)) if (u !== self && hasFamily(u, "body")) add(u, 1);
    },
  },
  // P206: if the opponent has more cards here than you, +2.
  P206: {
    arrive: (g, self) => {
      if (foes(g, self).length > unitsIn(g, self.zone, self.side).length) changePresence(g, self, 2, self);
    },
  },
  // P218: +1 while you have at least 2 cards here.
  P218: {
    ongoing: (g, self, add) => {
      if (unitsIn(g, self.zone, self.side).length >= 2) add(self, 1);
    },
  },
  // P219: when one of your cards here is eliminated, +3.
  P219: {
    react: (g, self, ev) => {
      if (ev.type !== "eliminated" || ev.unit === self || ev.unit.side !== self.side || ev.zone !== self.zone || !isInPlay(g, self)) return;
      changePresence(g, self, 3, self);
    },
  },
  // P220: +1 for every stronger opposing card here, at most +3.
  P220: {
    arrive: (g, self) => {
      const board = computeBoard(g);
      const mine = board.presence.get(self.uid) ?? 0;
      const n = foes(g, self).filter((u) => {
        const p = board.presence.get(u.uid) ?? 0;
        return p > mine || (p === mine && u.order < self.order);
      }).length;
      if (n) changePresence(g, self, Math.min(3, n), self);
    },
  },
  // P221: +2; counts as a card of all 4 families.
  P221: {
    arrive: (g, self) => {
      self.allFamilies = true;
      changePresence(g, self, 2, self);
    },
  },
  // P222: +2 while the opponent has an Eroe card here.
  P222: {
    ongoing: (g, self, add) => {
      if (foes(g, self).some((u) => u.faction === "heroes")) add(self, 2);
    },
  },
  // P242: -2 to the opposing card with the highest Costo here.
  P242: {
    arrive: (g, self) => {
      const t = highestCost(g, foes(g, self));
      if (t) changePresence(g, t, -2, self);
    },
  },
  // P243: when one of your cards is eliminated, anywhere, +2.
  P243: {
    react: (g, self, ev) => {
      if (ev.type === "eliminated" && ev.unit !== self && ev.unit.side === self.side && isInPlay(g, self)) changePresence(g, self, 2, self);
    },
  },
  // P244: after arriving, moves to the district with fewest cards.
  P244: {
    arrive: (g, self) => {
      const counts = g.s.districts.map((_, z) => unitsIn(g, z).length);
      const min = Math.min(...counts);
      if (counts[self.zone] === min) return;
      const zones = otherZones(g, self).filter((z) => counts[z] === min && freeSlots(g, z, self.side) > 0);
      const pick = bestOption(g, self.side, zones, (copy, z) => {
        const u = unitByUid(copy, self.uid);
        if (u) moveUnit(copy, u, z, self.side);
      }, true);
      if (pick !== null) moveUnit(g, self, pick, self.side);
    },
  },
  // P245: the opponent cannot move your other cards here.
  P245: {
    guard: (_g, self, action, target, by) =>
      action === "move" && target !== self && target.side === self.side && target.zone === self.zone && by !== null && by !== self.side,
  },
  // P246: looks at the Costo of every card in the opponent's hand (shown on the player's screen).
  P246: {
    arrive: (g, self) => seeHandCosts(g, self),
  },
  // P247: +3 while it is your only card here.
  P247: {
    ongoing: (g, self, add) => {
      if (friends(g, self).length === 0) add(self, 3);
    },
  },
  // P248: looks at the card with the most Presenza in the opponent's hand (shown on the player's screen).
  P248: {
    arrive: (g, self) => seeHandCardBy(g, self, (x, y) => y.card.presence + y.bonus - (x.card.presence + x.bonus)),
  },
  // P249: +2 while this district's threat asks for Forza or Resistenza.
  P249: threatBoost(["FOR", "RES"], 2),
  // P250: at the end of the turn, +1 if you are losing this district by 1 or 2.
  P250: {
    endTurn: (g, self) => {
      const gap = gapHere(g, self);
      if (gap >= 1 && gap <= 2) changePresence(g, self, 1, self);
    },
  },
  // P272: +3 while it is the card with the most Presenza here.
  P272: {
    ongoing: (g, self, add) => {
      const mine = basePresence(g, self);
      const top = unitsIn(g, self.zone).every((u) => {
        if (u === self) return true;
        const p = basePresence(g, u);
        return p < mine || (p === mine && u.order > self.order);
      });
      if (top) add(self, 3);
    },
  },
  // P273: if it is the first card played in this district, +3.
  P273: {
    arrive: (g, self) => {
      const here = unitsIn(g, self.zone).some((u) => u !== self && u.code);
      const gone = [...g.s.sides.a.eliminated, ...g.s.sides.b.eliminated].some((u) => u.zone === self.zone);
      if (!here && !gone) changePresence(g, self, 3, self);
    },
  },
  // P274: +1 for every district you lead.
  P274: {
    ongoing: (g, self, add) => {
      const n = districtsLedOnBase(g, self);
      if (n) add(self, n);
    },
  },
  // P275: if it arrives in turn 6 and you lead another district, +3.
  P275: {
    arrive: (g, self) => {
      if (self.turn !== 6) return;
      if (zoneLeaders(g).some((w, z) => z !== self.zone && w === self.side)) changePresence(g, self, 3, self);
    },
  },
  // P276: at the end of the turn, -1 to a random opposing card here; this card loses 1.
  P276: {
    endTurn: (g, self) => {
      const list = foes(g, self);
      if (list.length) changePresence(g, list[Math.floor(g.rng() * list.length)], -1, self);
      changePresence(g, self, -1, self);
    },
  },
  // P277: +3 while this district's threat asks for Energia, +1 otherwise.
  P277: {
    ongoing: (g, self, add) => add(self, threatRequires(g, self.zone, "ENE") ? 3 : 1),
  },
  // P278: if the opponent has more cards here than you, draws a card.
  P278: {
    arrive: (g, self) => {
      if (foes(g, self).length > unitsIn(g, self.zone, self.side).length) drawCard(g, self.side);
    },
  },
  // P279: a Gemello (2) in another district.
  P279: {
    arrive: (g, self) => {
      const zones = otherZones(g, self).filter((z) => freeSlots(g, z, self.side) > 0);
      const pick = bestOption(g, self.side, zones, (copy, z) => void addToken(copy, self.side, z, "Gemello", 2), true);
      if (pick !== null) addToken(g, self.side, pick, "Gemello", 2);
    },
  },
  // P280: if it arrives in turn 3, +2.
  P280: onTurn((t) => t === 3, 2),
  // P311: stays hidden from the opponent until the end of the turn after it arrives (shown on the player's screen).
  P311: {
    hides: (g, self, unit) => unit === self && g.s.turn <= self.turn + 1,
  },
  // P312: your Costo 1-2 cards here cannot be eliminated.
  P312: {
    guard: (_g, self, action, target) =>
      action === "eliminate" && target.side === self.side && target.zone === self.zone && target.cost >= 1 && target.cost <= 2,
  },
  // P313: at the end of the turn, +1 if you played no card here this turn.
  P313: {
    react: (g, self, ev) => {
      if (ev.type === "arrived" && ev.unit !== self && ev.unit.side === self.side && ev.unit.zone === self.zone && isInPlay(g, self)) self.memo.played = g.s.turn;
    },
    endTurn: (g, self) => {
      if (self.turn !== g.s.turn && self.memo.played !== g.s.turn) changePresence(g, self, 1, self);
    },
  },
  // P314: a Doppio (2) here.
  P314: {
    arrive: (g, self) => void addToken(g, self.side, self.zone, "Doppio", 2),
  },
  // P315: at the end of the turn may move to another district, losing 1.
  P315: {
    endTurn: (g, self) => {
      const zone = bestDistrictFor(g, self, (copy, u, z) => {
        if (moveUnit(copy, u, z, u.side)) changePresence(copy, u, -1, u);
        return true;
      });
      if (zone !== null && moveUnit(g, self, zone, self.side)) changePresence(g, self, -1, self);
    },
  },
  // P316: after arriving may move to any district with room, taking +1.
  P316: {
    arrive: (g, self) => {
      const zone = bestDistrictFor(g, self, (copy, u, z) => {
        if (moveUnit(copy, u, z, u.side)) changePresence(copy, u, 1, u);
        return true;
      });
      if (zone !== null && moveUnit(g, self, zone, self.side)) changePresence(g, self, 1, self);
    },
  },
  // P317: +2 while the opponent has a card with 6 or more here.
  P317: {
    ongoing: (g, self, add) => {
      if (foes(g, self).some((u) => basePresence(g, u) >= 6)) add(self, 2);
    },
  },
  // P318: -2 to an opposing card here (the strongest).
  P318: {
    arrive: (g, self) => {
      const t = strongest(g, foes(g, self));
      if (t) changePresence(g, t, -2, self);
    },
  },
  // P319: +1 to each of your other cards here while you lead this district.
  P319: {
    ongoing: (g, self, add) => {
      if (leadsOnBase(g, self.side, self.zone)) for (const u of friends(g, self)) add(u, 1);
    },
  },
  // P320: if the district was empty when it arrived, +3.
  P320: {
    arrive: (g, self) => {
      if (unitsIn(g, self.zone).every((u) => u === self)) changePresence(g, self, 3, self);
    },
  },
  // P321: +3 while this district is tied without it.
  P321: {
    ongoing: (g, self, add) => {
      const without = baseTotal(g, self.zone, self.side) - Math.max(0, basePresence(g, self));
      if (without === baseTotal(g, self.zone, otherSide(self.side))) add(self, 3);
    },
  },
  // P322: becomes a copy of the written Presenza of an opposing card here (the highest).
  P322: {
    arrive: (g, self) => {
      const t = [...foes(g, self)].sort((x, y) => y.base - x.base || x.order - y.order)[0];
      if (t) self.base = t.base;
    },
  },
  // P323: next turn nobody can play cards here.
  P323: {
    arrive: (g, self) => addMark(g, { kind: "no_play", side: null, zone: self.zone, turn: g.s.turn + 1 }),
  },
  // P324: swaps a card of your hand (the weakest) with a random one of your deck.
  P324: {
    arrive: (g, self) => {
      const st = g.s.sides[self.side];
      if (st.deck.length === 0 || st.hand.length === 0) return;
      const out = [...st.hand].sort((x, y) => x.card.presence + x.bonus - (y.card.presence + y.bonus) || y.card.cost - x.card.cost)[0];
      const i = Math.floor(g.rng() * st.deck.length);
      const incoming = st.deck[i];
      st.hand = st.hand.filter((h) => h !== out);
      st.deck[i] = out.card;
      addToHand(g, self.side, incoming);
    },
  },
  // P325: +1 for every district you lead, at most +2.
  P325: {
    ongoing: (g, self, add) => {
      const n = Math.min(2, districtsLedOnBase(g, self));
      if (n) add(self, n);
    },
  },
  // P326: if the opponent has more cards in play than you, +2.
  P326: {
    arrive: (g, self) => {
      if (unitsOf(g, otherSide(self.side)).length > unitsOf(g, self.side).length) changePresence(g, self, 2, self);
    },
  },
  // P327: moves an opposing Costo 3-or-less card from another district to this one.
  P327: {
    arrive: (g, self) => {
      const options = unitsOf(g, otherSide(self.side)).filter((u) => u.zone !== self.zone && u.cost <= 3).map((u) => u.uid);
      const pick = bestOption(g, self.side, options, (copy, uid) => {
        const u = unitByUid(copy, uid);
        if (u) moveUnit(copy, u, self.zone, self.side);
      }, true);
      const t = pick === null ? null : unitByUid(g, pick);
      if (t) moveUnit(g, t, self.zone, self.side);
    },
  },
};
