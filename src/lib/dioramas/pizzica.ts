import { BoxGeometry, CatmullRomCurve3, CylinderGeometry, Group, SphereGeometry, TorusGeometry, TubeGeometry, Vector3 } from "three";
import { CYAN, MAGENTA, ORANGE, octagonBase, type Framing, type Kit, type Point } from "@/lib/diorama-kit";
import { figure } from "@/lib/diorama-figure";
import { crate, floor, stall } from "@/lib/diorama-props";

/**
 * Pizzica (P387): the Notturni's pizzica dancer spins in the middle of the night market, white
 * blouse and a three-tiered red folk skirt flaring, her tambourine raised high, its ribbons
 * spiralling round her and her face calm at the centre: she lingers facing us, then whips round
 * again and again, and the whirlwind she raises carries off oranges, a crate and the striped
 * awning of a stall. The price: once started she cannot stop, and the little radio that plays
 * her tune has lost its knob, which lies on the cobbles.
 */
export function pizzica(kit: Kit): Framing {
  const { add, box, cylinder, ball, decorate, tick } = kit;
  const RED = 0xc8283a;
  const WOOD = 0x5e4a3a;
  const F = octagonBase(kit, 0x1c1a26);
  const G = floor(kit, F, 0.06, 0x2c2a3a, 0x1e1c2a, 0.35);

  /** A ribbon of cloth through the points, inked. */
  const ribbon = (points: Point[], color: number, delay: number): Group => {
    const curve = new CatmullRomCurve3(points.map((p) => new Vector3(...p)));
    const [x, y, z] = points[0];
    const tube = (r: number) => new TubeGeometry(curve, 48, r, 6).translate(-x, -y, -z);
    const geometry = tube(0.024);
    geometry.computeBoundingBox();
    return add(geometry, color, x, y + (geometry.boundingBox?.min.y ?? 0), z, { delay, outline: tube(0.04) });
  };

  // The market: a stall still standing, a counter knocked over, oranges on the cobbles.
  const desk = stall(kit, -0.75, -1.3, G, 0.15, 1.4, [MAGENTA, 0x23707e]);
  decorate(desk, new SphereGeometry(0.07, 10, 8), ORANGE, [
    [-0.4, 0.82, 0.05],
    [-0.25, 0.82, -0.05],
    [0.3, 0.82, 0.08],
  ]);
  box(1.1, 0.7, 0.45, 0x23404b, 1.35, G, -0.85, { delay: 0.3, rotation: [0, -0.7, 0.35] });
  crate(kit, 1.65, -0.2, G, 0.35, 0.38, WOOD, 0.5).rotation.z = 0.4;
  [
    [1.2, -0.25],
    [1.45, 0.2],
    [0.95, -0.5],
  ].forEach(([x, z], i) => ball(0.07, ORANGE, x, G, z, { delay: 0.4 + i * 0.03 }));

  // The price: the radio playing her tune, its knob lost on the cobbles.
  crate(kit, 1.35, 0.95, G, 0.4, 0.4, WOOD, 0.3);
  const radio = box(0.44, 0.26, 0.16, 0x1f7f9c, 1.35, G + 0.4, 0.95, { delay: 0.45, rotation: [0, 0.3, 0] });
  decorate(radio, new CylinderGeometry(0.085, 0.085, 0.01, 18).rotateX(Math.PI / 2), 0x14303a, [[-0.1, 0.13, 0.082]]);
  decorate(radio, new CylinderGeometry(0.05, 0.05, 0.014, 14).rotateX(Math.PI / 2), 0x0a1a20, [[-0.1, 0.13, 0.088]]);
  decorate(radio, new CylinderGeometry(0.025, 0.025, 0.012, 10).rotateX(Math.PI / 2), 0x0a0a10, [[0.12, 0.13, 0.082]]);
  const cone = radio.children[radio.children.length - 2];
  box(0.012, 0.45, 0.012, 0x8a8e98, 1.48, G + 0.66, 0.9, { delay: 0.5, noInk: true, rotation: [0, 0, -0.4] });
  cylinder(0.035, 0.035, 0.03, 0xd8d2c4, 1.0, G, 1.25, { delay: 0.55 }, 10);

  // Pizzica: built facing us, then spun as one round her own axis.
  const dancer = figure(kit, {
    x: 0,
    z: 0.1,
    y: G,
    facing: 0.3,
    height: 2.35,
    build: "slim",
    skin: 0xc09068,
    hair: { style: "long", color: 0x1a1214 },
    face: { mouth: "smile", brows: "calm" },
    top: { kind: "shirt", color: 0xece6da, accent: 0xece6da },
    bottom: { kind: "trousers", color: 0x1c1c2a },
    shoes: 0x3a1a20,
    arms: ["up", "out"],
    delay: 0.8,
  });
  [-1, 1].forEach((side) => dancer.parts.push(add(new TorusGeometry(0.03, 0.008, 6, 14), 0xd8b04a, ...dancer.at(side * 0.2, 1.9, 0.02), { delay: 1.4, noInk: true, rotation: [0, 0.3, 0] })));
  // The three tiers of the skirt, with a hem of white dots.
  [
    [0.27, 0.52, 0.32, 0.75, 0xb01e3a],
    [0.46, 0.76, 0.28, 0.5, RED],
    [0.68, 0.98, 0.22, 0.3, 0x9a1830],
  ].forEach(([top, bottom, h, y, color], k) => {
    const tier = add(new CylinderGeometry(top, bottom, h, 22), color, ...dancer.at(0, y, 0), { delay: 1.2 + k * 0.04, rotation: [0.06, 0, -0.05] });
    decorate(
      tier,
      new SphereGeometry(0.028, 6, 4),
      0xf0e6d0,
      Array.from({ length: 18 }, (_, i) => [Math.cos((i / 18) * Math.PI * 2) * (bottom + 0.004), 0.03, Math.sin((i / 18) * Math.PI * 2) * (bottom + 0.004)] as Point),
    );
    dancer.parts.push(tier);
  });
  // The tambourine overhead, and its ribbons spiralling down round her.
  const [high] = dancer.hands;
  const drum = add(new CylinderGeometry(0.19, 0.19, 0.012, 24).rotateX(Math.PI / 2), 0xe8dcc0, high[0], high[1] - 0.1, high[2] + 0.05, { delay: 1.45, rotation: [0.3, 0.3, 0.2] });
  decorate(drum, new TorusGeometry(0.2, 0.035, 8, 26), 0x8a6a4a, [[0, 0.19, 0]]);
  decorate(
    drum,
    new CylinderGeometry(0.035, 0.035, 0.01, 10).rotateX(Math.PI / 2),
    0xc8ccd8,
    Array.from({ length: 6 }, (_, i) => [Math.cos((i / 6) * Math.PI * 2) * 0.21, 0.19 + Math.sin((i / 6) * Math.PI * 2) * 0.21, 0.03] as Point),
  );
  dancer.parts.push(drum);
  const axis: Point = [0, G, 0.1];
  const a0 = Math.atan2(high[2] - axis[2], high[0] - axis[0]);
  const r0 = Math.hypot(high[0] - axis[0], high[2] - axis[2]);
  [MAGENTA, RED, 0xff6a8a].forEach((color, j) => {
    const points = Array.from({ length: 10 }, (_, k): Point => {
      const a = a0 + j * 0.5 + k * 0.62;
      const r = r0 + k * (0.08 + j * 0.01);
      return [axis[0] + Math.cos(a) * r, high[1] - k * (0.2 + j * 0.02), axis[2] + Math.sin(a) * r];
    });
    dancer.parts.push(ribbon(points, color, 1.5 + j * 0.05));
  });
  const spin = new Group();
  spin.position.set(...axis);
  dancer.parts[0].parent?.add(spin);
  dancer.parts.forEach((part) => {
    part.position.sub(spin.position);
    spin.add(part);
  });

  // The whirlwind: arcs of wind turning round her, and what it has carried off.
  const winds = [
    [1.3, 1.0, 0.25, 0x4a5aa0],
    [1.6, 1.8, -0.2, CYAN],
    [1.15, 2.6, 0.15, 0x6a5aa8],
  ].map(([r, y, tilt, color], k) => {
    const arc = add(new TorusGeometry(r, 0.02, 6, 40, Math.PI * 1.1).rotateX(Math.PI / 2), color, 0, G + y, 0.1, { delay: 1.7 + k * 0.05, flat: true, noInk: true });
    arc.rotation.order = "YXZ";
    return { arc, tilt };
  });
  const awning = box(0.55, 0.03, 0.36, 0x23707e, 0, G, 0, { delay: 1.8 });
  decorate(awning, new BoxGeometry(0.11, 0.032, 0.36), MAGENTA, [
    [-0.2, 0.015, 0],
    [0.02, 0.015, 0],
    [0.24, 0.015, 0],
  ]);
  const flying = [
    { part: awning, r: 1.55, y: 2.3, phase: 0.4 },
    { part: crate(kit, 0, 0, G, 1.85, 0.26, WOOD), r: 1.45, y: 0.9, phase: 2.6 },
    ...[0, 1, 2, 3, 4, 5].map((k) => ({ part: ball(0.07, ORANGE, 0, G, 0, { delay: 1.9 + k * 0.02 }), r: 1.25 + (k % 3) * 0.2, y: 0.6 + k * 0.35, phase: k * 1.05 + 1.2 })),
  ];

  tick((t) => {
    const theta = t * 2.4;
    spin.rotation.y = theta - 0.8 * Math.sin(theta);
    winds.forEach(({ arc, tilt }, k) => arc.rotation.set(tilt, -t * (1.8 + k * 0.5), 0));
    flying.forEach(({ part, r, y, phase }, k) => {
      const a = -t * 1.3 + phase;
      part.position.set(Math.cos(a) * r, G + y + Math.sin(t * 1.7 + k) * 0.15, 0.1 + Math.sin(a) * r);
      part.rotation.set(t * 1.5 + k, t + k, 0.3);
    });
    cone.scale.setScalar(1 + 0.35 * Math.abs(Math.sin(t * 7)));
  });

  return { width: 4.9, height: 4.4, lookY: 1.5 };
}
