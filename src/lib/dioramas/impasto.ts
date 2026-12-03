import { BoxGeometry, ConeGeometry, Group, SphereGeometry, Vector3 } from "three";
import { INK, ORANGE, YELLOW, archMouth, colorOf, limb, octagonBase, type Framing, type Kit, type Point } from "@/lib/diorama-kit";
import { figure } from "@/lib/diorama-figure";
import { facade, floor } from "@/lib/diorama-props";

/** Moves parts into one group turning about `pivot` (in their parent's frame), to tumble them as one. */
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
 * Impasto (P354): the pizzaiolo of the alleys has jumped down from his counter by the
 * wood-fired oven, and his hands have risen like dough: the left, flat and as big as a door,
 * has just swept a thug off the balcony, who tumbles away in a cloud of flour, while the right
 * swells over his head into a fist. Both keep rising. Delicate he is not: on the counter his
 * phone is squashed flat, and his pizza peel lies snapped in two.
 */
export function impasto(kit: Kit): Framing {
  const { add, box, cylinder, ball, decorate, tick, motes } = kit;
  const DOUGH = 0xeadcc0;
  const FLOUR = 0xf4f0e6;
  const STONE = 0x5d6680;
  const F = octagonBase(kit, 0x1d1b26);
  const G = floor(kit, F, 0.06, 0x34303e, 0x221f2a, 0.45);

  // The wood-fired oven, its mouth glowing, on a stone base.
  box(1.0, 0.8, 0.9, STONE, -1.25, G, -0.95, { delay: 0.1 });
  add(new SphereGeometry(0.48, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), 0x6a3a44, -1.25, G + 0.8, -1.0, { delay: 0.16 });
  cylinder(0.07, 0.09, 0.4, 0x4a2a34, -1.4, G + 1.15, -1.15, { delay: 0.2 }, 10);
  add(archMouth(0.2, 0.1), ORANGE, -1.25, G + 0.8, -0.6, { delay: 0.22, flat: true, noInk: true });
  const fire = [-0.08, 0.08].map((dx, i) => add(new ConeGeometry(0.06, 0.2, 6), YELLOW, -1.25 + dx, G + 0.8, -0.56, { delay: 0.25 + i * 0.03, flat: true, noInk: true }));

  // The counter he jumped from: a heap of flour, a rolling pin, his phone squashed flat.
  const counter = box(0.9, 0.8, 0.5, 0xc8c4bc, -1.6, G, 0.5, { delay: 0.2 });
  decorate(counter, new BoxGeometry(0.9, 0.04, 0.01), 0x8a8690, [[0, 0.7, 0.251]]);
  add(new ConeGeometry(0.18, 0.16, 10), FLOUR, -1.85, G + 0.8, 0.45, { delay: 0.3 });
  add(new SphereGeometry(0.04, 8, 6).scale(1, 1, 8), 0x8a6a48, -1.4, G + 0.8, 0.42, { delay: 0.32, rotation: [0, 0.5, 0] });
  const phone = box(0.2, 0.015, 0.34, 0x1c1b24, -1.6, G + 0.8, 0.58, { delay: 0.34, rotation: [0, -0.4, 0] });
  decorate(phone, new BoxGeometry(0.16, 0.004, 0.012), 0x9fdcff, [
    [0, 0.016, -0.04, 0],
    [0.02, 0.016, 0.05, 0],
  ]);

  // The house with the balcony the thug fell from.
  facade(kit, 1.05, -1.25, G, 0.1, { width: 1.5, height: 2.8, color: 0x3a2f4e, windows: 2, floors: 3, balcony: true });

  // Impasto, broad and floury, one hand flat as a door, the other a fist over his head.
  const baker = figure(kit, {
    x: -0.3,
    z: 0.3,
    y: G,
    facing: 0.45,
    height: 2.5,
    build: "broad",
    skin: 0xd8a888,
    hair: { style: "curly", color: 0x1e1614 },
    face: { mouth: "frown", brows: "angry" },
    top: { kind: "apron", color: 0xe8e4dc, accent: 0x2a4a8a, sleeves: "long" },
    bottom: { kind: "trousers", color: 0x2a2a34 },
    shoes: 0x2a2622,
    arms: ["up", [0.95, 1.5, 0.3]],
    legs: "wide",
    delay: 0.8,
  });
  // The apron hangs to the knees; flour in his curls.
  add(new BoxGeometry(0.58, 0.6, 0.04), 0x2a4a8a, ...baker.at(0, 0.5, 0.3), { delay: 1.2, rotation: [0, 0.45, 0] });
  [-0.12, 0.05, 0.15].forEach((dx, i) => ball(0.035, FLOUR, ...baker.at(dx, 2.5 + (i % 2) * 0.04, 0.05), { delay: 1.4, noInk: true }));

  // The swollen arms: the right a fist over his head, the left a flat paddle of dough.
  const [fistAt, palmAt] = baker.hands;
  const fist = ball(0.36, DOUGH, fistAt[0], fistAt[1] - 0.3, fistAt[2], { delay: 1.5 });
  limb(kit, baker.elbows[0], fistAt, 0.16, 0.22, DOUGH, { delay: 1.45 });
  const elbow = new Vector3(...baker.elbows[1]);
  const dir = new Vector3(...palmAt).sub(elbow).normalize();
  const c = new Vector3(...palmAt).addScaledVector(dir, 0.42);
  limb(kit, baker.elbows[1], [c.x - dir.x * 0.3, c.y - dir.y * 0.3, c.z - dir.z * 0.3], 0.17, 0.25, DOUGH, { delay: 1.45 });
  const turn = Math.atan2(dir.x, dir.z) - Math.PI / 2;
  const palm = add(new SphereGeometry(0.5, 18, 12).scale(0.38, 1, 0.9), DOUGH, c.x, c.y - 0.5, c.z, { delay: 1.5, rotation: [0, turn, 0] });
  const across = new Vector3(Math.cos(turn + Math.PI / 2), 0, -Math.sin(turn + Math.PI / 2));
  [-0.27, -0.09, 0.09, 0.27].forEach((k, i) => {
    const base: Point = [c.x + across.x * k, c.y + 0.32, c.z + across.z * k];
    limb(kit, base, [base[0] + dir.x * 0.12, base[1] + 0.34 - Math.abs(k) * 0.3, base[2] + dir.z * 0.12], 0.1, 0.09, DOUGH, { delay: 1.55 + i * 0.02 });
  });
  const thumbBase: Point = [c.x + across.x * 0.38, c.y - 0.05, c.z + across.z * 0.38];
  limb(kit, thumbBase, [thumbBase[0] + across.x * 0.18 + dir.x * 0.1, thumbBase[1] + 0.2, thumbBase[2] + across.z * 0.18], 0.1, 0.09, DOUGH, { delay: 1.6 });
  decorate(palm, new BoxGeometry(0.06, 0.06, 0.06), FLOUR, [
    [0.19, 0.6, 0.1],
    [0.19, 0.3, -0.2],
    [0.19, 0.75, -0.15],
  ]);

  // The thug, swept off the balcony, tumbling head first in a cloud of flour.
  const thug = figure(kit, {
    x: 0,
    z: 0,
    y: 0,
    height: 1.95,
    skin: 0xc89a7a,
    headwear: { kind: "hood", color: 0x2a2a3a },
    face: { mouth: "open", brows: "worried" },
    top: { kind: "hoodie", color: 0x2a2a3a },
    bottom: { kind: "trousers", color: 0x1f2230 },
    arms: ["up", "wave"],
    legs: "stride",
    delay: 1.7,
  });
  const fall = rig(thug.parts, [0, 1.0, 0]);
  fall.rotation.order = "YXZ";
  const flight: Point = [1.55, G + 2.2, 1.15];
  fall.position.set(...flight);
  const cloud = (
    [
      [1.0, 1.4, 0.6, 0.18],
      [1.25, 1.2, 0.95, 0.14],
      [0.85, 1.85, 0.75, 0.12],
      [1.55, 2.15, 0.7, 0.13],
      [0.7, 1.3, 0.25, 0.16],
    ] as [number, number, number, number][]
  ).map(([x, y, z, r], i) => ball(r, FLOUR, x, G + y, z, { delay: 1.6 + i * 0.04, noInk: true }));
  motes(14, FLOUR, 0.035, [0.4, G + 0.8, -0.2], [1.8, G + 2.6, 1.2], 1.8);

  // The price: his pizza peel, snapped in two.
  box(0.42, 0.03, 0.38, 0x8a6a48, -0.55, G, 1.5, { delay: 0.5, rotation: [0, 0.6, 0] });
  limb(kit, [-0.95, G + 0.03, 1.25], [-1.45, G + 0.03, 1.05], 0.025, 0.025, 0x6a4a30, { delay: 0.52 });
  box(0.05, 0.02, 0.05, INK, -0.93, G + 0.02, 1.27, { delay: 0.55, flat: true, noInk: true });

  const cloudY = cloud.map((puff) => puff.position.y);
  const swell = [palm, fist].map((part) => part.children.map((mesh) => mesh.scale.clone()));
  tick((t) => {
    // The thug tumbles, the flour drifts, the dough keeps rising, the oven roars.
    fall.rotation.set(0.25, -0.6, -1.9 + Math.sin(t * 1.3) * 0.18);
    fall.position.y = flight[1] + Math.sin(t * 1.3) * 0.05;
    cloud.forEach((puff, i) => (puff.position.y = cloudY[i] + Math.sin(t * 1.1 + i) * 0.05));
    const rise = 1 + (Math.sin(t * 1.6) + 1) * 0.03;
    [palm, fist].forEach((part, k) => part.children.forEach((mesh, i) => mesh.scale.copy(swell[k][i]).multiplyScalar(rise)));
    fire.forEach((flame, i) => (flame.children[0].scale.y = 0.8 + Math.abs(Math.sin(t * 7 + i * 2)) * 0.4));
    colorOf(fire[0]).setHex(Math.sin(t * 5) > 0 ? YELLOW : ORANGE);
  });

  return { width: 4.9, height: 4.4, lookY: 1.6 };
}
