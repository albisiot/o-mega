"use client";

// Modalità a zone (docs/ZONES.md), phase 1: matches against the bot, decided by the server. The
// player builds a deck of twelve different characters from their collection and plays six turns
// on three districts; a match left half-way is picked up again. The mode starts off (EDITOR →
// Modalità di gioco): the page says so, and the server refuses anyway. No stakes for now. When an
// effect asks the player to choose, the page keeps the turn's plays and answers and sends the
// whole turn again with each new answer (the server saves nothing until the turn is complete).

import { useEffect, useState } from "react";
import type { ZonePlay } from "@o-mega/game-engine";
import { useRequireSignedIn } from "@/components/auth-provider";
import { BackLink } from "@/components/comic-parts";
import { LoadingScreen } from "@/components/loading-screen";
import { ReturnLink } from "@/components/return-link";
import { ZoneDeckPicker } from "@/components/zone-deck-picker";
import { ZoneMatchScreen } from "@/components/zone-match-screen";
import { ZoneRulesSheet } from "@/components/zone-rules";
import { balance } from "@/config/balance";
import { describeServerError } from "@/lib/errors";
import { statusOf, useModeAvailability } from "@/lib/mode-availability";
import { useLockedScreen } from "@/lib/use-locked-screen";
import { useNow } from "@/lib/use-now";
import {
  abandonZoneMatch,
  fetchZoneCards,
  fetchZoneCatalog,
  fetchZoneMatch,
  keepZoneDeck,
  lastZoneDeck,
  playZoneTurn,
  startZoneMatch,
  type ZoneCatalog,
  type ZoneOwnedCard,
  type ZoneUpdate,
} from "@/lib/zones";

const DECK_SIZE = balance.zones.deckSize;

export default function ZonePage() {
  const { session } = useRequireSignedIn();
  const modes = useModeAvailability(Boolean(session));
  const now = useNow(60_000);
  const status = statusOf(modes, "zones", now);
  const [catalog, setCatalog] = useState<ZoneCatalog | null>(null);
  const [cards, setCards] = useState<ZoneOwnedCard[] | null>(null);
  const [deck, setDeck] = useState<string[]>([]);
  const [match, setMatch] = useState<ZoneUpdate | null>(null);
  /** The turn waiting for the player's choices: its plays and the answers given so far. */
  const [pending, setPending] = useState<{ turn: number; plays: ZonePlay[]; answers: number[]; activations: number[] } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [guide, setGuide] = useState(false);
  useLockedScreen(Boolean(session));

  useEffect(() => {
    if (!session) return;
    let live = true;
    (async () => {
      try {
        const found = await fetchZoneCatalog();
        const [owned, active] = await Promise.all([fetchZoneCards(found), fetchZoneMatch().catch(() => null)]);
        if (!live) return;
        setCatalog(found);
        setCards(owned);
        const ownedIds = new Set(owned.map((c) => c.definitionId));
        setDeck(lastZoneDeck().filter((id) => ownedIds.has(id)).slice(0, DECK_SIZE));
        if (active) setMatch(active);
      } catch (cause) {
        if (live) setError(describeServerError(cause));
      }
    })();
    return () => {
      live = false;
    };
  }, [session]);

  if (!session || (cards === null && !error)) return <LoadingScreen label="Preparo i quartieri…" />;

  const byDefinition = new Map((cards ?? []).map((c) => [c.definitionId, c]));
  const chosen = deck.map((id) => byDefinition.get(id)).filter((c): c is ZoneOwnedCard => Boolean(c));
  const closed = status.open ? null : `La modalità a zone non è disponibile ora${status.label ? ` · ${status.label}` : ""}.`;

  async function run(action: () => Promise<ZoneUpdate>) {
    setBusy(true);
    setError(null);
    try {
      setMatch(await action());
    } catch (cause) {
      setError(describeServerError(cause));
    } finally {
      setBusy(false);
    }
  }
  const start = () => {
    keepZoneDeck(deck);
    return run(() => startZoneMatch(chosen.map((c) => c.instanceId)));
  };

  if (match && catalog) {
    const send = (turn: { turn: number; plays: ZonePlay[]; answers: number[]; activations: number[] }) =>
      void run(async () => {
        const update = await playZoneTurn(match.matchId, turn.turn, turn.plays, turn.answers, turn.activations);
        setPending(update.choice ? turn : null);
        return update;
      });
    const play = (plays: ZonePlay[], activations: number[]) => send({ turn: match.view.turn, plays, answers: [], activations });
    const answer = (index: number) => pending && send({ ...pending, answers: [...pending.answers, index] });
    return (
      <main className="game-shell relative">
        <ZoneMatchScreen
          view={match.view}
          status={match.status}
          cardOf={(code) => catalog.byCode.get(code)}
          threatOf={(id) => match.threats[id]}
          busy={busy}
          error={error}
          onPlay={play}
          choice={match.choice ?? null}
          onAnswer={answer}
          onNewMatch={() => (chosen.length === DECK_SIZE ? void start() : setMatch(null))}
          onChangeDeck={() => {
            setPending(null);
            setMatch(null);
          }}
          leading={
            <ReturnLink href="/gioca" label="Torna a Gioca" className="btn btn-ghost h-8 w-8 shrink-0 px-0 text-[15px]">
              ←
            </ReturnLink>
          }
          trailing={
            <>
              <button type="button" onClick={() => setGuide(true)} aria-label="Guida ai Quartieri" className="btn btn-ghost h-8 w-8 shrink-0 px-0 text-[15px]">
                ?
              </button>
              {match.status === "active" ? (
                <button
                  type="button"
                  onClick={async () => {
                    await abandonZoneMatch(match.matchId).catch(() => false);
                    setPending(null);
                    setMatch(null);
                  }}
                  className="btn btn-ghost h-8 shrink-0 px-2 text-[11px]"
                >
                  Abbandona
                </button>
              ) : null}
            </>
          }
        />
        {guide && <ZoneRulesSheet onClose={() => setGuide(false)} />}
      </main>
    );
  }

  return (
    <div className="game-shell relative text-foreground">
      <header className="mx-auto flex w-full max-w-md shrink-0 items-center gap-2 px-3 pb-1 pt-2">
        <BackLink href="/gioca" />
        <h1 className="min-w-0 flex-1 font-display text-2xl uppercase leading-8">Quartieri</h1>
        <button type="button" onClick={() => setGuide(true)} className="btn btn-ghost min-h-9 shrink-0 px-2.5 text-[12px]">
          Come si gioca
        </button>
      </header>
      <main className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <div className="mx-auto flex w-full max-w-md flex-col gap-2 px-3 pb-[calc(env(safe-area-inset-bottom)+16px)] pt-1">
          {closed && <p className="border-[3px] border-black bg-comic-yellow px-3 py-2 text-sm font-extrabold text-black">{closed}</p>}
          {error && <p className="text-sm font-bold text-comic-magenta">{error}</p>}
          <p className="text-[12px] leading-4 text-muted">
            Tre quartieri di Nuova Megara, sei turni contro il bot. A ogni turno hai tanta Carica quanto il numero del turno: gioca le carte a faccia in giù, poi si
            svelano insieme. Vince chi ha più Presenza in due quartieri su tre. Le carte non si perdono.{" "}
            <button type="button" onClick={() => setGuide(true)} className="font-bold text-comic-cyan underline">
              Leggi tutte le regole e gli effetti
            </button>
          </p>
          {cards && cards.length < DECK_SIZE ? (
            <p className="text-[13px] leading-5">
              Ti servono {DECK_SIZE} personaggi diversi: ne hai {cards.length}.
            </p>
          ) : (
            <>
              <button
                type="button"
                disabled={chosen.length < DECK_SIZE || busy || closed !== null}
                onClick={() => void start()}
                className="btn btn-primary min-h-12 px-2 text-[15px] disabled:opacity-45"
              >
                {busy ? "Preparo la partita…" : chosen.length < DECK_SIZE ? `Scegli ancora ${DECK_SIZE - chosen.length}` : "Gioca contro il bot"}
              </button>
              <ZoneDeckPicker cards={cards ?? []} chosen={deck} size={DECK_SIZE} onChange={setDeck} />
            </>
          )}
        </div>
      </main>
      {guide && <ZoneRulesSheet onClose={() => setGuide(false)} />}
    </div>
  );
}
