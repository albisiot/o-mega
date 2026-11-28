"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Silhouette } from "@/components/card-view";
import { CardZoom } from "@/components/card-zoom";
import { TabBar } from "@/components/comic-parts";
import { EventShell } from "@/components/event-details";
import { HoldToConfirmButton } from "@/components/hold-to-confirm-button";
import { useOpenPackReveal } from "@/components/pack-reveal-link";
import { thumbArtUrl } from "@/lib/art";
import { withBasePath } from "@/lib/base-path";
import { fetchAbilities, seenAbilities, type AbilityInfo } from "@/lib/catalog";
import {
  PIECE_KINDS,
  buyChroniclePremium,
  chronicleMonthLabel,
  chronicleProgress,
  describeChroniclePoints,
  describeChronicleReward,
  fetchChronicle,
  fetchChroniclePointsFor,
  hasUnseenChronicle,
  markChronicleSeen,
  seenChronicle,
  unseenChronicleOpenings,
  type Chronicle,
  type ChronicleCard,
  type ChronicleNext,
  type ChroniclePiece,
  type ChronicleReward,
  type ChronicleStatus,
  type MatchChroniclePoints,
} from "@/lib/chronicle";
import { describeServerError } from "@/lib/errors";
import { formatEventCountdown } from "@/lib/events";
import { useRememberedState } from "@/lib/place-memory";
import { rarityFrame } from "@/lib/rarity-theme";
import { useNow } from "@/lib/use-now";

/**
 * The Cronaca as the server last told it, refreshed on mount. The first call of the month gives
 * the pass card. `enabled` false: no call (a test page shows fixed data).
 */
export function useChronicleStatus(enabled = true): {
  status: ChronicleStatus | null;
  offset: number;
  error: string | null;
  setStatus: (status: ChronicleStatus) => void;
  refresh: () => void;
} {
  const [status, setStatus] = useState<ChronicleStatus | null>(() => seenChronicle());
  const [offset, setOffset] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    fetchChronicle()
      .then((next) => {
        if (cancelled) return;
        setStatus(next);
        setOffset(Date.parse(next.server_now) - Date.now());
        setError(null);
      })
      .catch((reason: unknown) => {
        if (!cancelled) setError(describeServerError(reason));
      });
    return () => {
      cancelled = true;
    };
  }, [version, enabled]);

  return { status, offset, error, setStatus, refresh: () => setVersion((value) => value + 1) };
}

/** Marks the new things seen, then plays the pass card and the prizes like packs. */
function useOpenChronicleNews(onDone: () => void): { open: (chronicle: Chronicle) => void; opening: boolean } {
  const openReveal = useOpenPackReveal();
  const [opening, setOpening] = useState(false);
  return {
    opening,
    open: (chronicle) => {
      const ids = unseenChronicleOpenings(chronicle);
      setOpening(true);
      markChronicleSeen(chronicle.id)
        .catch((error: unknown) => console.error("Marking the Cronaca seen failed", error))
        .finally(() => {
          if (ids.length > 0) {
            openReveal(ids);
          } else {
            setOpening(false);
            onDone();
          }
        });
    },
  };
}

/**
 * On the home, beside the objectives and the event: the protagonist, the targets reached and a
 * thin bar. Yellow with a dot when the pass card or a prize waits. Nothing without a Cronaca.
 */
export function ChronicleHomeTile({ status }: { status: ChronicleStatus | null }) {
  const chronicle = status?.chronicle;
  if (!chronicle) return null;
  const news = hasUnseenChronicle(chronicle);
  const progress = chronicleProgress(chronicle);
  return (
    <Link
      href="/cronaca"
      aria-label={`Cronaca di ${chronicle.protagonist.name}: ${chronicle.me.reached} traguardi su ${chronicle.tier_count}${
        news ? ", c'è qualcosa di nuovo" : ""
      }`}
      className={`flex min-h-12 min-w-0 flex-1 flex-col justify-center gap-0.5 px-3 py-1 short:min-h-11 ${
        news ? "tile bg-comic-yellow text-black" : "border-2 border-comic-yellow"
      }`}
    >
      <span className="flex items-center justify-between gap-1">
        <span className="block truncate font-display text-[15px] uppercase leading-5">Cronaca</span>
        {news && (
          <span aria-hidden className="relative size-2.5 shrink-0">
            <span className="absolute inset-0 animate-ping rounded-full bg-comic-magenta" />
            <span className="absolute inset-0 rounded-full bg-comic-magenta" />
          </span>
        )}
      </span>
      <span className={`block truncate text-[12px] font-extrabold leading-4 ${news ? "" : "text-comic-yellow"}`}>
        {news ? "Novità!" : `${chronicle.me.reached}/${chronicle.tier_count}`}
      </span>
      <span className={`h-1 ${news ? "bg-black/25" : "bg-white/15"}`} aria-hidden>
        <span
          className={`block h-full ${news ? "bg-black" : "bg-comic-yellow"}`}
          style={{ width: `${Math.round((chronicle.me.reached / chronicle.tier_count) * 100)}%` }}
        />
      </span>
      <span className="sr-only">{progress.done ? "Completata" : `${progress.into} su ${progress.of} punti`}</span>
    </Link>
  );
}

/** On a match result (its id) or an Emergenza run: the Cronaca points it earned, or null. */
export function useChroniclePointsFor(refId: string | null): MatchChroniclePoints | null {
  const [points, setPoints] = useState<MatchChroniclePoints | null>(null);
  useEffect(() => {
    if (!refId) return;
    let cancelled = false;
    fetchChroniclePointsFor(refId)
      .then((next) => {
        if (!cancelled) setPoints(next);
      })
      .catch((error: unknown) => console.error("Cronaca points failed", error));
    return () => {
      cancelled = true;
    };
  }, [refId]);
  return points;
}

/** The chip of a result screen: «+35 punti Cronaca». Nothing when the match earned none. */
export function ChroniclePointsChip({ refId, chip }: { refId: string | null; chip: string }) {
  const points = useChroniclePointsFor(refId);
  if (!points) return null;
  return <p className={`${chip} bg-comic-orange text-black`}>{describeChroniclePoints(points)}</p>;
}

const TABS = [
  { key: "track", label: "Pista" },
  { key: "chart", label: "Tavola" },
] as const;
type Tab = (typeof TABS)[number]["key"];

/** The page /cronaca. `fixed`: data given as it is, never asked to the server (the test page /prova-cronaca). */
export function ChronicleView({ fixed }: { fixed?: ChronicleStatus }) {
  const live = useChronicleStatus(!fixed);
  const { offset, error, setStatus, refresh } = live;
  const status = fixed ?? live.status;
  const now = useNow(30_000) + offset;
  const [abilities, setAbilities] = useState<AbilityInfo[] | null>(() => seenAbilities() ?? null);
  const [zoomed, setZoomed] = useState<ChronicleCard | null>(null);
  const [tab, setTab] = useRememberedState<Tab>("tab", "track");
  const [buying, setBuying] = useState(false);
  const [buyError, setBuyError] = useState<string | null>(null);
  const { open, opening } = useOpenChronicleNews(refresh);

  useEffect(() => {
    if (abilities) return;
    let cancelled = false;
    fetchAbilities()
      .then((next) => {
        if (!cancelled) setAbilities(next);
      })
      .catch((reason: unknown) => console.error("Abilities failed", reason));
    return () => {
      cancelled = true;
    };
  }, [abilities]);

  if (!status) {
    return (
      <EventShell title="Cronaca">
        <p className="text-sm font-semibold text-muted">{error ?? "Caricamento della Cronaca…"}</p>
      </EventShell>
    );
  }

  const chronicle = status.chronicle;
  if (!chronicle) {
    return (
      <EventShell title="Cronaca">
        <p className="shrink-0 text-sm font-medium leading-5 text-muted">
          In questo momento non c&apos;è una Cronaca. Ogni mese ce n&apos;è una su un personaggio: il primo del mese ricevi la sua
          carta e, giocandola, sblocchi la sua storia e i premi.
        </p>
        {status.next && <NextTeaser next={status.next} now={now} />}
      </EventShell>
    );
  }

  const progress = chronicleProgress(chronicle);
  const news = hasUnseenChronicle(chronicle);
  const firstCard = chronicle.me.card && !chronicle.me.card.seen;
  const buy = () => {
    setBuying(true);
    setBuyError(null);
    buyChroniclePremium()
      .then(setStatus)
      .catch((reason: unknown) => setBuyError(describeServerError(reason)))
      .finally(() => setBuying(false));
  };

  return (
    <EventShell title="Cronaca">
      <section className="flex shrink-0 items-center gap-3">
        <CardThumb card={chronicle.protagonist} size="big" onOpen={() => setZoomed(chronicle.protagonist)} />
        <div className="min-w-0 flex-1">
          <p className="truncate font-display text-[22px] uppercase leading-6 text-comic-yellow">{chronicle.title}</p>
          <p className="text-[13px] font-bold leading-4">
            {chronicleMonthLabel(chronicle.month)} · finisce tra {formatEventCountdown(Date.parse(chronicle.ends_at) - now)}
          </p>
          <p className="mt-0.5 text-xs font-medium leading-4 text-muted">
            Gioca {chronicle.protagonist.name}: {chronicle.points.play} punti a Minaccia, +{chronicle.points.win} se la vince, +
            {chronicle.points.first_of_day} la prima del giorno.
          </p>
        </div>
      </section>

      {news && (
        <button type="button" onClick={() => open(chronicle)} disabled={opening} className="btn btn-primary shrink-0">
          {opening ? "Apertura…" : firstCard ? `Ricevi ${chronicle.protagonist.name}, la carta del mese` : "Apri i premi ottenuti"}
        </button>
      )}

      <section className="flex shrink-0 flex-col gap-1.5 bg-panel px-3.5 py-2">
        <p className="flex items-baseline justify-between gap-2">
          <span className="font-display text-[30px] leading-none text-comic-yellow">
            {chronicle.me.reached}
            <span className="text-[18px] text-muted">/{chronicle.tier_count}</span>
          </span>
          <span className="text-right text-[13px] font-bold leading-4">
            {progress.done ? "traguardi · Cronaca completata!" : `traguardi · al prossimo ${progress.of - progress.into} punti`}
          </span>
        </p>
        <div className="h-2.5 bg-black" aria-hidden>
          <div className="h-full bg-comic-yellow" style={{ width: `${Math.round(progress.fraction * 100)}%` }} />
        </div>
        {!progress.done && (
          <p className="text-xs font-medium leading-4 text-muted">
            Oggi {chronicle.me.today} su {chronicle.daily_cap} punti al massimo: si riparte a mezzanotte.
          </p>
        )}
      </section>

      {chronicle.me.premium ? (
        <p className="shrink-0 -skew-x-8 self-start bg-comic-magenta px-3 py-1 text-sm font-extrabold text-black">
          ★ Pista premium attiva
        </p>
      ) : (
        <div className="flex shrink-0 flex-col gap-1">
          <HoldToConfirmButton
            onConfirm={buy}
            disabled={buying}
            hint="Tieni premuto per sbloccarla"
            className="btn btn-outline w-full"
          >
            {buying ? "Acquisto…" : `Sblocca il premium · ${chronicle.premium_price} monete`}
          </HoldToConfirmButton>
          {buyError && <p className="text-xs font-bold text-comic-magenta">{buyError}</p>}
        </div>
      )}

      <TabBar tabs={[...TABS]} current={tab} onPick={setTab} label="Cronaca" />

      <div role="tabpanel" data-keep-scroll="cronaca" className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto overscroll-contain">
        {tab === "track" ? (
          <TrackTab chronicle={chronicle} onZoom={setZoomed} />
        ) : (
          <ChartTab chronicle={chronicle} next={status.next} now={now} onZoom={setZoomed} />
        )}
      </div>

      {zoomed && (
        <CardZoom
          card={zoomed}
          abilities={abilities}
          onClose={() => setZoomed(null)}
          backLabel="Torna alla Cronaca"
          className="fixed inset-0 z-30 flex flex-col px-3 pb-4 pt-[calc(var(--safe-top)+16px)] text-foreground"
        />
      )}
    </EventShell>
  );
}

/** One row per target: the free prize on the left, the premium one on the right. */
function TrackTab({ chronicle, onZoom }: { chronicle: Chronicle; onZoom: (card: ChronicleCard) => void }) {
  const pieceTiers = new Set(chronicle.pieces.map((piece) => piece.tier));
  const next = chronicle.me.reached + 1;
  return (
    <>
      <div className="flex shrink-0 gap-2 px-1 text-[11px] font-extrabold uppercase text-muted">
        <span className="w-9 shrink-0" />
        <span className="min-w-0 flex-1">Gratis</span>
        <span className="min-w-0 flex-1 text-comic-magenta">★ Premium</span>
      </div>
      <ol className="flex flex-col gap-1">
        {chronicle.tiers.map((tier) => (
          <li
            key={tier.tier}
            className={`flex min-h-14 items-stretch gap-2 px-1 py-1 ${
              tier.reached ? "bg-comic-yellow/15" : tier.tier === next ? "border-2 border-comic-yellow" : "bg-panel"
            }`}
          >
            <span
              className={`flex w-9 shrink-0 flex-col items-center justify-center font-display text-[20px] leading-6 ${
                tier.reached ? "text-comic-yellow" : "text-muted"
              }`}
            >
              {tier.tier}
              {pieceTiers.has(tier.tier) && (
                <span className="font-sans text-[9px] font-extrabold uppercase leading-3" title="Sblocca un pezzo della tavola">
                  tavola
                </span>
              )}
            </span>
            <RewardCell reward={tier.free} reached={tier.reached} locked={false} onZoom={onZoom} />
            <RewardCell reward={tier.premium} reached={tier.reached} locked={!chronicle.me.premium} onZoom={onZoom} />
          </li>
        ))}
      </ol>
      <p className="shrink-0 pt-1 text-xs font-medium leading-4 text-muted">
        Un traguardo ogni {chronicle.tier_points} punti, uno per giorno del mese. Il premio arriva da solo; quelli premium anche
        dopo, se sblocchi la pista. Tocca una carta per vederla intera.
      </p>
    </>
  );
}

function RewardCell({
  reward,
  reached,
  locked,
  onZoom,
}: {
  reward: ChronicleReward | null;
  reached: boolean;
  locked: boolean;
  onZoom: (card: ChronicleCard) => void;
}) {
  const parts = describeChronicleReward(reward);
  const words = parts.filter((_, index) => !reward || index < parts.length - reward.cards.length);
  return (
    <div className={`flex min-w-0 flex-1 items-center gap-1.5 ${locked ? "opacity-60" : ""}`}>
      {reward && reward.cards.length > 0 && (
        <ul className="flex shrink-0 gap-1">
          {reward.cards.slice(0, 2).map((card, index) => (
            <li key={`${card.code}-${index}`}>
              <CardThumb card={card} size="small" onOpen={() => onZoom(card)} />
            </li>
          ))}
        </ul>
      )}
      <p className="min-w-0 text-[12px] font-bold leading-4">
        {parts.length === 0 ? <span className="text-muted">—</span> : (words.length > 0 ? words : parts).join(" · ")}
        {reached && !locked && parts.length > 0 && <span className="ml-1 text-[10px] font-extrabold text-comic-yellow">✓</span>}
      </p>
    </div>
  );
}

/** The story chart as a column: each piece with its arrow colour, the locked ones as outlines. */
function ChartTab({
  chronicle,
  next,
  now,
  onZoom,
}: {
  chronicle: Chronicle;
  next: ChronicleNext;
  now: number;
  onZoom: (card: ChronicleCard) => void;
}) {
  if (chronicle.pieces.length === 0) {
    return <p className="text-sm font-medium text-muted">Questa Cronaca non ha una tavola.</p>;
  }
  return (
    <>
      {chronicle.description && <p className="shrink-0 pb-1 text-sm font-semibold leading-5">{chronicle.description}</p>}
      <ol className="flex flex-col">
        {chronicle.pieces.map((piece, index) => (
          <li key={piece.tier} className="flex flex-col items-stretch">
            {index > 0 && <span aria-hidden className="mx-auto h-4 border-l-[3px] border-dashed border-comic-yellow/60" />}
            <PieceRow piece={piece} onZoom={onZoom} />
          </li>
        ))}
      </ol>
      {next && (
        <div className="flex flex-col items-stretch pt-1">
          <span aria-hidden className="mx-auto h-4 border-l-[3px] border-dashed border-comic-yellow/60" />
          <NextTeaser next={next} now={now} />
        </div>
      )}
    </>
  );
}

function PieceRow({ piece, onZoom }: { piece: ChroniclePiece; onZoom: (card: ChronicleCard) => void }) {
  const look = PIECE_KINDS[piece.kind];
  const moment = piece.kind === "moment";
  if (piece.locked) {
    return (
      <div
        className={`flex min-h-16 items-center gap-3 border-2 border-dashed px-3 py-2 opacity-70 ${
          moment ? "border-comic-yellow" : "border-white/25"
        }`}
      >
        <span
          className={`flex shrink-0 items-center justify-center border-2 border-dashed font-display text-2xl text-muted ${
            moment ? "h-[68px] w-[51px] border-comic-yellow" : "h-[46px] w-[34px] border-white/25"
          }`}
        >
          ?
        </span>
        <span className="text-[13px] font-bold leading-4 text-muted">Si svela al traguardo {piece.tier}</span>
      </div>
    );
  }
  return (
    <div className={`flex items-start gap-3 border-l-4 bg-panel px-3 py-2 ${look.border} ${moment ? "bg-comic-yellow/10" : ""}`}>
      {piece.card ? (
        <CardThumb card={piece.card} size={moment ? "big" : "small"} onOpen={() => piece.card && onZoom(piece.card)} />
      ) : (
        <span
          className={`flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-full border-[3px] font-display text-2xl ${look.border} ${look.text}`}
          aria-hidden
        >
          {piece.initial || piece.name.slice(0, 1)}
        </span>
      )}
      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-extrabold uppercase leading-4 text-muted">
          {piece.tag ? `${piece.tag} · ` : ""}
          <span className={look.text}>{look.label}</span>
        </p>
        <p className={`font-display uppercase ${moment ? "text-[22px] leading-6 text-comic-yellow" : "text-[17px] leading-5"}`}>
          {piece.name}
          {piece.sub && <span className="ml-1.5 font-sans text-[11px] font-extrabold normal-case text-muted">{piece.sub}</span>}
        </p>
        {piece.text && <p className={`mt-0.5 text-[13px] font-bold leading-4 ${look.text}`}>{piece.text}</p>}
      </div>
    </div>
  );
}

function NextTeaser({ next, now }: { next: NonNullable<ChronicleNext>; now: number }) {
  return (
    <div className="flex shrink-0 items-center gap-3 border-2 border-dashed border-comic-yellow px-3 py-2">
      <span className="flex h-[46px] w-[34px] shrink-0 items-center justify-center border-2 border-dashed border-comic-yellow font-display text-xl text-comic-yellow">
        Ω
      </span>
      <div className="min-w-0">
        <p className="text-[11px] font-extrabold uppercase leading-4 text-comic-yellow">
          {chronicleMonthLabel(next.month)} · tra {formatEventCountdown(Date.parse(next.starts_at) - now)}
        </p>
        <p className="font-display text-[17px] uppercase leading-5">La prossima Cronaca: {next.protagonist.name}</p>
      </div>
    </div>
  );
}

function CardThumb({ card, size, onOpen }: { card: ChronicleCard; size: "small" | "big"; onOpen: () => void }) {
  const label = `${card.name}${card.variant ? ` · ${card.variant.name}` : ""}`;
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`Guarda ${label} per intero`}
      className={`block shrink-0 rounded p-[2px] ${size === "big" ? "h-[68px] w-[51px]" : "h-[46px] w-[34px]"}`}
      style={{ background: rarityFrame(card.rarity) }}
    >
      <span className="relative block h-full w-full overflow-hidden rounded-[3px] bg-panel-raised">
        {card.art_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={withBasePath(thumbArtUrl(card.art_url))}
            alt=""
            loading="lazy"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover object-top"
          />
        ) : (
          <Silhouette faction={card.faction} accent={card.rarity.color} className="absolute bottom-0 left-1/2 h-[90%] -translate-x-1/2" />
        )}
      </span>
    </button>
  );
}
