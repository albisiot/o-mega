import { describe, expect, it } from "vitest";
import { cardEffects } from "./card-effects";

const card = (rank: number, code = "P001") => ({ code, rarity: { rank } });

describe("cardEffects", () => {
  it("grows with the rank on large cards", () => {
    expect(cardEffects(card(1), "lg")).toEqual([]);
    expect(cardEffects(card(2), "lg")).toEqual(["flash"]);
    expect(cardEffects(card(3), "lg")).toEqual(["flash", "tilt"]);
    expect(cardEffects(card(4), "lg")).toEqual(["holo", "tilt"]);
    expect(cardEffects(card(5), "lg")).toEqual(["holo", "tilt"]);
  });

  it("adds each Omega character's own effect on large cards", () => {
    expect(cardEffects(card(5, "P057"), "lg")).toContain("aura");
    expect(cardEffects(card(5, "P058"), "lg")).toContain("bolts");
    expect(cardEffects(card(5, "P059"), "lg")).toContain("glitch");
    expect(cardEffects(card(5, "P060"), "lg")).toContain("embers");
    expect(cardEffects(card(5, "P080"), "lg")).toContain("aura");
    expect(cardEffects(card(5, "P092"), "lg")).toContain("aura");
    expect(cardEffects(card(5, "P104"), "lg")).toContain("glitch");
    expect(cardEffects(card(5, "P114"), "lg")).toContain("bolts");
    expect(cardEffects(card(5, "P132"), "lg")).toContain("threads");
    expect(cardEffects(card(5, "P142"), "lg")).toContain("lenses");
    expect(cardEffects(card(5, "P185"), "lg")).toContain("threads");
    expect(cardEffects(card(5, "P186"), "lg")).toContain("embers");
    expect(cardEffects(card(5, "P187"), "lg")).toContain("ripples");
    expect(cardEffects(card(5, "P216"), "lg")).toContain("glitch");
    expect(cardEffects(card(5, "P217"), "lg")).toContain("aura");
    expect(cardEffects(card(5, "P260"), "lg")).toContain("aura");
    expect(cardEffects(card(5, "P261"), "lg")).toContain("bolts");
    expect(cardEffects(card(5, "P290"), "lg")).toContain("aura");
    expect(cardEffects(card(5, "P291"), "lg")).toContain("glitch");
    expect(cardEffects(card(5, "P348"), "lg")).toContain("ripples");
    expect(cardEffects(card(5, "P349"), "lg")).toContain("embers");
    expect(cardEffects(card(5, "P350"), "lg")).toContain("aura");
    expect(cardEffects(card(5, "P351"), "lg")).toContain("glitch");
    expect(cardEffects(card(5, "P408"), "lg")).toContain("embers");
    expect(cardEffects(card(5, "P409"), "lg")).toContain("bolts");
    expect(cardEffects(card(5, "P410"), "lg")).toContain("glitch");
    expect(cardEffects(card(5, "P411"), "lg")).toContain("aura");
  });

  it("keeps small cards calm", () => {
    expect(cardEffects(card(3), "sm")).toEqual([]);
    expect(cardEffects(card(4), "sm")).toEqual(["holo"]);
    expect(cardEffects(card(5, "P060"), "sm")).toEqual(["holo"]);
    expect(cardEffects(card(5, "P132"), "sm")).toEqual(["holo"]);
  });

  it("works without a code and for a new rarity above Omega", () => {
    expect(cardEffects({ rarity: { rank: 5 } }, "lg")).toEqual(["holo", "tilt"]);
    expect(cardEffects(card(6), "lg")).toEqual(["holo", "tilt"]);
  });
});
