import { BoxGeometry, CatmullRomCurve3, Group, TorusGeometry, Vector3 } from "three";
import { MAGENTA, ORANGE, limb, octagonBase, type Framing, type Kit, type Point } from "@/lib/diorama-kit";
import { figure, type FigureSpec } from "@/lib/diorama-figure";
import { crate, facade, floor } from "@/lib/diorama-props";

/** Moves parts into one group turning about `pivot` (in their parent's frame), to tilt them as one. */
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
 * Miasma (P361): the Fucina's furnace worker vaults a police barricade one-handed, gas mask
 * pushed up on his forehead, and breathes out a long violet cloud that rolls back over the
 * riot police behind it: one sleeps slumped on a crate, his shield fallen, the other flat on the
 * cobbles, sleep rising from them in little rings while the barricade's lamp blinks. His lungs
 * are in pieces: between breaths he coughs up soot.
 */
export function miasma(kit: Kit): Framing {
  const { box, cylinder, ball, decorate, tick, motes } = kit;
  const VIOLET = 0x9b5cff;
  const LILAC = 0xc07aff;
  const F = octagonBase(kit, 0x1c1b26);
  const G = floor(kit, F, 0.06, 0x2c2e3a, 0x1e2029, 0.4);

  facade(kit, 0.65, -1.55, G, 0.1, { width: 1.7, height: 2.5, color: 0x3a2f4e, windows: 3, floors: 3 });

  // The barricade: posts, rails and a striped panel, with its warning lamp.
  const BZ = 0.25;
  const BY = G + 0.87;
  const [X0, X1] = [-0.8, 1.1];
  [X0, X1].forEach((x) => {
    cylinder(0.03, 0.03, 0.87, 0xa8b0bc, x, G, BZ, { delay: 0.2 }, 8);
    box(0.06, 0.04, 0.5, 0x5a5e6e, x, G, BZ, { delay: 0.2 });
  });
  limb(kit, [X0, BY, BZ], [X1, BY, BZ], 0.03, 0.03, 0xa8b0bc, { delay: 0.24 });
  limb(kit, [X0, G + 0.15, BZ], [X1, G + 0.15, BZ], 0.025, 0.025, 0xa8b0bc, { delay: 0.24 });
  for (let k = 1; k < 9; k++) box(0.02, 0.4, 0.02, 0xa8b0bc, X0 + k * ((X1 - X0) / 9), G + 0.15, BZ, { delay: 0.26, noInk: true });
  const panel = box(X1 - X0, 0.3, 0.03, 0xe8e4dc, (X0 + X1) / 2, G + 0.55, BZ, { delay: 0.28 });
  decorate(
    panel,
    new BoxGeometry(0.1, 0.38, 0.035),
    MAGENTA,
    [-0.8, -0.5, -0.2, 0.1, 0.4, 0.7].map((x) => [x, 0.15, 0, 0.6] as [number, number, number, number]),
  );
  const beacon = ball(0.07, ORANGE, X1, BY + 0.02, BZ, { delay: 0.4, flat: true });

  // Miasma, built at the origin, then set with his front boot on the rail, the other knee trailing behind.
  const H = 2.35;
  const u = H / 2.4;
  const worker = figure(kit, {
    x: 0,
    z: 0,
    y: 0,
    height: H,
    build: "slim",
    skin: 0xc8b088,
    hair: { style: "short", color: 0x3a3a40 },
    face: { mouth: "open", brows: "angry", beard: "stubble", beardColor: 0x8a8a90, marks: 0x8a7a5a },
    top: { kind: "jacket", color: 0x2a3440, accent: 0x222a34 },
    bottom: { kind: "trousers", color: 0x2a3440 },
    shoes: 0x14121c,
    gloves: 0x1c1b22,
    arms: [
      [-0.75, 1.05, 0.25],
      [0.55, 1.35, 0.5],
    ],
    legs: "kneel",
    delay: 0.8,
  });
  const crown = (2.14 - 1.08 * 0.28) * u;
  const mask = [
    box(0.26, 0.12, 0.12, 0x26242e, 0, crown + 0.15, 0.08, { delay: 1.4 }),
    ...[-1, 1].map((s) => cylinder(0.055, 0.055, 0.08, 0x4a4e5a, s * 0.12, crown + 0.14, 0.13, { delay: 1.45 }, 10)),
  ];
  mask.slice(1).forEach((part) => part.rotation.set(Math.PI / 2, 0, 0));
  decorate(worker.parts[7], new BoxGeometry(0.14, 0.1, 0.02), 0x14121c, [
    [-0.12, 0.45, 0.2],
    [0.1, 0.2, 0.2],
  ]);
  const boot = new Vector3(0.17 * u, 0, 0.51 * u);
  const vault = rig([...worker.parts, ...mask], [boot.x, boot.y, boot.z]);
  vault.rotation.order = "YXZ";
  vault.rotation.set(0.15, 0.35, 0.05);
  vault.position.set(-0.05, BY + 0.03, BZ);
  const mouth = new Vector3(0, crown - 0.1 * u, 0.21).sub(boot).applyEuler(vault.rotation).add(vault.position);

  // The guards behind the barricade, asleep: one slumped on a crate, one flat on the cobbles.
  const riot = (spec: Partial<FigureSpec>) =>
    figure(kit, {
      x: 0,
      z: 0,
      y: 0,
      height: 2.15,
      build: "broad",
      skin: 0xc89a7a,
      headwear: { kind: "helmet", color: 0x1e2a44, accent: 0x6a8aa8 },
      face: { mouth: "open", brows: "none", mask: "visor", maskColor: 0x4a6a88 },
      top: { kind: "jacket", color: 0x1e2638, accent: 0x1a2030 },
      bottom: { kind: "trousers", color: 0x1a2030 },
      shoes: 0x14121c,
      gloves: 0x14121c,
      ...spec,
    });
  crate(kit, 1.25, -0.95, G, 0.3, 0.55, 0x4a3e3a, 0.1);
  const sitter = riot({ legs: "sit", arms: ["down", "down"], delay: 1.0 });
  const slump = rig(sitter.parts, [0, 0, 0]);
  slump.rotation.order = "YXZ";
  slump.rotation.set(-0.1, 0.1, -0.3);
  slump.position.set(1.25, G + 0.06, -0.85);
  box(0.55, 0.85, 0.05, 0x5a7a98, 0.55, G, -0.4, { delay: 1.1, rotation: [-1.25, 0.5, 0] });
  const sleeper = riot({ arms: ["down", "hip"], delay: 1.1 });
  const lie = rig(sleeper.parts, [0, 0, 0]);
  lie.rotation.order = "YXZ";
  lie.rotation.set(-Math.PI / 2, 0.08, 0);
  lie.position.set(-1.45, G + 0.25, 0.8);
  limb(kit, [-0.95, G + 0.03, 0.55], [-0.75, G + 0.03, 0.05], 0.03, 0.03, 0x14121c, { delay: 1.2 });

  // The breath: violet puffs flowing from his mouth back over the guards, growing as they go.
  const curve = new CatmullRomCurve3([
    mouth.clone().add(new Vector3(0.08, 0, 0.04)),
    mouth.clone().add(new Vector3(0.35, 0.15, -0.1)),
    new Vector3(0.95, G + 2.3, -0.6),
    new Vector3(1.3, G + 1.75, -0.95),
    new Vector3(0.2, G + 1.3, -0.9),
    new Vector3(-0.95, G + 0.85, -0.6),
    new Vector3(-1.45, G + 0.65, -0.1),
  ]);
  const puffs = Array.from({ length: 18 }, (_, k) => ball(0.13, k % 3 ? VIOLET : LILAC, mouth.x, mouth.y, mouth.z, { delay: 1.6 + k * 0.03, noInk: k % 2 === 1 }));
  motes(18, LILAC, 0.035, [-1.7, G + 0.3, -1.2], [1.7, G + 2.0, 0.0], 1.8);
  // The price: soot he coughs up between breaths.
  const soot = [0, 1].map((k) => ball(0.05 + k * 0.02, 0x3a3a44, mouth.x, mouth.y, mouth.z, { delay: 1.7 }));
  // Sleep, rising from the guards in little rings.
  const heads = [
    new Vector3(...sitter.head).applyEuler(slump.rotation).add(slump.position),
    new Vector3(...sleeper.head).applyEuler(lie.rotation).add(lie.position).add(new Vector3(0, 0.1, 0)),
  ];
  const sleepFrom = [heads[0], heads[1], heads[1]];
  const sleep = sleepFrom.map((at) => kit.add(new TorusGeometry(0.06, 0.012, 6, 16), 0x9fe8ff, at.x, at.y, at.z, { delay: 1.8, flat: true, noInk: true, rotation: [0, 0.35, 0] }));

  tick((t) => {
    // The breath flows and swells, soot comes up in coughs, the sleepers breathe out rings, the lamp blinks.
    puffs.forEach((puff, k) => {
      const s = (k / puffs.length + t * 0.07) % 1;
      const p = curve.getPoint(s);
      puff.position.set(p.x, p.y - 0.13 * (0.5 + s * 2.2), p.z);
      puff.children.forEach((mesh, i) => mesh.scale.setScalar((0.5 + s * 2.2) * (i === 1 ? 1.06 : 1)));
    });
    const cough = (t % 3.5) / 3.5;
    soot.forEach((puff, k) => {
      puff.position.set(mouth.x - 0.12 - cough * 0.4 - k * 0.1, mouth.y - 0.05 + cough * 0.2, mouth.z + 0.1 + k * 0.05);
      puff.visible = cough < 0.35;
    });
    sleep.forEach((ring, k) => {
      const s = (t * 0.35 + k / 3) % 1;
      ring.position.set(sleepFrom[k].x + Math.sin(s * 6) * 0.05, sleepFrom[k].y + 0.25 + s * 0.6, sleepFrom[k].z);
      ring.visible = s < 0.85;
    });
    beacon.visible = Math.floor(t * 2) % 2 === 0;
  });

  return { width: 4.9, height: 4.3, lookY: 1.5 };
}
