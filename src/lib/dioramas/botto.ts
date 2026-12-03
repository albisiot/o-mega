import { BoxGeometry, ExtrudeGeometry, Group, Shape } from "three";
import { CYAN, MAGENTA, YELLOW, limb, octagonBase, type Framing, type Kit } from "@/lib/diorama-kit";
import { figure } from "@/lib/diorama-figure";
import { floor, steps } from "@/lib/diorama-props";

/** A flat five-pointed star facing +z, centred on its origin. */
function star(radius: number): ExtrudeGeometry {
  const shape = new Shape();
  for (let k = 0; k < 10; k++) {
    const r = k % 2 ? radius * 0.45 : radius;
    const a = Math.PI / 2 + (k * Math.PI) / 5;
    if (k) shape.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    else shape.moveTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  return new ExtrudeGeometry(shape, { depth: 0.03, bevelEnabled: false }).translate(0, 0, -0.015);
}

/**
 * Botto (P355): the fire-eater of the neighbourhood festivals, in her silver fireproof suit and
 * pushed-back welding cap, runs up an old stone stairway below the festival's arch of lights and
 * turns to hurl a fistful of firecrackers: between her and the thug coming up behind, a wall of
 * magenta, cyan and yellow stars bursts and turns. Quiet she cannot be: every step she has
 * climbed still pops with a little star.
 */
export function botto(kit: Kit): Framing {
  const { add, box, cylinder, ball, decorate, tick, motes } = kit;
  const STONE = 0x5d6680;
  const SILVER = 0xb8bcc8;
  const STRIPE = 0xc02a3a;
  const F = octagonBase(kit, 0x1d1b26);
  const G = floor(kit, F, 0.06, 0x2e2c3a, 0x1f1d28, 0.4);

  // The stairway rising to the left, an old wall with a lit window, a landing at the top.
  const RISE = 0.17;
  const TREAD = 0.3;
  const X0 = 1.25;
  steps(kit, X0, -0.3, G, 0.1, { width: 1.25, count: 7, tread: TREAD, rise: RISE, color: STONE, facing: Math.PI / 2 });
  box(0.7, RISE * 7, 1.25, 0x56607a, X0 - 7 * TREAD - 0.35, G, -0.3, { delay: 0.35 });
  const wall = box(3.1, 2.5, 0.25, 0x3a2f4e, -0.25, G, -1.2, { delay: 0.12, ink: 1.02 });
  decorate(wall, new BoxGeometry(0.2, 0.3, 0.01), YELLOW, [[0.8, 1.85, 0.126]]);
  decorate(wall, new BoxGeometry(0.2, 0.3, 0.01), 0x141a26, [
    [-0.6, 2.0, 0.126],
    [-1.2, 1.4, 0.126],
  ]);
  const stepTop = (x: number) => G + RISE * (Math.min(7, Math.floor((X0 - x) / TREAD)) + 1);

  // The festival's arch of lights on the wall above the stairs, its bulbs chasing.
  const bulbs: [number, number, number][][] = [[], []];
  [1.0, 0.78].forEach((r, row) => {
    for (let k = 0; k <= 14; k++) {
      const a = (k / 14) * Math.PI;
      bulbs[(k + row) % 2].push([-0.05 + Math.cos(a) * r, 1.05 + Math.sin(a) * r, 0.14]);
    }
  });
  [-1, 1].forEach((s) => {
    for (let k = 0; k < 3; k++) bulbs[k % 2].push([-0.05 + s * 0.89, 0.75 - k * 0.22, 0.14]);
  });
  const chase = bulbs.map((spots, i) => decorate(wall, new BoxGeometry(0.075, 0.075, 0.04), i ? CYAN : MAGENTA, spots));

  // Botto, half-way up, turning to throw.
  const fx = 0.35;
  const runner = figure(kit, {
    x: fx,
    z: -0.25,
    y: stepTop(fx - 0.15),
    facing: -0.45,
    height: 2.3,
    skin: 0x8a5a3a,
    hair: { style: "bob", color: 0x141218 },
    headwear: { kind: "cap", color: 0x8a8f9a, accent: 0x6a6e78 },
    face: { mouth: "frown", brows: "angry" },
    top: { kind: "jacket", color: SILVER, accent: 0x9a9eaa },
    bottom: { kind: "trousers", color: SILVER },
    shoes: 0x2a2630,
    gloves: 0xd8dce4,
    belt: STRIPE,
    arms: [
      [-0.3, 1.35, 0.5],
      [0.95, 1.8, 0.15],
    ],
    legs: "stride",
    delay: 0.8,
  });
  decorate(runner.parts[7], new BoxGeometry(0.05, 0.55, 0.02), STRIPE, [
    [-0.2, 0.3, 0.2],
    [0.2, 0.3, 0.2],
  ]);
  // The bandolier of rockets across her chest.
  limb(kit, runner.at(-0.25, 1.15, 0.22), runner.at(0.28, 1.7, 0.18), 0.03, 0.03, 0x3a2a30, { delay: 1.3 });
  [0.2, 0.4, 0.6].forEach((k, i) => {
    const p = runner.at(-0.25 + 0.53 * k, 1.15 + 0.55 * k, 0.27);
    cylinder(0.025, 0.025, 0.18, i % 2 ? MAGENTA : CYAN, p[0], p[1] - 0.06, p[2], { delay: 1.35 + i * 0.02 }, 8);
  });

  // The fistful of firecrackers, fuses fizzing.
  const [, throwHand] = runner.hands;
  [-0.08, 0, 0.08].forEach((d, i) => {
    const p = runner.at(0.98 + d * 0.5, 1.75, 0.15 + d);
    add(new BoxGeometry(0.05, 0.24, 0.05), STRIPE, p[0], p[1] - 0.1, p[2], { delay: 1.4 + i * 0.02, rotation: [d * 3, -0.45, -0.9 + d * 2] });
  });
  const fuse = ball(0.05, YELLOW, throwHand[0] + 0.15, throwHand[1] + 0.05, throwHand[2] + 0.05, { delay: 1.5, flat: true, noInk: true });

  // The wall of stars between her and the thug coming up the stairs.
  const stars = (
    [
      [1.05, 1.9, 0.55, 0.26, MAGENTA],
      [1.5, 2.35, 0.35, 0.2, YELLOW],
      [1.75, 1.6, 0.75, 0.3, CYAN],
      [1.2, 1.2, 0.95, 0.2, YELLOW],
      [1.6, 0.85, 0.6, 0.22, MAGENTA],
      [0.85, 2.55, 0.2, 0.16, CYAN],
      [1.95, 2.15, 0.15, 0.18, MAGENTA],
      [1.4, 1.55, 0.3, 0.14, CYAN],
      [0.95, 0.7, 1.15, 0.16, MAGENTA],
      [1.85, 1.05, 0.05, 0.15, YELLOW],
      [1.25, 2.8, 0.5, 0.13, YELLOW],
    ] as [number, number, number, number, number][]
  ).map(([x, y, z, r, color], i) => {
    // Each star turns about its own centre: it hangs in a group placed there, facing us at rest.
    const part = add(star(r), color, 0, 0, 0, { delay: 1.6 + i * 0.04, flat: true });
    const pivot = new Group();
    pivot.position.set(x, G + y, z);
    pivot.rotation.order = "YXZ";
    pivot.rotation.set(0, 0.35, i);
    part.parent?.add(pivot);
    part.position.set(0, -0.81 * r, 0);
    pivot.add(part);
    return pivot;
  });
  const flash = ball(0.13, 0xfff4c0, 1.3, G + 1.5, 0.55, { delay: 1.55, flat: true, noInk: true });
  motes(16, YELLOW, 0.03, [0.8, G + 0.5, 0.0], [2.0, G + 2.9, 1.1], 1.7);

  // The thug coming up behind her, an arm over his eyes.
  figure(kit, {
    x: 1.9,
    z: -0.6,
    y: G,
    facing: -0.75,
    height: 2.2,
    build: "broad",
    skin: 0xc89a7a,
    headwear: { kind: "cap", color: 0x2a2a34 },
    face: { mouth: "open", brows: "worried", beard: "stubble" },
    top: { kind: "jacket", color: 0x2a2f44 },
    bottom: { kind: "trousers", color: 0x22222c },
    arms: [[-0.05, 2.05, 0.35], "down"],
    legs: "stride",
    delay: 1.2,
  });

  // The price: every step she climbed still pops with a little star.
  const pops = [0.95, 0.65].map((x, i) => add(star(0.09), YELLOW, x, stepTop(x) + 0.02, -0.6 + i * 0.45, { delay: 1.8, flat: true, noInk: true, rotation: [-Math.PI / 2, 0, i] }));

  const turn = stars.map((part) => part.rotation.z);
  tick((t) => {
    stars.forEach((part, i) => {
      part.rotation.z = turn[i] + t * (i % 2 ? 0.8 : -0.6);
      part.visible = Math.sin(t * 3 + i * 1.7) > -0.85;
    });
    flash.children[0].scale.setScalar(0.7 + Math.abs(Math.sin(t * 4)) * 0.5);
    fuse.visible = Math.floor(t * 12) % 3 !== 2;
    pops.forEach((pop, i) => (pop.visible = Math.sin(t * 5 + i * 2.5) > -0.3));
    const k = Math.floor(t * 3) % 2;
    chase[0].color.setHex(k ? CYAN : MAGENTA);
    chase[1].color.setHex(k ? MAGENTA : CYAN);
  });

  return { width: 4.9, height: 4.4, lookY: 1.6 };
}
