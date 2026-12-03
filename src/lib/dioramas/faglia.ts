import { BoxGeometry, ConeGeometry, CylinderGeometry, DodecahedronGeometry, Group } from "three";
import { CYAN, ORANGE, colorOf, octagonBase, type Framing, type Kit, type Point } from "@/lib/diorama-kit";
import { figure } from "@/lib/diorama-figure";
import { floor } from "@/lib/diorama-props";

/**
 * Faglia (P390): the Osservatorio's seismologist kneels in a street of the old town at night,
 * red field jacket and salt-and-pepper hair, at the end of a crack that has split the road: the
 * slabs either side have heaved up, glowing orange from below, and she grips their two edges and
 * forces them shut, the whole street trembling and pebbles hopping on the slabs, shouting
 * «Tenete!» at nobody in particular. Her portable seismograph scribbles wildly on its drum, a
 * street lamp leans over the crack and a traffic cone has gone over.
 */
export function faglia(kit: Kit): Framing {
  const { add, box, cylinder, decorate, tick, motes } = kit;
  const PAVING = 0x2c2e3c;
  const SLAB = 0x3a3e50;
  const F = octagonBase(kit, 0x1a1a24);
  const G = floor(kit, F, 0.06, PAVING, 0x20222e, 0.45);

  // The crack: two heaved slabs with the glow of the deep between them.
  const CX = 0.1;
  const Z0 = -0.25;
  const Z1 = 1.9;
  const TILT = 0.2;
  const HINGE = 1.07;
  const glow = box(0.42, 0.02, Z1 - Z0, ORANGE, CX, G, (Z0 + Z1) / 2, { delay: 0.1, flat: true, noInk: true });
  const slabs = [-1, 1].map((side, i) => {
    const slab = add(new BoxGeometry(0.9, 0.12, Z1 - Z0).translate(-side * 0.45, 0, 0), SLAB, CX + side * HINGE, G, (Z0 + Z1) / 2, { delay: 0.15 + i * 0.04, ink: 1.03, rotation: [0, 0, -side * TILT] });
    decorate(slab, new BoxGeometry(0.014, 0.004, Z1 - Z0 - 0.1), 0x20222e, [
      [-side * 0.45, 0.122, 0],
      [-side * 0.2, 0.122, 0.2],
    ]);
    decorate(slab, new BoxGeometry(0.86, 0.004, 0.014), 0x20222e, [
      [-side * 0.45, 0.122, -0.6],
      [-side * 0.45, 0.122, 0.15],
      [-side * 0.45, 0.122, 0.8],
    ]);
    return slab;
  });
  // The crack runs on, thinner, past both ends of the slabs.
  (
    [
      [CX, Z1 + 0.12, 0.25, 0.3],
      [CX - 0.05, Z0 - 0.3, 0.6, -0.25],
      [CX + 0.06, Z0 - 0.85, 0.55, 0.3],
    ] as const
  ).forEach(([x, z, length, turn], k) => box(0.05, 0.006, length, k ? 0x14121c : ORANGE, x, G, z, { delay: 0.2 + k * 0.03, flat: true, noInk: true, rotation: [0, turn, 0] }));
  motes(9, ORANGE, 0.025, [CX - 0.12, G, Z0], [CX + 0.12, G + 1.1, Z1], 1.4);

  // Faglia, kneeling at the end of the crack, a hand on each edge.
  const quake = figure(kit, {
    x: CX,
    z: -0.78,
    y: G,
    facing: 0,
    height: 2.35,
    build: "broad",
    skin: 0xb07a58,
    hair: { style: "short", color: 0x8a8a90 },
    face: { mouth: "open", brows: "angry", marks: 0x8a5a44 },
    top: { kind: "hoodie", color: 0xc8283a, accent: 0x9a1e2c },
    bottom: { kind: "trousers", color: 0x5a5e66 },
    shoes: 0x2a2420,
    arms: [
      [-0.2, 0.42, 0.62],
      [0.2, 0.42, 0.62],
    ],
    legs: "kneel",
    delay: 0.8,
  });
  // Grey streaks in her hair.
  decorate(quake.headPart, new BoxGeometry(0.06, 0.02, 0.02), 0xd8d8dc, [
    [-0.08, 0.42, 0.13, 0.3],
    [0.09, 0.43, 0.12, -0.2],
  ]);

  // The seismograph on its case, its pen scrawling across the turning drum.
  const SX = -1.35;
  const SZ = 0.85;
  const turn = 0.5;
  box(0.55, 0.32, 0.36, 0x23505e, SX, G, SZ, { delay: 0.3, rotation: [0, turn, 0] });
  const drum = add(new CylinderGeometry(0.11, 0.11, 0.38, 18).rotateZ(Math.PI / 2), 0xf0ead8, SX, G + 0.32, SZ, { delay: 0.35, rotation: [0, turn, 0] });
  decorate(
    drum,
    new BoxGeometry(0.01, 0.008, 0.008),
    0x14121c,
    Array.from({ length: 16 }, (_, k) => {
      const a = (k / 16) * Math.PI * 2;
      return [((k * 7) % 5) * 0.04 - 0.08, 0.11 + Math.cos(a) * 0.111, Math.sin(a) * 0.111] as Point;
    }),
  );
  drum.children.slice(2).forEach((mark, k) => mark.scale.set(6 + ((k * 5) % 7) * 3, 1, 1));
  const roll = new Group();
  roll.position.set(SX, G + 0.43, SZ);
  drum.parent?.add(roll);
  drum.position.set(0, -0.11, 0);
  roll.add(drum);
  roll.rotation.order = "YXZ";
  roll.rotation.y = turn;
  drum.rotation.set(0, 0, 0);
  cylinder(0.02, 0.02, 0.3, 0x8a8e98, SX - 0.12, G + 0.32, SZ - 0.18, { delay: 0.4 }, 6);
  const pen = box(0.012, 0.012, 0.3, 0x14121c, SX - 0.12, G + 0.6, SZ - 0.18, { delay: 0.42, noInk: true, rotation: [0.3, turn, 0] });

  // A street lamp leaning over the crack, and traffic cones, one knocked over.
  cylinder(0.04, 0.055, 2.3, 0x23222b, 1.4, G, -1.05, { delay: 0.25, rotation: [0, 0, 0.24] }, 8);
  const head = box(0.18, 0.12, 0.18, CYAN, 1.4 - Math.sin(0.24) * 2.3, G + Math.cos(0.24) * 2.3 - 0.12, -1.05, { delay: 0.3, flat: true, rotation: [0, 0, 0.24] });
  (
    [
      [-1.15, -0.5, 0, 0],
      [1.45, 0.55, 1.3, 0.6],
    ] as const
  ).forEach(([x, z, tip, spin], i) => {
    box(0.26, 0.04, 0.26, 0x23222b, x, G, z, { delay: 0.5 + i * 0.05, rotation: [tip * 0.1, spin, 0] });
    const cone = add(new ConeGeometry(0.11, 0.42, 14), ORANGE, x, G + (tip ? 0.1 : 0.04), z, { delay: 0.52 + i * 0.05, rotation: [0, spin, tip] });
    decorate(cone, new CylinderGeometry(0.052, 0.07, 0.07, 14), 0xf0ead8, [[0, 0.2, 0]]);
  });

  // Pebbles hopping on the slabs.
  const pebbles = (
    [
      [-0.45, 0.4],
      [0.62, 0.9],
      [-0.3, 1.45],
      [0.5, 0.15],
    ] as const
  ).map(([x, z], k) => ({ stone: add(new DodecahedronGeometry(0.05 + (k % 2) * 0.02), 0x5d6680, CX + x, G + 0.2, z, { delay: 1.5 + k * 0.03 }), x: CX + x, z, phase: k * 0.7 }));

  const rest = quake.parts.map((part) => part.position.x);
  tick((t) => {
    const strain = Math.sin(t * 40) * 0.008;
    quake.parts.forEach((part, i) => (part.position.x = rest[i] + strain));
    const open = Math.max(0, Math.sin(t * 1.3)) * 0.03;
    slabs.forEach((slab, i) => {
      const side = i ? 1 : -1;
      slab.position.x = CX + side * (HINGE + open);
      slab.rotation.z = -side * (TILT + Math.sin(t * 23 + i) * 0.012);
    });
    colorOf(glow).setHex(Math.sin(t * 5) > 0.3 ? 0xffb040 : ORANGE);
    roll.rotation.set(-t * 2, turn, 0);
    pen.rotation.y = turn + Math.sin(t * 17) * 0.25;
    pebbles.forEach(({ stone, x, z, phase }) => {
      const hop = Math.abs(Math.sin(t * 6 + phase)) * 0.12;
      const lift = 0.12 + (HINGE - Math.abs(x - CX)) * Math.tan(TILT);
      stone.position.set(x, G + lift + hop, z);
      stone.rotation.set(t * 3 + phase, t * 2, 0);
    });
    head.visible = Math.floor(t * 5) % 17 !== 9;
  });

  return { width: 4.9, height: 4.2, lookY: 1.2 };
}
