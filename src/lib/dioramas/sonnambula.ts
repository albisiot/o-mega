import { BackSide, BoxGeometry, CylinderGeometry, ExtrudeGeometry, Group, Path, Shape, SphereGeometry, TorusGeometry, Vector3, type Mesh, type MeshBasicMaterial } from "three";
import { CYAN, MAGENTA, YELLOW, cable, jag, octagonBase, zigzag, type Framing, type Kit, type Point } from "@/lib/diorama-kit";
import { figure } from "@/lib/diorama-figure";
import { floor, potted } from "@/lib/diorama-props";

/**
 * Sonnambula (P411): a bedroom cut open on a night roof terrace. Through the window her real
 * body, black hair and blue pyjamas, floats asleep over the bed; out in front her dream body,
 * glowing pale blue in a breathing aura, has leapt out of the window and lands a punch on a
 * thief in a balaclava, who pitches forward and drops his loot. A silver cord runs from the
 * sleeper to the dreamer. The price: the body that matters is in bed, fragile, and on the sill
 * the alarm clock rings and rattles and wakes nobody.
 */
export function sonnambula(kit: Kit): Framing {
  const { add, box, cylinder, ball, decorate, tick, motes } = kit;
  const WALL = 0x3a3a5a;
  const DREAM = 0x9adcff;
  const F = octagonBase(kit, 0x1a1a26);
  const G = floor(kit, F, 0.06, 0x3a3444, 0x2a2432, 0.42);
  /** See-through: a part's colour fades, its ink goes. */
  const ghostly = (part: Group, opacity: number) => {
    const material = (part.children[0] as Mesh).material as MeshBasicMaterial;
    material.transparent = true;
    material.opacity = opacity;
    material.depthWrite = false;
    part.children.slice(1).forEach((child) => (child.visible = false));
    return material;
  };

  // The bedroom wall, square to the camera, with the window she left by.
  const TURN = 0.35;
  const W = (a: number, y: number, b: number): Point => [-1.0 + a * Math.cos(TURN) + b * Math.sin(TURN), G + y, -0.48 - a * Math.sin(TURN) + b * Math.cos(TURN)];
  const outline = new Shape();
  outline.moveTo(-1.25, 0);
  outline.lineTo(1.25, 0);
  outline.lineTo(1.25, 2.6);
  outline.lineTo(-1.25, 2.6);
  outline.closePath();
  const hole = new Path();
  hole.moveTo(-0.6, 0.75);
  hole.lineTo(-0.6, 2.15);
  hole.lineTo(0.6, 2.15);
  hole.lineTo(0.6, 0.75);
  hole.closePath();
  outline.holes.push(hole);
  const wall = add(new ExtrudeGeometry(outline, { depth: 0.16, bevelEnabled: false }).translate(0, 0, -0.08), WALL, ...W(0, 0, 0), { delay: 0.1, ink: 1.02, rotation: [0, TURN, 0] });
  decorate(wall, new BoxGeometry(1.4, 0.06, 0.3), 0x5e4a3a, [[0, 0.72, 0.05]]);
  decorate(wall, new BoxGeometry(2.5, 0.05, 0.01), 0x2a2a44, [[0, 2.45, 0.082]]);
  [
    [-0.75, 1.05],
    [0.75, -1.05],
  ].forEach(([a, r], i) => box(0.6, 1.3, 0.04, 0x2f6f60, ...W(a, 0.8, 0.34), { delay: 0.2 + i * 0.03, rotation: [0, TURN + r, 0] }));

  // The room: the bed, a lamp, and her sleeping body floating over it.
  const bed = box(1.7, 0.38, 0.7, 0x4a3a5a, ...W(0.1, 0, -0.65), { delay: 0.25, rotation: [0, TURN, 0] });
  decorate(bed, new BoxGeometry(1.65, 0.12, 0.68), 0xe8e2f0, [[0, 0.38, 0]]);
  box(0.06, 0.8, 0.7, 0x4a3a5a, ...W(-0.78, 0, -0.65), { delay: 0.28, rotation: [0, TURN, 0] });
  cylinder(0.03, 0.03, 0.9, 0x2a2a34, ...W(0.75, 0, -0.2), { delay: 0.3 }, 6);
  cylinder(0.12, 0.18, 0.2, YELLOW, ...W(0.75, 0.9, -0.2), { delay: 0.32, flat: true }, 10);
  const sleeper = figure(kit, {
    x: 0,
    z: 0,
    y: 0,
    height: 1.85,
    build: "slim",
    skin: 0xe8d0c0,
    hair: { style: "long", color: 0x1a1a24 },
    face: { mouth: "neutral", brows: "calm", eyes: 0x8a6a70 },
    top: { kind: "shirt", color: 0x3a5a9a },
    bottom: { kind: "trousers", color: 0x3a5a9a },
    barefoot: true,
    delay: 0.4,
  });
  const lying = new Group();
  lying.position.set(...W(0.92, 1.15, -0.65));
  lying.rotation.order = "YXZ";
  lying.rotation.set(-Math.PI / 2, Math.PI / 2 + TURN, 0);
  bed.parent?.add(lying);
  sleeper.parts.forEach((part) => lying.add(part));
  const chest = new Vector3(0, 1.3, 0.2).applyEuler(lying.rotation).add(lying.position);

  // The alarm clock on the sill, ringing for nobody.
  const clock = add(new CylinderGeometry(0.11, 0.11, 0.07, 16).rotateX(Math.PI / 2), 0xe8e2d0, ...W(0.38, 0.75, 0.12), { delay: 0.5, rotation: [0, TURN, 0] });
  decorate(clock, new CylinderGeometry(0.085, 0.085, 0.01, 16).rotateX(Math.PI / 2), 0xf8f6f0, [[0, 0.11, 0.037]]);
  decorate(clock, new BoxGeometry(0.012, 0.06, 0.01), 0x14121c, [
    [0, 0.14, 0.044],
    [0.02, 0.11, 0.044, 1.2],
  ]);
  decorate(clock, new SphereGeometry(0.05, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), YELLOW, [
    [-0.08, 0.2, 0, 0.5],
    [0.08, 0.2, 0, -0.5],
  ]);

  // Out on the roof terrace: a pot plant, a chimney and its aerial.
  potted(kit, -1.6, 0.55, G, 0.3, 0x2f6f4f);
  const chimney = box(0.36, 1.3, 0.36, 0x4a3a48, 1.3, G, -1.3, { delay: 0.2 });
  decorate(chimney, new BoxGeometry(0.44, 0.08, 0.44), 0x2a2232, [[0, 1.3, 0]]);
  cylinder(0.015, 0.015, 1.0, 0x8a8aa0, 1.42, G + 1.38, -1.3, { delay: 0.25, noInk: true }, 5);
  [0, 1, 2].forEach((k) => box(0.5 - k * 0.1, 0.015, 0.015, 0x8a8aa0, 1.42, G + 1.95 + k * 0.15, -1.3, { delay: 0.27, noInk: true }));

  // The thief, struck from behind as he runs off with the loot: built upright, then pitched forward as one.
  const TX = 1.2;
  const TZ = 0.22;
  const runAway = 0.9;
  const thief = figure(kit, {
    x: TX,
    z: TZ,
    y: G,
    facing: runAway,
    height: 2.25,
    skin: 0xc89070,
    face: { mouth: "none", brows: "none", mask: "full", maskColor: 0x16161c },
    headwear: { kind: "beanie", color: 0x16161c, accent: 0x22222a },
    top: { kind: "coat", color: 0x1f3332, accent: 0x16262a },
    bottom: { kind: "trousers", color: 0x1a1e26 },
    shoes: 0x14121a,
    gloves: 0x1a1a22,
    arms: [
      [-0.35, 1.15, 0.65],
      [0.6, 1.7, 0.2],
    ],
    legs: "stride",
    delay: 0.7,
  });
  // The balaclava's eye slit: a band of skin round his staring eyes.
  const RH = thief.headRadius;
  const slit = RH * 1.18;
  decorate(thief.headPart, new BoxGeometry(RH * 1.15, RH * 0.34, 0.02), 0xc89070, [[0, slit, RH * 0.95 - 0.004]]);
  decorate(thief.headPart, new BoxGeometry(RH * 0.2, RH * 0.16, 0.01), 0x14121c, [
    [-RH * 0.36, slit, RH * 0.95 + 0.006],
    [RH * 0.36, slit, RH * 0.95 + 0.006],
  ]);
  const fall = new Group();
  const pivot = new Vector3(...thief.at(0, 0, 0.3));
  fall.position.copy(pivot);
  thief.headPart.parent?.add(fall);
  thief.parts.forEach((part) => {
    part.position.sub(pivot);
    fall.add(part);
  });
  const axis = new Vector3(Math.cos(runAway), 0, -Math.sin(runAway));
  const PITCH = 0.45;
  fall.quaternion.setFromAxisAngle(axis, PITCH);
  const nape = new Vector3(...thief.at(0, thief.head[1] - G - RH * 0.2, -RH * 0.9)).sub(pivot).applyAxisAngle(axis, PITCH).add(pivot);
  // The loot he dropped: the sack burst open on the tiles.
  const sack = add(new SphereGeometry(0.2, 12, 10).scale(1.1, 0.75, 0.9), 0xb8a078, ...thief.at(-0.45, 0, 0.75), { delay: 1.1, rotation: [0, 0.4, 0.3] });
  decorate(sack, new CylinderGeometry(0.05, 0.08, 0.1, 8), 0x9a845e, [[0.2, 0.12, 0, -1.2]]);
  [
    [-0.2, 1.05],
    [0.05, 1.0],
    [-0.4, 1.2],
    [0.15, 0.85],
  ].forEach(([lx, lz], k) => cylinder(0.05, 0.05, 0.015, YELLOW, ...thief.at(lx, 0, lz), { delay: 1.15 + k * 0.02, noInk: true, rotation: [k * 0.2, 0, 0] }, 12));

  // Her dream body, leaping out of the window, fist into the back of his head.
  const D = new Vector3(0.2, G + 0.3, -0.05);
  const toward = Math.atan2(nape.x - D.x, nape.z - D.z);
  const facing = toward - 0.55;
  const reach = nape.clone().sub(D);
  const local: Point = [reach.x * Math.cos(facing) - reach.z * Math.sin(facing), reach.y - 0.06, reach.x * Math.sin(facing) + reach.z * Math.cos(facing) - 0.1];
  const dream = figure(kit, {
    x: D.x,
    z: D.z,
    y: D.y,
    facing,
    height: 2.3,
    build: "slim",
    skin: 0xcfeeff,
    hair: { style: "long", color: 0x1a1a30 },
    face: { mouth: "frown", brows: "angry", eyes: 0xffffff, glow: true },
    top: { kind: "shirt", color: DREAM, accent: 0xcfeeff },
    bottom: { kind: "trousers", color: DREAM },
    barefoot: true,
    arms: [[-0.22, 1.5, 0.38], local],
    legs: "stride",
    delay: 1.0,
  });
  decorate(dream.parts[7], new BoxGeometry(0.03, 0.03, 0.01), 0xffffff, [0.2, 0.4, 0.6].map((y) => [0, y, 0.18 + y * 0.05] as Point));
  const auraPart = add(new SphereGeometry(1, 20, 14).scale(0.75, 1.45, 0.7), 0x8fd8ff, D.x, D.y - 0.05, D.z, { delay: 1.4, flat: true });
  ghostly(auraPart, 0.2).side = BackSide;
  const halos = [0, 1].map((k) =>
    add(new TorusGeometry(0.75 + k * 0.12, 0.014, 6, 32).rotateX(Math.PI / 2), k ? MAGENTA : CYAN, D.x, D.y + 0.6 + k * 0.7, D.z, { delay: 1.5 + k * 0.05, flat: true, noInk: true, rotation: [0.3, 0, k ? -0.25 : 0.2] }),
  );
  motes(14, 0xcfeeff, 0.025, [D.x - 0.7, D.y, D.z - 0.5], [D.x + 0.7, D.y + 2.4, D.z + 0.5], 1.4);
  const fist = dream.hands[1];
  ball(0.1, 0xffffff, fist[0], fist[1] - 0.1, fist[2], { delay: 1.6, flat: true, noInk: true });
  const sparks = [0, 1, 2].map((k) => {
    const a = k * 2.1 + 0.3;
    return zigzag(kit, jag(fist, [fist[0] + Math.cos(a) * 0.3, fist[1] + Math.sin(a) * 0.25, fist[2] + 0.15], 3, 0.04, k + 1), 0.018, k % 2 ? MAGENTA : CYAN, 1.65 + k * 0.03);
  });
  // The silver cord from the sleeper through the window to the dreamer's back.
  const back = new Vector3(...dream.at(0, 1.5, -0.25));
  const sill = W(0.2, 1.45, 0);
  cable(kit, [[chest.x, chest.y, chest.z], sill, [(back.x + sill[0]) / 2, back.y + 0.15, (back.z + sill[2]) / 2], [back.x, back.y, back.z]], 0.012, 0xe8f6ff, 1.7);

  const rest = clock.position.clone();
  tick((t) => {
    const breath = 1 + Math.sin(t * 1.6) * 0.05;
    auraPart.children[0].scale.setScalar(breath);
    halos.forEach((halo, k) => (halo.rotation.y = t * (k ? -0.9 : 0.7)));
    const ring = Math.floor(t * 0.5) % 2 === 0;
    clock.position.set(rest.x, rest.y + (ring ? Math.abs(Math.sin(t * 40)) * 0.02 : 0), rest.z);
    clock.rotation.z = ring ? Math.sin(t * 50) * 0.08 : 0;
    sparks.forEach((spark, k) => spark.forEach((bar) => (bar.visible = Math.floor(t * 8 + k * 3) % 5 !== 0)));
    fall.quaternion.setFromAxisAngle(axis, PITCH + Math.sin(t * 2.4) * 0.03);
  });

  return { width: 4.9, height: 4.4, lookY: 1.5 };
}
