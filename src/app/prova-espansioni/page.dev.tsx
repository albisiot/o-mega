"use client";

// The expansion filter of the admin card pickers (SPEC §7.1, «Espansioni»), to look at it without an
// admin account. A development-only page: next.config.ts serves *.dev.tsx pages in `next dev` only,
// so it is never part of the published site. The catalog is the real one (public); before the
// expansions reach the database (20261128100000_card_sets.sql) the page fills them from BATCHES.
// Nothing is saved.
//   /prova-espansioni/   a reward picker (up to 10 cards) and an unlimited one, with «Filtri» → Espansione, and the
//                        button that renames the expansions (it answers «not an admin» without an admin account)

import { useEffect, useMemo, useState } from "react";
import { AdminCardPicker, useAdminCardReference } from "@/components/admin-card-filter";
import { CardSetButton } from "@/components/card-set-admin";
import { EventShell } from "@/components/event-details";
import type { AdminCardReference } from "@/lib/catalog";
import { fetchCatalog, type CatalogCard } from "@/lib/collection";

/** The batches of the migration, only for the page before the database has them. */
const BATCHES: [string, string, number, number][] = [
  ["origini", "Origini", 1, 12],
  ["nuova_megara", "Nuova Megara", 13, 60],
  ["nuovi_volti", "Nuovi volti", 61, 80],
  ["robot_mostri", "Robot e mostri", 81, 92],
  ["alieni_macchine", "Alieni e macchine", 93, 104],
  ["compendio_1", "Compendio I", 105, 114],
  ["quattro_poteri", "Quattro poteri", 115, 122],
  ["dagli_spunti", "Dagli spunti", 123, 132],
  ["compendio_2", "Compendio II", 133, 142],
  ["compendio_3", "Compendio III", 143, 187],
  ["compendio_4", "Compendio IV", 188, 217],
  ["poteri_backlog", "Poteri del backlog", 218, 231],
  ["mille_soli", "Mille Soli", 232, 261],
  ["marche_arcadia", "Marche di Arcadia", 262, 291],
  ["segnati", "Segnati", 292, 351],
  ["nuove_leve", "Nuove leve", 352, 411],
];

function withBatches(reference: AdminCardReference): AdminCardReference {
  if (reference.sets.length > 0) return reference;
  const setOf = (code: string) => {
    const number = Number(code.slice(1));
    return BATCHES.find(([, , first, last]) => number >= first && number <= last)?.[0] ?? null;
  };
  return {
    ...reference,
    sets: BATCHES.map(([code, name], index) => ({ code, name, position: index + 1 })),
    facts: new Map([...reference.facts].map(([code, facts]) => [code, { ...facts, set_code: setOf(code) }])),
  };
}

export default function ExpansionsTestPage() {
  const loaded = useAdminCardReference();
  const reference = useMemo(() => (loaded ? withBatches(loaded) : null), [loaded]);
  const [catalog, setCatalog] = useState<CatalogCard[] | null>(null);
  const [prize, setPrize] = useState<string[]>([]);
  const [chosen, setChosen] = useState<string[]>([]);

  useEffect(() => {
    fetchCatalog().then((cards) => setCatalog(cards.filter((card) => card.unlockLevel === null)));
  }, []);

  const cards = useMemo(
    () => (catalog ?? []).map((card) => ({ code: card.code, name: card.name, rarity: card.rarity.name, variants: [] })),
    [catalog],
  );

  return (
    <EventShell title="Prova espansioni">
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto">
        {!catalog || !reference ? (
          <p className="text-sm font-medium text-muted">Caricamento…</p>
        ) : (
          <>
            <AdminCardPicker cards={cards} chosen={prize} onChange={setPrize} max={10} reference={reference} label="Carte premio" />
            <p className="text-xs font-semibold text-muted">Scelte: {prize.join(", ") || "nessuna"}</p>
            <AdminCardPicker cards={cards} chosen={chosen} onChange={setChosen} reference={reference} label="Carte senza limite" />
            <CardSetButton className="self-start" onRenamed={() => undefined} />
            <p className="text-xs font-semibold text-muted">
              Scelte: {chosen.length} {chosen.length > 0 && `(${chosen[0]} … ${chosen.at(-1)})`}
            </p>
          </>
        )}
      </div>
    </EventShell>
  );
}
