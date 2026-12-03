import { BoxGeometry, CircleGeometry, ConeGeometry, CylinderGeometry, ExtrudeGeometry, Group, Shape, ShapeGeometry, TorusGeometry } from "three";
import { INK, MAGENTA, YELLOW, limb, octagonBase, type Framing, type Kit, type Point } from "@/lib/diorama-kit";
import { figure } from "@/lib/diorama-figure";
import { floor, lamp } from "@/lib/diorama-props";

/** A flat outline through the points. */
function outline(points: [number, number][]): Shape {
  const shape = new Shape();
  shape.moveTo(...points[0]);
  points.slice(1).forEach((p) => shape.lineTo(...p));
  shape.closePath();
  return shape;
}

// Half a hawk with wings spread, from its body line (x = 0) out to the wing tip, nose up.
const WING: [number, number][] = [
  [0, 0.22], [-0.17, 0.26], [-0.34, 0.32], [-0.48, 0.35], [-0.42, 0.26], [-0.5, 0.22], [-0.4, 0.16], [-0.45, 0.1], [-0.34, 0.08], [-0.37, 0.02], [-0.22, 0.04], [0, -0.02],
];
const BODY: [number, number][] = [
  [0.13, 0.33], [0.04, 0.42], [-0.07, 0.36], [-0.09, 0.15], [-0.08, -0.05], [-0.16, -0.33], [-0.05, -0.27], [0, -0.35], [0.05, -0.27], [0.16, -0.33], [0.08, -0.05], [0.09, 0.15], [0.07, 0.3],
];
const mirror = (points: [number, number][]): [number, number][] => points.map(([x, y]) => [-x, y] as [number, number]).reverse();

/**
 * Sagoma (P364): on a tar rooftop at night the old shadow-puppeteer of the Guitti, white crew
 * cut, bushy brows and a black high-collared coat, holds his hands up in the beam of a theatre
 * spotlight. On the wall of the stairwell the light makes a disc, his hands make a hawk in it,
 * and the black hawk peels off the wall and swoops round on the guard ducking at the roof's edge,
 * wings beating. The price: his legs won't hold him, so he works sitting on a folding stool, his
 * cane hooked on it, and he can't stand full light: the street lamp has a black sack tied over it.
 */
export function sagoma(kit: Kit): Framing {
  const { add, box, cylinder, ball, decorate, tick } = kit;
  const COAT = 0x1c1c26;
  const LIGHT = 0xf0e2b0;
  const DARK = 0x23222b;
  const F = octagonBase(kit, 0x1b1a24);
  const G = floor(kit, F, 0.06, 0x2a2a33, 0x1e1e26, 0.55);

  // The stairwell housing, its wall lit by the spotlight, the shadow hawk on it.
  const wall = box(2.2, 2.6, 0.4, 0x46506a, 0.35, G, -1.55, { delay: 0.1, ink: 1.02 });
  decorate(wall, new BoxGeometry(2.3, 0.1, 0.5), 0x3a4258, [[0, 2.6, 0]]);
  decorate(wall, new BoxGeometry(0.5, 0.95, 0.01), 0x2a2f40, [[0.75, 0.475, 0.205]]);
  decorate(wall, new CircleGeometry(0.74, 32), LIGHT, [[-0.1, 1.5, 0.203]]);
  decorate(wall, new ShapeGeometry([outline([...WING, ...mirror(WING)]), outline(BODY)]).scale(1.15, 1.15, 1), INK, [[-0.1, 1.45, 0.207]]);

  // The street lamp with a black sack over its head.
  lamp(kit, -1.6, -0.9, G, 0.2, 2.3);
  const sack = ball(0.19, 0x15141c, -1.34, G + 1.86, -0.9, { delay: 0.5 });
  decorate(sack, new TorusGeometry(0.07, 0.02, 6, 12).rotateX(Math.PI / 2), 0x8a7a5a, [[0, 0.38, 0]]);
  cylinder(0.05, 0.03, 0.12, 0x15141c, -1.34, G + 2.22, -0.9, { delay: 0.52 });

  // The theatre spotlight on its tripod, aimed past his hands at the wall, and its rays.
  const S: Point = [-1.2, G + 1.55, 1.5];
  [0, 2.1, 4.2].forEach((a, i) => limb(kit, [S[0] + Math.sin(a) * 0.32, G, S[2] + Math.cos(a) * 0.32], [S[0], G + 1.25, S[2]], 0.025, 0.025, DARK, { delay: 0.3 + i * 0.02 }));
  const head = add(new CylinderGeometry(0.17, 0.2, 0.42, 14).rotateX(Math.PI / 2), DARK, S[0], S[1] - 0.2, S[2], { delay: 0.4, rotation: [0, -0.46, 0] });
  decorate(head, new CircleGeometry(0.15, 18).rotateY(Math.PI), LIGHT, [[0, 0.2, -0.215]]);
  [
    [-0.75, 0.55],
    [0.55, 0.55],
    [-0.65, -0.55],
    [0.5, -0.5],
  ].forEach(([dx, dy], i) =>
    limb(kit, [S[0] + 0.1, S[1], S[2] - 0.2], [0.25 + dx, G + 1.5 + dy, -1.33], 0.006, 0.012, LIGHT, { delay: 1.6 + i * 0.03, flat: true, noInk: true }),
  );

  // His folding stool and his cane.
  const H = 2.3;
  const u = H / 2.4;
  const X = -0.5;
  const Z = 0.35;
  const f = 0.2;
  [-1, 1].forEach((side) => box(0.03, 0.62, 0.03, 0x5e4a3a, X + side * 0.14, G, Z - 0.05, { delay: 0.55, rotation: [side * 0.45, f, 0] }));
  box(0.42, 0.05, 0.34, 0x8a2a4a, X, G + 0.52, Z - 0.05, { delay: 0.6, rotation: [0, f, 0] });
  limb(kit, [X + 0.42, G, Z + 0.15], [X + 0.3, G + 0.82, Z - 0.05], 0.022, 0.022, 0x5e4a3a, { delay: 0.65 });
  add(new TorusGeometry(0.07, 0.02, 6, 12, Math.PI), 0x5e4a3a, X + 0.23, G + 0.82, Z - 0.04, { delay: 0.68, rotation: [0, f, 0] });

  // Sagoma, sitting, hands up in the beam.
  const old = figure(kit, {
    x: X,
    z: Z,
    y: G,
    facing: f,
    height: H,
    build: "slim",
    skin: 0xe8d0c0,
    hair: { style: "short", color: 0xeeeeee },
    face: { mouth: "frown", brows: "angry" },
    top: { kind: "coat", color: COAT, accent: 0x2a2a38 },
    bottom: { kind: "trousers", color: COAT },
    shoes: 0x16141a,
    arms: [
      [-0.44, 1.55, 0.36],
      [-0.26, 1.42, 0.46],
    ],
    legs: "sit",
    delay: 0.8,
  });
  const RH = old.headRadius;
  decorate(old.headPart, new BoxGeometry(0.11 * u, 0.045 * u, 0.04), 0xf4f4f4, [
    [-0.085 * u, RH * 1.06 + 0.08 * u, RH * 0.84, -0.3],
    [0.085 * u, RH * 1.06 + 0.08 * u, RH * 0.84, 0.3],
  ]);
  const collar = old.at(0, (1.72 - 0.41) * u, 0);
  add(new CylinderGeometry(0.15, 0.13, 0.2, 14, 1, true).scale(1, 1, 0.85), COAT, collar[0], collar[1], collar[2], { delay: 1.15, rotation: [0, f, 0] });

  // The guard on the roof's edge, ducking with his arms over his head.
  const guard = figure(kit, {
    x: 1.45,
    z: 0.35,
    y: G,
    facing: -0.25,
    height: 2.3,
    build: "normal",
    skin: 0xd8a080,
    face: { mouth: "open", brows: "worried" },
    headwear: { kind: "cap", color: 0x2a2440, accent: 0x1a1628 },
    top: { kind: "uniform", color: 0x5a1a3a, accent: YELLOW },
    bottom: { kind: "trousers", color: 0x2a2440 },
    belt: 0x1a1628,
    arms: [
      [-0.12, 2.0, 0.22],
      [0.16, 1.95, 0.26],
    ],
    legs: "kneel",
    delay: 1.0,
  });
  const rest = guard.parts.map((part) => part.position.x);

  // The hawk that left the wall: two wings that beat about its body.
  const hawk = new Group();
  wall.parent?.add(hawk);
  // Black on the night sky, so a thin magenta rim behind each piece.
  const thin = (points: [number, number][], k = 1) => new ExtrudeGeometry(outline(points), { depth: 0.03, bevelEnabled: false }).scale(k, k, 1);
  const body = add(thin(BODY), INK, 0, -0.35, 0, { delay: 1.7, noInk: true });
  decorate(body, thin(BODY, 1.14), MAGENTA, [[0, 0.35, -0.02]]);
  decorate(body, new ConeGeometry(0.02, 0.06, 4).rotateZ(-Math.PI / 2), YELLOW, [[0.07, 0.72, 0.035]]);
  const wings = [WING, mirror(WING)].map((points) => {
    const wing = add(thin(points), INK, 0, -0.02, 0, { delay: 1.75, noInk: true });
    decorate(wing, thin(points, 1.08), MAGENTA, [[0, 0.02, -0.02]]);
    return wing;
  });
  [body, ...wings].forEach((part) => hawk.add(part));
  hawk.rotation.order = "YXZ";
  const P0: Point = [0.25, G + 1.75, -1.1];
  const P1: Point = [1.35, G + 2.2, 0.2];
  const M = P0.map((v, i) => (v + P1[i]) / 2);
  const A = P0.map((v, i) => (P1[i] - v) / 2);
  const B = [0.1, 0.5, 0.2];

  tick((t) => {
    const phi = Math.PI / 2 + 0.5 + t * 1.1;
    const [c, s] = [Math.cos(phi), Math.sin(phi)];
    hawk.position.set(M[0] - A[0] * c + B[0] * s, M[1] - A[1] * c + B[1] * s, M[2] - A[2] * c + B[2] * s);
    const dx = A[0] * s + B[0] * c;
    const dy = A[1] * s + B[1] * c;
    hawk.rotation.set(-0.25, 0.35, Math.atan2(-dx, dy));
    const beat = Math.sin(t * 9) * 0.45;
    wings[0].rotation.y = beat;
    wings[1].rotation.y = -beat;
    // The guard shakes.
    guard.parts.forEach((part, i) => (part.position.x = rest[i] + Math.sin(t * 40) * 0.006));
  });

  return { width: 4.9, height: 4.4, lookY: 1.55 };
}
