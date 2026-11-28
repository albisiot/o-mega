import { describe, expect, it } from "vitest";
import {
  describeTierDraft,
  milestoneTiers,
  parseCardList,
  spreadPieces,
  templateTiers,
  tierCountOf,
  unknownCards,
  type AdminChronicleCard,
  type AdminChroniclePiece,
} from "@/lib/chronicle-admin";

const CARDS: AdminChronicleCard[] = [
  { code: "P057", name: "Holdout", rarity: "Omega", rarity_code: "omega", rank: 5, faction: "neutrals",
    variants: [{ style: "gold", name: "Oro", exclusive: false }, { style: "prima-loro", name: "Prima loro", exclusive: true }] },
  { code: "P055", name: "Keelstone", rarity: "Alfa", rarity_code: "alfa", rank: 4, faction: "heroes", variants: [] },
  { code: "P060", name: "Mongibello", rarity: "Omega", rarity_code: "omega", rank: 5, faction: "heroes", variants: [] },
];

describe("tierCountOf", () => {
  it("gives one target per day of the month", () => {
    expect(tierCountOf("2026-12")).toBe(31);
    expect(tierCountOf("2027-02")).toBe(28);
    expect(tierCountOf("2028-02")).toBe(29);
    expect(tierCountOf("2027-04")).toBe(30);
    expect(tierCountOf("")).toBe(0);
  });
});

describe("milestoneTiers", () => {
  it("puts a pack every six targets from the fifth, always on an odd one", () => {
    expect(milestoneTiers(31)).toEqual([5, 11, 17, 23, 29]);
    expect(milestoneTiers(28)).toEqual([5, 11, 17, 23]);
    expect(milestoneTiers(31).every((tier) => tier % 2 === 1)).toBe(true);
  });
});

describe("templateTiers", () => {
  const pieces: AdminChroniclePiece[] = [
    { tier: 2, kind: "ally", name: "Keelstone", code: "P055" },
    { tier: 4, kind: "ally", name: "Mongibello", code: "P060" },
    { tier: 6, kind: "ally", name: "Renata Abbate", initial: "R" },
    { tier: 8, kind: "moment", name: "Holdout", code: "P057", style: "gold" },
    { tier: 10, kind: "moment", name: "Holdout", code: "P057" },
  ];
  const drafts = templateTiers({ count: 31, pieces, cards: CARDS, protagonistCode: "P057", specialStyle: "prima-loro" });
  const at = (tier: number, track: "free" | "premium") => drafts.find((d) => d.tier === tier && d.track === track);

  it("fills both tracks of every target", () => {
    expect(drafts).toHaveLength(62);
  });

  it("gives the card of a character up to Alfa, Schegge otherwise", () => {
    expect(at(2, "premium")?.cards).toEqual(["P055"]);
    expect(at(4, "premium")).toMatchObject({ cards: [], shards: 2 });
    expect(at(6, "premium")).toMatchObject({ cards: [], shards: 2 });
  });

  it("gives the drawing of a moment, or two packs without one", () => {
    expect(at(8, "premium")?.cards).toEqual(["P057:gold"]);
    expect(at(10, "premium")).toMatchObject({ cards: [], packs: 2 });
  });

  it("pays packs at the milestones and the special variant at the end", () => {
    expect(at(5, "free")?.packs).toBe(1);
    expect(at(5, "premium")?.packs).toBe(2);
    expect(at(31, "free")?.packs).toBe(1);
    expect(at(31, "premium")?.cards).toEqual(["P057:prima-loro"]);
    expect(at(25, "premium")?.shards).toBe(3);
    expect(at(1, "free")?.coins).toBe(20);
    expect(at(1, "premium")?.coins).toBe(30);
  });

  it("falls back to packs when no special variant is chosen", () => {
    const plain = templateTiers({ count: 28, pieces: [], cards: CARDS, protagonistCode: "P057", specialStyle: null });
    expect(plain.find((d) => d.tier === 28 && d.track === "premium")).toMatchObject({ packs: 2, cards: [] });
  });
});

describe("spreadPieces", () => {
  it("puts the pieces on the even targets and the last one on the last target", () => {
    const pieces = ["A", "B", "C"].map((name) => ({ tier: 1, kind: "ally" as const, name }));
    expect(spreadPieces(pieces, 31).map((piece) => piece.tier)).toEqual([2, 4, 31]);
  });
});

describe("card lists", () => {
  it("reads and checks the cards of a prize", () => {
    expect(parseCardList(" P055, P057:prima-loro ,, ")).toEqual(["P055", "P057:prima-loro"]);
    expect(unknownCards(["P055", "P057:gold", "P057:nessuno", "P999"], CARDS)).toEqual(["P057:nessuno", "P999"]);
    expect(describeTierDraft({ tier: 1, track: "free", coins: 20, packs: 1, shards: 0, cards: ["P055"] })).toBe(
      "20 monete · 1 pacchetto · P055",
    );
  });
});
