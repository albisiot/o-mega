"use client";

// EDITOR → Quartieri: one character's sheet. Costo and Presenza, and its effects: the engine's own
// (zones-effects-*.ts) or up to ZONE_MAX_CARD_EFFECTS built here from the templates of
// zones-templates.ts — when each acts, what it does and how strong — with the text the players will
// read. Among them «Effetto originale» keeps the engine's own and adds the others to it. The page
// saves it.

import { useState } from "react";
import {
  checkZoneCardEffect,
  defaultZoneParams,
  describeZoneCardEffect,
  ZONE_AFTER_OBJECTIVE_MOMENTS,
  ZONE_CARD_PROPOSALS,
  ZONE_EFFECT_TEMPLATES,
  ZONE_MAX_CARD_EFFECTS,
  ZONE_OWN_EFFECT,
  ZONE_REACT_TRIGGERS,
  ZONE_TEMPLATE_MOMENTS,
  zoneDefaultOn,
  zoneEffectTemplate,
  zoneOnMoment,
  type ZoneEffectSpec,
  type ZoneTemplateMoment,
  type ZoneTemplateParam,
} from "@o-mega/game-engine";
import { momentsOf, ZoneEffectParts, ZoneMomentBar } from "@/components/zone-moment";
import { zoneArtUrl } from "@/lib/zones";

export type ZoneCardDraft = { cost: number; presence: number; effect: ZoneEffectSpec[] | null };

const INPUT = "min-h-10 w-full min-w-0 rounded-md border-2 border-black bg-panel-raised px-2 text-[14px] font-bold";

/** A new effect: the first «All'arrivo» kind, with its defaults. */
const firstArrive = (): ZoneEffectSpec => {
  const t = ZONE_EFFECT_TEMPLATES.find((x) => x.moment === "arrive")!;
  return { template: t.code, params: defaultZoneParams(t) };
};

/** Why a list of effects is refused, in the editor's words. */
function problemOf(effects: ZoneEffectSpec[] | null): string | null {
  if (!effects) return null;
  try {
    checkZoneCardEffect(effects);
    return null;
  } catch (error) {
    const reason = (error as Error).message;
    if (reason === "two activations") return "Una carta può avere un solo effetto «Attiva».";
    if (reason === "two objectives") return "Una carta può avere un solo «Obiettivo».";
    if (reason === "own effect twice") return "L'effetto originale c'è già.";
    if (reason === "no effect among others") return "«Nessun effetto» non si può unire ad altri effetti.";
    if (reason === "reward without objective") return "«Solo dopo l'obiettivo» vuole un «Obiettivo» tra gli effetti della carta.";
    return "Un valore non va bene.";
  }
}

export function ZoneCardEditor({
  code,
  name,
  rarity,
  initial,
  busy,
  message,
  onSave,
  onClose,
}: {
  code: string;
  name: string;
  rarity: string;
  initial: ZoneCardDraft;
  busy: boolean;
  message: string | null;
  onSave: (draft: ZoneCardDraft) => void;
  onClose: () => void;
}) {
  const [cost, setCost] = useState(initial.cost);
  const [presence, setPresence] = useState(initial.presence);
  const [effects, setEffects] = useState<ZoneEffectSpec[] | null>(initial.effect);
  const own = ZONE_CARD_PROPOSALS[code];
  const problem = problemOf(effects);
  const changed = cost !== initial.cost || presence !== initial.presence || JSON.stringify(effects) !== JSON.stringify(initial.effect);
  const parts = describeZoneCardEffect(code, effects);
  const alone = effects !== null && effects.length === 1;
  const canAdd = effects !== null && effects.length < ZONE_MAX_CARD_EFFECTS && !effects.some((e) => e.template === "none");

  const setAt = (index: number, spec: ZoneEffectSpec) => effects && setEffects(effects.map((e, i) => (i === index ? spec : e)));
  const removeAt = (index: number) => effects && setEffects(effects.filter((_, i) => i !== index));
  const add = () => effects && setEffects([...effects, firstArrive()]);

  return (
    <div className="absolute inset-0 z-20 flex flex-col bg-background" role="dialog" aria-label={`Scheda di ${name}`}>
      <header className="mx-auto flex w-full max-w-md shrink-0 items-center gap-2 px-3 pb-2 pt-2">
        <span className="relative h-12 w-10 shrink-0 overflow-hidden rounded-sm bg-black">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={zoneArtUrl(code)} alt="" className="h-full w-full object-cover object-[50%_18%]" />
          {parts.length > 0 && <ZoneMomentBar moment={momentsOf(parts)} className="absolute bottom-[2px] left-[2px] right-[2px] ring-1 ring-black" />}
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="truncate font-display text-xl uppercase leading-6">{name}</h2>
          <p className="truncate text-[11px] leading-4 text-faint">
            {code} · {rarity}
          </p>
        </div>
        <button type="button" onClick={onClose} className="btn btn-ghost min-h-10 shrink-0 px-3 text-[13px]">
          Chiudi
        </button>
      </header>

      <main className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <div className="mx-auto flex w-full max-w-md flex-col gap-3 px-3 pb-4">
          <section className="flex gap-2" aria-label="Valori">
            <Stepper label="Costo" value={cost} min={0} max={9} onChange={setCost} tone="bg-comic-yellow" />
            <Stepper label="Presenza" value={presence} min={0} max={30} onChange={setPresence} tone="bg-white" />
          </section>

          <section className="flex flex-col gap-2" aria-label="Effetto">
            <h3 className="text-[12px] font-extrabold uppercase leading-4 text-faint">Effetto</h3>
            <div className="flex gap-1">
              <button
                type="button"
                onClick={() => setEffects(null)}
                aria-pressed={effects === null}
                className={`btn min-h-10 flex-1 px-1 text-[12px] ${effects === null ? "btn-primary" : "btn-ghost"}`}
              >
                Originale
              </button>
              <button
                type="button"
                onClick={() => effects === null && setEffects([firstArrive()])}
                aria-pressed={effects !== null}
                className={`btn min-h-10 flex-1 px-1 text-[12px] ${effects !== null ? "btn-primary" : "btn-ghost"}`}
              >
                Personalizzato
              </button>
            </div>

            {effects === null ? (
              <p className="text-[12px] leading-4 text-muted">
                {own?.text
                  ? "L'effetto scritto nel motore per questa carta. Per cambiarlo o aggiungergliene altri, scegli «Personalizzato»."
                  : "Questa carta non ha un effetto nel motore. Scegli «Personalizzato» per dargliene uno o più."}
              </p>
            ) : (
              <>
                {effects.map((spec, index) => (
                  <EffectBlock
                    key={index}
                    index={index}
                    count={effects.length}
                    spec={spec}
                    ownText={own?.text ?? null}
                    ownTaken={effects.some((e, i) => i !== index && e.template === ZONE_OWN_EFFECT)}
                    alone={alone}
                    objective={effects.some((e, i) => i !== index && zoneEffectTemplate(e.template)?.moment === "objective")}
                    onChange={(next) => setAt(index, next)}
                    onRemove={() => removeAt(index)}
                  />
                ))}
                {canAdd && (
                  <button type="button" onClick={add} className="btn btn-ghost min-h-10 w-full text-[13px]">
                    + Aggiungi un effetto ({effects.length}/{ZONE_MAX_CARD_EFFECTS})
                  </button>
                )}
                {problem && <p className="text-[12px] font-bold leading-4 text-comic-magenta">{problem}</p>}
              </>
            )}

            <p className="border-l-4 border-comic-yellow bg-panel px-2 py-1.5 text-[12px] font-semibold leading-4">
              <span className="block text-[10px] font-extrabold uppercase text-faint">Come la leggono i giocatori</span>
              {parts.length > 0 ? <ZoneEffectParts parts={parts} /> : <span className="text-faint">Nessun effetto.</span>}
            </p>
            {effects !== null && (
              <p className="text-[11px] leading-4 text-muted">
                Gli effetti agiscono nell&apos;ordine della lista. Vale dalle prossime partite: quelle già cominciate tengono l&apos;effetto che avevano. Le scelte «a tua scelta» le fa il giocatore, quelle «a caso» il motore.
              </p>
            )}
          </section>
        </div>
      </main>

      <footer className="mx-auto flex w-full max-w-md shrink-0 flex-col gap-1.5 px-3 pb-[calc(env(safe-area-inset-bottom)+10px)] pt-2">
        {message && <p className="text-[12px] font-bold leading-4 text-comic-cyan">{message}</p>}
        <button
          type="button"
          disabled={!changed || problem !== null || busy}
          onClick={() => onSave({ cost, presence, effect: effects })}
          className="btn btn-primary min-h-11 w-full text-[14px] disabled:opacity-40"
        >
          {busy ? "Salvo…" : changed ? "Salva" : "Nessuna modifica"}
        </button>
      </footer>
    </div>
  );
}

/** «Quando agisce» value for the card's own effect. */
const OWN = "own";

/** One effect of the list: when it acts, what it does, its values. */
function EffectBlock({
  index,
  count,
  spec,
  ownText,
  ownTaken,
  alone,
  objective,
  onChange,
  onRemove,
}: {
  index: number;
  count: number;
  spec: ZoneEffectSpec;
  /** The card's own effect, if it has one. */
  ownText: string | null;
  /** Another effect of the list is already the card's own. */
  ownTaken: boolean;
  /** The only effect: «Nessun effetto» is allowed. */
  alone: boolean;
  /** Another effect of the list is an «Obiettivo»: this one may wait for it. */
  objective: boolean;
  onChange: (spec: ZoneEffectSpec) => void;
  onRemove: () => void;
}) {
  const isOwn = spec.template === ZONE_OWN_EFFECT;
  const template = isOwn ? null : zoneEffectTemplate(spec.template);
  const moment: string = isOwn ? OWN : spec.on ? (zoneOnMoment(spec.on) ?? "arrive") : (template?.moment ?? "arrive");
  /** The «All'arrivo» effects can act at this moment too («Come all'arrivo»). */
  const movable = !isOwn && zoneDefaultOn(moment as ZoneTemplateMoment) !== null;

  const pickTemplate = (value: string) => {
    // «as:CODE»: an «All'arrivo» effect acting at this moment.
    const moved = value.startsWith("as:");
    const t = zoneEffectTemplate(moved ? value.slice(3) : value);
    if (!t) return;
    const on = moved ? (spec.on && zoneOnMoment(spec.on) === moment ? spec.on : zoneDefaultOn(moment as ZoneTemplateMoment)) : null;
    // Keep the values that still fit the new kind (same name, still allowed).
    const params = defaultZoneParams(t);
    for (const def of t.params) {
      const old = spec.params[def.key];
      if (old === undefined) continue;
      if (def.kind === "number" && typeof old === "number" && old >= def.min && old <= def.max) params[def.key] = old;
      if (def.kind === "choice" && typeof old === "string" && def.options.some((o) => o.value === old)) params[def.key] = old;
    }
    // «Solo dopo l'obiettivo» stays on while the new kind can wait for it.
    onChange({
      template: t.code,
      params,
      ...(spec.after && ZONE_AFTER_OBJECTIVE_MOMENTS.includes(t.moment) ? { after: spec.after } : {}),
      ...(on ? { on } : {}),
    });
  };
  const [, onCost = "0", onRepeat = "match"] = spec.on?.startsWith("activate:") ? spec.on.split(":") : [];
  const setOn = (on: string) => onChange({ ...spec, on });
  const canWait = !isOwn && !!template && ZONE_AFTER_OBJECTIVE_MOMENTS.includes(template.moment) && (objective || !!spec.after);
  const pickMoment = (value: string) => {
    if (value === OWN) return onChange({ template: ZONE_OWN_EFFECT, params: {} });
    const first = ZONE_EFFECT_TEMPLATES.find((t) => t.moment === (value as ZoneTemplateMoment));
    if (first) pickTemplate(first.code);
  };
  const moments = ZONE_TEMPLATE_MOMENTS.filter((m) => m.value !== "none" || alone);

  const fields = (
    <>
      <Field label="Quando agisce">
        <select aria-label="Quando agisce" value={moment} onChange={(event) => pickMoment(event.target.value)} className={INPUT}>
          {ownText && (isOwn || !ownTaken) && <option value={OWN}>Effetto originale della carta</option>}
          {moments.map((m) => (
            <option key={m.value} value={m.value}>
              {m.label}
            </option>
          ))}
        </select>
      </Field>
      {!isOwn && moment !== "none" && (
        <Field label="Che cosa fa">
          <select aria-label="Che cosa fa" value={spec.on ? `as:${spec.template}` : spec.template} onChange={(event) => pickTemplate(event.target.value)} className={INPUT}>
            {ZONE_EFFECT_TEMPLATES.filter((t) => t.moment === moment).map((t) => (
              <option key={t.code} value={t.code}>
                {t.label}
              </option>
            ))}
            {movable && (
              <optgroup label="Come gli effetti «All'arrivo»">
                {ZONE_EFFECT_TEMPLATES.filter((t) => t.moment === "arrive").map((t) => (
                  <option key={t.code} value={`as:${t.code}`}>
                    {t.label}
                  </option>
                ))}
              </optgroup>
            )}
          </select>
        </Field>
      )}
      {spec.on?.startsWith("react:") && (
        <Field label="Quando scatta">
          <select aria-label="Quando scatta" value={spec.on.slice(6)} onChange={(event) => setOn(`react:${event.target.value}`)} className={INPUT}>
            {ZONE_REACT_TRIGGERS.map((x) => (
              <option key={x.value} value={x.value}>
                {x.label}
              </option>
            ))}
          </select>
        </Field>
      )}
      {spec.on?.startsWith("activate:") && (
        <>
          <ParamField
            def={{ kind: "number", key: "onCost", label: "Costa Carica (0 = gratis)", min: 0, max: 6, default: 0 }}
            value={Number(onCost)}
            onChange={(value) => setOn(`activate:${value}:${onRepeat}`)}
          />
          <ParamField
            def={{ kind: "choice", key: "onRepeat", label: "Quante volte", default: "match", options: [{ value: "match", label: "una volta per partita" }, { value: "turn", label: "una volta per turno, ogni turno" }] }}
            value={onRepeat}
            onChange={(value) => setOn(`activate:${onCost}:${value}`)}
          />
        </>
      )}
      {isOwn && ownText && <p className="text-[12px] leading-4 text-muted">{ownText}</p>}
      {canWait && (
        <label className="flex items-start gap-2 text-[12px] font-bold leading-4">
          <input
            type="checkbox"
            checked={spec.after === "objective"}
            onChange={(event) => onChange(event.target.checked ? { ...spec, after: "objective" } : { template: spec.template, params: spec.params })}
            className="mt-0.5 size-4 shrink-0 accent-comic-yellow"
          />
          <span>
            Solo dopo l&apos;obiettivo
            <span className="block font-normal text-muted">
              {moment === "arrive" ? "Agisce quando completi l'obiettivo della carta (o al suo arrivo, se è già completato)." : "Vale solo da quando hai completato l'obiettivo della carta."}
            </span>
          </span>
        </label>
      )}
      {template?.params.map((def) => (
        <ParamField
          key={`${template.code}-${def.key}`}
          def={def}
          value={spec.params[def.key] ?? def.default}
          onChange={(value) => onChange({ ...spec, params: { ...spec.params, [def.key]: value } })}
        />
      ))}
    </>
  );
  if (count === 1) return <div className="flex flex-col gap-2">{fields}</div>;
  return (
    <div role="group" aria-label={`Effetto ${index + 1}`} className="flex flex-col gap-2 rounded-md border-2 border-black bg-panel p-2">
      <div className="flex items-center gap-2">
        <span className="min-w-0 flex-1 text-[12px] font-extrabold uppercase leading-4 text-faint">Effetto {index + 1}</span>
        <button type="button" onClick={onRemove} className="btn btn-ghost min-h-8 shrink-0 px-2 text-[12px]">
          Togli
        </button>
      </div>
      {fields}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-[12px] font-extrabold leading-4">{label}</span>
      {children}
    </label>
  );
}

function ParamField({ def, value, onChange }: { def: ZoneTemplateParam; value: number | string; onChange: (value: number | string) => void }) {
  if (def.kind === "choice") {
    return (
      <Field label={def.label}>
        <select aria-label={def.label} value={String(value)} onChange={(event) => onChange(event.target.value)} className={INPUT}>
          {def.options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </Field>
    );
  }
  return (
    <div className="flex items-center gap-2">
      <span className="min-w-0 flex-1 text-[12px] font-extrabold leading-4">{def.label}</span>
      <Stepper label={def.label} value={Number(value)} min={def.min} max={def.max} onChange={onChange} compact />
    </div>
  );
}

/** − value +, kept within min and max. */
function Stepper({
  label,
  value,
  min,
  max,
  onChange,
  tone = "bg-panel-raised",
  compact = false,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
  tone?: string;
  compact?: boolean;
}) {
  const step = (delta: number) => onChange(Math.min(max, Math.max(min, value + delta)));
  return (
    <div className={`flex items-center gap-1 ${compact ? "shrink-0" : "flex-1 flex-col"}`}>
      {!compact && <span className="text-[11px] font-extrabold uppercase leading-4 text-faint">{label}</span>}
      <div className="flex items-center gap-1">
        <button type="button" aria-label={`${label}: meno`} disabled={value <= min} onClick={() => step(-1)} className="btn btn-ghost h-10 w-10 px-0 text-[18px] disabled:opacity-30">
          −
        </button>
        <span aria-label={label} className={`flex h-10 min-w-12 items-center justify-center rounded-md border-2 border-black px-1 text-[17px] font-black text-black ${tone === "bg-panel-raised" ? "bg-white" : tone}`}>
          {value}
        </span>
        <button type="button" aria-label={`${label}: più`} disabled={value >= max} onClick={() => step(1)} className="btn btn-ghost h-10 w-10 px-0 text-[18px] disabled:opacity-30">
          +
        </button>
      </div>
    </div>
  );
}
