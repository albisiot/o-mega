import { BoxGeometry, ConeGeometry, CylinderGeometry, TorusGeometry, type Group } from "three";
import { MAGENTA, YELLOW, aim, octagonBase, type Framing, type Kit, type Point } from "@/lib/diorama-kit";
import { figure } from "@/lib/diorama-figure";
import { floor, lamp, table } from "@/lib/diorama-props";

/**
 * Pastore (P403): in his nativity workshop the old craftsman in a flat cap, white moustache and
 * buttoned cardigan sits bent over his bench and works the threads of light that run from his
 * fingers: the clay figurines on the bench, shepherd, sheep and holy family, and through the
 * open window two guards in the street, all hop through the same three moves, the ones he leaves
 * them. Shelves of figurines behind him, a work lamp on the bench. The price: the hands are quick,
 * the body is not, so he works sitting down, his walking stick hung on the front of the bench.
 */
export function pastore(kit: Kit): Framing {
  const { add, box, cylinder, ball, decorate, tick } = kit;
  const WOOD = 0x5e4a3a;
  const WALL = 0x3a3050;
  const CLAY = 0xc08a64;
  const F = octagonBase(kit, 0x221c24);
  const G = floor(kit, F, 0.06, 0x4a3430, 0x30221f, 0.4);

  /** A clay figurine: a robe, a head, a colour; returns its parts and the top of its head. */
  const figurine = (x: number, z: number, y: number, robe: number, height: number, delay: number): { parts: Group[]; top: Point } => {
    const body = cylinder(height * 0.16, height * 0.32, height * 0.75, robe, x, y, z, { delay }, 10);
    const head = ball(height * 0.14, CLAY, x, y + height * 0.72, z, { delay: delay + 0.03 });
    return { parts: [body, head], top: [x, y + height, z] };
  };

  // The back wall with shelves of finished figurines.
  const wall = box(1.8, 2.7, 0.14, WALL, -0.85, G, -1.45, { delay: 0.1, ink: 1.02 });
  decorate(wall, new BoxGeometry(1.8, 0.02, 0.01), 0x2a2240, [[0, 0.9, 0.075]]);
  const robes = [0x3a5a9a, 0x7a3040, 0x4a6a3a, 0x8a6a3a, 0x5a4a7a];
  [1.1, 1.75].forEach((y, r) => {
    box(1.6, 0.05, 0.3, WOOD, -0.85, G + y, -1.25, { delay: 0.15 + r * 0.04 });
    for (let k = 0; k < 5; k++) figurine(-1.45 + k * 0.3, -1.22, G + y + 0.05, robes[(k + r * 2) % 5], 0.26 + ((k + r) % 2) * 0.06, 0.2 + r * 0.05 + k * 0.02);
  });

  // The window on the street: a sill, jambs and a lintel; open shutters; a street lamp outside.
  box(1.5, 0.95, 0.14, WALL, 1.05, G, -0.95, { delay: 0.12 });
  [0.39, 1.71].forEach((x, i) => box(0.18, 1.5, 0.14, WALL, x, G + 0.95, -0.95, { delay: 0.14 + i * 0.02 }));
  box(1.5, 0.3, 0.14, WALL, 1.05, G + 2.45, -0.95, { delay: 0.18 });
  box(1.2, 0.05, 0.24, WOOD, 1.05, G + 0.95, -0.9, { delay: 0.2 });
  [
    [0.25, -0.62, 1.05],
    [1.85, -0.62, -1.05],
  ].forEach(([x, z, turn], i) => box(0.6, 1.3, 0.04, 0x2f6f60, x, G + 1.05, z, { delay: 0.22 + i * 0.03, rotation: [0, turn, 0] }));
  lamp(kit, 1.55, -1.5, G, 0.3, 2.5);

  // The guards outside, puppets on his threads.
  const guards = [
    [0.8, -1.45],
    [1.35, -1.25],
  ].map(([x, z], i) =>
    figure(kit, {
      x,
      z,
      y: G,
      facing: 0.3,
      height: 2.05,
      skin: 0xc8946e,
      hair: { style: "short", color: 0x2a2020 },
      face: { mouth: "neutral", brows: "worried", eyes: MAGENTA, glow: true, beard: i ? "moustache" : undefined },
      headwear: { kind: "cap", color: 0x1a2234, accent: 0x14182a },
      top: { kind: "uniform", color: 0x22304a, accent: YELLOW },
      bottom: { kind: "trousers", color: 0x1a2234 },
      belt: 0x14121c,
      arms: i ? ["up", "down"] : ["down", "out"],
      delay: 0.5 + i * 0.1,
    }),
  );

  // The bench: the nativity in progress, a clay lump, a pot of brushes, the work lamp.
  const bench = table(kit, -0.15, 0.6, G, 0.4, false, WOOD, 0.75);
  const top = G + 0.8;
  box(0.95, 0.42, 0.03, 0x4e3c30, -0.15, G + 0.33, 0.94, { delay: 0.45 });
  // His walking stick, hung on the front of the bench.
  cylinder(0.02, 0.02, 0.74, 0x8a6a44, -0.52, G + 0.05, 1.0, { delay: 0.5 }, 6);
  add(new TorusGeometry(0.05, 0.02, 6, 12, Math.PI).rotateY(Math.PI / 2), 0x8a6a44, -0.52, G + 0.78, 0.95, { delay: 0.52 });
  decorate(bench, new BoxGeometry(0.2, 0.012, 0.3), 0x7a5a42, [[0.32, 0.051, -0.1]]);
  const crib = box(0.22, 0.08, 0.13, 0x7a5a3a, -0.1, top, 0.68, { delay: 0.6 });
  decorate(crib, new BoxGeometry(0.12, 0.05, 0.08), 0xe8dcc0, [[0, 0.09, 0]]);
  const pieces = [
    figurine(-0.42, 0.62, top, 0x3a5a9a, 0.3, 0.62),
    figurine(0.22, 0.6, top, 0x8a6a3a, 0.34, 0.64),
    figurine(-0.55, 0.85, top, 0x4a6a3a, 0.24, 0.66),
  ];
  const sheep = [ball(0.07, 0xe8e2d0, 0.38, top, 0.82, { delay: 0.68 }), ball(0.035, 0x2a2622, 0.46, top + 0.07, 0.86, { delay: 0.7 })];
  pieces.push({ parts: [...sheep, crib], top: [0.4, top + 0.14, 0.82] });
  cylinder(0.025, 0.025, 0.36, WOOD, 0.22 + 0.1, top, 0.62, { delay: 0.66, rotation: [0, 0, -0.1] }, 6);
  ball(0.09, CLAY, 0.05, top, 0.4, { delay: 0.7 });
  cylinder(0.07, 0.06, 0.14, 0x4a5a7a, 0.25, top, 0.38, { delay: 0.7 }, 10);
  [-0.03, 0.03].forEach((dx, i) => cylinder(0.008, 0.008, 0.22, 0xe8dcc0, 0.25 + dx, top + 0.08, 0.38, { delay: 0.72, rotation: [0, 0, (i ? -1 : 1) * 0.2], noInk: true }, 5));
  cylinder(0.02, 0.02, 0.55, 0x23222b, 0.62, top, 0.35, { delay: 0.74, rotation: [0, 0, 0.35] }, 6);
  const shade = add(new ConeGeometry(0.13, 0.14, 10, 1, true).rotateX(Math.PI), 0x23222b, 0.44, top + 0.38, 0.35, { delay: 0.76 });
  decorate(shade, new CylinderGeometry(0.06, 0.06, 0.03, 10), YELLOW, [[0, 0.01, 0]]);

  // His chair; Pastore bent over the bench.
  const X = -0.2;
  const Z = -0.1;
  box(0.5, 0.05, 0.48, WOOD, X, G + 0.42, Z, { delay: 0.3, rotation: [0, 0.3, 0] });
  [
    [-0.2, -0.2],
    [0.2, -0.2],
    [-0.2, 0.2],
    [0.2, 0.2],
  ].forEach(([dx, dz], i) => box(0.04, 0.42, 0.04, WOOD, X + dx * 0.95 + dz * 0.3, G, Z - dx * 0.3 + dz * 0.95, { delay: 0.3 + i * 0.01, noInk: true }));
  box(0.5, 0.7, 0.05, WOOD, X - 0.07, G + 0.47, Z - 0.23, { delay: 0.32, rotation: [-0.08, 0.3, 0] });
  const old = figure(kit, {
    x: X,
    z: Z,
    y: G,
    facing: 0.3,
    height: 2.3,
    skin: 0xd8ac8c,
    hair: { style: "short", color: 0xe8e8ec },
    face: { mouth: "neutral", brows: "angry", beard: "moustache", beardColor: 0xf0f0f4, marks: 0xb08070 },
    headwear: { kind: "cap", color: 0x3a3a46, accent: 0x2e2e3a },
    top: { kind: "jacket", color: 0x3a3348, accent: 0x7a7a94 },
    bottom: { kind: "trousers", color: 0x2a2a34 },
    shoes: 0x2a2420,
    arms: [
      [-0.3, 1.3, 0.62],
      [0.36, 1.38, 0.55],
    ],
    legs: "sit",
    delay: 0.8,
  });
  decorate(old.headPart, new BoxGeometry(0.06, 0.07, 0.04), 0xf0f0f4, [
    [-0.08, 0.17, 0.18, 0.3],
    [0.08, 0.17, 0.18, -0.3],
  ]);

  // The threads: from his fingers to each figurine and out of the window to the guards.
  const [right, left] = old.hands;
  const finger = (hand: Point, dx: number): Point => [hand[0] + dx, hand[1] - 0.06, hand[2] + 0.04];
  type Puppet = { parts: Group[]; base: number[][]; anchor: () => Point; scale: number };
  const puppets: Puppet[] = [
    ...pieces.map((piece) => ({ parts: piece.parts, base: [], anchor: () => piece.top, scale: 0.4 })),
    ...guards.map((guard) => ({ parts: guard.parts, base: [], anchor: () => [guard.head[0], guard.head[1] + 0.32, guard.head[2]] as Point, scale: 1 })),
  ];
  puppets.forEach((p) => (p.base = p.parts.map((part) => [part.position.x, part.position.y, part.position.z])));
  const from = [finger(right, -0.04), finger(right, 0.04), finger(left, -0.03), finger(left, 0.03), finger(left, 0.06), finger(left, 0)];
  const threads = puppets.map((_, i) => box(0.012, 1, 0.012, MAGENTA, ...from[i], { delay: 1.5 + i * 0.04, flat: true, noInk: true }));

  // Three moves, always the same three: up, over, back.
  const MOVES: Point[] = [
    [0, 0, 0],
    [0.12, 0.08, 0],
    [-0.1, 0.03, 0.04],
  ];
  tick((t) => {
    const move = MOVES[Math.floor(t * 1.4) % 3];
    puppets.forEach((p, i) => {
      const [dx, dy, dz] = move.map((v) => v * p.scale);
      p.parts.forEach((part, k) => part.position.set(p.base[k][0] + dx, p.base[k][1] + dy, p.base[k][2] + dz));
      const [ax, ay, az] = p.anchor();
      const { length, rotation } = aim(from[i], [ax + dx, ay + dy, az + dz]);
      threads[i].rotation.set(...rotation);
      threads[i].children[0].scale.y = length;
    });
  });

  return { width: 4.9, height: 4.4, lookY: 1.45 };
}
