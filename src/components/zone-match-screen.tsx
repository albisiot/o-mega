"use client";

// Modalità a zone (docs/ZONES.md), phase 1: the match on an iPhone. Three districts side by side,
// the bot's cards above, the player's below, the threat and the totals in the middle; the hand at
// the bottom. A tap on a card of the hand picks it, a tap on a district puts it there (still hidden:
// the turn is revealed when the player ends it), a tap on a card put there takes it back. Every
// number comes from the server's view; the page only collects the plays of the turn. When an
// effect asks the player to choose, the board is the one half-way through the turn and the hand
// gives way to the options; «Visti» lists what the player's effects have shown them.

import { useState, type MouseEvent, type ReactNode } from "react";
import type { Side, ZoneChoice, ZoneEffectPart, ZonePlay, ZoneView, ZoneViewHandCard, ZoneViewUnit } from "@o-mega/game-engine";
import { momentsOf, ZoneEffectParts, ZoneMomentBar } from "@/components/zone-moment";
import { TUTORIAL_ABILITIES } from "@/config/tutorial";
import { describeZoneChange, describeZoneIntel, describeZoneLine, zoneArtUrl, type ZoneCardInfo, type ZoneThreatInfo } from "@/lib/zones";

const ABILITY_NAMES = new Map(TUTORIAL_ABILITIES.map((a) => [a.code, a.name]));
const RARITY_COLORS: Record<string, string> = { delta: "#9aa3b5", gamma: "#2fd06e", beta: "#16c8ff", alfa: "#b45cff", omega: "#ffd60a" };
const RESULT_TITLES = { won: "Vittoria!", lost: "Sconfitta", draw: "Pareggio" } as const;

export type ZoneScreenProps = {
  view: ZoneView;
  status: "active" | "won" | "lost" | "draw" | "abandoned";
  cardOf: (code: string) => ZoneCardInfo | undefined;
  threatOf: (id: string) => ZoneThreatInfo | undefined;
  busy: boolean;
  error: string | null;
  /** Ends the turn: the cards to play and the uids of the cards to activate («All'attivazione»). */
  onPlay: (plays: ZonePlay[], activations: number[]) => void;
  /** A choice an effect of the turn under way asks the player (the view is then half-way through it). */
  choice?: ZoneChoice | null;
  /** The player's answer to `choice`: an option's index, -1 for «don't use the effect». */
  onAnswer?: (answer: number) => void;
  onNewMatch: () => void;
  onChangeDeck: () => void;
  /** The back link, left of the turn. */
  leading?: ReactNode;
  /** Abandon, right of the Carica. */
  trailing?: ReactNode;
};

/** What the strip above the hand describes: a card of the hand or one on the board. */
type Focus = { uid: number | null; code: string | null; token: string | null; presence: number | null; covered: boolean; side: Side | null; canActivate: boolean } | null;

export function ZoneMatchScreen(props: ZoneScreenProps) {
  // The plays of a turn start empty at every new turn.
  return <ZoneTurn key={`${props.view.turn}-${props.view.over}`} {...props} />;
}

function ZoneTurn({ view, status, cardOf, threatOf, busy, error, onPlay, choice = null, onAnswer, onNewMatch, onChangeDeck, leading, trailing }: ZoneScreenProps) {
  const [picked, setPicked] = useState<number | null>(null);
  const [ownPlays, setPlays] = useState<ZonePlay[]>([]);
  const [ownActivations, setActivations] = useState<number[]>([]);
  const [focus, setFocus] = useState<Focus>(null);
  const [showLog, setShowLog] = useState(false);
  const [showSeen, setShowSeen] = useState(false);
  // While a choice waits, the plays are already on the board (half-way through the turn).
  const plays = choice ? [] : ownPlays;
  const activations = choice ? [] : ownActivations;
  const nameOf = (code: string) => cardOf(code)?.name ?? code;
  const threatName = (id: string) => threatOf(id)?.name ?? "Minaccia";
  const handOf = (hid: number) => view.hand.find((h) => h.hid === hid)!;
  const unitOf = (uid: number) => view.districts.flatMap((d) => d.units).find((u) => u.uid === uid);
  // A paid activation («Costa N Carica») spends Carica like a play.
  const activationCost = (uid: number) => unitOf(uid)?.activateCost ?? 0;
  const spent = plays.reduce((sum, p) => sum + (handOf(p.hid).costs[p.zone] ?? 0), 0) + activations.reduce((sum, uid) => sum + activationCost(uid), 0);
  const left = view.charge - spent;
  const lastTurn = view.over ? view.turn : view.turn - 1;
  const pickedCard = picked === null ? null : handOf(picked);
  const room = (zone: number) => view.slots - view.districts[zone].units.filter((u) => u.side === "a").length - plays.filter((p) => p.zone === zone).length;
  const canPut = (card: ZoneViewHandCard, zone: number) => {
    const cost = card.costs[zone];
    return cost !== null && cost <= left && room(zone) > 0;
  };
  const pick = (card: ZoneViewHandCard) => {
    if (view.over || busy || choice) return;
    setPicked(picked === card.hid ? null : card.hid);
    setFocus({ uid: null, code: card.code, token: null, presence: card.presence, covered: false, side: "a", canActivate: false });
  };
  const put = (zone: number) => {
    if (!pickedCard || !canPut(pickedCard, zone)) return;
    setPlays([...plays, { hid: pickedCard.hid, zone }]);
    setPicked(null);
  };
  const takeBack = (hid: number) => setPlays(plays.filter((p) => p.hid !== hid));
  const focusUnit = (u: ZoneViewUnit) =>
    setFocus({ uid: u.uid, code: u.code, token: u.token, presence: u.presence, covered: u.covered, side: u.side, canActivate: u.canActivate && !choice && !view.over });
  const toggleActivation = (uid: number) => {
    if (activations.includes(uid)) setActivations(activations.filter((a) => a !== uid));
    else if (activationCost(uid) <= left) setActivations([...activations, uid]);
  };
  const actions = plays.length + activations.length;
  const focused = focus?.code ? cardOf(focus.code) : undefined;

  return (
    <div className="relative flex h-full min-h-0 flex-col text-foreground">
      <header className="mx-auto flex w-full max-w-md shrink-0 items-center gap-2 px-2 pb-1 pt-2">
        {leading}
        <h1 className="font-display text-xl uppercase leading-7">
          {view.over ? (
            "Fine partita"
          ) : (
            <>
              Turno {view.turn}
              <span className="text-faint">/{view.turns}</span>
            </>
          )}
        </h1>
        {!view.over && !choice && (
          <span className="ml-auto flex items-center gap-1 rounded-full border-2 border-black bg-comic-yellow px-2 py-0.5 text-[13px] font-black leading-5 text-black" aria-label={`Carica ${left} di ${view.charge}`}>
            ⚡ {left}
            <span className="text-[10px] font-bold opacity-70">/{view.charge}</span>
          </span>
        )}
        {trailing}
      </header>

      <section className="mx-auto grid min-h-0 w-full max-w-md flex-1 grid-cols-3 gap-1 px-2" aria-label="I tre quartieri">
        {view.districts.map((d, z) => {
          const open = pickedCard ? canPut(pickedCard, z) : false;
          const cost = pickedCard?.costs[z] ?? null;
          const threat = d.threat ? threatOf(d.threat.id) : undefined;
          const mine = d.units.filter((u) => u.side === "a");
          const theirs = d.units.filter((u) => u.side === "b");
          const pending = plays.filter((p) => p.zone === z);
          return (
            <div key={z} className={`grid min-h-0 grid-rows-[minmax(0,1fr)_auto_minmax(0,1fr)] gap-1 rounded-lg border-2 p-1 ${d.destroyed ? "border-dashed border-comic-magenta opacity-60" : d.silenced ? "border-dashed border-faint" : "border-black"} bg-panel`}>
              <Slots units={theirs} slots={view.slots} lastTurn={lastTurn} cardOf={cardOf} onFocus={focusUnit} flip />
              <div className="flex flex-col items-center gap-0.5 rounded-md border-2 border-black bg-panel-raised px-1 py-1 text-center">
                {d.destroyed ? (
                  <span className="rounded-sm bg-comic-magenta px-1 text-[9px] font-black uppercase leading-3 text-black">Distrutto</span>
                ) : d.threat ? (
                  <>
                    <span className="line-clamp-2 w-full text-[10px] font-extrabold leading-3">{threat?.name ?? "Minaccia"}</span>
                    {d.peeked && <span className="rounded-sm bg-comic-cyan px-1 text-[7px] font-black uppercase leading-3 text-black">solo tu</span>}
                    <span className="flex flex-wrap justify-center gap-0.5">
                      {d.threat.abilities.map((code) => (
                        <span key={code} title={ABILITY_NAMES.get(code) ?? code} className="rounded-sm bg-black px-1 text-[8px] font-black leading-3 text-comic-cyan">
                          {code}
                        </span>
                      ))}
                    </span>
                  </>
                ) : (
                  <span className="text-[10px] font-bold leading-3 text-faint">Si svela al turno {z + 1}</span>
                )}
                <span className="flex w-full items-end justify-between leading-none">
                  <span className={`flex flex-col items-start ${d.leader === "b" ? "text-comic-magenta" : "text-faint"}`} aria-label={`Bot ${d.totals.b}${d.covered > 0 ? " più carte coperte" : ""}`}>
                    <span className="text-[7px] font-bold uppercase">Bot</span>
                    <span className="text-[14px] font-black">
                      {d.totals.b}
                      {d.covered > 0 && <span className="text-[10px]">+?</span>}
                    </span>
                  </span>
                  <span className="pb-0.5 text-[8px] font-bold uppercase text-faint">{d.covered > 0 ? "?" : d.leader === null ? "pari" : ""}</span>
                  <span className={`flex flex-col items-end ${d.leader === "a" ? "text-comic-yellow" : "text-faint"}`} aria-label={`Tu ${d.totals.a}`}>
                    <span className="text-[7px] font-bold uppercase">Tu</span>
                    <span className="text-[14px] font-black">{d.totals.a}</span>
                  </span>
                </span>
              </div>
              <div
                role={open ? "button" : undefined}
                tabIndex={open ? 0 : undefined}
                onClick={() => put(z)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") put(z);
                }}
                aria-label={open ? `Gioca nel quartiere ${z + 1}` : undefined}
                className={`relative min-h-0 rounded-md ${open ? "cursor-pointer outline outline-2 outline-comic-yellow" : ""}`}
              >
                <Slots units={mine} slots={view.slots} lastTurn={lastTurn} cardOf={cardOf} onFocus={focusUnit} activating={activations}>
                  {pending.map((p) => {
                    const card = handOf(p.hid);
                    return (
                      <MiniCard
                        key={`p${p.hid}`}
                        code={card.code}
                        token={null}
                        presence={card.presence}
                        rarity={cardOf(card.code)?.rarity}
                        moment={momentsOf(cardOf(card.code)?.parts)}
                        pending
                        onClick={(event) => {
                          event.stopPropagation();
                          takeBack(p.hid);
                        }}
                      />
                    );
                  })}
                </Slots>
                {open && cost !== null && (
                  <span className="pointer-events-none absolute inset-x-0 bottom-0 mx-auto w-fit rounded-full bg-comic-yellow px-1.5 text-[10px] font-black leading-4 text-black">
                    Costo {cost}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </section>

      <div className="mx-auto flex h-[46px] w-full max-w-md shrink-0 items-center gap-2 px-3 pt-1">
        {focus?.covered ? (
          <p className="line-clamp-2 text-[11px] leading-[14px]">
            <span className="font-extrabold">Carta coperta</span>
            <span className="text-faint"> — un effetto del bot la tiene nascosta: la vedrai quando si scopre.</span>
          </p>
        ) : focus ? (
          <>
          <p className="line-clamp-2 min-w-0 flex-1 text-[11px] leading-[14px]">
            <span className="font-extrabold">{focus.token ?? (focus.code ? nameOf(focus.code) : "")}</span>
            <span className="text-faint">
              {" "}
              · Presenza {focus.presence ?? "?"}
              {focused ? ` · Costo ${focused.cost}` : ""}
            </span>
            {focused &&
              (focused.effect ? (
                <span>
                  {" "}
                  — <ZoneEffectParts parts={focused.parts} />
                </span>
              ) : (
                <span className="text-faint"> — Nessun effetto.</span>
              ))}
          </p>
          {focus.canActivate && focus.uid !== null && (
            <button
              type="button"
              onClick={() => toggleActivation(focus.uid!)}
              aria-pressed={activations.includes(focus.uid)}
              disabled={!activations.includes(focus.uid) && activationCost(focus.uid) > left}
              className={`btn min-h-9 shrink-0 px-2 text-[11px] disabled:opacity-45 ${activations.includes(focus.uid) ? "btn-primary" : "btn-ghost"}`}
            >
              {activations.includes(focus.uid) ? "Annulla" : activationCost(focus.uid) > 0 ? `Attiva (${activationCost(focus.uid)})` : "Attiva"}
            </button>
          )}
          </>
        ) : (
          <p className="text-[11px] leading-[14px] text-faint">
            {view.over
              ? "La partita è finita."
              : choice
                ? "Il turno si sta svelando: un tuo effetto ti chiede di scegliere."
                : "Tocca una carta della mano, poi un quartiere. Vince chi conquista due quartieri su tre."}
          </p>
        )}
      </div>

      {view.over && view.result ? (
        <div className="mx-auto flex w-full max-w-md shrink-0 flex-col gap-2 border-t-[3px] border-black bg-panel px-3 pb-[calc(env(safe-area-inset-bottom)+10px)] pt-3" aria-label="Risultato">
          <h2 className={`text-center font-display text-3xl uppercase leading-9 ${status === "won" ? "text-comic-yellow" : status === "lost" ? "text-comic-magenta" : ""}`}>
            {status === "active" || status === "abandoned" ? "Fine" : RESULT_TITLES[status]}
          </h2>
          <p className="text-center text-[12px] leading-4 text-muted">
            Quartieri: tu {view.result.leaders.filter((l) => l === "a").length}, bot {view.result.leaders.filter((l) => l === "b").length}
            {view.result.leaders.filter((l) => l === "a").length === view.result.leaders.filter((l) => l === "b").length
              ? ` · Presenza totale ${sum(view.result.totals, "a")} a ${sum(view.result.totals, "b")}`
              : ""}
          </p>
          <div className="flex gap-1.5">
            <button type="button" onClick={onChangeDeck} className="btn btn-ghost min-h-11 flex-1 text-[13px]">
              Cambia mazzo
            </button>
            <button type="button" onClick={onNewMatch} disabled={busy} className="btn btn-primary min-h-11 flex-1 text-[13px] disabled:opacity-45">
              {busy ? "Preparo…" : "Gioca ancora"}
            </button>
          </div>
        </div>
      ) : choice ? (
        <ChoicePanel choice={choice} busy={busy} nameOf={nameOf} threatName={threatName} effectOf={(code) => {
            const card = cardOf(code);
            return card && card.parts.length > 0 ? card.parts : null;
          }} onAnswer={(answer) => onAnswer?.(answer)} />
      ) : (
        <>
      <div className="mx-auto w-full max-w-md shrink-0 overflow-x-auto overscroll-contain px-2 pb-1">
        <ul className="flex w-max gap-1.5" aria-label="La tua mano">
          {view.hand
            .filter((h) => !plays.some((p) => p.hid === h.hid))
            .map((h) => {
              const info = cardOf(h.code);
              const cheapest = Math.min(...h.costs.map((c) => c ?? Infinity));
              const playable = view.districts.some((_, z) => canPut(h, z));
              return (
                <li key={h.hid}>
                  <button
                    type="button"
                    onClick={() => pick(h)}
                    aria-pressed={picked === h.hid}
                    className={`relative flex w-[62px] flex-col items-stretch rounded-md border-2 bg-panel p-0.5 ${picked === h.hid ? "-translate-y-1 border-comic-yellow" : "border-black"} ${playable ? "" : "opacity-50"}`}
                  >
                    <span className="relative block h-[58px] overflow-hidden rounded-sm bg-black" style={{ boxShadow: `inset 0 0 0 2px ${RARITY_COLORS[info?.rarity ?? ""] ?? "#444"}` }}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={zoneArtUrl(h.code)} alt="" className="h-full w-full object-cover object-[50%_18%]" />
                    </span>
                    <span className="absolute left-0 top-0 flex h-5 w-5 items-center justify-center rounded-full border-2 border-black bg-comic-yellow text-[11px] font-black leading-none text-black">
                      {Number.isFinite(cheapest) ? cheapest : "–"}
                    </span>
                    <span className="absolute right-0 top-[42px] flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-black bg-white px-0.5 text-[11px] font-black leading-none text-black">
                      {h.presence}
                    </span>
                    <ZoneMomentBar moment={momentsOf(info?.parts)} className="mx-0.5 mt-0.5" />
                    <span className="truncate pt-0.5 text-center text-[9px] font-bold leading-3">{info?.name ?? h.code}</span>
                  </button>
                </li>
              );
            })}
          {view.hand.length === 0 && <li className="py-6 text-[11px] text-faint">Mano vuota.</li>}
        </ul>
      </div>

      <footer className="mx-auto flex w-full max-w-md shrink-0 items-center gap-1.5 px-2 pb-[calc(env(safe-area-inset-bottom)+8px)] pt-1">
        <span className="w-14 shrink-0 text-center text-[10px] font-bold leading-3 text-faint">
          Mazzo {view.deck}
          <br />
          Bot: {view.foe.hand} in mano
        </span>
        <button type="button" onClick={() => setShowLog(true)} disabled={view.lastTurn.length === 0} className="btn btn-ghost min-h-11 shrink-0 px-2 text-[11px] disabled:opacity-40">
          Ultimo turno
        </button>
        {view.seen.length > 0 && (
          <button type="button" onClick={() => setShowSeen(true)} className="btn btn-ghost min-h-11 shrink-0 px-2 text-[11px]" aria-label={`Visti: ${view.seen.length}`}>
            Visti {view.seen.length}
          </button>
        )}
        <button type="button" onClick={() => onPlay(plays, activations)} disabled={busy || view.over} className="btn btn-primary min-h-11 flex-1 px-2 text-[14px] disabled:opacity-45">
          {busy ? "Si svela…" : actions === 0 ? "Passa il turno" : `Fine turno (${actions})`}
        </button>
      </footer>
        </>
      )}
      {error && <p className="absolute inset-x-3 bottom-24 rounded-md border-2 border-black bg-comic-magenta px-2 py-1 text-[12px] font-bold text-white">{error}</p>}

      {showLog && (
        <div className="absolute inset-0 z-10 flex flex-col bg-black/80 p-3" role="dialog" aria-label="Ultimo turno">
          <div className="mx-auto flex max-h-full w-full max-w-md flex-col gap-2 rounded-lg border-[3px] border-black bg-panel p-3">
            <h2 className="font-display text-lg uppercase leading-6">Turno {lastTurn}</h2>
            <ul className="min-h-0 flex-1 overflow-y-auto text-[12px] leading-4">
              {view.lastTurn.map((line, i) => (
                <li key={i} className="border-b border-line py-1">
                  {describeZoneLine(line.text, nameOf)}
                </li>
              ))}
            </ul>
            <button type="button" onClick={() => setShowLog(false)} className="btn btn-primary min-h-10 text-[13px]">
              Chiudi
            </button>
          </div>
        </div>
      )}

      {showSeen && (
        <div className="absolute inset-0 z-10 flex flex-col bg-black/80 p-3" role="dialog" aria-label="Hai visto">
          <div className="mx-auto flex max-h-full w-full max-w-md flex-col gap-2 rounded-lg border-[3px] border-black bg-panel p-3">
            <h2 className="font-display text-lg uppercase leading-6">Hai visto</h2>
            <p className="text-[11px] leading-[14px] text-faint">Solo tu lo sai: lo hanno mostrato i tuoi effetti. Le carte del bot possono essere cambiate da allora.</p>
            <ul className="min-h-0 flex-1 overflow-y-auto text-[12px] leading-4">
              {[...view.seen].reverse().map((intel, i) => (
                <li key={i} className="border-b border-line py-1">
                  <span className="block text-[10px] font-bold uppercase leading-3 text-faint">
                    Turno {intel.turn} · {nameOf(intel.source)}
                  </span>
                  {describeZoneIntel(intel, nameOf)}
                </li>
              ))}
            </ul>
            <button type="button" onClick={() => setShowSeen(false)} className="btn btn-primary min-h-10 text-[13px]">
              Chiudi
            </button>
          </div>
        </div>
      )}

    </div>
  );
}

/** The options of a choice an effect asks: each one with what it changes on the board. */
function ChoicePanel({
  choice,
  busy,
  nameOf,
  threatName,
  effectOf,
  onAnswer,
}: {
  choice: ZoneChoice;
  busy: boolean;
  nameOf: (code: string) => string;
  threatName: (id: string) => string;
  effectOf: (code: string) => ZoneEffectPart[] | null;
  onAnswer: (answer: number) => void;
}) {
  const effect = choice.source ? effectOf(choice.source) : null;
  // «Metti in fondo al mazzo?» asks yes or no: «no» leaves the card on top.
  const onlyDeck = choice.options.every((o) => o.changes.length === 1 && o.changes[0].kind === "label" && o.changes[0].label.kind === "deck_bottom");
  return (
    <div className="mx-auto flex max-h-[46%] min-h-0 w-full max-w-md shrink-0 flex-col gap-1.5 border-t-[3px] border-black bg-panel px-3 pb-[calc(env(safe-area-inset-bottom)+8px)] pt-2" role="group" aria-label="Scegli">
      <div>
        <h2 className="font-display text-lg uppercase leading-6">{choice.source ? nameOf(choice.source) : "Un tuo effetto"}: scegli</h2>
        {effect && (
          <p className="line-clamp-2 text-[11px] leading-[14px] text-muted">
            <ZoneEffectParts parts={effect} />
          </p>
        )}
      </div>
      <ul className="flex min-h-0 flex-col gap-1 overflow-y-auto overscroll-contain">
        {choice.options.map((option) => (
          <li key={option.index}>
            <button
              type="button"
              onClick={() => onAnswer(option.index)}
              disabled={busy}
              className="flex min-h-11 w-full flex-col items-start justify-center gap-0.5 rounded-md border-2 border-black bg-panel-raised px-2 py-1 text-left text-[12px] leading-4 disabled:opacity-45"
            >
              {option.changes.length === 0 ? (
                <span className="text-faint">Nessun cambiamento che puoi vedere</span>
              ) : (
                option.changes.slice(0, 4).map((change, i) => <span key={i}>{describeZoneChange(change, nameOf, threatName)}</span>)
              )}
              {option.changes.length > 4 && <span className="text-[11px] text-faint">e altri {option.changes.length - 4} cambiamenti</span>}
            </button>
          </li>
        ))}
      </ul>
      {choice.optional && (
        <button type="button" onClick={() => onAnswer(-1)} disabled={busy} className="btn btn-ghost min-h-11 shrink-0 text-[12px] disabled:opacity-45">
          {busy ? "Un attimo…" : onlyDeck ? "Lasciala in cima" : "Non usare l'effetto"}
        </button>
      )}
    </div>
  );
}

function sum(totals: Record<Side, number>[], side: Side): number {
  return totals.reduce((acc, t) => acc + t[side], 0);
}

/** One side of a district: its places in a 2 × 2 grid (the bot's filled from the middle up). */
function Slots({
  units,
  slots,
  lastTurn,
  cardOf,
  onFocus,
  flip = false,
  activating = [],
  children,
}: {
  units: ZoneViewUnit[];
  slots: number;
  lastTurn: number;
  cardOf: (code: string) => ZoneCardInfo | undefined;
  onFocus: (u: ZoneViewUnit) => void;
  flip?: boolean;
  /** Uids of the cards the player activates this turn. */
  activating?: number[];
  children?: ReactNode[];
}) {
  const cells: ReactNode[] = [
    ...units.map((u) => (
      <MiniCard
        key={u.uid}
        code={u.code}
        token={u.token}
        presence={u.presence}
        covered={u.covered}
        rarity={u.code ? cardOf(u.code)?.rarity : undefined}
        moment={u.code ? momentsOf(cardOf(u.code)?.parts) : undefined}
        fresh={u.turn === lastTurn}
        silenced={u.silenced}
        foe={u.side === "b"}
        activatable={u.canActivate}
        activating={activating.includes(u.uid)}
        onClick={(event) => {
          event.stopPropagation();
          onFocus(u);
        }}
      />
    )),
    ...(children ?? []),
  ];
  const empty = Math.max(0, slots - cells.length);
  for (let i = 0; i < empty; i++) cells.push(<span key={`e${i}`} aria-hidden className="block h-full min-h-0 rounded-sm border border-dashed border-line" />);
  // Four places in two rows; a token beyond them (Antecessor's room rule aside) adds a row.
  const rows = Math.max(2, Math.ceil(cells.length / 2));
  return (
    <div className="grid h-full min-h-0 grid-cols-2 gap-0.5" style={{ gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))` }}>
      {flip ? cells.reverse() : cells}
    </div>
  );
}

function MiniCard({
  code,
  token,
  presence,
  covered = false,
  rarity,
  moment,
  fresh = false,
  silenced = false,
  pending = false,
  foe = false,
  activatable = false,
  activating = false,
  onClick,
}: {
  code: string | null;
  token: string | null;
  presence: number | null;
  /** Face down: an effect of the other side hides it. */
  covered?: boolean;
  rarity?: string;
  /** When its effects act: a bar of those colours along the bottom, as on the cards in hand. */
  moment?: (string | null)[];
  fresh?: boolean;
  silenced?: boolean;
  pending?: boolean;
  foe?: boolean;
  /** It has an ability the player may activate this turn. */
  activatable?: boolean;
  /** The player activates it this turn. */
  activating?: boolean;
  onClick: (event: MouseEvent) => void;
}) {
  return (
    <span
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(event) => {
        if (event.key === "Enter") onClick(event as unknown as MouseEvent);
      }}
      className={`relative block h-full min-h-0 overflow-hidden rounded-sm border-2 ${pending ? "border-dashed border-comic-yellow opacity-70" : activating ? "border-comic-cyan" : fresh ? (foe ? "border-comic-magenta" : "border-comic-yellow") : "border-black"} bg-black`}
      style={rarity && !pending && !fresh && !activating ? { borderColor: RARITY_COLORS[rarity] } : undefined}
    >
      {covered ? (
        <span
          aria-label="Carta coperta"
          className="flex h-full items-center justify-center text-[14px] font-black text-faint"
          style={{ background: "repeating-linear-gradient(45deg, #1b1f2a 0 4px, #2a3040 4px 8px)" }}
        >
          ?
        </span>
      ) : code ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={zoneArtUrl(code)} alt="" className={`h-full w-full object-cover object-[50%_18%] ${silenced ? "grayscale" : ""}`} />
      ) : (
        <span className="flex h-full items-center justify-center bg-panel-raised px-0.5 text-center text-[8px] font-black uppercase leading-3">{token}</span>
      )}
      {(activatable || activating) && (
        <span aria-label={activating ? "Si attiva questo turno" : "Si può attivare"} className={`absolute left-0 top-0 rounded-br-sm px-0.5 text-[8px] font-black leading-3 text-black ${activating ? "bg-comic-cyan" : "bg-comic-yellow"}`}>
          {activating ? "ON" : "A"}
        </span>
      )}
      {!covered && moment && moment.some(Boolean) && <ZoneMomentBar moment={moment} className={`absolute bottom-[3px] left-[3px] right-[19px] ring-1 ring-black ${silenced ? "grayscale" : ""}`} />}
      <span className="absolute bottom-0 right-0 min-w-4 rounded-tl-sm bg-white px-0.5 text-center text-[10px] font-black leading-4 text-black">{presence ?? "?"}</span>
    </span>
  );
}
