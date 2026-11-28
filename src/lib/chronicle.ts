import type { EventRewardCard } from "@/lib/events";
import { forget, keepSeen, lastSeen } from "@/lib/last-seen";
import { describeShards } from "@/lib/shard-rewards";
import { getSupabase } from "@/lib/supabase/client";

// La Cronaca del mese (SPEC §8.9, docs/PASS.md). The server decides points, targets and prizes;
// the app only reads them, buys the premium track and marks what the player saw.

/** A card of the catalog, with the drawing of a variant when it has one. */
export type ChronicleCard = EventRewardCard;

export type ChronicleReward = { coins: number; packs: number; shards: number; cards: ChronicleCard[] };

export type ChronicleTier = {
  tier: number;
  /** Total points that reach it. */
  points: number;
  free: ChronicleReward | null;
  premium: ChronicleReward | null;
  reached: boolean;
};

/** What a piece of the story chart is to the protagonist; it sets the colour of its arrow. */
export type ChroniclePieceKind = "moment" | "ally" | "enemy" | "shift" | "oracle" | "passage";

export const PIECE_KINDS: Record<ChroniclePieceKind, { label: string; text: string; border: string }> = {
  moment: { label: "La sua storia", text: "text-comic-yellow", border: "border-comic-yellow" },
  passage: { label: "La sua storia", text: "text-comic-yellow", border: "border-comic-yellow" },
  ally: { label: "Lo tiene in vita", text: "text-comic-cyan", border: "border-comic-cyan" },
  enemy: { label: "Contro di lui", text: "text-comic-magenta", border: "border-comic-magenta" },
  shift: { label: "Il suo passato", text: "text-comic-orange", border: "border-comic-orange" },
  oracle: { label: "Sa come finirà", text: "text-foreground", border: "border-foreground" },
};

export type ChroniclePiece =
  | { tier: number; kind: ChroniclePieceKind; locked: true }
  | {
      tier: number;
      kind: ChroniclePieceKind;
      locked: false;
      name: string;
      sub?: string;
      text?: string;
      tag?: string;
      /** A person who is not on a card: shown as a medallion with this letter. */
      initial?: string;
      code?: string;
      style?: string;
      card: ChronicleCard | null;
    };

export type ChronicleUnseen = {
  tier: number;
  track: "free" | "premium";
  coins: number;
  packs: number;
  shards: number;
  opening_ids: string[];
};

export type Chronicle = {
  id: string;
  /** First day of the month, YYYY-MM-DD. */
  month: string;
  title: string;
  description: string;
  starts_at: string;
  ends_at: string;
  protagonist: ChronicleCard;
  tier_count: number;
  tier_points: number;
  daily_cap: number;
  points: { play: number; win: number; first_of_day: number };
  premium_price: number;
  pieces: ChroniclePiece[];
  tiers: ChronicleTier[];
  me: {
    total: number;
    today: number;
    reached: number;
    premium: boolean;
    /** The pass card, given the first time the player opened the Cronaca this month. */
    card: { opening_id: string | null; seen: boolean; granted_at: string } | null;
    unseen: ChronicleUnseen[];
  };
};

export type ChronicleNext = { month: string; title: string; starts_at: string; protagonist: ChronicleCard } | null;

export type ChronicleStatus = { chronicle: Chronicle | null; next: ChronicleNext; server_now: string };

/** The running Cronaca; the first call of the month gives the pass card. */
export async function fetchChronicle(): Promise<ChronicleStatus> {
  const { data, error } = await getSupabase().rpc("get_chronicle");
  if (error) throw error;
  return keepSeen("chronicle", data as unknown as ChronicleStatus);
}

export const seenChronicle = () => lastSeen<ChronicleStatus>("chronicle");

/** Buys the premium track: the premium prizes of the targets already reached are paid at once. */
export async function buyChroniclePremium(): Promise<ChronicleStatus> {
  const { data, error } = await getSupabase().rpc("buy_chronicle_premium");
  if (error) throw error;
  forget("packStatus");
  return keepSeen("chronicle", data as unknown as ChronicleStatus);
}

export async function markChronicleSeen(chronicleId: string): Promise<void> {
  const { error } = await getSupabase().rpc("mark_chronicle_rewards_seen", { p_chronicle: chronicleId });
  if (error) throw error;
  forget("chronicle");
}

export type MatchChroniclePoints = { points: number; title: string; protagonist: string };

/** What a match (or an Emergenza run) earned the player in the Cronaca, or null. */
export async function fetchChroniclePointsFor(refId: string): Promise<MatchChroniclePoints | null> {
  const { data, error } = await getSupabase().rpc("get_chronicle_points_for", { p_ref_id: refId });
  if (error) throw error;
  if (data) forget("chronicle");
  return data as unknown as MatchChroniclePoints | null;
}

export function describeChroniclePoints(points: MatchChroniclePoints): string {
  return `+${points.points} punti Cronaca`;
}

/** The reveals still to play: the pass card first, then the cards and packs of the prizes. */
export function unseenChronicleOpenings(chronicle: Chronicle): string[] {
  const card = chronicle.me.card;
  const first = card && !card.seen && card.opening_id ? [card.opening_id] : [];
  return [...first, ...chronicle.me.unseen.flatMap((reward) => reward.opening_ids)];
}

/** Whether something new waits for the player: the pass card or a prize not seen yet. */
export function hasUnseenChronicle(chronicle: Chronicle): boolean {
  return Boolean(chronicle.me.card && !chronicle.me.card.seen) || chronicle.me.unseen.length > 0;
}

/** «dicembre 2026» from the first day of the month. */
export function chronicleMonthLabel(month: string): string {
  const [year, number] = month.split("-").map(Number);
  const names = [
    "gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno",
    "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre",
  ];
  return `${names[(number ?? 1) - 1] ?? ""} ${year ?? ""}`.trim();
}

/** The parts of a prize, in words: «20 monete», «1 pacchetto», «2 Schegge», a card by name. */
export function describeChronicleReward(reward: ChronicleReward | null): string[] {
  if (!reward) return [];
  const parts: string[] = [];
  if (reward.coins > 0) parts.push(`${reward.coins} monete`);
  if (reward.packs > 0) parts.push(reward.packs === 1 ? "1 pacchetto" : `${reward.packs} pacchetti`);
  const shards = describeShards(reward.shards);
  if (shards) parts.push(shards);
  for (const card of reward.cards) parts.push(card.variant ? `${card.name} ★ ${card.variant.name}` : card.name);
  return parts;
}

/** Progress inside the current target: points past the last target reached, out of one target. */
export function chronicleProgress(chronicle: Chronicle): { done: boolean; into: number; of: number; fraction: number } {
  const done = chronicle.me.reached >= chronicle.tier_count;
  const into = done ? chronicle.tier_points : chronicle.me.total - chronicle.me.reached * chronicle.tier_points;
  return { done, into, of: chronicle.tier_points, fraction: Math.max(0, Math.min(1, into / chronicle.tier_points)) };
}
