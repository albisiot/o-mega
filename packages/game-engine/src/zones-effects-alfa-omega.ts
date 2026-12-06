// Modalità a zone (docs/ZONES.md): the effects of the Alfa and Omega characters, one per card
// code. The Italian text of each is in zones-cards.ts; the comment repeats it in short.

import { otherSide } from "./match.ts";
import { askChoice, bestDistrictFor, bestOption, hasDecider, unitByUid } from "./zones-ai.ts";
import {
  atRandom,
  addMark,
  addToHand,
  addToken,
  cardOfUnit,
  changePresence,
  computeBoard,
  drawCard,
  eliminate,
  freeSlots,
  isInPlay,
  leadsOnBase,
  moveUnit,
  presenceOf,
  putIntoPlay,
  returnToHand,
  runArrivalOf,
  silence,
  strongest,
  unitsIn,
  unitsOf,
  zoneLeaders,
  type ZoneEffects,
  type ZoneGame,
  type ZoneUnit,
} from "./zones.ts";
import { peekNextThreat, seeDeckTop, seeWholeHand } from "./zones-intel.ts";

const foes = (g: ZoneGame, self: ZoneUnit) => unitsIn(g, self.zone, otherSide(self.side));
const friends = (g: ZoneGame, self: ZoneUnit) => unitsIn(g, self.zone, self.side).filter((u) => u !== self);
const behindHere = (g: ZoneGame, self: ZoneUnit) => {
  const t = computeBoard(g).totals[self.zone];
  return t[otherSide(self.side)] > t[self.side];
};
const highestCost = (g: ZoneGame, units: ZoneUnit[]) =>
  [...units].sort((x, y) => y.cost - x.cost || presenceOf(g, y) - presenceOf(g, x) || x.order - y.order)[0] ?? null;

export const ZONE_EFFECTS_ALFA_OMEGA: ZoneEffects = {
  // Vetrix: when eliminated, 2 Schegge (3) in this district.
  P051: {
    react: (g, self, ev) => {
      if (ev.type === "eliminated" && ev.unit === self) for (let i = 0; i < 2; i++) addToken(g, self.side, ev.zone, "Scheggia", 3);
    },
  },
  // Auctor: next turn +2 Carica to you, +1 to the opponent.
  P052: {
    arrive: (g, self) => {
      addMark(g, { kind: "charge", side: self.side, turn: g.s.turn + 1, delta: 2 });
      addMark(g, { kind: "charge", side: otherSide(self.side), turn: g.s.turn + 1, delta: 1 });
    },
  },
  // Moth: a card in the opponent's hand costs 1 more in their next turn (the dearest).
  P053: {
    arrive: (g, self) => {
      const foe = otherSide(self.side);
      const hand = g.s.sides[foe].hand;
      seeWholeHand(g, self);
      if (hand.length === 0) return;
      // A person picks the card; the bot the dearest.
      let target = [...hand].sort((x, y) => y.card.cost - x.card.cost)[0];
      if (hasDecider(g, self.side)) {
        const hid = askChoice(g, self.side, hand.map((h) => h.hid), hand.map((h) => ({ kind: "hand_card" as const, code: h.card.code, side: foe })), true);
        target = hand.find((h) => h.hid === hid) ?? target;
      }
      if (target) addMark(g, { kind: "cost", side: foe, turn: g.s.turn + 1, delta: 1, hid: target.hid });
    },
  },
  // Vera Kross: when eliminated or sent back to hand, back in hand with +2 for the rest of the match.
  P054: {
    react: (g, self, ev) => {
      if (!("unit" in ev) || ev.unit !== self) return;
      const st = g.s.sides[self.side];
      if (ev.type === "eliminated") {
        st.eliminated = st.eliminated.filter((u) => u !== self);
        const card = cardOfUnit(self);
        if (card) addToHand(g, self.side, card, 0, 2);
      } else if (ev.type === "returned") {
        const entry = st.hand.find((h) => h.card.code === self.code);
        if (entry) entry.bonus += 2;
      }
    },
  },
  // Keelstone: here your cards cannot be eliminated, and the opponent cannot move cards in.
  P055: {
    guard: (_g, self, action, target) => action === "eliminate" && target.side === self.side && target.zone === self.zone,
    guardInto: (_g, self, zone, by) => zone === self.zone && by !== self.side,
  },
  // Mekana: -2 to the strongest opposing card here; -4 if it has Magia or Tecnologia 8+.
  P056: {
    arrive: (g, self) => {
      const t = strongest(g, foes(g, self));
      if (!t) return;
      const hit = (t.stats?.MAG ?? 0) >= 8 || (t.stats?.TEC ?? 0) >= 8;
      changePresence(g, t, hit ? -4 : -2, self);
    },
  },
  // Novissima: +1 to all your other cards in play; loses 1 at the end of every turn.
  P078: {
    arrive: (g, self) => {
      for (const u of unitsOf(g, self.side)) if (u !== self) changePresence(g, u, 1, self);
    },
    endTurn: (g, self) => {
      changePresence(g, self, -1, null);
    },
  },
  // Effigy: the opposing card with the highest Costo here loses its effect.
  P079: {
    arrive: (g, self) => {
      const t = highestCost(g, foes(g, self).filter((u) => u.effect && !u.silenced));
      if (t) silence(g, t);
    },
  },
  // Talos: cannot be weakened or moved by the opponent.
  P091: {
    guard: (_g, self, action, target, by) => action === "move" && target === self && by !== null && by !== self.side,
    guardLoss: (_g, self, target, delta, by) => (target === self && by !== null && by !== self.side ? 0 : delta),
  },
  // Sibilla: looks at the next threat and the top 2 of your deck; sends to the bottom those not worth keeping.
  P103: {
    arrive: (g, self) => {
      peekNextThreat(g, self);
      seeDeckTop(g, self, 2, true);
      const deck = g.s.sides[self.side].deck;
      const top = deck.slice(0, 2);
      // A person decides card by card; the bot keeps what it can play soon.
      const drop = hasDecider(g, self.side)
        ? top.filter((c) => askChoice(g, self.side, ["bottom"], [{ kind: "deck_bottom", code: c.code }]) === "bottom")
        : top.filter((c) => c.cost < Math.min(6, g.s.turn + 1) - 2);
      const keep = top.filter((c) => !drop.includes(c));
      g.s.sides[self.side].deck = [...keep, ...deck.slice(2), ...drop];
    },
  },
  // Harrow: at the end of the turn, if you are losing this district, +2.
  P113: {
    endTurn: (g, self) => {
      if (behindHere(g, self)) changePresence(g, self, 2, self);
    },
  },
  // Impetus: +3 while you lead at least one other district.
  P121: {
    ongoing: (g, self, add) => {
      if (g.s.districts.some((_, z) => z !== self.zone && leadsOnBase(g, self.side, z))) add(self, 3);
    },
  },
  // Katabatic: at the end of the turn may move to another district; +1 each time it does.
  P122: {
    endTurn: (g, self) => {
      const zone = bestDistrictFor(g, self, (copy, u, z) => {
        if (moveUnit(copy, u, z, u.side)) changePresence(copy, u, 1, u);
        return true;
      });
      if (zone !== null && moveUnit(g, self, zone, self.side)) changePresence(g, self, 1, self);
    },
  },
  // Mischance: -1 to every other card here, yours too.
  P131: {
    arrive: (g, self) => {
      for (const u of unitsIn(g, self.zone)) if (u !== self) changePresence(g, u, -1, self);
    },
  },
  // Palladium: your other cards here cannot lose Presenza.
  P141: {
    guardLoss: (_g, self, target, delta) => (target !== self && target.side === self.side && target.zone === self.zone ? 0 : delta),
  },
  // Groma: moves an opposing card from here to the district with fewest cards.
  P180: {
    arrive: (g, self) => {
      const other = otherSide(self.side);
      const zones = g.s.districts.map((_, z) => z).filter((z) => z !== self.zone);
      const fewest = zones.sort((x, y) => unitsIn(g, x).length - unitsIn(g, y).length)[0];
      const options = foes(g, self).map((u) => u.uid);
      const pick = bestOption(g, self.side, options, (copy, uid) => {
        const u = unitByUid(copy, uid);
        if (u) moveUnit(copy, u, fewest, self.side);
      });
      const t = pick === null ? null : unitByUid(g, pick);
      if (t && t.side === other) moveUnit(g, t, fewest, self.side);
    },
  },
  // Principal: at the end of the turn, -1 to a random opposing card here.
  P181: {
    endTurn: (g, self) => {
      const list = foes(g, self);
      if (list.length) changePresence(g, list[Math.floor(g.rng() * list.length)], -1, self);
    },
  },
  // Quarantine: the opponent can no longer play Costo 1-2 cards here.
  P182: {
    playRule: (_g, self, side, zone, card) => (side !== self.side && zone === self.zone && card.cost <= 2 ? { blocked: true } : null),
  },
  // Mainstay: -1 to all opposing cards in play.
  P183: {
    arrive: (g, self) => {
      for (const u of unitsOf(g, otherSide(self.side))) changePresence(g, u, -1, self);
    },
  },
  // Antecessor: no card here can be moved or eliminated.
  P184: {
    guard: (_g, self, _action, target) => target.zone === self.zone,
  },
  // Unbidden: when one of your cards is eliminated, moves to its district and takes +2.
  P213: {
    react: (g, self, ev) => {
      if (ev.type !== "eliminated" || ev.unit === self || ev.unit.side !== self.side || !isInPlay(g, self)) return;
      if (ev.zone !== self.zone && moveUnit(g, self, ev.zone, self.side)) changePresence(g, self, 2, self);
    },
  },
  // Clementia: the opposing cards here lose their bonuses (back to their written Presenza).
  P214: {
    arrive: (g, self) => {
      for (const u of foes(g, self)) if (u.bonus > 0) changePresence(g, u, -u.bonus, self);
    },
  },
  // Contromano: takes another of your cards in play, at random, back to hand; it will cost 1 less.
  P215: {
    arrive: (g, self) => {
      const t = atRandom(g, unitsOf(g, self.side).filter((u) => u !== self && u.code));
      if (t) returnToHand(g, t, -1);
    },
  },
  // Residuo: when eliminated, +3 to each of your cards in this district.
  P227: {
    react: (g, self, ev) => {
      if (ev.type === "eliminated" && ev.unit === self) for (const u of unitsIn(g, ev.zone, self.side)) changePresence(g, u, 3, self);
    },
  },
  // Afterimage: adds to your hand an Image of itself (Costo 2, Presenza 4, no effect).
  P228: {
    arrive: (g, self) => {
      const card = cardOfUnit(self);
      if (card) addToHand(g, self.side, { ...card, code: `${card.code}~img`, cost: 2, presence: 4 });
    },
  },
  // Gymnasiarch: +2 to each of your Costo 1-2 cards here.
  P229: {
    arrive: (g, self) => {
      for (const u of friends(g, self)) if (u.cost <= 2) changePresence(g, u, 2, self);
    },
  },
  // Appello: if the opponent leads 2 districts, +4.
  P257: {
    arrive: (g, self) => {
      if (zoneLeaders(g).filter((w) => w === otherSide(self.side)).length >= 2) changePresence(g, self, 4, self);
    },
  },
  // Sferza: the cards the opponent plays here after it arrive with -1.
  P258: {
    react: (g, self, ev) => {
      if (ev.type === "arrived" && ev.unit.side !== self.side && ev.unit.zone === self.zone && isInPlay(g, self)) changePresence(g, ev.unit, -1, self);
    },
  },
  // Commiato: eliminates another of your cards here, at random, and draws 2.
  P259: {
    arrive: (g, self) => {
      const t = atRandom(g, friends(g, self));
      if (t && eliminate(g, t, self.side)) {
        drawCard(g, self.side);
        drawCard(g, self.side);
      }
    },
  },
  // Epigrafe: looks at the next threat, then may move one of your cards.
  P287: {
    arrive: (g, self) => {
      peekNextThreat(g, self);
      const options: [number, number][] = [];
      for (const u of unitsOf(g, self.side)) for (let z = 0; z < g.s.districts.length; z++) if (z !== u.zone) options.push([u.uid, z]);
      const pick = bestOption(g, self.side, options, (copy, [uid, z]) => {
        const u = unitByUid(copy, uid);
        if (u) moveUnit(copy, u, z, self.side);
      });
      const t = pick && unitByUid(g, pick[0]);
      if (t && pick) moveUnit(g, t, pick[1], self.side);
    },
  },
  // Nomina: an opposing card here with more Presenza than Costo, at random: its Presenza becomes its Costo.
  P288: {
    arrive: (g, self) => {
      const t = atRandom(g, foes(g, self).map((u) => ({ u, gap: presenceOf(g, u) - u.cost })).filter((x) => x.gap > 0));
      if (t) changePresence(g, t.u, -t.gap, self);
    },
  },
  // Fumarola: +1 to each of your Potere-family cards in play.
  P289: {
    ongoing: (g, self, add) => {
      for (const u of unitsOf(g, self.side)) if (u.allFamilies || u.family === "power") add(u, 1);
    },
  },
  // Stoccata: eliminates up to 2 opposing cards here with Presenza 3 or less, at random.
  P340: {
    arrive: (g, self) => {
      for (let i = 0; i < 2; i++) {
        const t = atRandom(g, foes(g, self).filter((u) => presenceOf(g, u) <= 3));
        if (!t || !eliminate(g, t, self.side)) break;
      }
    },
  },
  // Batiscafo: the next card you play takes +3.
  P341: {
    arrive: (g, self) => addMark(g, { kind: "next_boost", side: self.side, zone: null, delta: 3 }),
  },
  // Galaverna: no opposing card here has more than 6.
  P342: { capOpponents: 6 },
  // Falla: halves the Presenza of the strongest opposing card here.
  P343: {
    arrive: (g, self) => {
      const t = strongest(g, foes(g, self));
      if (t) changePresence(g, t, -Math.floor(presenceOf(g, t) / 2), self);
    },
  },
  // Mora: -2 to every opposing card here with 3 or less; takes the points taken.
  P344: {
    arrive: (g, self) => {
      let taken = 0;
      for (const u of foes(g, self)) if (presenceOf(g, u) <= 3) taken -= changePresence(g, u, -2, self);
      if (taken > 0) changePresence(g, self, taken, self);
    },
  },
  // Cintura: no effect works here any more, yours or the opponent's.
  P345: {
    arrive: (g, self) => {
      g.s.districts[self.zone].silenced = true;
    },
  },
  // Rimonta: if the opponent has more Presenza here, +1 for every 2 points of gap.
  P346: {
    arrive: (g, self) => {
      const t = computeBoard(g).totals[self.zone];
      const gap = t[otherSide(self.side)] - t[self.side];
      if (gap > 0) changePresence(g, self, Math.floor(gap / 2), self);
    },
  },
  // Preavviso: the first card the opponent plays here after it is moved to another district.
  P347: {
    react: (g, self, ev) => {
      if (ev.type !== "arrived" || ev.unit.side === self.side || ev.unit.zone !== self.zone || self.memo.used || !isInPlay(g, self)) return;
      const zones = g.s.districts.map((_, z) => z).filter((z) => z !== self.zone && freeSlots(g, z, ev.unit.side) > 0);
      const pick = bestOption(g, self.side, zones, (copy, z) => {
        const u = unitByUid(copy, ev.unit.uid);
        if (u) moveUnit(copy, u, z, self.side);
      }, true);
      if (pick !== null && moveUnit(g, ev.unit, pick, self.side)) self.memo.used = 1;
    },
  },
  // Holdout: cannot be eliminated, moved or weakened; at the end of the turn, +1 if losing here.
  P057: {
    guard: (_g, self, _action, target) => target === self,
    guardLoss: (_g, self, target, delta) => (target === self ? 0 : delta),
    endTurn: (g, self) => {
      if (behindHere(g, self)) changePresence(g, self, 1, self);
    },
  },
  // Absentia: an empty Armour (5) in every other district with room.
  P058: {
    arrive: (g, self) => {
      g.s.districts.forEach((_, z) => {
        if (z !== self.zone) addToken(g, self.side, z, "Armatura vuota", 5);
      });
    },
  },
  // Multitude: copies the arrival effect of the opponent's last card.
  P059: {
    arrive: (g, self) => {
      const code = g.s.sides[otherSide(self.side)].lastArrivalEffect;
      if (code && code !== "P059") runArrivalOf(g, code, self);
    },
  },
  // Mongibello: +2 for every district you are losing.
  P060: {
    ongoing: (g, self, add) => {
      const lost = g.s.districts.filter((_, z) => leadsOnBase(g, otherSide(self.side), z)).length;
      if (lost) add(self, 2 * lost);
    },
  },
  // Re Tifeo: at the end of the turn, -1 to every other card here, yours too.
  P080: {
    endTurn: (g, self) => {
      for (const u of unitsIn(g, self.zone)) if (u !== self) changePresence(g, u, -1, self);
    },
  },
  // Cariddi: eliminates every other Costo 1 card here, yours too; +2 for each.
  P092: {
    arrive: (g, self) => {
      let n = 0;
      for (const u of unitsIn(g, self.zone)) if (u !== self && u.cost === 1 && eliminate(g, u, self.side)) n++;
      if (n) changePresence(g, self, 2 * n, self);
    },
  },
  // Aion: reveals every threat still hidden; next turn the opponent has -1 Carica.
  P104: {
    arrive: (g, self) => {
      for (const d of g.s.districts) d.revealed = true;
      addMark(g, { kind: "charge", side: otherSide(self.side), turn: g.s.turn + 1, delta: -1 });
    },
  },
  // Perpetuum: at the end of the turn, draws a card.
  P114: { endTurn: (g, self) => void drawCard(g, self.side) },
  // Wirepuller: swaps an opposing card and one of yours in two different districts.
  P132: {
    arrive: (g, self) => {
      const options: [number, number][] = [];
      for (const o of unitsOf(g, otherSide(self.side))) for (const m of unitsOf(g, self.side)) if (o.zone !== m.zone) options.push([o.uid, m.uid]);
      const swap = (copy: ZoneGame, [ou, mu]: [number, number]) => {
        const o = unitByUid(copy, ou);
        const m = unitByUid(copy, mu);
        if (!o || !m) return false;
        const oz = o.zone;
        const mz = m.zone;
        if (!moveUnit(copy, o, mz, self.side)) return false;
        if (!moveUnit(copy, m, oz, self.side)) {
          moveUnit(copy, o, oz, null);
          return false;
        }
        return true;
      };
      const pick = bestOption(g, self.side, options, (copy, opt) => void swap(copy, opt));
      if (pick) swap(g, pick);
    },
  },
  // Parabellum: eliminates an opposing card with 4 or less, in any district, at random.
  P142: {
    arrive: (g, self) => {
      const t = atRandom(g, unitsOf(g, otherSide(self.side)).filter((u) => presenceOf(g, u) <= 4));
      if (t) eliminate(g, t, self.side);
    },
  },
  // Ordito: +1 to each of your cards here for every different family among them.
  P185: {
    ongoing: (g, self, add) => {
      const mine = unitsIn(g, self.zone, self.side);
      const families = new Set<string>();
      for (const u of mine) {
        if (u.allFamilies) ["body", "mind", "power", "craft"].forEach((f) => families.add(f));
        else if (u.family) families.add(u.family);
      }
      for (const u of mine) add(u, families.size);
    },
  },
  // Mordacchia: the opponent can no longer play cards here.
  P186: {
    arrive: (g, self) => addMark(g, { kind: "no_play", side: otherSide(self.side), zone: self.zone, turn: null }),
  },
  // Ansa: at the end of the turn moves to the next district (round the loop) and takes +1.
  P187: {
    endTurn: (g, self) => {
      if (moveUnit(g, self, (self.zone + 1) % g.s.districts.length, self.side)) changePresence(g, self, 1, self);
    },
  },
  // Prosody: you win the ties here.
  P216: { tieBreak: (_g, self) => self.side },
  // Novenarium: fills the free places here with Agenti (2).
  P217: {
    arrive: (g, self) => {
      while (addToken(g, self.side, self.zone, "Agente", 2));
    },
  },
  // Matins: +1 to each of your Cattivo cards in play.
  P230: {
    ongoing: (g, self, add) => {
      for (const u of unitsOf(g, self.side)) if (u.faction === "villains") add(u, 1);
    },
  },
  // Thicket: eliminates the weakest opposing card here and takes its Presenza.
  P231: {
    arrive: (g, self) => {
      const t = strongest(g, foes(g, self), true);
      if (!t) return;
      const p = presenceOf(g, t);
      if (eliminate(g, t, self.side) && p > 0) changePresence(g, self, p, self);
    },
  },
  // Caligine: your cards here stay hidden from the opponent (shown on the player's screen).
  P260: {
    hides: (_g, self, unit) => unit.side === self.side && unit.zone === self.zone,
  },
  // Interregno: the ongoing effects of your other cards here count double.
  P261: { doublesOngoing: true },
  // Millenario: changes this district's threat for one of 3 of Nuova Megara.
  P290: {
    arrive: (g, self) => {
      const spare = g.s.spareThreats.slice(0, 3);
      const pick = bestOption(g, self.side, spare, (copy, threat) => {
        copy.s.districts[self.zone] = { ...copy.s.districts[self.zone], threat, revealed: true };
      });
      if (pick) {
        g.s.districts[self.zone] = { ...g.s.districts[self.zone], threat: pick, revealed: true };
        g.s.spareThreats = g.s.spareThreats.filter((t) => t !== pick);
      }
    },
  },
  // Apocrifo: when the opponent plays a card here, +1 to it and -1 to the card played.
  P291: {
    react: (g, self, ev) => {
      if (ev.type !== "arrived" || ev.unit.side === self.side || ev.unit.zone !== self.zone || !isInPlay(g, self)) return;
      changePresence(g, self, 1, self);
      changePresence(g, ev.unit, -1, self);
    },
  },
  // Boato: -2 to every opposing card here.
  P348: {
    arrive: (g, self) => {
      for (const u of foes(g, self)) changePresence(g, u, -2, self);
    },
  },
  // Favilla: the first time it is eliminated, back in play in the same district with +2.
  P349: {
    react: (g, self, ev) => {
      if (ev.type !== "eliminated" || ev.unit !== self || self.memo.reborn) return;
      const card = cardOfUnit(self);
      if (!card) return;
      const st = g.s.sides[self.side];
      const back = putIntoPlay(g, self.side, ev.zone, card, 2);
      if (back) {
        back.memo.reborn = 1;
        st.eliminated = st.eliminated.filter((u) => u !== self);
      }
    },
  },
  // Prelievo: steals the effect of the opposing card with the highest Costo here.
  P350: {
    arrive: (g, self) => {
      const t = highestCost(g, foes(g, self).filter((u) => u.effect && !u.silenced));
      if (!t) return;
      self.effect = t.effect;
      t.effect = null;
    },
  },
  // Controluce: when it should lose Presenza, it gains it instead.
  P351: {
    guardLoss: (_g, self, target, delta) => (target === self && delta < 0 ? -delta : delta),
  },
};
