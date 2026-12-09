// Modalità a zone: when an effect acts, as a coloured tag before its text — the same colour on
// every screen (match, choices, deck, EDITOR, guide), so a player knows the kind of effect before
// reading it. The moment comes from the card's data (ZONE_CARD_PROPOSALS.when, or the template of
// an EDITOR effect), not from the text: most texts do not say it. A text that opens with its own
// moment («A fine turno: …», «Attivazione: …») loses those words, the tag says them; a moment
// named inside a text between «» takes its colour. A card with more than one effect shows each with
// its tag, and its bar splits in one piece per effect.

import { Fragment, type ReactNode } from "react";
import type { ZoneEffectPart } from "@o-mega/game-engine";

type MomentStyle = { label: string; tag: string; text: string; lead?: RegExp };

/** By moment code (zones-cards.ts and zones-templates.ts use the same codes). */
export const ZONE_MOMENTS: Record<string, MomentStyle> = {
  arrive: { label: "All'arrivo", tag: "bg-comic-yellow", text: "text-comic-yellow" },
  ongoing: { label: "Sempre", tag: "bg-comic-cyan", text: "text-comic-cyan" },
  end_turn: { label: "A fine turno", tag: "bg-comic-orange", text: "text-comic-orange", lead: /^A fine turno:?\s*/ },
  react: { label: "Quando…", tag: "bg-comic-magenta", text: "text-[#ff7aa2]", lead: /^Quando\s+/ },
  start_turn: { label: "A inizio turno", tag: "bg-[#3ddc84]", text: "text-[#3ddc84]", lead: /^A inizio turno:?\s*/ },
  activate: { label: "Attiva", tag: "bg-[#b9a2ff]", text: "text-[#b9a2ff]", lead: /^Attivazione:\s*/ },
  objective: { label: "Obiettivo", tag: "bg-white", text: "text-white" },
  game_start: { label: "Inizio partita", tag: "bg-[#a7adb5]", text: "text-[#c4c9cf]" },
  discard: { label: "Allo scarto", tag: "bg-[#a7adb5]", text: "text-[#c4c9cf]", lead: /^Quando viene scartata:\s*/ },
  hand: { label: "In mano", tag: "bg-[#e8a87c]", text: "text-[#f0c09a]" },
  drawn: { label: "Alla pesca", tag: "bg-[#6fb7ff]", text: "text-[#8fc7ff]", lead: /^Quando la peschi:\s*/ },
  game_end: { label: "Fine partita", tag: "bg-[#ff6b6b]", text: "text-[#ff8f8f]", lead: /^A fine partita:?\s*/ },
};

/** The names a text may quote, with the moment they stand for. */
const QUOTED: [string, string][] = [
  ["All'arrivo", "arrive"],
  ["Sempre", "ongoing"],
  ["A fine turno", "end_turn"],
  ["A inizio turno", "start_turn"],
  ["Quando…", "react"],
];

export function ZoneMomentTag({ moment, className = "" }: { moment: string | null | undefined; className?: string }) {
  const style = moment ? ZONE_MOMENTS[moment] : undefined;
  if (!style) return null;
  return (
    <span className={`mr-1 inline-block whitespace-nowrap rounded-sm px-1 align-[0.08em] text-[0.82em] font-black uppercase leading-[1.25] text-black ${style.tag} ${className}`}>
      {style.label}
    </span>
  );
}

/**
 * A small bar of the moment's colour, for a card too small for the tag (the hand in a match). A
 * bar, not a dot: the yellow of «All'arrivo» would look like the round yellow Costo. Several
 * moments (a card with more than one effect): one piece each, in order.
 */
export function ZoneMomentBar({ moment, className = "" }: { moment: string | (string | null)[] | null | undefined; className?: string }) {
  const styles = (Array.isArray(moment) ? moment : [moment]).flatMap((m) => (m && ZONE_MOMENTS[m] ? [ZONE_MOMENTS[m]] : []));
  if (styles.length === 0) return <span aria-hidden className={`block h-1.5 ${className}`} />;
  const label = styles.map((style) => style.label).join(" · ");
  if (styles.length === 1) return <span role="img" aria-label={label} title={label} className={`block h-1.5 rounded-full ${styles[0].tag} ${className}`} />;
  return (
    <span role="img" aria-label={label} title={label} className={`flex h-1.5 gap-px overflow-hidden rounded-full bg-black ${className}`}>
      {styles.map((style, i) => (
        <span key={i} className={`h-full flex-1 ${style.tag}`} />
      ))}
    </span>
  );
}

/** The moments of a card's effects, for its bar. */
export const momentsOf = (parts: ZoneEffectPart[] | undefined) => (parts ?? []).map((p) => p.moment);

/** The words of a text, with the moments it quotes («All'arrivo») in their colour. */
function withQuotedMoments(text: string): ReactNode[] {
  const parts: ReactNode[] = [];
  const pattern = new RegExp(`«(${QUOTED.map(([name]) => name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})»`, "g");
  let last = 0;
  for (const match of text.matchAll(pattern)) {
    const moment = QUOTED.find(([name]) => name === match[1])![1];
    parts.push(text.slice(last, match.index));
    parts.push(
      <span key={match.index} className={`font-extrabold ${ZONE_MOMENTS[moment].text}`}>
        {match[0]}
      </span>,
    );
    last = match.index + match[0].length;
  }
  parts.push(text.slice(last));
  return parts;
}

/** The tag, then the text without the words the tag already says. */
export function ZoneEffectText({ moment, text }: { moment: string | null | undefined; text: string }) {
  const lead = moment ? ZONE_MOMENTS[moment]?.lead : undefined;
  const rest = lead ? text.replace(lead, "") : text;
  return (
    <>
      <ZoneMomentTag moment={moment} />
      {withQuotedMoments(rest)}
    </>
  );
}

/** All the effects of a card, each with its tag, one after the other. */
export function ZoneEffectParts({ parts }: { parts: ZoneEffectPart[] }) {
  return (
    <>
      {parts.map((part, i) => (
        <Fragment key={i}>
          {i > 0 && " "}
          <ZoneEffectText moment={part.moment} text={part.text} />
        </Fragment>
      ))}
    </>
  );
}
