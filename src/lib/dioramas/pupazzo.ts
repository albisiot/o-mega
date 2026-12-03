import { BoxGeometry, ConeGeometry, CylinderGeometry, Group, type Object3D, Vector3 } from "three";
import { CYAN, MAGENTA, YELLOW, aim, cable, octagonBase, type Framing, type Kit, type Point } from "@/lib/diorama-kit";
import { figure } from "@/lib/diorama-figure";
import { floor } from "@/lib/diorama-props";

/** Moves parts built round the origin into a group placed, tilted and turned as one. */
function rig(parent: Object3D, parts: Group[], at: Point, tilt: number, facing: number, roll = 0): Group {
  const group = new Group();
  parent.add(group);
  group.position.set(...at);
  group.rotation.order = "YXZ";
  group.rotation.set(tilt, facing, roll);
  parts.forEach((part) => group.add(part));
  return group;
}

/**
 * Pupazzo (P362): the Guitti's ventriloquist in front of the company's painted wagon at night,
 * its little stage lit and a string of bulbs over the piazza. In his mustard checked suit and bow
 * tie he bends backwards with a fixed grin, while the wooden puppet with red cheeks leaps off his
 * arm at us, jabbing a fist. The price: it is the puppet who decides, and in its other fist it
 * holds a marionette's cross whose threads lift the man's own hand and head.
 */
export function pupazzo(kit: Kit): Framing {
  const { add, box, cylinder, ball, decorate, tick } = kit;
  const MUSTARD = 0xb8902a;
  const SHIRT = 0xece4d0;
  const WOOD = 0xe8c49a;
  const DARK = 0x23222b;
  const F = octagonBase(kit, 0x1f1d28);
  const G = floor(kit, F, 0.06, 0x2c2a38, 0x1c1a24, 0.4);

  // The company's wagon: a barrel roof, a little stage in its side with curtains and footlights.
  const wagon = box(2.2, 1.25, 0.9, 0x23405a, -0.2, G + 0.32, -1.3, { delay: 0.1, ink: 1.02 });
  decorate(wagon, new BoxGeometry(0.9, 0.7, 0.01), 0x120e18, [[-0.35, 0.65, 0.455]]);
  decorate(wagon, new BoxGeometry(0.2, 0.74, 0.012), MAGENTA, [
    [-0.72, 0.65, 0.458],
    [0.02, 0.65, 0.458],
  ]);
  decorate(wagon, new BoxGeometry(1.0, 0.12, 0.014), MAGENTA, [[-0.35, 1.04, 0.46]]);
  decorate(wagon, new BoxGeometry(0.86, 0.04, 0.014), YELLOW, [[-0.35, 0.32, 0.46]]);
  decorate(wagon, new BoxGeometry(2.2, 0.05, 0.012), CYAN, [
    [0, 0.08, 0.456],
    [0, 1.18, 0.456],
  ]);
  add(new CylinderGeometry(0.55, 0.55, 2.3, 18, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).scale(1, 0.5, 1), 0x5a2348, -0.2, G + 1.57, -1.3, { delay: 0.16 });
  [-0.95, 0.55].forEach((x, i) => {
    const wheel = add(new CylinderGeometry(0.3, 0.3, 0.06, 18).rotateX(Math.PI / 2), 0x3e3028, x, G, -0.81, { delay: 0.2 + i * 0.04 });
    decorate(wheel, new BoxGeometry(0.025, 0.52, 0.01), 0x6b5442, [0, 1.05, 2.1].map((lean) => [0, 0.3, 0.035, lean] as [number, number, number, number]));
  });

  // A string of bulbs from the wagon's roof to a pole.
  cylinder(0.035, 0.05, 2.25, DARK, 1.75, G, 0.35, { delay: 0.3 }, 8);
  const A: Point = [0.9, G + 1.75, -0.85];
  const B: Point = [1.75, G + 2.2, 0.35];
  const sag = (s: number): Point => [A[0] + (B[0] - A[0]) * s, A[1] + (B[1] - A[1]) * s - 0.35 * 4 * s * (1 - s), A[2] + (B[2] - A[2]) * s];
  cable(kit, [0, 0.25, 0.5, 0.75, 1].map(sag), 0.012, DARK, 0.35);
  const bulbs = [0.15, 0.32, 0.5, 0.68, 0.85].map((s, i) => {
    const p = sag(s);
    return ball(0.05, YELLOW, p[0], p[1] - 0.1, p[2], { delay: 0.4 + i * 0.03, flat: true });
  });

  // The costume trunk, lid thrown open, a striped costume spilling out.
  const trunk = box(0.7, 0.42, 0.44, 0x4a2a34, -1.45, G, 0.55, { delay: 0.45, rotation: [0, 0.45, 0] });
  decorate(trunk, new BoxGeometry(0.72, 0.04, 0.46), 0x8a93a3, [[0, 0.36, 0]]);
  box(0.7, 0.04, 0.44, 0x4a2a34, -1.55, G + 0.62, 0.36, { delay: 0.5, rotation: [-1.2, 0.45, 0] });
  const costume = box(0.2, 0.5, 0.04, CYAN, -1.32, G + 0.05, 0.86, { delay: 0.55, rotation: [-0.2, 0.45, 0.15] });
  decorate(costume, new BoxGeometry(0.21, 0.07, 0.045), MAGENTA, [
    [0, 0.12, 0],
    [0, 0.3, 0],
    [0, 0.46, 0],
  ]);

  // Pupazzo, bent backwards, his left arm out under the puppet, his right hand lifted by a thread.
  const H = 2.45;
  const u = H / 2.4;
  const man = figure(kit, {
    x: 0,
    z: 0,
    y: 0,
    height: H,
    build: "slim",
    skin: 0xe2b28e,
    hair: { style: "short", color: 0x16121a },
    face: { mouth: "grin", brows: "raised" },
    top: { kind: "suit", color: MUSTARD, accent: SHIRT, tie: SHIRT },
    bottom: { kind: "trousers", color: MUSTARD },
    shoes: 0x2a1e18,
    arms: [
      [-0.62, 2.25, 0.1],
      [0.5, 1.4, 0.4],
    ],
    legs: "wide",
    delay: 0.8,
  });
  const RH = man.headRadius;
  decorate(man.headPart, new BoxGeometry(0.12 * u, 0.02 * u, 0.03), 0x16121a, [[0, RH * 1.06 - 0.062 * u, RH * 0.9 + 0.005]]);
  // Checks on the jacket, and a bow tie.
  decorate(man.parts[7], new BoxGeometry(0.012, 0.6 * u, 0.01), 0x6a4a14, [-0.17, -0.09, 0.09, 0.17].map((x) => [x * u, 0.35 * u, Math.sqrt(0.08 - x * x) * 0.75 * u] as Point));
  const bow = [-1, 1].map((side) =>
    add(new ConeGeometry(0.055 * u, 0.12 * u, 4).rotateZ((side * Math.PI) / 2), MAGENTA, side * 0.055 * u, 1.62 * u, 0.24 * u, { delay: 1.2 }),
  );
  const manGroup = rig(wagon.parent ?? wagon, [...man.parts, ...bow], [0.05, G, 0.25], -0.28, 0.35, 0.12);

  // The puppet, built with its hips at the origin, leaping off his arm.
  const puppet = figure(kit, {
    x: 0,
    z: 0,
    y: -0.65,
    height: 1.45,
    build: "child",
    skin: WOOD,
    hair: { style: "short", color: 0x5a2a1a },
    face: { mouth: "grin", brows: "angry" },
    top: { kind: "suit", color: MUSTARD, accent: SHIRT, tie: MAGENTA },
    bottom: { kind: "trousers", color: MUSTARD },
    shoes: 0x16121a,
    arms: [
      [-0.12, 0.78, 0.55],
      [0.3, 1.1, 0.0],
    ],
    legs: "stride",
    delay: 1.3,
  });
  const pr = puppet.headRadius;
  decorate(puppet.headPart, new CylinderGeometry(pr * 0.22, pr * 0.22, 0.01, 12).rotateX(Math.PI / 2), 0xd8283a, [
    [-pr * 0.5, pr * 0.91, pr * 0.82],
    [pr * 0.5, pr * 0.91, pr * 0.82],
  ]);
  decorate(puppet.headPart, new BoxGeometry(0.01, pr * 0.4, 0.01), 0x3a2418, [
    [-pr * 0.36, pr * 0.56, pr * 0.78],
    [pr * 0.36, pr * 0.56, pr * 0.78],
  ]);
  // The marionette's cross in its raised fist.
  const ph = puppet.hands[1];
  const cross = [
    box(0.22, 0.025, 0.025, 0x3a2418, ph[0], ph[1] + 0.03, ph[2], { delay: 1.7 }),
    box(0.025, 0.025, 0.18, 0x3a2418, ph[0], ph[1] + 0.03, ph[2], { delay: 1.72 }),
  ];
  // Its leap: speed lines trailing from its heels back towards the man's open hand.
  const trail = [
    [-0.2, 0.42, CYAN],
    [0.22, 0.5, MAGENTA],
    [0.05, 0.36, MAGENTA],
  ].map(([dx, length, color], i) => box(0.03, length, 0.03, color, dx, -0.62 - length, -0.1 - i * 0.05, { delay: 1.6 + i * 0.04, flat: true, noInk: true }));
  const [lx, ly, lz] = man.hands[1];
  const puppetGroup = rig(manGroup, [...puppet.parts, ...cross, ...trail], [lx + 0.25, ly + 0.45, lz + 0.35], 0.85, 0.55);

  // The threads from the cross down to the man's wrist and head, kept taut every frame.
  const control: Point = [ph[0], ph[1] + 0.05, ph[2]];
  const threads = [man.hands[0], [0, man.top + 0.03, 0.04] as Point].map((to) => {
    const part = box(0.014, 1, 0.014, CYAN, 0, 0, 0, { delay: 1.8, flat: true, noInk: true });
    manGroup.add(part);
    return { part, to };
  });

  const rest = puppetGroup.position.clone();
  const c = new Vector3();
  tick((t) => {
    const jab = Math.max(0, Math.sin(t * 3.2)) * 0.1;
    puppetGroup.position.set(rest.x, rest.y + jab * 0.3, rest.z + jab);
    puppetGroup.rotation.x = 0.85 + jab * 0.6;
    manGroup.rotation.x = -0.28 - jab * 0.3;
    c.set(...control).applyEuler(puppetGroup.rotation).add(puppetGroup.position);
    for (const { part, to } of threads) {
      const { length, rotation } = aim([c.x, c.y, c.z], to);
      part.position.copy(c);
      part.rotation.set(...rotation);
      part.children[0].scale.y = length;
    }
    bulbs.forEach((bulb, i) => (bulb.visible = !(i === 2 && Math.floor(t * 3) % 7 === 4)));
  });

  return { width: 4.9, height: 4.2, lookY: 1.4 };
}
