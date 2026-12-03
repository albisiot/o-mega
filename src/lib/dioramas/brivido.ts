import { BoxGeometry, ConeGeometry, CylinderGeometry, ExtrudeGeometry, Group, Shape, ShapeGeometry, SphereGeometry, Vector2, Vector3 } from "three";
import { MAGENTA, cable, colorOf, octagonBase, type Framing, type Kit, type Point } from "@/lib/diorama-kit";
import { figure } from "@/lib/diorama-figure";
import { bollard, crate, floor, wallLantern } from "@/lib/diorama-props";

/**
 * Brivido (P395): the horror actor of the Guitti on the night quay, gaunt and freckled, untidy
 * sandy-red hair and a short ginger beard, stands on a crate and leans forward throwing open
 * his long green oilskin coat over a grey waistcoat: out of its violet lining pour the shadows
 * of a guard's fears, gaping faces with glowing magenta eyes and clawed hands, looming over the
 * guard who cowers in front with his arms over his head. The price: he is afraid of everything,
 * and he is up on that crate because of the little mouse scurrying round its foot, his knees
 * knocking whenever it comes close.
 */
export function brivido(kit: Kit): Framing {
  const { add, box, ball, decorate, tick } = kit;
  const OILSKIN = 0x24463a;
  const LINING = 0x3a1a52;
  const SHADOW = 0x2c1640;
  const F = octagonBase(kit, 0x1a1824);
  const G = floor(kit, F, 0.06, 0x2c3040, 0x1e2230, 0.5);

  // The quay: a warehouse wall with a lantern at the back, bollards along the edge.
  const wall = box(2.6, 1.9, 0.25, 0x2e3448, -0.4, G, -1.75, { delay: 0.1, ink: 1.02 });
  decorate(wall, new BoxGeometry(0.9, 1.3, 0.01), 0x23283a, [[-0.3, 0.65, 0.126]]);
  const lantern = wallLantern(kit, 0.55, -1.62, G + 1.55, 0.2);
  bollard(kit, 1.65, -0.85, G, 0.25);
  bollard(kit, -1.85, 0.55, G, 0.28);

  // Brivido on his crate, leaning in with his coat thrown open.
  const CX = -0.8;
  const CZ = -0.4;
  const facing = 0.8;
  crate(kit, CX, CZ, G, 0.3, 0.5, 0x5e4a3a, facing);
  const Y = G + 0.5;
  const actor = figure(kit, {
    x: CX,
    z: CZ,
    y: Y,
    facing,
    height: 2.45,
    build: "slim",
    skin: 0xf0d2c0,
    hair: { style: "wild", color: 0xc0642e },
    face: { mouth: "frown", brows: "worried", marks: 0xc8805a, beard: "stubble", beardColor: 0xa04a1e },
    top: { kind: "coat", color: OILSKIN, accent: 0x6a6e78 },
    bottom: { kind: "trousers", color: 0x2e2e36 },
    shoes: 0x2a2622,
    arms: [
      [-0.54, 1.5, 0.5],
      [0.54, 1.5, 0.5],
    ],
    delay: 0.8,
  });
  const at = actor.at;
  const u = 2.45 / 2.4;
  const parts: Group[] = [...actor.parts];
  // Waistcoat buttons; the coat's two flaps held open, lined in violet.
  decorate(actor.parts[8], new SphereGeometry(0.022, 6, 4), 0xc8ccd6, [0.12, 0.25, 0.38, 0.51].map((y) => [0, y * u, 0.215 * u] as Point));
  const outline = (s: number, inset: number) =>
    new Shape(
      [
        [0.14, 1.66],
        [0.64, 1.5],
        [0.62, 0.42],
        [0.1, 0.42],
      ].map(([x, y]) => new Vector2(s * (x + (x > 0.3 ? -inset : inset)), y + (y > 1 ? -inset : inset))),
    );
  [-1, 1].forEach((s, i) => {
    const flap = add(new ExtrudeGeometry(outline(s, 0), { depth: 0.035, bevelEnabled: false }), OILSKIN, ...at(0, 0.42, 0.18), {
      delay: 1.3 + i * 0.04,
      rotation: [0, facing - s * 0.5, 0],
    });
    decorate(flap, new ShapeGeometry(outline(s, 0.05)), LINING, [[0, -0.42, 0.038]]);
    parts.push(flap);
  });

  // The fears pouring out of the coat: a stream of shadows with gaping faces, growing as they come.
  const chest = new Vector3(...at(0, 1.35, 0.35));
  const over = new Vector3(1.1, G + 2.25, 0.3);
  const bend = new Vector3(0.1, G + 2.4, 0.15);
  const along = (s: number) =>
    new Vector3()
      .addScaledVector(chest, (1 - s) ** 2)
      .addScaledVector(bend, 2 * (1 - s) * s)
      .addScaledVector(over, s * s);
  const eyes: Group[] = [];
  const fears = [0.12, 0.3, 0.48, 0.66, 0.84, 1].map((s, k) => {
    const r = 0.14 + s * 0.2;
    const p = along(s).add(new Vector3(0, (k % 2 ? 0.12 : -0.12) * s, (k % 2 ? -0.1 : 0.1) * s));
    const blob = add(new SphereGeometry(r, 14, 10).scale(1, 1.15, 0.9), k % 2 ? SHADOW : LINING, p.x, p.y - r, p.z, { delay: 1.5 + k * 0.06, rotation: [0, 0.35, 0] });
    if (s > 0.25) {
      decorate(blob, new BoxGeometry(r * 0.5, r * 0.7, 0.04), 0x0c0812, [[0, r * 0.6, r * 0.86]]);
      eyes.push(blob);
      decorate(blob, new BoxGeometry(r * 0.3, r * 0.2, 0.04), MAGENTA, [
        [-r * 0.36, r * 1.4, r * 0.76, 0.35],
        [r * 0.36, r * 1.4, r * 0.76, -0.35],
      ]);
    }
    return { blob, p, r };
  });
  // Clawed hands reaching down from the biggest shadow, a pool of shadow round the guard.
  const claws = [-1, 0, 1].map((k) => {
    const from: Point = [over.x + k * 0.22, over.y - 0.2, over.z + 0.25];
    return add(new ConeGeometry(0.05, 0.5, 6).rotateX(Math.PI), SHADOW, ...from, { delay: 1.9 + k * 0.03, rotation: [0.5, 0, k * 0.4] });
  });
  add(new CylinderGeometry(0.85, 0.85, 0.004, 20).scale(1, 1, 0.6), 0x1c0e2a, 0.95, G + 0.003, 0.75, { delay: 1.4, flat: true, noInk: true });

  // The guard, cowering on one knee, arms over his head.
  const guard = figure(kit, {
    x: 1.0,
    z: 0.85,
    y: G,
    facing: -0.05,
    height: 2.2,
    skin: 0xc89070,
    face: { mouth: "open", brows: "worried", beard: "moustache", beardColor: 0x2a2020 },
    headwear: { kind: "cap", color: 0x1e2a44, accent: 0x14121c },
    top: { kind: "uniform", color: 0x24304a, accent: 0xd6a645 },
    bottom: { kind: "trousers", color: 0x1e2638 },
    shoes: 0x14121c,
    arms: [
      [-0.3, 1.95, 0.12],
      [0.3, 1.95, 0.12],
    ],
    legs: "kneel",
    delay: 1.0,
  });

  // The price: the mouse that keeps him up on the crate.
  const mouse: Group[] = [
    add(new SphereGeometry(0.08, 12, 8).scale(1.5, 0.9, 1), 0x8a8f9c, 0, 0, 0, { delay: 2.0 }),
    ball(0.04, 0xe0a0b0, -0.06, 0.1, 0.05, { delay: 2.05 }),
    ball(0.04, 0xe0a0b0, -0.06, 0.1, -0.05, { delay: 2.05 }),
    cable(kit, [[0.12, 0.05, 0], [0.24, 0.03, 0.05], [0.34, 0.08, 0.02]], 0.012, 0xe0a0b0, 2.1),
  ];
  decorate(mouse[0], new BoxGeometry(0.02, 0.02, 0.02), 0x14121c, [
    [-0.1, 0.1, 0.04],
    [-0.1, 0.1, -0.04],
  ]);
  const runner = new Group();
  mouse[0].parent?.add(runner);
  mouse.forEach((part) => runner.add(part));

  const rest = parts.map((part) => part.position.clone());
  const fearRest = fears.map(({ blob }) => blob.position.clone());
  const guardRest = guard.parts.map((part) => part.position.x);
  tick((t) => {
    // The mouse runs back and forth along the crate's front; when it comes close his knees knock.
    const swing = Math.sin(t * 0.9);
    const toward = facing + Math.PI / 2;
    runner.position.set(CX + Math.sin(facing) * 0.55 + Math.sin(toward) * swing * 0.5, G, CZ + Math.cos(facing) * 0.55 + Math.cos(toward) * swing * 0.5);
    runner.rotation.y = toward + (Math.cos(t * 0.9) > 0 ? Math.PI : 0);
    const fright = swing > 0.6 ? Math.sin(t * 40) * 0.025 : 0;
    parts.forEach((part, i) => part.position.set(rest[i].x + fright * (part.position.y < Y + 1.1 ? 1 : 0.3), rest[i].y, rest[i].z));
    // The shadows sway and swell, eyes flickering; the guard trembles.
    fears.forEach(({ blob }, k) => {
      blob.position.set(fearRest[k].x + Math.sin(t * 1.6 + k) * 0.05, fearRest[k].y + Math.sin(t * 2.1 + k * 1.3) * 0.04, fearRest[k].z);
    });
    eyes.forEach((blob, k) => blob.children.slice(3).forEach((eye) => (eye.visible = t === 0 || Math.floor(t * 3 + k * 1.7) % 7 !== 0)));
    claws.forEach((claw, k) => (claw.rotation.x = 0.5 + Math.sin(t * 2 + k) * 0.15));
    guard.parts.forEach((part, i) => (part.position.x = guardRest[i] + Math.sin(t * 35) * 0.008));
    colorOf(lantern).setHSL(0.09, 1, 0.55 + Math.sin(t * 9) * 0.05);
  });

  return { width: 4.9, height: 4.4, lookY: 1.55 };
}
