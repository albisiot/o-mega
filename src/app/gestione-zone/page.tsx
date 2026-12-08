"use client";

// EDITOR → Quartieri (docs/ZONES.md, phase 1): the Costo and Presenza of every character in the
// modalità a zone, for admins only. They are written per card, never by a formula: the first ones
// came from Claude's proposal (20261206100000_zones_mode.sql), and an admin changes them here.
// Touching a card opens its sheet (zone-card-editor.tsx), where its effect can be changed too:
// the engine's own, or one built from a template. admin_save_zone_card and admin_save_zone_effect
// check the admin; matches under way keep their numbers and effects.

import { useEffect, useState } from "react";
import { checkZoneEffectSpec, describeZoneEffectSpec, ZONE_CARD_PROPOSALS, type ZoneEffectSpec } from "@o-mega/game-engine";
import { useRequireSignedIn } from "@/components/auth-provider";
import { BackLink } from "@/components/comic-parts";
import { LoadingScreen } from "@/components/loading-screen";
import { ZoneCardEditor, type ZoneCardDraft } from "@/components/zone-card-editor";
import { ZoneEffectText, ZoneMomentBar } from "@/components/zone-moment";
import { describeServerError } from "@/lib/errors";
import { getSupabase } from "@/lib/supabase/client";
import { useIsAdmin } from "@/lib/use-is-admin";
import { useLockedScreen } from "@/lib/use-locked-screen";
import { fetchZoneCatalog, saveZoneCard, saveZoneEffect, zoneArtUrl, zoneMomentOf } from "@/lib/zones";

const RARITIES = ["delta", "gamma", "beta", "alfa", "omega"] as const;
const RARITY_NAMES: Record<string, string> = { delta: "Delta", gamma: "Gamma", beta: "Beta", alfa: "Alfa", omega: "Omega" };

type Row = {
  definitionId: string;
  code: string;
  name: string;
  rarity: string;
  cost: number | null;
  presence: number | null;
  /** The effect set here; null: the engine's own. */
  effectSpec: ZoneEffectSpec | null;
};

/** The text on the card: the effect set here, or the engine's own. */
const effectText = (row: Row) => (row.effectSpec ? describeZoneEffectSpec(row.effectSpec) : (ZONE_CARD_PROPOSALS[row.code]?.text ?? null));

export default function ZoneValuesAdminPage() {
  useRequireSignedIn();
  const isAdmin = useIsAdmin();
  const [rows, setRows] = useState<Row[] | null>(null);
  const [query, setQuery] = useState("");
  const [rarity, setRarity] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<Record<string, { cost: string; presence: string }>>({});
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [sheetMessage, setSheetMessage] = useState<string | null>(null);
  useLockedScreen(isAdmin === true);

  async function load(): Promise<Row[]> {
    const [catalog, definitions] = await Promise.all([
      fetchZoneCatalog(),
      getSupabase().from("card_definitions").select("id, code, name, rarity_code").eq("is_active", true).order("code"),
    ]);
    if (definitions.error) throw definitions.error;
    return (definitions.data ?? []).map((d) => {
      const values = catalog.byDefinition.get(d.id);
      return {
        definitionId: d.id,
        code: d.code,
        name: d.name,
        rarity: d.rarity_code,
        cost: values?.cost ?? null,
        presence: values?.presence ?? null,
        effectSpec: values?.effectSpec ?? null,
      };
    });
  }

  useEffect(() => {
    if (isAdmin !== true) return;
    let live = true;
    load()
      .then((found) => live && setRows(found))
      .catch((cause) => live && setMessage(describeServerError(cause)));
    return () => {
      live = false;
    };
  }, [isAdmin]);

  if (isAdmin === null || (isAdmin && rows === null && !message)) return <LoadingScreen label="Carico i Quartieri…" />;
  if (!isAdmin) return <p className="p-6 text-center text-sm font-semibold text-comic-magenta">Questa pagina è riservata agli amministratori.</p>;

  const wanted = query.trim().toLowerCase();
  const shown = (rows ?? []).filter(
    (r) => (!rarity || r.rarity === rarity) && (!wanted || r.code.toLowerCase().includes(wanted) || r.name.toLowerCase().includes(wanted)),
  );
  const missing = (rows ?? []).filter((r) => r.cost === null).length;

  async function save(row: Row) {
    const draft = drafts[row.definitionId];
    const cost = Number(draft?.cost ?? row.cost);
    const presence = Number(draft?.presence ?? row.presence);
    if (!Number.isInteger(cost) || cost < 0 || cost > 9 || !Number.isInteger(presence) || presence < 0 || presence > 30) {
      setMessage("Costo da 0 a 9, Presenza da 0 a 30, numeri interi.");
      return;
    }
    setBusy(row.definitionId);
    setMessage(null);
    try {
      await saveZoneCard(row.definitionId, cost, presence);
      setRows((rows ?? []).map((r) => (r.definitionId === row.definitionId ? { ...r, cost, presence } : r)));
      setDrafts((all) => {
        const rest = { ...all };
        delete rest[row.definitionId];
        return rest;
      });
      setMessage(`${row.name}: Costo ${cost}, Presenza ${presence}. Salvato.`);
    } catch (cause) {
      setMessage(describeServerError(cause));
    } finally {
      setBusy(null);
    }
  }

  /** The sheet's Salva: the values if they changed, then the effect if it changed. */
  async function saveSheet(row: Row, draft: ZoneCardDraft) {
    setBusy(row.definitionId);
    setSheetMessage(null);
    try {
      if (draft.effect) checkZoneEffectSpec(draft.effect);
      if (draft.cost !== row.cost || draft.presence !== row.presence) await saveZoneCard(row.definitionId, draft.cost, draft.presence);
      if (JSON.stringify(draft.effect) !== JSON.stringify(row.effectSpec)) await saveZoneEffect(row.definitionId, draft.effect);
      setRows((rows ?? []).map((r) => (r.definitionId === row.definitionId ? { ...r, cost: draft.cost, presence: draft.presence, effectSpec: draft.effect } : r)));
      setOpen(null);
      setMessage(`${row.name}: salvato.`);
    } catch (cause) {
      setSheetMessage(describeServerError(cause));
    } finally {
      setBusy(null);
    }
  }

  const sheetRow = open ? (rows ?? []).find((r) => r.definitionId === open) : undefined;

  return (
    <div className="game-shell relative text-foreground">
      <header className="flex shrink-0 items-center gap-2 px-3 pb-1 pt-2">
        <BackLink href="/editor" />
        <div className="min-w-0">
          <h1 className="font-display text-2xl uppercase leading-8">Quartieri</h1>
          <p className="truncate text-[11px] leading-4 text-faint">Costo, Presenza ed effetti · tocca una carta per la sua scheda</p>
        </div>
      </header>
      <div className="mx-auto flex w-full max-w-md shrink-0 flex-col gap-1.5 px-3 pb-2">
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Cerca per nome o codice"
          className="min-h-10 rounded-md border-2 border-black bg-panel px-2 text-[14px]"
        />
        <div className="flex gap-1">
          <button type="button" onClick={() => setRarity(null)} className={`btn min-h-8 flex-1 px-1 text-[11px] ${rarity === null ? "btn-primary" : "btn-ghost"}`}>
            Tutte
          </button>
          {RARITIES.map((r) => (
            <button key={r} type="button" onClick={() => setRarity(r)} className={`btn min-h-8 flex-1 px-1 text-[11px] ${rarity === r ? "btn-primary" : "btn-ghost"}`}>
              {RARITY_NAMES[r]}
            </button>
          ))}
        </div>
        {missing > 0 && <p className="text-[12px] font-bold leading-4 text-comic-yellow">{missing} personaggi senza valori: non si possono mettere nel mazzo.</p>}
        {message && <p className="text-[12px] font-bold leading-4 text-comic-cyan">{message}</p>}
      </div>
      <main className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <ul className="mx-auto flex w-full max-w-md flex-col gap-1 px-3 pb-[calc(env(safe-area-inset-bottom)+16px)]">
          {shown.map((row) => {
            const draft = drafts[row.definitionId];
            const cost = draft?.cost ?? (row.cost === null ? "" : String(row.cost));
            const presence = draft?.presence ?? (row.presence === null ? "" : String(row.presence));
            const changed = draft !== undefined;
            const effect = effectText(row);
            const moment = zoneMomentOf(row.code, row.effectSpec);
            const setDraft = (field: "cost" | "presence", value: string) =>
              setDrafts({ ...drafts, [row.definitionId]: { cost, presence, [field]: value.replace(/\D/g, "").slice(0, 2) } });
            return (
              <li key={row.definitionId} className={`flex items-center gap-2 rounded-md border-2 p-1 ${row.cost === null ? "border-comic-yellow" : "border-black"} bg-panel`}>
                <span className="relative h-11 w-9 shrink-0 overflow-hidden rounded-sm bg-black">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={zoneArtUrl(row.code)} alt="" className="h-full w-full object-cover object-[50%_18%]" />
                  {effect && moment && <ZoneMomentBar moment={moment} className="absolute bottom-[2px] left-[2px] right-[2px] ring-1 ring-black" />}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setSheetMessage(null);
                    setOpen(row.definitionId);
                  }}
                  aria-label={`Apri la scheda di ${row.name}`}
                  className="min-w-0 flex-1 text-left"
                >
                  <span className="block truncate text-[12px] font-extrabold leading-4">
                    {row.name} <span className="font-bold text-faint">{row.code} · {RARITY_NAMES[row.rarity] ?? row.rarity}</span>
                  </span>
                  <span className="line-clamp-2 block text-[10px] leading-3 text-muted">
                    {row.effectSpec && <span className="mr-1 rounded-sm bg-comic-cyan px-0.5 text-[8px] font-black uppercase text-black">mod.</span>}
                    {effect ? <ZoneEffectText moment={moment} text={effect} /> : "Nessun effetto."}
                  </span>
                </button>
                <label className="flex shrink-0 flex-col items-center text-[9px] font-bold uppercase leading-3 text-faint">
                  Costo
                  <input inputMode="numeric" value={cost} onChange={(event) => setDraft("cost", event.target.value)} className="h-8 w-9 rounded-md border-2 border-black bg-comic-yellow text-center text-[14px] font-black text-black" />
                </label>
                <label className="flex shrink-0 flex-col items-center text-[9px] font-bold uppercase leading-3 text-faint">
                  Pres.
                  <input inputMode="numeric" value={presence} onChange={(event) => setDraft("presence", event.target.value)} className="h-8 w-9 rounded-md border-2 border-black bg-white text-center text-[14px] font-black text-black" />
                </label>
                <button
                  type="button"
                  disabled={!changed || busy !== null || cost === "" || presence === ""}
                  onClick={() => void save(row)}
                  className="btn btn-primary min-h-9 shrink-0 px-2 text-[11px] disabled:opacity-35"
                >
                  {busy === row.definitionId ? "…" : "Salva"}
                </button>
              </li>
            );
          })}
        </ul>
      </main>
      {sheetRow && (
        <ZoneCardEditor
          key={sheetRow.definitionId}
          code={sheetRow.code}
          name={sheetRow.name}
          rarity={RARITY_NAMES[sheetRow.rarity] ?? sheetRow.rarity}
          initial={{ cost: sheetRow.cost ?? 0, presence: sheetRow.presence ?? 0, effect: sheetRow.effectSpec }}
          busy={busy === sheetRow.definitionId}
          message={sheetMessage}
          onSave={(draft) => void saveSheet(sheetRow, draft)}
          onClose={() => setOpen(null)}
        />
      )}
    </div>
  );
}
