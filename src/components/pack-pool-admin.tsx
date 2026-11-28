"use client";

import { useMemo, useRef, useState } from "react";
import { AdminCardFilterBar, useAdminCardReference } from "@/components/admin-card-filter";
import { CardSetButton } from "@/components/card-set-admin";
import { BackLink } from "@/components/comic-parts";
import {
  activeAdminFilterCount,
  EMPTY_ADMIN_CARD_FILTER,
  filterAdminCards,
  withCardFacts,
  type AdminCardFilter,
  type FilterSet,
} from "@/lib/admin-card-filter";
import { thumbArtUrl } from "@/lib/art";
import { withBasePath } from "@/lib/base-path";
import { sortCards, type CardOrder } from "@/lib/card-sort";
import { forgetAdminCardReference } from "@/lib/catalog";
import { describeServerError } from "@/lib/errors";
import {
  fetchPackPool,
  rarityCount,
  setCardsInPacks,
  type PackPool,
  type PackPoolCard,
  type PackPoolRarity,
} from "@/lib/pack-pool-admin";
import { useLockedScreen } from "@/lib/use-locked-screen";

/**
 * Ticks the cards packs can give; every change is saved on the server at once. The page fits
 * the phone and never scrolls (see .game-shell): search and filters stay on top, and only the
 * list scrolls, inside its panel.
 */
export function PackPoolAdmin({ initial }: { initial: PackPool }) {
  useLockedScreen(true);
  const [pool, setPool] = useState(initial);
  const [filter, setFilter] = useState<AdminCardFilter>(EMPTY_ADMIN_CARD_FILTER);
  const [order, setOrder] = useState<CardOrder>("name");
  const reference = useAdminCardReference();
  const [error, setError] = useState<string | null>(null);
  // The names after a rename here, before the public catalog is read again.
  const [renamedSets, setRenamedSets] = useState<FilterSet[] | null>(null);
  const sets = renamedSets ?? reference?.sets ?? [];
  // Only the answer to the latest change is shown: an older one would undo newer ticks.
  const latest = useRef(0);

  async function apply(codes: string[], inPacks: boolean) {
    if (codes.length === 0) return;
    const id = ++latest.current;
    setError(null);
    setPool((current) => ({
      ...current,
      cards: current.cards.map((card) => (codes.includes(card.code) ? { ...card, in_packs: inPacks } : card)),
    }));
    try {
      const next = await setCardsInPacks(codes, inPacks);
      if (id === latest.current) setPool(next);
    } catch (cause) {
      setError(describeServerError(cause));
      // Back to what the server has.
      try {
        const fresh = await fetchPackPool();
        if (id === latest.current) setPool(fresh);
      } catch {
        // The error above is already shown.
      }
    }
  }

  const catalog = pool.trait_catalog ?? reference?.catalog ?? [];
  // The payload has rarity and traits; the faction comes from the public catalog.
  const cards = useMemo(() => withCardFacts(pool.cards, reference?.facts ?? null), [pool.cards, reference]);
  const found = sortCards(filterAdminCards(cards, filter, catalog), order);
  const searching = filter.query.trim() !== "" || activeAdminFilterCount(filter) > 0;
  const inPacks = pool.cards.filter((card) => card.in_packs).length;

  return (
    <div className="game-shell">
      <header className="flex shrink-0 items-center gap-2.5 px-3 pb-1 pt-2">
        <BackLink href="/editor" />
        <div className="min-w-0">
          <h1 className="truncate font-display text-[28px] uppercase leading-8 text-comic-yellow">Carte nei pacchetti</h1>
          <p className="text-xs font-semibold leading-4 text-muted">
            {inPacks} carte su {pool.cards.length} possono uscire nei pacchetti.
          </p>
        </div>
      </header>
      <main className="flex min-h-0 flex-1 flex-col gap-2 px-3 pb-[calc(env(safe-area-inset-bottom)+12px)] pt-1">
        <AdminCardFilterBar
          cards={cards}
          filter={filter}
          onChange={setFilter}
          rarities={pool.rarities}
          catalog={catalog}
          matching={found.length}
          order={order}
          onOrder={setOrder}
          sets={sets}
        />
        {searching && (
          <div className="grid shrink-0 grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => apply(found.filter((card) => !card.in_packs).map((card) => card.code), true)}
              disabled={found.every((card) => card.in_packs)}
              className="btn btn-ghost disabled:opacity-50"
            >
              Metti le {found.length} trovate
            </button>
            <button
              type="button"
              onClick={() => apply(found.filter((card) => card.in_packs).map((card) => card.code), false)}
              disabled={found.every((card) => !card.in_packs)}
              className="btn btn-ghost disabled:opacity-50"
            >
              Togli le trovate
            </button>
          </div>
        )}
        <div aria-live="polite" className="shrink-0 empty:hidden">
          {error && <p className="text-sm font-bold text-comic-magenta">{error}</p>}
        </div>
        {/* The list is longer than any screen: it scrolls inside, the page stays still. */}
        <div className="flex min-h-0 flex-1 flex-col gap-4 -mx-1 overflow-y-auto overscroll-contain px-1">
          <p className="text-xs font-medium leading-4 text-muted">
            Togli la spunta per tenere una carta fuori dai pacchetti; puoi sempre darla con un codice bonus. Le carte
            dei livelli non escono mai e non sono in elenco. Le varianti seguono la loro carta. Con la ricerca o i
            filtri (espansione, rarità, fazione, tratti) i pulsanti valgono solo per le carte trovate: scegli
            un&apos;espansione nei filtri per mettere o togliere in un colpo tutte le sue carte, dalla Delta alla Omega.
          </p>
          <CardSetButton
            className="shrink-0 self-start"
            onRenamed={(next) => {
              setRenamedSets(next.map(({ code, name, position }) => ({ code, name, position })));
              forgetAdminCardReference();
            }}
          />
          {pool.rarities.map((rarity) => (
            <RaritySection
              key={rarity.code}
              rarity={rarity}
              allCards={pool.cards}
              shown={found.filter((card) => card.rarity_code === rarity.code)}
              searching={searching}
              guaranteed={rarity.rank >= pool.guaranteed_min_rarity_rank}
              onApply={apply}
            />
          ))}
        </div>
      </main>
    </div>
  );
}

type RaritySectionProps = {
  rarity: PackPoolRarity;
  allCards: PackPoolCard[];
  shown: PackPoolCard[];
  searching: boolean;
  guaranteed: boolean;
  onApply: (codes: string[], inPacks: boolean) => void;
};

function RaritySection({ rarity, allCards, shown, searching, guaranteed, onApply }: RaritySectionProps) {
  const count = rarityCount(allCards, rarity.code);
  if (count.total === 0 || (searching && shown.length === 0)) return null;
  // While searching, the buttons act only on the cards found.
  const which = searching ? "trovate" : "tutte";

  return (
    <section className="flex shrink-0 flex-col gap-2" aria-labelledby={`rarity-${rarity.code}`}>
      <div className="flex items-baseline justify-between gap-2 border-b-2 pb-1" style={{ borderColor: rarity.color }}>
        <h2 id={`rarity-${rarity.code}`} className="section-title" style={{ color: rarity.color }}>
          {rarity.name}
        </h2>
        <p className="text-sm font-bold">
          {count.inPacks} su {count.total} nei pacchetti
        </p>
      </div>
      {count.inPacks === 0 && (
        <p className="bg-panel px-3 py-2 text-sm font-semibold text-comic-magenta">
          Nessuna carta {rarity.name} nei pacchetti: questa rarità non esce e la sua probabilità passa alle altre, anche
          nel Negozio.
          {guaranteed && " La carta garantita del pacchetto sarà di un'altra rarità."}
        </p>
      )}
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => onApply(shown.filter((card) => !card.in_packs).map((card) => card.code), true)}
          disabled={shown.every((card) => card.in_packs)}
          className="btn btn-ghost disabled:opacity-50"
        >
          Seleziona {which}
        </button>
        <button
          type="button"
          onClick={() => onApply(shown.filter((card) => card.in_packs).map((card) => card.code), false)}
          disabled={shown.every((card) => !card.in_packs)}
          className="btn btn-ghost disabled:opacity-50"
        >
          Deseleziona {which}
        </button>
      </div>
      <ul className="flex flex-col gap-1">
        {shown.map((card) => (
          <li key={card.code}>
            <label className={`flex min-h-14 items-center gap-3 bg-panel py-1 pl-1 pr-3 ${card.in_packs ? "" : "opacity-60"}`}>
              <span aria-hidden className="relative h-12 w-9 shrink-0 overflow-hidden bg-panel-raised">
                {card.art_url && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={withBasePath(thumbArtUrl(card.art_url))}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="absolute inset-0 h-full w-full object-cover object-top"
                  />
                )}
              </span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-sm font-bold">{card.name}</span>
                <span className="text-xs font-semibold text-muted">{card.code}</span>
              </span>
              <span className="flex shrink-0 items-center gap-2 text-xs font-bold">
                Nei pacchetti
                <input
                  type="checkbox"
                  checked={card.in_packs}
                  onChange={(event) => onApply([card.code], event.target.checked)}
                  className="h-6 w-6 accent-comic-yellow"
                />
              </span>
            </label>
          </li>
        ))}
      </ul>
    </section>
  );
}
