// Modalità a zone (docs/ZONES.md): what the information effects show («Guarda…»). They change
// nothing on the board: they keep in ZoneState.seen what the card's owner has seen, and the
// player's screen shows it (zones-match.ts zoneView). The bots do not use it.

import { otherSide } from "./match.ts";
import { see, type ZoneGame, type ZoneHandCard, type ZoneUnit } from "./zones.ts";

/** The card whose effect shows something (a copied effect names the copied card). */
const sourceOf = (self: ZoneUnit) => self.effect ?? self.code ?? self.name;

/** The next district whose threat is still covered; null when all are revealed. */
export function nextCoveredDistrict(g: ZoneGame): number | null {
  const zone = g.s.districts.findIndex((d) => !d.revealed);
  return zone < 0 ? null : zone;
}

/** «Guarda la prossima Minaccia ancora coperta.» Returns its district, or null. */
export function peekNextThreat(g: ZoneGame, self: ZoneUnit): number | null {
  const zone = nextCoveredDistrict(g);
  if (zone !== null) see(g, self.side, { kind: "threat", turn: g.s.turn, source: sourceOf(self), zone });
  return zone;
}

/** «Guarda N carte a caso della mano dell'avversario.» */
export function seeRandomHandCards(g: ZoneGame, self: ZoneUnit, count: number): void {
  const hand = [...g.s.sides[otherSide(self.side)].hand];
  const codes: string[] = [];
  while (codes.length < count && hand.length > 0) {
    const [card] = hand.splice(Math.floor(g.rng() * hand.length), 1);
    codes.push(card.card.code);
  }
  if (codes.length > 0) see(g, self.side, { kind: "hand", turn: g.s.turn, source: sourceOf(self), codes });
}

/** Shows the card of the opponent's hand that `better` puts first (ties: the one drawn first). */
export function seeHandCardBy(g: ZoneGame, self: ZoneUnit, better: (x: ZoneHandCard, y: ZoneHandCard) => number): void {
  const hand = g.s.sides[otherSide(self.side)].hand;
  const pick = [...hand].sort((x, y) => better(x, y) || x.hid - y.hid)[0];
  if (pick) see(g, self.side, { kind: "hand", turn: g.s.turn, source: sourceOf(self), codes: [pick.card.code] });
}

/** «Guarda la mano dell'avversario.» */
export function seeWholeHand(g: ZoneGame, self: ZoneUnit): void {
  const hand = g.s.sides[otherSide(self.side)].hand;
  see(g, self.side, { kind: "hand", turn: g.s.turn, source: sourceOf(self), codes: hand.map((h) => h.card.code), all: true });
}

/** «Guarda il Costo di tutte le carte nella mano dell'avversario.» (as they are written, in hand order) */
export function seeHandCosts(g: ZoneGame, self: ZoneUnit): void {
  const hand = g.s.sides[otherSide(self.side)].hand;
  see(g, self.side, { kind: "hand_costs", turn: g.s.turn, source: sourceOf(self), costs: hand.map((h) => h.card.cost + h.costDelta) });
}

/** «Guarda le prime N carte del mazzo» (the opponent's, or `own`). */
export function seeDeckTop(g: ZoneGame, self: ZoneUnit, count: number, own: boolean): void {
  const deck = g.s.sides[own ? self.side : otherSide(self.side)].deck;
  const codes = deck.slice(0, count).map((c) => c.code);
  if (codes.length > 0) see(g, self.side, { kind: "deck", turn: g.s.turn, source: sourceOf(self), codes, own });
}
