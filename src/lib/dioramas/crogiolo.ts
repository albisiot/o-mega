import { BoxGeometry, CatmullRomCurve3, Color, ConeGeometry, CylinderGeometry, TorusGeometry, TubeGeometry, Vector3, type BufferGeometry, type Group, type Material, type Mesh } from "three";
import { CYAN, YELLOW, colorOf, octagonBase, type Framing, type Kit, type PartOptions, type Point } from "@/lib/diorama-kit";
import { figure } from "@/lib/diorama-figure";
import { floor } from "@/lib/diorama-props";

/**
 * Crogiolo (P402): in the Fucina's casting bay the old chief metallurgist, bald with a ring of
 * grey hair, a walrus moustache and a burnt cheek, leather apron over a black shirt, conducts a
 * river of liquid light out of a tipped crucible with both gloved hands: it sweeps round in front
 * of him and climbs into the glass chamber where a test subject stands waiting, glowing from the
 * chest. Drops of light run along the river. The price: his body gave out years ago, and his
 * cane hangs on the crucible's post behind him.
 */
export function crogiolo(kit: Kit): Framing {
  const { add, box, cylinder, ball, decorate, tick, motes } = kit;
  const STEEL = 0x34384a;
  const IRON = 0x2a262c;
  const LIGHT = 0xfff3c4;
  const F = octagonBase(kit, 0x1c1a24);
  const G = floor(kit, F, 0.06, 0x2a2c38, 0x1c1e28, 0.45);
  /** See-through: a part's colour fades, its ink goes. */
  const ghostly = (part: Group, opacity: number) => {
    const material = (part.children[0] as Mesh).material as Material;
    material.transparent = true;
    material.opacity = opacity;
    material.depthWrite = false;
    part.children.slice(1).forEach((child) => (child.visible = false));
  };

  // The back wall of the bay: riveted plates, a pipe, and the furnace mouth glowing.
  const wall = box(2.3, 2.7, 0.14, STEEL, -0.6, G, -1.48, { delay: 0.1, ink: 1.02 });
  const rivets: Point[] = [];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) rivets.push([-1.05 + c * 0.42, 0.35 + r * 0.62, 0.075]);
  decorate(wall, new BoxGeometry(0.035, 0.035, 0.01), 0x50566e, rivets);
  decorate(wall, new BoxGeometry(2.3, 0.02, 0.01), 0x262a38, [0.66, 1.28, 1.9].map((y) => [0, y, 0.075] as Point));
  const furnace = box(0.7, 0.75, 0.1, IRON, 0.45, G, -1.36, { delay: 0.2 });
  const mouth = decorate(furnace, new BoxGeometry(0.42, 0.4, 0.01), 0xff8a00, [[0, 0.3, 0.052]]);
  cylinder(0.08, 0.08, 1.9, 0x3e3a40, 0.45, G + 0.75, -1.38, { delay: 0.25 }, 10);

  // The crucible, tipped on its stand by nobody's hand: built about its pivot, then turned.
  const PIVOT = new Vector3(-1.35, G + 1.2, -0.55);
  const TILT = 1.1;
  const TURN = 0.8;
  const tipped = (geometry: BufferGeometry, color: number, delay: number, extra: Partial<PartOptions> = {}) => {
    geometry.rotateX(TILT).rotateY(TURN);
    geometry.computeBoundingBox();
    return add(geometry, color, PIVOT.x, PIVOT.y + (geometry.boundingBox?.min.y ?? 0), PIVOT.z, { delay, ...extra });
  };
  [-0.55, 0.55].forEach((side, i) =>
    box(0.14, 1.3, 0.14, STEEL, PIVOT.x + side * Math.cos(TURN), G, PIVOT.z - side * Math.sin(TURN), { delay: 0.3 + i * 0.03, rotation: [0, TURN, 0] }),
  );
  tipped(new CylinderGeometry(0.06, 0.06, 1.22, 8).rotateZ(Math.PI / 2), 0x4a4e5c, 0.36);
  tipped(new CylinderGeometry(0.42, 0.3, 0.75, 16), IRON, 0.4);
  tipped(new TorusGeometry(0.4, 0.045, 6, 20).rotateX(Math.PI / 2).translate(0, 0.375, 0), 0x4a3a34, 0.44);
  const melt = tipped(new CylinderGeometry(0.37, 0.37, 0.02, 16).translate(0, 0.37, 0), YELLOW, 0.46, { flat: true, noInk: true });
  const lip = new Vector3(0, 0.375, 0.4).applyAxisAngle(new Vector3(1, 0, 0), TILT).applyAxisAngle(new Vector3(0, 1, 0), TURN).add(PIVOT);

  // The glass chamber with the test subject inside, a funnel on top.
  const C: Point = [1.35, G, -0.25];
  cylinder(0.5, 0.56, 0.22, STEEL, ...C, { delay: 0.3 }, 16);
  const subject = figure(kit, {
    x: C[0],
    z: C[2],
    y: G + 0.22,
    facing: 0.3,
    height: 1.75,
    build: "slim",
    skin: 0xb8aaa4,
    hair: { style: "bald", color: 0x6a6070 },
    face: { mouth: "neutral", brows: "none", eyes: YELLOW, glow: true },
    top: { kind: "robe", color: 0x8a909a, sleeves: "short" },
    barefoot: true,
    delay: 0.45,
  });
  const heart = ball(0.09, YELLOW, ...subject.at(0, 1.18, 0.2), { delay: 1.6, flat: true, noInk: true });
  cylinder(0.43, 0.43, 0.3, 0xffb030, C[0], G + 0.22, C[2], { delay: 0.6, flat: true, noInk: true }, 16);
  ghostly(add(new CylinderGeometry(0.47, 0.47, 1.95, 20, 1, true), 0x9fe8ff, C[0], G + 0.22, C[2], { delay: 0.7, noInk: true }), 0.22);
  [0.4, 1.95].forEach((y, i) => add(new TorusGeometry(0.48, 0.035, 6, 24).rotateX(Math.PI / 2), STEEL, C[0], G + 0.2 + y, C[2], { delay: 0.72 + i * 0.03 }));
  cylinder(0.5, 0.5, 0.12, STEEL, C[0], G + 2.17, C[2], { delay: 0.78 }, 16);
  add(new ConeGeometry(0.24, 0.32, 12).rotateX(Math.PI), 0x4a4e5c, C[0], G + 2.29, C[2], { delay: 0.82 });

  // His cane, hung on the crucible's stand.
  const post: Point = [PIVOT.x - 0.55 * Math.cos(TURN), G, PIVOT.z + 0.55 * Math.sin(TURN)];
  cylinder(0.024, 0.024, 1.2, 0x8a6a44, post[0] + 0.1, G, post[2] + 0.1, { delay: 0.4, rotation: [0.03, 0, -0.04] }, 6);
  add(new TorusGeometry(0.06, 0.024, 6, 12, Math.PI), 0x8a6a44, post[0] + 0.04, G + 1.2, post[2] + 0.1, { delay: 0.42, rotation: [0, -0.6, 0] });

  // Crogiolo, conducting the pour with both hands.
  const smith = figure(kit, {
    x: -0.2,
    z: 0.3,
    y: G,
    facing: 0.3,
    height: 2.3,
    build: "heavy",
    skin: 0xd09878,
    hair: { style: "bald", color: 0xbdbdc4 },
    face: { mouth: "frown", brows: "angry", beard: "moustache", beardColor: 0xcfcfd6, marks: 0xa8506a },
    top: { kind: "apron", color: 0x1c2230, accent: 0x6a4a34, sleeves: "long" },
    bottom: { kind: "trousers", color: 0x262a34 },
    shoes: 0x2a2420,
    gloves: 0x5a4434,
    arms: [
      [-0.7, 1.2, 0.5],
      [0.72, 1.75, 0.45],
    ],
    legs: "wide",
    delay: 0.8,
  });
  const u = 2.3 / 2.4;
  // The apron down to his knees; a ring of short grey hair; the walrus moustache; the burnt cheek.
  box(0.62, 0.62, 0.03, 0x6a4a34, ...smith.at(0, 0.48, 0.36), { delay: 1.0, rotation: [0, 0.3, 0] });
  [
    [-0.2, 2.03, -0.02],
    [0.2, 2.03, -0.02],
    [-0.14, 2.07, -0.15],
    [0.14, 2.07, -0.15],
    [0, 2.08, -0.21],
  ].forEach(([x, y, z], i) => {
    const p = smith.at(x * u, y * u, z * u);
    ball(0.07, 0xbdbdc4, p[0], p[1] - 0.07, p[2], { delay: 1.2 + i * 0.02 });
  });
  const cy = 0.23 * u * 1.06;
  const fz = 0.23 * u * 0.9;
  decorate(smith.headPart, new BoxGeometry(0.22, 0.06, 0.05), 0xcfcfd6, [[0, cy - 0.06, fz + 0.005]]);
  decorate(smith.headPart, new BoxGeometry(0.05, 0.1, 0.04), 0xcfcfd6, [
    [-0.1, cy - 0.1, fz - 0.02, 0.25],
    [0.1, cy - 0.1, fz - 0.02, -0.25],
  ]);
  decorate(smith.headPart, new BoxGeometry(0.07, 0.07, 0.012), 0xb0506a, [[0.12, cy - 0.05, fz - 0.05, 0.3]]);

  // The river of liquid light: out of the lip, round in front of him, up into the funnel.
  const path: Point[] = [
    [lip.x, lip.y, lip.z],
    [-0.95, G + 0.7, 0.45],
    [-0.5, G + 0.6, 1.2],
    [0.35, G + 0.78, 1.25],
    [1.0, G + 1.45, 0.75],
    [1.25, G + 2.45, 0.3],
    [1.35, G + 2.8, 0.0],
    [1.35, G + 2.62, -0.25],
  ];
  const curve = new CatmullRomCurve3(path.map((p) => new Vector3(...p)));
  const [sx, sy, sz] = path[0];
  const tube = (r: number) => new TubeGeometry(curve, 72, r, 8).translate(-sx, -sy, -sz);
  const riverGeometry = tube(0.1);
  riverGeometry.computeBoundingBox();
  const river = add(riverGeometry, YELLOW, sx, sy + (riverGeometry.boundingBox?.min.y ?? 0), sz, { delay: 1.5, flat: true, outline: tube(0.12) });
  const drops = Array.from({ length: 8 }, (_, k) => ball(k % 2 ? 0.1 : 0.085, k % 3 ? LIGHT : 0xffffff, sx, sy, sz, { delay: 1.6 + k * 0.02, flat: true, noInk: true }));
  motes(16, YELLOW, 0.025, [-1.0, G + 0.5, 0.2], [1.3, G + 2.6, 1.3], 1.6);
  motes(6, CYAN, 0.02, [C[0] - 0.4, G + 0.5, C[2] - 0.3], [C[0] + 0.4, G + 2.0, C[2] + 0.3], 1.0);

  const warm = new Color(YELLOW);
  const hot = new Color(LIGHT);
  const ember = new Color(0xff8a00);
  const point = new Vector3();
  tick((t) => {
    const k = (Math.sin(t * 4) + 1) / 2;
    colorOf(river).lerpColors(warm, hot, k);
    colorOf(melt).lerpColors(hot, warm, k);
    colorOf(heart).lerpColors(warm, hot, (Math.sin(t * 2.5) + 1) / 2);
    mouth.color.lerpColors(ember, warm, (Math.sin(t * 1.7) + 1) / 2);
    drops.forEach((drop, i) => {
      curve.getPointAt((t * 0.22 + i / drops.length) % 1, point);
      drop.position.set(point.x, point.y - 0.09, point.z);
    });
  });

  return { width: 4.9, height: 4.4, lookY: 1.55 };
}
