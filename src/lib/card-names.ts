import type { CSSProperties } from "react";

/**
 * Each character's name has a look of its own: typeface, paint, outline and a 3D extrusion,
 * chosen to recall who they are. Purely visual, like the effects in card-effects.ts.
 * The typefaces are loaded in app/layout.tsx.
 */
export type NameFont =
  | "anton"
  | "comic"
  | "myth"
  | "scifi"
  | "stencil"
  | "gothic"
  | "speed"
  | "pixel"
  | "block"
  | "slab"
  | "horror"
  | "bubble"
  | "elegant";

type FontInfo = {
  family: string;
  /** Average width of a capital, in em: sizes the name so that it always fits. */
  advance: number;
  /** Blackletter is unreadable in capitals: those names keep their own case. */
  mixedCase?: boolean;
};

export const NAME_FONTS: Record<NameFont, FontInfo> = {
  anton: { family: "var(--font-anton)", advance: 0.48 },
  comic: { family: "var(--font-bangers)", advance: 0.44 },
  myth: { family: "var(--font-cinzel)", advance: 0.81 },
  scifi: { family: "var(--font-orbitron)", advance: 0.83 },
  stencil: { family: "var(--font-stencil)", advance: 0.55 },
  gothic: { family: "var(--font-pirata)", advance: 0.48, mixedCase: true },
  speed: { family: "var(--font-racing)", advance: 0.61 },
  pixel: { family: "var(--font-silkscreen)", advance: 0.76 },
  block: { family: "var(--font-bungee)", advance: 0.76 },
  slab: { family: "var(--font-alfa-slab)", advance: 0.85 },
  horror: { family: "var(--font-creepster)", advance: 0.49 },
  bubble: { family: "var(--font-titan)", advance: 0.7 },
  elegant: { family: "var(--font-abril)", advance: 0.72 },
};

export type NameStyle = {
  font: NameFont;
  /** Paint inside the letters: a color or CSS backgrounds, the first layer on top. */
  fill: string;
  /** Outline around the letters. */
  rim: string;
  /** Extrusion colors (hex), from the front edge to the back. */
  side: [string, string];
  /** Extrusion length in steps of 0.035em. */
  depth?: number;
  /** Extrusion direction in degrees, clockwise from the right: 90 goes straight down. */
  angle?: number;
  /** Thin line drawn on the letters' edge, over the paint. */
  line?: string;
  glow?: string;
  /** Ghost copies to the left and right, like a split signal. */
  split?: [string, string];
  /** Blurs the ghosts into a haze. */
  haze?: boolean;
  /** Forward lean in degrees. */
  slant?: number;
  /** Extra space between letters, in em. */
  tracking?: number;
  /** Per-letter [rotation in degrees, rise in em], repeated along the name. */
  jitter?: [number, number][];
};

const STEP = 0.035;
const DEPTH = 8;

/** Light from above on every name: a bright bevel along the top, shade at the foot. */
const LIGHT =
  "linear-gradient(180deg, transparent 0 13%, rgb(255 255 255 / 0.55) 13% 19%, rgb(255 255 255 / 0.12) 27%, transparent 40% 62%, rgb(0 0 0 / 0.32) 88%)";

// ---------- Paint helpers ----------
// The letters' capitals sit between about 14% and 86% of the painted box.

function svg(width: number, height: number, body: string): string {
  const markup = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${body}</svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(markup)}")`;
}

const stroke = (color: string, width = 2) =>
  `fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"`;

/** Top to bottom gradient. */
const grad = (...stops: string[]) => `linear-gradient(180deg, ${stops.join(", ")})`;

/** Polished metal: a bright sky, a hard horizon, a darker ground. */
const metal = (sky: string, horizon: string, ground: string, low: string, foot: string) =>
  grad(`${sky} 0 32%`, `${horizon} 47%`, `${ground} 50%`, `${low} 72%`, foot);

/** Glowing seams across the letters. */
const cracks = (color: string, size = "2.2em 1em") =>
  `${svg(
    88,
    40,
    `<path d="M0 30 L7 27 L12 31 L20 24 L27 26 L33 19 L41 22 L50 14 L58 17 L66 10 L75 13 L88 6 M33 19 L31 8 M58 17 L61 29 L57 40 M12 31 L9 40 M75 13 L73 0" ${stroke(color, 1.8)}/>`,
  )} 0 0 / ${size}`;

/** Horizontal lines, like a screen. */
const scanlines = (color: string) => `repeating-linear-gradient(180deg, transparent 0 0.07em, ${color} 0.07em 0.1em)`;

/** Angled facets, like broken glass. */
const facets = (light: string, mid: string, dark: string) =>
  `linear-gradient(118deg, ${light} 0 22%, ${mid} 22% 38%, ${dark} 38% 40%, ${light} 40% 58%, ${mid} 58% 74%, ${dark} 74% 76%, ${light} 76%)`;

const stripes = (color: string, angle = 135, width = 0.08) =>
  `repeating-linear-gradient(${angle}deg, ${color} 0 ${width}em, transparent ${width}em ${width * 2.2}em)`;

const dots = (color: string, size = 0.16) =>
  `radial-gradient(circle, ${color} 0 28%, transparent 32%) 0 0 / ${size}em ${size}em`;

const waves = (color: string) =>
  `${svg(40, 20, `<path d="M0 10 Q10 2 20 10 T40 10" ${stroke(color)}/>`)} 0 0 / 0.9em 0.45em`;

const circuit = (color: string) =>
  `${svg(
    40,
    24,
    `<path d="M0 8 H12 L18 2 H40 M0 20 H8 L14 14 H26 L30 20 H40" ${stroke(color, 1.6)}/><circle cx="12" cy="8" r="2.2" fill="${color}"/><circle cx="26" cy="14" r="2.2" fill="${color}"/>`,
  )} 0 0 / 1.1em 0.66em`;

const bricks = (color: string) =>
  `${svg(40, 20, `<path d="M0 0.5 H40 M0 10 H40 M12 0 V10 M32 10 V20" ${stroke(color, 1.6)}/>`)} 0 0.04em / 1.1em 0.55em`;

const stars = (color: string) =>
  `${svg(
    44,
    28,
    `<path d="M9 3 L10.4 8.6 L16 10 L10.4 11.4 L9 17 L7.6 11.4 L2 10 L7.6 8.6Z M31 13 L32 17 L36 18 L32 19 L31 23 L30 19 L26 18 L30 17Z" fill="${color}"/>`,
  )} 0 0 / 1em 0.64em`;

const scales = (color: string) =>
  `${svg(40, 20, `<path d="M0 10 A10 10 0 0 0 20 10 A10 10 0 0 0 40 10 M-10 20 A10 10 0 0 0 10 20 A10 10 0 0 0 30 20 A10 10 0 0 0 50 20" ${stroke(color, 1.6)}/>`)} 0 0 / 0.5em 0.25em`;

const veins = (color: string) =>
  `${svg(48, 28, `<path d="M0 16 C10 6 16 26 26 13 S40 4 48 12 M14 0 C16 8 12 12 18 18" ${stroke(color, 1.3)}/>`)} 0 0 / 1.5em 0.88em`;

const blueprint = (color: string) =>
  `${svg(20, 20, `<path d="M0 0.5 H20 M0.5 0 V20" ${stroke(color, 1)}/>`)} 0 0 / 0.22em 0.22em`;

const honeycomb = (color: string) =>
  `${svg(24, 28, `<path d="M12 1 L23 7.5 V20.5 L12 27 L1 20.5 V7.5Z" ${stroke(color, 1.8)}/>`)} 0 0 / 0.3em 0.35em`;

/** Drops hanging from the top of the letters. */
const drips = (color: string) =>
  `${svg(
    40,
    24,
    `<path d="M0 0 H40 V6 C36 6 36 16 33 16 C30 16 31 6 26 6 C22 6 23 11 20 11 C17 11 18 6 12 6 C9 6 9 20 6 20 C3 20 4 6 0 6Z" fill="${color}"/>`,
  )} 0 0.1em / 1.1em 0.66em repeat-x`;

const zigzag = (color: string) =>
  `${svg(40, 16, `<path d="M0 12 L8 4 L14 12 L22 4 L28 12 L36 4 L40 8" ${stroke(color, 2.2)}/>`)} 0 0.2em / 1em 0.4em repeat-x`;

const claws = (color: string) =>
  `${svg(60, 24, `<path d="M14 1 L6 23 M22 1 L14 23 M30 1 L22 23" ${stroke(color, 2.4)}/>`)} 0 0 / 2.2em 0.9em`;

const stitches = (color: string) =>
  `${svg(40, 24, `<path d="M0 12 H40 M5 8 L9 16 M15 8 L19 16 M25 8 L29 16 M35 8 L39 16" ${stroke(color, 1.8)}/>`)} 0 0 / 0.9em 0.54em repeat-x`;

const grain = (color: string) => `repeating-linear-gradient(176deg, ${color} 0 0.03em, transparent 0.03em 0.11em)`;

const speedLines = (color: string) => `repeating-linear-gradient(180deg, transparent 0 0.09em, ${color} 0.09em 0.12em, transparent 0.12em 0.2em)`;

const spiral = (light: string, dark: string) =>
  `repeating-radial-gradient(circle at 50% 55%, ${light} 0 0.07em, ${dark} 0.07em 0.14em)`;

const vortex = (light: string, dark: string) =>
  `repeating-conic-gradient(from 0deg at 50% 60%, ${light} 0 14deg, ${dark} 14deg 28deg)`;

const layers = (...parts: string[]) => parts.join(", ");

// ---------- The characters ----------

const STYLES: Record<string, NameStyle> = {
  // --- Delta ---
  // Gantry: the port's crane man, safety yellow with hazard stripes, heavy and straight down.
  P001: {
    font: "block",
    fill: layers(stripes("rgb(0 0 0 / 0.22)", 135, 0.07), grad("#fff3a0", "#ffd60a 55%", "#ff9f00")),
    rim: "#1a1400",
    side: ["#b37400", "#3d2600"],
    depth: 9,
    angle: 90,
  },
  // Foundling: a pickpocket with a kid's face, bubblegum and a little sway.
  P002: {
    font: "comic",
    fill: grad("#ffe3f2", "#ff7cc0 55%", "#c2398f"),
    rim: "#2a0018",
    side: ["#8a1f5c", "#2e0a1e"],
    angle: 45,
    jitter: [[-3, 0], [2, 0.03], [-1, 0], [3, -0.02]],
  },
  // Kelvin: a genius with no strength, cold and precise, a thin extrusion.
  P003: {
    font: "scifi",
    fill: layers(scanlines("rgb(255 255 255 / 0.35)"), grad("#ffffff", "#c4ecff 50%", "#5ab8f0")),
    rim: "#04203a",
    side: ["#3a8fc4", "#0b2a44"],
    depth: 5,
    tracking: 0.02,
  },
  // Wardmother: reads the future at the market, violet and starlit.
  P004: {
    font: "gothic",
    fill: layers(stars("rgb(255 240 190 / 0.8)"), grad("#ffe9a8", "#e0a3ff 50%", "#8a3fd1")),
    rim: "#1d0a2e",
    side: ["#6b2a99", "#1d0a2e"],
    glow: "rgb(200 140 255 / 0.4)",
  },
  // Pyrrhic: a walking bomb, danger stripes, shaking.
  P005: {
    font: "stencil",
    fill: layers(stripes("rgb(20 0 0 / 0.35)", 45, 0.07), grad("#fff36b", "#ff9a00 50%", "#ff3b00")),
    rim: "#1a0500",
    side: ["#a32a00", "#2a0800"],
    glow: "rgb(255 110 0 / 0.45)",
    jitter: [[-2, 0], [2, 0.02], [-1, -0.02], [2, 0]],
  },
  // Ephemeris: a fragile seer, moon silver, thin and spaced.
  P006: {
    font: "myth",
    fill: grad("#ffffff", "#e3dcff 50%", "#a99be0"),
    rim: "#1a1530",
    side: ["#7a6fb0", "#231c40"],
    depth: 5,
    tracking: 0.03,
    glow: "rgb(220 210 255 / 0.35)",
  },
  // Macadam: the armored van's driver, asphalt with the road's yellow line.
  P007: {
    font: "slab",
    fill: grad("#f2f2f2 0 38%", "#ffd60a 38% 52%", "#a0a0a0 52%", "#6a6a6a"),
    rim: "#111111",
    side: ["#555555", "#1a1a1a"],
    angle: 90,
  },
  // Understudy: an infiltrator, a theater curtain.
  P008: {
    font: "elegant",
    fill: layers(stripes("rgb(60 0 10 / 0.25)", 90, 0.05), grad("#ffd28a", "#ff5a5a 45%", "#8c1030")),
    rim: "#2a0510",
    side: ["#7a0f26", "#24040b"],
    tracking: 0.02,
  },
  // Dogwatch: the night shift, a flashlight beam over a navy uniform.
  P009: {
    font: "anton",
    fill: grad("#fff6c9", "#ffd166 34%", "#3b5b9a 60%", "#1d2c55"),
    rim: "#050a18",
    side: ["#2b3f73", "#0a1026"],
    depth: 7,
  },
  // Ferryman: the port smuggler, sea green with waves, a pirate's lettering.
  P010: {
    font: "gothic",
    fill: layers(waves("rgb(255 255 255 / 0.4)"), grad("#d8fff0", "#5fd3b0 50%", "#13705a")),
    rim: "#021a14",
    side: ["#0f5444", "#031612"],
  },
  // Epigone: the cult's newcomer, who brought cookies.
  P011: {
    font: "gothic",
    fill: layers(dots("#5a3418", 0.22), grad("#fff1d6", "#e2b98a 50%", "#a0703f")),
    rim: "#2a1606",
    side: ["#7a4a22", "#2a1606"],
  },
  // Vigil: arrives when the lights go out, warm lantern light.
  P012: {
    font: "comic",
    fill: grad("#fffbe0", "#ffd36b 50%", "#ff9a1f"),
    rim: "#1f1000",
    side: ["#a55a00", "#2a1500"],
    glow: "rgb(255 200 80 / 0.5)",
  },
  // Hawser: the port's colossus with magic tattoos, never moves.
  P013: {
    font: "block",
    fill: layers(zigzag("rgb(0 40 36 / 0.6)"), grad("#c9fff6", "#41d3c0 50%", "#0a6e66")),
    rim: "#01201d",
    side: ["#0b5a52", "#021714"],
    depth: 11,
    angle: 90,
  },
  // Lacuna: nobody remembers him, a grey that fades and blurs.
  P014: {
    font: "anton",
    fill: grad("#ededed", "#a6a6a6 50%", "#5e5e5e"),
    rim: "#111111",
    side: ["#4a4a4a", "#141414"],
    depth: 5,
    split: ["rgb(255 255 255 / 0.3)", "rgb(255 255 255 / 0.18)"],
    haze: true,
  },
  // Suture: the neighborhood doctor, white with red stitches.
  P015: {
    font: "elegant",
    fill: layers(stitches("#d7192e"), grad("#ffffff", "#ffe8e8 60%", "#ffc9c9")),
    rim: "#3a0008",
    side: ["#c2182b", "#3a0008"],
    depth: 6,
  },
  // Belladonna: the witch announced by bells, deadly nightshade.
  P016: {
    font: "gothic",
    fill: grad("#f0d0ff", "#a64dff 50%", "#3c0a5e"),
    rim: "#12001f",
    side: ["#4b0f73", "#12001f"],
    glow: "rgb(160 60 255 / 0.45)",
  },
  // Publican: the bar on neutral ground, a pint with its foam.
  P017: {
    font: "slab",
    fill: layers(dots("rgb(255 255 255 / 0.5)", 0.2), grad("#fff7d6 0 24%", "#ffcf4d 32%", "#e08a00")),
    rim: "#2a1500",
    side: ["#7a4500", "#2a1500"],
  },
  // Hornbook: the telepathic teacher, chalk on a blackboard.
  P018: {
    font: "slab",
    fill: layers(stripes("rgb(255 255 255 / 0.35)", 100, 0.03), grad("#ffffff", "#e8f5e0 60%", "#c7dcbf")),
    rim: "#0f2a1a",
    side: ["#2f6b47", "#0b2416"],
    depth: 6,
  },
  // Cullet: an unbeatable boxer with a glass jaw, bottle glass.
  P019: {
    font: "anton",
    fill: facets("#e6fff0", "#8fe3b0", "#2f9e63"),
    rim: "#022012",
    side: ["#2f8a58", "#06301b"],
    line: "rgb(255 255 255 / 0.5)",
    jitter: [[0, 0], [-3, 0.02], [0, 0], [2, -0.02], [0, 0], [-2, 0]],
  },
  // Longwave: the radio ham, waves on the air.
  P020: {
    font: "bubble",
    fill: layers(waves("rgb(0 80 50 / 0.45)"), grad("#e8fff5", "#7dffc4 50%", "#14b884")),
    rim: "#002619",
    side: ["#0f7a55", "#00261a"],
    angle: 30,
    glow: "rgb(80 255 180 / 0.35)",
    tracking: 0.03,
  },
  // Latchkey: an old-school lock picker, brass keys.
  P021: {
    font: "anton",
    fill: metal("#fff3c4", "#e0b84a", "#8a6410", "#c9973a", "#fff0b8"),
    rim: "#241800",
    side: ["#8a6410", "#241800"],
    tracking: 0.03,
  },
  // Warrant: a bounty hunter, a wanted poster.
  P022: {
    font: "slab",
    fill: layers(grain("rgb(110 60 20 / 0.18)"), grad("#fff4d6", "#e8c88a 55%", "#b8874a")),
    rim: "#2a1606",
    side: ["#6b4220", "#1f1006"],
    depth: 7,
    tracking: 0.02,
  },
  // Ignifuge: the firefighter, red with the reflective band.
  P023: {
    font: "stencil",
    fill: grad("#ff7b6b 0 40%", "#eaff6a 40% 54%", "#d81b1b 54%", "#9a0b0b"),
    rim: "#2a0303",
    side: ["#8a0b0b", "#2a0303"],
    angle: 90,
  },
  // Typo: the clumsy apprentice, letters out of place and a misprint. The room between the
  // letters keeps the tilted T from hiding behind the Y in this narrow typeface.
  P024: {
    font: "comic",
    fill: grad("#fff8b0", "#ffe14d 50%", "#ff9f1c"),
    rim: "#241400",
    side: ["#a35a00", "#2a1500"],
    split: ["transparent", "rgb(255 46 108 / 0.75)"],
    tracking: 0.08,
    jitter: [[-7, 0.04], [6, -0.05], [-4, 0.06], [10, 0]],
  },

  // --- Gamma ---
  // Bulwark: the riot shield, blue polycarbonate, solid as a wall.
  P025: {
    font: "stencil",
    fill: metal("#eef6ff", "#a9cdf2", "#3f74b4", "#6f9fd6", "#dcecff"),
    rim: "#071a33",
    side: ["#2d5c94", "#08203d"],
    depth: 10,
    angle: 90,
    tracking: 0.02,
  },
  // Rubicon: the biker gang boss, red chrome leaving a trail.
  P026: {
    font: "speed",
    fill: metal("#ffffff", "#ff9a9a", "#c40d1e", "#ff3b3b", "#ffd0d0"),
    rim: "#1a0003",
    side: ["#7a0010", "#1a0003"],
    angle: 165,
    slant: 10,
  },
  // Vulgate: a medium selling secrets, a crystal ball.
  P027: {
    font: "myth",
    fill: layers(stars("rgb(255 255 255 / 0.7)"), grad("#f2e6ff", "#c38bff 50%", "#5e2ca5")),
    rim: "#14062b",
    side: ["#4a1f85", "#14062b"],
    glow: "rgb(180 120 255 / 0.4)",
  },
  // Juncture: the electrician who fixes cables bare-handed, a live spark.
  P028: {
    font: "stencil",
    fill: layers(zigzag("rgb(120 70 0 / 0.55)"), grad("#ffffff", "#fff36b 45%", "#ffc400")),
    rim: "#1f1a00",
    side: ["#a37b00", "#2a2000"],
    glow: "rgb(255 240 80 / 0.5)",
  },
  // Malleus: the thug, cast iron hammered straight down.
  P029: {
    font: "block",
    fill: metal("#e6e6e6", "#a0a0a0", "#3a3a3a", "#6a6a6a", "#cfcfcf"),
    rim: "#000000",
    side: ["#4a1020", "#1a0008"],
    depth: 11,
    angle: 90,
  },
  // Milewright: runs over the rooftops, terracotta in the sunset.
  P030: {
    font: "speed",
    fill: grad("#ffffff", "#ffd29a 40%", "#ff7a3d 75%", "#c2410c"),
    rim: "#2a0e00",
    side: ["#a8441a", "#2a0e00"],
    angle: 165,
    slant: 12,
  },
  // Byline: a vain hacker, a hot pink terminal.
  P031: {
    font: "pixel",
    fill: layers(scanlines("rgb(90 0 50 / 0.4)"), grad("#ffd6f0", "#ff4fb8 50%", "#a3006a")),
    rim: "#1f0014",
    side: ["#80004f", "#1f0014"],
    glow: "rgb(255 80 190 / 0.4)",
  },
  // Escrow: deals in used curses, cursed gold.
  P032: {
    font: "gothic",
    fill: layers(dots("rgb(40 60 0 / 0.35)", 0.2), grad("#f6ffcf", "#c9e86a 50%", "#6b8a1a")),
    rim: "#141a00",
    side: ["#4d6610", "#141a00"],
    glow: "rgb(190 255 90 / 0.3)",
  },
  // Cathode: the gentle giant from the power plant, electric blue.
  P033: {
    font: "block",
    fill: layers(scanlines("rgb(255 255 255 / 0.25)"), grad("#ffffff", "#9ff0ff 45%", "#22b8ff")),
    rim: "#001a2a",
    side: ["#0f6a99", "#001a2a"],
    depth: 11,
    angle: 90,
    glow: "rgb(60 200 255 / 0.55)",
  },
  // Lullaby: the hypnotist, a soft spiral.
  P034: {
    font: "bubble",
    fill: spiral("#ffe0f7", "#c27bff"),
    rim: "#1e0730",
    side: ["#6a2fa0", "#1e0730"],
    glow: "rgb(230 140 255 / 0.4)",
  },
  // Ambit: a hot-headed street fighter.
  P035: {
    font: "anton",
    fill: grad("#fff0c2", "#ff8a3d 50%", "#e0261a"),
    rim: "#1f0300",
    side: ["#9a1a0a", "#2a0400"],
    angle: 45,
    slant: 6,
  },
  // Swarf: builds robots from metal shavings, brushed steel.
  P036: {
    font: "stencil",
    fill: layers(stripes("rgb(255 255 255 / 0.35)", 115, 0.03), metal("#f2f2f2", "#b5b5b5", "#555555", "#8a8a8a", "#e0e0e0")),
    rim: "#120208",
    side: ["#7a1b3a", "#1a0510"],
  },
  // Sordina: a spy for hire, a quiet noir grey, widely spaced.
  P037: {
    font: "elegant",
    fill: grad("#f2f2f2", "#bdbdbd 55%", "#5a5a5a"),
    rim: "#000000",
    side: ["#2a2a2a", "#050505"],
    depth: 5,
    tracking: 0.08,
  },
  // Nightward: the investigator, moonlight on a dark coat.
  P038: {
    font: "elegant",
    fill: grad("#ffffff", "#bfe3ff 40%", "#5b8fd6 75%", "#2b4a8a"),
    rim: "#040a1a",
    side: ["#1f3366", "#050b1f"],
    angle: 75,
  },
  // Credo: the fanatic, crimson and gold.
  P039: {
    font: "myth",
    fill: grad("#fff0b0", "#ffb000 40%", "#a8001e 80%"),
    rim: "#1a0005",
    side: ["#6b0012", "#1a0005"],
    tracking: 0.05,
  },
  // Gridwitch: the technomage, a circuit over violet magic.
  P040: {
    font: "scifi",
    fill: layers(circuit("rgb(170 255 110 / 0.85)"), grad("#efe0ff", "#9a5cff 50%", "#4b1fa6")),
    rim: "#12052b",
    side: ["#3d1785", "#12052b"],
    glow: "rgb(150 255 100 / 0.35)",
  },

  // --- Beta ---
  // Gavel: the debt collector, a judge's mahogany hammer.
  P041: {
    font: "slab",
    fill: layers(grain("rgb(60 20 0 / 0.25)"), grad("#ffd9a8", "#c8743a 50%", "#6b2d10")),
    rim: "#1a0700",
    side: ["#5a220a", "#1a0700"],
    depth: 11,
    angle: 90,
  },
  // Postmark: the courier, airmail stripes on the move.
  P042: {
    font: "speed",
    fill: `repeating-linear-gradient(135deg, #ff4a4a 0 0.1em, #ffffff 0.1em 0.2em, #3d6bff 0.2em 0.3em, #ffffff 0.3em 0.4em)`,
    rim: "#0a0a1a",
    side: ["#2a3f9e", "#0a0f2a"],
    angle: 165,
    slant: 10,
  },
  // Fathom: hears thoughts like the deep sea.
  P043: {
    font: "bubble",
    fill: layers(waves("rgb(255 255 255 / 0.35)"), grad("#e0fbff", "#4fd1e8 50%", "#0a4f8a")),
    rim: "#001a2e",
    side: ["#0b3d6b", "#00121f"],
    glow: "rgb(80 220 255 / 0.4)",
  },
  // Kiln: the arsonist, flames and embers.
  P044: {
    font: "horror",
    fill: layers(dots("rgb(255 255 200 / 0.5)", 0.24), grad("#fffbd0", "#ffd23f 30%", "#ff5a00 65%", "#b30000")),
    rim: "#1a0300",
    side: ["#8a1500", "#250400"],
    glow: "rgb(255 100 0 / 0.55)",
  },
  // Apostate: the former wrestling champion, a gold belt.
  P045: {
    font: "anton",
    fill: metal("#fffbe0", "#ffd23f", "#b37800", "#ffcc33", "#fff3b0"),
    rim: "#2a1a00",
    side: ["#c40d1e", "#3a0006"],
    depth: 10,
    tracking: 0.02,
  },
  // Larceny: the fastest thief in town, sleek violet.
  P046: {
    font: "speed",
    fill: grad("#ffe0ff", "#ff5ce1 45%", "#7a0aa8"),
    rim: "#1a0024",
    side: ["#5a0a80", "#160020"],
    angle: 170,
    slant: 14,
  },
  // Actuary: the Banco's analyst, a calculator display.
  P047: {
    font: "pixel",
    fill: layers(scanlines("rgb(20 50 0 / 0.3)"), grad("#e8ffd0", "#b8f08a 50%", "#5c9e2a")),
    rim: "#0d1a05",
    side: ["#3d6b1a", "#0d1a05"],
  },
  // Hapax: a street mage nearly blind, graffiti magic.
  P048: {
    font: "gothic",
    fill: layers(dots("rgb(255 80 220 / 0.6)", 0.22), grad("#e9ffd6", "#7dff5a 50%", "#00b36b")),
    rim: "#001a0b",
    side: ["#00703f", "#001a0b"],
    glow: "rgb(120 255 120 / 0.4)",
  },
  // Blackbody: a walking reactor, the color of a body heating up.
  P049: {
    font: "scifi",
    fill: grad("#ffffff 0 18%", "#ffe08a 32%", "#ff7a1a 55%", "#a3000f 80%", "#3a0006"),
    rim: "#000000",
    side: ["#3a0008", "#000000"],
    glow: "rgb(255 80 20 / 0.5)",
  },
  // Parley: the telepathic negotiator, calm and pale, never shouts.
  P050: {
    font: "elegant",
    fill: grad("#ffffff", "#d6f0ff 50%", "#9ad0ff"),
    rim: "#0a2238",
    side: ["#4a8ac2", "#0d2a45"],
    depth: 6,
    tracking: 0.03,
    glow: "rgb(160 210 255 / 0.3)",
  },

  // --- Alfa ---
  // Vetrix: glass bones, the fastest fighter in town: slanted shards about to fly.
  P051: {
    font: "speed",
    fill: facets("#f2fdff", "#a9ecfb", "#3fb2d0"),
    rim: "#06303d",
    side: ["#58c3dc", "#0b4153"],
    angle: 45,
    line: "rgb(255 255 255 / 0.7)",
    slant: 8,
    jitter: [[-5, 0], [3, -0.04], [-2, 0.03], [6, -0.02], [-4, 0.04], [2, 0]],
  },
  // Auctor: designed the power plant, a blueprint.
  P052: {
    font: "scifi",
    fill: layers(blueprint("rgb(255 255 255 / 0.4)"), grad("#e6f3ff", "#7fb8ff 50%", "#1f5fd1")),
    rim: "#021233",
    side: ["#163f8a", "#030f2a"],
    tracking: 0.04,
  },
  // Moth: nobody sees her, dusty wings.
  P053: {
    font: "elegant",
    fill: layers(dots("rgb(90 70 50 / 0.35)", 0.12), grad("#f7f1e8", "#cbb8a0 50%", "#7a6655")),
    rim: "#1a1410",
    side: ["#5a4a3a", "#1a1410"],
    split: ["rgb(255 255 255 / 0.25)", "rgb(255 255 255 / 0.15)"],
    haze: true,
    tracking: 0.06,
  },
  // Vera Kross: finds anyone and never stops, a target's crimson.
  P054: {
    font: "anton",
    fill: layers(
      "radial-gradient(circle at 50% 52%, transparent 0 0.16em, rgb(255 255 255 / 0.55) 0.16em 0.2em, transparent 0.2em)",
      grad("#ffffff", "#ffb3c1 40%", "#e0003a"),
    ),
    rim: "#1a0007",
    side: ["#8a0024", "#1a0007"],
    slant: 6,
    tracking: 0.03,
  },
  // Keelstone: guards the temple door and never moves, stone blocks.
  P055: {
    font: "myth",
    fill: layers(bricks("rgb(60 50 30 / 0.45)"), grad("#f2ede0", "#c9bfa8 50%", "#8a7f68")),
    rim: "#1a160e",
    side: ["#5a5242", "#1a160e"],
    depth: 12,
    angle: 90,
  },
  // Mekana: machines run by spells, brass with a magic glow.
  P056: {
    font: "stencil",
    fill: layers(circuit("rgb(255 90 220 / 0.6)"), metal("#fff0c9", "#e0a84a", "#7a4a10", "#c98f3a", "#ffe9b0")),
    rim: "#1f1000",
    side: ["#6b3a0a", "#1f1000"],
    glow: "rgb(255 60 200 / 0.4)",
  },

  // --- Omega ---
  // Holdout: cannot die and does not yield, scorched granite with a quiet aura.
  P057: {
    font: "slab",
    fill: grad("#fff6d0", "#f2c14e 35%", "#8a6a3a 70%", "#3a2e22"),
    rim: "#0d0904",
    side: ["#5a4630", "#0d0904"],
    depth: 13,
    angle: 90,
    glow: "rgb(255 240 200 / 0.35)",
  },
  // Absentia: perfect armor with nobody inside, a dark visor slit across chrome.
  P058: {
    font: "stencil",
    fill: grad("#ffffff 0 30%", "#c3d0dc 45%", "#0b0f14 46% 53%", "#16c8ff 53% 55%", "#8696a6 56% 70%", "#e6edf3 100%"),
    rim: "#05080c",
    side: ["#7d8b99", "#1c232b"],
    depth: 9,
    angle: 70,
    tracking: 0.04,
  },
  // Multitude: hears every mind, the name splits into the last voices it heard.
  P059: {
    font: "anton",
    fill: layers(scanlines("rgb(80 0 120 / 0.45)"), grad("#ffe9ff", "#e0b8ff 55%", "#b46cff")),
    rim: "#16001f",
    side: ["#6a1fa0", "#1c0630"],
    angle: 60,
    split: ["rgb(22 200 255 / 0.85)", "rgb(255 46 108 / 0.85)"],
    glow: "rgb(190 90 255 / 0.55)",
    tracking: 0.03,
  },
  // Mongibello: a volcano inside, basalt letters split by lava.
  P060: {
    font: "block",
    fill: layers(cracks("#ffd23f"), grad("#7a2e0e 0 28%", "#c2410c 48%", "#ff7a00 68%", "#ffd23f 92%")),
    rim: "#140402",
    side: ["#9c3305", "#250802"],
    depth: 10,
    angle: 80,
    glow: "rgb(255 90 0 / 0.6)",
  },

  // --- The new wave ---
  // Nadir: sheet-metal wings held by a weld, a little crooked.
  P061: {
    font: "comic",
    fill: grad("#f2f6f8 0 40%", "#ff9a3d 45% 49%", "#9fb0ba 52%", "#dfe7ec"),
    rim: "#0f1820",
    side: ["#5a6a75", "#121a20"],
    jitter: [[-3, 0.03], [0, 0], [3, -0.03], [0, 0]],
  },
  // Headway: a fire-extinguisher backpack, starts fast and cannot stop.
  P062: {
    font: "comic",
    fill: grad("#ffffff 0 26%", "#ff6a6a 36%", "#c40d1e"),
    rim: "#1f0003",
    side: ["#7a0008", "#1f0003"],
    angle: 175,
    slant: 12,
  },
  // Azimuth: a living magnet, red and blue poles.
  P063: {
    font: "comic",
    fill: `linear-gradient(90deg, #ff4a4a 0 50%, #4a7dff 50%)`,
    rim: "#0a0a1a",
    side: ["#3a3a5a", "#0a0a1a"],
  },
  // Tether: stretches and takes a while to come back, a rubber band.
  P064: {
    font: "anton",
    fill: grad("#fff1b8", "#ffb84d 50%", "#ff7a00"),
    rim: "#2a1400",
    side: ["#a35a00", "#2a1400"],
    tracking: 0.14,
    angle: 0,
    depth: 10,
  },
  // Quicklime: dissolves everything, caustic and dripping.
  P065: {
    font: "horror",
    fill: layers(drips("#f6ffd0"), grad("#fbffe0", "#d8ff4d 50%", "#7ac400")),
    rim: "#142000",
    side: ["#4d7a00", "#142000"],
    glow: "rgb(200 255 60 / 0.35)",
  },
  // Falx: home-made blades, a steel edge with a cut.
  P066: {
    font: "stencil",
    fill: grad("#ffffff 0 35%", "#c9d3db 50%", "#6f7d88 80%", "#ff2e4c 92%"),
    rim: "#0a0e12",
    side: ["#3a4650", "#0a0e12"],
    slant: -10,
    jitter: [[4, 0], [-4, 0.02], [4, 0], [-4, -0.02]],
  },
  // Odonate: mechanical wasps, yellow and black stripes.
  P067: {
    font: "comic",
    fill: layers(honeycomb("rgb(90 50 0 / 0.35)"), `repeating-linear-gradient(180deg, #ffd60a 0 0.16em, #ff9f00 0.16em 0.22em)`),
    rim: "#140c00",
    side: ["#3a2a00", "#0d0800"],
  },
  // Nimbus: turns into fog and reappears who knows where.
  P068: {
    font: "bubble",
    fill: grad("#ffffff", "#e3e9f0 50%", "#a7b4c2"),
    rim: "#1a222c",
    side: ["#6a7a8a", "#1a222c"],
    depth: 6,
    split: ["rgb(255 255 255 / 0.35)", "rgb(255 255 255 / 0.22)"],
    haze: true,
    tracking: 0.06,
  },
  // Noctiluca: a blinding sea glow, worth little by day.
  P069: {
    font: "bubble",
    fill: layers(dots("rgb(255 255 255 / 0.7)", 0.2), grad("#ffffff", "#9ff7ff 45%", "#1fd6ff")),
    rim: "#00202a",
    side: ["#0a6a80", "#00202a"],
    glow: "rgb(80 230 255 / 0.7)",
  },
  // Aerie: retractable wings, the open sky.
  P070: {
    font: "speed",
    fill: layers(stripes("rgb(255 255 255 / 0.45)", 160, 0.04), grad("#ffffff", "#cfe9ff 45%", "#6fb4ff")),
    rim: "#0b2340",
    side: ["#3a6fae", "#0b2340"],
    angle: 120,
    tracking: 0.05,
  },
  // Cineris: burns what she touches, embers turning into ash.
  P071: {
    font: "gothic",
    fill: grad("#fff0d0 0 16%", "#ff8a3d 34%", "#6a6a6a 68%", "#2e2e2e"),
    rim: "#0a0a0a",
    side: ["#3a3a3a", "#0a0a0a"],
    glow: "rgb(255 120 40 / 0.4)",
  },
  // Tacet: a hypnotic voice, every word costs her, red lips and silence.
  P072: {
    font: "elegant",
    fill: grad("#ffd6dc", "#ff3b6b 50%", "#7a0022"),
    rim: "#1a0008",
    side: ["#5a0018", "#1a0008"],
    depth: 6,
    tracking: 0.1,
  },
  // Collateral: a chrome arm and debts with the Banco, money green underneath.
  P073: {
    font: "stencil",
    fill: metal("#ffffff", "#c2d0d8", "#4a5a64", "#9fb3bf", "#f0f6fa"),
    rim: "#0a1014",
    side: ["#1f7a4a", "#06261a"],
    depth: 9,
  },
  // Tempestas: commands the wind and cannot keep still.
  P074: {
    font: "comic",
    fill: layers(waves("rgb(255 255 255 / 0.55)"), grad("#ffffff", "#bfe6ff 45%", "#4a90d9")),
    rim: "#06203a",
    side: ["#2a5a94", "#06203a"],
    slant: 8,
    jitter: [[0, -0.04], [0, 0.02], [0, 0.05], [0, 0.01], [0, -0.03]],
  },
  // Truss: an exoskeleton running on batteries, the charge level.
  P075: {
    font: "stencil",
    fill: grad("#d9e0e6 0 36%", "#7dff5a 37%", "#1fb34a"),
    rim: "#061a0a",
    side: ["#1f6b2f", "#061a0a"],
    depth: 10,
    angle: 90,
  },
  // Errata: a machine that bends chance, dice pips and plans gone wrong.
  P076: {
    font: "scifi",
    fill: layers(dots("rgb(40 0 20 / 0.5)", 0.24), grad("#ffffff", "#ffc2d6 45%", "#ff2e6c")),
    rim: "#1a0010",
    side: ["#7a0a3a", "#1a0010"],
    jitter: [[0, 0], [-6, 0.03], [0, 0], [5, -0.04], [0, 0], [-3, 0]],
  },
  // Dredge: steel tentacles, heavy and slow out of the water.
  P077: {
    font: "block",
    fill: layers(dots("rgb(160 70 20 / 0.45)", 0.2), grad("#c9ffe8 0 20%", "#4db89a 40%", "#3a4a4a 70%", "#1a2424")),
    rim: "#050a0a",
    side: ["#2a3a3a", "#050a0a"],
    depth: 12,
    angle: 90,
  },
  // Novissima: the power of a star, which burns her up.
  P078: {
    font: "myth",
    fill: layers(stars("#ffffff"), grad("#ffffff 0 30%", "#fff6b0 50%", "#ffc43d 75%", "#ff7a00")),
    rim: "#2a1400",
    side: ["#b36b00", "#2a1400"],
    glow: "rgb(255 220 120 / 0.65)",
  },
  // Effigy: turns people to stone with a look, and the stone climbs on her.
  P079: {
    font: "elegant",
    fill: layers(cracks("rgb(40 40 40 / 0.6)"), grad("#ececec", "#a6a6a6 50%", "#5a5a5a")),
    rim: "#121212",
    side: ["#4a4a4a", "#121212"],
    glow: "rgb(120 255 160 / 0.35)",
  },
  // Re Tifeo: the giant buried under the volcano, obsidian split by red.
  P080: {
    font: "myth",
    fill: layers(cracks("#ff4a2e"), grad("#e0a0b8", "#9a3a5a 50%", "#4a1222")),
    rim: "#0a0201",
    side: ["#3a0a05", "#0a0201"],
    depth: 12,
    angle: 90,
    glow: "rgb(255 50 20 / 0.5)",
  },

  // --- Robots, monsters and mutants ---
  // Derelict: a robot made of scrap, losing a piece on the way.
  P081: {
    font: "stencil",
    fill: layers(dots("rgb(90 30 0 / 0.4)", 0.18), grad("#ffd9b0", "#d2691e 50%", "#7a2e0a")),
    rim: "#1f0a00",
    side: ["#5a2a0a", "#1f0a00"],
    jitter: [[0, 0], [0, 0], [-9, -0.08], [0, 0], [3, 0], [0, 0], [0, 0], [-2, 0]],
  },
  // Abeyance: the Banco's robot accountant, a receipt that never shows your payment.
  P082: {
    font: "pixel",
    fill: layers(scanlines("rgb(0 0 0 / 0.12)"), grad("#ffffff", "#f2f2f2 50%", "#cfcfcf")),
    rim: "#1a1a1a",
    side: ["#2f6b5a", "#0a1f1a"],
  },
  // Cicatrix: half gecko, scales on green.
  P083: {
    font: "comic",
    fill: layers(scales("rgb(10 60 0 / 0.45)"), grad("#e9ffd0", "#8be04a 50%", "#2f8a1f")),
    rim: "#0a2000",
    side: ["#2a6b14", "#0a2000"],
  },
  // Patina: living mold in the metro, verdigris dripping.
  P084: {
    font: "horror",
    fill: layers(drips("rgb(20 80 60 / 0.8)"), grad("#d9fff0", "#5fd1a8 50%", "#2a7a6a")),
    rim: "#04140f",
    side: ["#1f5a4a", "#04140f"],
  },
  // Heirloom: the old house robot, a retro appliance in cream and mint.
  P085: {
    font: "bubble",
    fill: grad("#fffbe8 0 45%", "#bff0d8 46%", "#5ac2a0"),
    rim: "#0f2a20",
    side: ["#3a8a6a", "#0f2a20"],
    tracking: 0.02,
  },
  // Precinct: a beat cop who turns into a wolf, claw marks on blue.
  P086: {
    font: "horror",
    fill: layers(claws("rgb(255 255 255 / 0.6)"), grad("#ffffff 0 20%", "#c9d8ff 35%", "#2a4fd1 70%", "#0f1f6b")),
    rim: "#020821",
    side: ["#1a2f7a", "#020821"],
  },
  // Cerbero: three heads, so the name has three.
  P087: {
    font: "myth",
    fill: grad("#ffd0b0", "#ff5a2a 50%", "#5a0a0a"),
    rim: "#0d0000",
    side: ["#4a0505", "#0d0000"],
    split: ["rgb(255 90 40 / 0.55)", "rgb(255 90 40 / 0.55)"],
    glow: "rgb(255 60 20 / 0.35)",
  },
  // Gazetteer: knows everybody's business, newsprint.
  P088: {
    font: "slab",
    fill: layers(dots("rgb(0 0 0 / 0.28)", 0.12), grad("#ffffff", "#ece7dc 60%", "#c9c2b2")),
    rim: "#111111",
    side: ["#7a0f1f", "#1f0306"],
  },
  // Polifemo: one eye, right in the middle of the name.
  P089: {
    font: "block",
    fill: layers(
      "radial-gradient(circle at 50% 50%, #ffffff 0 0.11em, #ffd60a 0.11em 0.18em, #1a0a00 0.18em 0.21em, transparent 0.21em)",
      grad("#f0d2a8", "#a6764a 50%", "#5a3a1f"),
    ),
    rim: "#140a00",
    side: ["#4a2e14", "#140a00"],
    depth: 12,
    angle: 90,
  },
  // Lamprey: a vampire executive, blood dripping on a stylish red.
  P090: {
    font: "elegant",
    fill: layers(drips("#ffffff"), grad("#ffffff 0 25%", "#ffb3c1 35%", "#c40028 60%", "#4a0010")),
    rim: "#0d0003",
    side: ["#5a0014", "#0d0003"],
  },
  // Talos: the bronze automaton from the dig.
  P091: {
    font: "myth",
    fill: metal("#ffe7c2", "#e09a4a", "#7a3f10", "#c27a33", "#ffd9a0"),
    rim: "#1f0e00",
    side: ["#7a3f10", "#1f0e00"],
    depth: 11,
    angle: 90,
  },
  // Cariddi: a whirlpool with teeth in the port.
  P092: {
    font: "horror",
    fill: vortex("#bff6ff", "#2a9fd6"),
    rim: "#001826",
    side: ["#0a4f73", "#001826"],
    glow: "rgb(60 200 255 / 0.4)",
  },

  // --- Aliens, machines and people from the future ---
  // Glip: a little alien tourist on the wrong planet, bouncing.
  P093: {
    font: "bubble",
    fill: layers(dots("rgb(0 90 70 / 0.35)", 0.26), grad("#f0fff0", "#8affc1 50%", "#1fd1a8")),
    rim: "#00261a",
    side: ["#0f8a6a", "#00261a"],
    jitter: [[-6, 0.02], [5, -0.04], [-4, 0.03], [6, 0]],
  },
  // Censor: the robot that fines everyone, a red rubber stamp.
  P094: {
    font: "pixel",
    fill: layers(dots("rgb(255 255 255 / 0.3)", 0.14), grad("#ff7b7b", "#e01e1e 50%", "#a30f0f")),
    rim: "#1a0000",
    side: ["#7a0a0a", "#1a0000"],
    jitter: [[-3, 0]],
  },
  // Raster: laser eyes and poor sight, a red pixel screen.
  P095: {
    font: "pixel",
    fill: layers(scanlines("rgb(100 0 10 / 0.4)"), grad("#ffffff", "#ff8a8a 45%", "#ff1f3d")),
    rim: "#1f0006",
    side: ["#80001a", "#1f0006"],
    glow: "rgb(255 40 70 / 0.5)",
  },
  // Huckster: a jelly alien selling door to door, wobbling.
  P096: {
    font: "bubble",
    fill: grad("#ffe6fb", "#ff8ae0 50%", "#c42aa8"),
    rim: "#2a0024",
    side: ["#8a1a74", "#2a0024"],
    line: "rgb(255 255 255 / 0.5)",
    jitter: [[0, 0.03], [0, -0.03]],
  },
  // Sextant: an astronaut back in armor, a gold visor across white.
  P097: {
    font: "scifi",
    fill: layers(stars("rgb(255 255 255 / 0.8)"), grad("#ffffff 0 38%", "#f2c14e 40% 60%", "#c9d3db 62%", "#ffffff")),
    rim: "#0a1420",
    side: ["#4a5a6a", "#0a1420"],
    tracking: 0.04,
  },
  // Facsimile: the android in the engineer's place, a fax copy of a person.
  P098: {
    font: "pixel",
    fill: layers(circuit("rgb(0 255 200 / 0.6)"), grad("#ffe0c8 0 48%", "#7a8a96 52%", "#4a5560")),
    rim: "#10141a",
    side: ["#3a4450", "#10141a"],
    split: ["rgb(255 255 255 / 0.3)", "transparent"],
  },
  // Zeta Rax: an alien bounty hunter who never stops, acid green.
  P099: {
    font: "speed",
    fill: grad("#f0ffd6", "#b8ff3d 50%", "#4d9e00"),
    rim: "#0a1a00",
    side: ["#2f5a00", "#0a1a00"],
    angle: 155,
    slant: 10,
    tracking: 0.02,
  },
  // Retrograde: from the future, misses the past: 80s chrome and an extrusion going back.
  P100: {
    font: "speed",
    fill: grad("#1f1a6b 0 18%", "#8a3dff 34%", "#ff4fb8 48%", "#ffd23f 50%", "#ff9a1f 70%", "#ffe9a8"),
    rim: "#12002a",
    side: ["#5a1fa0", "#12002a"],
    angle: 225,
    slant: 10,
  },
  // Carillon: the nun piloting a robot of scaffolding and bells, bell bronze over a blue habit.
  P101: {
    font: "gothic",
    fill: metal("#fffbe0", "#ffd23f", "#9a6a00", "#e0b030", "#fff3b0"),
    rim: "#0a1430",
    side: ["#1f3a7a", "#0a1430"],
  },
  // Regina Ix: an alien empress, royal gold and purple.
  P102: {
    font: "elegant",
    fill: grad("#fff3c2 0 25%", "#ffd23f 35%", "#b03dff 60%", "#4a0a8a"),
    rim: "#14002a",
    side: ["#4a0a8a", "#14002a"],
    glow: "rgb(200 100 255 / 0.35)",
    tracking: 0.04,
  },
  // Sibilla: an AI raised in the oracle temple, gold circuits on the future's cyan.
  P103: {
    font: "scifi",
    fill: layers(circuit("rgb(255 210 80 / 0.8)"), grad("#ffffff", "#bff6ff 45%", "#36d1e0")),
    rim: "#00222a",
    side: ["#0b6f80", "#00222a"],
    glow: "rgb(80 230 255 / 0.45)",
    tracking: 0.05,
  },
  // Aion: what remains of time after the end, a void with echoes.
  P104: {
    font: "myth",
    fill: layers(stars("rgb(255 255 255 / 0.85)"), grad("#ffffff 0 15%", "#c9b8ff 35%", "#5a2ca8 60%", "#0d0420")),
    rim: "#000000",
    side: ["#2a0f5a", "#05010d"],
    split: ["rgb(160 120 255 / 0.6)", "rgb(255 255 255 / 0.35)"],
    haze: true,
    tracking: 0.12,
  },

  // --- From the compendium ---
  // Maroon: an alien technician left behind, maroon with a tech line.
  P105: {
    font: "scifi",
    fill: layers(circuit("rgb(120 240 255 / 0.55)"), grad("#ffd6dc 0 25%", "#c2415a 45%", "#6b0f24 85%")),
    rim: "#1a0008",
    side: ["#4a0a1a", "#1a0008"],
    tracking: 0.03,
  },
  // Futures: young again for ninety seconds, half gold and half grey.
  P106: {
    font: "slab",
    fill: `linear-gradient(90deg, #ffd23f 0 50%, #bdbdbd 50%)`,
    rim: "#1a1200",
    side: ["#7a5a00", "#1a1200"],
  },
  // Procura: a motel manager who copies voices and signatures, a pink neon sign.
  P107: {
    font: "comic",
    fill: grad("#ffffff", "#ffb3e6 45%", "#ff3bb8"),
    rim: "#2a0020",
    side: ["#8a0a60", "#2a0020"],
    glow: "rgb(255 60 190 / 0.55)",
    split: ["rgb(255 120 220 / 0.35)", "transparent"],
  },
  // Semaphore: her mirrors make her ideas yours, mirror chrome.
  P108: {
    font: "scifi",
    fill: metal("#ffffff", "#9ad6ff", "#2a3a5a", "#c9e6ff", "#ffffff"),
    rim: "#020a1a",
    side: ["#3a5a8a", "#020a1a"],
    split: ["rgb(150 210 255 / 0.4)", "transparent"],
  },
  // Parallasse: takes on other people's fear, a shifted second image.
  P109: {
    font: "anton",
    fill: grad("#ffffff", "#bff0ff 45%", "#3fb8e0"),
    rim: "#002030",
    side: ["#0f5a7a", "#002030"],
    split: ["transparent", "rgb(120 200 255 / 0.6)"],
    tracking: 0.02,
  },
  // Cursor: faster than a train on the old lines, speed lines.
  P110: {
    font: "speed",
    fill: layers(speedLines("rgb(255 255 255 / 0.6)"), grad("#ffffff", "#fff1a8 40%", "#ff8a00")),
    rim: "#241000",
    side: ["#a34a00", "#241000"],
    angle: 175,
    slant: 16,
  },
  // Antiphon: repeats formulas backwards, a gold echo to the left.
  P111: {
    font: "gothic",
    fill: grad("#ffe9a8 0 20%", "#d4af37 32%", "#c21a5a 62%", "#6a0a30"),
    rim: "#0d0006",
    side: ["#4a0020", "#0d0006"],
    split: ["rgb(212 175 55 / 0.55)", "transparent"],
  },
  // Plinth: the oldest living column in town, veined marble.
  P112: {
    font: "myth",
    fill: layers(veins("rgb(90 90 100 / 0.5)"), grad("#ffffff", "#eceae4 55%", "#bdb8ae")),
    rim: "#1a1814",
    side: ["#8a857a", "#1a1814"],
    depth: 12,
    angle: 90,
    tracking: 0.06,
  },
  // Harrow: a driverless harvester worshipped as a god, wheat gold over red iron.
  P113: {
    font: "block",
    fill: layers(stripes("rgb(120 70 0 / 0.25)", 90, 0.03), grad("#fff7c2", "#ffd23f 50%", "#c97a00")),
    rim: "#241400",
    side: ["#8a2a00", "#2a0a00"],
    depth: 11,
    angle: 90,
  },
  // Perpetuum: holds the magnetic field on a copper throne, field lines glowing blue.
  P114: {
    font: "block",
    fill: layers(waves("rgb(140 230 255 / 0.55)"), metal("#ffe0cc", "#e8875a", "#8a3a14", "#d07040", "#ffd1b8")),
    rim: "#1f0800",
    side: ["#7a2e0a", "#1f0800"],
    glow: "rgb(120 220 255 / 0.4)",
  },

  // --- Made for the new powers ---
  // Codicil: adds one clause and the matter ends, ink on parchment with a ruled line.
  P115: {
    font: "elegant",
    fill: layers(stripes("rgb(60 40 10 / 0.18)", 180, 0.02), grad("#fffaf0", "#f1e2bf 55%", "#c9a86a")),
    rim: "#1a1206",
    side: ["#6a5228", "#1a1206"],
    line: "#2a1a06",
  },
  // Attainder: a name that nobody can say any more, letters crumbling to ash.
  P116: {
    font: "gothic",
    fill: layers(cracks("rgb(0 0 0 / 0.55)"), grad("#f2f2f2 0 20%", "#9a9a9a 45%", "#8a0a1a 75%", "#3a0008")),
    rim: "#050002",
    side: ["#3a0a10", "#050002"],
    split: ["transparent", "rgb(150 150 150 / 0.35)"],
    haze: true,
  },
  // Subsong: whispers to giants, infrasound rings.
  P117: {
    font: "anton",
    fill: layers(waves("rgb(255 160 80 / 0.5)"), grad("#ffffff", "#bff3ec 45%", "#2aa79b")),
    rim: "#00201c",
    side: ["#0f6a60", "#00201c"],
    tracking: 0.04,
  },
  // Lure: the bait colossi chase, hazard stripes in glowing yellow.
  P118: {
    font: "stencil",
    fill: layers(stripes("rgb(30 20 0 / 0.55)", 135, 0.1), grad("#fffbd0", "#ffe14a 45%", "#ff8a00")),
    rim: "#241000",
    side: ["#a34a00", "#241000"],
    glow: "rgb(255 220 60 / 0.45)",
    slant: 10,
  },
  // Gradus: the porter who climbs the Banco's eleven floors, marble steps.
  P119: {
    font: "myth",
    fill: layers(veins("rgb(40 50 90 / 0.35)"), grad("#ffffff", "#e8ecf6 50%", "#9aa6c4")),
    rim: "#0a0f24",
    side: ["#1c2a5a", "#0a0f24"],
    depth: 11,
    angle: 90,
    jitter: [[0, -0.06], [0, -0.03], [0, 0], [0, 0.03], [0, 0.06], [0, 0.09]],
  },
  // Xenolith: the stone in his chest grows, basalt with violet seams.
  P120: {
    font: "block",
    fill: layers(cracks("rgb(190 120 255 / 0.85)"), grad("#cfcfd6", "#6a6a74 45%", "#2a2a30")),
    rim: "#08060c",
    side: ["#3a2a4a", "#08060c"],
    glow: "rgb(170 90 255 / 0.4)",
    depth: 10,
  },
  // Impetus: once he wins he does not stop, molten copper trails.
  P121: {
    font: "speed",
    fill: layers(speedLines("rgb(255 220 180 / 0.55)"), metal("#ffe6d2", "#e8875a", "#7a2e0a", "#c0602a", "#ffd1b8")),
    rim: "#1f0800",
    side: ["#8a3a14", "#1f0800"],
    angle: 175,
    slant: 18,
  },
  // Katabatic: the wind that falls from the volcano, ash turning to ice.
  P122: {
    font: "scifi",
    fill: layers(speedLines("rgb(255 255 255 / 0.4)"), grad("#ffffff", "#d8ecff 40%", "#8a96a6 70%", "#ff7a2a")),
    rim: "#0a0c10",
    side: ["#3a4250", "#0a0c10"],
    split: ["rgb(200 230 255 / 0.4)", "transparent"],
    haze: true,
    slant: -8,
  },

  // --- From the user's found images ---
  // Busker: the alien busker's one song, golden waves over moonlit teal.
  P123: {
    font: "bubble",
    fill: layers(waves("rgb(255 210 110 / 0.6)"), grad("#f4fbff", "#a9d6e0 50%", "#3c7f8f")),
    rim: "#04161a",
    side: ["#1d4e58", "#04161a"],
    glow: "rgb(255 200 90 / 0.35)",
    jitter: [[-4, 0.02], [3, -0.03], [-2, 0.03], [4, -0.02]],
  },
  // Impound: the body shop's sledgehammer, dented steel with a hi-vis stripe.
  P124: {
    font: "slab",
    fill: layers(
      "linear-gradient(180deg, transparent 0 56%, rgb(255 130 20 / 0.9) 56% 66%, transparent 66%)",
      facets("#eef3f8", "#9fb0c0", "#4a5868"),
    ),
    rim: "#0a0e14",
    side: ["#3a4656", "#0a0e14"],
    jitter: [[-3, 0], [2, 0.03], [-1, -0.02], [3, 0.02], [-2, 0], [1, 0.03], [-3, -0.01]],
  },
  // Lagan: everything the port loses, jewels set in wet brown skin.
  P125: {
    font: "horror",
    fill: layers(dots("rgb(255 220 120 / 0.8)", 0.22), dots("rgb(120 230 255 / 0.6)", 0.31), grad("#d9b48a", "#8a5a32 50%", "#2e1c0e")),
    rim: "#0a0603",
    side: ["#3a2412", "#0a0603"],
    glow: "rgb(60 200 200 / 0.3)",
  },
  // Overdue: the late night steam train, polished brass and streaks of steam.
  P126: {
    font: "speed",
    fill: layers(speedLines("rgb(255 255 255 / 0.35)"), metal("#fff6d8", "#e0b44a", "#7a5410", "#c08a28", "#ffe9a8")),
    rim: "#060a1c",
    side: ["#1a2850", "#060a1c"],
    angle: 170,
    slant: 12,
  },
  // Stentore: the marble statue that shouts, sound rings over mossy marble.
  P127: {
    font: "myth",
    fill: layers(spiral("rgb(255 80 200 / 0.18)", "transparent"), veins("rgb(70 110 70 / 0.5)"), grad("#ffffff", "#ecebe4 50%", "#a8a596")),
    rim: "#141410",
    side: ["#5a5a50", "#141410"],
    depth: 12,
    tracking: 0.03,
  },
  // Bisque: painted porcelain, cobalt flowers and a hairline crack.
  P128: {
    font: "elegant",
    fill: layers(cracks("rgb(40 50 90 / 0.45)", "3em 1.4em"), dots("rgb(40 80 200 / 0.55)", 0.28), grad("#ffffff", "#eef2fb 55%", "#b9c4dc")),
    rim: "#0a1030",
    side: ["#2a3c8a", "#0a1030"],
    line: "#1a2a6a",
  },
  // Bubalus: the ploughing buffalo, rusted riveted plates and a red-hot core.
  P129: {
    font: "block",
    fill: layers(dots("rgb(40 10 0 / 0.55)", 0.34), metal("#ffd6c0", "#d2603a", "#6a1a08", "#a83a18", "#ff9a6a")),
    rim: "#140400",
    side: ["#5a1606", "#140400"],
    glow: "rgb(255 50 20 / 0.45)",
    depth: 11,
  },
  // Gauger: the customs desk between two portals, a form grid in rift teal.
  P130: {
    font: "scifi",
    fill: layers(blueprint("rgb(0 40 40 / 0.35)"), grad("#f0fffd", "#8fe6dc 50%", "#1f8f86")),
    rim: "#021412",
    side: ["#0e5a52", "#021412"],
    split: ["rgb(0 220 255 / 0.45)", "rgb(255 40 190 / 0.45)"],
  },
  // Mischance: the black cat of bad luck, amber claw marks on a purple night.
  P131: {
    font: "gothic",
    fill: layers(claws("rgb(255 180 40 / 0.55)"), grad("#d9c8ff", "#6a3aa8 45%", "#1a0a2a")),
    rim: "#050208",
    side: ["#2a1240", "#050208"],
    glow: "rgb(150 70 255 / 0.4)",
    jitter: [[-5, 0.03], [4, -0.02], [-2, 0.04], [6, -0.03], [-4, 0.01]],
  },
  // Wirepuller: the puppet master, glowing strings over crimson theatre velvet; the letters dangle.
  P132: {
    font: "anton",
    fill: layers(
      "repeating-linear-gradient(90deg, transparent 0 0.2em, rgb(170 240 255 / 0.8) 0.2em 0.23em)",
      grad("#ffd0d0", "#c01830 45%", "#3a0008"),
    ),
    rim: "#080003",
    side: ["#4a0610", "#080003"],
    glow: "rgb(120 220 255 / 0.4)",
    jitter: [[-6, 0.05], [4, -0.04], [-3, 0.07], [7, -0.02], [-5, 0.04], [3, -0.06]],
  },

  // --- From the compendium, second group ---
  // Bascule: the bridge operator, signal red stripes on oilcloth blue.
  P133: {
    font: "slab",
    fill: layers(stripes("rgb(230 40 40 / 0.55)", 135, 0.09), grad("#e8f2ff", "#5f8fd0 50%", "#1d3d73")),
    rim: "#050d1c",
    side: ["#1d3d73", "#050d1c"],
  },
  // Heading: reads the rock with her palm, orange seams in iron-grey stone.
  P134: {
    font: "stencil",
    fill: layers(cracks("rgb(255 130 30 / 0.85)"), grad("#d9dce0", "#7c838c 45%", "#2c3036")),
    rim: "#0c0d0f",
    side: ["#3c4048", "#0c0d0f"],
    glow: "rgb(255 120 20 / 0.35)",
  },
  // Hecatomb: the tribute tariff, tally marks over felt grey turning to red.
  P135: {
    font: "gothic",
    fill: layers(
      "repeating-linear-gradient(90deg, rgb(120 10 10 / 0.5) 0 0.04em, transparent 0.04em 0.16em)",
      grad("#e6e2dc", "#8a8580 50%", "#5a1010"),
    ),
    rim: "#0e0505",
    side: ["#4a0e0e", "#0e0505"],
  },
  // Indemnity: the curse policy, gold ruling on bottle green.
  P136: {
    font: "elegant",
    fill: layers(stripes("rgb(255 210 90 / 0.5)", 180, 0.02), grad("#f2fff6", "#3c8a5a 50%", "#0e2e1c")),
    rim: "#030c07",
    side: ["#14402a", "#030c07"],
    line: "#d9b24a",
  },
  // Collegium: the rune bearers' union, chalk and flag red over iron.
  P137: {
    font: "anton",
    fill: layers(bricks("rgb(30 30 34 / 0.45)"), grad("#ffffff", "#e8e4dc 30%", "#d22a2a 60%", "#5a0c0c")),
    rim: "#140404",
    side: ["#5a5a62", "#140404"],
    tracking: 0.03,
  },
  // Dowser: the trembling iron rod, rust waves on indigo.
  P138: {
    font: "comic",
    fill: layers(waves("rgb(220 110 50 / 0.6)"), grad("#e6e8ff", "#5a62c0 50%", "#1c1f52")),
    rim: "#06071a",
    side: ["#2a2f7a", "#06071a"],
  },
  // Herma: the boundary stone, travertine with moss.
  P139: {
    font: "block",
    fill: layers(grain("rgb(80 110 60 / 0.35)"), veins("rgb(70 110 60 / 0.55)"), grad("#f6f1e4", "#cfc6ae 50%", "#8a836e")),
    rim: "#16140e",
    side: ["#5e5a4a", "#16140e"],
    depth: 12,
    angle: 90,
  },
  // Vulnerary: the healer who takes the wound's time, linen stitches and copper.
  P140: {
    font: "bubble",
    fill: layers(stitches("rgb(60 70 140 / 0.55)"), grad("#fbf6ea", "#d8ccb0 50%", "#b06a3a")),
    rim: "#0a1a1a",
    side: ["#2e6a6a", "#0a1a1a"],
  },
  // Palladium: the shield over the city, brass under a pale blue dome.
  P141: {
    font: "myth",
    fill: layers(spiral("rgb(160 210 255 / 0.25)", "transparent"), metal("#fff8e0", "#e6c25a", "#7a5a12", "#c09a32", "#fff0b8")),
    rim: "#060a1c",
    side: ["#1a2a5a", "#060a1c"],
    glow: "rgb(140 200 255 / 0.45)",
  },
  // Parabellum: the twelve-lens weapon, ceramic dots on burnished brass.
  P142: {
    font: "scifi",
    fill: layers(dots("rgb(255 240 210 / 0.6)", 0.3), metal("#fffaf0", "#d8b468", "#6a4a14", "#b08a40", "#f6ead2")),
    rim: "#0e0a04",
    side: ["#5a4214", "#0e0a04"],
    tracking: 0.05,
  },
  // --- From the compendium, third group ---
  // Abdicant: the off-duty paramedic, a reflective band on signal orange.
  P143: {
    font: "stencil",
    fill: layers("linear-gradient(180deg, transparent 0 52%, rgb(220 255 220 / 0.8) 52% 60%, transparent 60%)", grad("#ffd2a8", "#ff7a1a 50%", "#8a3a06")),
    rim: "#0a1a10",
    side: ["#2e5a3a", "#0a1a10"],
  },
  // Dosimeter: the sensor technician, gauge lines on instrument green.
  P144: {
    font: "scifi",
    fill: layers(scanlines("rgb(0 40 30 / 0.35)"), grad("#e8fff4", "#7fd6b0 50%", "#1f5a46")),
    rim: "#04140e",
    side: ["#1f5a46", "#04140e"],
  },
  // Undercroft: the service tunnels, old brick.
  P145: {
    font: "block",
    fill: layers(bricks("rgb(60 30 10 / 0.4)"), grad("#f2ead8", "#b08a5a 50%", "#4a3218")),
    rim: "#120a04",
    side: ["#4a3218", "#120a04"],
  },
  // Ropework: the roped squad, stitched rope on brick red.
  P146: {
    font: "anton",
    fill: layers(stitches("rgb(30 10 5 / 0.55)"), grad("#fff4ea", "#c8644a 50%", "#5a1e10")),
    rim: "#0a0402",
    side: ["#3a1a10", "#0a0402"],
  },
  // Isonomy: the activist's voice, sound waves on megaphone yellow.
  P147: {
    font: "comic",
    fill: layers(waves("rgb(120 40 0 / 0.5)"), grad("#ffffff", "#ffd23a 50%", "#c05a00")),
    rim: "#1e0e00",
    side: ["#7a3a00", "#1e0e00"],
    tracking: 0.03,
  },
  // Ultravires: the public defender, a ruled brief in violet.
  P148: {
    font: "elegant",
    fill: layers(blueprint("rgb(40 30 90 / 0.3)"), grad("#f4f0ff", "#9a8ad0 50%", "#3a2a6a")),
    rim: "#0c0820",
    side: ["#3a2a6a", "#0c0820"],
    line: "#c9b06a",
  },
  // Custos: the butler of the archives, ruled ledger paper.
  P149: {
    font: "myth",
    fill: layers(stripes("rgb(80 60 20 / 0.3)", 180, 0.02), grad("#fff6e0", "#d6c08a 50%", "#6a5426")),
    rim: "#140f04",
    side: ["#5a4620", "#140f04"],
  },
  // Blotter: the crime reporter, newsprint dots on camel.
  P150: {
    font: "slab",
    fill: layers(dots("rgb(40 30 20 / 0.4)", 0.18), grad("#fff0dc", "#c99a6a 50%", "#5a3a1e")),
    rim: "#120a04",
    side: ["#4a2e14", "#120a04"],
  },
  // Jurat: the marine loss inspector, sea waves on steel blue.
  P151: {
    font: "bubble",
    fill: layers(waves("rgb(255 255 255 / 0.45)"), grad("#e8f6ff", "#6aa8c8 50%", "#1c4a66")),
    rim: "#061620",
    side: ["#1c4a66", "#061620"],
  },
  // Higgler: the pedlar's cart, dusty sand under tarpaulin blue.
  P152: {
    font: "horror",
    fill: layers(grain("rgb(90 60 20 / 0.35)"), grad("#fff6d8", "#d8b46a 50%", "#6a4a1e")),
    rim: "#0a1622",
    side: ["#3a5a7a", "#0a1622"],
  },
  // Recusant: the recovery agent's tapes, grey screen lines.
  P153: {
    font: "pixel",
    fill: layers(scanlines("rgb(20 20 25 / 0.35)"), grad("#eef0f2", "#9aa0a8 50%", "#3a3e46")),
    rim: "#0c0e12",
    side: ["#3a3e46", "#0c0e12"],
  },
  // Periplus: the moving map, a survey grid in sea blue.
  P154: {
    font: "speed",
    fill: layers(blueprint("rgb(20 40 60 / 0.4)"), grad("#f6fbff", "#a8c8e0 50%", "#3a5a7a")),
    rim: "#081420",
    side: ["#2a4a6a", "#081420"],
    slant: 8,
  },
  // Almoner: the garden of sorrow, green veins of roots.
  P155: {
    font: "gothic",
    fill: layers(veins("rgb(40 90 40 / 0.5)"), grad("#f6ffe8", "#9ad07a 50%", "#2a5a1a")),
    rim: "#081a04",
    side: ["#2a5a1a", "#081a04"],
  },
  // Signatory: the admiral's pen, gold braid on navy.
  P156: {
    font: "elegant",
    fill: layers(stripes("rgb(255 215 120 / 0.5)", 90, 0.03), grad("#eef2ff", "#3a4a8a 50%", "#0e1438")),
    rim: "#050818",
    side: ["#1a2458", "#050818"],
    line: "#e6c46a",
  },
  // Hollowbone: the colossus hunter, cracked old bone.
  P157: {
    font: "horror",
    fill: layers(cracks("rgb(60 40 20 / 0.6)"), grad("#fffaf0", "#e0d6be 50%", "#7a6a4a")),
    rim: "#0c1208",
    side: ["#3a4a2a", "#0c1208"],
  },
  // Contumax: the old villain who makes it rain, drizzle on storm grey.
  P158: {
    font: "gothic",
    fill: layers(drips("rgb(120 160 200 / 0.6)"), grad("#e6eef6", "#6a7a8a 50%", "#1e2630")),
    rim: "#080c10",
    side: ["#2a3440", "#080c10"],
  },
  // Erasure: the live broadcast, a split signal in studio pink.
  P159: {
    font: "scifi",
    fill: layers(scanlines("rgb(60 0 30 / 0.3)"), grad("#ffffff", "#ff7ab0 50%", "#7a1040")),
    rim: "#14020a",
    side: ["#5a0c30", "#14020a"],
    split: ["rgb(0 255 255 / 0.4)", "rgb(255 0 120 / 0.4)"],
  },
  // Theriarch: the priestess of the blind amphibian, fish scales.
  P160: {
    font: "myth",
    fill: layers(scales("rgb(40 90 80 / 0.55)"), grad("#eafff8", "#6ab8a0 50%", "#1a4a3e")),
    rim: "#041410",
    side: ["#1a4a3e", "#041410"],
  },
  // Miliarium: the prophet of milestones, road-stone grey.
  P161: {
    font: "block",
    fill: layers(stripes("rgb(60 60 60 / 0.4)", 0, 0.05), grad("#f4f4f0", "#bcb8a8 50%", "#5a564a")),
    rim: "#100e0a",
    side: ["#4a463a", "#100e0a"],
  },
  // Praecursor: the rescuer who arrives first, speed lines on rescue orange.
  P162: {
    font: "speed",
    fill: layers(speedLines("rgb(255 255 255 / 0.4)"), grad("#ffffff", "#ff8a2a 50%", "#a03a00")),
    rim: "#200a00",
    side: ["#8a3000", "#200a00"],
    slant: 15,
  },
  // Refector: the restorer of spells, resin veins on sage.
  P163: {
    font: "elegant",
    fill: layers(veins("rgb(140 100 40 / 0.5)"), grad("#f8f2e0", "#a8b48a 50%", "#4a5a32")),
    rim: "#10140a",
    side: ["#4a5a32", "#10140a"],
  },
  // Subpoena: the reader of old scenes, grainy mustard.
  P164: {
    font: "stencil",
    fill: layers(dots("rgb(255 220 120 / 0.5)", 0.2), grad("#fff6d6", "#d0a83a 50%", "#5a4410")),
    rim: "#121214",
    side: ["#5a5a5e", "#121214"],
  },
  // Interpres: the translator between people and machines, brass circuits.
  P165: {
    font: "scifi",
    fill: layers(circuit("rgb(255 220 150 / 0.6)"), grad("#fffaf0", "#d8a85a 50%", "#6a4a1a")),
    rim: "#140e04",
    side: ["#6a4a1a", "#140e04"],
  },
  // Histrio: the actor, stars of the film set on maroon.
  P166: {
    font: "comic",
    fill: layers(stars("rgb(255 240 200 / 0.7)"), grad("#ffe6e6", "#a83a4a 50%", "#3a0a14")),
    rim: "#14040a",
    side: ["#5a1a24", "#14040a"],
  },
  // Necropsy: the coroner, cold tiles of the morgue.
  P167: {
    font: "anton",
    fill: layers(scanlines("rgb(120 140 160 / 0.3)"), grad("#f6fbff", "#c8d6e0 50%", "#6a7a88")),
    rim: "#10161c",
    side: ["#4a5a68", "#10161c"],
  },
  // Hireling: the night shift, hazard stripes on hi-vis yellow.
  P168: {
    font: "speed",
    fill: layers(stripes("rgb(30 30 60 / 0.5)", 135, 0.1), grad("#ffffd0", "#ffe23a 50%", "#a08a00")),
    rim: "#060818",
    side: ["#1a2050", "#060818"],
    slant: 10,
  },
  // Tourniquet: the clandestine doctor, red stitches on bandage white.
  P169: {
    font: "bubble",
    fill: layers(stitches("rgb(160 30 30 / 0.55)"), grad("#ffffff", "#e8e0d8 50%", "#a89888")),
    rim: "#1a0404",
    side: ["#6a1a1a", "#1a0404"],
  },
  // Pentimento: the painter who cannot paint badly, brushed rose.
  P170: {
    font: "elegant",
    fill: layers(grain("rgb(160 60 120 / 0.35)"), grad("#fff0f6", "#e07aa8 50%", "#6a1a44")),
    rim: "#18040e",
    side: ["#6a1a44", "#18040e"],
  },
  // Leeward: the basalt mooring man, storm waves on dark stone.
  P171: {
    font: "block",
    fill: layers(waves("rgb(200 230 255 / 0.5)"), grad("#e6e6ea", "#5a5a64 50%", "#1a1a20")),
    rim: "#080c10",
    side: ["#2a3a4a", "#080c10"],
  },
  // Portitor: the rescuer with a door on his back, brick and brass.
  P172: {
    font: "slab",
    fill: layers(bricks("rgb(60 30 10 / 0.4)"), grad("#fff4e0", "#c89a4a 50%", "#5a3a10")),
    rim: "#140c02",
    side: ["#5a3a10", "#140c02"],
  },
  // Sanctuary: the pergola of asylum, green tendrils on straw.
  P173: {
    font: "myth",
    fill: layers(veins("rgb(60 110 40 / 0.5)"), grad("#fbf3e0", "#c8b07a 50%", "#6a5a2a")),
    rim: "#0c1608",
    side: ["#3a5a2a", "#0c1608"],
  },
  // Noophage: the predator of ideas, violet claw marks on bone grey.
  P174: {
    font: "horror",
    fill: layers(claws("rgb(160 120 255 / 0.55)"), grad("#e8e6f0", "#6a6680 50%", "#1a1828")),
    rim: "#08060e",
    side: ["#2a2640", "#08060e"],
  },
  // Eudaemon: the curator of happiness, porcelain glaze and gold.
  P175: {
    font: "elegant",
    fill: layers(dots("rgb(255 200 220 / 0.5)", 0.24), grad("#ffffff", "#f6e6c8 50%", "#c8a060")),
    rim: "#1e1606",
    side: ["#8a6a30", "#1e1606"],
    glow: "rgb(255 230 150 / 0.4)",
  },
  // Hospes: the host, evening velvet in wine red.
  P176: {
    font: "gothic",
    fill: layers(stripes("rgb(80 0 30 / 0.45)", 90, 0.05), grad("#ffe6ee", "#a01a4a 50%", "#2a0410")),
    rim: "#10020a",
    side: ["#4a0818", "#10020a"],
  },
  // Holloway: the closed metro line, flickering platform green.
  P177: {
    font: "pixel",
    fill: layers(scanlines("rgb(0 40 0 / 0.35)"), grad("#e8ffe8", "#5ab05a 50%", "#123a12")),
    rim: "#020a02",
    side: ["#123a12", "#020a02"],
    split: ["rgb(120 255 120 / 0.35)", "transparent"],
  },
  // Clepsydra: the hourglass automaton, amber rings on bronze.
  P178: {
    font: "myth",
    fill: layers(spiral("rgb(255 180 60 / 0.3)", "transparent"), grad("#fff6e0", "#e0a040 50%", "#5a3a0a")),
    rim: "#080e08",
    side: ["#2a3a2a", "#080e08"],
  },
  // Injunction: the halted site, red barrier stripes on travertine.
  P179: {
    font: "stencil",
    fill: layers(stripes("rgb(200 40 40 / 0.5)", 45, 0.08), grad("#f6f6f0", "#c8c4b0 50%", "#6a6450")),
    rim: "#100e0a",
    side: ["#4a463a", "#100e0a"],
  },
  // Groma: the sacred surveyor, the ancient grid in terracotta.
  P180: {
    font: "myth",
    fill: layers(blueprint("rgb(120 60 30 / 0.45)"), grad("#fff4e8", "#c87a4a 50%", "#5a2a10")),
    rim: "#160802",
    side: ["#5a2a10", "#160802"],
    tracking: 0.04,
  },
  // Principal: the walking ledger, nailed brass plates.
  P181: {
    font: "block",
    fill: layers(stripes("rgb(80 50 10 / 0.35)", 180, 0.03), metal("#fff4d0", "#e0b040", "#6a4a0a", "#b08a30", "#ffe8a0")),
    rim: "#140e02",
    side: ["#5a3e10", "#140e02"],
    depth: 11,
  },
  // Quarantine: the man in the sphere, a cell lattice in clear cyan.
  P182: {
    font: "bubble",
    fill: layers(honeycomb("rgb(140 230 255 / 0.5)"), grad("#f4ffff", "#9ae6e6 50%", "#2a7a8a")),
    rim: "#06181c",
    side: ["#2a6a7a", "#06181c"],
    glow: "rgb(140 230 255 / 0.4)",
  },
  // Mainstay: the colossus with trees on its back, moss on rock.
  P183: {
    font: "block",
    fill: layers(veins("rgb(40 80 30 / 0.5)"), grad("#eef0e0", "#8a9a6a 50%", "#3a4a28")),
    rim: "#0c1008",
    side: ["#3a4a28", "#0c1008"],
    depth: 13,
    angle: 90,
  },
  // Antecessor: the sovereign of soft stone, golden seams.
  P184: {
    font: "myth",
    fill: layers(cracks("rgb(255 210 120 / 0.6)"), grad("#f8f0e0", "#b8a888 50%", "#5a4e3a")),
    rim: "#14100a",
    side: ["#5a4e3a", "#14100a"],
    depth: 12,
  },
  // Ordito: the loom of durations, taut linen threads on dusk violet.
  P185: {
    font: "elegant",
    fill: layers("repeating-linear-gradient(90deg, transparent 0 0.12em, rgb(255 250 230 / 0.7) 0.12em 0.14em)", grad("#f6eef8", "#8a6aa8 50%", "#2a1a40")),
    rim: "#0c0818",
    side: ["#3a2a58", "#0c0818"],
    glow: "rgb(255 240 210 / 0.35)",
  },
  // Mordacchia: the muzzled beast, cracked ceramic on ash grey.
  P186: {
    font: "horror",
    fill: layers(cracks("rgb(255 255 255 / 0.6)"), grad("#e6e6e6", "#7a7a7a 50%", "#2a2a2a")),
    rim: "#0a0a0a",
    side: ["#3a3a3a", "#0a0a0a"],
    glow: "rgb(255 120 40 / 0.35)",
  },
  // Ansa: the serpent that closes the gulf, salt-crusted scales.
  P187: {
    font: "anton",
    fill: layers(scales("rgb(40 80 90 / 0.5)"), grad("#f0fbff", "#5ab0c0 50%", "#123a44")),
    rim: "#03101a",
    side: ["#123a44", "#03101a"],
    depth: 11,
  },
  // --- From the compendium, fourth group ---
  // Strata: the tunnel archaeologist, strata of dust and lamp yellow.
  P188: {
    font: "block",
    fill: layers(stripes("rgb(90 60 30 / 0.4)", 180, 0.06), grad("#fff3cc", "#c8a060 50%", "#5a4020")),
    rim: "#140e06",
    side: ["#5a4020", "#140e06"],
  },
  // Febrifuge: the fever doctor, hospital green with an orange stitch line.
  P189: {
    font: "anton",
    fill: layers(stitches("rgb(255 120 30 / 0.6)"), grad("#e8fff2", "#5ab88a 50%", "#1a4a34")),
    rim: "#04120c",
    side: ["#1a4a34", "#04120c"],
  },
  // Signifer: the old rescue instructor, a copper disc on iron grey.
  P190: {
    font: "myth",
    fill: layers(spiral("rgb(220 130 70 / 0.3)", "transparent"), grad("#f6f6f4", "#9a9ea6 50%", "#3a3e46")),
    rim: "#0c0e12",
    side: ["#3a3e46", "#0c0e12"],
  },
  // Diaria: counting steps, orange tally marks on military green.
  P191: {
    font: "stencil",
    fill: layers("repeating-linear-gradient(90deg, rgb(255 130 30 / 0.6) 0 0.03em, transparent 0.03em 0.18em)", grad("#eef4e0", "#7a8a4a 50%", "#2a3418")),
    rim: "#0a0e04",
    side: ["#2a3418", "#0a0e04"],
  },
  // Depositum: the frozen vault, ice cracks on ochre.
  P192: {
    font: "slab",
    fill: layers(cracks("rgb(220 240 255 / 0.7)"), grad("#fff6e0", "#c8a46a 50%", "#5a4420")),
    rim: "#0e1418",
    side: ["#4a5a6a", "#0e1418"],
  },
  // Portineria: the concierge's brass keys on midnight blue.
  P193: {
    font: "elegant",
    fill: layers(dots("rgb(230 190 100 / 0.5)", 0.26), grad("#eef2ff", "#3a4a8a 50%", "#0e1438")),
    rim: "#04060e",
    side: ["#141e4a", "#04060e"],
    line: "#d8b45a",
  },
  // Tariffario: the ghost cleaner, workwear blue with an orange band.
  P194: {
    font: "bubble",
    fill: layers("linear-gradient(180deg, transparent 0 55%, rgb(255 130 30 / 0.85) 55% 64%, transparent 64%)", grad("#eef6ff", "#5a86c0 50%", "#1a3460")),
    rim: "#060c18",
    side: ["#1a3460", "#060c18"],
  },
  // Sottovento: the hunter of hunters, dirty grey with claw marks.
  P195: {
    font: "horror",
    fill: layers(claws("rgb(40 30 20 / 0.55)"), grad("#e6e2dc", "#8a847a 50%", "#34302a")),
    rim: "#0e0a06",
    side: ["#4a3420", "#0e0a06"],
  },
  // Onorario: the knife-grinder, sharpened steel facets.
  P196: {
    font: "speed",
    fill: layers(facets("#f2f4f6", "#a8b0b8", "#4a5058")),
    rim: "#140c06",
    side: ["#5a3e24", "#140c06"],
    slant: 14,
  },
  // Ademption: the ordinary man, plain grey that fades.
  P197: {
    font: "anton",
    fill: grad("#eeeeec", "#a6a6a2 50%", "#5a5a56"),
    rim: "#0c120c",
    side: ["#3a4a3a", "#0c120c"],
    split: ["transparent", "rgb(160 160 160 / 0.35)"],
    haze: true,
  },
  // Wick: the lantern on the stairs, ochre light on soot.
  P198: {
    font: "comic",
    fill: layers(spiral("rgb(255 230 150 / 0.35)", "transparent"), grad("#fff6d8", "#e0a040 50%", "#3a2208")),
    rim: "#080402",
    side: ["#2a1a08", "#080402"],
    glow: "rgb(255 200 100 / 0.45)",
  },
  // Sampler: the seamstress, faded pink cross-stitch.
  P199: {
    font: "elegant",
    fill: layers(stitches("rgb(120 60 80 / 0.5)"), grad("#fff4f6", "#e6a8b8 50%", "#8a4a5e")),
    rim: "#180a10",
    side: ["#6a3a4a", "#180a10"],
  },
  // Scion: the heir's brass relics with laurel green.
  P200: {
    font: "myth",
    fill: layers(stripes("rgb(60 120 60 / 0.35)", 135, 0.05), metal("#fff6d8", "#e0b44a", "#6a4a10", "#b08a30", "#ffeaa8")),
    rim: "#0c1608",
    side: ["#3a5a2a", "#0c1608"],
  },
  // Affissione: the walking billboard, torn poster paper.
  P201: {
    font: "block",
    fill: layers(bricks("rgb(120 40 20 / 0.35)"), grad("#fffbe0", "#ffd84a 50%", "#c04a20")),
    rim: "#1e0a04",
    side: ["#7a2a10", "#1e0a04"],
  },
  // Custodia: the memory kiosk, enamel yellow with a receipt grid.
  P202: {
    font: "stencil",
    fill: layers(blueprint("rgb(60 50 0 / 0.35)"), grad("#fffbe8", "#ffd23a 50%", "#8a6a00")),
    rim: "#080808",
    side: ["#2a2a2a", "#080808"],
  },
  // Monopsony: the safe-bodied merchant, counter green and brass rivets.
  P203: {
    font: "slab",
    fill: layers(dots("rgb(230 190 90 / 0.6)", 0.3), grad("#ecfff4", "#3a8a5a 50%", "#0e2a1a")),
    rim: "#030c07",
    side: ["#14402a", "#030c07"],
    line: "#d8b45a",
  },
  // Deadweight: the weightless cargo, container yellow and tar black.
  P204: {
    font: "stencil",
    fill: layers(stripes("rgb(20 20 20 / 0.5)", 45, 0.1), grad("#fffbd8", "#ffd23a 50%", "#a07a00")),
    rim: "#050505",
    side: ["#1a1a1a", "#050505"],
    jitter: [[0, -0.05], [0, 0.02], [0, -0.03], [0, 0.04], [0, -0.02]],
  },
  // Ballast: the ferryman of still water, dead green ripples.
  P205: {
    font: "gothic",
    fill: layers(waves("rgb(200 230 160 / 0.4)"), grad("#e8f2e0", "#5a7a5a 50%", "#142414")),
    rim: "#040a04",
    side: ["#1a2a1a", "#040a04"],
    glow: "rgb(230 190 90 / 0.35)",
  },
  // Penates: the old couple's lamplit windows.
  P206: {
    font: "bubble",
    fill: layers(bricks("rgb(255 220 120 / 0.45)"), grad("#fff6e8", "#c89a6a 50%", "#5a3a20")),
    rim: "#140c06",
    side: ["#5a3a20", "#140c06"],
  },
  // Tribune: the man who is a power line, copper and arcs.
  P207: {
    font: "block",
    fill: layers(zigzag("rgb(140 220 255 / 0.8)"), metal("#ffe6d6", "#d0784a", "#6a2a10", "#b0582a", "#ffc8a8")),
    rim: "#120402",
    side: ["#4a1a08", "#120402"],
    glow: "rgb(120 200 255 / 0.4)",
  },
  // Viaticum: the old nurse, amber light kept in jars.
  P208: {
    font: "myth",
    fill: layers(dots("rgb(255 190 90 / 0.45)", 0.34), grad("#ffffff", "#e8e4dc 50%", "#a08a6a")),
    rim: "#160e06",
    side: ["#6a5030", "#160e06"],
  },
  // Emendatio: the proofreader of reality, a red correction stroke.
  P209: {
    font: "elegant",
    fill: layers("linear-gradient(170deg, transparent 0 46%, rgb(200 20 20 / 0.85) 46% 52%, transparent 52%)", grad("#fbf8ee", "#d6cfb4 50%", "#6a6a50")),
    rim: "#080c08",
    side: ["#2a3a2a", "#080c08"],
    line: "#1a1a10",
  },
  // Tenant: back from the rift, acid green seams in tar black.
  P210: {
    font: "horror",
    fill: layers(cracks("rgb(160 255 80 / 0.7)"), grad("#d8dcd0", "#5a6058 50%", "#1a1c18")),
    rim: "#08090a",
    side: ["#2a3020", "#08090a"],
    glow: "rgb(150 255 80 / 0.35)",
  },
  // Inhumer: the gravedigger, earth brown with spade strokes.
  P211: {
    font: "slab",
    fill: layers(stripes("rgb(30 20 10 / 0.45)", 120, 0.06), grad("#f2e8dc", "#8a6a4a 50%", "#2e1e10")),
    rim: "#0a0604",
    side: ["#2e1e10", "#0a0604"],
    depth: 10,
    angle: 90,
  },
  // Warren: the pack, red eyes in tunnel black.
  P212: {
    font: "horror",
    fill: layers(dots("rgb(255 40 40 / 0.6)", 0.4), grad("#ece8e0", "#6a645c 50%", "#141210")),
    rim: "#080202",
    side: ["#2a1010", "#080202"],
    jitter: [[-3, 0.02], [2, -0.02], [-2, 0.03], [3, -0.01], [-1, 0.02], [2, -0.03]],
  },
  // Unbidden: the block's machine, a row of amber position lamps.
  P213: {
    font: "scifi",
    fill: layers(circuit("rgb(255 190 60 / 0.6)"), grad("#f4f6f8", "#a8b0b8 50%", "#3a424a")),
    rim: "#0c0e10",
    side: ["#3a424a", "#0c0e10"],
    glow: "rgb(255 190 60 / 0.35)",
  },
  // Clementia: the founder on her throne, old gold on indigo.
  P214: {
    font: "elegant",
    fill: layers(stars("rgb(255 230 160 / 0.6)"), metal("#f2f0ff", "#8a84d8", "#2a2460", "#5a54a8", "#e6e2ff")),
    rim: "#08061a",
    side: ["#2a2460", "#08061a"],
    line: "#d8b45a",
  },
  // Contromano: memory running backwards, pinned paper slips.
  P215: {
    font: "comic",
    fill: layers(stripes("rgb(60 60 60 / 0.35)", 100, 0.05), grad("#ffffff", "#e8e4dc 50%", "#e0702a")),
    rim: "#140802",
    side: ["#5a2a0a", "#140802"],
    slant: -10,
  },
  // Prosody: the advancing relief, carved tufa triangles.
  P216: {
    font: "myth",
    fill: layers(zigzag("rgb(90 80 50 / 0.5)"), grad("#fff6d0", "#d8c070 50%", "#6a5a2a")),
    rim: "#100e0a",
    side: ["#4a4436", "#100e0a"],
    depth: 12,
    tracking: 0.03,
  },
  // Novenarium: the nine seconds that never ended, bands of soot and lime.
  P217: {
    font: "anton",
    fill: layers("repeating-linear-gradient(180deg, rgb(20 20 20 / 0.55) 0 0.05em, transparent 0.05em 0.16em)", grad("#ffffff", "#e6e6e0 50%", "#8a8a84")),
    rim: "#050505",
    side: ["#2a2a2a", "#050505"],
    glow: "rgb(255 255 255 / 0.35)",
    split: ["rgb(255 255 255 / 0.3)", "rgb(255 255 255 / 0.3)"],
  },
  // Upkeep: the last pump of the low quarters, zinc grey with rust stitches.
  P218: {
    font: "stencil",
    fill: layers(stitches("rgb(170 80 40 / 0.6)"), grad("#eef6f4", "#8fb8b2 50%", "#3a4a48")),
    rim: "#0a0e0e",
    side: ["#4a3020", "#0a0e0e"],
  },
  // Reus: the last prisoner, hospital green behind thick glass.
  P219: {
    font: "anton",
    fill: layers(scanlines("rgb(20 40 30 / 0.35)"), grad("#f0fff4", "#8ad0a8 50%", "#1e3a2a")),
    rim: "#050a07",
    side: ["#1e3a2a", "#050a07"],
    split: ["rgb(140 220 170 / 0.35)", "rgb(140 220 170 / 0.35)"],
  },
  // Statera: the steelyard, tailor's tape on rusted iron.
  P220: {
    font: "slab",
    fill: layers(stripes("rgb(60 40 20 / 0.45)", 90, 0.05), grad("#f6ecd8", "#b08a5a 50%", "#3a2a1a")),
    rim: "#0c0804",
    side: ["#4a3a2a", "#0c0804"],
    tracking: 0.04,
  },
  // Normal: the passer-by, office grey and a chipped red nail.
  P221: {
    font: "elegant",
    fill: grad("#ffffff", "#c8c8cc 50%", "#6a6a72"),
    rim: "#101012",
    side: ["#8a2a2a", "#101012"],
    line: "#b03030",
  },
  // Billable: the welder for hire, fluorescent orange and rubber black.
  P222: {
    font: "block",
    fill: layers(dots("rgb(40 40 40 / 0.45)", 0.12), grad("#fff4e0", "#ff9a2a 50%", "#a04a00")),
    rim: "#080604",
    side: ["#2a2a2a", "#080604"],
    glow: "rgb(255 150 40 / 0.35)",
  },
  // Insula: the last tenant, lamplight in grey windows.
  P223: {
    font: "anton",
    fill: layers(bricks("rgb(60 60 60 / 0.4)"), grad("#fff6c8", "#c8c0a0 50%", "#4a4a44")),
    rim: "#0a0a08",
    side: ["#4a4a44", "#0a0a08"],
    glow: "rgb(255 220 120 / 0.3)",
  },
  // Recesso: the copper comb that answers back, under green oilcloth.
  P224: {
    font: "slab",
    fill: layers(stripes("rgb(30 60 40 / 0.4)", 45, 0.07), metal("#fff0e0", "#e09060", "#8a4a2a", "#b06a40", "#f0c0a0")),
    rim: "#0a0604",
    side: ["#2e4a36", "#0a0604"],
    depth: 10,
  },
  // Dittograph: two women in one, ritual purple against lab white.
  P225: {
    font: "myth",
    fill: "linear-gradient(90deg, #d8b8ff 0 50%, #ffffff 50% 100%)",
    rim: "#0a0610",
    side: ["#3a1a5a", "#0a0610"],
    split: ["rgb(190 140 255 / 0.4)", "rgb(255 255 255 / 0.4)"],
  },
  // Praesidium: the headless guardian, bone tiles on ash.
  P226: {
    font: "horror",
    fill: layers(scales("rgb(80 70 60 / 0.45)"), grad("#f8f4ea", "#b8aea0 50%", "#4a4038")),
    rim: "#080706",
    side: ["#4a4038", "#080706"],
    depth: 12,
  },
  // Residuo: the bank's guarantor, brass tags on grey wool.
  P227: {
    font: "stencil",
    fill: layers(grain("rgb(40 40 40 / 0.35)"), metal("#fffbe8", "#d8c070", "#7a6a3a", "#a08a4a", "#e8d8a0")),
    rim: "#0a0804",
    side: ["#8a2a1a", "#0a0804"],
    line: "#7a2a1a",
  },
  // Afterimage: the double, lacquer red twice over.
  P228: {
    font: "speed",
    fill: grad("#fff4ee", "#ff6a5a 50%", "#8a1a1a"),
    rim: "#120404",
    side: ["#4a0a0a", "#120404"],
    split: ["rgb(255 90 80 / 0.45)", "rgb(255 240 220 / 0.35)"],
    slant: -8,
  },
  // Gymnasiarch: the coach, oxide green and stopwatch ticks.
  P229: {
    font: "block",
    fill: layers(stripes("rgb(20 40 30 / 0.4)", 90, 0.04), grad("#f4fff8", "#6ab890 50%", "#1a4a32")),
    rim: "#040a06",
    side: ["#1a4a32", "#040a06"],
    slant: -6,
  },
  // Matins: the morning voice, pearl grey and an orange dawn.
  P230: {
    font: "elegant",
    fill: layers(waves("rgb(255 160 80 / 0.45)"), grad("#ffffff", "#e8e4e0 45%", "#ff9a4a")),
    rim: "#140a04",
    side: ["#6a3a1a", "#140a04"],
    glow: "rgb(255 170 90 / 0.4)",
    haze: true,
  },
  // Thicket: the wood that walks, moss and antler bone in the fog.
  P231: {
    font: "gothic",
    fill: layers(veins("rgb(40 70 30 / 0.5)"), grad("#f4f6ea", "#7a9a5a 50%", "#2a3a1a")),
    rim: "#060a04",
    side: ["#3a2a1a", "#060a04"],
    glow: "rgb(220 230 210 / 0.45)",
    split: ["rgb(220 230 210 / 0.3)", "rgb(220 230 210 / 0.3)"],
    haze: true,
  },
  // The Thousand Suns (P232-P261): from the Earth of a war among the stars, through the rift.
  // Calafato: the starship mechanic, hull plates riveted over grease.
  P232: {
    font: "stencil",
    fill: layers(dots("rgb(40 30 20 / 0.45)", 0.2), grad("#fff2e0", "#d8a070 50%", "#5a3a20")),
    rim: "#0a0604",
    side: ["#3a4a5a", "#0a0604"],
    line: "#ff9a40",
  },
  // Raffica: the turret gunner, sage padding and yellow tracers.
  P233: {
    font: "block",
    fill: layers(speedLines("rgb(255 230 90 / 0.5)"), grad("#f4f8ee", "#9ab08a 50%", "#3a4a32")),
    rim: "#060804",
    side: ["#3a4a32", "#060804"],
    slant: -5,
  },
  // Patella: the hull spider, rust red and a single amber lamp.
  P234: {
    font: "pixel",
    fill: layers(bricks("rgb(60 20 10 / 0.4)"), grad("#ffe8d8", "#c8603a 50%", "#5a1a0a")),
    rim: "#0a0402",
    side: ["#8a6a2a", "#0a0402"],
    glow: "rgb(255 180 60 / 0.35)",
  },
  // Sentinella: the garrison soldier, tarnished bronze and a faded violet tabard.
  P235: {
    font: "myth",
    fill: metal("#fff0d8", "#c89a5a", "#6a4a2a", "#8a6a3a", "#d8b080"),
    rim: "#0a0604",
    side: ["#4a2a5a", "#0a0604"],
  },
  // Sortita: the interceptor pilot, cream flight suit and a violet sash.
  P236: {
    font: "speed",
    fill: layers(stripes("rgb(110 60 160 / 0.45)", 90, 0.06), grad("#fffaf0", "#ece0c8 50%", "#8a7a60")),
    rim: "#0c0a06",
    side: ["#5a3a7a", "#0c0a06"],
    slant: -10,
  },
  // Gabella: the imperial tax collector, grey ledger and a brass chain of seals.
  P237: {
    font: "slab",
    fill: layers(grain("rgb(30 30 30 / 0.35)"), grad("#f4f2ee", "#a8a8a4 50%", "#4a4a48")),
    rim: "#080808",
    side: ["#8a6a2a", "#080808"],
    line: "#d8b050",
  },
  // Bracco: the seeker hound, white porcelain and lantern eyes.
  P238: {
    font: "scifi",
    fill: layers(scanlines("rgb(200 160 60 / 0.35)"), grad("#ffffff", "#e8e4dc 50%", "#9a8a6a")),
    rim: "#0a0806",
    side: ["#a07a3a", "#0a0806"],
    glow: "rgb(255 220 120 / 0.35)",
  },
  // Ostinato: the cantina musician, grey-violet feathers and one tune.
  P239: {
    font: "elegant",
    fill: layers(waves("rgb(255 190 110 / 0.45)"), grad("#f6f0ff", "#a898c0 50%", "#4a3a5a")),
    rim: "#08060a",
    side: ["#4a3a5a", "#08060a"],
    haze: true,
  },
  // Ferraglia: the four-armed junk dealer, shell plates and blue welding light.
  P240: {
    font: "anton",
    fill: layers(scales("rgb(50 60 40 / 0.45)"), grad("#eef2e0", "#8a9a6a 50%", "#3a4228")),
    rim: "#060804",
    side: ["#5a4a3a", "#060804"],
    line: "#7ad0ff",
  },
  // Alaggio: the tug pilot, sheet-metal green and a taut cable.
  P241: {
    font: "stencil",
    fill: layers(stripes("rgb(30 40 30 / 0.45)", 160, 0.05), grad("#eef6ee", "#7aa08a 50%", "#2a4032")),
    rim: "#040806",
    side: ["#b06a2a", "#040806"],
  },
  // Virata: the starfighter ace, teal jacket and an orange engine trail.
  P242: {
    font: "speed",
    fill: layers(speedLines("rgb(255 150 60 / 0.5)"), grad("#eefcff", "#5ab8c0 50%", "#0e4a52")),
    rim: "#020a0c",
    side: ["#0e4a52", "#020a0c"],
    slant: -12,
    glow: "rgb(255 160 70 / 0.3)",
  },
  // Rivalsa: the saboteur, dust grey with a lit fuse.
  P243: {
    font: "stencil",
    fill: layers(cracks("rgb(255 130 40 / 0.75)"), grad("#f2f2ec", "#9a9e92 50%", "#3e423a")),
    rim: "#060604",
    side: ["#4a2a1a", "#060604"],
    glow: "rgb(255 120 40 / 0.3)",
  },
  // Folata: the hover-bike scout, camouflage and dust.
  P244: {
    font: "comic",
    fill: layers(dots("rgb(70 80 40 / 0.5)", 0.22), grad("#fbfff0", "#b0c080 50%", "#4a5a2a")),
    rim: "#060802",
    side: ["#c87a2a", "#060802"],
    slant: -8,
  },
  // Testuggine: the assault trooper, oxblood lacquer behind a tower shield.
  P245: {
    font: "block",
    fill: metal("#ffe8e0", "#b04a3a", "#5a1410", "#7a2418", "#c87060"),
    rim: "#0a0202",
    side: ["#8a6a3a", "#0a0202"],
    depth: 11,
  },
  // Udienza: the inquisitor, dark violet and a crown of listening horns.
  P246: {
    font: "myth",
    fill: layers(waves("rgb(230 200 120 / 0.4)"), grad("#f6eeff", "#8a6aa8 50%", "#2a1a3e")),
    rim: "#06040a",
    side: ["#2a1a3e", "#06040a"],
    line: "#e8d080",
    tracking: 0.03,
  },
  // Taglia: the bounty huntress, a cloak of other people's badges.
  P247: {
    font: "horror",
    fill: layers(stars("rgb(220 180 90 / 0.5)"), grad("#eef6ea", "#8aa080 50%", "#33402e")),
    rim: "#040604",
    side: ["#6a2a1a", "#040604"],
    glow: "rgb(255 110 60 / 0.3)",
  },
  // Soffiata: the informant, lilac ears and rings on every finger.
  P248: {
    font: "elegant",
    fill: layers(dots("rgb(255 220 150 / 0.5)", 0.14), grad("#fff6ff", "#d0a8d8 50%", "#6a4878")),
    rim: "#0a060c",
    side: ["#6a4878", "#0a060c"],
    split: ["rgb(220 170 230 / 0.35)", "rgb(220 170 230 / 0.35)"],
  },
  // Stazza: the amphibian copilot, slate plates and bubbles.
  P249: {
    font: "bubble",
    fill: layers(scales("rgb(30 40 50 / 0.4)"), grad("#eef4f8", "#7a8a98 50%", "#2e3a44")),
    rim: "#04060a",
    side: ["#2e3a44", "#04060a"],
    depth: 11,
  },
  // Azzardo: the gambler of the bank, silver and ruby.
  P250: {
    font: "elegant",
    fill: metal("#ffffff", "#c8c8d0", "#5a5a64", "#8a8a94", "#e0e0e8"),
    rim: "#08080a",
    side: ["#8a1028", "#08080a"],
    line: "#e0304a",
  },
  // Novizia: the apprentice duelist, quilted green and amber blades.
  P251: {
    font: "myth",
    fill: layers(stitches("rgb(255 190 80 / 0.55)"), grad("#f0fff4", "#5a9a6a 50%", "#1a3a24")),
    rim: "#020804",
    side: ["#1a3a24", "#020804"],
    glow: "rgb(255 190 80 / 0.35)",
  },
  // Egida: the shield knight, hexagons of gold light on grey steel.
  P252: {
    font: "slab",
    fill: layers(honeycomb("rgb(255 210 110 / 0.5)"), grad("#f6f6f4", "#a0a4a8 50%", "#40444a")),
    rim: "#06060a",
    side: ["#8a7030", "#06060a"],
    glow: "rgb(255 210 110 / 0.35)",
    depth: 10,
  },
  // Plancia: the admiral without a fleet, violet-black and brass epaulettes.
  P253: {
    font: "myth",
    fill: metal("#fff8e8", "#e0c070", "#5a3a6a", "#3a2448", "#8a6aa0"),
    rim: "#06040a",
    side: ["#2a1a38", "#06040a"],
    tracking: 0.04,
  },
  // Legatura: the duelist hunter, bronze leather and a violet scythe.
  P254: {
    font: "gothic",
    fill: layers(claws("rgb(170 110 255 / 0.55)"), grad("#fff0e0", "#b08a5a 50%", "#4a3018")),
    rim: "#080402",
    side: ["#3a2a5a", "#080402"],
    glow: "rgb(170 110 255 / 0.3)",
  },
  // Franchigia: the smuggler captain, mustard leather and a crooked grin.
  P255: {
    font: "anton",
    fill: layers(grain("rgb(80 50 10 / 0.4)"), grad("#fffbe0", "#e0b040 50%", "#7a5410")),
    rim: "#0a0602",
    side: ["#4a3010", "#0a0602"],
    slant: 6,
  },
  // Glossa: the interpreter robot, glazed jade and copper horns.
  P256: {
    font: "scifi",
    fill: layers(circuit("rgb(210 130 70 / 0.6)"), grad("#f0fff8", "#6ac0a0 50%", "#1a5040")),
    rim: "#020a06",
    side: ["#a0602a", "#020a06"],
  },
  // Appello: the teacher of the refugee column, slate blue and a red flare.
  P257: {
    font: "slab",
    fill: layers(stitches("rgb(230 230 220 / 0.5)"), grad("#f2f6ff", "#6a80a0 50%", "#26344a")),
    rim: "#04060a",
    side: ["#26344a", "#04060a"],
    glow: "rgb(255 90 50 / 0.35)",
    line: "#ff6a40",
  },
  // Sferza: the fallen duelist, green copper and a violet whip.
  P258: {
    font: "gothic",
    fill: layers(zigzag("rgb(190 120 255 / 0.6)"), metal("#eafff4", "#6ab894", "#1e4a3a", "#2e6a52", "#9ad8bc")),
    rim: "#020806",
    side: ["#4a1a6a", "#020806"],
    glow: "rgb(190 120 255 / 0.4)",
    depth: 10,
  },
  // Commiato: the exiled master, slate and bone fading into light.
  P259: {
    font: "myth",
    fill: grad("#ffffff", "#e8e4dc 40%", "#8a98b0"),
    rim: "#06080c",
    side: ["#4a5a78", "#06080c"],
    glow: "rgb(255 236 190 / 0.5)",
    split: ["rgb(255 240 210 / 0.3)", "rgb(255 240 210 / 0.3)"],
    haze: true,
  },
  // Caligine: the last master, ivory in the glowing mist.
  P260: {
    font: "elegant",
    fill: layers(waves("rgb(160 150 140 / 0.4)"), grad("#ffffff", "#f0e8dc 50%", "#a89a88")),
    rim: "#0a0806",
    side: ["#8a5a3a", "#0a0806"],
    glow: "rgb(255 245 225 / 0.55)",
    split: ["rgb(255 250 240 / 0.35)", "rgb(255 250 240 / 0.35)"],
    haze: true,
  },
  // Interregno: the regent by delegation, brushed brass and violet lightning.
  P261: {
    font: "myth",
    fill: layers(cracks("rgb(200 140 255 / 0.85)", "2.4em 1em"), metal("#fffbe8", "#e8c870", "#7a5a2a", "#a0803a", "#f0d898")),
    rim: "#0a0602",
    side: ["#5a1a2a", "#0a0602"],
    glow: "rgb(190 130 255 / 0.45)",
    depth: 12,
  },
  // The Marches of Arcadia (P262-P291): from the Earth where matter obeys words spoken well.
  // Stoppia: the company's cook, mustard quilting and a copper pot.
  P262: {
    font: "bubble",
    fill: layers(stitches("rgb(120 70 20 / 0.45)"), grad("#fffbe8", "#e0b850 50%", "#7a5418")),
    rim: "#0a0602",
    side: ["#a0582a", "#0a0602"],
    depth: 10,
  },
  // Torrione: the shield of the gorge, sintered stone and oxblood padding.
  P263: {
    font: "block",
    fill: layers(bricks("rgb(40 40 44 / 0.45)"), grad("#f4f2ee", "#a8a49c 50%", "#4a4640")),
    rim: "#060504",
    side: ["#6a1e1a", "#060504"],
    depth: 12,
  },
  // Muschio: the forest tracker, lichen green and wood grain.
  P264: {
    font: "myth",
    fill: layers(veins("rgb(60 80 40 / 0.45)"), grad("#f4fff0", "#9ab88a 50%", "#3a5230")),
    rim: "#040804",
    side: ["#5a4028", "#040804"],
    glow: "rgb(255 220 120 / 0.25)",
  },
  // Ceralacca: the stamped soldier, rust-red lacquer and a blob of wax.
  P265: {
    font: "stencil",
    fill: layers(spiral("rgb(255 120 100 / 0.35)", "rgb(120 10 10 / 0.25)"), grad("#ffece8", "#c84a3a 50%", "#5a120c")),
    rim: "#0a0202",
    side: ["#5a120c", "#0a0202"],
  },
  // Macigno: the erased quarryman, granite crossed by a black stripe.
  P266: {
    font: "anton",
    fill: layers(stripes("rgb(10 10 10 / 0.55)", 170, 0.12), cracks("rgb(30 30 30 / 0.5)"), grad("#f0f0ee", "#9a9a98 50%", "#3e3e3c")),
    rim: "#050505",
    side: ["#3e3e3c", "#050505"],
    depth: 13,
  },
  // Anagrafe: the name collector, bottle green and black ink.
  P267: {
    font: "elegant",
    fill: layers(drips("rgb(10 14 12 / 0.75)"), grad("#f0fff6", "#5a8a6a 50%", "#1a3424")),
    rim: "#020604",
    side: ["#1a3424", "#020604"],
    line: "#ffd27a",
  },
  // Guado: the ferrywoman, ochre waxed canvas over black water.
  P268: {
    font: "slab",
    fill: layers(waves("rgb(30 40 50 / 0.45)"), grad("#fff8e8", "#d0a050 50%", "#5a3e14")),
    rim: "#06050a",
    side: ["#1a2a3a", "#06050a"],
  },
  // Ortica: the herbalist, nettle green and a glowing tincture.
  P269: {
    font: "elegant",
    fill: layers(zigzag("rgb(40 90 30 / 0.45)"), grad("#f6fff0", "#7ab060 50%", "#24481a")),
    rim: "#040802",
    side: ["#24481a", "#040802"],
    glow: "rgb(150 255 120 / 0.35)",
  },
  // Postilla: the stamped chancellor, black robe and red seals.
  P270: {
    font: "gothic",
    fill: layers(dots("rgb(220 30 30 / 0.6)", 0.3), grad("#f8f4f0", "#8a8480 50%", "#1e1a18")),
    rim: "#060404",
    side: ["#6a0e0e", "#060404"],
    jitter: [[-3, 0], [2, 0.02], [-1, -0.02], [3, 0]],
  },
  // Brina: the mountain guide, frost white and a lava glow.
  P271: {
    font: "myth",
    fill: layers(blueprint("rgb(150 190 220 / 0.3)"), grad("#ffffff", "#e4eef6 50%", "#8aa0b4")),
    rim: "#04060a",
    side: ["#c0501a", "#04060a"],
    glow: "rgb(255 120 40 / 0.3)",
  },
  // Cocca: the forest archer, horn and gold fletching.
  P272: {
    font: "speed",
    fill: layers(speedLines("rgb(255 210 90 / 0.5)"), grad("#fffbf0", "#c8b088 50%", "#4a3a20")),
    rim: "#060402",
    side: ["#3a5a2a", "#060402"],
    slant: 8,
  },
  // Sperone: the plains rider, rust-orange cloak and the charge.
  P273: {
    font: "comic",
    fill: layers(speedLines("rgb(255 240 200 / 0.45)"), grad("#fff2e0", "#e07a30 50%", "#6a2a08")),
    rim: "#0a0402",
    side: ["#6a2a08", "#0a0402"],
    slant: 10,
    depth: 10,
  },
  // Vessillo: the exiled heir, a torn crimson banner on navy blue.
  P274: {
    font: "myth",
    fill: metal("#ffeef0", "#e04050", "#2a3460", "#1a2448", "#7080b0"),
    rim: "#04040a",
    side: ["#1a2448", "#04040a"],
    line: "#ffd060",
  },
  // Scure: the executioner, oiled leather and a crescent blade.
  P275: {
    font: "horror",
    fill: layers(claws("rgb(200 210 220 / 0.5)"), grad("#eceae8", "#5a5048 50%", "#1a1410")),
    rim: "#040302",
    side: ["#4a3a2a", "#040302"],
    depth: 11,
  },
  // Imbrunire: the dusk spectre, orange fading into violet.
  P276: {
    font: "elegant",
    fill: grad("#fff4e0", "#ff9a40 35%", "#9a3a8a 70%", "#2a1040"),
    rim: "#08040c",
    side: ["#2a1040", "#08040c"],
    glow: "rgb(255 140 60 / 0.4)",
    split: ["rgb(150 60 180 / 0.35)", "rgb(255 150 60 / 0.3)"],
    haze: true,
  },
  // Mantice: the bellows automaton, riveted iron and a white-hot furnace.
  P277: {
    font: "block",
    fill: layers(honeycomb("rgb(255 200 90 / 0.4)"), metal("#fff6e8", "#ffb040", "#4a3a34", "#2a2220", "#8a7060")),
    rim: "#060302",
    side: ["#2a2220", "#060302"],
    glow: "rgb(255 160 50 / 0.45)",
    depth: 12,
  },
  // Pertugio: the hill-folk burglar, grey wool and a ring of lockpicks.
  P278: {
    font: "stencil",
    fill: layers(dots("rgb(255 180 80 / 0.4)", 0.2), grad("#f4f4f8", "#8a8c98 50%", "#2a2c38")),
    rim: "#040408",
    side: ["#4a3420", "#040408"],
    slant: -6,
  },
  // Bifora: the two halves of a people, selenite split in two.
  P279: {
    font: "myth",
    fill: layers(cracks("rgb(255 250 220 / 0.7)"), grad("#f8f8f6", "#b4b2ac 50%", "#5a5852")),
    rim: "#060606",
    side: ["#5a5852", "#060606"],
    split: ["rgb(255 255 255 / 0.35)", "rgb(40 40 40 / 0.35)"],
    tracking: 0.05,
  },
  // Picozza: the quarry miner, blue ice and a brass lamp.
  P280: {
    font: "anton",
    fill: layers(facets("rgb(220 245 255 / 0.5)", "rgb(120 180 220 / 0.3)", "rgb(20 60 100 / 0.3)"), grad("#f0faff", "#7ab4d8 50%", "#1e4a6a")),
    rim: "#02060a",
    side: ["#8a6a2a", "#02060a"],
    slant: 5,
  },
  // Gerla: the bearer, wicker and a dull red glow in the basket.
  P281: {
    font: "slab",
    fill: layers(stitches("rgb(90 50 20 / 0.5)"), grad("#fff6e4", "#c89a5a 50%", "#5a3a18")),
    rim: "#080402",
    side: ["#7a1a10", "#080402"],
    glow: "rgb(220 60 40 / 0.35)",
  },
  // Concordato: the chief of the quarrymen, cast-iron counterweights.
  P282: {
    font: "block",
    fill: metal("#f4f4f4", "#a0a0a4", "#2e2e32", "#48484e", "#b8b8bc"),
    rim: "#040404",
    side: ["#7a5a2a", "#040404"],
    depth: 14,
    tracking: 0.03,
  },
  // Rasura: the scraped spectre, parchment and one red line.
  P283: {
    font: "gothic",
    fill: layers(stripes("rgb(200 30 30 / 0.55)", 180, 0.04), grad("#fbf6ea", "#d8ccb0 50%", "#7a6e58")),
    rim: "#0a0806",
    side: ["#7a6e58", "#0a0806"],
    split: ["rgb(240 230 210 / 0.35)", "rgb(240 230 210 / 0.35)"],
    haze: true,
  },
  // Decana: the dean who sold the syllables, plum velvet and gold tattoos.
  P284: {
    font: "elegant",
    fill: layers(stars("rgb(255 215 120 / 0.6)"), grad("#fff0fa", "#a04a8a 50%", "#3a0e30")),
    rim: "#08020a",
    side: ["#3a0e30", "#08020a"],
    line: "#ffd078",
  },
  // Tempra: the lame smith, white-hot iron on the anvil.
  P285: {
    font: "slab",
    fill: layers(cracks("rgb(255 230 150 / 0.9)", "2em 0.9em"), grad("#fff8e0", "#ff9030 45%", "#7a1e08")),
    rim: "#0a0402",
    side: ["#3a2a20", "#0a0402"],
    glow: "rgb(255 150 40 / 0.5)",
    depth: 11,
  },
  // Cunicolo: the blind creature of the tunnels, chalk white swallowing light.
  P286: {
    font: "horror",
    fill: layers(veins("rgb(90 60 80 / 0.45)"), grad("#ffffff", "#e8e0e4 50%", "#a0909a")),
    rim: "#060406",
    side: ["#d07a90", "#060406"],
    glow: "rgb(255 200 220 / 0.3)",
  },
  // Epigrafe: the silenced mage, chalk letters glowing on deep blue.
  P287: {
    font: "myth",
    fill: layers(blueprint("rgb(255 255 255 / 0.35)"), grad("#ffffff", "#c8d4f0 45%", "#2a3a7a")),
    rim: "#04060c",
    side: ["#8a6a3a", "#04060c"],
    glow: "rgb(255 245 210 / 0.5)",
    tracking: 0.04,
  },
  // Nomina: the sovereign who writes names, copper scales and red wax.
  P288: {
    font: "elegant",
    fill: layers(scales("rgb(90 40 20 / 0.45)"), metal("#fff2e4", "#e09060", "#6a2e18", "#8a4a28", "#f0b890")),
    rim: "#080302",
    side: ["#8a0e14", "#080302"],
    line: "#ff3a3a",
    depth: 10,
  },
  // Fumarola: the old dragon of the volcano, lava crust and glowing cracks.
  P289: {
    font: "gothic",
    fill: layers(cracks("rgb(255 140 40 / 0.9)", "1.8em 0.9em"), grad("#e8e8ec", "#6a6a74 50%", "#24242a")),
    rim: "#050405",
    side: ["#a03a10", "#050405"],
    glow: "rgb(255 120 30 / 0.45)",
    depth: 12,
  },
  // Millenario: the walking olive tree, silver leaves on gnarled bark.
  P290: {
    font: "myth",
    fill: layers(grain("rgb(70 50 30 / 0.4)"), grad("#f6fbf0", "#a8b898 40%", "#5a4a32")),
    rim: "#060402",
    side: ["#5a4a32", "#060402"],
    glow: "rgb(255 230 150 / 0.45)",
    depth: 13,
  },
  // Apocrifo: the nameless one, dripping ink and paper.
  P291: {
    font: "gothic",
    fill: layers(drips("rgb(5 5 8 / 0.9)"), grad("#fbf6e8", "#c8bc9c 55%", "#3a3428")),
    rim: "#020202",
    side: ["#1a1a1e", "#020202"],
    split: ["rgb(20 20 25 / 0.45)", "rgb(240 230 200 / 0.3)"],
    jitter: [[2, 0], [-3, 0.03], [1, -0.02], [-2, 0]],
  },
  // The Segnati in costume (P292-P351): Nuova Megara's own superheroes and supervillains.
  // Volata: the delivery rider, orange and teal smeared by speed.
  P292: {
    font: "speed",
    fill: layers(speedLines("rgb(255 255 255 / 0.45)"), grad("#fff4e0", "#ff9a2e 50%", "#0e7a80")),
    rim: "#050302",
    side: ["#0e5a60", "#050302"],
    slant: 10,
    depth: 9,
  },
  // Ventosa: the window cleaner, sky blue glass and round grip pads.
  P293: {
    font: "bubble",
    fill: layers(dots("rgb(255 255 255 / 0.4)", 0.22), grad("#ffffff", "#9fd8ff 50%", "#2a6aa8")),
    rim: "#03060a",
    side: ["#e0c020", "#03060a"],
    depth: 10,
  },
  // Trasloco: the removal man, quilted moving blankets and brown cardboard.
  P294: {
    font: "block",
    fill: layers(stitches("rgb(70 40 20 / 0.45)"), grad("#fff6e6", "#c89a62 50%", "#6a4424")),
    rim: "#070402",
    side: ["#8a5a2a", "#070402"],
    depth: 14,
  },
  // Aliante: the gliding teacher, mint and dawn white.
  P295: {
    font: "elegant",
    fill: grad("#ffffff", "#d4fbe8 45%", "#5ac8a0"),
    rim: "#030806",
    side: ["#ff9a5a", "#030806"],
    slant: -6,
    glow: "rgb(255 190 140 / 0.35)",
  },
  // Acuto: the chorus tenor, burgundy velvet and gold braid.
  P296: {
    font: "elegant",
    fill: layers(waves("rgb(255 220 120 / 0.5)"), grad("#fff0f0", "#c43a4a 50%", "#5a0e1a")),
    rim: "#080203",
    side: ["#c8962a", "#080203"],
    depth: 10,
  },
  // Tensione: the lineman, yellow rubber and blue-white arcs.
  P297: {
    font: "anton",
    fill: layers(zigzag("rgb(190 230 255 / 0.9)"), grad("#fffbe0", "#ffe14a 50%", "#9a7a06")),
    rim: "#040404",
    side: ["#1a3a8a", "#040404"],
    glow: "rgb(140 200 255 / 0.45)",
  },
  // Molla: the boy with spring legs, green and yellow coils.
  P298: {
    font: "comic",
    fill: layers(stripes("rgb(255 240 80 / 0.55)", 160, 0.06), grad("#f4ffe8", "#5ad04a 50%", "#1e6a1a")),
    rim: "#030603",
    side: ["#c8b020", "#030603"],
    jitter: [[-4, 0.04], [3, -0.03], [-2, 0.02], [4, -0.04]],
  },
  // Vernice: the writer of the last hour, acid green paint dripping.
  P299: {
    font: "horror",
    fill: layers(drips("rgb(180 255 40 / 0.85)"), grad("#f8ffe8", "#a8ff3a 50%", "#2a5a0a")),
    rim: "#030502",
    side: ["#ff3a9a", "#030502"],
    split: ["rgb(255 60 160 / 0.4)", "rgb(60 255 200 / 0.3)"],
  },
  // Zolfo: the fire-eater, sulphur yellow and smoke.
  P300: {
    font: "gothic",
    fill: layers(cracks("rgb(255 120 20 / 0.9)", "1.6em 0.8em"), grad("#fffbd8", "#e8d23a 50%", "#6a5a10")),
    rim: "#050402",
    side: ["#a83a10", "#050402"],
    glow: "rgb(255 150 40 / 0.45)",
  },
  // Fuliggine: the chimney thief, soot that drifts off the letters.
  P301: {
    font: "stencil",
    fill: layers(grain("rgb(0 0 0 / 0.5)"), grad("#d8d8dc", "#5a5a62 50%", "#141418")),
    rim: "#000000",
    side: ["#2a2a30", "#000000"],
    haze: true,
    split: ["rgb(20 20 25 / 0.5)", "rgb(255 120 40 / 0.25)"],
  },
  // Pulce: the flea-legged snatcher, purple and neon orange.
  P302: {
    font: "bubble",
    fill: layers(dots("rgb(255 140 40 / 0.6)", 0.18), grad("#fbeaff", "#a64ae0 50%", "#3a0a60")),
    rim: "#050208",
    side: ["#ff7a1a", "#050208"],
    jitter: [[0, -0.06], [0, 0.04], [0, -0.03], [0, 0.05]],
  },
  // Imbonitore: the hypnotic barker, mustard checks and spirals.
  P303: {
    font: "slab",
    fill: layers(spiral("rgb(140 40 160 / 0.35)", "transparent"), grad("#fff8dc", "#e0b42a 50%", "#7a5a0a")),
    rim: "#060402",
    side: ["#7a2a8a", "#060402"],
    depth: 11,
  },
  // Trivella: the drill worker, orange steel shaking.
  P304: {
    font: "stencil",
    fill: layers(stripes("rgb(30 30 30 / 0.5)", 45, 0.1), metal("#fff0e0", "#ff8a2a", "#8a3a0a", "#b8561a", "#ffb070")),
    rim: "#050302",
    side: ["#5a5a5e", "#050302"],
    jitter: [[1, 0.02], [-1, -0.02], [1, -0.01], [-1, 0.02]],
  },
  // Scavalco: the parkour courier, red and grey jumping the letters.
  P305: {
    font: "speed",
    fill: layers(speedLines("rgb(255 255 255 / 0.35)"), grad("#ffffff", "#ff4a4a 50%", "#5a5a60")),
    rim: "#040404",
    side: ["#8a1a1a", "#040404"],
    slant: 12,
  },
  // Cascata: the stuntwoman, tan leather and broken glass.
  P306: {
    font: "anton",
    fill: layers(facets("rgb(255 255 255 / 0.35)", "transparent", "rgb(0 0 0 / 0.4)"), grad("#fff2e0", "#c88a52 50%", "#4a2a14")),
    rim: "#050302",
    side: ["#2a1a10", "#050302"],
    depth: 12,
  },
  // Saldatrice: the junkyard welder, scrap iron and a blue torch flame.
  P307: {
    font: "block",
    fill: layers(bricks("rgb(40 30 20 / 0.45)"), metal("#e8f0ff", "#8a9aa8", "#3a4048", "#5a646e", "#a8b4c0")),
    rim: "#030405",
    side: ["#2a6aff", "#030405"],
    line: "#ffb040",
  },
  // Dado: the lucky gambler, green felt and a white pip.
  P308: {
    font: "elegant",
    fill: layers(dots("rgb(255 255 255 / 0.5)", 0.3), grad("#e8fff0", "#2aa06a 50%", "#0a3a22")),
    rim: "#020604",
    side: ["#c8a03a", "#020604"],
    depth: 9,
  },
  // Buttafuori: the bouncer heavy as lead, grey metal on black.
  P309: {
    font: "block",
    fill: metal("#f0f0f2", "#9a9aa2", "#3a3a40", "#5a5a62", "#b0b0b8"),
    rim: "#000000",
    side: ["#ff2a3a", "#000000"],
    depth: 16,
    angle: 90,
  },
  // Guinzaglio: the dog sitter, rain-jacket yellow and paw-like dots.
  P310: {
    font: "comic",
    fill: layers(dots("rgb(120 70 20 / 0.45)", 0.26), grad("#fffbe0", "#ffd23a 50%", "#9a6a0a")),
    rim: "#060402",
    side: ["#3a2a1a", "#060402"],
    tracking: 0.02,
  },
  // Filigrana: the see-through mint worker, silver with a faint watermark.
  P311: {
    font: "elegant",
    fill: layers(waves("rgb(255 255 255 / 0.4)"), grad("rgb(255 255 255 / 0.95)", "rgb(200 205 215 / 0.7) 50%", "rgb(120 125 140 / 0.6)")),
    rim: "#0a0a10",
    side: ["#c8a050", "#0a0a10"],
    haze: true,
    split: ["rgb(255 255 255 / 0.3)", "rgb(200 210 230 / 0.25)"],
  },
  // Paratia: the shield welder, hexagons of light on safety orange.
  P312: {
    font: "block",
    fill: layers(honeycomb("rgb(120 240 255 / 0.6)"), grad("#fff4e8", "#ff8a2a 50%", "#7a3a0a")),
    rim: "#040302",
    side: ["#5a6068", "#040302"],
    glow: "rgb(120 240 255 / 0.35)",
    depth: 13,
  },
  // Rammendo: the night nurse, teal scrubs and stitches of light.
  P313: {
    font: "slab",
    fill: layers(stitches("rgb(255 230 160 / 0.8)"), grad("#eafffb", "#3ac0b0 50%", "#0a4a44")),
    rim: "#020605",
    side: ["#0a3a36", "#020605"],
    glow: "rgb(255 220 150 / 0.3)",
  },
  // Doppione: the split boxer, blue and white twice over.
  P314: {
    font: "anton",
    fill: grad("#ffffff", "#7ab0ff 50%", "#1a3a9a"),
    rim: "#020308",
    side: ["#d82a3a", "#020308"],
    split: ["rgb(80 140 255 / 0.55)", "rgb(255 255 255 / 0.4)"],
  },
  // Briciola: the tiny pastry chef, pink icing and sugar sprinkles.
  P315: {
    font: "bubble",
    fill: layers(dots("rgb(255 255 255 / 0.7)", 0.12), grad("#fff0f6", "#ff8ac0 50%", "#a03a6a")),
    rim: "#080306",
    side: ["#e0b060", "#080306"],
    depth: 6,
  },
  // Recapito: the teleporting postman, navy and post yellow.
  P316: {
    font: "slab",
    fill: layers(stripes("rgb(255 220 40 / 0.5)", 90, 0.05), grad("#e8eeff", "#3a5ad0 50%", "#0a1a5a")),
    rim: "#020308",
    side: ["#ffd02a", "#020308"],
    split: ["rgb(255 220 40 / 0.35)", "rgb(80 120 255 / 0.3)"],
  },
  // Trappola: the hunter of Segnati, olive drab and a wire net.
  P317: {
    font: "stencil",
    fill: layers(blueprint("rgb(20 30 10 / 0.5)"), grad("#f0f4e0", "#8a9a4a 50%", "#2a3410")),
    rim: "#030402",
    side: ["#a01a1a", "#030402"],
    depth: 11,
  },
  // Dardo: the javelin thrower, violet and steel points.
  P318: {
    font: "anton",
    fill: layers(claws("rgb(230 235 245 / 0.6)"), grad("#f6eaff", "#8a4ae0 50%", "#2a0a5a")),
    rim: "#040208",
    side: ["#b0b8c8", "#040208"],
    slant: 14,
  },
  // Ovazione: the sponsored wrestler, gold sequins under spotlights.
  P319: {
    font: "comic",
    fill: layers(stars("rgb(255 255 255 / 0.8)"), metal("#fffbe0", "#ffd24a", "#a0700a", "#c8901a", "#ffe08a")),
    rim: "#060402",
    side: ["#c81a2a", "#060402"],
    glow: "rgb(255 220 100 / 0.45)",
    depth: 12,
  },
  // Bolide: the straight-line charger, red leather and impact.
  P320: {
    font: "speed",
    fill: layers(stripes("rgb(0 0 0 / 0.4)", 100, 0.07), grad("#ffe8e8", "#e02a2a 50%", "#4a0606")),
    rim: "#050101",
    side: ["#1a1a1e", "#050101"],
    slant: 16,
    depth: 14,
  },
  // Bilico: the acrobat on the edge, teal and silver, letters tilting.
  P321: {
    font: "elegant",
    fill: grad("#eafffe", "#3ab0b8 50%", "#0a3a40"),
    rim: "#020506",
    side: ["#c0c8d0", "#020506"],
    jitter: [[6, -0.04], [-6, 0.04], [5, -0.03], [-5, 0.03]],
  },
  // Calco: the face thief, clay grey melting into a borrowed blue.
  P322: {
    font: "horror",
    fill: layers(drips("rgb(140 135 130 / 0.8)"), grad("#f0f0f2", "#9a9aa0 45%", "#2a3a8a")),
    rim: "#030304",
    side: ["#5a5a64", "#030304"],
    split: ["rgb(60 90 200 / 0.4)", "rgb(180 175 170 / 0.35)"],
  },
  // Fischio: the referee, black and white stripes and a silver whistle.
  P323: {
    font: "block",
    fill: layers(stripes("rgb(10 10 10 / 0.85)", 90, 0.09), grad("#ffffff", "#e8e8e8 50%", "#b0b0b0")),
    rim: "#000000",
    side: ["#c8c8d0", "#000000"],
    line: "#ff2a2a",
  },
  // Trucco: the street magician, midnight blue and a golden scarf.
  P324: {
    font: "elegant",
    fill: layers(stars("rgb(255 210 90 / 0.7)"), grad("#e8ecff", "#3a4ab0 50%", "#0a0e3a")),
    rim: "#02030a",
    side: ["#c8962a", "#02030a"],
    glow: "rgb(255 210 90 / 0.35)",
  },
  // Diretta: the streamer, pink and blue screen glow with scanlines.
  P325: {
    font: "pixel",
    fill: layers(scanlines("rgb(0 0 0 / 0.3)"), grad("#fff0fb", "#ff5ac0 45%", "#3a7aff")),
    rim: "#05020a",
    side: ["#1a2a7a", "#05020a"],
    split: ["rgb(255 60 180 / 0.45)", "rgb(60 140 255 / 0.45)"],
  },
  // Bussola: the relic hunter, sand canvas and a brass compass.
  P326: {
    font: "slab",
    fill: layers(blueprint("rgb(90 60 20 / 0.35)"), grad("#fff8ea", "#d8b070 50%", "#7a5a2a")),
    rim: "#060402",
    side: ["#b08a2a", "#060402"],
    depth: 10,
  },
  // Esca: the Segnati fisher, yellow oilskin and a glowing lure.
  P327: {
    font: "comic",
    fill: layers(waves("rgb(20 60 120 / 0.45)"), grad("#fffbe0", "#ffd02a 50%", "#8a6a0a")),
    rim: "#040302",
    side: ["#1a3a6a", "#040302"],
    glow: "rgb(255 190 60 / 0.45)",
  },
  // Brusio: the telephone operator, amber switchboard lights on dark green.
  P328: {
    font: "elegant",
    fill: layers(circuit("rgb(255 190 60 / 0.6)"), grad("#f0fff4", "#4a8a5a 50%", "#0a2a14")),
    rim: "#020402",
    side: ["#c8962a", "#020402"],
    glow: "rgb(255 200 90 / 0.35)",
    tracking: 0.03,
  },
  // Caleido: the glassmaker, the seven colours broken in facets.
  P329: {
    font: "myth",
    fill: layers(facets("rgb(255 255 255 / 0.45)", "transparent", "rgb(0 0 0 / 0.25)"), "linear-gradient(90deg, #ff4a4a, #ffa02a, #ffe14a, #4ad04a, #3ab0ff, #6a4aff, #c04aff)"),
    rim: "#030303",
    side: ["#e8e8f0", "#030303"],
    glow: "rgb(255 255 255 / 0.35)",
  },
  // Antidoto: the guard who switches Segni off, slate grey and dead sparks.
  P330: {
    font: "stencil",
    fill: layers(scanlines("rgb(0 0 0 / 0.25)"), grad("#f2f4f6", "#7a8490 50%", "#2a3038")),
    rim: "#020304",
    side: ["#d0b83a", "#020304"],
    depth: 12,
  },
  // Argano: the dock-worker, navy and safety yellow hazard stripes.
  P331: {
    font: "block",
    fill: layers(stripes("rgb(255 210 20 / 0.75)", 135, 0.09), grad("#e8eeff", "#2a3a7a 50%", "#0a1230")),
    rim: "#010205",
    side: ["#d8b010", "#010205"],
    depth: 16,
  },
  // Siero: the chemist turned brute, amber veins swelling.
  P332: {
    font: "horror",
    fill: layers(veins("rgb(255 170 30 / 0.85)"), grad("#fff4e0", "#c86a3a 50%", "#4a1a0a")),
    rim: "#050201",
    side: ["#ffb02a", "#050201"],
    glow: "rgb(255 160 40 / 0.4)",
    depth: 13,
  },
  // Varco: the rift preacher, violet tear in black.
  P333: {
    font: "gothic",
    fill: layers(vortex("rgb(160 60 255 / 0.4)", "transparent"), grad("#f6eaff", "#7a2ad0 50%", "#14041e")),
    rim: "#030105",
    side: ["#2a0a3a", "#030105"],
    glow: "rgb(170 80 255 / 0.45)",
  },
  // Pressa: the hydraulic exoskeleton, teal steel and black.
  P334: {
    font: "stencil",
    fill: layers(bricks("rgb(0 0 0 / 0.35)"), metal("#eafffe", "#4ab8b0", "#0a4a48", "#1a6a66", "#8ad8d0")),
    rim: "#000303",
    side: ["#ff8a2a", "#000303"],
    depth: 16,
    angle: 100,
  },
  // Seppia: the cuttlefish saboteur, shifting skin patterns.
  P335: {
    font: "horror",
    fill: layers(dots("rgb(255 120 60 / 0.6)", 0.2), grad("#f0e8ff", "#8a5aa0 50%", "#2a1a3a")),
    rim: "#030204",
    side: ["#c84a2a", "#030204"],
    split: ["rgb(255 120 60 / 0.35)", "rgb(120 90 200 / 0.35)"],
  },
  // Lattice: the rubber smuggler, stretched copper and green.
  P336: {
    font: "bubble",
    fill: grad("#f0fff0", "#3aa04a 45%", "#0a3a14"),
    rim: "#020502",
    side: ["#c87a3a", "#020502"],
    tracking: 0.08,
    depth: 8,
  },
  // Baricentro: the gravity collector, charcoal pressed down by gold.
  P337: {
    font: "slab",
    fill: grad("#fff8e0", "#c8a24a 30%", "#3a3a40 70%", "#141418"),
    rim: "#020202",
    side: ["#5a4a1a", "#020202"],
    depth: 16,
    angle: 90,
  },
  // Limatura: the scrap dealer who moves iron, rust and filings.
  P338: {
    font: "gothic",
    fill: layers(grain("rgb(30 20 10 / 0.5)"), metal("#ffeadc", "#c86a3a", "#5a2a10", "#7a3a18", "#e0a070")),
    rim: "#050201",
    side: ["#3a3a3e", "#050201"],
    depth: 11,
  },
  // Bianchetto: the eraser thief, white-out over black ink.
  P339: {
    font: "anton",
    fill: layers(drips("rgb(255 255 255 / 0.95)"), grad("#3a3a40", "#141418 60%", "#000000")),
    rim: "#000000",
    side: ["#e8e8e8", "#000000"],
    line: "#ffffff",
  },
  // Stoccata: the old fencing master, white jacket and a blue sash.
  P340: {
    font: "elegant",
    fill: layers(stripes("rgb(30 50 140 / 0.45)", 120, 0.04), grad("#ffffff", "#e8ecf4 50%", "#9aa4b8")),
    rim: "#02030a",
    side: ["#1a2a7a", "#02030a"],
    slant: 8,
    tracking: 0.04,
  },
  // Batiscafo: the diver of the abyss, brass helmet and deep blue light.
  P341: {
    font: "myth",
    fill: layers(waves("rgb(80 180 255 / 0.55)"), metal("#fff2dc", "#d8a24a", "#6a4a14", "#8a6020", "#e8c080")),
    rim: "#040302",
    side: ["#0a3a8a", "#040302"],
    glow: "rgb(80 170 255 / 0.4)",
    depth: 13,
  },
  // Galaverna: the priestess of the last cold, frost on grey-blue.
  P342: {
    font: "gothic",
    fill: layers(cracks("rgb(255 255 255 / 0.85)", "1.4em 0.7em"), grad("#ffffff", "#bcd8f0 50%", "#3a5a7a")),
    rim: "#020406",
    side: ["#8ab8e0", "#020406"],
    glow: "rgb(200 230 255 / 0.5)",
  },
  // Falla: the head of security, black with glowing cracks.
  P343: {
    font: "stencil",
    fill: layers(cracks("rgb(255 220 60 / 0.95)", "1.9em 0.9em"), grad("#5a5a62", "#26262c 50%", "#0a0a0c")),
    rim: "#000000",
    side: ["#c8a02a", "#000000"],
    depth: 13,
  },
  // Mora: the collector, plum and a chain of gold coins.
  P344: {
    font: "elegant",
    fill: layers(scales("rgb(255 210 90 / 0.6)"), grad("#fbeaf6", "#8a2a6a 50%", "#2a0620")),
    rim: "#050104",
    side: ["#d8a83a", "#050104"],
    line: "#ffd24a",
    depth: 10,
  },
  // Cintura: the arena champion, black and gold like a title belt.
  P345: {
    font: "anton",
    fill: layers(stars("rgb(255 240 180 / 0.7)"), metal("#fffbe8", "#ffd24a", "#8a6a0a", "#b8901a", "#ffe8a0")),
    rim: "#000000",
    side: ["#1a1a1e", "#000000"],
    glow: "rgb(255 210 80 / 0.4)",
    depth: 14,
  },
  // Rimonta: the old judo master, white jacket and a faded black belt.
  P346: {
    font: "slab",
    fill: grad("#ffffff", "#f0ece4 45%", "#a8a090"),
    rim: "#050403",
    side: ["#141414", "#050403"],
    angle: 225,
    depth: 12,
  },
  // Preavviso: the getaway driver, burgundy and the ghost of the next move.
  P347: {
    font: "speed",
    fill: grad("#fff0f0", "#b02a3a 50%", "#3a0610"),
    rim: "#040102",
    side: ["#5a0a14", "#040102"],
    split: ["rgb(255 80 100 / 0.15)", "rgb(255 200 210 / 0.5)"],
    slant: 10,
  },
  // Boato: the shockwave tram driver, green uniform cracked with white light.
  P348: {
    font: "block",
    fill: layers(cracks("rgb(255 250 220 / 0.95)", "2em 1em"), grad("#eafff0", "#3a6a4a 50%", "#0a1e12")),
    rim: "#010302",
    side: ["#c8a23a", "#010302"],
    glow: "rgb(255 245 200 / 0.55)",
    depth: 18,
  },
  // Favilla: the firefighter rebuilt from embers, charcoal and reflective yellow.
  P349: {
    font: "anton",
    fill: layers(cracks("rgb(255 130 30 / 0.95)", "1.7em 0.85em"), grad("#d8d8dc", "#4a4a52 50%", "#141416")),
    rim: "#020202",
    side: ["#e0c020", "#020202"],
    glow: "rgb(255 120 30 / 0.5)",
    depth: 13,
  },
  // Prelievo: the thief of Segni, lab white with stolen colours under the skin.
  P350: {
    font: "elegant",
    fill: layers(veins("rgb(255 60 200 / 0.6)"), veins("rgb(60 220 255 / 0.5)"), grad("#ffffff", "#e8e8ee 50%", "#9a9aa8")),
    rim: "#020203",
    side: ["#5a1a5a", "#020203"],
    glow: "rgb(220 120 255 / 0.4)",
  },
  // Controluce: the woman in negative, black letters with a white glow.
  P351: {
    font: "myth",
    fill: grad("#000000", "#1a1a1e 50%", "#3a3a40"),
    rim: "#ffffff",
    side: ["#e8e8f0", "#ffffff"],
    glow: "rgb(255 255 255 / 0.6)",
    line: "#ffffff",
  },
  // The Nuove leve (P352-P411): the people the volcano's heat has just marked.
  // Radice: the cloister gardener, green letters wrapped in brambles.
  P352: {
    font: "myth",
    fill: layers(veins("rgb(120 70 30 / 0.75)"), grad("#d8f0a0", "#5a9a3a 50%", "#2a4a1a")),
    rim: "#0a1206",
    side: ["#3a2a14", "#0a1206"],
    depth: 7,
  },
  // Fionda: the slingshot boy, red-hot pellets on cheap orange.
  P353: {
    font: "comic",
    fill: layers(dots("rgb(255 240 120 / 0.7)", 0.2), grad("#fff0d0", "#ff7a1a 50%", "#a8300a")),
    rim: "#140602",
    side: ["#6a1e06", "#140602"],
    slant: 6,
  },
  // Impasto: the baker, soft risen dough dusted with flour.
  P354: {
    font: "bubble",
    fill: layers(grain("rgb(255 255 255 / 0.35)"), grad("#fffaf0", "#f0d8a8 55%", "#c89a5a")),
    rim: "#3a2410",
    side: ["#a87840", "#3a2410"],
    depth: 10,
  },
  // Botto: the firework runner, stars bursting on midnight blue.
  P355: {
    font: "block",
    fill: layers(stars("rgb(255 220 60 / 0.9)"), grad("#4a3aa8", "#1a1a5a 55%", "#0a0a2a")),
    rim: "#ff3a8a",
    side: ["#1a0a3a", "#050210"],
    glow: "rgb(255 200 60 / 0.45)",
  },
  // Diapason: the blind piano tuner, rings of sound on dark green.
  P356: {
    font: "elegant",
    fill: layers(waves("rgb(255 80 170 / 0.55)"), grad("#e8f4ec", "#7aa890 50%", "#1e4a34")),
    rim: "#04100a",
    side: ["#163a28", "#04100a"],
    tracking: 0.03,
  },
  // Idrante: the hydrant rider, a jet of water in fireman's red.
  P357: {
    font: "anton",
    fill: layers(waves("rgb(255 255 255 / 0.6)"), grad("#d8f6ff", "#38b0e8 50%", "#0a4a8a")),
    rim: "#020a14",
    side: ["#a81a1a", "#200404"],
    slant: 5,
    depth: 9,
  },
  // Calce: the mason, grey mortar between the bricks.
  P358: {
    font: "stencil",
    fill: layers(bricks("rgb(70 70 74 / 0.7)"), grad("#f4f2ec", "#c8c4b8 50%", "#8a867a")),
    rim: "#121210",
    side: ["#5a5650", "#121210"],
  },
  // Pinza: the crane operator, hazard yellow and black on steel.
  P359: {
    font: "stencil",
    fill: layers(stripes("rgb(20 20 20 / 0.8)", 135, 0.1), grad("#fff6a0", "#f0c814 50%", "#b08a04")),
    rim: "#0a0802",
    side: ["#4a4a50", "#0a0a0c"],
    depth: 10,
  },
  // Mirino: the guard with the lens eye, a red beam across brass.
  P360: {
    font: "scifi",
    fill: layers(scanlines("rgb(255 30 30 / 0.55)"), metal("#fff0c8", "#d8a848", "#8a5a18", "#6a4410", "#2a1a06")),
    rim: "#100402",
    side: ["#7a1010", "#100402"],
    glow: "rgb(255 40 40 / 0.4)",
  },
  // Miasma: the plant worker, violet gas leaking from the letters.
  P361: {
    font: "horror",
    fill: layers(drips("rgb(190 120 255 / 0.7)"), grad("#efe0ff", "#9a5ae0 50%", "#3a145a")),
    rim: "#0c0414",
    side: ["#2a2a2e", "#08080a"],
    glow: "rgb(170 90 255 / 0.5)",
  },
  // Pupazzo: the ventriloquist's dummy, mustard wood with painted seams.
  P362: {
    font: "comic",
    fill: layers(stitches("rgb(90 40 10 / 0.7)"), grad("#fff2b0", "#d8a82a 50%", "#8a5a10")),
    rim: "#1a0c02",
    side: ["#7a1a2a", "#1a0406"],
    jitter: [[-4, 0], [3, -0.03], [-2, 0.02], [4, 0]],
  },
  // Fondale: the scene painter, wet paint running off the canvas.
  P363: {
    font: "bubble",
    fill: layers(drips("rgb(255 70 140 / 0.75)"), grad("#ffe9a0", "#40c0d8 50%", "#2a5aa8")),
    rim: "#0a0a18",
    side: ["#e85a1a", "#2a0a02"],
    slant: -4,
  },
  // Sagoma: the shadow-puppet player, black shapes in a spotlight.
  P364: {
    font: "myth",
    fill: grad("#2a2a30", "#0a0a0e 50%", "#000000"),
    rim: "#fff2c0",
    side: ["#5a4a20", "#0a0804"],
    glow: "rgb(255 236 170 / 0.55)",
  },
  // Polvere: the Ruocco cousin who turns into building dust.
  P365: {
    font: "block",
    fill: layers(grain("rgb(255 255 255 / 0.45)"), grad("#f4f0e8", "#b8b0a0 50%", "#6a645a")),
    rim: "#1a1814",
    side: ["#8a8478", "#1a1814"],
    split: ["rgb(220 214 200 / 0.45)", "rgb(160 150 136 / 0.45)"],
    haze: true,
  },
  // Scheggia: the youngest Ruocco, a ring of glass shards.
  P366: {
    font: "scifi",
    fill: facets("#f0fbff", "#9adcf0", "#2a6a8a"),
    rim: "#02080c",
    side: ["#a8203a", "#18040a"],
    line: "#ffffff",
  },
  // Timbro: the Agenzia clerk, red stamp ink on official paper.
  P367: {
    font: "slab",
    fill: layers(dots("rgb(200 20 30 / 0.45)", 0.12), grad("#fffaf0", "#f0e4c8 50%", "#c8b48a")),
    rim: "#a8101a",
    side: ["#c8a050", "#3a2a0a"],
  },
  // Arnia: the beekeeper, honeycomb and buzzing gold.
  P368: {
    font: "bubble",
    fill: layers(honeycomb("rgb(120 70 0 / 0.55)"), grad("#fff8c0", "#ffc020 50%", "#c07a00")),
    rim: "#140a00",
    side: ["#2a1a04", "#0a0600"],
    jitter: [[2, 0], [-2, -0.02], [3, 0.02]],
  },
  // Fatuo: the tomb keeper, pale blue flame that wanders.
  P369: {
    font: "gothic",
    fill: grad("#f0ffff", "#80e8ff 45%", "#1a7aa8"),
    rim: "#02121a",
    side: ["#0a3a5a", "#020a12"],
    glow: "rgb(120 230 255 / 0.65)",
  },
  // Campana: the bell ringer, bronze struck by lightning.
  P370: {
    font: "myth",
    fill: layers(zigzag("rgb(200 240 255 / 0.85)"), metal("#ffe8b0", "#c88a3a", "#7a4a14", "#5a3410", "#201004")),
    rim: "#120802",
    side: ["#5a3410", "#120802"],
    depth: 9,
  },
  // Treccia: the hairdresser, black and silver braids.
  P371: {
    font: "elegant",
    fill: layers(stripes("rgb(220 220 230 / 0.7)", 60, 0.06), grad("#4a4a54", "#1a1a20 50%", "#000000")),
    rim: "#e0e0ea",
    side: ["#7a1a5a", "#14040e"],
  },
  // Corallo: the diver of coral, pink scales over sea blue.
  P372: {
    font: "bubble",
    fill: layers(scales("rgb(255 255 255 / 0.45)"), grad("#ffd8d0", "#ff6a5a 50%", "#b02a3a")),
    rim: "#0a1420",
    side: ["#0a4a6a", "#02121a"],
  },
  // Duna: the lifeguard of sand, letters running grain by grain.
  P373: {
    font: "anton",
    fill: layers(grain("rgb(120 80 20 / 0.45)"), grad("#fff4d0", "#e8c070 50%", "#a87a30")),
    rim: "#1a1004",
    side: ["#c83a2a", "#2a0804"],
    split: ["rgb(240 200 120 / 0.4)", "rgb(200 150 70 / 0.4)"],
  },
  // Spiraglio: the rescuer who walks through walls, half in and half out.
  P374: {
    font: "anton",
    fill: grad("#e8fbff", "#5ad8f0 50%", "#1a6a9a"),
    rim: "#04121c",
    side: ["#6a6a72", "#141418"],
    split: ["rgb(90 216 240 / 0.45)", "rgb(255 90 60 / 0.4)"],
    haze: true,
  },
  // Balsamo: the Nucleo's doctor, golden hands on a white coat.
  P375: {
    font: "elegant",
    fill: grad("#ffffff", "#f8f4ea 50%", "#d8d0bc"),
    rim: "#c8961a",
    side: ["#e8b030", "#5a3a04"],
    glow: "rgb(255 210 80 / 0.6)",
  },
  // Spugna: the lineworker who soaks up power, current in high-vis orange.
  P376: {
    font: "block",
    fill: layers(circuit("rgb(120 230 255 / 0.8)"), grad("#ffe0b0", "#ff8a1a 50%", "#b04a04")),
    rim: "#140802",
    side: ["#2a3a5a", "#060a14"],
    glow: "rgb(120 220 255 / 0.35)",
  },
  // Colata: the founder of molten bronze.
  P377: {
    font: "slab",
    fill: layers(cracks("rgb(255 250 180 / 0.9)"), metal("#fff0a0", "#ffa020", "#c05a0a", "#8a3404", "#3a1002")),
    rim: "#180600",
    side: ["#6a3a14", "#140600"],
    glow: "rgb(255 150 40 / 0.5)",
  },
  // Mastice: the chemist, amber glue that will not let go.
  P378: {
    font: "bubble",
    fill: layers(drips("rgb(255 200 60 / 0.8)"), grad("#fff0c0", "#e0a030 50%", "#8a5a0a")),
    rim: "#1a0e02",
    side: ["#5a4a6a", "#100c14"],
    depth: 6,
  },
  // Mordente: the tanner whose hands rust steel.
  P379: {
    font: "stencil",
    fill: layers(cracks("rgb(60 24 8 / 0.75)"), grad("#f0b080", "#b8541e 50%", "#5a2408")),
    rim: "#140602",
    side: ["#3a2a20", "#0a0604"],
  },
  // Mimo: the mime, black and white stripes, not a word.
  P380: {
    font: "elegant",
    fill: layers(stripes("rgb(10 10 12 / 0.95)", 180, 0.1), "#ffffff"),
    rim: "#000000",
    side: ["#c8102a", "#2a0208"],
    jitter: [[-3, 0.02], [3, -0.02]],
  },
  // Copione: the prompter, lines of script on old paper.
  P381: {
    font: "myth",
    fill: layers(scanlines("rgb(60 40 20 / 0.4)"), grad("#fffbea", "#ecdcb0 50%", "#b89a60")),
    rim: "#1a1206",
    side: ["#6a1a2a", "#14040a"],
    tracking: 0.02,
  },
  // Specchio: the actress of the mirror, silver cracked into shards.
  P382: {
    font: "elegant",
    fill: layers(cracks("rgb(255 255 255 / 0.8)", "1.6em 0.8em"), facets("#ffffff", "#c8d0e0", "#6a7488")),
    rim: "#0a0c12",
    side: ["#c8a040", "#2a1e04"],
    glow: "rgb(220 230 255 / 0.4)",
  },
  // Miccia: the blaster, a chain of bangs along a lit fuse.
  P383: {
    font: "comic",
    fill: layers(zigzag("rgb(255 255 200 / 0.9)"), grad("#fff4a0", "#ff5a1a 50%", "#8a1404")),
    rim: "#140400",
    side: ["#4a5a2a", "#0c1006"],
    slant: 8,
    depth: 9,
  },
  // Scavo: the miner who comes up through the asphalt.
  P384: {
    font: "stencil",
    fill: layers(grain("rgb(30 20 10 / 0.5)"), grad("#e8c890", "#9a6a3a 50%", "#4a2e14")),
    rim: "#0c0804",
    side: ["#2a2a2e", "#08080a"],
    depth: 11,
  },
  // Polizza: the bodyguard who walks out of a collapse, charcoal and steel.
  P385: {
    font: "slab",
    fill: metal("#f4f4f6", "#9a9aa4", "#5a5a64", "#3a3a42", "#14141a"),
    rim: "#000000",
    side: ["#2a2a32", "#000000"],
    depth: 12,
  },
  // Clausola: the lawyer, a glowing magenta ribbon of small print.
  P386: {
    font: "myth",
    fill: layers(stripes("rgb(255 80 180 / 0.65)", 160, 0.05), grad("#ffffff", "#e8e4f0 50%", "#a8a0b8")),
    rim: "#14061a",
    side: ["#2a1a3a", "#0a0610"],
    line: "#ff5ab4",
  },
  // Pizzica: the dancer, red skirt spinning with ribbons.
  P387: {
    font: "comic",
    fill: layers(vortex("rgb(255 220 80 / 0.55)", "rgb(255 255 255 / 0)"), grad("#ffd0d0", "#e81a3a 50%", "#7a0414")),
    rim: "#1a0204",
    side: ["#1a4a2a", "#041008"],
    jitter: [[-6, 0], [5, -0.04], [-3, 0.03], [6, 0]],
  },
  // Faldone: the archivist, a storm of folders and pages.
  P388: {
    font: "slab",
    fill: layers(blueprint("rgb(80 60 30 / 0.3)"), grad("#fff6e0", "#e0c890 50%", "#a8844a")),
    rim: "#1a1004",
    side: ["#3a5a3a", "#0a140a"],
    jitter: [[2, 0], [-2, 0.02], [1, -0.02]],
  },
  // Strobo: the DJ, strobing magenta and cyan on black.
  P389: {
    font: "pixel",
    fill: layers(scanlines("rgb(0 0 0 / 0.35)"), grad("#ffffff", "#ff3ac8 45%", "#5a0a6a")),
    rim: "#000000",
    side: ["#1a1a2a", "#000000"],
    split: ["rgb(255 40 200 / 0.6)", "rgb(40 230 255 / 0.6)"],
  },
  // Faglia: the seismologist holding the street shut, orange light in the cracks.
  P390: {
    font: "block",
    fill: layers(cracks("rgb(255 150 30 / 0.9)"), grad("#8a8a90", "#4a4a52 50%", "#1a1a20")),
    rim: "#ff8a1a",
    side: ["#c8102a", "#200206"],
  },
  // Cordata: the mountain rescuer, red rope and a steel carabiner.
  P391: {
    font: "anton",
    fill: layers(stitches("rgb(255 255 255 / 0.7)"), grad("#ffd8d0", "#d81a2a 50%", "#6a040e")),
    rim: "#0a0204",
    side: ["#8a8a94", "#1a1a1e"],
    tracking: 0.02,
  },
  // Protesi: the copper arm that throws heat.
  P392: {
    font: "stencil",
    fill: layers(circuit("rgb(60 30 10 / 0.6)"), metal("#ffe0c0", "#d88a4a", "#8a4a1a", "#6a3410", "#2a1004")),
    rim: "#140602",
    side: ["#4a5a2a", "#0e1206"],
    depth: 10,
  },
  // Rapace: the flyer of steel feathers.
  P393: {
    font: "speed",
    fill: layers(claws("rgb(30 34 40 / 0.6)"), metal("#ffffff", "#b8c0cc", "#6a7480", "#4a525c", "#1a1e24")),
    rim: "#060708",
    side: ["#e87a1a", "#2a1002"],
    slant: 12,
  },
  // Sipario: the stage manager, crimson velvet and gold fringe.
  P394: {
    font: "elegant",
    fill: layers(stripes("rgb(60 0 10 / 0.45)", 90, 0.07), grad("#ff8a9a", "#b0102a 50%", "#4a0410")),
    rim: "#e8c050",
    side: ["#a87a1a", "#2a1a02"],
  },
  // Brivido: the actor whose fears come out of his coat.
  P395: {
    font: "horror",
    fill: layers(drips("rgb(20 40 30 / 0.7)"), grad("#d8f0e0", "#5a8a6a 50%", "#1a2e22")),
    rim: "#020604",
    side: ["#3a145a", "#0a0414"],
    glow: "rgb(150 60 220 / 0.45)",
  },
  // Sgombero: the Ruocco mother, rubble floating in a magenta arc.
  P396: {
    font: "block",
    fill: layers(bricks("rgb(40 40 44 / 0.55)"), grad("#e0dcd4", "#8a8680 50%", "#4a4640")),
    rim: "#120c10",
    side: ["#3a5a8a", "#0a1220"],
    glow: "rgb(255 60 180 / 0.45)",
  },
  // Isobara: the weatherman, isobars and hail on a forecast map.
  P397: {
    font: "scifi",
    fill: layers(waves("rgb(255 255 255 / 0.65)"), grad("#d0ecff", "#3a8ae8 50%", "#0a2a6a")),
    rim: "#020814",
    side: ["#1a1a4a", "#04040e"],
    line: "#ffffff",
  },
  // Perizia: the investigator who sees through walls, a plan in glowing lines.
  P398: {
    font: "slab",
    fill: layers(blueprint("rgb(255 80 200 / 0.5)"), grad("#f0e8d8", "#c0a878 50%", "#7a6440")),
    rim: "#140e06",
    side: ["#5a3a1a", "#140a02"],
    glow: "rgb(255 80 200 / 0.3)",
  },
  // Mannaro: the shepherd turning into a wolf, grey fur and claw marks.
  P399: {
    font: "horror",
    fill: layers(claws("rgb(30 20 14 / 0.7)"), grad("#e8e4dc", "#9a948a 50%", "#4a443a")),
    rim: "#0a0806",
    side: ["#5a3a1e", "#140a04"],
    slant: 6,
  },
  // Lavagna: the schoolmistress, white chalk on a green board.
  P400: {
    font: "bubble",
    fill: layers(grain("rgb(255 255 255 / 0.3)"), grad("#ffffff", "#eef2ee 50%", "#c8d0c8")),
    rim: "#1a3a2a",
    side: ["#1e4a34", "#04120a"],
    line: "#ffffff",
  },
  // Pertica: the giant in hi-vis orange.
  P401: {
    font: "block",
    fill: layers(stripes("rgb(220 230 230 / 0.7)", 0, 0.08), grad("#ffd0a0", "#ff7a0a 50%", "#b04000")),
    rim: "#100600",
    side: ["#2a2a34", "#08080c"],
    depth: 14,
  },
  // Crogiolo: the old founder of Segni, a river of liquid light.
  P402: {
    font: "myth",
    fill: layers(waves("rgb(255 255 255 / 0.6)"), grad("#ffffff", "#ffe890 45%", "#e8a020")),
    rim: "#1a0e02",
    side: ["#4a2e1a", "#120a04"],
    glow: "rgb(255 220 120 / 0.6)",
  },
  // Pastore: the crib craftsman, magenta threads on painted wood.
  P403: {
    font: "elegant",
    fill: layers(veins("rgb(255 60 180 / 0.65)"), grad("#fff0e0", "#c88a5a 50%", "#6a3a1a")),
    rim: "#140804",
    side: ["#3a5a7a", "#0a1218"],
    line: "#ff3cb4",
  },
  // Comparsa: the extra with no face of her own, grey with stolen colours.
  P404: {
    font: "anton",
    fill: grad("#e0e0e4", "#9a9aa2 50%", "#5a5a62"),
    rim: "#101014",
    side: ["#3a3a44", "#0c0c10"],
    split: ["rgb(255 80 200 / 0.5)", "rgb(80 220 255 / 0.5)"],
  },
  // Mattone: the Ruocco father with the steel arm.
  P405: {
    font: "block",
    fill: layers(stripes("rgb(255 255 255 / 0.25)", 120, 0.05), metal("#ffffff", "#a8b0bc", "#5a6270", "#404854", "#14181e")),
    rim: "#05070a",
    side: ["#2a4a7a", "#060c18"],
    depth: 13,
  },
  // Rischio: the risk man, dark suit and the disaster already seen.
  P406: {
    font: "slab",
    fill: layers(scanlines("rgb(255 40 180 / 0.35)"), grad("#8a8a94", "#3a3a44 50%", "#14141a")),
    rim: "#ff2aa8",
    side: ["#1a1a22", "#000000"],
    glow: "rgb(255 40 170 / 0.35)",
  },
  // Malocchio: the old woman in black, a red thread and the evil eye.
  P407: {
    font: "gothic",
    fill: layers(stitches("rgb(220 20 40 / 0.75)"), grad("#3a3a40", "#141418 50%", "#000000")),
    rim: "#e81a2a",
    side: ["#4a040a", "#0a0002"],
  },
  // Basalto: the man of basalt with magma in his cracks, hot coals rising.
  P408: {
    font: "block",
    fill: layers(cracks("rgb(255 120 20 / 0.95)"), grad("#5a5a62", "#2a2a30 50%", "#0a0a0e")),
    rim: "#ff6a0a",
    side: ["#3a1a0a", "#0a0402"],
    glow: "rgb(255 110 20 / 0.55)",
    depth: 12,
  },
  // Ricambio: the brute of spare parts, sparks between the bolts.
  P409: {
    font: "stencil",
    fill: layers(circuit("rgb(255 60 200 / 0.75)"), metal("#e8eef4", "#9aa4b0", "#5a6470", "#3a424e", "#101418")),
    rim: "#00e0ff",
    side: ["#4a3a10", "#100c02"],
    split: ["rgb(255 60 200 / 0.4)", "rgb(40 220 255 / 0.4)"],
  },
  // Moviola: the grandmother who rewinds, film frames glitching.
  P410: {
    font: "pixel",
    fill: layers(blueprint("rgb(0 0 0 / 0.45)"), grad("#f4f0e8", "#b8b0a0 50%", "#3a3630")),
    rim: "#0a0a0a",
    side: ["#2a2a2e", "#000000"],
    split: ["rgb(255 40 180 / 0.65)", "rgb(40 230 255 / 0.65)"],
  },
  // Sonnambula: the sleeping girl's dream body, pale blue in a breathing aura.
  P411: {
    font: "elegant",
    fill: grad("#ffffff", "#c8e8ff 50%", "#7aa8e0"),
    rim: "#0a1a3a",
    side: ["#a8b8e8", "#1a2a5a"],
    glow: "rgb(180 220 255 / 0.7)",
  },
};

const FACTION_LOOK: Record<string, Pick<NameStyle, "fill" | "side">> = {
  heroes: { fill: grad("#ffffff", "#bdefff 60%", "#16c8ff"), side: ["#0f7fa6", "#062633"] },
  villains: { fill: grad("#ffffff", "#ffc2d4 60%", "#ff2e6c"), side: ["#a3123f", "#33040f"] },
  neutrals: { fill: grad("#ffffff", "#fff1c7 60%", "#ffd60a"), side: ["#a68a06", "#2e2602"] },
};

/** A character without a look of its own (a card added later) gets a 3D name in its faction's colors. */
function fallbackStyle(faction: string): NameStyle {
  return { font: "anton", rim: "#000000", ...(FACTION_LOOK[faction] ?? FACTION_LOOK.neutrals) };
}

export function nameStyle(card: { code?: string; faction: string }): NameStyle {
  return (card.code && STYLES[card.code]) || fallbackStyle(card.faction);
}

export const STYLED_CODES = Object.keys(STYLES);

// ---------- From a style to CSS ----------

function mix(from: string, to: string, amount: number): string {
  const channel = (hex: string, index: number) => parseInt(hex.slice(1 + index * 2, 3 + index * 2), 16);
  const value = [0, 1, 2].map((index) =>
    Math.round(channel(from, index) + (channel(to, index) - channel(from, index)) * amount),
  );
  return `#${value.map((part) => part.toString(16).padStart(2, "0")).join("")}`;
}

const em = (value: number) => `${Number(value.toFixed(3))}em`;

/** The extrusion, cast shadow, glow and ghosts, as one text-shadow (the first entry is drawn on top). */
export function nameShadow(style: NameStyle): string {
  const depth = style.depth ?? DEPTH;
  const radians = ((style.angle ?? 60) * Math.PI) / 180;
  const dx = Math.cos(radians) * STEP;
  const dy = Math.sin(radians) * STEP;
  const layers: string[] = [];
  if (style.split) {
    const blur = style.haze ? "0.07em" : "0";
    layers.push(`-0.13em 0 ${blur} ${style.split[0]}`, `0.13em 0 ${blur} ${style.split[1]}`);
  }
  for (let i = 1; i <= depth; i++) {
    layers.push(`${em(dx * i)} ${em(dy * i)} 0 ${mix(style.side[0], style.side[1], depth > 1 ? (i - 1) / (depth - 1) : 0)}`);
  }
  // The back edge closes the solid, then the shadow it casts.
  layers.push(`${em(dx * (depth + 1))} ${em(dy * (depth + 1))} 0 ${style.rim}`);
  layers.push(`${em(dx * (depth + 3))} ${em(dy * (depth + 3))} 0.1em rgb(0 0 0 / 0.75)`);
  if (style.glow) layers.push(`0 0 0.3em ${style.glow}`, `0 0 0.7em ${style.glow}`);
  return layers.join(", ");
}

// Capitals that are clearly narrower or wider than the average one.
const LETTER_WIDTH: Record<string, number> = { I: 0.45, J: 0.75, " ": 0.5, M: 1.25, W: 1.35 };

/** How many em the name takes: the font size is the space available divided by this. */
export function nameWidth(name: string, style: NameStyle): number {
  const font = NAME_FONTS[style.font];
  const letters = [...name.toUpperCase()].reduce((sum, letter) => sum + (LETTER_WIDTH[letter] ?? 1), 0);
  const lean = Math.tan(((style.slant ?? 0) * Math.PI) / 180) * 0.8;
  const extrusion = Math.abs(Math.cos(((style.angle ?? 60) * Math.PI) / 180)) * STEP * ((style.depth ?? DEPTH) + 1);
  const scale = font.mixedCase ? 0.88 : 1;
  // 0.2em of padding (see .card-name-face) and a little room for the outline.
  return letters * (font.advance * scale + (style.tracking ?? 0)) + 0.3 + lean + extrusion + (style.split ? 0.13 : 0);
}

export function nameCss(name: string, style: NameStyle): CSSProperties {
  const font = NAME_FONTS[style.font];
  return {
    "--nm-font": font.family,
    "--nm-case": font.mixedCase ? "none" : "uppercase",
    "--nm-fill": `${LIGHT}, ${style.fill}`,
    "--nm-rim": style.rim,
    "--nm-line": style.line ?? "transparent",
    "--nm-shadow": nameShadow(style),
    "--nm-width": Number(nameWidth(name, style).toFixed(3)),
    "--nm-slant": `${-(style.slant ?? 0)}deg`,
    "--nm-tracking": em(style.tracking ?? 0),
  } as CSSProperties;
}
