"use client";

import { useRef, useState } from "react";
import { Sheet } from "@/components/sheet";
import { CARD_SET_NAME_MAX, cleanCardSetName, fetchCardSets, renameCardSet, type AdminCardSet } from "@/lib/card-sets-admin";
import { describeServerError } from "@/lib/errors";

/**
 * A button that opens the expansions (the batches the cards were created in) with their names,
 * which an admin can change; the server checks the admin and the name. Read each time it opens.
 */
export function CardSetButton({
  onRenamed,
  className = "",
}: {
  /** The expansions after a rename, to show the new names at once. */
  onRenamed: (sets: AdminCardSet[]) => void;
  className?: string;
}) {
  const sheetRef = useRef<HTMLDialogElement>(null);
  const [sets, setSets] = useState<AdminCardSet[] | null>(null);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  /** Reads the expansions each time the sheet opens, so the names are the server's. */
  async function load() {
    setError(null);
    setNotice(null);
    try {
      const next = await fetchCardSets();
      setSets(next);
      setDrafts(Object.fromEntries(next.map((entry) => [entry.code, entry.name])));
    } catch (cause) {
      setError(describeServerError(cause));
    }
  }

  async function save(entry: AdminCardSet) {
    const name = cleanCardSetName(drafts[entry.code] ?? "");
    if (!name) return;
    setSaving(entry.code);
    setError(null);
    setNotice(null);
    try {
      const next = await renameCardSet(entry.code, name);
      setSets(next);
      setDrafts((current) => ({ ...current, [entry.code]: next.find((set) => set.code === entry.code)?.name ?? name }));
      setNotice(`Salvato: «${name}».`);
      onRenamed(next);
    } catch (cause) {
      setError(describeServerError(cause));
    } finally {
      setSaving(null);
    }
  }

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => {
          sheetRef.current?.showModal();
          void load();
        }}
        className={`btn btn-ghost ${className}`}
      >
        Espansioni: rinomina
      </button>
      <Sheet sheetRef={sheetRef} title="Espansioni">
        <p className="text-xs font-medium text-muted">
          Le carte create insieme, dalla Delta alla Omega. Nei filtri delle carte dell&apos;editor scegli un&apos;espansione per
          prenderle tutte in un colpo. Qui puoi cambiare il nome; i personaggi nuovi arrivano con un&apos;espansione nuova.
        </p>
        <div aria-live="polite" className="empty:hidden">
          {error && <p className="text-sm font-bold text-comic-magenta">{error}</p>}
          {notice && <p className="text-sm font-bold text-comic-cyan">{notice}</p>}
        </div>
        {!sets && !error && <p className="text-sm font-medium text-muted">Caricamento delle espansioni…</p>}
        {sets && (
          <ol className="flex flex-col gap-2">
            {sets.map((entry) => {
              const draft = drafts[entry.code] ?? entry.name;
              const clean = cleanCardSetName(draft);
              const changed = clean !== null && clean !== entry.name;
              return (
                <li key={entry.code} className="flex flex-col gap-1 bg-panel px-2.5 py-2">
                  <label htmlFor={`card-set-${entry.code}`} className="text-xs font-bold text-muted">
                    {entry.position}ª espansione · {entry.cards === 1 ? "1 carta" : `${entry.cards} carte`}
                  </label>
                  <div className="flex gap-2">
                    <input
                      id={`card-set-${entry.code}`}
                      value={draft}
                      maxLength={CARD_SET_NAME_MAX}
                      onChange={(event) => setDrafts((current) => ({ ...current, [entry.code]: event.target.value }))}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" && changed) void save(entry);
                      }}
                      autoComplete="off"
                      className="input-comic min-w-0 flex-1"
                    />
                    <button
                      type="button"
                      onClick={() => void save(entry)}
                      disabled={!changed || saving !== null}
                      className="btn btn-primary shrink-0 disabled:opacity-50"
                    >
                      {saving === entry.code ? "…" : "Salva"}
                    </button>
                  </div>
                  {clean === null && <p className="text-xs font-bold text-comic-magenta">Da 1 a {CARD_SET_NAME_MAX} caratteri.</p>}
                </li>
              );
            })}
          </ol>
        )}
      </Sheet>
    </>
  );
}
