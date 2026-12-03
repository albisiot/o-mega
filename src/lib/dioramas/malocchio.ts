import { BoxGeometry, Group, SphereGeometry, TorusGeometry, Vector3 } from "three";
import { MAGENTA, aim, cable, jag, octagonBase, zigzag, type Framing, type Kit, type Point } from "@/lib/diorama-kit";
import { figure } from "@/lib/diorama-figure";
import { floor, wallLantern } from "@/lib/diorama-props";

/**
 * Malocchio (P407): in a lane of the old town at night, the old woman in black, headscarf, long
 * dress and a red thread wound round her fingers, leans on her balcony among the bougainvillea and
 * just looks: an eye of light flies down the beam of her stare to the thug in the street below,
 * who trips over his own feet in mid-stride, the handbag he snatched flying out of his hand. The
 * price: her legs no longer hold her, and her stick hangs on the balustrade beside her chair.
 */
export function malocchio(kit: Kit): Framing {
  const { add, box, cylinder, ball, decorate, tick } = kit;
  const PLASTER = 0x5a4a6a;
  const STONE = 0x7a8aa0;
  const BLACK = 0x1c1a22;
  const F = octagonBase(kit, 0x1d1a24);
  const G = floor(kit, F, 0.06, 0x4a4450, 0x2e2a34, 0.26);

  // The house: a plastered front with a door and a window, a lantern by the door.
  const house = box(2.2, 3.3, 0.3, PLASTER, -0.6, G, -1.42, { delay: 0.1, ink: 1.02 });
  decorate(house, new BoxGeometry(0.5, 0.95, 0.012), 0x2a2030, [[0.7, 0.48, 0.156]]);
  decorate(house, new BoxGeometry(0.42, 0.7, 0.012), 0x3a2a3a, [[-0.3, 1.55, 0.156]]);
  decorate(house, new BoxGeometry(0.3, 0.42, 0.012), 0xffa630, [[0.75, 2.5, 0.156]]);
  wallLantern(kit, 0.4, -1.27, G + 1.35, 0.3);

  // The balcony: a stone slab on brackets, a balustrade of turned balusters, flowers spilling over.
  const B = G + 1.35;
  box(1.5, 0.09, 0.66, STONE, -0.85, B - 0.09, -0.97, { delay: 0.2 });
  [-1.45, -0.25].forEach((x, i) => box(0.1, 0.3, 0.4, STONE, x, B - 0.39, -1.1, { delay: 0.22 + i * 0.02 }));
  for (let k = 0; k < 7; k++) {
    const x = -1.5 + k * 0.215;
    cylinder(0.035, 0.05, 0.44, STONE, x, B, -0.68, { delay: 0.25 + k * 0.02 }, 8);
    ball(0.06, STONE, x, B + 0.14, -0.68, { delay: 0.26 + k * 0.02 });
  }
  box(1.56, 0.06, 0.12, STONE, -0.85, B + 0.44, -0.68, { delay: 0.4 });
  [-1.6, -0.1].forEach((x, i) => box(0.06, 0.5, 0.6, STONE, x, B, -0.98, { delay: 0.4 + i * 0.02 }));
  [
    [-0.05, B + 0.45, -0.75, 0.16],
    [0.05, B + 0.1, -0.7, 0.14],
    [0.0, B - 0.35, -0.95, 0.15],
    [-0.12, B - 0.75, -1.2, 0.13],
    [-1.62, B + 0.45, -0.8, 0.13],
  ].forEach(([x, y, z, r], i) => {
    const bush = ball(r, 0x2f6f4f, x, y, z, { delay: 0.45 + i * 0.03 });
    decorate(bush, new SphereGeometry(0.035, 6, 4), MAGENTA, [
      [r * 0.6, r * 1.4, r * 0.6],
      [-r * 0.5, r * 1.6, r * 0.7],
      [0, r * 1.0, r * 0.95],
      [r * 0.8, r * 0.7, r * 0.5],
    ]);
  });

  // Her chair and her stick, hung on the balustrade.
  box(0.36, 0.04, 0.34, 0x5e4a3a, -1.35, B + 0.4, -1.15, { delay: 0.5 });
  [-0.15, 0.15].forEach((dx) => box(0.03, 0.4, 0.3, 0x3e3028, -1.35 + dx, B, -1.15, { delay: 0.5, noInk: true }));
  box(0.36, 0.5, 0.04, 0x5e4a3a, -1.35, B + 0.44, -1.32, { delay: 0.52 });
  cylinder(0.02, 0.02, 0.62, 0x8a6a44, -1.2, B - 0.15, -0.6, { delay: 0.55, rotation: [0, 0, -0.05] }, 6);
  add(new TorusGeometry(0.05, 0.02, 6, 12, Math.PI).rotateY(Math.PI / 2), 0x8a6a44, -1.2, B + 0.45, -0.66, { delay: 0.56 });

  // Malocchio, leaning on the balustrade, staring.
  const crone = figure(kit, {
    x: -0.75,
    z: -1.0,
    y: B,
    facing: 0.65,
    height: 2.05,
    build: "slim",
    skin: 0xd8b8a0,
    face: { mouth: "frown", brows: "angry", eyes: MAGENTA, glow: true, marks: 0xb08a80 },
    headwear: { kind: "hood", color: BLACK },
    top: { kind: "dress", color: BLACK },
    arms: [
      [-0.22, 0.6, 0.45],
      [0.3, 0.95, 0.55],
    ],
    delay: 0.7,
  });
  const [, threadHand] = crone.hands;
  const thread = cable(kit, [threadHand, [threadHand[0] + 0.05, threadHand[1] - 0.22, threadHand[2] + 0.06], [threadHand[0] - 0.04, threadHand[1] - 0.38, threadHand[2] + 0.02], [threadHand[0] + 0.02, threadHand[1] - 0.5, threadHand[2] + 0.08]], 0.012, 0xd02030, 1.2);

  // The thug, tripping in mid-stride: built upright, then pitched forward as one.
  const X = 0.85;
  const Z = 0.65;
  const facing = 0.95;
  const thug = figure(kit, {
    x: X,
    z: Z,
    y: G,
    facing,
    height: 2.3,
    skin: 0xc89070,
    hair: { style: "short", color: 0x2a2020 },
    face: { mouth: "open", brows: "worried", beard: "stubble", beardColor: 0x2a2020 },
    headwear: { kind: "cap", color: 0x2a2a30, accent: 0x222228 },
    top: { kind: "jacket", color: 0x2a2e3a, accent: 0x3a3e4a },
    bottom: { kind: "trousers", color: 0x1e2230 },
    shoes: 0x16141a,
    arms: [
      [-0.7, 1.95, 0.35],
      [0.75, 1.3, 0.45],
    ],
    legs: "stride",
    delay: 0.9,
  });
  const purseAt = thug.at(-0.75, 2.12, 0.55);
  const purse = box(0.2, 0.15, 0.08, MAGENTA, ...purseAt, { delay: 1.3, rotation: [0.4, facing, 0.6] });
  decorate(purse, new TorusGeometry(0.07, 0.012, 6, 12, Math.PI), 0x2a1e24, [[0, 0.15, 0]]);
  const trip = new Group();
  const pivot = new Vector3(...thug.at(0, 0, 0.3));
  trip.position.copy(pivot);
  purse.parent?.add(trip);
  [...thug.parts, purse].forEach((part) => {
    part.position.sub(pivot);
    trip.add(part);
  });
  const axis = new Vector3(Math.cos(facing), 0, -Math.sin(facing));
  const PITCH = 0.42;
  const forehead = (pitch: number): Point => {
    const p = new Vector3(...thug.head).add(new Vector3(Math.sin(facing) * 0.18, 0.05, Math.cos(facing) * 0.18)).sub(pivot).applyAxisAngle(axis, pitch).add(pivot);
    return [p.x, p.y, p.z];
  };

  // The stare: a beam from her eye to his brow, an eye of light flying down it, a spark of impact.
  const eye: Point = [crone.head[0] + 0.12, crone.head[1] + 0.03, crone.head[2] + 0.14];
  const beam = box(0.025, 1, 0.025, MAGENTA, ...eye, { delay: 1.5, flat: true, noInk: true });
  const glyph = add(new SphereGeometry(0.11, 14, 8).scale(1.6, 0.8, 0.4), 0xfff4f8, ...eye, { delay: 1.6, flat: true });
  decorate(glyph, new SphereGeometry(0.05, 10, 8).scale(1, 1, 0.5), MAGENTA, [[0, 0.09, 0.03]]);
  decorate(glyph, new SphereGeometry(0.022, 8, 6).scale(1, 1, 0.5), 0x14121c, [[0, 0.09, 0.05]]);
  const end = forehead(PITCH);
  const sparks = [0, 1, 2, 3].map((k) => {
    const a = k * 1.6 + 0.4;
    return zigzag(kit, jag(end, [end[0] + Math.cos(a) * 0.28, end[1] + Math.sin(a) * 0.22, end[2] + 0.1], 3, 0.04, k + 1), 0.018, k % 2 ? 0xffffff : MAGENTA, 1.7 + k * 0.03);
  });

  tick((t) => {
    const pitch = PITCH + Math.sin(t * 3.1) * 0.05;
    trip.quaternion.setFromAxisAngle(axis, pitch);
    const target = forehead(pitch);
    const { length, rotation } = aim(eye, target);
    beam.rotation.set(...rotation);
    beam.children[0].scale.y = length;
    const s = (t * 0.6 + 0.55) % 1;
    glyph.position.set(eye[0] + (target[0] - eye[0]) * s, eye[1] + (target[1] - eye[1]) * s - 0.09, eye[2] + (target[2] - eye[2]) * s);
    glyph.rotation.y = 0.35;
    sparks.forEach((spark, k) => spark.forEach((bar) => (bar.visible = Math.floor(t * 8 + k * 2) % 5 !== 0)));
    thread.rotation.z = Math.sin(t * 1.4) * 0.12;
  });

  return { width: 4.9, height: 4.6, lookY: 1.7 };
}
