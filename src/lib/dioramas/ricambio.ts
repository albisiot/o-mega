import { BoxGeometry, CylinderGeometry, Group, SphereGeometry, TorusGeometry, Vector3 } from "three";
import { CYAN, MAGENTA, aim, crawl, jag, octagonBase, zigzag, type Framing, type Kit, type Point } from "@/lib/diorama-kit";
import { figure } from "@/lib/diorama-figure";
import { floor } from "@/lib/diorama-props";

/**
 * Ricambio (P409): in the Fucina's spare-parts store, between racks of spare arms and plates, the
 * first test subject charges at us fist first, a big man rebuilt from steel, brass and black
 * rubber over a grey suit: his left side is flying apart, the forearm, plates, bolts and springs
 * bursting off and clamping back on, while electric discharges crack between the pieces and his
 * body. The price: he remembers little of himself, and a stock tag hangs from his wrist like any
 * other part.
 */
export function ricambio(kit: Kit): Framing {
  const { add, box, cylinder, ball, decorate, tick } = kit;
  const STEEL = 0x8a94a4;
  const BRASS = 0xc89a3c;
  const RUBBER = 0x24242a;
  const RACK = 0x3a3e4c;
  const F = octagonBase(kit, 0x1a1a22);
  const G = floor(kit, F, 0.06, 0x2a2e38, 0x1c1f28, 0.6);

  // The racks of spare parts: arms, plates and a helmet of his, all waiting.
  [-1.6, 0.15].forEach((x, i) => box(0.08, 2.4, 0.4, RACK, x, G, -1.35, { delay: 0.1 + i * 0.03 }));
  [0.5, 1.2, 1.9].forEach((y, i) => box(1.85, 0.05, 0.42, RACK, -0.72, G + y, -1.35, { delay: 0.15 + i * 0.03 }));
  [0, 1, 2].forEach((k) => {
    const x = -1.35 + k * 0.42;
    cylinder(0.07, 0.08, 0.5, k === 1 ? BRASS : STEEL, x, G + 1.25, -1.35, { delay: 0.3 + k * 0.03, rotation: [0, 0, 1.4] }, 10);
    ball(0.08, RUBBER, x + 0.28, G + 1.25, -1.35, { delay: 0.32 + k * 0.03 });
  });
  [0, 1].forEach((k) => add(new SphereGeometry(0.2, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.7, 1), k ? BRASS : STEEL, -0.95 + k * 0.6, G + 1.95, -1.35, { delay: 0.4 + k * 0.03 }));
  add(new SphereGeometry(0.17, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.6), STEEL, -0.2, G + 1.95, -1.32, { delay: 0.45 });
  [0, 1, 2].forEach((k) => box(0.36, 0.26, 0.3, k % 2 ? 0x3a3428 : 0x2f4a56, -1.3 + k * 0.42, G + 0.55, -1.33, { delay: 0.5 + k * 0.03 }));
  box(0.5, 0.4, 0.4, 0x3a3428, 1.25, G, -0.85, { delay: 0.3, rotation: [0, 0.4, 0] });

  // Ricambio, charging.
  const brute = figure(kit, {
    x: -0.05,
    z: 0.35,
    y: G,
    facing: 0.3,
    height: 2.6,
    build: "broad",
    skin: 0xc89a7a,
    hair: { style: "short", color: 0x2a2420 },
    face: { mouth: "frown", brows: "angry", marks: 0xa86a5a },
    top: { kind: "armor", color: 0x4e525c, accent: STEEL },
    bottom: { kind: "trousers", color: 0x3e424c },
    shoes: RUBBER,
    gloves: RUBBER,
    arms: [
      [-0.26, 1.6, 0.95],
      [0.95, 1.6, 0.15],
    ],
    legs: "stride",
    delay: 0.8,
  });
  const u = 2.6 / 2.4;
  const at = brute.at;
  // A crooked nose, and the mismatched parts: brass bands, rubber plates, steel knees.
  decorate(brute.headPart, new BoxGeometry(0.05, 0.06, 0.05), 0xb8866a, [[0.02, 0.24 * u, 0.22 * u, 0.4]]);
  const [rightElbow] = brute.elbows;
  const [rightFist] = brute.hands;
  [0.3, 0.6].forEach((s, k) => {
    const p = rightElbow.map((v, j) => v + (rightFist[j] - v) * s) as Point;
    ball(0.15, k ? BRASS : RUBBER, p[0], p[1] - 0.15, p[2], { delay: 1.3 + k * 0.03 });
  });
  ball(0.2, STEEL, rightFist[0], rightFist[1] - 0.18, rightFist[2] + 0.02, { delay: 1.35 });
  box(0.3, 0.22, 0.06, RUBBER, ...at(-0.18 * u, 0.75 * u, 0.28 * u), { delay: 1.32, rotation: [0.2, 0.3, 0] });
  ball(0.12, STEEL, ...at(-0.17 * u, 0.56 * u, 0.3 * u), { delay: 1.34 });
  box(0.22, 0.14, 0.05, BRASS, ...at(0.05 * u, 1.05 * u, 0.33 * u), { delay: 1.36, rotation: [0, 0.3, 0] });
  // The stock tag on its string, hanging from the punching wrist.
  const tag = box(0.1, 0.14, 0.01, 0xe8dcc0, rightElbow[0] + (rightFist[0] - rightElbow[0]) * 0.75, rightFist[1] - 0.32, rightFist[2] - 0.08, { delay: 1.5, rotation: [0, 0.3, 0] });
  decorate(tag, new BoxGeometry(0.012, 0.12, 0.012), 0x8a8070, [[0, 0.2, 0]]);
  decorate(tag, new CylinderGeometry(0.015, 0.015, 0.012, 8).rotateX(Math.PI / 2), 0x14121c, [[0, 0.11, 0.008]]);

  // His left side flying apart: plates, bolts, a spring and a gear, out and back again.
  type Piece = { part: Group; home: Vector3; out: Vector3; phase: number };
  const pieces: Piece[] = [];
  const piece = (part: Group, home: Point, out: Point, phase: number) => pieces.push({ part, home: new Vector3(...home), out: new Vector3(...out), phase });
  const plate = (r: number) => new CylinderGeometry(r, r * 0.92, 0.05, 10).rotateX(Math.PI / 2);
  [
    [0.55, 1.72, 0, 0.8, 0.4, 0.1, STEEL, 0.22],
    [0.8, 1.55, 0.05, 0.9, 0.1, 0.4, BRASS, 0.18],
    [0.5, 1.2, 0.15, 0.7, -0.3, 0.5, RUBBER, 0.2],
    [0.35, 1.45, 0.25, 0.4, 0.3, 0.8, STEEL, 0.17],
    [0.25, 0.75, 0.1, 0.8, -0.4, 0.3, BRASS, 0.16],
    [0.6, 1.9, -0.1, 0.4, 0.9, -0.2, RUBBER, 0.15],
  ].forEach(([x, y, z, dx, dy, dz, color, r], k) => {
    const home = at(x * u, y * u, z * u);
    const part = add(plate(r), color, ...home, { delay: 1.2 + k * 0.04, rotation: [k, k * 2, 0.5] });
    decorate(part, new CylinderGeometry(0.02, 0.02, 0.02, 6).rotateX(Math.PI / 2), color === STEEL ? BRASS : STEEL, [
      [-r * 0.6, r, 0.03],
      [r * 0.6, r, 0.03],
      [0, r * 1.6, 0.03],
    ]);
    piece(part, home, [dx, dy, dz], k * 1.1);
  });
  [
    [0.7, 1.4, 0.2, 0.6, 0.6, 0.6],
    [0.45, 1.0, 0.25, 0.9, 0, 0.5],
    [0.85, 1.75, 0.1, 0.5, 0.8, 0.3],
  ].forEach(([x, y, z, dx, dy, dz], k) => {
    const home = at(x * u, y * u, z * u);
    const bolt = cylinder(0.03, 0.03, 0.16, STEEL, ...home, { delay: 1.4 + k * 0.03 }, 6);
    decorate(bolt, new CylinderGeometry(0.05, 0.05, 0.04, 6), BRASS, [[0, 0.16, 0]]);
    piece(bolt, home, [dx, dy, dz], 2 + k);
  });
  const springHome = at(0.75 * u, 1.15 * u, 0.0);
  const spring = add(new TorusGeometry(0.06, 0.012, 5, 14).rotateX(Math.PI / 2), STEEL, ...springHome, { delay: 1.5 });
  decorate(spring, new TorusGeometry(0.06, 0.012, 5, 14).rotateX(Math.PI / 2), STEEL, [
    [0, 0.05, 0],
    [0, 0.1, 0],
    [0, 0.15, 0],
  ]);
  piece(spring, springHome, [1, -0.2, 0.3], 4.5);
  const gearHome = at(1.0 * u, 1.3 * u, 0.15);
  const gear = add(new CylinderGeometry(0.13, 0.13, 0.04, 12).rotateX(Math.PI / 2), BRASS, ...gearHome, { delay: 1.55 });
  decorate(
    gear,
    new BoxGeometry(0.05, 0.05, 0.04),
    BRASS,
    Array.from({ length: 8 }, (_, k) => [Math.cos((k * Math.PI) / 4) * 0.15, 0.13 + Math.sin((k * Math.PI) / 4) * 0.15, 0, (k * Math.PI) / 4] as [number, number, number, number]),
  );
  piece(gear, gearHome, [0.9, 0.3, 0.2], 5.5);

  // His left forearm, off at the elbow: it shoots out along the arm and clamps back, held by sparks.
  const [, leftElbow] = brute.elbows;
  const [, leftHand] = brute.hands;
  const elbowV = new Vector3(...leftElbow);
  const near = (part: Group, x: number, z: number) => Math.abs(part.position.x - x) < 1e-6 && Math.abs(part.position.z - z) < 1e-6;
  const fore = brute.parts.filter((part) => near(part, leftElbow[0], leftElbow[2]) && Math.abs(part.position.y - leftElbow[1]) < 1e-6);
  const palm = brute.parts.filter((part) => near(part, leftHand[0], leftHand[2]) && Math.abs(part.position.y - leftHand[1]) < 0.2);
  const loose = new Group();
  loose.position.copy(elbowV);
  brute.headPart.parent?.add(loose);
  [...fore, ...palm].forEach((part) => {
    part.position.sub(elbowV);
    loose.add(part);
  });
  const along = new Vector3(...leftHand).sub(elbowV).normalize();
  const side = new Vector3().crossVectors(along, new Vector3(0, 1, 0)).normalize();
  const lift = new Vector3().crossVectors(side, along);
  const bolts = [MAGENTA, CYAN].map((color, n) => Array.from({ length: 4 }, (_, k) => box(0.022, 1, 0.022, color, ...leftElbow, { delay: 1.6 + n * 0.04 + k * 0.01, flat: true, noInk: true })));

  // The discharges: arcs between his body and the flying pieces, and a crackle round his fist.
  const body = at(0.3 * u, 1.45 * u, 0.15);
  const arcs = [
    zigzag(kit, jag(body, at(1.15 * u, 1.85 * u, 0.3), 5, 0.06, 1), 0.022, MAGENTA, 1.6),
    zigzag(kit, jag(at(0.4 * u, 1.1 * u, 0.2), at(1.2 * u, 0.9 * u, 0.5), 5, 0.06, 2), 0.022, CYAN, 1.62),
    zigzag(kit, jag(at(0.45 * u, 1.75 * u, 0), at(0.9 * u, 2.35 * u, 0.1), 4, 0.05, 3), 0.02, MAGENTA, 1.64),
    zigzag(kit, jag(at(0.3 * u, 0.9 * u, 0.2), at(0.95 * u, 0.55 * u, 0.4), 4, 0.05, 4), 0.02, CYAN, 1.66),
    zigzag(kit, crawl([rightElbow, rightFist], 6, 0.17, 0.5), 0.016, CYAN, 1.7),
    zigzag(kit, jag(rightFist, [rightFist[0] - 0.3, rightFist[1] + 0.25, rightFist[2] + 0.2], 3, 0.05, 6), 0.018, MAGENTA, 1.72),
  ];

  const prev = new Vector3();
  const point = new Vector3();
  tick((t) => {
    pieces.forEach(({ part, home, out, phase }) => {
      const s = 0.5 + 0.5 * Math.sin(t * 2.4 + phase);
      const reach = 0.12 + 0.5 * s;
      part.position.set(home.x + out.x * reach, home.y + out.y * reach, home.z + out.z * reach);
      part.rotation.set(phase + s * 2, phase * 2 + s, 0.5);
    });
    arcs.forEach((arc, k) => {
      const on = k > 3 ? Math.floor(t * 9 + k) % 4 !== 0 : Math.floor(t * 6 + k * 3) % 5 < 3;
      arc.forEach((bar) => (bar.visible = on || t === 0));
    });
    tag.rotation.z = Math.sin(t * 5) * 0.25;
    const s = 0.5 + 0.5 * Math.sin(t * 2.4 + 1.2);
    loose.position.copy(elbowV).addScaledVector(along, 0.12 + 0.4 * s);
    loose.rotation.z = Math.sin(t * 2.4 + 1.2) * 0.12;
    bolts.forEach((bars, n) => {
      const beat = Math.floor(t * 12) + n * 5;
      prev.copy(elbowV);
      bars.forEach((bar, k) => {
        point.copy(elbowV).lerp(loose.position, (k + 1) / bars.length);
        if (k < bars.length - 1) point.addScaledVector(side, Math.sin((beat + k) * 12.9898) * 0.09).addScaledVector(lift, Math.cos((beat + k * 3) * 7.233) * 0.09);
        bar.position.copy(prev);
        const { length, rotation } = aim([prev.x, prev.y, prev.z], [point.x, point.y, point.z]);
        bar.rotation.set(...rotation);
        bar.children[0].scale.y = Math.max(0.001, length);
        prev.copy(point);
      });
    });
  });

  return { width: 4.9, height: 4.5, lookY: 1.6 };
}
