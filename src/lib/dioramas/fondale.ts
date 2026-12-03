import { BoxGeometry, CircleGeometry, Color, CylinderGeometry, ExtrudeGeometry, type Group, Shape, ShapeGeometry, TorusGeometry } from "three";
import { CYAN, INK, MAGENTA, YELLOW, colorOf, limb, octagonBase, type Framing, type Kit, type Point } from "@/lib/diorama-kit";
import { figure } from "@/lib/diorama-figure";
import { floor } from "@/lib/diorama-props";

/** A flat outline through the points, extruded a little towards +z. */
function slab(points: [number, number][], depth: number): ExtrudeGeometry {
  const shape = new Shape();
  shape.moveTo(...points[0]);
  points.slice(1).forEach((p) => shape.lineTo(...p));
  shape.closePath();
  return new ExtrudeGeometry(shape, { depth, bevelEnabled: false });
}

/**
 * Fondale (P363): the Guitti's scene painter on their open-air stage has torn through her own
 * backdrop of a painted street, and out of the rip a painted tram comes rolling for real, its
 * headlight blazing, onto rails that were only paint a moment ago. Freckled, ponytail flying, in
 * paint-splattered blue dungarees over a striped top, she holds the torn flap open with one hand
 * and waves her big brush with the other: move. The price: no strength and no breath (she gasps
 * with her mouth open), and she can never pass unnoticed: a trail of bright paint footprints leads
 * straight to her.
 */
export function fondale(kit: Kit): Framing {
  const { add, box, cylinder, ball, decorate, tick, motes } = kit;
  const WOOD = 0x5e4a3a;
  const SKY = 0x3a3466;
  const BLUE = 0x2f4f8a;
  const NAVY = 0x1c2448;
  const TRAM = 0xf0a020;
  const CREAM = 0xd8ccb0;
  const F = octagonBase(kit, 0x1d1b28);
  const G = floor(kit, F, 0.06, 0x3a2e2a, 0x261e1a, 0.3);

  // The backdrop: battens, braces, and the painted canvas torn open in the middle.
  [-1.74, 1.74].forEach((x, i) => {
    box(0.08, 2.85, 0.08, WOOD, x, G, -1.29, { delay: 0.1 + i * 0.03 });
    limb(kit, [x, G + 1.5, -1.3], [x * 0.92, G, -1.62], 0.035, 0.035, WOOD, { delay: 0.14 });
    box(0.22, 0.14, 0.2, 0x6b5a48, x * 0.92, G, -1.62, { delay: 0.18 });
  });
  box(3.56, 0.08, 0.08, WOOD, 0, G + 2.72, -1.29, { delay: 0.16 });
  const tear: [number, number][] = [
    [-1.7, 0], [-0.45, 0], [-0.38, 0.3], [-0.5, 0.6], [-0.36, 0.9], [-0.48, 1.2], [-0.3, 1.5], [-0.1, 1.62], [0.1, 1.85], [0.3, 1.68], [0.5, 1.9],
    [0.7, 1.7], [0.9, 1.8], [1.05, 1.5], [0.98, 1.2], [1.12, 0.9], [1.0, 0.6], [1.15, 0.3], [1.08, 0], [1.7, 0], [1.7, 2.7], [-1.7, 2.7],
  ];
  const canvas = add(slab(tear, 0.04), SKY, 0, G, -1.25, { delay: 0.2, ink: 1.01 });
  const front = 0.042;
  // Painted houses (no lettering), lit windows, a dome and the volcano above the rip.
  [
    [-1.42, 0.5, 1.9, 0x1f7f9c],
    [-0.8, 0.55, 2.2, 0x8a2a5a],
    [1.42, 0.45, 2.0, 0x2a5a9a],
  ].forEach(([x, w, h, color]) => {
    decorate(canvas, new BoxGeometry(w, h, 0.004), color, [[x, h / 2, front]]);
    const panes: Point[] = [];
    for (let r = 0; r < Math.floor(h / 0.4); r++) for (const dx of [-w / 4, w / 4]) if ((r + Math.round(dx * 10)) % 3 !== 1) panes.push([x + dx, 0.45 + r * 0.4, front + 0.004]);
    decorate(canvas, new BoxGeometry(0.09, 0.13, 0.004), YELLOW, panes);
  });
  decorate(canvas, new CircleGeometry(0.28, 16, 0, Math.PI), 0x2a8a9a, [[0.4, 2.2, front]]);
  decorate(canvas, new BoxGeometry(0.5, 0.2, 0.004), 0x2a8a9a, [[0.4, 2.1, front]]);
  const peak = new Shape();
  peak.moveTo(-0.5, 0);
  peak.lineTo(-0.08, 0.42);
  peak.lineTo(0.08, 0.42);
  peak.lineTo(0.5, 0);
  decorate(canvas, new ShapeGeometry(peak), 0x6a2a5a, [[-0.35, 2.12, front - 0.001]]);
  decorate(canvas, new BoxGeometry(0.16, 0.04, 0.004), 0xff8a00, [[-0.35, 2.54, front]]);
  decorate(canvas, new BoxGeometry(3.4, 0.015, 0.004), INK, [[0, 2.45, front + 0.003]]);

  // The flap she tore, swung out towards us: painted on the front, raw canvas behind.
  const flap = add(
    slab([[0, 0.35], [-0.25, 0.45], [-0.5, 0.38], [-0.75, 0.55], [-0.62, 0.8], [-0.78, 1.05], [-0.6, 1.3], [-0.7, 1.55], [-0.35, 1.5], [0, 1.62]], 0.03),
    0x8a2a5a,
    -0.42,
    G + 0.35,
    -1.22,
    { delay: 0.3, rotation: [0, 1.2, 0], ink: 1.02 },
  );
  decorate(flap, new BoxGeometry(0.1, 0.14, 0.004), YELLOW, [[-0.2, 0.4, 0.032], [-0.45, 0.8, 0.032]]);
  decorate(flap, new BoxGeometry(0.5, 0.9, 0.004), CREAM, [[-0.33, 0.6, -0.003]]);

  // Rails and sleepers, running out of the backdrop to our feet.
  const X = 0.4;
  for (let z = -0.95; z < 1.7; z += 0.36) box(0.95, 0.03, 0.12, 0x2a2026, X, G, z, { delay: 0.35, noInk: true });
  [-0.35, 0.35].forEach((dx) => box(0.05, 0.05, 2.9, 0x8a93a3, X + dx, G + 0.02, 0.25, { delay: 0.38 }));

  // The tram, half paint, half real.
  const tram: Group[] = [];
  const body = box(1.15, 1.05, 1.7, TRAM, X, G + 0.2, -0.45, { delay: 0.5 });
  decorate(body, new BoxGeometry(0.42, 0.36, 0.01), 0x2a8aa8, [[-0.25, 0.72, 0.855], [0.25, 0.72, 0.855]]);
  decorate(body, new BoxGeometry(0.01, 0.34, 0.3), 0x2a8aa8, [0.55, 0.15, -0.25, -0.65].map((z) => [0.578, 0.72, z] as Point));
  decorate(body, new BoxGeometry(1.16, 0.1, 0.01), MAGENTA, [[0, 0.46, 0.856]]);
  decorate(body, new BoxGeometry(0.01, 0.1, 1.7), MAGENTA, [[0.579, 0.46, 0]]);
  decorate(body, new BoxGeometry(0.01, 0.06, 0.06), MAGENTA, [[0.58, 0.25, -0.5], [0.58, 0.85, -0.7]]);
  decorate(body, new BoxGeometry(0.01, 0.05, 0.05), CYAN, [[0.58, 0.32, -0.62]]);
  tram.push(
    body,
    box(1.2, 0.08, 1.74, CREAM, X, G + 1.25, -0.45, { delay: 0.55 }),
    add(new CylinderGeometry(0.58, 0.58, 1.7, 16, 1, false, Math.PI / 2, Math.PI).rotateX(Math.PI / 2).scale(1, 0.3, 1), CREAM, X, G + 1.33, -0.45, { delay: 0.58 }),
    box(1.22, 0.08, 0.1, 0x23222b, X, G + 0.16, 0.42, { delay: 0.6 }),
    add(new CylinderGeometry(0.13, 0.13, 0.04, 16).rotateX(Math.PI / 2), 0x23222b, X, G + 0.27, 0.42, { delay: 0.62 }),
    limb(kit, [X + 0.1, G + 1.45, -0.6], [X + 0.1, G + 2.38, -1.16], 0.02, 0.02, 0x23222b, { delay: 0.66 }),
  );
  const headlight = add(new CylinderGeometry(0.1, 0.1, 0.04, 16).rotateX(Math.PI / 2), YELLOW, X, G + 0.3, 0.45, { delay: 0.64, flat: true, noInk: true });
  tram.push(headlight);
  [-0.1, -0.85].forEach((z) =>
    [-0.35, 0.35].forEach((dx) => tram.push(add(new CylinderGeometry(0.11, 0.11, 0.06, 12).rotateZ(Math.PI / 2), 0x23222b, X + dx, G + 0.03, z, { delay: 0.5 }))),
  );
  const tramRest = tram.map((part) => part.position.z);

  // Her paint footprints across the stage, and the pot she kicked over.
  const step = new CylinderGeometry(0.06, 0.06, 0.006, 10).scale(1, 1, 1.7);
  const prints = [1.75, 1.25, 1.45, 1.15, 1.15, 0.95, 0.85, 0.88, 0.5, 0.72, 0.2, 0.68, -0.15, 0.5, -0.45, 0.42, -0.75, 0.2];
  Array.from({ length: prints.length / 2 }, (_, i) => [prints[i * 2], prints[i * 2 + 1]]).forEach(([x, z], i) => add(step.clone(), [MAGENTA, CYAN, YELLOW][i % 3], x + (i % 2 ? 0.07 : -0.07), G + 0.05, z, { delay: 0.7 + i * 0.03, flat: true, noInk: true, rotation: [0, 1.1, 0] }));
  add(new CylinderGeometry(0.12, 0.1, 0.22, 12).rotateZ(Math.PI / 2), 0x8a93a3, -1.55, G, 0.75, { delay: 0.75, rotation: [0, 0.5, 0] });
  add(new CylinderGeometry(0.3, 0.3, 0.006, 16).scale(1, 1, 0.6), MAGENTA, -1.25, G + 0.005, 0.95, { delay: 0.78, flat: true, noInk: true, rotation: [0, 0.4, 0] });

  // Fondale, holding the flap open with her left hand, her brush up in the right.
  const H = 2.3;
  const u = H / 2.4;
  const painter = figure(kit, {
    x: -1.2,
    z: -0.2,
    y: G,
    facing: 0.5,
    height: H,
    build: "slim",
    skin: 0xf2cdb0,
    hair: { style: "ponytail", color: 0xb0482a },
    face: { mouth: "open", brows: "angry" },
    top: { kind: "shirt", color: 0xe8e0d0 },
    bottom: { kind: "trousers", color: BLUE },
    shoes: 0x3a2a22,
    belt: 0x6a4428,
    arms: [
      [-0.6, 2.05, 0.4],
      [0.75, 1.75, -0.2],
    ],
    legs: "stride",
    delay: 0.9,
  });
  const P = painter.parts;
  const RH = painter.headRadius;
  decorate(painter.headPart, new BoxGeometry(0.014, 0.014, 0.01), 0xc07850, [-0.13, -0.1, -0.06, 0.06, 0.1, 0.13].map((x, i) => [x, RH * 1.06 - 0.03 - (i % 2) * 0.025, 0.18] as Point));
  // Stripes round her sleeves and chest, the bib and straps of the dungarees, paint everywhere.
  const dist = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  [-1, 1].forEach((side, i) => {
    const shoulder = painter.at(side * 0.34 * u, 1.72 * u, 0);
    const upper = dist(shoulder, painter.elbows[i]);
    const fore = dist(painter.elbows[i], painter.hands[i]);
    decorate(P[10 + i * 5], new TorusGeometry(0.095, 0.017, 6, 14).rotateX(Math.PI / 2), NAVY, [0.3, 0.6, 0.9].map((k) => [0, upper * k, 0] as Point));
    decorate(P[11 + i * 5], new TorusGeometry(0.084, 0.016, 6, 14).rotateX(Math.PI / 2), NAVY, [0.2, 0.45, 0.7].map((k) => [0, fore * k, 0] as Point));
  });
  [0.44, 0.54, 0.64].forEach((y) => {
    const r = (0.25 + (0.05 * y) / 0.7) * u + 0.004;
    decorate(P[7], new TorusGeometry(r, 0.018, 6, 20).rotateX(Math.PI / 2).scale(1, 1, 0.72), NAVY, [[0, y * u, 0]]);
  });
  decorate(P[7], new BoxGeometry(0.3 * u, 0.32 * u, 0.03), BLUE, [[0, 0.22 * u, 0.205 * u]]);
  decorate(P[7], new BoxGeometry(0.05 * u, 0.32 * u, 0.03), BLUE, [-0.1, 0.1].map((x) => [x * u, 0.52 * u, 0.215 * u] as Point));
  const splash = new BoxGeometry(0.04, 0.04, 0.012);
  [MAGENTA, YELLOW, CYAN].forEach((color, k) => {
    decorate(P[7], splash, color, [[(k - 1) * 0.07, (0.12 + k * 0.08) * u, 0.225 * u]]);
    [0, 1, 3, 4].forEach((leg) => decorate(P[leg], splash, color, [[k % 2 ? 0.08 : -0.08, 0.12 + k * 0.12 + leg * 0.02, k === 1 ? 0.07 : 0.04]]));
  });
  // Brushes in her belt, and the big one in her hand.
  [-0.06, 0, 0.06].forEach((dx, k) => {
    const p = painter.at(-0.2 * u + dx, 1.0 * u, 0.14 * u);
    cylinder(0.014, 0.014, 0.3, 0x6b5442, p[0], p[1], p[2], { delay: 1.5 + k * 0.03, rotation: [0.15, 0, dx * 3] });
    ball(0.03, [MAGENTA, CYAN, YELLOW][k], p[0] + dx * 0.45, p[1] + 0.28, p[2] + 0.04, { delay: 1.55 + k * 0.03 });
  });
  const hand = painter.hands[0];
  const tip: Point = [hand[0] - 0.12, hand[1] + 0.42, hand[2] + 0.12];
  limb(kit, [hand[0] + 0.03, hand[1] - 0.18, hand[2] - 0.03], tip, 0.03, 0.028, 0x6b5442, { delay: 1.5 });
  limb(kit, tip, [tip[0] - 0.04, tip[1] + 0.18, tip[2] + 0.04], 0.06, 0.075, CREAM, { delay: 1.55 });
  ball(0.075, MAGENTA, tip[0] - 0.045, tip[1] + 0.13, tip[2] + 0.045, { delay: 1.6 });

  motes(12, MAGENTA, 0.03, [-0.4, G + 0.3, -1.15], [1.1, G + 1.9, -0.7], 1.3);
  const lightFrom = new Color(YELLOW);
  const lightTo = new Color(0xffffff);
  tick((t) => {
    // The tram nudges out of the rip and settles back; its headlight throbs.
    const push = (1 - Math.cos(t * 1.7)) * 0.07;
    tram.forEach((part, i) => (part.position.z = tramRest[i] + push));
    colorOf(headlight).lerpColors(lightFrom, lightTo, (Math.sin(t * 6) + 1) / 2);
    flap.rotation.y = 1.2 + Math.sin(t * 1.3) * 0.04;
  });

  return { width: 4.9, height: 4.4, lookY: 1.5 };
}
