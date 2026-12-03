import { BoxGeometry, CatmullRomCurve3, CylinderGeometry, Group, TorusGeometry, TubeGeometry, Vector3 } from "three";
import { CYAN, YELLOW, octagonBase, type Framing, type Kit, type Point } from "@/lib/diorama-kit";
import { figure } from "@/lib/diorama-figure";
import { floor, lamp } from "@/lib/diorama-props";

/**
 * Clausola (P386): the Agenzia's lawyer stands her ground on the marble pavement outside the
 * Agenzia at night, cat-eye glasses and navy skirt suit, the contract held high: its small
 * print streams out of it as a glowing magenta ribbon of tiny writing that loops over her head
 * and winds round a debtor who has just shot out of the revolving door, pinning his arms in
 * mid-run while the door still spins behind him. The price, no strength and no legs: she never
 * moves a step, and her heavy briefcase rides on a little luggage trolley.
 */
export function clausola(kit: Kit): Framing {
  const { add, box, cylinder, ball, decorate, tick } = kit;
  const NAVY = 0x23284a;
  const RIBBON = 0xff4f8a;
  const WRITING = 0xffffff;
  const F = octagonBase(kit, 0x1b1a26);
  const G = floor(kit, F, 0.06, 0x2e3044, 0x23253a, 0.45);

  // The Agenzia: a stone front with a blank brass plate, lit windows, and the revolving door.
  const front = box(3.0, 2.8, 0.25, 0x34385a, 0.1, G, -1.6, { delay: 0.1, ink: 1.02 });
  decorate(front, new BoxGeometry(0.4, 0.55, 0.01), CYAN, [
    [-1.0, 1.55, 0.13],
    [1.2, 1.55, 0.13],
  ]);
  decorate(front, new BoxGeometry(0.5, 0.14, 0.012), 0xb8963a, [[0.3, 2.35, 0.13]]);
  decorate(front, new BoxGeometry(3.04, 0.1, 0.04), 0x454a70, [[0, 2.75, 0.13]]);
  const DX = 0.3;
  const DZ = -1.05;
  cylinder(0.58, 0.58, 0.03, 0x4a4f5c, DX, G, DZ, { delay: 0.2 }, 24);
  cylinder(0.6, 0.6, 0.14, 0x3a3048, DX, G + 2.08, DZ, { delay: 0.22 }, 24);
  const door = cylinder(0.04, 0.04, 2.08, 0xb8963a, DX, G, DZ, { delay: 0.25 }, 8);
  decorate(door, new BoxGeometry(0.5, 1.95, 0.025), 0x9fd8ef, [
    [0.27, 1.0, 0],
    [-0.27, 1.0, 0],
  ]);
  decorate(door, new BoxGeometry(0.025, 1.95, 0.5), 0x9fd8ef, [
    [0, 1.0, 0.27],
    [0, 1.0, -0.27],
  ]);
  lamp(kit, 1.65, -0.8, G, 0.3, 2.3, CYAN);

  // Clausola, planted where she stands, the contract raised in her right hand.
  const lawyer = figure(kit, {
    x: -0.95,
    z: 0.5,
    y: G,
    facing: 0.75,
    height: 2.15,
    build: "slim",
    skin: 0xe8c8b0,
    hair: { style: "short", color: 0xb8bcc8 },
    face: { mouth: "frown", brows: "angry", glasses: "square", glassesColor: 0x2a1c2a },
    top: { kind: "suit", color: NAVY, accent: 0xdcd6e4, tie: 0xdcd6e4 },
    bottom: { kind: "skirt", color: NAVY },
    shoes: 0x1a1824,
    arms: [
      [-0.38, 2.02, 0.25],
      [0.6, 1.4, 0.45],
    ],
    delay: 0.8,
  });
  cylinder(0.1, 0.11, 0.1, 0xdcd6e4, ...lawyer.at(0, 1.55, 0), { delay: 1.3 });
  const [docHand] = lawyer.hands;
  const sheet = box(0.22, 0.3, 0.012, 0xf0ead8, docHand[0], docHand[1] - 0.05, docHand[2] + 0.04, { delay: 1.4, rotation: [0, 0.75, 0.15] });
  decorate(
    sheet,
    new BoxGeometry(0.15, 0.012, 0.004),
    0x8a8ea4,
    Array.from({ length: 6 }, (_, k) => [0, 0.05 + k * 0.04, 0.008] as Point),
  );

  // The price: her briefcase, too heavy to carry, on a luggage trolley.
  const TX = -1.6;
  const TZ = -0.25;
  [-0.18, 0.18].forEach((dx) => add(new CylinderGeometry(0.07, 0.07, 0.04, 12).rotateZ(Math.PI / 2), 0x1c1b22, TX + dx, G, TZ, { delay: 0.4 }));
  box(0.04, 1.05, 0.04, 0x8a8e98, TX, G + 0.07, TZ - 0.1, { delay: 0.42, rotation: [-0.12, 0, 0] });
  box(0.3, 0.04, 0.04, 0x8a8e98, TX, G + 1.1, TZ - 0.23, { delay: 0.44 });
  const bag = box(0.5, 0.4, 0.18, 0x4a3428, TX, G + 0.09, TZ + 0.02, { delay: 0.46 });
  decorate(bag, new BoxGeometry(0.06, 0.05, 0.01), YELLOW, [
    [-0.14, 0.3, 0.095],
    [0.14, 0.3, 0.095],
  ]);
  box(0.42, 0.06, 0.32, 0x6a5a8a, TX, G + 0.49, TZ - 0.02, { delay: 0.5 });
  box(0.4, 0.06, 0.3, 0x1f7f9c, TX + 0.02, G + 0.55, TZ - 0.02, { delay: 0.52, rotation: [0, 0.15, 0] });

  // The debtor, out of the door and caught in mid-run, arms pinned to his sides.
  const debtor = figure(kit, {
    x: 1.0,
    z: 0.3,
    y: G,
    facing: 0.95,
    height: 2.35,
    skin: 0xb08060,
    hair: { style: "curly", color: 0x1a1414 },
    face: { mouth: "open", brows: "worried", beard: "stubble", beardColor: 0x1a1414 },
    top: { kind: "jacket", color: 0x2e3440, accent: 0x4a5060 },
    bottom: { kind: "trousers", color: 0x23262e },
    shoes: 0x2a2420,
    arms: [
      [-0.42, 1.0, 0.1],
      [0.42, 1.0, 0.1],
    ],
    legs: "stride",
    delay: 1.0,
  });
  const struggle = new Group();
  struggle.position.set(1.0, G, 0.3);
  debtor.parts[0].parent?.add(struggle);
  debtor.parts.forEach((part) => {
    part.position.sub(struggle.position);
    struggle.add(part);
  });
  // His cap, lost on the pavement.
  cylinder(0.17, 0.18, 0.06, 0x3a3f4c, 0.35, G, 0.95, { delay: 1.2, rotation: [0.3, 0, 0.2] });

  // The coils of small print round him, and the ribbon that comes from the contract.
  const coils = [0.75, 1.2, 1.62].map((y, k) => {
    const coil = add(new TorusGeometry(0.42 - k * 0.03, 0.034, 6, 36).rotateX(Math.PI / 2), RIBBON, 1.0, G + y, 0.3, { delay: 1.6 + k * 0.05, flat: true, noInk: true });
    // Dashes of small print along the outside of the coil.
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const r = 0.42 - k * 0.03 + 0.028;
      decorate(coil, new BoxGeometry(0.075, 0.024, 0.024).rotateY(Math.PI / 2 - a), WRITING, [[Math.cos(a) * r, 0.034, Math.sin(a) * r]]);
    }
    coil.rotation.order = "YXZ";
    return { coil, tilt: (k % 2 ? 1 : -1) * (0.25 + k * 0.05) };
  });
  const start: Point = [docHand[0], docHand[1] + 0.12, docHand[2] + 0.04];
  const curve = new CatmullRomCurve3(
    (
      [
        start,
        [start[0] - 0.15, start[1] + 0.45, start[2] - 0.1],
        [start[0] + 0.45, start[1] + 0.75, start[2] + 0.1],
        [0.15, G + 2.35, 0.75],
        [0.65, G + 1.85, 0.6],
        [0.95, G + 1.68, 0.72],
      ] as Point[]
    ).map((p) => new Vector3(...p)),
  );
  const tube = new TubeGeometry(curve, 64, 0.042, 6).translate(-start[0], -start[1], -start[2]);
  tube.computeBoundingBox();
  add(tube, RIBBON, start[0], start[1] + (tube.boundingBox?.min.y ?? 0), start[2], { delay: 1.5, flat: true, noInk: true });
  const words = Array.from({ length: 16 }, (_, k) => ({ word: box(0.085, 0.026, 0.026, WRITING, ...start, { delay: 1.7, flat: true, noInk: true }), phase: k / 16 }));
  ball(0.05, YELLOW, start[0], start[1] - 0.05, start[2], { delay: 1.55, flat: true, noInk: true });

  const point = new Vector3();
  tick((t) => {
    coils.forEach(({ coil, tilt }, k) => coil.rotation.set(tilt, t * (1.6 + k * 0.4), 0));
    words.forEach(({ word, phase }) => {
      curve.getPointAt((t * 0.18 + phase) % 1, point);
      word.position.set(point.x, point.y - 0.013, point.z);
    });
    door.rotation.y = t * 0.8;
    struggle.rotation.set(Math.sin(t * 7) * 0.02, 0, Math.sin(t * 5.3) * 0.03);
  });

  return { width: 4.9, height: 4.4, lookY: 1.5 };
}
