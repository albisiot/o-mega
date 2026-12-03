import { BoxGeometry, CylinderGeometry, Group, SphereGeometry, TorusGeometry, Vector3 } from "three";
import { CYAN, MAGENTA, ORANGE, YELLOW, aim, cable, limb, octagonBase, type Framing, type Kit, type Point } from "@/lib/diorama-kit";
import { figure } from "@/lib/diorama-figure";
import { bollard, floor, rubble, volcanoBackdrop } from "@/lib/diorama-props";

/**
 * Protesi (P392): the ex-soldier of the Fucina on the night quay, shaved head and a scar through
 * the brow, olive jacket zipped to the chin, aims his copper and brass forearm and a roaring
 * blast of heat tips a police car over onto its side, its lights still flashing. The recoil
 * rocks him back on his heels and his boots have skidded black streaks on the stones. The price:
 * nothing quiet or magic about him, the prosthesis puffs steam like a coffee pot at every shot.
 */
export function protesi(kit: Kit): Framing {
  const { add, box, cylinder, ball, decorate, tick } = kit;
  const OLIVE = 0x4f5a34;
  const COPPER = 0xc06a32;
  const BRASS = 0xd6a645;
  const NAVY = 0x1f2a4e;
  const F = octagonBase(kit, 0x1c1a26);
  const G = floor(kit, F, 0.06, 0x343a4c, 0x262a38, 0.45);

  // The quay: the volcano across the bay, bollards along the edge.
  volcanoBackdrop(kit, -0.2, -2.0, G, 0.1, 1.25);
  bollard(kit, 0.55, -1.75, G, 0.25);
  bollard(kit, 1.55, -1.2, G, 0.28);
  rubble(kit, 0.9, 0.05, G, 0.3, 5, 0.35);

  // Protesi, side-on to his target, the copper arm out straight, the other hand bracing it.
  const facing = 1.5;
  const soldier = figure(kit, {
    x: -1.1,
    z: 0.05,
    y: G,
    facing,
    height: 2.45,
    build: "broad",
    skin: 0xd8a888,
    hair: { style: "bald", color: 0x6a5040 },
    face: { mouth: "frown", brows: "angry" },
    top: { kind: "jacket", color: OLIVE, accent: 0x3c4628 },
    bottom: { kind: "trousers", color: 0x3a4030 },
    shoes: 0x23222b,
    scarf: OLIVE,
    arms: [
      [-0.32, 1.78, 0.98],
      [-0.12, 1.56, 0.55],
    ],
    legs: "stride",
    delay: 0.7,
  });
  // The face turned to us; the scar through his left brow.
  const head = soldier.headPart;
  head.rotation.y = facing - 0.7;
  const R = soldier.headRadius;
  decorate(head, new BoxGeometry(0.014, 0.13, 0.01), 0xe0868a, [[0.085, R * 1.06 + 0.06, R * 0.86, 0.2]]);

  // The prosthesis: a copper sleeve from the elbow, brass rings, pipes and a flared nozzle.
  const elbow = soldier.elbows[0];
  const hand = soldier.hands[0];
  const dir = new Vector3(...hand).sub(new Vector3(...elbow)).normalize();
  const along = (from: Point, d: number): Point => [from[0] + dir.x * d, from[1] + dir.y * d, from[2] + dir.z * d];
  const wrist = along(hand, 0.08);
  const mouth = along(wrist, 0.2);
  const arm: Group[] = [limb(kit, elbow, wrist, 0.15, 0.13, COPPER, { delay: 1.2 })];
  const { rotation } = aim(elbow, wrist);
  [0.2, 0.5, 0.82].forEach((u, k) =>
    arm.push(
      add(new TorusGeometry(0.15 - u * 0.02, 0.03, 6, 18).rotateX(Math.PI / 2), BRASS, ...along(elbow, u * 0.62), { delay: 1.25 + k * 0.03, rotation }),
    ),
  );
  arm.push(add(new CylinderGeometry(0.16, 0.11, 0.2, 14), BRASS, ...wrist, { delay: 1.32, rotation }));
  arm.push(add(new CylinderGeometry(0.12, 0.12, 0.02, 14), ORANGE, ...along(mouth, -0.01), { delay: 1.34, rotation, flat: true, noInk: true }));
  const side = new Vector3().crossVectors(dir, new Vector3(0, 1, 0)).normalize().multiplyScalar(0.12);
  const lift = (p: Point, up: number): Point => [p[0] + side.x, p[1] + up, p[2] + side.z];
  arm.push(cable(kit, [lift(elbow, 0.12), lift(along(elbow, 0.3), 0.16), lift(along(elbow, 0.62), 0.1)], 0.025, BRASS, 1.36));
  arm.push(cable(kit, [soldier.at(-0.3, 1.45, -0.2), lift(elbow, -0.1), lift(along(elbow, 0.5), -0.08)], 0.022, COPPER, 1.38));
  // The valve that hisses at every shot.
  const valveAt = lift(along(elbow, 0.5), 0.1);
  arm.push(cylinder(0.035, 0.035, 0.14, BRASS, ...valveAt, { delay: 1.4 }, 8));

  // The blast: a stream of fireballs from the nozzle to the car, growing as they go.
  const target: Point = [1.3, G + 0.5, 0.4];
  const blastAt = (u: number): Point => [mouth[0] + (target[0] - mouth[0]) * u, mouth[1] + (target[1] - mouth[1]) * u, mouth[2] + (target[2] - mouth[2]) * u];
  const fire = Array.from({ length: 9 }, (_, k) => add(new SphereGeometry(1, 14, 10), k % 2 ? ORANGE : YELLOW, 0, 0, 0, { delay: 1.5 + k * 0.03, flat: true }));
  /** A part's size, its ink kept round it. */
  const size = (part: Group, s: number) => {
    part.children[0].scale.setScalar(s);
    part.children[1].scale.set(s * 1.06, s * 1.036, s * 1.06);
  };

  // The police car, tipped over onto its far wheels by the blast.
  const car: Group[] = [];
  const body = box(1.3, 0.3, 0.62, NAVY, 0, 0.12, -0.33, { delay: 0.6 });
  decorate(body, new BoxGeometry(0.56, 0.12, 0.01), 0xe8e6e0, [
    [-0.28, 0.15, 0.311],
    [0.28, 0.15, 0.311],
    [-0.28, 0.15, -0.311],
    [0.28, 0.15, -0.311],
  ]);
  const cabin = box(0.72, 0.26, 0.56, 0xe8e6e0, -0.05, 0.42, -0.33, { delay: 0.66 });
  decorate(cabin, new BoxGeometry(0.62, 0.15, 0.57), 0x16303e, [[0, 0.12, 0]]);
  const sirens = [CYAN, MAGENTA].map((color, k) => box(0.14, 0.08, 0.18, color, -0.05, 0.68, -0.33 + (k ? 0.1 : -0.1), { delay: 0.72, flat: true }));
  car.push(body, cabin, ...sirens);
  [-0.42, 0.42].forEach((dx) =>
    [-0.64, -0.02].forEach((dz) => car.push(add(new CylinderGeometry(0.13, 0.13, 0.08, 12).rotateX(Math.PI / 2), 0x23222b, dx, 0, dz, { delay: 0.7 }))),
  );
  const tip = new Group();
  body.parent?.add(tip);
  car.forEach((part) => tip.add(part));
  const yaw = Math.atan2(target[0] - mouth[0], target[2] - mouth[2]);
  tip.position.set(target[0] + Math.sin(yaw) * 0.1, G, target[2] + Math.cos(yaw) * 0.1);
  tip.rotation.order = "YXZ";
  // Scorched stones where the car stood, and the skid marks of his boots.
  add(new CylinderGeometry(0.55, 0.55, 0.004, 18).scale(1, 1, 0.6), 0x14121c, target[0] - Math.sin(yaw) * 0.45, G + 0.002, target[2] - Math.cos(yaw) * 0.45, {
    delay: 0.5,
    flat: true,
    noInk: true,
    rotation: [0, yaw, 0],
  });
  [-0.18, 0.18].forEach((dx, k) => box(0.08, 0.004, 0.55, 0x14121c, ...soldier.at(dx, 0, -0.55), { delay: 0.6 + k * 0.02, flat: true, noInk: true, rotation: [0, facing, 0] }));

  // Everything he carries leans back with him, about his back foot.
  const pivot = soldier.at(0, 0, -0.4);
  const recoil = new Group();
  recoil.position.set(...pivot);
  head.parent?.add(recoil);
  [...soldier.parts, ...arm, ...fire].forEach((part) => {
    part.position.sub(recoil.position);
    recoil.add(part);
  });
  const axis = new Vector3(Math.cos(facing), 0, -Math.sin(facing));

  // Steam puffs rising from the valve.
  const puffs = [0, 1, 2, 3].map((k) => ball(0.09, 0xdfe4ee, valveAt[0], valveAt[1] + 0.12, valveAt[2], { delay: 1.6 + k * 0.05 }));
  puffs.forEach((puff) => {
    puff.position.sub(recoil.position);
    recoil.add(puff);
  });

  tick((t) => {
    // A shot every 1.6 s: the flame swells, he rocks back, the car lifts a little higher.
    const beat = (t % 1.6) / 1.6;
    const surge = Math.max(0, 1 - beat * 2.5);
    recoil.quaternion.setFromAxisAngle(axis, -0.09 - surge * 0.06);
    fire.forEach((part, k) => {
      // Each fireball rides the stream outwards, wobbling off its line, and grows; its size about its centre.
      const u = (k / fire.length + t * 0.9) % 1;
      const s = (0.1 + u * 0.3) * (1 + surge * 0.2 + Math.sin(t * 25 + k) * 0.06);
      const p = blastAt(u);
      const wobble = Math.sin(k * 2.3 + t * 4) * 0.14 * u;
      part.position.set(p[0] - pivot[0] + side.x * wobble, p[1] - pivot[1] - s + Math.cos(k * 1.7) * 0.08 * u, p[2] - pivot[2] + side.z * wobble);
      size(part, s);
    });
    tip.rotation.set(0.95 + surge * 0.12 + Math.sin(t * 3) * 0.03, yaw, 0);
    sirens.forEach((siren, k) => (siren.visible = t === 0 || Math.floor(t * 4) % 2 === k));
    puffs.forEach((puff, k) => {
      const u = (beat + k / 4) % 1;
      puff.position.set(valveAt[0] - pivot[0] - dir.x * u * 0.5, valveAt[1] - pivot[1] + 0.1 + u * 0.5, valveAt[2] - pivot[2] - dir.z * u * 0.5);
      size(puff, 0.5 + u * 1.3);
      puff.visible = u < 0.85;
    });
  });

  return { width: 4.9, height: 4.3, lookY: 1.45 };
}
