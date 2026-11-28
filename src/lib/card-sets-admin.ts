import { getSupabase } from "@/lib/supabase/client";

/** An expansion as the admin pages list it: the batch some cards were created in. */
export type AdminCardSet = { code: string; name: string; position: number; cards: number };

/** The longest name of an expansion (card_sets.name; the server checks it). */
export const CARD_SET_NAME_MAX = 40;

export async function fetchCardSets(): Promise<AdminCardSet[]> {
  const { data, error } = await getSupabase().rpc("admin_list_card_sets");
  if (error) throw error;
  return data as unknown as AdminCardSet[];
}

/** Renames an expansion; the server trims the name and refuses an empty or taken one. */
export async function renameCardSet(code: string, name: string): Promise<AdminCardSet[]> {
  const { data, error } = await getSupabase().rpc("admin_rename_card_set", { p_code: code, p_name: name });
  if (error) throw error;
  return data as unknown as AdminCardSet[];
}

/** The name as the server will keep it, or null when it cannot be saved (empty or too long). */
export function cleanCardSetName(name: string): string | null {
  const trimmed = name.trim();
  return trimmed.length >= 1 && trimmed.length <= CARD_SET_NAME_MAX ? trimmed : null;
}
