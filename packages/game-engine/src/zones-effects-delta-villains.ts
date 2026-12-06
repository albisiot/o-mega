// Modalità a zone (docs/ZONES.md): the simple effects of the Delta Cattivi (decided on
// 6 December 2026: the Delta get a small effect and a bit less Presenza), one per card code.
// Each is worth less than a typical Gamma effect of the same Costo. The Italian text of each
// is in zones-cards.ts; the comment repeats it in short.

import { otherSide } from "./match.ts";
import { bestDistrictFor, bestOption, unitByUid } from "./zones-ai.ts";
import {
  addMark,
  changePresence,
  drawCard,
  freeSlots,
  hasFamily,
  isInPlay,
  moveUnit,
  presenceOf,
  strongest,
  threatRequires,
  unitsIn,
  unitsOf,
  type ZoneEffect,
  type ZoneEffects,
  type ZoneGame,
  type ZoneUnit,
} from "./zones.ts";
import { seeDeckTop } from "./zones-intel.ts";

const foes = (g: ZoneGame, self: ZoneUnit) => unitsIn(g, self.zone, otherSide(self.side));
const friends = (g: ZoneGame, self: ZoneUnit) => unitsIn(g, self.zone, self.side).filter((u) => u !== self);
const otherZones = (g: ZoneGame, zone: number) => g.s.districts.map((_, z) => z).filter((z) => z !== zone);
/** The same unit in a copy of the game (the source of a change tried by bestOption). */
const mirror = (copy: ZoneGame, unit: ZoneUnit) => unitByUid(copy, unit.uid);
/** Changes the Presenza of the unit `uid` of a game (or a copy) by `delta`, caused by `self`. */
const hitByUid = (copy: ZoneGame, uid: number, delta: number, self: ZoneUnit) => {
  const t = unitByUid(copy, uid);
  const me = mirror(copy, self);
  return t && me ? changePresence(copy, t, delta, me) : 0;
};
/** Moves the unit `uid` of a game (or a copy) to `zone`, for side `by`. */
const moveByUid = (copy: ZoneGame, uid: number, zone: number, by: ZoneUnit["side"]) => {
  const u = unitByUid(copy, uid);
  return !!u && moveUnit(copy, u, zone, by);
};
/** "+N while this district's threat asks for one of these abilities" (Sempre). */
const threatBoost = (abilities: string[], delta: number): ZoneEffect => ({
  ongoing: (g, self, add) => {
    if (abilities.some((a) => threatRequires(g, self.zone, a))) add(self, delta);
  },
});
/** "+N if it arrives in turn…": a lasting boost when `when` holds for the arrival turn. */
const onTurn = (when: (turn: number) => boolean, delta: number): ZoneEffect => ({
  arrive: (g, self) => {
    if (when(self.turn)) changePresence(g, self, delta, self);
  },
});
/** The opposing card with the highest Costo; ties: the strongest, then the first revealed. */
const highestCost = (g: ZoneGame, units: ZoneUnit[]) =>
  [...units].sort((x, y) => y.cost - x.cost || presenceOf(g, y) - presenceOf(g, x) || x.order - y.order)[0] ?? null;

export const ZONE_EFFECTS_DELTA_VILLAINS: ZoneEffects = {
  // Foundling: takes 1 Presenza from an opposing card here and gives it to itself.
  P002: {
    arrive: (g, self) => {
      const steal = (copy: ZoneGame, uid: number) => {
        const taken = -hitByUid(copy, uid, -1, self);
        const me = mirror(copy, self);
        if (taken > 0 && me) changePresence(copy, me, taken, me);
      };
      const pick = bestOption(g, self.side, foes(g, self).map((u) => u.uid), steal, true);
      if (pick !== null) steal(g, pick);
    },
  },
  // Pyrrhic: if it arrives in turn 6, -2 to the strongest opposing card here.
  P005: {
    arrive: (g, self) => {
      if (self.turn !== 6) return;
      const t = strongest(g, foes(g, self));
      if (t) changePresence(g, t, -2, self);
    },
  },
  // Understudy: +2 while you have another Costo 4-or-more card here.
  P008: {
    ongoing: (g, self, add) => {
      if (friends(g, self).some((u) => u.cost >= 4)) add(self, 2);
    },
  },
  // Epigone: +2 while you have another card of its own family here.
  P011: {
    ongoing: (g, self, add) => {
      const family = self.family;
      if (family && friends(g, self).some((u) => hasFamily(u, family))) add(self, 2);
    },
  },
  // Lacuna: +2 while the opponent has more cards here than you.
  P014: {
    ongoing: (g, self, add) => {
      if (foes(g, self).length > unitsIn(g, self.zone, self.side).length) add(self, 2);
    },
  },
  // Belladonna: +2 while this district's threat asks for Magia.
  P016: threatBoost(["MAG"], 2),
  // Cullet: -1 to every opposing card here and to itself.
  P019: {
    arrive: (g, self) => {
      for (const u of foes(g, self)) changePresence(g, u, -1, self);
      changePresence(g, self, -1, self);
    },
  },
  // Latchkey: +1 while this district's threat is revealed and does not ask for Tecnologia.
  P021: {
    ongoing: (g, self, add) => {
      const d = g.s.districts[self.zone];
      if (d.revealed && !d.threat.abilities.includes("TEC")) add(self, 1);
    },
  },
  // Typo: a coin flip: heads +3, tails -1.
  P024: {
    arrive: (g, self) => {
      changePresence(g, self, g.rng() < 0.5 ? 3 : -1, self);
    },
  },
  // Quicklime: -1 to the strongest opposing card here.
  P065: {
    arrive: (g, self) => {
      const t = strongest(g, foes(g, self));
      if (t) changePresence(g, t, -1, self);
    },
  },
  // Falx: +2 while this district's threat asks for Combattimento.
  P066: threatBoost(["COM"], 2),
  // Odonate: if it arrives where you already have 2 or more cards, +2.
  P067: {
    arrive: (g, self) => {
      if (friends(g, self).length >= 2) changePresence(g, self, 2, self);
    },
  },
  // Patina: at the end of the turn, +1 to itself; at most twice.
  P084: {
    endTurn: (g, self) => {
      if ((self.memo.grown ?? 0) >= 2) return;
      self.memo.grown = (self.memo.grown ?? 0) + 1;
      changePresence(g, self, 1, self);
    },
  },
  // Huckster: next turn you have +1 Carica.
  P096: {
    arrive: (g, self) => addMark(g, { kind: "charge", side: self.side, turn: g.s.turn + 1, delta: 1 }),
  },
  // Procura: if it arrives in turn 1 or 2, draw a card.
  P107: {
    arrive: (g, self) => {
      if (self.turn <= 2) drawCard(g, self.side);
    },
  },
  // Lagan: +2 while this district's threat asks for Percezione or Resistenza.
  P125: threatBoost(["PER", "RES"], 2),
  // Hecatomb: -1 to the weakest opposing card here.
  P135: {
    arrive: (g, self) => {
      const t = strongest(g, foes(g, self), true);
      if (t) changePresence(g, t, -1, self);
    },
  },
  // Almoner: +1 to another of your cards here.
  P155: {
    arrive: (g, self) => {
      const give = (copy: ZoneGame, uid: number) => void hitByUid(copy, uid, 1, self);
      const pick = bestOption(g, self.side, friends(g, self).map((u) => u.uid), give, true);
      if (pick !== null) give(g, pick);
    },
  },
  // Signatory: +1 to one of your cards in each other district.
  P156: {
    arrive: (g, self) => {
      const give = (copy: ZoneGame, uid: number) => void hitByUid(copy, uid, 1, self);
      for (const z of otherZones(g, self.zone)) {
        const pick = bestOption(g, self.side, unitsIn(g, z, self.side).map((u) => u.uid), give, true);
        if (pick !== null) give(g, pick);
      }
    },
  },
  // Hollowbone: -1 to every opposing Eroe card here.
  P157: {
    arrive: (g, self) => {
      for (const u of foes(g, self)) if (u.faction === "heroes") changePresence(g, u, -1, self);
    },
  },
  // Sottovento: if the opponent has a single card here, -2 to that card.
  P195: {
    arrive: (g, self) => {
      const list = foes(g, self);
      if (list.length === 1) changePresence(g, list[0], -2, self);
    },
  },
  // Onorario: +2 while the opponent has a Costo 3-or-more card here.
  P196: {
    ongoing: (g, self, add) => {
      if (foes(g, self).some((u) => u.cost >= 3)) add(self, 2);
    },
  },
  // Ademption: +2 while the opponent has no cards here.
  P197: {
    ongoing: (g, self, add) => {
      if (foes(g, self).length === 0) add(self, 2);
    },
  },
  // Sentinella: +2 while it is the first of your cards played here.
  P235: {
    ongoing: (g, self, add) => {
      if (friends(g, self).every((u) => u.order > self.order)) add(self, 2);
    },
  },
  // Sortita: -1 to the next card the opponent plays, in any district.
  P236: {
    arrive: (g, self) => addMark(g, { kind: "next_boost", side: otherSide(self.side), zone: null, delta: -1 }),
  },
  // Gabella: if it arrives in turn 1, 2 or 3, the opponent has -1 Carica next turn.
  P237: {
    arrive: (g, self) => {
      if (self.turn <= 3) addMark(g, { kind: "charge", side: otherSide(self.side), turn: g.s.turn + 1, delta: -1 });
    },
  },
  // Bracco: -1 to the last card the opponent played here.
  P238: {
    arrive: (g, self) => {
      const t = foes(g, self)
        .filter((u) => u.code)
        .sort((x, y) => y.order - x.order)[0];
      if (t) changePresence(g, t, -1, self);
    },
  },
  // Ceralacca: from the turn after it arrived, +1.
  P265: {
    ongoing: (g, self, add) => {
      if (g.s.turn > self.turn) add(self, 1);
    },
  },
  // Macigno: +2 while this district's threat asks for Forza.
  P266: threatBoost(["FOR"], 2),
  // Anagrafe: looks at the top 3 cards of the opponent's deck (shown on the player's screen).
  P267: {
    arrive: (g, self) => seeDeckTop(g, self, 3, false),
  },
  // Vernice: if it arrives in turn 5 or 6, +2.
  P299: onTurn((t) => t >= 5, 2),
  // Zolfo: +2 while this district's threat asks for Energia.
  P300: threatBoost(["ENE"], 2),
  // Fuliggine: if it arrives in a district whose threat is still hidden, +2.
  P301: {
    arrive: (g, self) => {
      if (!g.s.districts[self.zone].revealed) changePresence(g, self, 2, self);
    },
  },
  // Pulce: at the end of the turn it arrived in, may move to another district.
  P302: {
    endTurn: (g, self) => {
      if (self.turn !== g.s.turn) return;
      const zone = bestDistrictFor(g, self, (copy, u, z) => moveUnit(copy, u, z, u.side));
      if (zone !== null) moveUnit(g, self, zone, self.side);
    },
  },
  // Imbonitore: +2 while this district's threat asks for Psiche.
  P303: threatBoost(["PSI"], 2),
  // Trivella: -1 to the opposing card with the highest Costo here.
  P304: {
    arrive: (g, self) => {
      const t = highestCost(g, foes(g, self));
      if (t) changePresence(g, t, -1, self);
    },
  },
  // Pinza: +2 while this district's threat asks for Tecnologia or Forza.
  P359: threatBoost(["TEC", "FOR"], 2),
  // Mirino: -1 to an opposing card in another district.
  P360: {
    arrive: (g, self) => {
      const options = unitsOf(g, otherSide(self.side))
        .filter((u) => u.zone !== self.zone)
        .map((u) => u.uid);
      const shoot = (copy: ZoneGame, uid: number) => void hitByUid(copy, uid, -1, self);
      const pick = bestOption(g, self.side, options, shoot, true);
      if (pick !== null) shoot(g, pick);
    },
  },
  // Miasma: next turn, the cards the opponent plays here arrive with -1.
  P361: {
    arrive: (g, self) => {
      self.memo.mist = g.s.turn + 1;
    },
    react: (g, self, ev) => {
      if (ev.type !== "arrived" || ev.unit.side === self.side || ev.unit.zone !== self.zone || g.s.turn !== self.memo.mist || !isInPlay(g, self)) return;
      changePresence(g, ev.unit, -1, self);
    },
  },
  // Pupazzo: +2 while you have another card here that arrived in its same turn.
  P362: {
    ongoing: (g, self, add) => {
      if (friends(g, self).some((u) => u.turn === self.turn)) add(self, 2);
    },
  },
  // Fondale: may move an opposing Costo 1 card from here to another district.
  P363: {
    arrive: (g, self) => {
      const options: [number, number][] = [];
      for (const u of foes(g, self).filter((f) => f.cost === 1)) {
        for (const z of otherZones(g, u.zone)) if (freeSlots(g, z, u.side) > 0) options.push([u.uid, z]);
      }
      const pick = bestOption(g, self.side, options, (copy, [uid, z]) => void moveByUid(copy, uid, z, self.side));
      if (pick) moveByUid(g, pick[0], pick[1], self.side);
    },
  },
  // Sagoma: +2 while this district's threat asks for Magia or Furtività.
  P364: threatBoost(["MAG", "FUR"], 2),
};
