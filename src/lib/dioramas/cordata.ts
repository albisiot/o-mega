import { BoxGeometry, CylinderGeometry, DodecahedronGeometry, Group, TorusGeometry, Vector3 } from "three";
import { MAGENTA, ORANGE, cable, octagonBase, type Framing, type Kit, type Point } from "@/lib/diorama-kit";
import { figure } from "@/lib/diorama-figure";
import { floor, orb, rubble } from "@/lib/diorama-props";

/** Moves parts into one group turning about `pivot`, to move or tilt them as one. */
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
 * Cordata (P391): the volcano's mountain rescuer abseils down the crumbling wall of the crater
 * at night, white helmet, red softshell and a harness hung with carabiners, boots braced on the
 * black rock with its glowing veins, one hand up the rope: with the other he has caught a
 * falling hiker by the wrist, and the boy in the beanie swings below him, kicking. Stones rattle
 * down the wall. The price, no Segno and no powers at all: the hiker's palm glows with his Segno
 * and it did him no good; the rescuer has only his rope.
 */
export function cordata(kit: Kit): Framing {
  const { add, box, decorate, tick, motes } = kit;
  const ROCK = 0x34304a;
  const ROPE = 0xd8304a;
  const TOP = 4.1;
  const F = octagonBase(kit, 0x1c1822);
  const G = floor(kit, F, 0.06, 0x2a2430, 0x1e1a24, 0);

  // The crater wall: a corner of black rock, veined with lava, the lip glowing at the top.
  const side = box(0.45, TOP, 2.3, ROCK, -1.72, G, -0.05, { delay: 0.1 });
  const back = box(1.6, 2.6, 0.4, 0x2e2a42, -0.6, G, -1.55, { delay: 0.14 });
  const veins = (part: Group, onX: boolean, spots: [number, number, number][]) =>
    decorate(
      part,
      new BoxGeometry(onX ? 0.01 : 0.36, 0.035, onX ? 0.36 : 0.01),
      ORANGE,
      spots.map(([a, y, lean]) => (onX ? [0.228, y, a, lean] : [a, y, 0.205, lean]) as [number, number, number, number]),
    );
  veins(side, true, [
    [-0.6, 0.5, 0.4],
    [-0.35, 0.75, -0.3],
    [0.8, 3.3, 0.5],
    [0.55, 3.55, -0.2],
    [-0.8, 2.5, 0.2],
    [0.7, 1.3, -0.4],
  ]);
  veins(back, false, [
    [-0.4, 0.6, 0.5],
    [-0.1, 0.85, -0.4],
    [0.45, 1.9, 0.3],
  ]);
  decorate(side, new BoxGeometry(0.47, 0.04, 2.3), ORANGE, [[0, TOP, 0]]);
  [
    [-1.75, TOP, -0.8, 0.28],
    [-1.62, TOP, 0.7, 0.22],
    [-1.25, 2.6, -1.55, 0.3],
    [0.05, 2.6, -1.5, 0.24],
  ].forEach(([x, y, z, r], k) => add(new DodecahedronGeometry(r), k % 2 ? ROCK : 0x403a56, x, G + y - r * 0.4, z, { delay: 0.2 + k * 0.03, rotation: [k, k * 2, 0] }));
  [
    [-1.55, 1.2, 0.85, 0.16],
    [-1.52, 0.6, -0.7, 0.2],
  ].forEach(([x, y, z, r], k) => add(new DodecahedronGeometry(r), 0x403a56, x, G + y, z, { delay: 0.3 + k * 0.03, rotation: [k, k, 0] }));
  motes(8, 0x6a5a7a, 0.03, [-1.6, G + 3.0, -1.4], [0.4, G + 4.3, 0.6], 1.0);

  // The ledge below: scree, glowing cracks, a dropped trekking pole.
  rubble(kit, -0.9, 0.95, G, 0.3, 6, 0.5, 0x403a56);
  [
    [0.5, 0.4, 0.5],
    [0.9, 1.1, -0.6],
  ].forEach(([x, z, turn], k) => box(0.6, 0.006, 0.04, ORANGE, x, G, z, { delay: 0.35 + k * 0.03, flat: true, noInk: true, rotation: [0, turn, 0] }));
  box(1.1, 0.03, 0.03, 0x8a8e98, 1.0, G, 0.2, { delay: 0.4, rotation: [0, 0.9, 0] });

  // Where he hangs: feet braced on the wall, body slanting out from it, facing us.
  const P: Point = [-1.4, G + 2.3, 0.15];
  const tilt = -0.7;
  const facing = 0.3;
  const [cos, sin] = [Math.cos(facing), Math.sin(facing)];
  const pivot = new Vector3(...P);
  const Z = new Vector3(0, 0, 1);
  /** A point of his frame, out in the world once he is slanted. */
  const place = ([lx, ly, lz]: Point): Point => {
    const v = new Vector3(P[0] + lx * cos + lz * sin, P[1] + ly, P[2] - lx * sin + lz * cos).sub(pivot).applyAxisAngle(Z, tilt).add(pivot);
    return [v.x, v.y, v.z];
  };
  /** A world point, back in his upright frame. */
  const unplace = (p: Point): Point => {
    const v = new Vector3(...p).sub(pivot).applyAxisAngle(Z, -tilt);
    return [v.x * cos - v.z * sin, v.y, v.x * sin + v.z * cos];
  };
  const anchor: Point = [-1.5, G + TOP - 0.05, -0.05];
  const waist = place([0, 1.05, 0.22]);
  const up = new Vector3(...anchor).sub(new Vector3(...waist)).normalize();
  const grip: Point = [waist[0] + up.x * 0.85, waist[1] + up.y * 0.85, waist[2] + up.z * 0.85];
  const reach: Point = [0.7, 1.0, 0.4];

  const rescuer = figure(kit, {
    x: P[0],
    z: P[2],
    y: P[1],
    facing,
    height: 2.35,
    build: "broad",
    skin: 0xd08a6a,
    face: { mouth: "frown", brows: "angry", eyes: 0x2a5aa0, beard: "full", beardColor: 0x8a4a2a },
    headwear: { kind: "helmet", color: 0xe8e4dc, accent: 0xb8b4ac },
    top: { kind: "jacket", color: 0xc8283a, accent: 0x9a1e2c },
    bottom: { kind: "trousers", color: 0x2e3038 },
    shoes: 0x2a2420,
    gloves: 0x1c1b22,
    belt: 0x1c1b22,
    arms: [unplace(grip), reach],
    delay: 0.8,
  });
  // The harness: carabiners on the belt, loops round the thighs.
  decorate(rescuer.parts[8], new TorusGeometry(0.045, 0.012, 6, 12), 0xc8ccd8, [
    [-0.22, -0.04, 0.24],
    [-0.1, -0.06, 0.285],
    [0.1, -0.06, 0.285],
    [0.22, -0.04, 0.24],
  ]);
  [-1, 1].forEach((s) => rescuer.parts.push(add(new TorusGeometry(0.17, 0.025, 6, 16).rotateX(Math.PI / 2), 0x1c1b22, ...rescuer.at(s * 0.17, 0.9, 0), { delay: 1.3 })));
  const body = rig(rescuer.parts, P);
  body.rotation.z = tilt;

  // The rope: from the piton on the lip, through his hand, to his harness, the tail coiled below.
  box(0.12, 0.06, 0.06, 0x8a8e98, anchor[0], anchor[1] - 0.03, anchor[2], { delay: 1.2 });
  cable(kit, [anchor, grip, waist], 0.028, ROPE, 1.4);
  cable(kit, [waist, [waist[0] + 0.2, waist[1] - 0.8, waist[2] + 0.2], [-0.3, G + 0.6, 0.8], [-0.2, G + 0.03, 1.0]], 0.028, ROPE, 1.45);
  add(new TorusGeometry(0.2, 0.04, 6, 20).rotateX(Math.PI / 2), ROPE, -0.1, G, 1.1, { delay: 1.5 });
  add(new TorusGeometry(0.15, 0.04, 6, 18).rotateX(Math.PI / 2), ROPE, -0.08, G + 0.07, 1.1, { delay: 1.52 });

  // The hiker, caught by the right wrist, swinging below him.
  const catchAt = place(reach);
  const hf = 0.5;
  const lift: Point = [-0.1, 2.0, 0.08];
  const hiker = figure(kit, {
    x: catchAt[0] - (lift[0] * Math.cos(hf) + lift[2] * Math.sin(hf)),
    z: catchAt[2] - (-lift[0] * Math.sin(hf) + lift[2] * Math.cos(hf)),
    y: catchAt[1] - lift[1],
    facing: hf,
    height: 1.85,
    build: "slim",
    skin: 0xe0b090,
    face: { mouth: "open", brows: "worried" },
    headwear: { kind: "beanie", color: 0x1f5a6a, accent: 0x2a7a8a },
    top: { kind: "jacket", color: 0x2a4a7a, accent: 0x3a5a8a },
    bottom: { kind: "trousers", color: 0x3a3a48 },
    shoes: 0x5a4a3a,
    arms: [lift, [0.55, 1.0, 0.35]],
    legs: "stride",
    delay: 1.0,
  });
  hiker.parts.push(box(0.34, 0.46, 0.2, 0x7a2a5a, ...hiker.at(0, 0.98, -0.28), { delay: 1.4, rotation: [0, hf, 0] }));
  hiker.parts.push(orb(kit, hiker.hands[1], 0.075, MAGENTA, 1.6));
  const swing = rig(hiker.parts, catchAt);
  add(new CylinderGeometry(0.42, 0.42, 0.01, 20).scale(1, 1, 0.6), 0x0e0c14, catchAt[0] - 0.1, G, catchAt[2], { delay: 0.9, flat: true, noInk: true });

  // Stones rattling down the wall.
  const stones = Array.from({ length: 5 }, (_, k) => ({
    stone: add(new DodecahedronGeometry(0.05 + (k % 3) * 0.025), k % 2 ? ROCK : 0x5d5070, -1.4, G + TOP, 0, { delay: 1.7 + k * 0.03 }),
    z: -0.9 + k * 0.42,
    phase: k / 5,
  }));

  tick((t) => {
    swing.rotation.set(0, 0, Math.sin(t * 1.6) * 0.12);
    stones.forEach(({ stone, z, phase }) => {
      const u = (t * 0.4 + phase) % 1;
      const bounce = Math.abs(Math.sin(u * Math.PI * 3)) * 0.18;
      stone.position.set(-1.42 + bounce, G + TOP * (1 - u * u), z);
      stone.rotation.set(t * 4 + phase * 5, t * 3, 0);
      stone.visible = u < 0.97;
    });
  });

  return { width: 4.9, height: 4.6, lookY: 2.05 };
}
