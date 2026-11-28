"use client";

import { useMemo, useState } from "react";
import { BackLink, TabBar } from "@/components/comic-parts";
import { HoldToConfirmButton } from "@/components/hold-to-confirm-button";
import { PIECE_KINDS, chronicleMonthLabel, type ChroniclePieceKind } from "@/lib/chronicle";
import {
  deleteAdminChronicle,
  describeTierDraft,
  draftsFrom,
  parseCardList,
  saveAdminChronicle,
  setAdminChronicleActive,
  spreadPieces,
  templateTiers,
  tierCountOf,
  unknownCards,
  type AdminChronicle,
  type AdminChroniclePiece,
  type AdminChronicles,
  type TierDraft,
} from "@/lib/chronicle-admin";
import { describeServerError } from "@/lib/errors";
import { useLockedScreen } from "@/lib/use-locked-screen";

const INPUT = "min-h-11 w-full min-w-0 max-w-full border-2 border-comic-yellow bg-black px-3 text-base font-semibold";
const SMALL = "min-h-10 w-full min-w-0 border-2 border-white/25 bg-black px-2 text-sm font-semibold";
const LABEL = "flex min-w-0 flex-col gap-1 text-sm font-bold";

const KINDS: { key: ChroniclePieceKind; label: string }[] = [
  { key: "moment", label: "Momento del protagonista" },
  { key: "passage", label: "Passaggio della sua storia" },
  { key: "ally", label: "Lo tiene in vita (ciano)" },
  { key: "enemy", label: "Contro di lui (magenta)" },
  { key: "shift", label: "Il suo passato (arancione)" },
  { key: "oracle", label: "Sa come finirà (bianco)" },
];

const STEPS = [
  { key: "info", label: "Dati" },
  { key: "chart", label: "Tavola" },
  { key: "tiers", label: "Premi" },
] as const;
type Step = (typeof STEPS)[number]["key"];

type Form = {
  id: string | null;
  /** "YYYY-MM". */
  month: string;
  title: string;
  description: string;
  protagonist: string;
  numbers: {
    premium_price: string;
    tier_points: string;
    daily_cap: string;
    play_points: string;
    win_points: string;
    first_of_day_points: string;
  };
  pieces: AdminChroniclePiece[];
  tiers: TierDraft[];
  /** Started: only the texts change. */
  started: boolean;
};

function nextMonth(serverNow: string): string {
  const date = new Date(serverNow);
  const next = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 1));
  return `${next.getUTCFullYear()}-${String(next.getUTCMonth() + 1).padStart(2, "0")}`;
}

function emptyForm(data: AdminChronicles): Form {
  const taken = new Set(data.chronicles.map((chronicle) => chronicle.month.slice(0, 7)));
  let month = nextMonth(data.server_now);
  while (taken.has(month)) month = nextMonth(`${month}-15T00:00:00Z`);
  const d = data.defaults;
  return {
    id: null,
    month,
    title: "",
    description: "",
    protagonist: "",
    numbers: {
      premium_price: String(d.premium_price),
      tier_points: String(d.tier_points),
      daily_cap: String(d.daily_cap),
      play_points: String(d.play_points),
      win_points: String(d.win_points),
      first_of_day_points: String(d.first_of_day_points),
    },
    pieces: [],
    tiers: [],
    started: false,
  };
}

function formFrom(chronicle: AdminChronicle, serverNow: string): Form {
  return {
    id: chronicle.id,
    month: chronicle.month.slice(0, 7),
    title: chronicle.title,
    description: chronicle.description,
    protagonist: chronicle.protagonist.code,
    numbers: {
      premium_price: String(chronicle.premium_price),
      tier_points: String(chronicle.tier_points),
      daily_cap: String(chronicle.daily_cap),
      play_points: String(chronicle.play_points),
      win_points: String(chronicle.win_points),
      first_of_day_points: String(chronicle.first_of_day_points),
    },
    pieces: chronicle.pieces,
    tiers: draftsFrom(chronicle),
    started: Date.parse(chronicle.starts_at) <= Date.parse(serverNow),
  };
}

/** Editor → Cronache: the list, and the form of one Cronaca in three steps. */
export function ChronicleAdmin({ data, onChange }: { data: AdminChronicles; onChange: (next: AdminChronicles) => void }) {
  useLockedScreen(true);
  const [form, setForm] = useState<Form | null>(null);
  const [message, setMessage] = useState<{ text: string; failed: boolean } | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const run = (key: string, action: () => Promise<AdminChronicles>, done: string) => {
    setBusy(key);
    setMessage(null);
    action()
      .then((next) => {
        onChange(next);
        setMessage({ text: done, failed: false });
      })
      .catch((reason: unknown) => setMessage({ text: describeServerError(reason), failed: true }))
      .finally(() => setBusy(null));
  };

  if (form) {
    return (
      <ChronicleForm
        data={data}
        initial={form}
        onCancel={() => setForm(null)}
        onSaved={(next, title) => {
          onChange(next);
          setForm(null);
          setMessage({ text: `Salvata «${title}».`, failed: false });
        }}
      />
    );
  }

  return (
    <div className="game-shell">
      <header className="flex shrink-0 items-center gap-2.5 px-3 pb-1 pt-2">
        <BackLink href="/editor" />
        <h1 className="min-w-0 truncate font-display text-[32px] uppercase leading-10 text-comic-yellow">Cronache</h1>
      </header>
      <main className="flex min-h-0 flex-1 flex-col gap-2 px-3 pb-[calc(env(safe-area-inset-bottom)+12px)] pt-1">
        <p className="shrink-0 text-xs font-medium leading-4 text-muted">
          Una Cronaca al mese su un personaggio: il primo del mese ogni giocatore riceve la sua carta, e i punti si fanno solo
          giocandola. Un traguardo per giorno, pista gratis e premium. Le varianti «esclusive» non escono mai a caso.
        </p>
        <button type="button" onClick={() => setForm(emptyForm(data))} className="btn btn-primary shrink-0">
          Nuova Cronaca
        </button>
        {message && (
          <p className={`shrink-0 text-sm font-bold ${message.failed ? "text-comic-magenta" : "text-comic-cyan"}`}>{message.text}</p>
        )}
        <ul className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto overscroll-contain">
          {data.chronicles.length === 0 && <li className="text-sm font-medium text-muted">Nessuna Cronaca ancora.</li>}
          {data.chronicles.map((chronicle) => {
            const ended = Date.parse(chronicle.ends_at) <= Date.parse(data.server_now);
            const running = !ended && Date.parse(chronicle.starts_at) <= Date.parse(data.server_now);
            return (
              <li key={chronicle.id} className="flex flex-col gap-1.5 bg-panel px-3 py-2">
                <p className="flex items-baseline justify-between gap-2">
                  <span className="min-w-0 truncate font-display text-lg uppercase leading-6">{chronicle.title}</span>
                  <span className="shrink-0 text-xs font-extrabold text-comic-yellow">
                    {chronicleMonthLabel(chronicle.month)}
                    {!chronicle.is_active ? " · disattivata" : running ? " · in corso" : ended ? " · conclusa" : " · programmata"}
                  </span>
                </p>
                <p className="text-xs font-bold leading-4 text-muted">
                  {chronicle.protagonist.name} · {chronicle.tier_count} traguardi · premium {chronicle.premium_price} monete ·{" "}
                  {chronicle.pieces.length} pezzi della tavola
                </p>
                <p className="text-xs font-bold leading-4">
                  {chronicle.stats.cards} carte date · {chronicle.stats.players} con punti · {chronicle.stats.premium} premium ·{" "}
                  {chronicle.stats.completed} completate
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {!ended && (
                    <button
                      type="button"
                      onClick={() => setForm(formFrom(chronicle, data.server_now))}
                      className="btn btn-outline min-h-10 px-3 text-sm"
                    >
                      Modifica
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={busy !== null}
                    onClick={() =>
                      run(
                        `active-${chronicle.id}`,
                        () => setAdminChronicleActive(chronicle.id, !chronicle.is_active),
                        chronicle.is_active ? "Cronaca disattivata." : "Cronaca riattivata.",
                      )
                    }
                    className="btn btn-ghost min-h-10 px-3 text-sm"
                  >
                    {chronicle.is_active ? "Disattiva" : "Riattiva"}
                  </button>
                  {chronicle.stats.cards === 0 && chronicle.stats.players === 0 && (
                    <HoldToConfirmButton
                      onConfirm={() => run(`delete-${chronicle.id}`, () => deleteAdminChronicle(chronicle.id), "Cronaca eliminata.")}
                      disabled={busy !== null}
                      hint="Tieni premuto per eliminarla"
                      className="btn btn-danger min-h-10 px-3 text-sm"
                    >
                      Elimina
                    </HoldToConfirmButton>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </main>
    </div>
  );
}

function ChronicleForm({
  data,
  initial,
  onSaved,
  onCancel,
}: {
  data: AdminChronicles;
  initial: Form;
  onSaved: (next: AdminChronicles, title: string) => void;
  onCancel: () => void;
}) {
  const [form, setForm] = useState<Form>(initial);
  const [step, setStep] = useState<Step>("info");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [openTier, setOpenTier] = useState<number | null>(null);
  const count = tierCountOf(form.month);
  const protagonist = data.cards.find((card) => card.code === form.protagonist) ?? null;
  const exclusive = protagonist?.variants.filter((variant) => variant.exclusive) ?? [];
  const [specialStyle, setSpecialStyle] = useState<string>(exclusive[0]?.style ?? "");
  const update = (patch: Partial<Form>) => setForm((current) => ({ ...current, ...patch }));
  const locked = form.started;

  const duplicateTiers = useMemo(() => {
    const seen = new Set<number>();
    const twice = new Set<number>();
    for (const piece of form.pieces) {
      if (seen.has(piece.tier)) twice.add(piece.tier);
      seen.add(piece.tier);
    }
    return [...twice];
  }, [form.pieces]);

  const badCards = useMemo(
    () => unknownCards(form.tiers.flatMap((tier) => tier.cards), data.cards),
    [form.tiers, data.cards],
  );

  const setPiece = (index: number, patch: Partial<AdminChroniclePiece>) =>
    update({ pieces: form.pieces.map((piece, at) => (at === index ? { ...piece, ...patch } : piece)) });

  const setTier = (tier: number, track: TierDraft["track"], patch: Partial<TierDraft>) => {
    const exists = form.tiers.some((draft) => draft.tier === tier && draft.track === track);
    const next = exists
      ? form.tiers.map((draft) => (draft.tier === tier && draft.track === track ? { ...draft, ...patch } : draft))
      : [...form.tiers, { tier, track, coins: 0, packs: 0, shards: 0, cards: [], ...patch }];
    update({ tiers: next });
  };

  const save = () => {
    setSaving(true);
    setError(null);
    const numbers = Object.fromEntries(Object.entries(form.numbers).map(([key, value]) => [key, Number(value)]));
    saveAdminChronicle(form.id, {
      month: `${form.month}-01`,
      title: form.title,
      description: form.description,
      protagonist_code: form.protagonist,
      ...numbers,
      pieces: form.pieces.map((piece) => ({
        tier: piece.tier,
        kind: piece.kind,
        name: piece.name,
        ...(piece.sub ? { sub: piece.sub } : {}),
        ...(piece.text ? { text: piece.text } : {}),
        ...(piece.tag ? { tag: piece.tag } : {}),
        ...(piece.initial ? { initial: piece.initial } : {}),
        ...(piece.code ? { code: piece.code } : {}),
        ...(piece.code && piece.style ? { style: piece.style } : {}),
      })),
      tiers: form.tiers
        .filter((draft) => draft.tier <= count)
        .map((draft) => ({
          tier: draft.tier,
          track: draft.track,
          coins: draft.coins,
          packs: draft.packs,
          shards: draft.shards,
          cards: draft.cards.map((entry) => {
            const [code, style] = entry.split(":");
            return { code, style: style ?? null };
          }),
        })),
    })
      .then((next) => onSaved(next, form.title))
      .catch((reason: unknown) => setError(describeServerError(reason)))
      .finally(() => setSaving(false));
  };

  return (
    <div className="game-shell">
      <header className="flex shrink-0 items-center gap-2.5 px-3 pb-1 pt-2">
        <button type="button" onClick={onCancel} aria-label="Torna all'elenco" className="btn btn-ghost h-11 w-11 shrink-0 px-0">
          ←
        </button>
        <h1 className="min-w-0 truncate font-display text-[26px] uppercase leading-9 text-comic-yellow">
          {form.id ? "Modifica Cronaca" : "Nuova Cronaca"}
        </h1>
      </header>
      <main className="flex min-h-0 flex-1 flex-col gap-2 px-3 pb-[calc(env(safe-area-inset-bottom)+12px)] pt-1">
        {locked && (
          <p className="shrink-0 border-l-4 border-comic-magenta bg-panel px-2.5 py-1 text-[13px] font-bold leading-4">
            È già iniziata: cambiano solo titolo, descrizione e testi della tavola. Regole e premi restano quelli che i giocatori
            stanno giocando.
          </p>
        )}
        <TabBar tabs={[...STEPS]} current={step} onPick={setStep} label="Passi della Cronaca" />

        <div className="flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto overscroll-contain">
          {step === "info" && (
            <>
              <label className={LABEL}>
                Mese
                <input
                  type="month"
                  value={form.month}
                  onChange={(event) => update({ month: event.target.value })}
                  disabled={locked}
                  className={`${INPUT} disabled:opacity-50`}
                />
                <span className="text-xs font-medium text-muted">{count} traguardi, uno per giorno.</span>
              </label>
              <label className={LABEL}>
                Titolo
                <input
                  value={form.title}
                  onChange={(event) => update({ title: event.target.value })}
                  placeholder="La Cronaca di Holdout"
                  maxLength={60}
                  className={`${INPUT} placeholder:text-faint`}
                />
              </label>
              <label className={LABEL}>
                Descrizione
                <textarea
                  value={form.description}
                  onChange={(event) => update({ description: event.target.value })}
                  maxLength={300}
                  rows={2}
                  className={`${INPUT} py-2`}
                />
              </label>
              <label className={LABEL}>
                Protagonista (codice)
                <input
                  value={form.protagonist}
                  onChange={(event) => update({ protagonist: event.target.value.trim().toUpperCase() })}
                  list="chronicle-cards"
                  placeholder="P057"
                  disabled={locked}
                  className={`${INPUT} placeholder:text-faint disabled:opacity-50`}
                />
                <span className="text-xs font-medium text-muted">
                  {protagonist ? `${protagonist.name} · ${protagonist.rarity}` : "Scrivi il codice di un personaggio."}
                </span>
              </label>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    ["premium_price", "Premium (monete)"],
                    ["tier_points", "Punti a traguardo"],
                    ["daily_cap", "Tetto al giorno"],
                    ["play_points", "Minaccia giocata"],
                    ["win_points", "In più se la vince"],
                    ["first_of_day_points", "Prima del giorno"],
                  ] as const
                ).map(([key, label]) => (
                  <label key={key} className={LABEL}>
                    {label}
                    <input
                      inputMode="numeric"
                      value={form.numbers[key]}
                      onChange={(event) =>
                        update({ numbers: { ...form.numbers, [key]: event.target.value.replace(/\D/g, "").slice(0, 6) } })
                      }
                      disabled={locked}
                      className={`${INPUT} disabled:opacity-50`}
                    />
                  </label>
                ))}
              </div>
            </>
          )}

          {step === "chart" && (
            <>
              <p className="text-xs font-medium leading-4 text-muted">
                Ogni pezzo si svela al suo traguardo, nell&apos;ordine delle rivelazioni della Storia. Un pezzo può avere una carta
                (codice, e se serve il disegno) oppure essere qualcuno fuori dalle carte, con un&apos;iniziale.
              </p>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    update({
                      pieces: [
                        ...form.pieces,
                        { tier: Math.min(count, (form.pieces.length + 1) * 2), kind: "ally", name: "" },
                      ],
                    })
                  }
                  className="btn btn-outline min-h-10 px-3 text-sm"
                >
                  Aggiungi un pezzo
                </button>
                <button
                  type="button"
                  onClick={() => update({ pieces: spreadPieces(form.pieces, count) })}
                  disabled={form.pieces.length === 0}
                  className="btn btn-ghost min-h-10 px-3 text-sm"
                >
                  Metti sui traguardi pari
                </button>
              </div>
              {duplicateTiers.length > 0 && (
                <p className="text-xs font-bold text-comic-magenta">
                  Due pezzi sullo stesso traguardo ({duplicateTiers.join(", ")}): uno per traguardo.
                </p>
              )}
              <ol className="flex flex-col gap-2">
                {form.pieces.map((piece, index) => {
                  const card = piece.code ? data.cards.find((candidate) => candidate.code === piece.code) : null;
                  return (
                    <li key={index} className={`flex flex-col gap-1.5 border-l-4 bg-panel px-2.5 py-2 ${PIECE_KINDS[piece.kind].border}`}>
                      <div className="grid grid-cols-[4.5rem_1fr] gap-1.5">
                        <input
                          inputMode="numeric"
                          aria-label="Traguardo"
                          value={piece.tier}
                          onChange={(event) => setPiece(index, { tier: Number(event.target.value.replace(/\D/g, "")) || 1 })}
                          className={SMALL}
                        />
                        <select
                          aria-label="Tipo di legame"
                          value={piece.kind}
                          onChange={(event) => setPiece(index, { kind: event.target.value as ChroniclePieceKind })}
                          className={SMALL}
                        >
                          {KINDS.map((kind) => (
                            <option key={kind.key} value={kind.key}>
                              {kind.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="grid grid-cols-[1fr_5rem] gap-1.5">
                        <input
                          aria-label="Nome"
                          placeholder="Nome (Keelstone, Renata Abbate…)"
                          value={piece.name}
                          maxLength={40}
                          onChange={(event) => setPiece(index, { name: event.target.value })}
                          className={SMALL}
                        />
                        <input
                          aria-label="Codice della carta"
                          placeholder="P055"
                          list="chronicle-cards"
                          value={piece.code ?? ""}
                          onChange={(event) => {
                            const code = event.target.value.trim().toUpperCase();
                            const found = data.cards.find((candidate) => candidate.code === code);
                            setPiece(index, {
                              code: code || null,
                              style: null,
                              ...(found && !piece.name ? { name: found.name } : {}),
                            });
                          }}
                          className={SMALL}
                        />
                      </div>
                      <div className="grid grid-cols-[1fr_1fr] gap-1.5">
                        {card ? (
                          <select
                            aria-label="Disegno"
                            value={piece.style ?? ""}
                            onChange={(event) => setPiece(index, { style: event.target.value || null })}
                            className={SMALL}
                          >
                            <option value="">Disegno base</option>
                            {card.variants.map((variant) => (
                              <option key={variant.style} value={variant.style}>
                                {variant.name}
                                {variant.exclusive ? " (esclusiva)" : ""}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <input
                            aria-label="Iniziale"
                            placeholder="Iniziale (fuori dalle carte)"
                            value={piece.initial ?? ""}
                            maxLength={2}
                            onChange={(event) => setPiece(index, { initial: event.target.value })}
                            className={SMALL}
                          />
                        )}
                        <input
                          aria-label="Capitolo"
                          placeholder="S1 · Cap. 5"
                          value={piece.tag ?? ""}
                          maxLength={40}
                          onChange={(event) => setPiece(index, { tag: event.target.value })}
                          className={SMALL}
                        />
                      </div>
                      <input
                        aria-label="Sottotitolo"
                        placeholder="Sottotitolo (Alfa · P055, Fuori dalle carte…)"
                        value={piece.sub ?? ""}
                        maxLength={40}
                        onChange={(event) => setPiece(index, { sub: event.target.value })}
                        className={SMALL}
                      />
                      <textarea
                        aria-label="Testo"
                        placeholder="Una o due frasi: dice solo quello che la Storia ha già svelato."
                        value={piece.text ?? ""}
                        maxLength={300}
                        rows={2}
                        onChange={(event) => setPiece(index, { text: event.target.value })}
                        className={`${SMALL} py-1.5`}
                      />
                      <button
                        type="button"
                        onClick={() => update({ pieces: form.pieces.filter((_, at) => at !== index) })}
                        className="self-end text-xs font-bold text-comic-magenta underline"
                      >
                        Togli il pezzo
                      </button>
                    </li>
                  );
                })}
              </ol>
            </>
          )}

          {step === "tiers" && (
            <>
              {!locked && (
                <div className="flex flex-col gap-1.5 bg-panel px-2.5 py-2">
                  <p className="text-xs font-medium leading-4 text-muted">
                    Il modello: gratis 20 monete e un pacchetto ogni sei traguardi; premium 30 monete, la carta di chi si svela
                    (fino ad Alfa, se no 2 Schegge), il disegno dei momenti e all&apos;ultimo traguardo la variante speciale.
                  </p>
                  <label className={LABEL}>
                    Variante speciale dell&apos;ultimo traguardo
                    <select value={specialStyle} onChange={(event) => setSpecialStyle(event.target.value)} className={SMALL}>
                      <option value="">Nessuna (2 pacchetti)</option>
                      {(protagonist?.variants ?? []).map((variant) => (
                        <option key={variant.style} value={variant.style}>
                          {variant.name}
                          {variant.exclusive ? " (esclusiva)" : ""}
                        </option>
                      ))}
                    </select>
                  </label>
                  <button
                    type="button"
                    disabled={!protagonist || count === 0}
                    onClick={() =>
                      update({
                        tiers: templateTiers({
                          count,
                          pieces: form.pieces,
                          cards: data.cards,
                          protagonistCode: form.protagonist,
                          specialStyle: specialStyle || null,
                        }),
                      })
                    }
                    className="btn btn-outline min-h-10 text-sm"
                  >
                    Riempi con il modello
                  </button>
                </div>
              )}
              {badCards.length > 0 && (
                <p className="text-xs font-bold text-comic-magenta">Carte o disegni sconosciuti: {badCards.join(", ")}</p>
              )}
              <ol className="flex flex-col gap-1">
                {Array.from({ length: count }, (_, at) => at + 1).map((tier) => {
                  const free = form.tiers.find((draft) => draft.tier === tier && draft.track === "free");
                  const premium = form.tiers.find((draft) => draft.tier === tier && draft.track === "premium");
                  const piece = form.pieces.find((candidate) => candidate.tier === tier);
                  const open = openTier === tier;
                  return (
                    <li key={tier} className="bg-panel px-2.5 py-1.5">
                      <button
                        type="button"
                        onClick={() => setOpenTier(open ? null : tier)}
                        className="flex w-full items-start gap-2 text-left"
                        aria-expanded={open}
                      >
                        <span className="w-7 shrink-0 font-display text-lg leading-6 text-comic-yellow">{tier}</span>
                        <span className="min-w-0 flex-1 text-xs font-bold leading-4">
                          {piece && <span className="block text-comic-yellow">Tavola: {piece.name || "…"}</span>}
                          <span className="block">Gratis: {describeTierDraft(free)}</span>
                          <span className="block text-comic-magenta">Premium: {describeTierDraft(premium)}</span>
                        </span>
                      </button>
                      {open && !locked && (
                        <div className="mt-1.5 grid grid-cols-1 gap-2">
                          {(["free", "premium"] as const).map((track) => {
                            const draft = track === "free" ? free : premium;
                            return (
                              <fieldset key={track} className="flex flex-col gap-1">
                                <legend className="text-xs font-extrabold uppercase text-muted">
                                  {track === "free" ? "Gratis" : "Premium"}
                                </legend>
                                <div className="grid grid-cols-3 gap-1.5">
                                  {(["coins", "packs", "shards"] as const).map((field) => (
                                    <label key={field} className="flex flex-col text-[11px] font-bold text-muted">
                                      {field === "coins" ? "Monete" : field === "packs" ? "Pacchetti" : "Schegge"}
                                      <input
                                        inputMode="numeric"
                                        value={draft?.[field] ?? 0}
                                        onChange={(event) =>
                                          setTier(tier, track, { [field]: Number(event.target.value.replace(/\D/g, "").slice(0, 6)) || 0 })
                                        }
                                        className={SMALL}
                                      />
                                    </label>
                                  ))}
                                </div>
                                <label className="flex flex-col text-[11px] font-bold text-muted">
                                  Carte (codice, o codice:disegno; separate da virgole)
                                  <input
                                    key={(draft?.cards ?? []).join(",")}
                                    defaultValue={(draft?.cards ?? []).join(", ")}
                                    onBlur={(event) => setTier(tier, track, { cards: parseCardList(event.target.value) })}
                                    placeholder="P055, P057:prima-loro"
                                    list="chronicle-cards"
                                    className={SMALL}
                                  />
                                </label>
                              </fieldset>
                            );
                          })}
                        </div>
                      )}
                    </li>
                  );
                })}
              </ol>
            </>
          )}
        </div>

        {error && <p className="shrink-0 text-sm font-bold text-comic-magenta">{error}</p>}
        <div className="flex shrink-0 gap-2">
          <button type="button" onClick={onCancel} className="btn btn-ghost flex-1">
            Annulla
          </button>
          <button
            type="button"
            onClick={save}
            disabled={saving || duplicateTiers.length > 0 || badCards.length > 0}
            className="btn btn-primary flex-[2]"
          >
            {saving ? "Salvataggio…" : "Salva"}
          </button>
        </div>
      </main>

      <datalist id="chronicle-cards">
        {data.cards.map((card) => (
          <option key={card.code} value={card.code}>
            {card.name} · {card.rarity}
          </option>
        ))}
      </datalist>
    </div>
  );
}
