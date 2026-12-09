// Modalità a zone (docs/ZONES.md), phase 1: what the page asks the server. The match is played on
// the server (Edge Function "match", actions zones_*): the page sends the twelve cards, then the
// plays of each turn (with the answers to the choices its effects ask), and shows the view it gets
// back. Costo and Presenza are read from zone_cards (readable by everyone); the text of each card's
// effect is the engine's (ZONE_CARD_PROPOSALS), or the one of the effect an admin set in the EDITOR
// (zone_cards.effect, zones-templates.ts).

import {
  checkZoneCardEffect,
  describeZoneCardEffect,
  type ZoneChoice,
  type ZoneChoiceChange,
  type ZoneChoiceUnit,
  type ZoneEffectPart,
  type ZoneEffectSpec,
  type ZoneIntel,
  type ZonePlay,
  type ZoneView,
} from "@o-mega/game-engine";
import { withBasePath } from "@/lib/base-path";
import { invokeFunction } from "@/lib/match";
import { getSupabase } from "@/lib/supabase/client";

type LooseClient = { from: (table: string) => { select: (columns: string) => PromiseLike<{ data: unknown; error: { message: string } | null }> } };

/** A character as this mode shows it. */
export type ZoneCardInfo = {
  definitionId: string;
  code: string;
  name: string;
  rarity: string;
  faction: string;
  cost: number;
  presence: number;
  /** The effects' texts, one after the other; null for a character without one. */
  effect: string | null;
  /** Each effect with when it acts (zone-moment.tsx), in order; empty without one. */
  parts: ZoneEffectPart[];
  /** The effects an admin set in the EDITOR; null: the engine's own (ZONE_CARD_PROPOSALS). */
  effectSpec: ZoneEffectSpec[] | null;
};

/** The specs saved in zone_cards.effect, if the engine takes them (else the card keeps its own effect, as on the server). */
function specOf(value: unknown): ZoneEffectSpec[] | null {
  if (value === null || value === undefined) return null;
  try {
    return checkZoneCardEffect(value);
  } catch {
    return null;
  }
}

/** A card's texts and their moments, with the EDITOR's specs or its own effect. */
export function zoneEffectInfo(code: string, specs: ZoneEffectSpec[] | null): { effect: string | null; parts: ZoneEffectPart[] } {
  const parts = describeZoneCardEffect(code, specs);
  return { effect: parts.length > 0 ? parts.map((p) => p.text).join(" ") : null, parts };
}

/** One owned copy of a character with its values: what the player can put in the deck. */
export type ZoneOwnedCard = ZoneCardInfo & { instanceId: string };

/** A threat's name and district, to show it once it is revealed. */
export type ZoneThreatInfo = { name: string; district: string | null };

export type ZoneCatalog = { byCode: Map<string, ZoneCardInfo>; byDefinition: Map<string, ZoneCardInfo> };

export async function fetchZoneCatalog(): Promise<ZoneCatalog> {
  const client = getSupabase() as unknown as LooseClient;
  // The threats' names are not here: clients cannot read threat_definitions (hidden until
  // revealed), so the server sends with every reply the names of the threats it shows.
  const { data, error } = await client.from("zone_cards").select("definition_id, cost, presence, effect, card_definitions(code, name, rarity_code, faction)");
  if (error) throw new Error(error.message);
  const rows = (data ?? []) as {
    definition_id: string;
    cost: number;
    presence: number;
    effect: unknown;
    card_definitions: { code: string; name: string; rarity_code: string; faction: string } | null;
  }[];
  const byCode = new Map<string, ZoneCardInfo>();
  const byDefinition = new Map<string, ZoneCardInfo>();
  for (const row of rows) {
    const d = row.card_definitions;
    if (!d) continue;
    const spec = specOf(row.effect);
    const info: ZoneCardInfo = {
      definitionId: row.definition_id,
      code: d.code,
      name: d.name,
      rarity: d.rarity_code,
      faction: d.faction,
      cost: row.cost,
      presence: row.presence,
      ...zoneEffectInfo(d.code, spec),
      effectSpec: spec,
    };
    byCode.set(d.code, info);
    byDefinition.set(row.definition_id, info);
  }
  return { byCode, byDefinition };
}

/** One owned copy of each character that has its values in this mode. */
export async function fetchZoneCards(catalog: ZoneCatalog): Promise<ZoneOwnedCard[]> {
  const { data, error } = await getSupabase().from("card_instances").select("id, definition_id").order("acquired_at");
  if (error) throw error;
  const cards = new Map<string, ZoneOwnedCard>();
  for (const row of (data ?? []) as { id: string; definition_id: string }[]) {
    const info = catalog.byDefinition.get(row.definition_id);
    if (!info || cards.has(row.definition_id)) continue;
    cards.set(row.definition_id, { ...info, instanceId: row.id });
  }
  return [...cards.values()].sort((x, y) => x.cost - y.cost || x.code.localeCompare(y.code));
}

/**
 * The server's answer: the match, how it stands for the player, and what they see. `choice`: an
 * effect of the turn just sent asks the player to choose; the view is then the board half-way
 * through the turn, and nothing is saved until the turn is sent again with the answer.
 */
export type ZoneUpdate = {
  matchId: string;
  status: "active" | "won" | "lost" | "draw" | "abandoned";
  view: ZoneView;
  choice?: ZoneChoice;
  /** The names of the threats the view and the choice show, by id. */
  threats: Record<string, ZoneThreatInfo>;
};

type ServerReply = { match_id: string | null; status?: ZoneUpdate["status"]; view?: ZoneView; choice?: ZoneChoice; threats?: Record<string, ZoneThreatInfo> };

function updateOf(reply: ServerReply): ZoneUpdate {
  if (!reply.match_id || !reply.view || !reply.status) throw new Error("invalid_request");
  return { matchId: reply.match_id, status: reply.status, view: reply.view, ...(reply.choice ? { choice: reply.choice } : {}), threats: reply.threats ?? {} };
}

export async function startZoneMatch(cardInstanceIds: string[]): Promise<ZoneUpdate> {
  return updateOf(await invokeFunction<ServerReply>({ action: "zones_start", card_instance_ids: cardInstanceIds }));
}

/** Sends the turn: the plays, the answers given so far to the choices of its effects, the cards activated. */
export async function playZoneTurn(matchId: string, turn: number, plays: ZonePlay[], answers: number[] = [], activations: number[] = []): Promise<ZoneUpdate> {
  return updateOf(await invokeFunction<ServerReply>({ action: "zones_play", match_id: matchId, turn, plays, answers, activations }));
}

/** The match under way, if any. */
export async function fetchZoneMatch(): Promise<ZoneUpdate | null> {
  const reply = await invokeFunction<ServerReply>({ action: "zones_state" });
  return reply.match_id ? updateOf(reply) : null;
}

export async function abandonZoneMatch(matchId: string): Promise<boolean> {
  const { data, error } = await getSupabase().rpc("zone_abandon" as never, { p_match: matchId } as never);
  if (error) throw error;
  return Boolean(data);
}

/** EDITOR → Modalità a zone: an admin changes a character's Costo and Presenza (admin_save_zone_card checks it). */
export async function saveZoneCard(definitionId: string, cost: number, presence: number): Promise<void> {
  const { error } = await getSupabase().rpc("admin_save_zone_card" as never, { p_definition: definitionId, p_cost: cost, p_presence: presence } as never);
  if (error) throw error;
}

/**
 * EDITOR → Modalità a zone: an admin sets a character's effects (null: back to the engine's own).
 * One effect is saved as a single spec, the shape the server has always read.
 */
export async function saveZoneEffect(definitionId: string, specs: ZoneEffectSpec[] | null): Promise<void> {
  const effect = specs && specs.length === 1 ? specs[0] : specs;
  const { error } = await getSupabase().rpc("admin_save_zone_effect" as never, { p_definition: definitionId, p_effect: effect } as never);
  if (error) throw error;
}

export function zoneArtUrl(code: string): string {
  return withBasePath(`/cards/thumb/${code}.webp`);
}

/** A line of the engine's log in Italian for the player: codes as names, the sides as «Tu» and «Bot». */
export function describeZoneLine(text: string, nameOf: (code: string) => string): string {
  return text
    .replace(/^a: /, "Tu: ")
    .replace(/^b: /, "Bot: ")
    .replace(/\bP\d{3}\b/g, (code) => nameOf(code));
}

/** A unit named for the player: «carta coperta» when hidden, «(bot)» when it is the bot's. */
function unitName(unit: ZoneChoiceUnit, nameOf: (code: string) => string): string {
  const name = unit.covered ? "una carta coperta" : unit.code ? nameOf(unit.code) : (unit.token ?? "?");
  return unit.side === "b" ? `${name} (bot)` : name;
}

/** One thing a choice changes, in Italian (districts counted from 1). */
export function describeZoneChange(change: ZoneChoiceChange, nameOf: (code: string) => string, threatName: (id: string) => string): string {
  switch (change.kind) {
    case "presence":
      return `${unitName(change.unit, nameOf)}: Presenza ${change.from ?? "?"} → ${change.to ?? "?"} (quartiere ${change.zone + 1})`;
    case "moved":
      return `${unitName(change.unit, nameOf)} passa dal quartiere ${change.from + 1} al ${change.to + 1}`;
    case "gone":
      return `${unitName(change.unit, nameOf)} ${change.to === "eliminated" ? "viene eliminata" : change.to === "exiled" ? "esce dalla partita" : "torna in mano"} (quartiere ${change.zone + 1})`;
    case "side":
      return `${unitName(change.unit, nameOf)} passa ${change.to === "a" ? "dalla tua parte" : "dalla parte del bot"} (quartiere ${change.zone + 1})`;
    case "became":
      return `${change.from ? nameOf(change.from) : "Il gettone"} diventa ${unitName(change.unit, nameOf)} (quartiere ${change.zone + 1})`;
    case "entered":
      return `Arriva ${unitName(change.unit, nameOf)} nel quartiere ${change.zone + 1}${change.presence === null ? "" : `, Presenza ${change.presence}`}`;
    case "threat":
      return `Nuova Minaccia nel quartiere ${change.zone + 1}: ${threatName(change.threatId)}`;
    case "label": {
      const label = change.label;
      if (label.kind === "hand_card") return `Scegli ${nameOf(label.code)}${label.side === "b" ? " dalla mano del bot" : ""}`;
      if (label.kind === "deck_bottom") return `Metti ${nameOf(label.code)} in fondo al tuo mazzo`;
      return "Lascia tutto com'è";
    }
  }
}

/** What an effect showed the player, in Italian. */
export function describeZoneIntel(intel: ZoneIntel, nameOf: (code: string) => string): string {
  const names = (codes: string[]) => (codes.length > 0 ? codes.map(nameOf).join(", ") : "nessuna carta");
  switch (intel.kind) {
    case "hand":
      return intel.all ? `Mano del bot: ${names(intel.codes)}` : `Nella mano del bot: ${names(intel.codes)}`;
    case "hand_costs":
      return intel.costs.length > 0 ? `Costi delle carte in mano al bot: ${intel.costs.join(", ")}` : "Il bot non ha carte in mano";
    case "deck":
      return `${intel.own ? "In cima al tuo mazzo" : "In cima al mazzo del bot"}: ${names(intel.codes)}`;
    case "draw":
      return `Il bot ha pescato: ${names(intel.codes)}`;
    case "threat":
      return `Hai visto in anticipo la Minaccia del quartiere ${intel.zone + 1}`;
  }
}

const RARITY_RANK: Record<string, number> = { delta: 1, gamma: 2, beta: 3, alfa: 4, omega: 5 };

/**
 * A ready deck for a player who does not want to build one: the rarest and strongest characters
 * with a spread of Costo (two or three of each from 1 to 5), then the best of the rest.
 */
export function autoZoneDeck(cards: ZoneOwnedCard[], size: number): ZoneOwnedCard[] {
  const worth = (c: ZoneOwnedCard) => (RARITY_RANK[c.rarity] ?? 1) * 10 + c.presence - c.cost;
  const ranked = [...cards].sort((x, y) => worth(y) - worth(x) || x.code.localeCompare(y.code));
  const curve: Record<number, number> = { 1: 2, 2: 3, 3: 3, 4: 2, 5: 2 };
  const deck: ZoneOwnedCard[] = [];
  for (const card of ranked) {
    const bucket = Math.min(5, Math.max(1, card.cost));
    if (deck.length < size && curve[bucket] > 0) {
      deck.push(card);
      curve[bucket] -= 1;
    }
  }
  for (const card of ranked) if (deck.length < size && !deck.includes(card)) deck.push(card);
  return deck.sort((x, y) => x.cost - y.cost || x.code.localeCompare(y.code));
}

const DECK_KEY = "o-mega.zones.deck";

/** The last deck played on this device (definition ids), to offer it again. */
export function lastZoneDeck(): string[] {
  try {
    const saved = JSON.parse(localStorage.getItem(DECK_KEY) ?? "[]");
    return Array.isArray(saved) ? saved.filter((id): id is string => typeof id === "string") : [];
  } catch {
    return [];
  }
}

export function keepZoneDeck(definitionIds: string[]): void {
  try {
    localStorage.setItem(DECK_KEY, JSON.stringify(definitionIds));
  } catch {
    // Private mode: the deck is simply not remembered.
  }
}
