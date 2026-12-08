"use client";

// EDITOR → Quartieri: one character's sheet. Costo and Presenza, and its effect: the engine's own
// (zones-effects-*.ts) or one built here from a template of zones-templates.ts — when it acts, what
// it does and how strong — with the text the players will read. The page saves it.

import { useState } from "react";
import {
  checkZoneEffectSpec,
  defaultZoneParams,
  describeZoneEffectSpec,
  ZONE_CARD_PROPOSALS,
  ZONE_EFFECT_TEMPLATES,
  ZONE_TEMPLATE_MOMENTS,
  zoneEffectTemplate,
  type ZoneEffectSpec,
  type ZoneTemplateMoment,
  type ZoneTemplateParam,
} from "@o-mega/game-engine";
import { ZoneEffectText, ZoneMomentBar } from "@/components/zone-moment";
import { zoneArtUrl, zoneMomentOf } from "@/lib/zones";

export type ZoneCardDraft = { cost: number; presence: number; effect: ZoneEffectSpec | null };

const INPUT = "min-h-10 w-full min-w-0 rounded-md border-2 border-black bg-panel-raised px-2 text-[14px] font-bold";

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
  const [effect, setEffect] = useState<ZoneEffectSpec | null>(initial.effect);
  const own = ZONE_CARD_PROPOSALS[code];
  const template = effect ? zoneEffectTemplate(effect.template) : null;
  const moment: ZoneTemplateMoment = template?.moment ?? "arrive";
  const valid = (() => {
    if (!effect) return true;
    try {
      checkZoneEffectSpec(effect);
      return true;
    } catch {
      return false;
    }
  })();
  const changed = cost !== initial.cost || presence !== initial.presence || JSON.stringify(effect) !== JSON.stringify(initial.effect);
  const text = effect ? describeZoneEffectSpec(effect) : (own?.text ?? null);
  const shownMoment = zoneMomentOf(code, effect);

  const pickTemplate = (templateCode: string) => {
    const t = zoneEffectTemplate(templateCode);
    if (!t) return;
    // Keep the values that still fit the new kind (same name, still allowed).
    const params = defaultZoneParams(t);
    for (const def of t.params) {
      const old = effect?.params[def.key];
      if (old === undefined) continue;
      if (def.kind === "number" && typeof old === "number" && old >= def.min && old <= def.max) params[def.key] = old;
      if (def.kind === "choice" && typeof old === "string" && def.options.some((o) => o.value === old)) params[def.key] = old;
    }
    setEffect({ template: t.code, params });
  };
  const pickMoment = (value: ZoneTemplateMoment) => {
    const first = ZONE_EFFECT_TEMPLATES.find((t) => t.moment === value);
    if (first) pickTemplate(first.code);
  };

  return (
    <div className="absolute inset-0 z-20 flex flex-col bg-background" role="dialog" aria-label={`Scheda di ${name}`}>
      <header className="mx-auto flex w-full max-w-md shrink-0 items-center gap-2 px-3 pb-2 pt-2">
        <span className="relative h-12 w-10 shrink-0 overflow-hidden rounded-sm bg-black">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={zoneArtUrl(code)} alt="" className="h-full w-full object-cover object-[50%_18%]" />
          {text && shownMoment && <ZoneMomentBar moment={shownMoment} className="absolute bottom-[2px] left-[2px] right-[2px] ring-1 ring-black" />}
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
                onClick={() => setEffect(null)}
                aria-pressed={effect === null}
                className={`btn min-h-10 flex-1 px-1 text-[12px] ${effect === null ? "btn-primary" : "btn-ghost"}`}
              >
                Originale
              </button>
              <button
                type="button"
                onClick={() => effect === null && pickTemplate(ZONE_EFFECT_TEMPLATES.find((t) => t.moment === "arrive")!.code)}
                aria-pressed={effect !== null}
                className={`btn min-h-10 flex-1 px-1 text-[12px] ${effect !== null ? "btn-primary" : "btn-ghost"}`}
              >
                Personalizzato
              </button>
            </div>

            {effect === null ? (
              <p className="text-[12px] leading-4 text-muted">
                {own?.text
                  ? "L'effetto scritto nel motore per questa carta. Per cambiarlo, scegli «Personalizzato»."
                  : "Questa carta non ha un effetto nel motore. Scegli «Personalizzato» per dargliene uno."}
              </p>
            ) : (
              <>
                <Field label="Quando agisce">
                  <select aria-label="Quando agisce" value={moment} onChange={(event) => pickMoment(event.target.value as ZoneTemplateMoment)} className={INPUT}>
                    {ZONE_TEMPLATE_MOMENTS.map((m) => (
                      <option key={m.value} value={m.value}>
                        {m.label}
                      </option>
                    ))}
                  </select>
                </Field>
                {moment !== "none" && (
                  <Field label="Che cosa fa">
                    <select aria-label="Che cosa fa" value={effect.template} onChange={(event) => pickTemplate(event.target.value)} className={INPUT}>
                      {ZONE_EFFECT_TEMPLATES.filter((t) => t.moment === moment).map((t) => (
                        <option key={t.code} value={t.code}>
                          {t.label}
                        </option>
                      ))}
                    </select>
                  </Field>
                )}
                {template?.params.map((def) => (
                  <ParamField
                    key={`${template.code}-${def.key}`}
                    def={def}
                    value={effect.params[def.key] ?? def.default}
                    onChange={(value) => setEffect({ ...effect, params: { ...effect.params, [def.key]: value } })}
                  />
                ))}
              </>
            )}

            <p className="border-l-4 border-comic-yellow bg-panel px-2 py-1.5 text-[12px] font-semibold leading-4">
              <span className="block text-[10px] font-extrabold uppercase text-faint">Come la leggono i giocatori</span>
              {text ? <ZoneEffectText moment={shownMoment} text={text} /> : <span className="text-faint">Nessun effetto.</span>}
            </p>
            {effect !== null && (
              <p className="text-[11px] leading-4 text-muted">
                Vale dalle prossime partite: quelle già cominciate tengono l&apos;effetto che avevano. Le scelte «a tua scelta» le fa il giocatore, quelle «a caso» il motore.
              </p>
            )}
          </section>
        </div>
      </main>

      <footer className="mx-auto flex w-full max-w-md shrink-0 flex-col gap-1.5 px-3 pb-[calc(env(safe-area-inset-bottom)+10px)] pt-2">
        {message && <p className="text-[12px] font-bold leading-4 text-comic-cyan">{message}</p>}
        <button
          type="button"
          disabled={!changed || !valid || busy}
          onClick={() => onSave({ cost, presence, effect })}
          className="btn btn-primary min-h-11 w-full text-[14px] disabled:opacity-40"
        >
          {busy ? "Salvo…" : changed ? "Salva" : "Nessuna modifica"}
        </button>
      </footer>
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
