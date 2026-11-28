import type { ChronicleCard, ChroniclePieceKind } from "@/lib/chronicle";
import { getSupabase } from "@/lib/supabase/client";
import type { Json } from "@/types/database";

// Editor → Cronache (SPEC §8.9): admins only, every function checks is_admin() on the server.

export type AdminChronicleCard = {
  code: string;
  name: string;
  rarity: string;
  rarity_code: string;
  rank: number;
  faction: string;
  /** Every drawing; `exclusive` ones (not in packs) are those made for a Cronaca. */
  variants: { style: string; name: string; exclusive: boolean }[];
};

export type AdminChroniclePiece = {
  tier: number;
  kind: ChroniclePieceKind;
  name: string;
  sub?: string;
  text?: string;
  tag?: string;
  initial?: string;
  code?: string | null;
  style?: string | null;
};

export type AdminChronicleTier = {
  tier: number;
  track: "free" | "premium";
  coins: number;
  packs: number;
  shards: number;
  cards: { code: string; name: string; style: string | null; style_name: string | null }[];
};

export type AdminChronicle = {
  id: string;
  month: string;
  starts_at: string;
  ends_at: string;
  title: string;
  description: string;
  protagonist: ChronicleCard;
  pieces: AdminChroniclePiece[];
  premium_price: number;
  tier_points: number;
  daily_cap: number;
  play_points: number;
  win_points: number;
  first_of_day_points: number;
  is_active: boolean;
  tier_count: number;
  tiers: AdminChronicleTier[];
  stats: { players: number; cards: number; premium: number; completed: number };
};

export type AdminChronicles = {
  chronicles: AdminChronicle[];
  cards: AdminChronicleCard[];
  defaults: {
    premium_price: number;
    tier_points: number;
    daily_cap: number;
    play_points: number;
    win_points: number;
    first_of_day_points: number;
    max_shards: number;
  };
  server_now: string;
};

/** A prize as the editor holds it: cards as "P057" or "P057:prima-loro". */
export type TierDraft = { tier: number; track: "free" | "premium"; coins: number; packs: number; shards: number; cards: string[] };

export async function fetchAdminChronicles(): Promise<AdminChronicles> {
  const { data, error } = await getSupabase().rpc("admin_list_chronicles");
  if (error) throw error;
  return data as unknown as AdminChronicles;
}

export async function saveAdminChronicle(id: string | null, draft: Record<string, unknown>): Promise<AdminChronicles> {
  const { data, error } = await getSupabase().rpc("admin_save_chronicle", {
    // The generated type has no null, but the function takes it: a new Cronaca.
    p_id: id as string,
    p_data: draft as unknown as Json,
  });
  if (error) throw error;
  return data as unknown as AdminChronicles;
}

export async function setAdminChronicleActive(id: string, active: boolean): Promise<AdminChronicles> {
  const { data, error } = await getSupabase().rpc("admin_set_chronicle_active", { p_id: id, p_active: active });
  if (error) throw error;
  return data as unknown as AdminChronicles;
}

export async function deleteAdminChronicle(id: string): Promise<AdminChronicles> {
  const { data, error } = await getSupabase().rpc("admin_delete_chronicle", { p_id: id });
  if (error) throw error;
  return data as unknown as AdminChronicles;
}

/** Targets of a month ("YYYY-MM"): one per day. */
export function tierCountOf(month: string): number {
  const [year, number] = month.split("-").map(Number);
  if (!year || !number) return 0;
  return new Date(Date.UTC(year, number, 0)).getUTCDate();
}

/** Targets with a pack on both tracks: every six from the fifth, all odd, so never on a piece of the chart. */
export function milestoneTiers(count: number): number[] {
  const tiers: number[] = [];
  for (let tier = 5; tier < count; tier += 6) tiers.push(tier);
  return tiers;
}

/** The premium target with a cornice's worth of Schegge (docs/PASS.md §7): the 25th, when not a milestone. */
const SHARDS_TIER = 25;

/**
 * The prizes of the starting model (docs/PASS.md §7), from the chart. Free: 20 coins, a pack at
 * the milestones and at the last target. Premium: 30 coins on odd targets and 2 packs at the
 * milestones; on a piece the card of its character up to Alfa (rank 4), the drawing of a moment
 * of the protagonist, otherwise 2 Schegge; at the last target the special variant.
 */
export function templateTiers({
  count,
  pieces,
  cards,
  protagonistCode,
  specialStyle,
}: {
  count: number;
  pieces: AdminChroniclePiece[];
  cards: AdminChronicleCard[];
  protagonistCode: string;
  specialStyle: string | null;
}): TierDraft[] {
  const milestones = new Set(milestoneTiers(count));
  const byTier = new Map(pieces.map((piece) => [piece.tier, piece]));
  const rankOf = (code: string) => cards.find((card) => card.code === code)?.rank ?? 99;
  const empty = (tier: number, track: TierDraft["track"]): TierDraft => ({ tier, track, coins: 0, packs: 0, shards: 0, cards: [] });
  const drafts: TierDraft[] = [];

  for (let tier = 1; tier <= count; tier += 1) {
    const free = empty(tier, "free");
    const premium = empty(tier, "premium");
    const piece = byTier.get(tier);

    if (tier === count) {
      free.packs = 1;
      if (specialStyle) premium.cards = [`${protagonistCode}:${specialStyle}`];
      else premium.packs = 2;
    } else if (milestones.has(tier)) {
      free.packs = 1;
      premium.packs = 2;
    } else {
      free.coins = 20;
      if (piece) {
        if (piece.kind === "moment") {
          if (piece.code && piece.style) premium.cards = [`${piece.code}:${piece.style}`];
          else premium.packs = 2;
        } else if (piece.code && rankOf(piece.code) <= 4) {
          premium.cards = [piece.code];
        } else {
          premium.shards = 2;
        }
      } else if (tier === SHARDS_TIER) {
        premium.shards = 3;
      } else {
        premium.coins = 30;
      }
    }
    drafts.push(free, premium);
  }
  return drafts;
}

/** The pieces on the even targets, in order, and the last one on the last target. */
export function spreadPieces(pieces: AdminChroniclePiece[], count: number): AdminChroniclePiece[] {
  return pieces.map((piece, index) => ({
    ...piece,
    tier: index === pieces.length - 1 && pieces.length > 1 ? count : Math.min(count, (index + 1) * 2),
  }));
}

/** "P057:prima-loro, P055" → the entries; spaces and empty parts ignored. */
export function parseCardList(text: string): string[] {
  return text
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
}

/** The entries the catalog does not know: a missing code or a drawing that card does not have. */
export function unknownCards(entries: string[], cards: AdminChronicleCard[]): string[] {
  return entries.filter((entry) => {
    const [code, style] = entry.split(":");
    const card = cards.find((candidate) => candidate.code === code);
    return !card || (style !== undefined && !card.variants.some((variant) => variant.style === style));
  });
}

/** In words, for the summary of a target: «20 monete · 1 pacchetto · P055». */
export function describeTierDraft(draft: TierDraft | undefined): string {
  if (!draft) return "—";
  const parts: string[] = [];
  if (draft.coins > 0) parts.push(`${draft.coins} monete`);
  if (draft.packs > 0) parts.push(draft.packs === 1 ? "1 pacchetto" : `${draft.packs} pacchetti`);
  if (draft.shards > 0) parts.push(draft.shards === 1 ? "1 Scheggia" : `${draft.shards} Schegge`);
  parts.push(...draft.cards);
  return parts.length > 0 ? parts.join(" · ") : "—";
}

/** The prizes of a saved Cronaca as drafts. */
export function draftsFrom(chronicle: AdminChronicle): TierDraft[] {
  return chronicle.tiers.map((tier) => ({
    tier: tier.tier,
    track: tier.track,
    coins: tier.coins,
    packs: tier.packs,
    shards: tier.shards,
    cards: tier.cards.map((card) => (card.style ? `${card.code}:${card.style}` : card.code)),
  }));
}
