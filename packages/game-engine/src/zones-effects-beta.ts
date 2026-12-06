// Modalità a zone (docs/ZONES.md): the effects of the Beta characters, one per card code.
// The Italian text of each is in zones-cards.ts; the comment repeats it in short.

import { otherSide } from "./match.ts";
import { bestDistrictFor, bestOption, unitByUid } from "./zones-ai.ts";
import { ZONE_CARD_PROPOSALS } from "./zones-cards.ts";
import {
  addMark,
  addToHand,
  addToken,
  canMoveTo,
  cardOfUnit,
  changePresence,
  computeBoard,
  eliminate,
  emit,
  familyOfStats,
  freeSlots,
  hasFamily,
  isInPlay,
  isZoneGameOver,
  log,
  moveUnit,
  returnToHand,
  silence,
  strongest,
  unitsIn,
  unitsOf,
  zoneLeaders,
  ZONE_FAMILY_ORDER,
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
/** The families among some units (a Normal counts as all four). */
const familiesOf = (units: ZoneUnit[]) => {
  const set = new Set<string>();
  for (const u of units) {
    if (u.allFamilies) ZONE_FAMILY_ORDER.forEach((f) => set.add(f));
    else if (u.family) set.add(u.family);
  }
  return set;
};
/** A «Sempre» card: its effect is written as an ongoing one (or built as one in the EDITOR). */
const isAlways = (g: ZoneGame, u: ZoneUnit) => {
  if (!u.effect) return false;
  const moment = g.fx[u.effect]?.moment;
  return moment ? moment === "ongoing" : ZONE_CARD_PROPOSALS[u.effect]?.when === "ongoing";
};
const threatHere = (g: ZoneGame, self: ZoneUnit) => g.s.districts[self.zone].threat;
/** Moves the unit `uid` of a game (or a copy) to `zone`, for side `by`. */
const moveByUid = (copy: ZoneGame, uid: number, zone: number, by: ZoneUnit["side"]) => {
  const u = unitByUid(copy, uid);
  return !!u && moveUnit(copy, u, zone, by);
};

/** Antidoto: silences the opposing «Sempre» cards in its district, and frees those that left. */
function antidoteSync(g: ZoneGame, self: ZoneUnit, release = false): void {
  for (const key of Object.keys(self.memo)) {
    if (!key.startsWith("s")) continue;
    const u = unitByUid(g, Number(key.slice(1)));
    if (!u) {
      delete self.memo[key];
    } else if (release || !isInPlay(g, self) || u.zone !== self.zone) {
      u.silenced = false;
      delete self.memo[key];
    }
  }
  if (release || !isInPlay(g, self)) return;
  for (const u of foes(g, self)) {
    if (isAlways(g, u) && !u.silenced) {
      silence(g, u);
      self.memo[`s${u.uid}`] = 1;
    }
  }
}

export const ZONE_EFFECTS_BETA: ZoneEffects = {
  // Gavel: if it arrives in turn 5 or 6, +3.
  P041: {
    arrive: (g, self) => {
      if (self.turn >= 5) changePresence(g, self, 3, self);
    },
  },
  // Postmark: if it arrives in turn 3 (the first possible), may move another of your cards here.
  P042: {
    arrive: (g, self) => {
      if (self.turn !== 3) return;
      const options = unitsOf(g, self.side).filter((u) => u.zone !== self.zone).map((u) => u.uid);
      const pick = bestOption(g, self.side, options, (copy, uid) => void moveByUid(copy, uid, self.zone, self.side));
      if (pick !== null) moveByUid(g, pick, self.zone, self.side);
    },
  },
  // Fathom: if this district's threat requires a single ability, +3.
  P043: {
    arrive: (g, self) => {
      if (threatHere(g, self).abilities.length === 1) changePresence(g, self, 3, self);
    },
  },
  // Kiln: +1 to each of your Potere-family cards here.
  P044: {
    ongoing: (g, self, add) => {
      for (const u of unitsIn(g, self.zone, self.side)) if (hasFamily(u, "power")) add(u, 1);
    },
  },
  // Apostate: if you already have 2 or more cards here, +3.
  P045: {
    arrive: (g, self) => {
      if (friends(g, self).length >= 2) changePresence(g, self, 3, self);
    },
  },
  // Larceny: takes 2 from an opposing card here and gives them to one of your cards in another district.
  P046: {
    arrive: (g, self) => {
      const mates: (number | null)[] = unitsOf(g, self.side).filter((u) => u.zone !== self.zone).map((u) => u.uid);
      if (mates.length === 0) mates.push(null);
      const options: [number, number | null][] = [];
      for (const f of foes(g, self)) for (const m of mates) options.push([f.uid, m]);
      const steal = (copy: ZoneGame, [fu, mu]: [number, number | null]) => {
        const f = unitByUid(copy, fu);
        if (!f) return;
        const src = mirror(copy, self);
        const taken = -changePresence(copy, f, -2, src);
        const m = mu === null ? null : unitByUid(copy, mu);
        if (m && taken > 0) changePresence(copy, m, taken, src);
      };
      const pick = bestOption(g, self.side, options, steal, true);
      if (pick) steal(g, pick);
    },
  },
  // Actuary: looks at 2 random cards in the opponent's hand (shown on the player's screen).
  P047: {
    arrive: (g, self) => seeRandomHandCards(g, self, 2),
  },
  // Hapax: +2 while this district's threat requires 3 abilities or fewer.
  P048: {
    ongoing: (g, self, add) => {
      if (threatHere(g, self).abilities.length <= 3) add(self, 2);
    },
  },
  // Blackbody: the opposing Costo 1 cards here have -1.
  P049: {
    ongoing: (g, self, add) => {
      for (const u of foes(g, self)) if (u.cost === 1) add(u, -1);
    },
  },
  // Parley: may move an opposing Costo 2-or-less card from here to another district.
  P050: {
    arrive: (g, self) => {
      const options: [number, number][] = [];
      for (const u of foes(g, self)) if (u.cost <= 2) for (const z of otherZones(g, self.zone)) options.push([u.uid, z]);
      const pick = bestOption(g, self.side, options, (copy, [uid, z]) => void moveByUid(copy, uid, z, self.side));
      if (pick) moveByUid(g, pick[0], pick[1], self.side);
    },
  },
  // Tempestas: after arriving, may move itself to another district.
  P074: {
    arrive: (g, self) => {
      const zone = bestDistrictFor(g, self, (copy, u, z) => moveUnit(copy, u, z, u.side));
      if (zone !== null) moveUnit(g, self, zone, self.side);
    },
  },
  // Truss: cannot be moved.
  P075: {
    guard: (_g, self, action, target) => action === "move" && target === self,
  },
  // Errata: when the opponent plays a Costo 4+ card here, -2 to it.
  P076: {
    react: (g, self, ev) => {
      if (ev.type !== "arrived" || ev.unit.side === self.side || ev.unit.zone !== self.zone || !isInPlay(g, self)) return;
      if (ev.unit.cost >= 4) changePresence(g, ev.unit, -2, self);
    },
  },
  // Dredge: if your cards here cover 3 different families, +3.
  P077: {
    arrive: (g, self) => {
      if (familiesOf(unitsIn(g, self.zone, self.side)).size >= 3) changePresence(g, self, 3, self);
    },
  },
  // Polifemo: +1 to each of your other Corpo-family cards here.
  P089: {
    ongoing: (g, self, add) => {
      for (const u of friends(g, self)) if (hasFamily(u, "body")) add(u, 1);
    },
  },
  // Lamprey: at the end of the turn, -1 to an opposing card here and +1 to itself.
  P090: {
    endTurn: (g, self) => {
      const options = foes(g, self).map((u) => u.uid);
      const drain = (copy: ZoneGame, uid: number) => {
        const t = unitByUid(copy, uid);
        const me = mirror(copy, self);
        if (!t || !me) return;
        changePresence(copy, t, -1, me);
        changePresence(copy, me, 1, me);
      };
      const pick = bestOption(g, self.side, options, drain, true);
      if (pick !== null) drain(g, pick);
    },
  },
  // Carillon: cannot be eliminated.
  P101: {
    guard: (_g, self, action, target) => action === "eliminate" && target === self,
  },
  // Regina Ix: +1 to each of your other Mente-family cards here.
  P102: {
    ongoing: (g, self, add) => {
      for (const u of friends(g, self)) if (hasFamily(u, "mind")) add(u, 1);
    },
  },
  // Antiphon: when another of your cards here runs its arrival effect, +1.
  P111: {
    react: (g, self, ev) => {
      if (ev.type !== "arrive_effect" || ev.unit === self || ev.unit.side !== self.side || ev.unit.zone !== self.zone || !isInPlay(g, self)) return;
      changePresence(g, self, 1, self);
    },
  },
  // Plinth: if it arrives in turn 6, your cards here cannot be moved or eliminated.
  P112: {
    arrive: (_g, self) => {
      if (self.turn === 6) self.memo.locked = 1;
    },
    guard: (_g, self, _action, target) => !!self.memo.locked && target.side === self.side && target.zone === self.zone,
  },
  // Codicil: the next card the opponent plays here loses its effect.
  P115: {
    arrive: (g, self) => addMark(g, { kind: "silence_next", side: otherSide(self.side), zone: self.zone, turn: null, count: 1 }),
  },
  // Attainder: an opposing «Sempre» card here stops working.
  P116: {
    arrive: (g, self) => {
      const options = foes(g, self).filter((u) => isAlways(g, u) && !u.silenced).map((u) => u.uid);
      const pick = bestOption(g, self.side, options, (copy, uid) => {
        const u = unitByUid(copy, uid);
        if (u) silence(copy, u);
      }, true);
      const t = pick === null ? null : unitByUid(g, pick);
      if (t) silence(g, t);
    },
  },
  // Xenolith: at the end of the turn, +1.
  P120: {
    endTurn: (g, self) => void changePresence(g, self, 1, self),
  },
  // Bubalus: if it arrives in turn 4, +3.
  P129: {
    arrive: (g, self) => {
      if (self.turn === 4) changePresence(g, self, 3, self);
    },
  },
  // Gauger: the opposing cards cost 1 more here.
  P130: {
    playRule: (_g, self, side, zone) => (side !== self.side && zone === self.zone ? { costDelta: 1 } : null),
  },
  // Herma: when an opposing card here is eliminated, +2.
  P139: {
    react: (g, self, ev) => {
      if (ev.type === "eliminated" && ev.unit.side !== self.side && ev.zone === self.zone && isInPlay(g, self)) changePresence(g, self, 2, self);
    },
  },
  // Vulnerary: if it arrives in turn 6, +4.
  P140: {
    arrive: (g, self) => {
      if (self.turn === 6) changePresence(g, self, 4, self);
    },
  },
  // Leeward: your other cards here cannot be eliminated.
  P171: {
    guard: (_g, self, action, target) => action === "eliminate" && target !== self && target.side === self.side && target.zone === self.zone,
  },
  // Portitor: takes another of your cards here back to hand (one with an arrival effect if it can).
  P172: {
    arrive: (g, self) => {
      const cards = friends(g, self).filter((u) => u.code);
      const replayable = cards.filter((u) => u.effect && g.fx[u.effect]?.arrive);
      const options = (replayable.length ? replayable : cards).map((u) => u.uid);
      const pick = bestOption(g, self.side, options, (copy, uid) => {
        const u = unitByUid(copy, uid);
        if (u) returnToHand(copy, u);
      }, true);
      const t = pick === null ? null : unitByUid(g, pick);
      if (t) returnToHand(g, t);
    },
  },
  // Sanctuary: with 3 or more of your cards here, +1 to each.
  P173: {
    ongoing: (g, self, add) => {
      const mine = unitsIn(g, self.zone, self.side);
      if (mine.length >= 3) for (const u of mine) add(u, 1);
    },
  },
  // Noophage: -1 to every opposing Mente-family card here.
  P174: {
    arrive: (g, self) => {
      for (const u of foes(g, self)) if (hasFamily(u, "mind")) changePresence(g, u, -1, self);
    },
  },
  // Eudaemon: moves another card from here, yours or the opponent's, to another district.
  P175: {
    arrive: (g, self) => {
      const options: [number, number][] = [];
      for (const u of unitsIn(g, self.zone)) if (u !== self) for (const z of otherZones(g, self.zone)) options.push([u.uid, z]);
      const pick = bestOption(g, self.side, options, (copy, [uid, z]) => void moveByUid(copy, uid, z, self.side), true);
      if (pick) moveByUid(g, pick[0], pick[1], self.side);
    },
  },
  // Hospes: an Ospite (2) on the opponent's side here, taking one of their places.
  P176: {
    arrive: (g, self) => void addToken(g, otherSide(self.side), self.zone, "Ospite", 2),
  },
  // Holloway: at the end of the turn moves to the next district, if there is room (no wrap round).
  P177: {
    endTurn: (g, self) => {
      const next = self.zone + 1;
      if (next < g.s.districts.length) moveUnit(g, self, next, self.side);
    },
  },
  // Clepsydra: next turn +1 Carica.
  P178: {
    arrive: (g, self) => addMark(g, { kind: "charge", side: self.side, turn: g.s.turn + 1, delta: 1 }),
  },
  // Injunction: next turn, the cards the opponent plays here lose their effect.
  P179: {
    arrive: (g, self) => addMark(g, { kind: "silence_next", side: otherSide(self.side), zone: self.zone, turn: g.s.turn + 1, count: null }),
  },
  // Tribune: +1 to each of your other cards here.
  P207: {
    ongoing: (g, self, add) => {
      for (const u of friends(g, self)) add(u, 1);
    },
  },
  // Viaticum: when another of your cards here is eliminated, it goes back to your hand.
  P208: {
    react: (g, self, ev) => {
      if (ev.type !== "eliminated" || ev.unit === self || ev.unit.side !== self.side || ev.zone !== self.zone || !isInPlay(g, self)) return;
      const st = g.s.sides[self.side];
      const card = cardOfUnit(ev.unit);
      if (!card || !st.eliminated.includes(ev.unit)) return;
      if (addToHand(g, self.side, card)) st.eliminated = st.eliminated.filter((u) => u !== ev.unit);
    },
  },
  // Emendatio: becomes a copy of the weakest opposing card here (same Presenza and effect).
  P209: {
    arrive: (g, self) => {
      const t = strongest(g, foes(g, self), true);
      if (!t) return;
      self.stats = t.stats;
      self.family = t.family;
      self.allFamilies = t.allFamilies;
      self.base = t.base;
      self.bonus = t.bonus;
      self.effect = t.silenced ? null : t.effect;
    },
  },
  // Tenant: moves an opposing card from another district to this one.
  P210: {
    arrive: (g, self) => {
      const options = unitsOf(g, otherSide(self.side)).filter((u) => u.zone !== self.zone).map((u) => u.uid);
      const pick = bestOption(g, self.side, options, (copy, uid) => void moveByUid(copy, uid, self.zone, self.side), true);
      if (pick !== null) moveByUid(g, pick, self.zone, self.side);
    },
  },
  // Inhumer: looks at the next hidden threat; if it is level 4 or more, +2.
  P211: {
    arrive: (g, self) => {
      const zone = peekNextThreat(g, self);
      if (zone !== null && g.s.districts[zone].threat.level >= 4) changePresence(g, self, 2, self);
    },
  },
  // Warren: +2 while you have more cards here than the opponent.
  P212: {
    ongoing: (g, self, add) => {
      if (unitsIn(g, self.zone, self.side).length > foes(g, self).length) add(self, 2);
    },
  },
  // Insula: +4 while it is your only card here.
  P223: {
    ongoing: (g, self, add) => {
      if (friends(g, self).length === 0) add(self, 4);
    },
  },
  // Recesso: when an opposing effect takes Presenza from it, the card that caused it loses the same.
  P224: {
    react: (g, self, ev) => {
      if (ev.type !== "lost" || ev.unit !== self || !ev.source || ev.source.side === self.side || self.memo.reflecting || !isInPlay(g, self)) return;
      self.memo.reflecting = 1;
      changePresence(g, ev.source, -ev.amount, self);
      self.memo.reflecting = 0;
    },
  },
  // Dittograph: adds to your hand a random Mente, Potere or Mestiere card from your deck.
  P225: {
    arrive: (g, self) => {
      const st = g.s.sides[self.side];
      if (st.hand.length >= g.s.rules.handLimit) return;
      const pool = st.deck.filter((c) => ["mind", "power", "craft"].includes(familyOfStats(c.stats, g.s.families) ?? ""));
      if (pool.length === 0) return;
      const card = pool[Math.floor(g.rng() * pool.length)];
      st.deck = st.deck.filter((c) => c !== card);
      addToHand(g, self.side, card);
    },
  },
  // Praesidium: the arrival effects of the cards played here next turn do not fire.
  P226: {
    arrive: (g, self) => {
      for (const side of [self.side, otherSide(self.side)]) {
        addMark(g, { kind: "silence_next", side, zone: self.zone, turn: g.s.turn + 1, count: null, arriveOnly: true });
      }
    },
  },
  // Novizia: +1 for each opposing card here stronger than it (at most +3).
  P251: {
    arrive: (g, self) => {
      const board = computeBoard(g);
      const mine = board.presence.get(self.uid) ?? 0;
      const n = foes(g, self).filter((u) => (board.presence.get(u.uid) ?? 0) > mine).length;
      if (n) changePresence(g, self, Math.min(3, n), self);
    },
  },
  // Egida: never loses more than 1 Presenza to a single effect.
  P252: {
    guardLoss: (_g, self, target, delta) => (target === self && delta < -1 ? -1 : delta),
  },
  // Plancia: with 3 or more of your cards here, +4 to itself.
  P253: {
    ongoing: (g, self, add) => {
      if (unitsIn(g, self.zone, self.side).length >= 3) add(self, 4);
    },
  },
  // Legatura: if the opponent has more Presenza here, -2 to their strongest card here.
  P254: {
    arrive: (g, self) => {
      const t = computeBoard(g).totals[self.zone];
      if (t[otherSide(self.side)] <= t[self.side]) return;
      const target = strongest(g, foes(g, self));
      if (target) changePresence(g, target, -2, self);
    },
  },
  // Franchigia: may move to the district you are losing by most; if it does, +2.
  P255: {
    arrive: (g, self) => {
      const board = computeBoard(g);
      const other = otherSide(self.side);
      let worst: number | null = null;
      let gap = 0;
      for (const z of otherZones(g, self.zone)) {
        const d = board.totals[z][other] - board.totals[z][self.side];
        if (d > gap) {
          gap = d;
          worst = z;
        }
      }
      if (worst === null || freeSlots(g, worst, self.side) <= 0) return;
      const go = (copy: ZoneGame, z: number) => {
        const me = mirror(copy, self);
        if (me && moveUnit(copy, me, z, self.side)) changePresence(copy, me, 2, me);
      };
      const pick = bestOption(g, self.side, [worst], go);
      if (pick !== null) go(g, pick);
    },
  },
  // Glossa: if your cards in play cover 3 different families, +3.
  P256: {
    arrive: (g, self) => {
      if (familiesOf(unitsOf(g, self.side)).size >= 3) changePresence(g, self, 3, self);
    },
  },
  // Gerla: when another of your cards leaves this district, +2.
  P281: {
    react: (g, self, ev) => {
      if (ev.type !== "left" || ev.unit === self || ev.unit.side !== self.side || ev.from !== self.zone || !isInPlay(g, self)) return;
      changePresence(g, self, 2, self);
    },
  },
  // Concordato: if this district is tied at the end of the match, the side with fewer cards here takes it.
  P282: {
    tieBreak: (g, self, zone) => {
      if (!isZoneGameOver(g)) return null;
      const mine = unitsIn(g, zone, self.side).length;
      const theirs = unitsIn(g, zone, otherSide(self.side)).length;
      return mine < theirs ? self.side : theirs < mine ? otherSide(self.side) : null;
    },
  },
  // Rasura: an opposing card here loses the bonuses it received (back to its written Presenza).
  P283: {
    arrive: (g, self) => {
      const t = [...foes(g, self)].filter((u) => u.bonus > 0).sort((x, y) => y.bonus - x.bonus || x.order - y.order)[0];
      if (t) changePresence(g, t, -t.bonus, self);
    },
  },
  // Decana: next turn your cards cost 1 less; the turn after, 1 more.
  P284: {
    arrive: (g, self) => {
      addMark(g, { kind: "cost", side: self.side, turn: g.s.turn + 1, delta: -1 });
      addMark(g, { kind: "cost", side: self.side, turn: g.s.turn + 2, delta: 1 });
    },
  },
  // Tempra: +1 for every district where you have at least one card.
  P285: {
    ongoing: (g, self, add) => {
      const n = g.s.districts.filter((_, z) => unitsIn(g, z, self.side).length > 0).length;
      if (n) add(self, n);
    },
  },
  // Cunicolo: if this district's threat is level 5 or 6, +3.
  P286: {
    arrive: (g, self) => {
      const level = threatHere(g, self).level;
      if (level === 5 || level === 6) changePresence(g, self, 3, self);
    },
  },
  // Brusio: sees every card the opponent draws for the rest of the match (shown on the player's screen).
  P328: {
    arrive: (g, self) => {
      if (!g.s.marks.some((m) => m.kind === "watch_draws" && m.side === self.side)) addMark(g, { kind: "watch_draws", side: self.side });
    },
  },
  // Caleido: +2 while your cards here include all 3 factions.
  P329: {
    ongoing: (g, self, add) => {
      const factions = new Set(unitsIn(g, self.zone, self.side).map((u) => u.faction));
      if (factions.has("heroes") && factions.has("villains") && factions.has("neutrals")) add(self, 2);
    },
  },
  // Antidoto: the opposing «Sempre» effects do not work in this district.
  P330: {
    react: (g, self, ev) => {
      if (ev.type === "eliminated" && ev.unit === self) {
        antidoteSync(g, self, true);
        return;
      }
      if (!isInPlay(g, self)) return;
      if (ev.type === "arrived" || ev.type === "moved" || ev.type === "left" || ev.type === "returned") antidoteSync(g, self);
    },
  },
  // Argano: if you are already winning the other 2 districts, +3.
  P331: {
    arrive: (g, self) => {
      const leaders = zoneLeaders(g);
      if (otherZones(g, self.zone).every((z) => leaders[z] === self.side)) changePresence(g, self, 3, self);
    },
  },
  // Siero: a coin flip: heads +3, tails -3.
  P332: {
    arrive: (g, self) => void changePresence(g, self, g.rng() < 0.5 ? 3 : -3, self),
  },
  // Varco: adds to your hand a random card of the opponent's deck (a copy, for this match).
  P333: {
    arrive: (g, self) => {
      const deck = g.s.sides[otherSide(self.side)].deck;
      if (deck.length === 0) return;
      const card = deck[Math.floor(g.rng() * deck.length)];
      addToHand(g, self.side, { ...card });
    },
  },
  // Pressa: its Presenza never changes.
  P334: { fixed: true },
  // Seppia: swaps places with one of your cards in another district.
  P335: {
    arrive: (g, self) => {
      const options = unitsOf(g, self.side).filter((u) => u.zone !== self.zone).map((u) => u.uid);
      const swap = (copy: ZoneGame, uid: number) => {
        const me = mirror(copy, self);
        const o = unitByUid(copy, uid);
        if (!me || !o) return false;
        const mz = me.zone;
        const oz = o.zone;
        // A swap frees the place it takes: each move is checked with the other card out of the way.
        const all = copy.s.units;
        copy.s.units = all.filter((u) => u !== o);
        const meOk = canMoveTo(copy, me, oz, self.side);
        copy.s.units = all.filter((u) => u !== me);
        const oOk = canMoveTo(copy, o, mz, self.side);
        copy.s.units = all;
        if (!meOk || !oOk) return false;
        me.zone = oz;
        o.zone = mz;
        log(copy, `${me.name} e ${o.name} si scambiano di posto`);
        for (const [u, from, to] of [[me, mz, oz], [o, oz, mz]] as const) {
          emit(copy, { type: "left", unit: u, from });
          emit(copy, { type: "moved", unit: u, from, to, by: self.side });
        }
        return true;
      };
      const pick = bestOption(g, self.side, options, (copy, uid) => void swap(copy, uid), true);
      if (pick !== null) swap(g, pick);
    },
  },
  // Lattice: may be played into a full district.
  P336: { enterFull: true },
  // Baricentro: at the end of the turn, if this district is tied, +2.
  P337: {
    endTurn: (g, self) => {
      const t = computeBoard(g).totals[self.zone];
      if (t.a === t.b) changePresence(g, self, 2, self);
    },
  },
  // Limatura: +1 to each of your Mestiere-family cards in play.
  P338: {
    arrive: (g, self) => {
      for (const u of unitsOf(g, self.side)) if (hasFamily(u, "craft")) changePresence(g, u, 1, self);
    },
  },
  // Bianchetto: eliminates an Agente or other token made by an effect, in any district.
  P339: {
    arrive: (g, self) => {
      const options = g.s.units.filter((u) => u.code === null).map((u) => u.uid);
      const pick = bestOption(g, self.side, options, (copy, uid) => {
        const u = unitByUid(copy, uid);
        if (u) eliminate(copy, u, self.side);
      }, true);
      const t = pick === null ? null : unitByUid(g, pick);
      if (t) eliminate(g, t, self.side);
    },
  },
};
