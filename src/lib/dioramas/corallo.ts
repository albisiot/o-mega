import { BoxGeometry, ExtrudeGeometry, Shape, SphereGeometry, TorusGeometry } from "three";
import { CYAN, ORANGE, limb, octagonBase, type Framing, type Kit, type Point } from "@/lib/diorama-kit";
import { figure } from "@/lib/diorama-figure";
import { bollard, crate, lamp } from "@/lib/diorama-props";

/**
 * Corallo (P372): the coral-cutter of the Convitto has jumped from the night quay and driven his
 * coral-armoured knee into the smugglers' speedboat, which splits in a V round him in a crown of
 * spray; red coral spikes over his navy fisherman's sweater, a crab riding his shoulder, one
 * smuggler in the water with his arm up, contraband crates bobbing. He was slow getting here:
 * the snail on the quay made it first.
 */
export function corallo(kit: Kit): Framing {
  const { add, box, ball, decorate, tick } = kit;
  const WATER = 0x0e3a4e;
  const FOAM = 0xcfeef7;
  const STONE = 0x5d6680;
  const HULL = 0xd8dce4;
  const CORAL = 0xff4a5e;
  const CORAL_DARK = 0xc02a4a;
  const F = octagonBase(kit, WATER);

  // The quay he jumped from: stone blocks, a kerb, a bollard, a lamp and the snail that beat him.
  const Q = F + 0.5;
  const quay = box(2.6, 0.5, 0.8, STONE, 0, F, -1.55, { delay: 0.1, ink: 1.02 });
  decorate(quay, new BoxGeometry(0.014, 0.5, 0.01), 0x46506a, [-0.9, -0.3, 0.3, 0.9].map((x) => [x, 0.25, 0.401] as Point));
  decorate(quay, new BoxGeometry(2.6, 0.014, 0.01), 0x46506a, [[0, 0.25, 0.401]]);
  box(2.64, 0.06, 0.22, 0x7c86a0, 0, Q, -1.25, { delay: 0.14 });
  bollard(kit, -0.85, -1.5, Q + 0.06, 0.2);
  const light = lamp(kit, 0.85, -1.7, Q + 0.06, 0.24, 1.9, ORANGE);
  const shell = ball(0.08, 0xc89a6a, -0.25, Q + 0.07, -1.28, { delay: 0.3 });
  decorate(shell, new TorusGeometry(0.045, 0.012, 6, 16), 0x7a4a2a, [[0, 0.08, 0.075]]);
  box(0.22, 0.05, 0.07, 0x9aa0ab, -0.2, Q + 0.06, -1.24, { delay: 0.32 });
  [-0.03, 0.03].forEach((dz) => box(0.012, 0.1, 0.012, 0x9aa0ab, -0.1, Q + 0.1, -1.24 + dz, { delay: 0.34, noInk: true }));
  box(0.5, 0.004, 0.03, 0x9fe8ff, -0.55, Q + 0.061, -1.27, { delay: 0.34, flat: true, noInk: true });

  // The speedboat broken in two round the point he hit: two halves tipped up in a V.
  const BX = 0.31;
  const BZ = 0.82;
  const half = (points: [number, number][], scale: number, depth: number) => {
    const shape = new Shape();
    shape.moveTo(points[0][0] * scale, points[0][1] * scale);
    points.slice(1).forEach(([x, y]) => shape.lineTo(x * scale, y * scale));
    shape.closePath();
    return new ExtrudeGeometry(shape, { depth, bevelEnabled: false }).rotateX(-Math.PI / 2);
  };
  const bow: [number, number][] = [
    [0, -0.33], [0.5, -0.32], [0.8, -0.22], [0.98, 0], [0.8, 0.22], [0.5, 0.32], [0, 0.33], [0.08, 0.2], [-0.02, 0.08], [0.07, -0.06], [-0.03, -0.2],
  ];
  const stern: [number, number][] = [
    [-0.85, -0.3], [0.03, -0.33], [-0.06, -0.2], [0.04, -0.05], [-0.06, 0.1], [0.03, 0.33], [-0.85, 0.3],
  ];
  const halves = [bow, stern].map((outline, i) => {
    const part = add(half(outline, 1, 0.32), HULL, BX + (i ? -0.06 : 0.06), F - 0.12, BZ, { delay: 0.4 + i * 0.05, rotation: [0, 0, i ? -0.45 : 0.55] });
    decorate(part, half(outline, 1.02, 0.05), 0xff2e6c, [[0, 0.18, 0]]);
    decorate(part, half(outline, 0.88, 0.03), 0x2a3a52, [[0, 0.31, 0]]);
    return part;
  });
  decorate(halves[0], new BoxGeometry(0.04, 0.2, 0.5), CYAN, [[0.45, 0.42, 0, 0.5]]);
  decorate(halves[1], new BoxGeometry(0.2, 0.34, 0.2), 0x23222b, [[-0.9, 0.24, 0]]);
  const planks = [0, 1, 2].map((k) => box(0.36, 0.04, 0.09, k === 1 ? 0x5e4a3a : HULL, BX - 0.3 + k * 0.3, F + 0.55 + (k % 2) * 0.2, BZ + 0.45 - k * 0.1, { delay: 0.9 + k * 0.04 }));

  // The splash: a crown of foam round the hit, spray and a ring spreading on the water.
  const crown: Point[] = [];
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2 + 0.3;
    const front = Math.sin(a) > 0.5;
    const base: Point = [BX + Math.cos(a) * 0.5, F - 0.02, BZ + Math.sin(a) * 0.42];
    const tip: Point = [BX + Math.cos(a) * 0.85, F + (front ? 0.3 : 0.55 + (k % 3) * 0.15), BZ + Math.sin(a) * 0.72];
    limb(kit, base, tip, 0.08, 0.01, FOAM, { delay: 0.8 + k * 0.02 });
    crown.push(tip);
  }
  const spray = crown.map((p, k) => ball(0.035, FOAM, p[0], p[1], p[2], { delay: 1, noInk: true, flat: k % 2 === 0 }));
  const wave = add(new TorusGeometry(0.75, 0.025, 6, 36).rotateX(Math.PI / 2), FOAM, BX, F + 0.003, BZ, { delay: 0.8, flat: true, noInk: true });

  // Contraband crates afloat, and a smuggler in the water up to his chest, an arm up.
  const crates = [crate(kit, -0.75, 1.45, F - 0.14, 0.5, 0.32, 0x5e4a3a, 0.4), crate(kit, 1.45, 1.1, F - 0.12, 0.55, 0.3, 0x6b5442, -0.3)];
  const smuggler = figure(kit, {
    x: -1.35,
    z: 0.75,
    y: F - 1.28,
    facing: 0.6,
    height: 2.3,
    skin: 0xd8a888,
    hair: { style: "short", color: 0x2a1e1c },
    face: { mouth: "open", brows: "worried", beard: "stubble" },
    headwear: { kind: "beanie", color: 0x23222b },
    top: { kind: "jacket", color: 0x2b2f3a, accent: 0x3a4050 },
    arms: [[-0.35, 2.3, 0.2], [0.55, 1.4, 0.35]],
    delay: 0.6,
  });
  smuggler.parts.forEach((part) => (part.visible = part.position.y > F - 0.4));
  const ripple = add(new TorusGeometry(0.3, 0.018, 6, 30).rotateX(Math.PI / 2), FOAM, -1.35, F + 0.003, 0.75, { delay: 0.7, flat: true, noInk: true });

  // Corallo: heavy, bearded, in his navy sweater, coming down knee first, arms flung out. His
  // legs are his own: the right knee driven down, the left leg trailing behind.
  const u = 2.5 / 2.4;
  const TROUSERS = 0x343a4e;
  const man = figure(kit, {
    x: 0.4,
    z: 0.35,
    y: F - 0.05,
    facing: 0.3,
    height: 2.5,
    build: "heavy",
    skin: 0xb07850,
    hair: { style: "curly", color: 0x1a1618 },
    face: { mouth: "frown", brows: "angry", beard: "full", beardColor: 0x1a1618 },
    top: { kind: "shirt", color: 0x1e2a52 },
    bottom: { kind: "trousers", color: TROUSERS },
    scarf: 0x1e2a52,
    arms: [[-0.95, 1.75, 0.25], [0.95, 1.85, 0.15]],
    delay: 1,
  });
  man.parts.slice(0, 6).forEach((part) => (part.visible = false));
  decorate(man.parts[7], new BoxGeometry(0.02, 0.5, 0.01), 0x2c3a6a, [
    [-0.12, 0.3, 0.33],
    [0, 0.3, 0.34],
    [0.12, 0.3, 0.33],
  ]);
  const knees: Point[] = [];
  (
    [
      [[-0.17 * u, 1.08 * u, 0], [-0.3 * u, 0.6, 0.42], [-0.3 * u, 0.7, -0.12], [-0.3 * u, 0.42, -0.22]],
      [[0.17 * u, 1.08 * u, 0], [0.45 * u, 0.8, -0.22], [0.75 * u, 1.0, -0.5], [0.8 * u, 0.78, -0.62]],
    ] as Point[][]
  ).forEach(([hip, knee, ankle, toe], i) => {
    const [h, k, a, f] = [hip, knee, ankle, toe].map((p) => man.at(...p));
    limb(kit, h, k, 0.16, 0.14, TROUSERS, { delay: 1.02 + i * 0.02 });
    ball(0.14, TROUSERS, k[0], k[1] - 0.14, k[2], { delay: 1.04 + i * 0.02 });
    limb(kit, k, a, 0.135, 0.11, TROUSERS, { delay: 1.06 + i * 0.02 });
    limb(kit, a, f, 0.1, 0.09, 0x1c1a20, { delay: 1.08 + i * 0.02 });
    knees.push(k);
  });

  // The hit: a burst of spikes under the knee, and speed lines above his shoulders.
  const right: Point = [Math.cos(0.33), 0, -Math.sin(0.33)];
  const hit: Point = [knees[0][0], knees[0][1] - 0.2, knees[0][2] + 0.12];
  const burst = Array.from({ length: 9 }, (_, k) => {
    const a = -0.35 + (k / 8) * (Math.PI + 0.7);
    const dir: Point = [right[0] * Math.cos(a), Math.sin(a), right[2] * Math.cos(a)];
    const length = k % 2 ? 0.32 : 0.5;
    const from: Point = [hit[0] + dir[0] * 0.2, hit[1] + dir[1] * 0.2, hit[2] + dir[2] * 0.2];
    return limb(kit, from, [from[0] + dir[0] * length, from[1] + dir[1] * length, from[2] + dir[2] * length], 0.045, 0.004, k % 2 ? FOAM : 0xff2e6c, { delay: 1.5 + k * 0.02, flat: true, noInk: true });
  });
  const lines = [-0.75, -0.5, 0.55, 0.8].map((dx, k) => {
    const p = man.at(dx, 2.35 + (k % 2) * 0.25, -0.15);
    return box(0.025, 0.5 - (k % 2) * 0.15, 0.025, k % 2 ? CYAN : FOAM, p[0], p[1], p[2], { delay: 1.6 + k * 0.03, flat: true, noInk: true });
  });

  // Coral growing on him: plates with spikes on shoulders, forearms and knees.
  const coral = (at: Point, dir: Point, size: number, delay: number) => {
    ball(0.1 * size, CORAL_DARK, at[0], at[1] - 0.06 * size, at[2], { delay });
    const tip: Point = [at[0] + dir[0] * 0.4 * size, at[1] + dir[1] * 0.4 * size, at[2] + dir[2] * 0.4 * size];
    limb(kit, at, tip, 0.05 * size, 0.012, CORAL, { delay: delay + 0.03 });
    [-1, 1].forEach((side, k) => {
      const mid: Point = [(at[0] + tip[0]) / 2, (at[1] + tip[1]) / 2, (at[2] + tip[2]) / 2];
      const twig: Point = [mid[0] + side * 0.16 * size, mid[1] + 0.1 * size, mid[2] + (k ? 0.08 : -0.08) * size];
      limb(kit, mid, twig, 0.03 * size, 0.01, CORAL, { delay: delay + 0.05 });
    });
  };
  [-1, 1].forEach((side, i) => {
    coral(man.at(side * 0.42 * u, 1.76 * u, 0.02), [side * 0.6, 1, -0.1], 1.1, 1.6 + i * 0.05);
    if (side < 0) coral(man.at(side * 0.3 * u, 1.78 * u, 0.1), [side * 0.2, 1, 0.3], 0.8, 1.65);
    const [e, h] = [man.elbows[i], man.hands[i]];
    coral([e[0] * 0.5 + h[0] * 0.5, e[1] * 0.5 + h[1] * 0.5 + 0.05, e[2] * 0.5 + h[2] * 0.5], [0, 1, 0.2], 0.9, 1.7 + i * 0.05);
  });
  coral([knees[0][0], knees[0][1] + 0.02, knees[0][2] + 0.1], [-0.3, -0.2, 1], 1.3, 1.8);
  coral([knees[1][0], knees[1][1] - 0.08, knees[1][2]], [0.4, -1, -0.2], 0.9, 1.85);

  // The crab that came up with the coral, on his left shoulder, snapping.
  const perch = man.at(0.28 * u, 1.73 * u, 0.06);
  add(new SphereGeometry(0.08, 12, 8).scale(1.3, 0.6, 1), ORANGE, perch[0], perch[1], perch[2], { delay: 1.9 });
  const claws = [-1, 1].map((side) => ball(0.04, ORANGE, perch[0] + side * 0.11, perch[1] + 0.06, perch[2] + 0.06, { delay: 1.95 }));

  const lineRest = lines.map((part) => part.position.y);
  const plankRest = planks.map((part) => part.position.y);
  const crateRest = crates.map((part) => part.position.y);
  const sprayRest = spray.map((part) => part.position.y);
  tick((t) => {
    // The spray flies up and falls, the planks spin, the crates bob, the crab snaps.
    spray.forEach((part, k) => {
      const s = (t * 0.9 + k * 0.13) % 1;
      part.position.y = sprayRest[k] + s * 0.5 - s * s * 0.7;
    });
    planks.forEach((part, k) => {
      part.rotation.set(t * (1 + k * 0.4), k, t * 0.8 + k);
      part.position.y = plankRest[k] + Math.sin(t * 1.5 + k) * 0.05;
    });
    crates.forEach((part, k) => (part.position.y = crateRest[k] + Math.sin(t * 2 + k * 2) * 0.03));
    const k = (t / 1.2) % 1;
    const r = (t / 1.8) % 1;
    ripple.children[0].scale.set(1 + r, 1, 1 + r);
    wave.children[0].scale.set(0.8 + k * 0.6, 1, 0.8 + k * 0.6);
    claws.forEach((claw, i) => (claw.position.y = perch[1] + 0.06 + Math.abs(Math.sin(t * 4 + i)) * 0.04));
    light.visible = Math.floor(t * 5) % 17 !== 9;
    burst.forEach((spike, i) => spike.children[0].scale.set(1, 0.85 + 0.15 * Math.sin(t * 9 + i), 1));
    lines.forEach((line, i) => (line.position.y = lineRest[i] + ((t * 1.4 + i * 0.3) % 1) * 0.3));
  });

  return { width: 4.9, height: 4.4, lookY: 1.35 };
}
