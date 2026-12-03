import { BoxGeometry, CylinderGeometry, DodecahedronGeometry, ExtrudeGeometry, OctahedronGeometry, Shape, SphereGeometry, TorusGeometry, Vector3, type Group } from "three";
import { CYAN, ORANGE, YELLOW, aim, colorOf, octagonBase, type Framing, type Kit, type Point } from "@/lib/diorama-kit";
import { figure } from "@/lib/diorama-figure";
import { floor, skyline } from "@/lib/diorama-props";

/**
 * Basalto (P408): high on the volcano's flank, between the lava and the lights of the city below,
 * the volcanologist turned to black basalt, glowing magma in his cracks, a heavy brow and the
 * scorched rags of his yellow jacket, wades up the flow and punches the wave coming at him: where
 * his fist lands the lava sets into black hexagonal columns, and a ring of crust spreads out over
 * the glowing river. Embers rise all round him. Behind him the flow has gone cold into columns,
 * his footprints sunk deep in it, and the probe of his old trade shows the needle falling. The
 * price: so heavy and slow that his shins have sunk into the rock.
 */
export function basalto(kit: Kit): Framing {
  const { add, box, cylinder, ball, decorate, tick, motes } = kit;
  const ROCK = 0x2e2c34;
  const SKIN = 0x4a4654;
  const COLUMN = 0x26242c;
  const LAVA = 0xff6a10;
  const F = octagonBase(kit, 0x1a1418);
  const G = floor(kit, F, 0.06, 0x1e1a20, 0x5a2410, 0.45);

  // The city far below, behind the cooled flow.
  skyline(kit, -1.72, G, 0.15, [0x2a2f4a, 0x3a2a4a, 0x22344a], -1.5, 1.2);

  // The cooled flow behind him: hexagonal columns, cracks still glowing at their feet.
  [
    [-1.3, -0.25, 0.3],
    [-0.95, -0.65, 0.5],
    [-0.55, -1.05, 0.35],
    [0.45, -0.85, 0.45],
    [0.95, -0.55, 0.3],
    [1.35, -0.2, 0.22],
    [-0.15, -1.3, 0.25],
    [0.75, -1.2, 0.55],
  ].forEach(([x, z, h], i) => {
    const column = cylinder(0.2, 0.22, h, i % 2 ? COLUMN : ROCK, x, G, z, { delay: 0.2 + i * 0.03, rotation: [0, i, 0] }, 6);
    decorate(column, new CylinderGeometry(0.17, 0.17, 0.01, 6), 0x3a3842, [[0, h + 0.002, 0]]);
    add(new TorusGeometry(0.22, 0.015, 4, 6).rotateX(Math.PI / 2), ORANGE, x, G + 0.005, z, { delay: 0.3 + i * 0.03, flat: true, noInk: true, rotation: [0, i, 0] });
  });
  // His footprints, sunk deep in the crust.
  [
    [-0.45, -0.45, 0.3],
    [-0.15, -0.85, 0.1],
    [-0.55, -1.35, 0.4],
  ].forEach(([x, z, turn], i) => {
    add(new CylinderGeometry(0.16, 0.16, 0.01, 12).scale(0.7, 1, 1.1), 0x0e0c10, x, G + 0.002, z, { delay: 0.4 + i * 0.04, flat: true, rotation: [0, turn, 0] });
    add(new TorusGeometry(0.16, 0.012, 4, 16).rotateX(Math.PI / 2).scale(0.75, 1, 1.15), ORANGE, x, G + 0.004, z, { delay: 0.42 + i * 0.04, flat: true, noInk: true, rotation: [0, turn, 0] });
  });

  // The lava coming down at him from the front, streaked with heat.
  const outline: [number, number][] = [
    [-1.25, 1.85],
    [-1.05, 1.0],
    [-0.75, 0.45],
    [-0.45, 0.08],
    [0.3, -0.05],
    [0.85, 0.2],
    [1.35, 0.75],
    [1.85, 1.25],
    [1.2, 2.0],
    [0.2, 2.15],
    [-0.6, 2.1],
  ];
  const shape = new Shape();
  outline.forEach(([x, z], i) => (i ? shape.lineTo(x, -z) : shape.moveTo(x, -z)));
  const lava = add(new ExtrudeGeometry(shape, { depth: 0.18, bevelEnabled: false }).rotateX(-Math.PI / 2), LAVA, 0, G, 0, { delay: 0.3, flat: true });
  decorate(
    lava,
    new BoxGeometry(0.5, 0.004, 0.04),
    YELLOW,
    [
      [-0.6, 1.5, 0.4],
      [0.5, 1.75, -0.2],
      [1.15, 1.35, 0.6],
      [-0.3, 0.7, -0.5],
      [0.9, 0.8, 0.8],
      [0.1, 1.95, 0.1],
    ].map(([x, z, lean]) => [x, 0.182, z, lean] as [number, number, number, number]),
  );
  const plates = Array.from({ length: 6 }, (_, k) => cylinder(0.11 + (k % 3) * 0.03, 0.12 + (k % 3) * 0.03, 0.04, COLUMN, 0, G + 0.17, 0, { delay: 0.6 + k * 0.03, rotation: [0, k, 0] }, 6));
  const lanes: [Point, Point][] = [
    [[0.3, 0, 2.0], [0.1, 0, 1.55]],
    [[-0.7, 0, 1.8], [-0.35, 0, 1.15]],
    [[1.15, 0, 1.75], [0.55, 0, 1.3]],
    [[1.55, 0, 1.25], [0.75, 0, 0.9]],
    [[-0.9, 0, 1.2], [-0.4, 0, 0.75]],
    [[0.7, 0, 2.0], [0.35, 0, 1.6]],
  ];

  // The volcanologist's old probe on the bank, its needle falling.
  cylinder(0.025, 0.025, 1.3, 0x8a93a3, 1.5, G, -0.05, { delay: 0.5, rotation: [0, 0, 0.05] }, 6);
  [0, 2.1, 4.2].forEach((a, i) => cylinder(0.015, 0.015, 0.6, 0x5a6070, 1.5 + Math.sin(a) * 0.18, G, -0.05 + Math.cos(a) * 0.18, { delay: 0.52 + i * 0.01, rotation: [-Math.cos(a) * 0.3, 0, Math.sin(a) * 0.3], noInk: true }, 5));
  const dial = add(new CylinderGeometry(0.16, 0.16, 0.05, 18).rotateX(Math.PI / 2), 0x3a3e4c, 1.45, G + 1.22, -0.02, { delay: 0.6, rotation: [0, 0.35, 0] });
  decorate(dial, new CylinderGeometry(0.13, 0.13, 0.01, 18).rotateX(Math.PI / 2), 0xe8e4da, [[0, 0.16, 0.027]]);
  decorate(dial, new BoxGeometry(0.06, 0.02, 0.012), CYAN, [[-0.08, 0.1, 0.034, 0.5]]);
  decorate(dial, new BoxGeometry(0.06, 0.02, 0.012), ORANGE, [[0.08, 0.1, 0.034, -0.5]]);
  const needle = box(0.012, 0.12, 0.01, 0x14121c, 1.45 + 0.012, G + 1.38, 0.02, { delay: 0.7, noInk: true });

  // Basalto, wading up the flow, his shins sunk in the rock.
  const giant = figure(kit, {
    x: 0,
    z: 0.25,
    y: G - 0.12,
    facing: 0.3,
    height: 2.65,
    build: "broad",
    skin: SKIN,
    hair: { style: "bald", color: 0x3a3842 },
    face: { mouth: "frown", brows: "angry", eyes: ORANGE, glow: true, marks: ORANGE, beard: "full", beardColor: 0x24222a },
    top: { kind: "jacket", color: 0xd29a1c, accent: 0x2a2a30, sleeves: "short" },
    bottom: { kind: "trousers", color: ROCK },
    shoes: SKIN,
    arms: [
      [-0.2, 0.78, 0.85],
      [0.6, 1.3, -0.3],
    ],
    legs: "stride",
    delay: 0.8,
  });
  const u = 2.65 / 2.4;
  decorate(giant.parts[7], new BoxGeometry(0.16, 0.12, 0.02), 0x3a2a1c, [
    [-0.2 * u, 0.32 * u, 0.3 * u, 0.4],
    [0.18 * u, 0.55 * u, 0.33 * u, -0.3],
    [0.05 * u, 0.15 * u, 0.29 * u, 0.2],
  ]);
  decorate(giant.headPart, new BoxGeometry(0.012, 0.09, 0.01), ORANGE, [
    [-0.06 * u, 0.33 * u, 0.15 * u, 0.5],
    [0.07 * u, 0.36 * u, 0.15 * u, -0.6],
  ]);
  // Hexagonal studs over the scalp, cracks of magma round the forearms, fists of rock.
  [
    [0, 2.38, 0.02],
    [-0.12, 2.33, 0.08],
    [0.12, 2.33, 0.06],
    [-0.1, 2.34, -0.1],
    [0.1, 2.34, -0.1],
    [0, 2.3, -0.18],
  ].forEach(([x, y, z], i) => cylinder(0.07, 0.07, 0.07, i % 2 ? COLUMN : 0x3a3842, ...giant.at(x * u, y * u - 0.12, z * u), { delay: 1.3 + i * 0.02, rotation: [z * 2, i, -x * 2] }, 6));
  giant.elbows.forEach((elbow, side) => {
    const hand = giant.hands[side];
    const { rotation } = aim(elbow, hand);
    [0.3, 0.65].forEach((s, k) => {
      const p = elbow.map((v, j) => v + (hand[j] - v) * s) as Point;
      add(new TorusGeometry(0.135, 0.018, 4, 6).rotateX(Math.PI / 2), ORANGE, ...p, { delay: 1.35 + k * 0.03, flat: true, noInk: true, rotation });
    });
    add(new DodecahedronGeometry(0.16), SKIN, hand[0], hand[1] - 0.15, hand[2], { delay: 1.4 });
  });

  // The wave he punches: a surge of lava setting into columns round his fist.
  const [fist] = giant.hands;
  const surge = add(new SphereGeometry(0.4, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2).scale(1.2, 0.8, 0.9), LAVA, fist[0], G + 0.12, fist[2] + 0.1, { delay: 0.7, flat: true });
  decorate(surge, new BoxGeometry(0.3, 0.012, 0.03), YELLOW, [
    [-0.18, 0.2, 0.3, 0.6],
    [0.22, 0.16, 0.28, -0.5],
    [0.05, 0.28, 0.2, 0.1],
  ]);
  ball(0.14, YELLOW, fist[0], fist[1] - 0.2, fist[2] + 0.05, { delay: 1.45, flat: true, noInk: true });
  [
    [0.9, 0.5, 0.3],
    [-0.9, 0.5, 0.3],
    [0.5, 0.9, 0.2],
    [-0.5, 0.9, 0.2],
    [0, 0.6, 0.8],
    [0.8, 0.2, 0.6],
    [-0.8, 0.2, 0.6],
  ].forEach(([dx, dy, dz], i) => {
    const from: Point = [fist[0] + dx * 0.16, fist[1] - 0.22 + dy * 0.06, fist[2] + dz * 0.16];
    const to: Point = [from[0] + dx * 0.42, from[1] + dy * 0.38, from[2] + dz * 0.42];
    const { length, rotation } = aim(from, to);
    const column = cylinder(0.09, 0.1, length, i % 2 ? COLUMN : ROCK, ...from, { delay: 1.5 + i * 0.03, rotation }, 6);
    decorate(column, new CylinderGeometry(0.08, 0.08, 0.01, 6), ORANGE, [[0, 0.03, 0]]);
    decorate(column, new CylinderGeometry(0.075, 0.075, 0.01, 6), 0x3a3842, [[0, length + 0.002, 0]]);
  });
  const crust = add(new TorusGeometry(0.5, 0.04, 4, 18).rotateX(Math.PI / 2), 0x3a3036, fist[0], G + 0.17, fist[2] + 0.1, { delay: 1.6, noInk: true });

  // The embers: specks rising everywhere, and bigger coals drifting round him, blinking.
  motes(26, ORANGE, 0.035, [-1.8, G, -1.2], [1.8, G + 3.4, 1.8], 0.8);
  motes(10, YELLOW, 0.025, [-1.0, G + 0.5, -0.4], [1.2, G + 3.0, 1.2], 1.0);
  const coals: Group[] = Array.from({ length: 8 }, (_, k) => add(new OctahedronGeometry(0.05 + (k % 3) * 0.015), k % 3 ? ORANGE : YELLOW, 0, 0, 0, { delay: 1.6 + k * 0.03, flat: true, noInk: true }));
  const centre = new Vector3(0, G, 0.25);

  tick((t) => {
    plates.forEach((plate, k) => {
      const s = (t * 0.12 + k / plates.length) % 1;
      const [a, b] = lanes[k];
      plate.position.set(a[0] + (b[0] - a[0]) * s, G + 0.17, a[2] + (b[2] - a[2]) * s);
      plate.visible = s < 0.92;
    });
    const r = (t * 0.45 + 0.3) % 1;
    crust.children[0].scale.set(0.9 + r * 1.3, 1, 0.9 + r * 1.3);
    crust.visible = r < 0.9;
    needle.rotation.z = 0.9 + Math.sin(t * 0.7) * 0.15;
    coals.forEach((coal, k) => {
      const a = t * 0.35 + k * 0.8;
      const rise = (t * 0.25 + k * 0.37) % 1;
      coal.position.set(centre.x + Math.cos(a) * (0.75 + (k % 3) * 0.2), centre.y + 0.3 + rise * 2.8, centre.z + Math.sin(a) * (0.6 + (k % 2) * 0.25));
      coal.rotation.set(a, a * 1.3, 0);
      coal.visible = Math.floor(t * 5 + k * 3) % 7 !== 0;
      colorOf(coal).setHex(rise > 0.7 ? 0xff3a10 : k % 3 ? ORANGE : YELLOW);
    });
  });

  return { width: 4.9, height: 4.4, lookY: 1.55 };
}
