import { BoxGeometry, Color, CylinderGeometry, ExtrudeGeometry, Shape, type Group } from "three";
import { CYAN, ORANGE, YELLOW, cable, colorOf, octagonBase, type Framing, type Kit, type Point } from "@/lib/diorama-kit";
import { figure } from "@/lib/diorama-figure";
import { barrel, facade, floor, orb, rubble } from "@/lib/diorama-props";

/** A comic-book blast: a ragged star of `spikes` points facing +z, centred on the origin. */
function burst(radius: number, spikes: number, seed: number, depth: number): ExtrudeGeometry {
  const shape = new Shape();
  for (let k = 0; k < spikes * 2; k++) {
    const a = (k / (spikes * 2)) * Math.PI * 2 + seed;
    const r = k % 2 ? radius * 0.52 : radius * (0.72 + (((k + seed * 3) * 7) % 4) * 0.1);
    if (k) shape.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    else shape.moveTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  shape.closePath();
  return new ExtrudeGeometry(shape, { depth, bevelEnabled: false }).translate(0, 0, -depth / 2);
}

/**
 * Miccia (P383): the Ruocco daughter, the family's blaster, sprints down a street of the Fosse at
 * night past a condemned tenement, its door taped shut by the eviction, and flings a fistful of
 * glowing bolts from her orange palm; behind her the ones she has already thrown go off in a
 * chain of orange blasts that runs right up to her heels. The price, no patience at all: the
 * plunger detonator and its reel of wire lie unused in the road, and the tip of her ponytail is
 * smoking.
 */
export function miccia(kit: Kit): Framing {
  const { add, box, cylinder, decorate, tick, motes } = kit;
  const KHAKI = 0x6b6440;
  const STEEL = 0xa8acb8;
  const WIRE = 0xb02a2a;
  const F = octagonBase(kit, 0x1c1a24);
  const G = floor(kit, F, 0.06, 0x2e2a36, 0x1e1a24, 0.3);

  // The street: the condemned tenement with its taped door, a drum and a heap of rubble.
  const wall = facade(kit, -0.1, -1.55, G, 0.1, { width: 2.8, height: 2.6, color: 0x4a2e44, windows: 4, floors: 2, door: true, lit: 0xffb060, shutters: 0x23505e });
  decorate(wall, new BoxGeometry(0.55, 0.05, 0.012), CYAN, [
    [0.35, 0.3, 0.165, 0.75],
    [0.35, 0.3, 0.165, -0.75],
  ]);
  barrel(kit, 1.45, -0.95, G, 0.3, 0x2f6f86);
  rubble(kit, -1.45, -0.75, G, 0.32, 6, 0.4);

  // The price: the detonator she never waits for, and its reel of wire.
  const plunger = box(0.36, 0.24, 0.24, 0x5e4a3a, -1.3, G, 1.0, { delay: 0.45, rotation: [0, 0.4, 0] });
  decorate(plunger, new BoxGeometry(0.2, 0.012, 0.012), 0x3e3028, [[0, 0.12, 0.122]]);
  cylinder(0.022, 0.022, 0.24, 0x8a8e98, -1.3, G + 0.24, 1.0, { delay: 0.5 }, 8);
  box(0.34, 0.05, 0.05, 0x23222b, -1.3, G + 0.48, 1.0, { delay: 0.52, rotation: [0, 0.4, 0] });
  cable(kit, [[-1.14, G + 0.06, 1.12], [-0.98, G + 0.02, 1.38], [-0.72, G + 0.03, 1.5]], 0.014, WIRE, 0.55);
  add(new CylinderGeometry(0.1, 0.1, 0.12, 14).rotateZ(Math.PI / 2), WIRE, -0.62, G, 1.5, { delay: 0.58, rotation: [0, 0.3, 0] });

  // Miccia, mid-sprint, throwing with her left hand; both palms glow.
  const runner = figure(kit, {
    x: 0.35,
    z: 0.45,
    y: G,
    facing: 0.55,
    height: 2.35,
    build: "slim",
    skin: 0xb07a52,
    hair: { style: "ponytail", color: 0x141012 },
    face: { mouth: "smirk", brows: "angry" },
    top: { kind: "jacket", color: KHAKI, accent: 0x4e4a30 },
    bottom: { kind: "trousers", color: 0x5a5436 },
    shoes: 0x2a2420,
    belt: 0x3a3424,
    arms: [
      [-0.45, 1.2, -0.45],
      [0.7, 1.75, 0.5],
    ],
    legs: "stride",
    delay: 0.8,
  });
  // Soot on one cheek; pockets stuffed with bolts.
  decorate(runner.headPart, new BoxGeometry(0.07, 0.04, 0.02), 0x4a4048, [[0.115, 0.215, 0.175]]);
  const torso = runner.parts[7];
  decorate(torso, new BoxGeometry(0.13, 0.12, 0.02), 0x5a5436, [
    [-0.13, 0.42, 0.205],
    [0.13, 0.42, 0.205],
  ]);
  decorate(torso, new CylinderGeometry(0.022, 0.022, 0.07, 6), STEEL, [
    [-0.16, 0.5, 0.2],
    [-0.11, 0.51, 0.2],
    [0.1, 0.5, 0.2],
    [0.15, 0.51, 0.2],
  ]);
  const glows = runner.hands.map((hand, i) => orb(kit, hand, 0.11, ORANGE, 1.4 + i * 0.05));
  const tip = runner.at(0, 1.77, -0.25);
  motes(5, 0x8a8090, 0.025, [tip[0] - 0.05, tip[1], tip[2] - 0.05], [tip[0] + 0.05, tip[1] + 0.55, tip[2] + 0.05], 1.6);

  // The bolts leaving her hand, glowing hot, fanning out ahead of her.
  const [, hand] = runner.hands;
  const bolts = [-0.45, -0.2, 0.05, 0.3, 0.55].map((spread, k) => {
    const bolt = add(new CylinderGeometry(0.075, 0.075, 0.065, 6), YELLOW, ...hand, { delay: 1.5 + k * 0.03, flat: true });
    decorate(bolt, new CylinderGeometry(0.032, 0.032, 0.22, 8), ORANGE, [[0, 0.17, 0]]);
    const angle = 0.65 + spread;
    const end: Point = [hand[0] + Math.sin(angle) * 1.05, hand[1] + 0.25 - (k % 2) * 0.35, hand[2] + Math.cos(angle) * 1.05];
    return { bolt, end, phase: k * 0.19 };
  });

  // The chain of blasts behind her, the newest at her heel.
  const SMOKE = new Color(0x4a3050);
  const HOT = new Color(YELLOW);
  const FIRE = new Color(ORANGE);
  const blasts = (
    [
      [-1.55, -0.55],
      [-1.05, -0.2],
      [-0.6, 0.05],
      [-0.15, 0.22],
    ] as const
  ).map(([x, z], k) => {
    // The star grows up from the ground; its yellow heart stays at its centre.
    const outer = burst(0.5, 9 + (k % 2), k * 0.7, 0.06);
    outer.computeBoundingBox();
    const lift = -(outer.boundingBox?.min.y ?? 0);
    const puff = add(outer, ORANGE, x, G, z, { delay: 1.6 + k * 0.06, flat: true, rotation: [0, 0.35, 0] });
    decorate(puff, burst(0.3, 7, k * 0.7 + 0.3, 0.02), YELLOW, [[0, lift, 0.045]]);
    const core = puff.children[puff.children.length - 1];
    return { puff, core, lift, sizes: puff.children.map((child) => child.scale.clone()), phase: 0.12 + (3 - k) * 0.22 };
  });
  // Speed lines behind her.
  (
    [
      [-0.55, 1.85, 0.05, 0.8],
      [-0.7, 1.45, 0.25, 0.6],
      [-0.45, 2.2, -0.05, 0.5],
    ] as const
  ).forEach(([x, y, z, length], i) => box(length, 0.022, 0.022, i === 1 ? CYAN : 0xff2e6c, x, G + y, z, { delay: 1.7 + i * 0.05, flat: true, noInk: true, rotation: [0, -0.55, 0] }));

  const rest = runner.parts.map((part) => part.position.y);
  const glowRest = glows.map((glow) => glow.position.y);
  const glowColor = (glow: Group, t: number) => colorOf(glow).lerpColors(FIRE, HOT, (Math.sin(t * 9) + 1) / 2);
  tick((t) => {
    const bounce = Math.abs(Math.sin(t * 6)) * 0.03;
    runner.parts.forEach((part, i) => (part.position.y = rest[i] + bounce));
    glows.forEach((glow, i) => {
      glow.position.y = glowRest[i] + bounce;
      glowColor(glow, t + i);
    });
    bolts.forEach(({ bolt, end, phase }) => {
      const u = (t * 0.7 + phase) % 1;
      bolt.position.set(hand[0] + (end[0] - hand[0]) * u, hand[1] + (end[1] - hand[1]) * u - u * u * 0.3, hand[2] + (end[2] - hand[2]) * u);
      bolt.rotation.set(t * 5 + phase * 9, t * 3, 0.6);
    });
    blasts.forEach(({ puff, core, lift, sizes, phase }) => {
      const p = (t * 0.55 + phase) % 1;
      const s = p < 0.12 ? 0.25 + (0.75 * p) / 0.12 : 1 - (0.45 * (p - 0.12)) / 0.88;
      puff.children.forEach((child, i) => child.scale.copy(sizes[i]).multiplyScalar(s));
      puff.position.y = G + p * 0.45;
      if (p < 0.12) colorOf(puff).lerpColors(HOT, FIRE, p / 0.12);
      else colorOf(puff).lerpColors(FIRE, SMOKE, (p - 0.12) / 0.88);
      core.visible = p < 0.45;
      core.scale.setScalar(Math.max(0.05, s * (1 - p / 0.45)));
      core.position.y = lift * s;
    });
  });

  return { width: 4.9, height: 4.4, lookY: 1.5 };
}
