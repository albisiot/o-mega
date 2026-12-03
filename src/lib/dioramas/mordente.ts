import { BoxGeometry, ConeGeometry, DodecahedronGeometry, Euler, Group, TorusGeometry, Vector3 } from "three";
import { CYAN, MAGENTA, octagonBase, type Framing, type Kit, type Point } from "@/lib/diorama-kit";
import { figure } from "@/lib/diorama-figure";
import { floor, lamp } from "@/lib/diorama-props";

/**
 * Mordente (P379): at night in a lane by the port the Fucina's tanner tears the steel shutter off
 * a jeweller's shop: the lower half peels out in his crusted orange hands, rusting through as he
 * holds it, flakes falling, while rust spreads up the half still in place. He touches, it rusts,
 * it falls, always the same: the padlock lies corroded on the paving, and even his work gloves
 * have rotted to rags at his feet. Inside, the display case glows.
 */
export function mordente(kit: Kit): Framing {
  const { add, box, decorate, tick } = kit;
  const STEEL = 0x7a8aa0;
  const RIB = 0x4a5468;
  const RUST = 0xb0602a;
  const RUST_DARK = 0x7a3a1e;
  const F = octagonBase(kit, 0x1f1d28);
  const G = floor(kit, F, 0.06, 0x343246, 0x24222f, 0.45);

  // The shop front, turned to face front right: wall, shutter box, dark shop with a lit case.
  const YAW = Math.PI / 4;
  const [WX, WZ] = [-0.85, -0.85];
  const turn = new Euler(0, YAW, 0);
  const onWall = (x: number, y: number, z: number): Point => {
    const p = new Vector3(x, 0, z).applyEuler(turn);
    return [WX + p.x, G + y, WZ + p.z];
  };
  const OX = 0.35;
  [
    [-0.95, 1.2],
    [1.23, 0.36],
  ].forEach(([x, w], k) => box(w, 2.6, 0.3, 0x4a3a5a, ...onWall(x, 0, 0), { delay: 0.1 + k * 0.03, rotation: [0, YAW, 0], ink: 1.02 }));
  box(1.5, 0.7, 0.3, 0x4a3a5a, ...onWall(OX, 1.9, 0), { delay: 0.14, rotation: [0, YAW, 0] });
  box(1.5, 0.22, 0.42, 0x5d6680, ...onWall(OX, 1.9, 0.06), { delay: 0.18, rotation: [0, YAW, 0] });
  box(1.5, 1.9, 0.05, 0x14121c, ...onWall(OX, 0, -0.55), { delay: 0.12, rotation: [0, YAW, 0], noInk: true });
  const display = box(0.8, 0.5, 0.3, 0x2a2a34, ...onWall(OX, 0, -0.3), { delay: 0.2, rotation: [0, YAW, 0] });
  decorate(display, new BoxGeometry(0.7, 0.08, 0.25), CYAN, [[0, 0.5, 0]]);
  decorate(display, new TorusGeometry(0.05, 0.015, 6, 12), MAGENTA, [[-0.2, 0.62, 0], [0.15, 0.6, 0.05]]);

  /** A sheet of corrugated shutter, ribbed and blotched with rust. */
  const shutter = (at: Point, height: number, delay: number) => {
    const sheet = box(1.4, height, 0.04, STEEL, ...at, { delay });
    const ribs: Point[] = [];
    for (let y = 0.06; y < height; y += 0.1) ribs.push([0, y, 0.022]);
    decorate(sheet, new BoxGeometry(1.4, 0.02, 0.006), RIB, ribs);
    return sheet;
  };
  // The half still in place, rust creeping up from the torn edge.
  const HINGE = 1.5;
  const SHEET = 1.4;
  const upper = shutter(onWall(OX, HINGE, 0.04), 1.9 - HINGE, 0.24);
  upper.rotation.y = YAW;
  decorate(upper, new BoxGeometry(0.18, 0.14, 0.01), RUST, [[-0.5, 0.06, 0.03], [-0.2, 0.12, 0.03], [0.1, 0.05, 0.03], [0.4, 0.15, 0.03], [0.55, 0.32, 0.03], [-0.35, 0.3, 0.03]]);
  const torn: [number, number, number, number][] = [-0.6, -0.36, -0.12, 0.12, 0.36, 0.6].map((x, k) => [x, -0.02, 0.0, k % 2 ? 0.8 : -0.8]);
  decorate(upper, new ConeGeometry(0.07, 0.12, 4).rotateZ(Math.PI), RUST_DARK, torn);

  // The lower half, peeled out on its top edge, crumbling: built hanging, then swung out.
  const hinge = onWall(OX, HINGE, 0.06);
  const lower = shutter([hinge[0], hinge[1] - SHEET, hinge[2]], SHEET, 0.3);
  decorate(lower, new BoxGeometry(0.22, 0.18, 0.05), RUST, [[-0.45, 0.2, 0], [0.05, 0.3, 0], [0.5, 0.15, 0], [-0.15, 0.7, 0], [0.35, 0.6, 0], [-0.55, 0.55, 0]]);
  decorate(lower, new BoxGeometry(0.16, 0.12, 0.06), 0x14121c, [[-0.25, 0.12, 0], [0.3, 0.35, 0]]);
  decorate(lower, new BoxGeometry(0.2, 0.16, 0.05), RUST, [[-0.4, 1.05, 0], [0.3, 1.2, 0], [-0.6, 0.9, 0]]);
  const swing = new Group();
  swing.position.set(...hinge);
  lower.parent?.add(swing);
  lower.position.sub(swing.position);
  swing.add(lower);
  swing.rotation.order = "YXZ";
  swing.rotation.set(-1.15, YAW, -0.2);
  /** A point of the swung sheet: across it from its middle, and up from its bottom edge. */
  const onSheet = (x: number, up: number): Point => {
    const p = new Vector3(x, up - SHEET, 0).applyEuler(swing.rotation).add(swing.position);
    return [p.x, p.y, p.z];
  };
  const edge = (x: number) => onSheet(x, 0);

  // The padlock, corroded through, and his rotted gloves on the paving.
  const lock = add(new TorusGeometry(0.06, 0.018, 6, 12, Math.PI), RUST_DARK, ...onWall(OX - 0.3, 0, 0.55), { delay: 0.5, rotation: [Math.PI / 2, 0, 0.4] });
  box(0.12, 0.1, 0.05, RUST, ...onWall(OX - 0.25, 0, 0.6), { delay: 0.5, rotation: [Math.PI / 2, 0, 0.6] });
  void lock;
  [
    [0.95, 0.95, 0.3],
    [1.2, 0.7, -0.6],
  ].forEach(([x, z, a], k) => {
    const glove = box(0.22, 0.03, 0.14, 0x8a6a4a, x, G, z, { delay: 0.55 + k * 0.04, rotation: [0, a, 0] });
    decorate(glove, new BoxGeometry(0.05, 0.01, 0.05), 0x2a2228, [[-0.04, 0.032, 0.02], [0.06, 0.032, -0.03]]);
  });
  const light = lamp(kit, 1.55, -0.95, G, 0.3, 2.1);

  // Mordente, braced, wrenching the sheet with both crusted hands, a sour look for us.
  const stand = onWall(-1.35, 0, 1.2);
  const FACING = 0.6;
  const tanner = figure(kit, {
    x: stand[0],
    z: stand[2],
    y: G,
    facing: FACING,
    height: 2.4,
    build: "slim",
    skin: 0xc08a64,
    hair: { style: "bald", color: 0x3a2a22 },
    face: { mouth: "frown", brows: "angry", marks: 0x8a5a3c },
    top: { kind: "apron", color: 0x4a5a70, accent: 0x6a4024, sleeves: "long" },
    bottom: { kind: "trousers", color: 0x2a2a34 },
    shoes: 0x2a2622,
    gloves: RUST,
    arms: [onSheet(-0.66, 0.75), onSheet(-0.66, 0.05)].map((p) => {
      const local = new Vector3(p[0] - stand[0], p[1] - G, p[2] - stand[2]).applyEuler(new Euler(0, -FACING, 0));
      return [local.x, local.y, local.z] as Point;
    }) as [Point, Point],
    legs: "wide",
    delay: 0.8,
  });
  const r = tanner.headRadius;
  decorate(tanner.headPart, new ConeGeometry(0.045, 0.14, 6).rotateX(Math.PI / 2 + 0.5), 0xa8704c, [[0, r * 1.02, r * 0.95]]);
  // Rust crusting his hands and forearms.
  tanner.hands.forEach((hand, i) => {
    const elbow = tanner.elbows[i];
    [0.25, 0.5, 0.75].forEach((s, k) => {
      const at: Point = [elbow[0] + (hand[0] - elbow[0]) * s, elbow[1] + (hand[1] - elbow[1]) * s, elbow[2] + (hand[2] - elbow[2]) * s];
      add(new DodecahedronGeometry(0.05 + k * 0.01), k % 2 ? RUST : RUST_DARK, at[0], at[1] - 0.03, at[2], { delay: 1.4 + k * 0.03, rotation: [k, i, 0] });
    });
  });

  // Flakes of rust falling from the sheet and his hands.
  const flakes = Array.from({ length: 7 }, (_, k) => {
    const from = edge(-0.55 + k * 0.18);
    return { part: box(0.06, 0.012, 0.05, k % 2 ? RUST : RUST_DARK, from[0], from[1], from[2], { delay: 1.5, noInk: true }), top: from[1] };
  });
  tick((t) => {
    // The flakes fall and drift, and the lamp stutters.
    flakes.forEach(({ part, top }, k) => {
      const s = (t * 0.45 + k * 0.143) % 1;
      part.position.y = top - s * (top - G);
      part.rotation.set(t * 3 + k, k, t * 2);
    });
    light.visible = Math.floor(t * 5) % 21 !== 7;
  });

  return { width: 4.9, height: 4.4, lookY: 1.4 };
}
