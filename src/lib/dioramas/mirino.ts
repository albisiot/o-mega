import { BoxGeometry, ConeGeometry, CylinderGeometry, Group, TorusGeometry } from "three";
import { CYAN, INK, MAGENTA, ORANGE, YELLOW, cable, limb, octagonBase, type Framing, type Kit, type Point } from "@/lib/diorama-kit";
import { figure } from "@/lib/diorama-figure";
import { floor, railing, volcanoBackdrop } from "@/lib/diorama-props";

/** Moves parts into one group turning about `pivot` (in their parent's frame), to tip them as one. */
function rig(parts: Group[], pivot: Point): Group {
  const group = new Group();
  group.position.set(...pivot);
  parts[0].parent?.add(group);
  for (const part of parts) {
    part.position.sub(group.position);
    group.add(part);
  }
  return group;
}

/**
 * Mirino (P360): the Lete's security guard whips round as he runs along the harbour promenade,
 * burgundy uniform buttoned to the chin, and the brass lens grafted over his right eye fires a
 * thin red heat ray that slices a street lamp in two: the top half slides off the glowing cut and
 * falls, again and again. He obeys any order, and the orders keep coming: the radio on his
 * shoulder blinks, its curly cord running to his ear.
 */
export function mirino(kit: Kit): Framing {
  const { add, box, cylinder, decorate, tick, motes } = kit;
  const DARK = 0x23222b;
  const BRASS = 0xc8a040;
  const F = octagonBase(kit, 0x1b1c28);
  const G = floor(kit, F, 0.06, 0x343848, 0x22252f, 0.4);

  // The promenade: the sea railing, the water, a moored boat, the volcano.
  volcanoBackdrop(kit, 0.4, -1.85, G, 0.1, 1.25);
  box(2.6, 0.02, 0.75, 0x0e3a4e, 0, G, -1.5, { delay: 0.08, noInk: true });
  railing(kit, [-1.65, -1.05], [1.65, -1.05], G, 0.15, 0.6, 0x5a5e6e);
  box(0.7, 0.2, 0.28, 0x2a2238, 1.05, G, -1.45, { delay: 0.2 });
  box(0.02, 0.9, 0.02, 0x4a3a30, 1.0, G + 0.2, -1.45, { delay: 0.24, noInk: true });

  // The street lamp, cut through by the ray: the stump and the top half sliding off it.
  const LX = 0.95;
  const LZ = 1.3;
  const CUT = G + 1.5;
  cylinder(0.1, 0.13, 0.22, DARK, LX, G, LZ, { delay: 0.3 }, 10);
  cylinder(0.045, 0.055, CUT - G - 0.22, DARK, LX, G + 0.22, LZ, { delay: 0.32 }, 10);
  cylinder(0.046, 0.046, 0.012, ORANGE, LX, CUT, LZ, { delay: 0.34, flat: true, noInk: true }, 10);
  const top: Group[] = [
    cylinder(0.046, 0.046, 0.012, ORANGE, LX, CUT + 0.012, LZ, { delay: 0.36, flat: true, noInk: true }, 10),
    cylinder(0.04, 0.045, 0.85, DARK, LX, CUT + 0.024, LZ, { delay: 0.36 }, 10),
    add(new TorusGeometry(0.06, 0.02, 6, 14).rotateX(Math.PI / 2), DARK, LX, CUT + 0.6, LZ, { delay: 0.38 }),
    add(new ConeGeometry(0.08, 0.12, 6).rotateX(Math.PI), DARK, LX, CUT + 0.86, LZ, { delay: 0.4 }),
    box(0.17, 0.24, 0.17, YELLOW, LX, CUT + 0.98, LZ, { delay: 0.42, flat: true }),
    add(new ConeGeometry(0.15, 0.14, 6), DARK, LX, CUT + 1.22, LZ, { delay: 0.44 }),
  ];
  const lampTop = rig(top, [LX, CUT, LZ]);
  lampTop.rotation.order = "YXZ";

  // Mirino, running, turned on the lamp.
  const fx = -0.65;
  const fz = 0.0;
  const facing = Math.atan2(LX - fx, LZ - fz);
  const u = 2.4 / 2.4;
  const guard = figure(kit, {
    x: fx,
    z: fz,
    y: G,
    facing,
    height: 2.4,
    build: "slim",
    skin: 0xe0c8b8,
    hair: { style: "short", color: 0x14121a },
    face: { mouth: "frown", brows: "angry", marks: 0xb07070 },
    top: { kind: "uniform", color: 0x5a1a2a, accent: BRASS },
    bottom: { kind: "trousers", color: 0x4a1622 },
    shoes: 0x14121c,
    belt: 0x14121c,
    arms: ["back", [0.25, 1.45, 0.5]],
    legs: "stride",
    delay: 0.8,
  });
  // The brass lens over his right eye, lit at its heart.
  const RH = 0.22 * u;
  const cy = RH * 1.06;
  const fz0 = RH * 0.9;
  decorate(guard.headPart, new TorusGeometry(0.055, 0.018, 8, 18), BRASS, [[-0.08 * u, cy + 0.03 * u, fz0 + 0.025]]);
  const lens = decorate(guard.headPart, new CylinderGeometry(0.042, 0.042, 0.02, 14).rotateX(Math.PI / 2), MAGENTA, [[-0.08 * u, cy + 0.03 * u, fz0 + 0.03]]);
  decorate(guard.headPart, new BoxGeometry(0.05, 0.04, 0.1), BRASS, [[-0.17 * u, cy + 0.03 * u, fz0 - 0.07]]);
  decorate(guard.parts[7], new BoxGeometry(0.07, 0.05, 0.02), BRASS, [[0, 0.04, 0.2]]);
  // The radio on his shoulder and its curly cord to his ear.
  const radio = box(0.09, 0.14, 0.06, INK, ...guard.at(-0.3, 1.6, 0.12), { delay: 1.4, rotation: [0, facing, 0] });
  const blink = decorate(radio, new BoxGeometry(0.03, 0.03, 0.01), CYAN, [[0.02, 0.12, 0.032]]);
  const coil: Point[] = [];
  for (let k = 0; k <= 10; k++) coil.push(guard.at(-0.3 + k * 0.009 + Math.cos(k * 2.2) * 0.025, 1.74 + k * 0.036, 0.1 - k * 0.006 + Math.sin(k * 2.2) * 0.025));
  cable(kit, coil, 0.008, INK, 1.45);

  // The heat ray, from the lens to the cut, and the sparks it throws.
  const eye = guard.at(-0.08 * u, 2.14 * u + 0.03 * u, 0.01 + fz0 + 0.03);
  const ray = [limb(kit, eye, [LX, CUT + 0.006, LZ], 0.02, 0.02, MAGENTA, { delay: 1.6, flat: true, noInk: true }), limb(kit, eye, [LX, CUT + 0.006, LZ], 0.007, 0.007, 0xffe0ea, { delay: 1.62, flat: true, noInk: true })];
  motes(10, ORANGE, 0.025, [LX - 0.25, CUT - 0.1, LZ - 0.25], [LX + 0.25, CUT + 0.5, LZ + 0.25], 1.7);

  tick((t) => {
    // The lamp's top slides off its cut, tips and drops; the ray buzzes; the radio blinks.
    const k = (t / 3.2) % 1;
    const slide = 0.05 + 0.3 * k;
    lampTop.position.set(LX + Math.sin(facing) * slide, CUT - 1.4 * Math.max(0, k - 0.55) ** 2 * 4, LZ + Math.cos(facing) * slide);
    lampTop.rotation.set(0.1 + 1.1 * k * k, facing, 0);
    lampTop.visible = k < 0.92;
    ray.forEach((beam) => (beam.visible = Math.floor(t * 14) % 9 !== 4));
    lens.color.setHex(Math.floor(t * 14) % 9 === 4 ? 0x7a1030 : MAGENTA);
    blink.color.setHex(Math.floor(t * 2.5) % 2 ? 0x0b3d50 : CYAN);
  });

  return { width: 4.9, height: 4.2, lookY: 1.45 };
}
