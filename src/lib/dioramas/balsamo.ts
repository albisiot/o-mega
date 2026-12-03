import { BoxGeometry, CylinderGeometry, Group, TorusGeometry, Vector3 } from "three";
import { CYAN, YELLOW, octagonBase, type Framing, type Kit, type Point } from "@/lib/diorama-kit";
import { figure } from "@/lib/diorama-figure";
import { car, floor, lamp, railing, rubble, volcanoBackdrop } from "@/lib/diorama-props";

/** Moves parts into one group turning about `pivot` (in their parent's frame), to tilt them as one. */
function rig(parts: Group[], pivot: Point): Group {
  const group = new Group();
  group.position.set(...pivot);
  parts[0].parent?.add(group);
  for (const part of parts) {
    part.position.sub(group.position);
    group.add(part);
  }
  return group;
}

/**
 * Balsamo (P375): on the seafront road after a crash, the Nucleo's pharmacist leaps over the
 * smashed car, white coat flying over his green sweater, both hands lit with warm gold, towards
 * a firefighter lying on the asphalt with a hand up; gold specks already rise from the man. He
 * wouldn't hurt a fly, and a fly knows it: it circles his bald head undisturbed.
 */
export function balsamo(kit: Kit): Framing {
  const { add, box, ball, decorate, tick, motes } = kit;
  const COAT = 0xece8e0;
  const ASPHALT = 0x2c2c36;
  const F = octagonBase(kit, 0x1f1d28);
  const G = floor(kit, F, 0.06, ASPHALT, 0x22222a, 0);

  // The road: a dashed line, a balustrade over the sea at the back, a lamp, the volcano beyond.
  [-1.6, -0.8, 0, 0.8, 1.6].forEach((x, k) => box(0.45, 0.01, 0.07, 0xd8d4c8, x, G, 0.25 - x * 0.18, { delay: 0.05 + k * 0.02, flat: true, noInk: true, rotation: [0, 0.18, 0] }));
  box(3.0, 0.32, 0.22, 0x5d6680, 0.1, G, -1.75, { delay: 0.1 });
  railing(kit, [-1.3, -1.75], [1.5, -1.75], G + 0.32, 0.14, 0.4);
  volcanoBackdrop(kit, 1.0, -2.05, G + 0.3, 0.2, 1.2);
  const light = lamp(kit, -1.5, -1.3, G, 0.18, 2.2);

  // The crashed car, nose in the rubble, tipped onto two wheels, windscreen starred, smoking.
  const CX = -0.85;
  const CZ = -0.55;
  const wreck = car(kit, CX, CZ, G, 0.3, 0x6a2a55, 0.45);
  rig(wreck, [CX, G, CZ]).rotation.set(0.18, 0, 0.22);
  decorate(wreck[1], new BoxGeometry(0.02, 0.15, 0.6), CYAN, [[0.36, 0.13, 0, 0.6]]);
  decorate(wreck[0], new BoxGeometry(0.3, 0.02, 0.5), 0x3a1a30, [[0.5, 0.31, 0, 0.3]]);
  rubble(kit, CX + 0.7, CZ + 0.45, G, 0.35, 6, 0.4, 0x5d6680);
  const smoke = [0, 1, 2].map((k) => ball(0.1 + k * 0.03, 0x6a6e7a, CX + 0.55, G + 0.6 + k * 0.25, CZ + 0.3, { delay: 0.5 + k * 0.05, noInk: true }));

  // The firefighter on his back, head to the right, one gloved hand up to the light.
  const FX = -0.55;
  const FZ = 1.0;
  const firefighter = figure(kit, {
    x: FX,
    z: FZ,
    y: G + 0.2,
    height: 2.3,
    build: "broad",
    skin: 0xd8a888,
    face: { mouth: "open", brows: "worried" },
    headwear: { kind: "helmet", color: 0xc0283a, accent: YELLOW },
    top: { kind: "coat", color: 0x23222b, accent: 0x34343e },
    bottom: { kind: "trousers", color: 0x23222b },
    gloves: 0x3a3a44,
    arms: ["down", [0.3, 1.75, 0.75]],
    delay: 0.5,
  });
  decorate(firefighter.parts[8], new CylinderGeometry(0.37, 0.37, 0.06, 18).scale(1, 1, 0.72), YELLOW, [[0, 0.15, 0]]);
  decorate(firefighter.parts[8], new CylinderGeometry(0.405, 0.405, 0.06, 18).scale(1, 1, 0.72), YELLOW, [[0, 0.45, 0]]);
  const lying = rig(firefighter.parts, [FX, G + 0.2, FZ]);
  lying.rotation.order = "YXZ";
  lying.rotation.set(-Math.PI / 2, -Math.PI / 2, 0);
  motes(14, YELLOW, 0.035, [FX + 0.5, G + 0.1, FZ - 0.3], [FX + 1.6, G + 1.1, FZ + 0.3], 1.6);

  // Balsamo in mid-leap over the car, leaning in, both hands reaching and lit.
  const u = 2.35 / 2.4;
  const FACING = 0.8;
  const healer = figure(kit, {
    x: -0.3,
    z: -0.2,
    y: G + 0.85,
    facing: FACING,
    height: 2.35,
    skin: 0x8a5a3c,
    hair: { style: "bald", color: 0x1a1414 },
    face: { mouth: "smile", brows: "worried", beard: "full", beardColor: 0xb8b8b8, glasses: "round", glassesColor: 0xb08d3c },
    top: { kind: "coat", color: COAT, accent: 0x2f6a3f },
    bottom: { kind: "trousers", color: 0x2a2a34 },
    shoes: 0x3a2a22,
    arms: [[-0.3, 1.25, 0.8], [0.4, 1.35, 0.75]],
    legs: "kneel",
    delay: 0.9,
  });
  // Coat tails flying out behind him.
  const tails = [-1, 1].map((side, k) => {
    const p = healer.at(side * 0.15 * u, 0.72 * u, -0.2 * u);
    const tail = box(0.26, 0.62, 0.03, COAT, p[0], p[1], p[2], { delay: 1.3 + k * 0.03 });
    tail.rotation.order = "YXZ";
    tail.rotation.set(-1.95, FACING, side * 0.15);
    return tail;
  });
  const hips = healer.at(0, 0.78 * u, 0);
  const leap = rig([...healer.parts, ...tails], hips);
  leap.quaternion.setFromAxisAngle(new Vector3(Math.cos(FACING), 0, -Math.sin(FACING)), 0.45);
  // The gold in his hands: a lit glove of light and a ring turning round each.
  const glows = healer.hands.map((hand, k) => {
    const p: Point = [hand[0] - hips[0], hand[1] - hips[1], hand[2] - hips[2]];
    const glow = ball(0.13, YELLOW, hips[0] + p[0], hips[1] + p[1] - 0.13, hips[2] + p[2], { delay: 1.5 + k * 0.05, flat: true, noInk: true });
    const halo = add(new TorusGeometry(0.2, 0.018, 6, 28).rotateX(Math.PI / 2), YELLOW, hips[0] + p[0], hips[1] + p[1], hips[2] + p[2], { delay: 1.55 + k * 0.05, flat: true, noInk: true });
    leap.add(glow, halo);
    glow.position.sub(leap.position);
    halo.position.sub(leap.position);
    return halo;
  });

  // The fly he would never swat.
  const fly = [ball(0.06, 0x14121c, 0, 0, 0, { delay: 1.8 }), box(0.16, 0.012, 0.07, 0xcfeef7, 0, 0, 0, { delay: 1.82, flat: true, noInk: true })];
  const head = new Vector3(...healer.head).sub(new Vector3(...hips)).applyQuaternion(leap.quaternion).add(new Vector3(...hips));
  // Gold specks flowing from his hands to the man's chest.
  const chest = new Vector3(FX + 1.4, G + 0.5, FZ);
  const flow = [0, 1, 2, 3, 4].map((k) => ball(0.05, YELLOW, 0, 0, 0, { delay: 1.7 + k * 0.03, flat: true, noInk: true }));
  const palm = new Vector3(...healer.hands[0]).sub(new Vector3(...hips)).applyQuaternion(leap.quaternion).add(new Vector3(...hips));
  const smokeRest = smoke.map((puff) => puff.position.y);
  tick((t) => {
    // The fly circles, the halos turn and breathe, the car smokes, the lamp flickers.
    const a = t * 2.2;
    const fx = head.x + Math.cos(a) * 0.36;
    const fz = head.z + Math.sin(a) * 0.36;
    const fy = head.y + 0.22 + Math.sin(t * 7) * 0.05;
    flow.forEach((speck, k) => {
      const s = (t * 0.6 + k / 5) % 1;
      speck.position.lerpVectors(palm, chest, s);
      speck.position.y += Math.sin(s * Math.PI) * 0.3 - 0.05;
    });
    fly[0].position.set(fx, fy, fz);
    fly[1].position.set(fx, fy + 0.1, fz);
    fly[1].rotation.z = Math.sin(t * 40) * 0.4;
    glows.forEach((halo, k) => {
      halo.rotation.set(0.4 * Math.sin(t + k), t * 2, 0);
      halo.children[0].scale.setScalar(1 + 0.15 * Math.sin(t * 4 + k));
    });
    smoke.forEach((puff, k) => (puff.position.y = smokeRest[0] + ((t * 0.3 + k / 3) % 1) * 0.8));
    light.visible = Math.floor(t * 6) % 19 !== 4;
  });

  return { width: 4.9, height: 4.4, lookY: 1.4 };
}
