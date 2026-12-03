import { BoxGeometry, ConeGeometry, CylinderGeometry, Euler, ExtrudeGeometry, Group, Quaternion, Shape, SphereGeometry, Vector2, Vector3 } from "three";
import { CYAN, INK, MAGENTA, ORANGE, YELLOW, aim, colorOf, limb, octagonBase, zigzag, type Framing, type Kit, type Point } from "@/lib/diorama-kit";
import { figure } from "@/lib/diorama-figure";
import { floor, rubble, volcanoBackdrop } from "@/lib/diorama-props";

/**
 * Mannaro (P399): on the slopes of the volcano at night, the shepherd who turns into a wolf when
 * the giant turns over in his sleep leaps off the tiled roof of his farmhouse, half changed: a
 * grey wolf's head with glowing yellow eyes and clawed grey hands, the body still in a torn brown
 * shepherd's jacket and wool trousers, a sheep bell round his neck. Behind him the volcano
 * rumbles and glows, and one of his sheep watches from below. The price: no thinking and no
 * gadgets, his phone lies at the sheep's feet chewed in two.
 */
export function mannaro(kit: Kit): Framing {
  const { add, box, ball, decorate, tick } = kit;
  const FUR = 0x8a8f9c;
  const FUR_DARK = 0x5e6270;
  const JACKET = 0x6a4a30;
  const STONE = 0x5a5468;
  const TILE = 0x8a3e2e;
  const F = octagonBase(kit, 0x1e1820);
  const G = floor(kit, F, 0.06, 0x2c2228, 0x201a1e, 0);

  // The volcano behind, its crater glowing.
  const volcano = volcanoBackdrop(kit, 0.6, -1.85, G, 0.1, 1.15);
  const crater = volcano[1];
  rubble(kit, 1.3, -0.3, G, 0.2, 5, 0.4, 0x3a3440);

  // The farmhouse: stone walls and a gable roof of curved tiles.
  const HX = -1.15;
  const HZ = -1.0;
  const house = box(1.3, 1.25, 1.1, STONE, HX, G, HZ, { delay: 0.1, ink: 1.02 });
  decorate(house, new BoxGeometry(0.34, 0.6, 0.01), 0x2a2030, [[-0.25, 0.3, 0.551]]);
  decorate(house, new BoxGeometry(0.22, 0.22, 0.01), ORANGE, [[0.35, 0.8, 0.551]]);
  const gable = new Shape([new Vector2(-0.62, 0), new Vector2(0.62, 0), new Vector2(0, 0.48)]);
  add(new ExtrudeGeometry(gable, { depth: 1.0, bevelEnabled: false }).translate(0, 0, -0.5), STONE, HX, G + 1.25, HZ, { delay: 0.16, rotation: [0, Math.PI / 2, 0] });
  [-1, 1].forEach((s) => {
    const slope = box(0.84, 0.05, 1.42, TILE, HX + s * 0.33, G + 1.46, HZ, { delay: 0.2, rotation: [0, 0, -s * 0.66] });
    decorate(slope, new BoxGeometry(0.84, 0.03, 0.04), 0x6a2a20, Array.from({ length: 7 }, (_, k) => [0, 0.05, -0.6 + k * 0.2] as Point));
  });

  // Mannaro in mid-leap off the roof's corner, reaching ahead with his claws.
  const facing = 1.1;
  const wolf = figure(kit, {
    x: -0.05,
    z: 0.25,
    y: G + 1.2,
    facing,
    height: 2.4,
    skin: FUR,
    hair: { style: "short", color: FUR_DARK },
    face: { blank: true },
    top: { kind: "jacket", color: JACKET, accent: 0x4a3420 },
    bottom: { kind: "trousers", color: 0x3a3a44 },
    shoes: 0x3a2a20,
    belt: 0x3a2a20,
    arms: [
      [-0.38, 1.7, 0.7],
      [0.62, 1.55, -0.25],
    ],
    legs: "stride",
    delay: 0.8,
  });
  const at = wolf.at;
  const parts: Group[] = [...wolf.parts];
  // His own legs for the leap: the front knee drawn up, the back leg stretched out behind.
  parts.slice(0, 6).forEach((part) => (part.visible = false));
  [
    [-0.17, [-0.17, 1.15, 0.5], [-0.17, 0.72, 0.58]],
    [0.17, [0.17, 0.66, -0.32], [0.17, 0.42, -0.8]],
  ].forEach(([x, k, a], i) => {
    const hip = at(x as number, 1.08, 0);
    const knee = at(...(k as Point));
    const ankle = at(...(a as Point));
    const toe: Point = i ? [ankle[0] - (knee[0] - ankle[0]) * 0.6, ankle[1] - 0.12, ankle[2] - (knee[2] - ankle[2]) * 0.6] : [ankle[0] + Math.sin(facing) * 0.4, ankle[1], ankle[2] + Math.cos(facing) * 0.4];
    parts.push(
      limb(kit, hip, knee, 0.125, 0.112, 0x3a3a44, { delay: 0.85 + i * 0.03 }),
      limb(kit, knee, ankle, 0.108, 0.095, 0x3a3a44, { delay: 0.88 + i * 0.03 }),
      box(0.2, 0.12, 0.34, 0x3a2a20, ...ankle, { delay: 0.9 + i * 0.03, rotation: aim(ankle, toe).rotation }),
    );
  });
  // The wolf's head: a long snout and jaw, black nose, tall ears, yellow eyes, tufts of fur.
  const R = wolf.headRadius;
  /** A point in the figure's frame, from the centre of its head. */
  const face = (lx: number, ly: number, lz: number): Point => at(lx, 2.14 + ly, 0.01 + lz);
  /** A part turned with the figure, then tilted in its own frame (x, then z). */
  const turned = (part: Group, x: number, z: number) => {
    part.rotation.order = "YXZ";
    part.rotation.set(x, facing, z);
    parts.push(part);
    return part;
  };
  const muzzle = (from: Point, to: Point, r1: number, r2: number, color: number, delay: number) =>
    parts.push(add(new CylinderGeometry(r2, r1, aim(from, to).length, 7).scale(1, 1, 0.8), color, ...from, { delay, rotation: aim(from, to).rotation }));
  muzzle(face(0, -0.03, 0.12), face(0, 0.1, 0.44), 0.13, 0.065, FUR, 1.3);
  muzzle(face(0, -0.12, 0.1), face(0, -0.02, 0.38), 0.08, 0.045, 0xb4b8c4, 1.32);
  const nose = face(0, 0.12, 0.45);
  parts.push(ball(0.05, INK, nose[0], nose[1] - 0.05, nose[2], { delay: 1.35 }));
  [-1, 1].forEach((s) => {
    turned(add(new ConeGeometry(0.08, 0.26, 5), FUR_DARK, ...face(s * 0.13, 0.12, -0.04), { delay: 1.32 }), -0.15, -s * 0.3);
    turned(add(new ConeGeometry(0.06, 0.2, 5), FUR, ...face(s * 0.19, -0.12, 0.0), { delay: 1.34 }), 0, -s * 2.0);
  });
  decorate(wolf.headPart, new BoxGeometry(0.07, 0.035, 0.02), YELLOW, [
    [-0.08, R * 1.12, R * 0.86, 0.3],
    [0.08, R * 1.12, R * 0.86, -0.3],
  ]);
  [-0.5, 0, 0.5].forEach((a, k) => turned(add(new ConeGeometry(0.08, 0.22, 5), FUR_DARK, ...at(Math.sin(a) * 0.2, 1.78, Math.cos(a) * 0.12), { delay: 1.36 + k * 0.02 }), Math.PI - 0.4, a));
  // The sheep bell on a leather collar.
  parts.push(add(new ConeGeometry(0.06, 0.12, 8), 0xc8a050, ...at(0, 1.62, 0.22), { delay: 1.4, rotation: [0, facing, 0] }));
  // Claws on both hands; tatters hanging from the jacket's hem.
  wolf.hands.forEach((hand, i) =>
    [-1, 0, 1].forEach((k) => {
      const from: Point = [hand[0] + k * 0.04, hand[1] - 0.06, hand[2] + 0.03];
      parts.push(add(new ConeGeometry(0.02, 0.12, 5).rotateX(Math.PI), 0xe8e4d8, ...from, { delay: 1.45 + i * 0.03, rotation: [0.3, facing, k * 0.3] }));
    }),
  );
  const tatters = [-0.28, -0.1, 0.14, 0.3].map((dx, k) => add(new ConeGeometry(0.06, 0.26, 4).rotateX(Math.PI).scale(1, 1, 0.4), k % 2 ? JACKET : 0x4a3420, ...at(dx, 0.84, 0.18), { delay: 1.5 + k * 0.03, rotation: [0.2, facing, 0] }));
  parts.push(...tatters);

  // The leap: he hangs in the air, pitched forward, about his hips.
  const hips = new Vector3(...at(0, 1.05, 0));
  const rig = new Group();
  rig.position.copy(hips);
  wolf.headPart.parent?.add(rig);
  parts.forEach((part) => {
    part.position.sub(hips);
    rig.add(part);
  });
  const turn = new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), facing);
  rig.quaternion.copy(turn).multiply(new Quaternion().setFromEuler(new Euler(0.35, 0, 0))).multiply(turn.clone().invert());
  // Tiles kicked off the roof as he jumped, and the trail of his leap.
  [0.1, -0.12, 0.25].forEach((dy, k) =>
    zigzag(kit, [[-0.6, G + 1.55 + dy, -0.45 - k * 0.08], [-0.15 + k * 0.1, G + 1.8 + dy * 1.5, -0.05 - k * 0.05]], 0.03, k === 1 ? CYAN : MAGENTA, 1.7 + k * 0.04),
  );
  const kicked = [0, 1, 2].map((k) => box(0.16, 0.04, 0.1, TILE, -0.55 + k * 0.12, G + 1.2 - k * 0.3, -0.35 + k * 0.08, { delay: 1.6 + k * 0.04, rotation: [k, k * 1.3, 0.5] }));

  // A sheep watching from below, and the phone he chewed in two.
  const SX = 1.3;
  const SZ = 0.95;
  [
    [0, 0.42, 0, 0.26],
    [0.2, 0.46, 0.08, 0.2],
    [-0.2, 0.44, -0.05, 0.21],
    [0.05, 0.6, -0.08, 0.18],
  ].forEach(([dx, dy, dz, r], k) => ball(r, k % 2 ? 0xe8e4d8 : 0xf4f0e6, SX + dx, G + dy - r, SZ + dz, { delay: 0.5 + k * 0.03 }));
  [[-0.15, -0.1], [0.15, -0.1], [-0.15, 0.1], [0.15, 0.1]].forEach(([dx, dz], k) => box(0.05, 0.25, 0.05, 0x2a2622, SX + dx, G, SZ + dz, { delay: 0.45 + k * 0.02, noInk: true }));
  const sheepHead = add(new SphereGeometry(0.13, 12, 10).scale(0.8, 0.85, 1.15), 0x3a3440, SX - 0.32, G + 0.42, SZ - 0.05, { delay: 0.6, rotation: [0, -1.2, 0] });
  decorate(sheepHead, new BoxGeometry(0.03, 0.03, 0.02), YELLOW, [
    [-0.06, 0.15, 0.12],
    [0.06, 0.15, 0.12],
  ]);
  [0, 1].forEach((k) => {
    const half = box(0.16, 0.025, 0.16, 0x1e1e26, 0.55 + k * 0.22, G, 1.35 - k * 0.05, { delay: 0.7 + k * 0.03, rotation: [0, 0.4 + k * 0.7, k * 0.2] });
    decorate(half, new BoxGeometry(0.13, 0.005, 0.13), CYAN, [[0, 0.026, 0]]);
    decorate(half, new BoxGeometry(0.15, 0.007, 0.012), INK, [
      [0, 0.03, -0.02],
      [0.02, 0.03, 0.03],
    ]);
  });

  tick((t) => {
    // Hang time: he drifts on along the leap and back; tatters flap; the sheep follows him.
    const swing = Math.sin(t * 1.4);
    rig.position.set(hips.x + Math.sin(facing) * swing * 0.06, hips.y + Math.cos(t * 2.8) * 0.04, hips.z + Math.cos(facing) * swing * 0.06);
    tatters.forEach((tatter, k) => (tatter.rotation.x = 0.2 + Math.sin(t * 9 + k * 1.3) * 0.3));
    sheepHead.rotation.y = -1.2 + Math.sin(t * 0.8) * 0.3;
    kicked.forEach((tile, k) => (tile.rotation.z = 0.5 + t * (2 + k)));
    // Every few seconds the giant turns over: the crater flares and the volcano shudders.
    const turnOver = (t % 6) / 6;
    const flare = turnOver < 0.15 ? Math.sin((turnOver / 0.15) * Math.PI) : 0;
    colorOf(crater).setRGB(1, 0.54 + flare * 0.4, flare * 0.3);
    volcano[0].rotation.z = flare * Math.sin(t * 40) * 0.01;
  });

  return { width: 4.9, height: 4.4, lookY: 1.55 };
}
