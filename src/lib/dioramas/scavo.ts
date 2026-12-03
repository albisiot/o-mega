import { BoxGeometry, CylinderGeometry, DodecahedronGeometry, SphereGeometry } from "three";
import { MAGENTA, YELLOW, octagonBase, type Framing, type Kit, type Point } from "@/lib/diorama-kit";
import { figure } from "@/lib/diorama-figure";
import { floor, lamp, sign } from "@/lib/diorama-props";

/**
 * Scavo (P384): the Ruocco son bursts up through the asphalt of a closed road at night in a
 * geyser of rubble, one fist thrust at us, the other hand planted on the broken edge, his helmet
 * lamp blazing. Behind him the barrier that closed the road stands untouched, and the ridge of
 * cracked asphalt he left runs straight under it: he goes underneath, as always. The price: up
 * here, under the street lamp, he can barely see, and squints into the glare.
 */
export function scavo(kit: Kit): Framing {
  const { add, box, cylinder, decorate, tick, motes } = kit;
  const ASPHALT = 0x2a2d38;
  const CHUNK = 0x3a3e4c;
  const MUD = 0x6a4a32;
  const F = octagonBase(kit, 0x1a1a22);
  const G = floor(kit, F, 0.06, ASPHALT, 0x23262f, 0);

  // The road: lane dashes, the barrier that closed it, a blank no-entry sign, a street lamp.
  decorate(box(0.001, 0.001, 0.001, ASPHALT, 0, G, 0, { delay: 0.08, flat: true, noInk: true }), new BoxGeometry(0.07, 0.006, 0.4), 0x9aa0ab, [
    [-1.15, 0, -1.5],
    [-1.15, 0, -0.75],
    [-1.15, 0, 0],
    [-1.15, 0, 0.75],
    [-1.15, 0, 1.5],
  ]);
  [-1.55, 1.35].forEach((x, i) => cylinder(0.06, 0.07, 0.95, 0x23222b, x, G, -1.15, { delay: 0.15 + i * 0.03 }, 10));
  const boom = box(2.9, 0.11, 0.08, 0xe8e4dc, -0.1, G + 0.82, -1.15, { delay: 0.2 });
  decorate(
    boom,
    new BoxGeometry(0.22, 0.112, 0.082),
    MAGENTA,
    Array.from({ length: 7 }, (_, k) => [-1.2 + k * 0.4, 0.055, 0] as Point),
  );
  const blink = box(0.1, 0.1, 0.1, YELLOW, -1.55, G + 0.95, -1.15, { delay: 0.3, flat: true });
  sign(kit, 1.55, -1.45, G, 0.3, MAGENTA, 1.4);
  lamp(kit, -1.15, -0.4, G, 0.35, 2.55, YELLOW);

  // The ridge of cracked asphalt he pushed up on his way, straight under the barrier.
  const path: Point[] = [
    [1.2, 0, -1.9],
    [1.08, 0, -1.55],
    [0.95, 0, -1.2],
    [0.82, 0, -0.85],
    [0.66, 0, -0.5],
  ];
  path.forEach(([x, , z], k) => {
    const mound = add(new SphereGeometry(0.24, 12, 8).scale(1, 0.45, 1.25), 0x4a5066, x, G - 0.01, z, { delay: 0.4 + k * 0.05, rotation: [0, 0.35, 0] });
    decorate(mound, new BoxGeometry(0.03, 0.014, 0.44), 0x14121c, [[0.02, 0.105, 0, 0]]);
    decorate(mound, new BoxGeometry(0.16, 0.014, 0.025), 0x14121c, [
      [0.07, 0.1, 0.1, 0.2],
      [-0.06, 0.1, -0.12, -0.2],
    ]);
  });

  // The hole and the slabs of asphalt heaved up round it.
  const HX = 0.15;
  const HZ = 0.3;
  cylinder(0.62, 0.62, 0.012, 0x0e0c12, HX, G, HZ, { delay: 0.5, flat: true, noInk: true }, 18);
  for (let k = 0; k < 7; k++) {
    const a = (k / 7) * Math.PI * 2 + 0.3;
    const slab = box(0.46, 0.08, 0.32, k % 2 ? ASPHALT : CHUNK, HX + Math.cos(a) * 0.68, G, HZ + Math.sin(a) * 0.68, { delay: 0.55 + k * 0.03 });
    slab.rotation.order = "YXZ";
    slab.rotation.set(-0.45 - (k % 3) * 0.12, -a - Math.PI / 2, (k % 2 ? 1 : -1) * 0.12);
  }

  // Scavo, waist-deep in the road: a fist at us, the other hand on the edge.
  const miner = figure(kit, {
    x: HX,
    z: HZ,
    y: G - 1.0,
    facing: 0.3,
    height: 2.45,
    build: "broad",
    skin: 0xb07a58,
    face: { mouth: "grin", brows: "angry", beard: "full", beardColor: 0x141014 },
    headwear: { kind: "hardhat", color: 0x7a6a44, accent: 0x5a4c30 },
    top: { kind: "jacket", color: MUD, accent: 0x4a3424 },
    bottom: { kind: "trousers", color: MUD },
    arms: [
      [-0.35, 1.95, 0.85],
      [0.78, 1.04, 0.35],
    ],
    delay: 0.8,
  });
  miner.parts.slice(0, 6).forEach((part) => (part.visible = false));
  // The helmet lamp and its rays.
  const lampAt = miner.at(0, 2.33, 0.24);
  const light = add(new CylinderGeometry(0.065, 0.065, 0.08, 14).rotateX(Math.PI / 2), YELLOW, ...lampAt, { delay: 1.5, flat: true, rotation: [0, 0.3, 0] });
  decorate(
    light,
    new BoxGeometry(0.016, 0.2, 0.005),
    YELLOW,
    Array.from({ length: 7 }, (_, k) => {
      const angle = -1.35 + (k / 6) * 2.7;
      return [-Math.sin(angle) * 0.2, 0.065 + Math.cos(angle) * 0.2, 0.04, angle] as [number, number, number, number];
    }),
  );
  const rays = light.children.slice(2);

  // The geyser of rubble, round and round.
  const chunks = Array.from({ length: 9 }, (_, k) => {
    const a = k * 2.4;
    const from: Point = [HX + Math.cos(a) * 0.45, G, HZ + Math.sin(a) * 0.45];
    const speed: Point = [Math.cos(a) * 0.9, 4 + (k % 3) * 0.5, Math.sin(a) * 0.9];
    const chunk = add(new DodecahedronGeometry(0.06 + (k % 3) * 0.03), k % 2 ? CHUNK : 0x5d6680, ...from, { delay: 1.6 + k * 0.03, rotation: [k, k * 2, 0] });
    return { chunk, from, speed, phase: k / 9 };
  });
  motes(10, 0x8a7a6a, 0.03, [HX - 0.5, G, HZ - 0.5], [HX + 0.5, G + 2.4, HZ + 0.5], 1.5);

  tick((t) => {
    blink.visible = Math.floor(t * 2) % 2 === 0;
    rays.forEach((ray, k) => (ray.scale.y = 1 + 0.35 * Math.sin(t * 6 + k * 1.3)));
    chunks.forEach(({ chunk, from, speed, phase }) => {
      const u = ((t * 0.7 + phase) % 1) * 0.95;
      const y = from[1] + speed[1] * u - 4.5 * u * u;
      chunk.position.set(from[0] + speed[0] * u, Math.max(G, y), from[2] + speed[2] * u);
      chunk.rotation.set(t * 3 + phase * 7, t * 2, 0);
      chunk.visible = y > G + 0.02;
    });
  });

  return { width: 4.9, height: 4.4, lookY: 1.45 };
}
