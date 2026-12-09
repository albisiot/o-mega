"use client";

// Modalità a zone (docs/ZONES.md): the deck of twelve different characters, picked from the
// player's collection. A tap puts a character in or takes it out; «Mazzo automatico» fills it.

import { momentsOf, ZoneEffectParts, ZoneMomentBar } from "@/components/zone-moment";
import { autoZoneDeck, zoneArtUrl, type ZoneOwnedCard } from "@/lib/zones";

const RARITY_LETTERS: Record<string, string> = { delta: "Δ", gamma: "Γ", beta: "Β", alfa: "Α", omega: "Ω" };

export function ZoneDeckPicker({
  cards,
  chosen,
  size,
  onChange,
}: {
  cards: ZoneOwnedCard[];
  /** Definition ids in the deck. */
  chosen: string[];
  size: number;
  onChange: (definitionIds: string[]) => void;
}) {
  const inDeck = new Set(chosen);
  const toggle = (card: ZoneOwnedCard) => {
    if (inDeck.has(card.definitionId)) onChange(chosen.filter((id) => id !== card.definitionId));
    else if (chosen.length < size) onChange([...chosen, card.definitionId]);
  };
  const curve = [1, 2, 3, 4, 5].map((cost) => cards.filter((c) => inDeck.has(c.definitionId) && Math.min(5, c.cost) === cost).length);
  const top = Math.max(1, ...curve);
  return (
    <section className="flex flex-col gap-2" aria-label="Il tuo mazzo">
      <div className="flex items-end gap-2">
        <p className="text-[13px] font-extrabold leading-5">
          Mazzo {chosen.length}/{size}
        </p>
        <div className="flex h-8 flex-1 items-end gap-1" aria-label="Carte per Costo">
          {curve.map((n, i) => (
            <span key={i} className="flex flex-1 flex-col items-center gap-0.5">
              <span className="w-full rounded-t-sm bg-comic-yellow" style={{ height: `${(18 * n) / top}px` }} />
              <span className="text-[9px] font-bold leading-3 text-faint">{i === 4 ? "5+" : i + 1}</span>
            </span>
          ))}
        </div>
        <button type="button" onClick={() => onChange(autoZoneDeck(cards, size).map((c) => c.definitionId))} className="btn btn-ghost min-h-9 shrink-0 px-2 text-[11px]">
          Mazzo automatico
        </button>
        {chosen.length > 0 && (
          <button type="button" onClick={() => onChange([])} className="btn btn-ghost min-h-9 shrink-0 px-2 text-[11px]">
            Svuota
          </button>
        )}
      </div>
      <ul className="flex flex-col gap-1">
        {cards.map((card) => {
          const on = inDeck.has(card.definitionId);
          return (
            <li key={card.definitionId}>
              <button
                type="button"
                aria-pressed={on}
                onClick={() => toggle(card)}
                disabled={!on && chosen.length >= size}
                className={`flex w-full items-center gap-2 rounded-md border-2 p-1 text-left disabled:opacity-45 ${on ? "border-comic-yellow bg-panel-raised" : "border-black bg-panel"}`}
              >
                <span className="relative h-11 w-9 shrink-0 overflow-hidden rounded-sm bg-black">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={zoneArtUrl(card.code)} alt="" className="h-full w-full object-cover object-[50%_18%]" />
                  {card.parts.length > 0 && <ZoneMomentBar moment={momentsOf(card.parts)} className="absolute bottom-[2px] left-[2px] right-[2px] ring-1 ring-black" />}
                </span>
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 border-black bg-comic-yellow text-[13px] font-black text-black" aria-label={`Costo ${card.cost}`}>
                  {card.cost}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[12px] font-extrabold leading-4">
                    {card.name} <span className="font-bold text-faint">{RARITY_LETTERS[card.rarity] ?? ""}</span>
                  </span>
                  <span className="line-clamp-2 block text-[10px] leading-3 text-muted">
                    {card.parts.length > 0 ? <ZoneEffectParts parts={card.parts} /> : "Nessun effetto."}
                  </span>
                </span>
                <span className="flex h-7 min-w-7 shrink-0 items-center justify-center rounded-full border-2 border-black bg-white px-1 text-[13px] font-black text-black" aria-label={`Presenza ${card.presence}`}>
                  {card.presence}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
