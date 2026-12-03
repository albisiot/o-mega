import { BoxGeometry, CatmullRomCurve3, ConeGeometry, Group, TorusGeometry, Vector3 } from "three";
import { MAGENTA, ORANGE, archMouth, archedWall, cable, limb, octagonBase, type Framing, type Kit, type Point } from "@/lib/diorama-kit";
import { figure } from "@/lib/diorama-figure";
import { floor, rubble } from "@/lib/diorama-props";

/** Moves parts into one group turning about `pivot` (in their parent's frame), to swing them as one. */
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
 * Radice (P352): the old gardener of the Convitto rises on a column of twisting roots that has
 * just burst through the cobbles of the charterhouse cloister, one gloved hand down commanding
 * them, the other cracking a long bramble studded with magenta thorns. The arcade and the well
 * stand behind her; at her feet lies the price, a motor strimmer choked by a vine, coughing
 * smoke: power tools and she do not get along.
 */
export function radice(kit: Kit): Framing {
  const { add, box, cylinder, ball, decorate, tick, motes } = kit;
  const STONE = 0x5d6680;
  const ROOT = 0x5a4632;
  const ROOT_DARK = 0x46382a;
  const MOSS = 0x3f7a3a;
  const F = octagonBase(kit, 0x1c1f26);
  const G = floor(kit, F, 0.06, 0x3a3e4c, 0x24262f, 0.3);

  // The cloister: three arches of the arcade, a tiled roof, ivy, and the well.
  [-1.0, 0, 1.0].forEach((x, i) => {
    add(archedWall(1.0, 2.1, 0.28, { x: 0, half: 0.3, spring: 1.0 }), STONE, x, G, -1.5, { delay: 0.1 + i * 0.04 });
    add(archMouth(0.3, 1.0), 0x15141e, x, G, -1.68, { delay: 0.12 + i * 0.04, flat: true, noInk: true });
  });
  box(3.15, 0.12, 0.55, 0x5a3a36, 0, G + 2.08, -1.45, { delay: 0.25, rotation: [0.3, 0, 0] });
  [-1.35, -0.55, 0.5, 1.2].forEach((x, i) => ball(0.13 + (i % 2) * 0.05, MOSS, x, G + 1.75 + (i % 2) * 0.2, -1.3, { delay: 0.3 + i * 0.03 }));
  const well = cylinder(0.32, 0.34, 0.5, STONE, -1.45, G, 0.6, { delay: 0.3 }, 14);
  decorate(well, new TorusGeometry(0.32, 0.03, 6, 20).rotateX(Math.PI / 2), 0x7c86a0, [[0, 0.5, 0]]);
  cylinder(0.28, 0.28, 0.02, 0x0e1a26, -1.45, G + 0.49, 0.6, { delay: 0.32, flat: true, noInk: true }, 14);
  [-1, 1].forEach((s) => box(0.05, 0.75, 0.05, 0x2a2830, -1.45 + s * 0.3, G + 0.45, 0.6, { delay: 0.34 }));
  box(0.66, 0.05, 0.05, 0x2a2830, -1.45, G + 1.2, 0.6, { delay: 0.36 });

  // The root column, twisting up through the broken paving.
  const C: Point = [0.1, 0, 0.0];
  const top = G + 0.95;
  for (let s = 0; s < 7; s++) {
    const points: Point[] = [];
    for (let k = 0; k <= 5; k++) {
      const u = k / 5;
      const a = s * ((Math.PI * 2) / 7) + u * 1.7;
      const r = 0.17 + 0.6 * (1 - u) ** 2;
      points.push([C[0] + Math.cos(a) * r, G - 0.02 + u * (top - G), C[2] + Math.sin(a) * r]);
    }
    cable(kit, points, s % 2 ? 0.1 : 0.115, s % 2 ? ROOT_DARK : ROOT, 0.4 + s * 0.04);
    ball(0.06, MOSS, ...lift(points[2], 0.04), { delay: 0.7 + s * 0.02 });
    add(new ConeGeometry(0.03, 0.12, 5), MAGENTA, ...points[3], { delay: 0.75, flat: true, noInk: true, rotation: [s, 0, 1.2] });
  }
  cylinder(0.36, 0.3, 0.12, ROOT, C[0], top - 0.08, C[2], { delay: 0.65 }, 10);
  [0.4, 1.5, 2.6, 3.7, 4.8].forEach((a, i) =>
    box(0.32, 0.06, 0.26, 0x4a4e5e, C[0] + Math.cos(a) * 0.95, G + 0.04, C[2] + Math.sin(a) * 0.85, { delay: 0.35 + i * 0.03, rotation: [0.4, a, 0.35] }),
  );
  rubble(kit, C[0], C[2], G, 0.5, 7, 1.0, 0x4a4e5e);

  // Small roots still writhing out of the cobbles, and one climbing to her hand.
  const tendrils = (
    [
      [-0.75, 0.75, 0.7],
      [0.95, 0.6, 0.55],
      [0.7, -0.75, 0.6],
    ] as Point[]
  ).map(([x, z, h], i) => cable(kit, [[x, G, z], [x + 0.06, G + h * 0.45, z + 0.05], [x - 0.08, G + h * 0.8, z + 0.1], [x + 0.04, G + h, z + 0.02]], 0.035, ROOT, 0.8 + i * 0.05));

  // Radice, on top of her roots.
  const gardener = figure(kit, {
    x: C[0],
    z: C[2],
    y: top + 0.04,
    facing: 0.35,
    height: 2.3,
    skin: 0xb08062,
    hair: { style: "bun", color: 0xb8bac4 },
    face: { mouth: "smirk", brows: "angry", marks: 0x8a5a40 },
    top: { kind: "jacket", color: 0x4a6a3a, accent: 0x3a5a2e },
    bottom: { kind: "trousers", color: 0x8a4a2a },
    shoes: 0x3a2a20,
    gloves: 0x6a4028,
    arms: [
      [-0.78, 2.15, 0.25],
      [0.62, 1.0, 0.42],
    ],
    legs: "wide",
    delay: 0.9,
  });
  // Knee pads on the trousers.
  [-1, 1].forEach((side) => box(0.16, 0.16, 0.06, 0x5a3a26, ...gardener.at(side * 0.25, 0.55, 0.13), { delay: 1.3, rotation: [0, 0.35, 0] }));
  const [whipHand, rootHand] = gardener.hands;
  const climber = cable(kit, [[C[0] + 0.3, top, C[2] + 0.3], [rootHand[0] + 0.05, top + 0.35, rootHand[2] + 0.1], [rootHand[0] - 0.08, rootHand[1] - 0.28, rootHand[2]], [rootHand[0] + 0.02, rootHand[1] - 0.12, rootHand[2] + 0.04]], 0.03, MOSS, 1.5);

  // The bramble she cracks like a whip, thorns all along it.
  const H = whipHand;
  const curve = new CatmullRomCurve3(
    ([
      [0, 0, 0],
      [-0.25, 0.32, -0.05],
      [-0.6, 0.42, -0.15],
      [-0.95, 0.22, -0.1],
      [-1.1, -0.15, 0.1],
      [-1.0, -0.45, 0.3],
    ] as Point[]).map(([x, y, z]) => new Vector3(H[0] + x, H[1] + y, H[2] + z)),
  );
  const bramble: Group[] = [cable(kit, curve.points.map((p) => [p.x, p.y, p.z] as Point), 0.03, 0x4a3a26, 1.5)];
  for (let k = 0; k < 13; k++) {
    const p = curve.getPoint(0.1 + k * 0.07);
    bramble.push(add(new ConeGeometry(0.025, 0.1, 5), MAGENTA, p.x, p.y, p.z, { delay: 1.55 + k * 0.02, flat: true, noInk: true, rotation: [k * 1.3, 0, (k % 2 ? 1 : -1) * 1.3] }));
    if (k % 4 === 2) bramble.push(add(new BoxGeometry(0.09, 0.015, 0.06), MOSS, p.x, p.y + 0.03, p.z, { delay: 1.6, rotation: [0.3, k, 0.4] }));
  }
  const whip = rig(bramble, H);

  // The price: a motor strimmer, choked by a vine and coughing smoke.
  limb(kit, [0.8, G + 0.06, 1.45], [1.7, G + 0.06, 0.55], 0.025, 0.025, 0x8a8f9a, { delay: 0.5 });
  const engine = box(0.26, 0.2, 0.2, ORANGE, 1.72, G, 0.5, { delay: 0.55, rotation: [0, 0.78, 0] });
  decorate(engine, new BoxGeometry(0.1, 0.06, 0.21), 0x2a2830, [[0.05, 0.12, 0]]);
  cylinder(0.14, 0.14, 0.04, 0x2a2830, 0.78, G, 1.47, { delay: 0.55 }, 14);
  [0, 1].forEach((k) => add(new TorusGeometry(0.13, 0.025, 6, 16), MOSS, 0.8 + k * 0.12, G + 0.03, 1.45 - k * 0.12, { delay: 0.6, rotation: [1.2 + k, k, 0.5] }));
  limb(kit, [1.2, G + 0.06, 1.05], [1.38, G + 0.32, 1.22], 0.02, 0.02, 0x2a2830, { delay: 0.58 });
  const smoke = [0, 1, 2].map((k) => ball(0.07 + k * 0.025, 0x6a6878, 1.72, G + 0.3 + k * 0.2, 0.5, { delay: 0.7 + k * 0.05, noInk: true }));

  motes(10, 0x5a9a4a, 0.035, [-1.6, G + 0.3, -0.8], [1.6, G + 3.2, 1.0], 1.6);

  const tendrilTurn = tendrils.map((part) => part.rotation.z);
  tick((t) => {
    // The bramble cracks back and forth; the small roots writhe; the strimmer puffs.
    whip.rotation.z = Math.sin(t * 2.2) * 0.16;
    whip.rotation.y = Math.sin(t * 2.2 + 0.7) * 0.14;
    tendrils.forEach((part, i) => {
      part.rotation.z = tendrilTurn[i] + Math.sin(t * 1.6 + i * 2) * 0.12;
      part.rotation.x = Math.sin(t * 1.3 + i) * 0.1;
    });
    climber.rotation.x = Math.sin(t * 1.8) * 0.03;
    smoke.forEach((puff, k) => {
      const u = (t * 0.45 + k / 3) % 1;
      puff.position.set(1.72 - u * 0.15, G + 0.25 + u * 0.75, 0.5 + u * 0.1);
    });
  });

  return { width: 4.9, height: 4.6, lookY: 1.8 };
}

function lift(p: Point, dy: number): Point {
  return [p[0], p[1] + dy, p[2]];
}
