import { BoxGeometry, Group, Shape, ShapeGeometry, TorusGeometry, Vector3 } from "three";
import { CYAN, MAGENTA, ORANGE, aim, archMouth, archedWall, cable, octagonBase, type Framing, type Kit, type Point } from "@/lib/diorama-kit";
import { figure } from "@/lib/diorama-figure";
import { floor } from "@/lib/diorama-props";

/**
 * Treccia (P371): under the cloister of the old charterhouse where the Convitto keeps its
 * barber's corner, on a patch of black-and-white tiles, the school's hairdresser in her black
 * tunic spins in the barber chair while her long black-and-silver braids whip out round her: one
 * has caught a hooded attacker's wrist as he lunges, one cracks out at us, the rest fan behind
 * her. The price: no feel for machines and no magic, so her hair dryer lies burnt out and smoking
 * on the trolley, and her hair keeps growing, coiling on the floor behind the chair.
 */
export function treccia(kit: Kit): Framing {
  const { add, box, cylinder, ball, decorate, tick } = kit;
  const BLACK = 0x1a1a20;
  const SILVER = 0xc8ccd4;
  const CHROME = 0xa8b0bc;
  const F = octagonBase(kit, 0x1f1d28);
  const G = floor(kit, F, 0.06, 0x2c2a38, 0x1c1a24, 0.4);

  // The cloister: an arch on the bay and the volcano, a barber's mirror on the wall.
  const wall = add(archedWall(3.0, 3.0, 0.3, { x: -0.55, half: 0.65, spring: 1.4 }), 0x56526c, 0, G, -1.6, { delay: 0.1, ink: 1.02 });
  const sky = add(archMouth(0.65, 1.4), 0x241e3e, -0.55, G, -1.77, { delay: 0.12, noInk: true });
  const peak = new Shape();
  peak.moveTo(-0.65, 0.5);
  peak.lineTo(-0.1, 1.2);
  peak.lineTo(0.12, 1.2);
  peak.lineTo(0.65, 0.6);
  peak.lineTo(0.65, 0.45);
  peak.lineTo(-0.65, 0.45);
  decorate(sky, new ShapeGeometry(peak), 0x3a2a48, [[0, 0, 0.022]]);
  decorate(sky, new BoxGeometry(0.2, 0.05, 0.01), MAGENTA, [[0.01, 1.21, 0.025]]);
  decorate(sky, new BoxGeometry(1.3, 0.04, 0.01), 0x2a5a7a, [[0, 0.3, 0.025]]);
  decorate(wall, new BoxGeometry(0.72, 1.05, 0.04), 0x2a2a34, [[1.0, 1.15, 0.17]]);
  decorate(wall, new BoxGeometry(0.6, 0.92, 0.02), 0x3a6a88, [[1.0, 1.215, 0.19]]);
  decorate(wall, new BoxGeometry(0.06, 0.7, 0.01), 0x9fd8ee, [[0.86, 1.3, 0.2, -0.4]]);

  // The tiles, and the trolley with the burnt-out hair dryer, its cord to the wall.
  const tiles = box(1.8, 0.02, 1.8, 0x22222c, 0.15, G, 0.0, { delay: 0.2, noInk: true });
  const light: Point[] = [];
  for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) if ((i + j) % 2) light.push([-0.75 + i * 0.3, 0.021, -0.75 + j * 0.3]);
  decorate(tiles, new BoxGeometry(0.3, 0.004, 0.3), 0xb8b4c4, light);
  [
    [-0.24, -0.17],
    [0.24, -0.17],
    [-0.24, 0.17],
    [0.24, 0.17],
  ].forEach(([dx, dz]) => cylinder(0.015, 0.015, 0.8, CHROME, 1.5 + dx, G + 0.04, -0.55 + dz, { delay: 0.25 }));
  [0.35, 0.82].forEach((y, k) => box(0.56, 0.04, 0.42, 0x3a3a48, 1.5, G + y, -0.55, { delay: 0.28 + k * 0.03 }));
  const dryer = add(new BoxGeometry(0.11, 0.12, 0.11), 0x8a8e9a, 1.42, G + 0.86, -0.5, { delay: 0.35 });
  decorate(dryer, new BoxGeometry(0.36, 0.2, 0.2), 0x8a8e9a, [[0.12, 0.08, 0]]);
  decorate(dryer, new BoxGeometry(0.12, 0.13, 0.13), 0x2a2830, [[0.35, 0.08, 0]]);
  decorate(dryer, new BoxGeometry(0.06, 0.06, 0.02), 0x14121c, [
    [-0.06, 0.1, 0.09],
    [-0.06, 0.03, 0.09],
  ]);
  cable(kit, [[1.36, G + 0.9, -0.5], [1.2, G + 0.5, -0.6], [1.0, G + 0.02, -0.9], [0.95, G + 0.35, -1.44]], 0.015, 0x14121c, 0.4);
  const sparks = [0, 1, 2].map((k) => box(0.02, 0.12, 0.02, ORANGE, 1.33, G + 0.95, -0.5 + (k - 1) * 0.06, { delay: 0.5, flat: true, noInk: true, rotation: [0.5 * (k - 1), 0, 0.7] }));
  const smoke = [0, 1, 2, 3, 4].map((k) => ball(0.05 + k * 0.01, 0x6a6a7a, 1.33, G + 1.0, -0.5, { delay: 0.55 + k * 0.03, noInk: true }));

  // The barber chair and Treccia in it, turned by its spin.
  const seat = new Group();
  wall.parent?.add(seat);
  seat.position.set(0.2, G, -0.05);
  seat.rotation.set(0, 0.35, 0);
  const chair = [
    cylinder(0.3, 0.34, 0.06, CHROME, 0, 0, 0, { delay: 0.6 }),
    cylinder(0.07, 0.07, 0.52, CHROME, 0, 0.06, 0, { delay: 0.62 }),
    box(0.64, 0.16, 0.6, BLACK, 0, 0.58, 0.02, { delay: 0.65 }),
    box(0.58, 0.85, 0.12, BLACK, 0, 0.72, -0.32, { delay: 0.68, rotation: [-0.12, 0, 0] }),
    ...[-1, 1].map((side) => box(0.1, 0.07, 0.5, BLACK, side * 0.36, 0.92, 0.04, { delay: 0.7 })),
    ...[-1, 1].map((side) => cylinder(0.02, 0.02, 0.2, CHROME, side * 0.36, 0.73, 0.18, { delay: 0.72 })),
    box(0.5, 0.04, 0.16, CHROME, 0, 0.16, 0.48, { delay: 0.74 }),
  ];
  decorate(chair[2], new BoxGeometry(0.66, 0.025, 0.62), MAGENTA, [[0, 0.135, 0]]);
  const her = figure(kit, {
    x: 0,
    z: 0.08,
    y: 0.2,
    height: 2.35,
    build: "normal",
    skin: 0x6a3e2a,
    hair: { style: "braids", color: BLACK },
    face: { mouth: "frown", brows: "angry" },
    top: { kind: "shirt", color: 0x1c1c26, accent: 0x2a2a36 },
    bottom: { kind: "trousers", color: 0x16161e },
    shoes: 0x0e0e14,
    arms: [
      [-0.72, 1.62, 0.42],
      [0.36, 1.08, 0.12],
    ],
    legs: "sit",
    delay: 0.8,
  });
  const [hx, hy, hz] = her.head;
  const RH = her.headRadius;
  const hoops = [-1, 1].map((side) => add(new TorusGeometry(0.04, 0.01, 6, 14), SILVER, hx + side * RH * 0.98, hy - 0.2, hz, { delay: 1.3, noInk: true }));
  [...chair, ...her.parts, ...hoops].forEach((part) => seat.add(part));
  // The spin: two streaks circling the chair's foot.
  const streaks = [MAGENTA, CYAN].map((color, k) => add(new TorusGeometry(0.62 + k * 0.1, 0.018, 4, 24, 1.8).rotateX(Math.PI / 2), color, 0.2, G + 0.3 + k * 0.12, -0.05, { delay: 1.2, flat: true, noInk: true }));

  // The attacker, lunging in from the left, his wrist caught in her braid.
  const thug = figure(kit, {
    x: -1.5,
    z: 0.6,
    y: G,
    facing: 1.1,
    height: 2.4,
    build: "broad",
    skin: 0xc89070,
    face: { mouth: "open", brows: "worried" },
    headwear: { kind: "hood", color: 0x3a2434, accent: 0x2a1a26 },
    top: { kind: "hoodie", color: 0x3a2434, accent: 0x4a3044 },
    bottom: { kind: "trousers", color: 0x22222c },
    shoes: 0x14121a,
    arms: [[-0.15, 1.6, 0.72], "back"],
    legs: "stride",
    delay: 0.9,
  });
  const hand = thug.hands[0];
  const elbow = thug.elbows[0];
  const wrist: Point = [0, 1, 2].map((k) => hand[k] + (elbow[k] - hand[k]) * 0.25) as Point;
  const along = aim(elbow, hand).rotation;
  [0.12, 0.22, 0.32].forEach((s, k) => {
    const p = [0, 1, 2].map((i) => hand[i] + (elbow[i] - hand[i]) * s) as Point;
    add(new TorusGeometry(0.075, 0.03, 6, 14).rotateX(Math.PI / 2), k % 2 ? SILVER : BLACK, p[0], p[1], p[2], { delay: 1.5, rotation: along });
  });

  // The braids: chains of black and silver beads from her head, laid along curves every frame.
  type Braid = { beads: Group[]; radii: number[]; from: Point; mid: Point; to: Point; local: boolean; wave: number };
  const braids: Braid[] = [];
  const braid = (from: Point, mid: Point, to: Point, local: boolean, count: number, r0: number, wave: number, delay: number) => {
    const radii = Array.from({ length: count }, (_, k) => r0 * (1 - (0.4 * k) / count));
    const beads = radii.map((r, k) => ball(r, k % 2 ? SILVER : BLACK, 0, 0, 0, { delay: delay + k * 0.015 }));
    braids.push({ beads, radii, from, mid, to, local, wave });
  };
  const top = hy + 0.06;
  braid([-0.1, top, -0.1], [-0.75, top + 0.45, -0.45], [-1.15, top + 0.05, -0.7], true, 9, 0.06, 0.05, 1.4);
  braid([0, top + 0.08, -0.14], [-0.15, top + 0.75, -0.4], [0.35, top + 0.95, -0.75], true, 9, 0.06, 0.05, 1.45);
  braid([0.1, top, -0.1], [0.75, top + 0.4, -0.4], [1.05, top - 0.15, -0.55], true, 9, 0.06, 0.05, 1.5);
  braid([0.1, hy - 0.1, -0.15], [0.8, G + 1.1, -0.25], [0.75, G, 0.3], false, 12, 0.055, 0, 1.55);
  braid([-0.12, hy, 0], [(wrist[0] + 0.2) / 2 - 0.1, (wrist[1] + G + 1.9) / 2 + 0.45, wrist[2] / 2 + 0.2], wrist, false, 14, 0.065, 0.02, 1.6);
  braid([0.12, hy, 0.02], [0.9, G + 2.75, 0.3], [1.7, G + 2.0, 1.25], false, 18, 0.07, 0.12, 1.65);
  // The hair that keeps growing: a coil on the floor beside the chair.
  for (let k = 0; k < 24; k++) {
    const a = k * 0.5;
    const r = 0.12 + k * 0.016;
    ball(0.05, k % 2 ? SILVER : BLACK, 0.95 + Math.cos(a) * r, G, 0.6 + Math.sin(a) * r * 0.8, { delay: 1.7 + k * 0.01 });
  }
  // The crack of the whip at the tip of the braid that flies at us.
  const crack = [0, 1, 2, 3].map((k) => box(0.03, 0.22, 0.03, k % 2 ? MAGENTA : 0xf4f0ff, 1.7, G + 1.95, 1.25, { delay: 1.9, flat: true, noInk: true, rotation: [0.6, 0, -1.2 + k * 0.8] }));

  const world = (p: Point) => new Vector3(...p).applyEuler(seat.rotation).add(seat.position);
  const lay = (t: number) =>
    braids.forEach(({ beads, radii, from, mid, to, local, wave }) => {
      const A = world(from);
      const M = local ? world(mid) : new Vector3(...mid);
      const B = local ? world(to) : new Vector3(...to);
      beads.forEach((bead, k) => {
        const s = k / (beads.length - 1);
        const p = A.clone().multiplyScalar((1 - s) ** 2).addScaledVector(M, 2 * s * (1 - s)).addScaledVector(B, s * s);
        p.y += Math.sin(t * 6 - s * 7) * wave * s;
        p.x += Math.cos(t * 5 - s * 6) * wave * s * 0.5;
        bead.position.set(p.x, p.y - radii[k], p.z);
      });
    });
  lay(0);

  tick((t) => {
    // The chair rocks on its spin; the braids follow; the dryer smokes and spits.
    seat.rotation.y = 0.35 + Math.sin(t * 1.4) * 0.12;
    streaks.forEach((streak, k) => (streak.rotation.y = -t * (2.4 + k)));
    lay(t);
    crack.forEach((ray) => (ray.visible = Math.floor(t * 4) % 5 !== 3));
    sparks.forEach((spark, k) => (spark.visible = Math.floor(t * 8 + k * 2) % 4 !== 3));
    smoke.forEach((puff, k) => {
      const s = (t * 0.35 + k / 5) % 1;
      puff.position.set(1.33 - s * 0.25, G + 1.0 + s * 1.1, -0.5 + Math.sin(s * 6 + k) * 0.08);
      puff.children[0].scale.setScalar(1 + s * 0.8);
    });
  });

  return { width: 4.9, height: 4.4, lookY: 1.55 };
}
