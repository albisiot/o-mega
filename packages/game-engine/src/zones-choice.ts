// Modalità a zone (docs/ZONES.md): the choices a person makes inside their cards' effects. The
// server replays the turn with the answers given so far; when an effect asks one more, the
// replay stops with ZoneChoiceNeeded, the player sees the options (each described by what it
// changes on the board) and sends the turn again with one answer more. Answers are option
// indexes, -1 for «none» when the effect allows it; an effect with no option, or with a single
// one it must take, does not ask.

import { mulberry32 } from "./rng.ts";
import type { Side } from "./types.ts";
import {
  cloneZoneGame,
  computeBoard,
  isHiddenFrom,
  type ZoneChoiceRequest,
  type ZoneDecider,
  type ZoneGame,
  type ZoneLogEntry,
  type ZoneOptionLabel,
} from "./zones.ts";

/** A unit as an option shows it: covered ones without code and Presenza. */
export type ZoneChoiceUnit = { uid: number; side: Side; code: string | null; token: string | null; covered: boolean };

/** One thing an option changes. */
export type ZoneChoiceChange =
  | { kind: "presence"; unit: ZoneChoiceUnit; zone: number; from: number | null; to: number | null }
  | { kind: "moved"; unit: ZoneChoiceUnit; from: number; to: number }
  | { kind: "gone"; unit: ZoneChoiceUnit; zone: number; to: "eliminated" | "hand" | "exiled" }
  | { kind: "side"; unit: ZoneChoiceUnit; zone: number; to: Side }
  | { kind: "became"; unit: ZoneChoiceUnit; zone: number; from: string | null }
  | { kind: "entered"; unit: ZoneChoiceUnit; zone: number; presence: number | null }
  | { kind: "threat"; zone: number; threatId: string }
  | { kind: "label"; label: ZoneOptionLabel };

export type ZoneChoiceOption = { index: number; changes: ZoneChoiceChange[] };

/** The question the player gets. `source`: the card whose effect asks (null if covered). */
export type ZoneChoice = { source: string | null; optional: boolean; options: ZoneChoiceOption[] };

/** Thrown by the decider when the answers run out: the turn waits for the player. */
export class ZoneChoiceNeeded extends Error {
  /** The log of the turn up to the choice (set by playZoneTurn). */
  lines: ZoneLogEntry[] = [];
  readonly choice: ZoneChoice;
  /** How many answers were used before this choice. */
  readonly answered: number;
  // Plain fields, not parameter properties: Node runs this file with its type stripping only.
  constructor(choice: ZoneChoice, answered: number) {
    super("A choice is needed");
    this.name = "ZoneChoiceNeeded";
    this.choice = choice;
    this.answered = answered;
  }
}

type Snapshot = {
  units: Map<number, { unit: ZoneChoiceUnit; zone: number; presence: number | null }>;
  threats: string[];
  eliminated: Set<number>;
  exiled: number;
};

function snapshot(g: ZoneGame, viewer: Side): Snapshot {
  const board = computeBoard(g);
  const units = new Map<number, { unit: ZoneChoiceUnit; zone: number; presence: number | null }>();
  for (const u of g.s.units) {
    const covered = isHiddenFrom(g, u, viewer);
    units.set(u.uid, {
      unit: { uid: u.uid, side: u.side, code: covered ? null : u.code, token: u.code ? null : u.name, covered },
      zone: u.zone,
      presence: covered ? null : (board.presence.get(u.uid) ?? 0),
    });
  }
  const eliminated = new Set<number>();
  for (const side of ["a", "b"] as const) for (const u of g.s.sides[side].eliminated) eliminated.add(u.uid);
  const exiled = g.s.sides.a.exiled.length + g.s.sides.b.exiled.length;
  return { units, threats: g.s.districts.map((d) => d.threat.id), eliminated, exiled };
}

function diff(before: Snapshot, after: Snapshot): ZoneChoiceChange[] {
  const entered: ZoneChoiceChange[] = [];
  const gone: ZoneChoiceChange[] = [];
  const moved: ZoneChoiceChange[] = [];
  const presence: ZoneChoiceChange[] = [];
  const exiled = after.exiled > before.exiled;
  for (const [uid, b] of before.units) {
    const a = after.units.get(uid);
    if (!a) {
      const to = after.eliminated.has(uid) ? "eliminated" : exiled && b.unit.code ? "exiled" : "hand";
      gone.push({ kind: "gone", unit: b.unit, zone: b.zone, to });
      continue;
    }
    if (a.unit.code !== b.unit.code && !a.unit.covered && !b.unit.covered) moved.push({ kind: "became", unit: a.unit, zone: a.zone, from: b.unit.code });
    if (a.unit.side !== b.unit.side) moved.push({ kind: "side", unit: a.unit, zone: a.zone, to: a.unit.side });
    if (a.zone !== b.zone) moved.push({ kind: "moved", unit: b.unit, from: b.zone, to: a.zone });
    if (a.presence !== b.presence) presence.push({ kind: "presence", unit: a.unit, zone: a.zone, from: b.presence, to: a.presence });
  }
  for (const [uid, a] of after.units) {
    if (!before.units.has(uid)) entered.push({ kind: "entered", unit: a.unit, zone: a.zone, presence: a.presence });
  }
  const threats: ZoneChoiceChange[] = [];
  after.threats.forEach((id, zone) => {
    if (id !== before.threats[zone]) threats.push({ kind: "threat", zone, threatId: id });
  });
  return [...threats, ...entered, ...gone, ...moved, ...presence];
}

/** Describes a choice for the player who makes it: each option by what it changes. */
export function describeZoneChoice(g: ZoneGame, request: ZoneChoiceRequest): ZoneChoice {
  const viewer = request.side;
  const actor = g.acting ?? null;
  const source = actor && actor.code && !isHiddenFrom(g, actor, viewer) ? actor.code : null;
  const before = snapshot(g, viewer);
  const options = request.options.map((option, index): ZoneChoiceOption => {
    const label = request.labels?.[index];
    if (label) return { index, changes: [{ kind: "label", label }] };
    if (!request.apply) return { index, changes: [] };
    const copy = cloneZoneGame(g, mulberry32(7));
    request.apply(copy, option);
    return { index, changes: diff(before, snapshot(copy, viewer)) };
  });
  return { source, optional: !request.mustPick, options };
}

/**
 * The person's decider for one turn: takes the answers in order; when they run out, throws
 * ZoneChoiceNeeded with the question. `used()`: how many answers the turn took.
 */
export function zoneAnswerDecider(answers: number[]): { decide: ZoneDecider; used: () => number } {
  let next = 0;
  const decide: ZoneDecider = (g, request) => {
    const { options, mustPick } = request;
    if (options.length === 0) return null;
    if (mustPick && options.length === 1) return options[0];
    if (next < answers.length) {
      const answer = answers[next++];
      if (answer === -1 && !mustPick) return null;
      if (Number.isInteger(answer) && answer >= 0 && answer < options.length) return options[answer];
      throw new Error("Invalid choice");
    }
    throw new ZoneChoiceNeeded(describeZoneChoice(g, request), next);
  };
  return { decide, used: () => next };
}

/** The answers the client sent, as plain integers; throws on anything else. */
export function parseZoneAnswers(value: unknown, maxAnswers: number): number[] {
  if (value === undefined || value === null) return [];
  if (!Array.isArray(value) || value.length > maxAnswers) throw new Error("invalid answers");
  return value.map((a) => {
    if (!Number.isInteger(a) || (a as number) < -1) throw new Error("invalid answers");
    return a as number;
  });
}
