import { BoxGeometry, SphereGeometry, TetrahedronGeometry, Vector3 } from "three";
import { CYAN, MAGENTA, YELLOW, limb, octagonBase, type Framing, type Kit, type Point } from "@/lib/diorama-kit";
import { figure } from "@/lib/diorama-figure";
import { floor } from "@/lib/diorama-props";

/**
 * Pinza (P359): the former port crane operator, now the Fucina's, is planted on the ledge of a
 * bank's facade with her arms folded, bored, while the four yellow hydraulic arms on her harness
 * do the work: two claws bite into the stone, two have torn the armoured window out of the wall
 * and hold it up, glass still raining from it. She looks at us. The alarm bell rings, but she is
 * louder: her harness rattles and coughs black smoke, and of minds and magic she knows nothing.
 */
export function pinza(kit: Kit): Framing {
  const { add, box, cylinder, ball, decorate, tick } = kit;
  const STONE = 0x4a4660;
  const STEEL = 0x2a2e3a;
  const CHROME = 0xa8b0bc;
  const JOINT = 0x26242e;
  const F = octagonBase(kit, 0x1c1b26);
  const G = floor(kit, F, 0.06, 0x30303e, 0x22222c, 0.45);

  // The bank: a stone facade with pilasters and a cornice, the ledge, the torn-out window.
  const facade = box(3.4, 3.2, 0.35, STONE, 0, G, -1.05, { delay: 0.1, ink: 1.02 });
  decorate(facade, new BoxGeometry(0.28, 3.2, 0.06), 0x56526e, [
    [-1.45, 1.6, 0.18],
    [1.55, 1.6, 0.18],
  ]);
  decorate(facade, new BoxGeometry(0.4, 0.6, 0.01), YELLOW, [[-1.0, 2.0, 0.176]]);
  decorate(facade, new BoxGeometry(0.72, 1.05, 0.01), 0x0c0e16, [[0.95, 1.95, 0.176]]);
  box(3.5, 0.16, 0.5, 0x56526e, 0, G + 3.2, -1.0, { delay: 0.2 });
  box(3.4, 0.8, 0.55, 0x3e3a52, 0, G, -0.65, { delay: 0.15 });
  [
    [0.6, 2.45, 0.12],
    [1.3, 2.4, 0.1],
    [0.62, 1.42, 0.09],
    [1.32, 1.5, 0.1],
  ].forEach(([x, y, s], i) => ball(s, STONE, x, G + y, -0.83, { delay: 0.3 + i * 0.03 }));

  // The alarm bell on the facade, ringing.
  const bell = add(new SphereGeometry(0.18, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(Math.PI / 2), MAGENTA, 0.3, G + 2.85, -0.87, { delay: 0.35 });

  // Pinza on the ledge, arms folded, her harness against the wall.
  const T = G + 0.8;
  const crane = figure(kit, {
    x: -0.25,
    z: -0.55,
    y: T,
    facing: 0.35,
    height: 2.25,
    build: "heavy",
    skin: 0xd8947c,
    hair: { style: "wild", color: 0xc8b890 },
    face: { mouth: "frown", brows: "angry" },
    top: { kind: "jacket", color: 0xc8d43a, accent: 0xaab432 },
    bottom: { kind: "trousers", color: 0x23232e },
    shoes: 0x1c1b22,
    arms: ["crossed", "crossed"],
    legs: "wide",
    delay: 0.8,
  });
  [0.45, 0.25].forEach((y) => box(0.8, 0.06, 0.62, 0x9a9ea8, ...crane.at(0, 1.08 + y, 0), { delay: 1.25, rotation: [0, 0.35, 0], noInk: true }));
  const harness = box(0.6, 0.7, 0.22, STEEL, ...crane.at(0, 1.15, -0.38), { delay: 1.3, rotation: [0, 0.35, 0] });
  const exhaust = cylinder(0.045, 0.045, 0.32, JOINT, ...crane.at(0.42, 1.55, -0.4), { delay: 1.35 }, 8);
  const smoke = [0, 1, 2].map((k) => ball(0.05 + k * 0.025, 0x4a4656, ...crane.at(0.45, 1.95 + k * 0.15, -0.4), { delay: 1.4, noInk: true }));
  [-1, 1].forEach((s) => box(0.07, 0.55, 0.04, STEEL, ...crane.at(s * 0.2, 1.2, 0.26), { delay: 1.32, rotation: [0, 0.35, 0] }));

  // The torn-out window: an armoured grille with cracked glass.
  const grille = box(0.72, 1.0, 0.06, STEEL, 1.3, G + 1.35, 0.15, { delay: 1.2, rotation: [0.3, -0.5, 0.15] });
  decorate(grille, new BoxGeometry(0.03, 0.95, 0.04), CHROME, [-0.25, -0.08, 0.09, 0.26].map((x) => [x, 0.5, 0.04] as [number, number, number]));
  decorate(grille, new BoxGeometry(0.66, 0.03, 0.04), CHROME, [
    [0, 0.33, 0.04],
    [0, 0.67, 0.04],
  ]);
  decorate(grille, new BoxGeometry(0.2, 0.012, 0.01), CYAN, [
    [-0.15, 0.8, 0.032, 0.6],
    [0.12, 0.2, 0.032, -0.4],
  ]);
  const shards = [0, 1, 2, 3].map((k) => add(new TetrahedronGeometry(0.05), CYAN, 1.05 + k * 0.12, G + 1.4, 0.1 + (k % 2) * 0.2, { delay: 1.5, flat: true }));
  // What fell already: glass and stone at the foot of the bank.
  [
    [0.9, 0.6, 0.1],
    [1.35, 0.8, 0.08],
    [1.6, 0.45, 0.06],
  ].forEach(([x, z, s], i) => ball(s, STONE, x, G, z, { delay: 0.5 + i * 0.03 }));
  [
    [1.1, 0.85],
    [0.7, 1.0],
    [1.5, 1.1],
    [1.25, 0.4],
  ].forEach(([x, z], i) => add(new TetrahedronGeometry(0.05), CYAN, x, G, z, { delay: 0.55 + i * 0.02, flat: true, rotation: [i, i * 2, 0] }));

  // The four hydraulic arms: segments, pistons, joints and two-fingered claws.
  const up = new Vector3(0, 1, 0);
  const hydraulic = (from: Point, to: Point, bulge: Point, delay: number) => {
    const elbow: Point = [(from[0] + to[0]) / 2 + bulge[0], (from[1] + to[1]) / 2 + bulge[1], (from[2] + to[2]) / 2 + bulge[2]];
    limb(kit, from, elbow, 0.075, 0.07, YELLOW, { delay });
    limb(kit, elbow, to, 0.07, 0.06, YELLOW, { delay: delay + 0.04 });
    [from, elbow].forEach((a, i) => {
      const b = i ? to : elbow;
      const off = new Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).cross(up).normalize().multiplyScalar(0.09);
      limb(kit, [a[0] + off.x, a[1] + 0.05, a[2] + off.z], [b[0] + off.x, b[1] + 0.05, b[2] + off.z], 0.022, 0.022, CHROME, { delay: delay + 0.06 });
    });
    ball(0.1, JOINT, elbow[0], elbow[1] - 0.1, elbow[2], { delay: delay + 0.05 });
    ball(0.08, JOINT, to[0], to[1] - 0.08, to[2], { delay: delay + 0.08 });
    const d = new Vector3(to[0] - elbow[0], to[1] - elbow[1], to[2] - elbow[2]).normalize();
    const s = d.clone().cross(up).normalize();
    [-1, 1].forEach((k) => {
      const p1: Point = [to[0] + d.x * 0.12 + s.x * k * 0.1, to[1] + d.y * 0.12 + k * 0.04, to[2] + d.z * 0.12 + s.z * k * 0.1];
      const p2: Point = [to[0] + d.x * 0.26 + s.x * k * 0.03, to[1] + d.y * 0.26, to[2] + d.z * 0.26 + s.z * k * 0.03];
      limb(kit, to, p1, 0.035, 0.03, YELLOW, { delay: delay + 0.1 });
      limb(kit, p1, p2, 0.03, 0.012, JOINT, { delay: delay + 0.12 });
    });
  };
  hydraulic(crane.at(-0.25, 1.75, -0.42), [-1.2, G + 2.95, -0.75], [-0.05, 0.4, 0.3], 1.4);
  hydraulic(crane.at(-0.28, 1.3, -0.42), [-1.5, G + 1.55, -0.75], [-0.1, 0.25, 0.35], 1.45);
  hydraulic(crane.at(0.25, 1.75, -0.42), [1.0, G + 2.25, 0.2], [0.0, 0.45, 0.15], 1.5);
  hydraulic(crane.at(0.28, 1.3, -0.42), [1.15, G + 1.3, 0.0], [0.05, -0.15, 0.4], 1.55);

  const rattle = harness.position.clone();
  tick((t) => {
    // The bell rings, the harness rattles and coughs smoke, glass rains from the window.
    bell.rotation.z = Math.sin(t * 40) * 0.12;
    harness.position.set(rattle.x + Math.sin(t * 50) * 0.008, rattle.y, rattle.z);
    exhaust.rotation.z = Math.sin(t * 45) * 0.06;
    smoke.forEach((puff, k) => {
      const u = (t * 0.6 + k / 3) % 1;
      const p = crane.at(0.45 + u * 0.15, 1.9 + u * 0.6, -0.4);
      puff.position.set(p[0], p[1], p[2]);
    });
    shards.forEach((shard, k) => {
      const u = (t * 0.7 + k / 4) % 1;
      shard.position.y = G + 1.4 - u * 1.3;
      shard.rotation.set(u * 6, u * 4 + k, 0);
      shard.visible = u < 0.9;
    });
  });

  return { width: 4.9, height: 4.6, lookY: 1.8 };
}
