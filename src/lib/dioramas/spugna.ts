import { BoxGeometry, Color, CylinderGeometry, DodecahedronGeometry, type Mesh, type MeshBasicMaterial } from "three";
import { CYAN, ORANGE, YELLOW, cable, colorOf, crawl, octagonBase, zigzag, type Framing, type Kit, type Point } from "@/lib/diorama-kit";
import { figure } from "@/lib/diorama-figure";
import { floor, pole, volcanoBackdrop } from "@/lib/diorama-props";

/**
 * Spugna (P376): on the road under the volcano the Nucleo's lineworker, in her orange hi-vis
 * jacket and tool belt, stops a ball of lava with her crossed palms; the heat crawls up her arms
 * in sparks and lights her from inside, her eyes glowing. A snapped power line sparks on its pole
 * behind her. She never takes cover; her mate does, peeking over a cable drum in his hard hat.
 */
export function spugna(kit: Kit): Framing {
  const { add, box, cylinder, ball, decorate, tick, motes } = kit;
  const HIVIS = 0xff7a1a;
  const SILVER = 0xd0d4dc;
  const ROCK = 0x2a2228;
  const F = octagonBase(kit, 0x1f1d28);
  const G = floor(kit, F, 0.06, 0x2c2c36, 0x22222a, 0);
  volcanoBackdrop(kit, 1.1, -2.0, G, 0.1, 1.5);

  // The pole with its snapped line hanging down, the loose end spitting sparks on the asphalt.
  const PX = -1.35;
  const PZ = -1.15;
  pole(kit, PX, PZ, G, 0.15, 2.5, 0x4b3a30);
  [-0.32, 0, 0.32].forEach((dx, k) => cylinder(0.03, 0.04, 0.12, CYAN, PX + dx, G + 2.31, PZ, { delay: 0.25 + k * 0.03 }, 8));
  cable(kit, [[PX + 0.32, G + 2.38, PZ], [PX + 0.5, G + 1.4, PZ + 0.25], [PX + 0.75, G + 0.4, PZ + 0.45], [PX + 1.0, G + 0.03, PZ + 0.55]], 0.02, 0x23222b, 0.35);
  cable(kit, [[PX - 0.32, G + 2.38, PZ], [PX - 0.9, G + 2.1, PZ + 0.3]], 0.015, 0x23222b, 0.36);
  const lineEnd: Point = [PX + 1.0, G + 0.05, PZ + 0.55];
  const lineSparks = [0, 1].map((k) => zigzag(kit, crawl([lineEnd, [lineEnd[0] + (k ? 0.25 : -0.1), G + 0.35, lineEnd[2] + 0.2]], 3, 0.05, k), 0.02, k ? YELLOW : CYAN, 0.6));

  // Lava rocks smoking on the road.
  [
    [1.3, 0.9, 0.16],
    [0.6, 1.5, 0.11],
    [1.6, -0.1, 0.12],
    [-0.5, 1.4, 0.09],
  ].forEach(([x, z, r], k) => {
    const rock = add(new DodecahedronGeometry(r), ROCK, x, G - r * 0.3, z, { delay: 0.3 + k * 0.04, rotation: [k, k * 2, 0] });
    decorate(rock, new BoxGeometry(r * 1.2, 0.02, 0.02), ORANGE, [[0, r * 1.25, r * 0.6, 0.4]]);
  });

  // The cable drum, and her mate hiding behind it in his hard hat.
  const DX = -1.3;
  const DZ = 0.75;
  [-0.27, 0.27].forEach((d) => {
    const disc = add(new CylinderGeometry(0.52, 0.52, 0.06, 20).rotateZ(Math.PI / 2), 0x6b5442, DX + d * 0.88, G, DZ + d * 0.48, { delay: 0.4, rotation: [0, -0.5, 0] });
    decorate(disc, new CylinderGeometry(0.1, 0.1, 0.07, 10).rotateZ(Math.PI / 2), 0x3e3028, [[0, 0.52, 0]]);
  });
  add(new CylinderGeometry(0.4, 0.4, 0.5, 20).rotateZ(Math.PI / 2), 0x23222b, DX, G + 0.12, DZ, { delay: 0.44, rotation: [0, -0.5, 0] });
  const mate = figure(kit, {
    x: DX - 0.15,
    z: DZ - 0.45,
    y: G - 0.4,
    facing: 0.6,
    height: 2.2,
    skin: 0xe0b090,
    face: { mouth: "open", brows: "worried" },
    headwear: { kind: "hardhat", color: 0xf2efe8 },
    top: { kind: "jacket", color: HIVIS, accent: SILVER },
    bottom: { kind: "trousers", color: 0x2a2a34 },
    arms: [[-0.25, 1.48, 0.4], [0.25, 1.45, 0.4]],
    legs: "kneel",
    delay: 0.5,
  });
  void mate;

  // Spugna, feet planted wide, palms crossed against the lava; it lights her from inside.
  const FACING = 0.95;
  const worker = figure(kit, {
    x: -0.25,
    z: -0.05,
    y: G,
    facing: FACING,
    height: 2.25,
    skin: 0xc89068,
    hair: { style: "ponytail", color: 0x2a1e1c },
    face: { mouth: "frown", brows: "angry", eyes: YELLOW, glow: true },
    top: { kind: "jacket", color: HIVIS, accent: YELLOW },
    bottom: { kind: "trousers", color: 0x2a2a34 },
    shoes: 0x3a2a22,
    belt: 0x3a2a22,
    gloves: YELLOW,
    arms: [[0.12, 1.62, 0.62], [-0.08, 1.7, 0.66]],
    legs: "wide",
    delay: 0.9,
  });
  const torso = worker.parts[7];
  decorate(torso, new CylinderGeometry(0.36, 0.36, 0.06, 18).scale(1, 1, 0.72), SILVER, [[0, 0.18, 0]]);
  decorate(torso, new CylinderGeometry(0.38, 0.38, 0.06, 18).scale(1, 1, 0.72), SILVER, [[0, 0.44, 0]]);
  const core = (torso.children[2] as Mesh).material as MeshBasicMaterial;
  // Tool belt pouches and a hammer.
  [-0.3, 0.3, -0.05].forEach((x, k) => {
    const p = worker.at(x, 0.98, k === 2 ? -0.28 : 0.2);
    box(0.13, 0.17, 0.09, 0x5e4a3a, p[0], p[1], p[2], { delay: 1.3 + k * 0.03, rotation: [0, FACING, 0] });
  });
  // Reflective bands round her sleeves.
  worker.elbows.forEach((elbow, i) => {
    const hand = worker.hands[i];
    const at: Point = [(elbow[0] + hand[0]) / 2, (elbow[1] + hand[1]) / 2 - 0.02, (elbow[2] + hand[2]) / 2];
    ball(0.115, SILVER, at[0], at[1] - 0.06, at[2], { delay: 1.35, noInk: true });
  });

  // The lava ball against her palms, crusted, with a trail of drops behind it.
  const front = worker.at(0, 1.66, 1.05);
  const lava = ball(0.38, ORANGE, front[0], front[1] - 0.38, front[2], { delay: 1.4, flat: true });
  decorate(lava, new DodecahedronGeometry(0.12), ROCK, [
    [0.25, 0.55, 0.15],
    [-0.2, 0.2, 0.25],
    [0.1, 0.1, -0.3],
    [-0.15, 0.62, -0.2],
  ]);
  const heart = ball(0.22, YELLOW, front[0], front[1] - 0.22, front[2], { delay: 1.45, flat: true, noInk: true });
  [0.2, 0.14, 0.09].forEach((r, k) => ball(r, k ? ROCK : ORANGE, front[0] + 0.1 + k * 0.12, front[1] + 0.25 + k * 0.3 - r, front[2] - 0.55 - k * 0.42, { delay: 1.5 + k * 0.04, flat: k === 0 }));
  // The heat crawling into her: sparks from the ball up both arms to her chest.
  const chest = worker.at(0, 1.45, 0.2);
  const arcs = [0, 1, 2].map((k) => {
    const elbow = worker.elbows[k % 2];
    return zigzag(kit, crawl([front, elbow, chest], 4, 0.07, k * 1.7), 0.03, k === 1 ? 0xfff4c0 : YELLOW, 1.6 + k * 0.05);
  });
  motes(16, ORANGE, 0.03, [front[0] - 0.6, G + 0.2, front[2] - 0.6], [front[0] + 0.6, G + 2.4, front[2] + 0.6], 1.5);

  const hot = new Color(YELLOW);
  const warm = new Color(ORANGE);
  const white = new Color(0xfff4c0);
  tick((t) => {
    // The lava throbs and the heat flickers up her arms; her core pulses with what she takes in.
    const beat = (Math.sin(t * 5) + 1) / 2;
    colorOf(heart).lerpColors(hot, white, beat);
    lava.rotation.y = t * 0.8;
    core.color.lerpColors(warm, white, beat);
    arcs.forEach((arc, k) => arc.forEach((piece) => (piece.visible = Math.floor(t * 12 + k * 3) % 5 !== 0)));
    lineSparks.forEach((spark, k) => spark.forEach((piece) => (piece.visible = Math.floor(t * 9 + k * 4) % 6 < 3)));
  });

  return { width: 4.9, height: 4.4, lookY: 1.4 };
}
