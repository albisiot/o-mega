import { BoxGeometry, CylinderGeometry, Group, SphereGeometry, TorusGeometry } from "three";
import { MAGENTA, jag, limb, octagonBase, zigzag, type Framing, type Kit, type Point } from "@/lib/diorama-kit";
import { figure } from "@/lib/diorama-figure";
import { car, flame, floor, lamp, puddle, skyline } from "@/lib/diorama-props";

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
 * Idrante (P357): the aqueduct worker of the Nucleo rides the roaring column of a burst hydrant
 * on the harbour road, blue hard hat on, her body a wave from the waist down, and with a jet
 * from each palm she shoves a burning car up onto two wheels. The water reaches the foot of a
 * street lamp, which shorts out in sparks and flickers: every device she touches goes the same
 * way.
 */
export function idrante(kit: Kit): Framing {
  const { add, cylinder, ball, decorate, tick, motes } = kit;
  const WATER = 0x2aa8e0;
  const FOAM = 0xe4f8ff;
  const F = octagonBase(kit, 0x1b1c28);
  const G = floor(kit, F, 0.06, 0x262a38, 0x1a1d28, 0.5);

  // The harbour road: the city behind, puddles everywhere, the lamp that shorts out.
  skyline(kit, -1.75, G - 0.3, 0.1, [0x2a2f4a, 0x3a2a4a, 0x22344a], -1.25, 1.3);
  puddle(kit, -0.9, 0.95, G, 0.3, 0.5, 0x16c8ff);
  puddle(kit, 0.35, 1.2, G, 0.32, 0.4, MAGENTA);
  puddle(kit, -1.45, 0.2, G, 0.34, 0.45, 0x16c8ff);
  const light = lamp(kit, -1.65, -0.05, G, 0.3, 2.3, 0xcff4ff);
  const sparks = [0, 1].map((k) => zigzag(kit, jag([-1.45 + k * 0.08, G + 0.02, 0.25 - k * 0.1], [-1.64, G + 0.95 - k * 0.35, -0.02], 5, 0.07, k + 1), 0.025, 0xeaffff, 1.6));

  // The hydrant, its cap blown off, and the column of water roaring out of it.
  const HX = -0.45;
  const HZ = 0.35;
  cylinder(0.17, 0.19, 0.42, MAGENTA, HX, G, HZ, { delay: 0.3 }, 14);
  [-1, 1].forEach((s) => add(new CylinderGeometry(0.06, 0.06, 0.12, 10).rotateZ(Math.PI / 2), MAGENTA, HX + s * 0.2, G + 0.2, HZ, { delay: 0.34 }));
  add(new SphereGeometry(0.15, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), MAGENTA, 0.55, G, 1.45, { delay: 0.4, rotation: [2.6, 0, 0.4] });
  const RIDE = G + 0.85;
  const surge: Group[] = [cylinder(0.26, 0.13, RIDE - G - 0.38, WATER, HX, G + 0.4, HZ, { delay: 0.5 }, 16)];
  // From the waist down she is a wave: a swirl of water with white streaks and a foaming collar.
  const wave = add(new CylinderGeometry(0.3, 0.44, 1.0, 18), WATER, HX, RIDE - 0.05, HZ, { delay: 0.6, rotation: [-0.18, 0.35, 0.14] });
  decorate(
    wave,
    new BoxGeometry(0.035, 0.55, 0.035),
    FOAM,
    [-1.1, -0.55, 0, 0.55, 1.1].map((a, k) => [Math.sin(a + 0.35) * 0.38, 0.35 + (k % 2) * 0.25, Math.cos(a + 0.35) * 0.38, (k % 2 ? 1 : -1) * 0.25] as [number, number, number, number]),
  );
  surge.push(wave);
  for (let k = 0; k < 7; k++) {
    const a = (k / 7) * Math.PI * 2;
    surge.push(ball(0.08 + (k % 3) * 0.02, FOAM, HX + Math.sin(a) * 0.32, RIDE + 0.86 + (k % 2) * 0.04, HZ + Math.cos(a) * 0.24, { delay: 0.7 + k * 0.02, noInk: true }));
    surge.push(ball(0.09 + (k % 2) * 0.03, k % 2 ? FOAM : WATER, HX + Math.sin(a + 0.4) * 0.42, RIDE - 0.12, HZ + Math.cos(a + 0.4) * 0.42, { delay: 0.65 + k * 0.02, noInk: k % 2 === 1 }));
  }
  // Spray thrown off the wave's lip, flying out to the sides.
  [
    [-1, 0.2],
    [1, -0.1],
  ].forEach(([side, back], k) =>
    [0, 1, 2].forEach((i) =>
      surge.push(ball(0.07 - i * 0.015, i % 2 ? WATER : FOAM, HX + side * (0.5 + i * 0.14), RIDE + 0.55 - i * 0.12 + k * 0.05, HZ + back - i * 0.05, { delay: 0.72 + i * 0.02, noInk: true })),
    ),
  );
  // The wave's crest curling up behind her.
  surge.push(add(new TorusGeometry(0.42, 0.12, 8, 18, Math.PI * 1.1), WATER, HX - 0.12, RIDE + 0.1, HZ - 0.32, { delay: 0.7, rotation: [0, 0.35, 0.6] }));
  (
    [
      [-0.35, 0.05, 0.12],
      [0.3, 0.1, 0.1],
      [0.05, -0.05, 0.14],
      [-0.2, 0.0, -0.3],
      [0.28, 0.0, 0.3],
    ] as Point[]
  ).forEach(([dx, dy, dz], i) => ball(0.1 + (i % 2) * 0.04, i % 2 ? FOAM : WATER, HX + dx, G + 0.3 + dy, HZ + dz, { delay: 0.55 + i * 0.03, noInk: i % 2 === 1 }));

  // Idrante, riding the column, both palms jetting at the car.
  const worker = figure(kit, {
    x: HX,
    z: HZ,
    y: RIDE,
    facing: 0.35,
    height: 2.3,
    build: "broad",
    skin: 0x5a3a2a,
    hair: { style: "short", color: 0x141218 },
    headwear: { kind: "hardhat", color: 0x2a5ab8, accent: 0x1e4490 },
    face: { mouth: "frown", brows: "angry" },
    top: { kind: "jacket", color: 0x1e2a4a, accent: 0x1a2440 },
    bottom: { kind: "trousers", color: 0x1e2a4a },
    arms: [
      [0.35, 1.25, 0.75],
      [0.95, 1.4, 0.4],
    ],
    delay: 0.8,
  });
  // Reflective bands round her chest.
  decorate(worker.parts[7], new TorusGeometry(0.405, 0.028, 4, 22).rotateX(Math.PI / 2).scale(1, 1, 0.72), 0xd8dce4, [[0, 0.45, 0]]);
  decorate(worker.parts[7], new TorusGeometry(0.385, 0.028, 4, 22).rotateX(Math.PI / 2).scale(1, 1, 0.72), 0xd8dce4, [[0, 0.27, 0]]);
  surge.push(...worker.parts);

  // The car, pushed up on two wheels, burning.
  const wreck: Group[] = car(kit, 1.55, 0.25, G, 0.4, 0x3a3048, Math.PI / 2);
  const fire = [flame(kit, 1.55, 0.05, G + 0.66, 0.6, 1.6), flame(kit, 1.5, 0.55, G + 0.45, 0.65, 1.1), flame(kit, 1.62, 0.7, G + 0.42, 0.7, 0.8)].flat();
  wreck.push(...fire);
  const tilt = rig(wreck, [1.86, G, 0.25]);
  tilt.rotation.z = -0.28;
  const smoke = [0, 1, 2].map((k) => ball(0.16 + k * 0.05, 0x3a3442, 1.7, G + 1.4 + k * 0.35, 0.2, { delay: 0.9, noInk: true }));

  // The two jets, and the spray where they hit.
  const jets = worker.hands.map((palm, i) => {
    const target: Point = i ? [1.25, G + 0.6, 0.15] : [1.25, G + 0.5, 0.75];
    const outer = limb(kit, palm, target, 0.06, 0.15, 0x7ad8ff, { delay: 1.5 + i * 0.05 });
    limb(kit, palm, target, 0.025, 0.07, FOAM, { delay: 1.55 + i * 0.05, flat: true, noInk: true });
    ball(0.16, FOAM, target[0] - 0.08, target[1] - 0.12, target[2], { delay: 1.6, noInk: true });
    return outer;
  });
  surge.push(...jets);
  motes(16, 0x9fe8ff, 0.03, [0.9, G + 0.3, -0.2], [1.4, G + 1.3, 1.0], 1.6);
  motes(12, 0x9fe8ff, 0.03, [HX - 0.6, G + 0.1, HZ - 0.5], [HX + 0.6, G + 1.4, HZ + 0.5], 1.2);

  const base = surge.map((part) => part.position.y);
  const thick = jets.map((jet) => jet.children.map((mesh) => mesh.scale.clone()));
  tick((t) => {
    // The column surges, the jets throb, the fire flickers, the lamp sparks and dies.
    const lift = Math.sin(t * 2.2) * 0.035;
    surge.forEach((part, i) => (part.position.y = base[i] + lift));
    jets.forEach((jet, j) =>
      jet.children.forEach((mesh, i) => {
        const k = 1 + Math.sin(t * 9 + j) * 0.12;
        mesh.scale.set(thick[j][i].x * k, thick[j][i].y, thick[j][i].z * k);
      }),
    );
    fire.forEach((tongue, i) => (tongue.children[0].scale.y = 0.85 + Math.abs(Math.sin(t * 8 + i * 1.7)) * 0.35));
    const zap = Math.floor(t * 10) % 7;
    sparks.forEach((pieces, k) => pieces.forEach((piece) => (piece.visible = zap !== 3 + k * 2)));
    light.visible = zap < 4;
    smoke.forEach((puff, k) => {
      const u = (t * 0.25 + k / 3) % 1;
      puff.position.set(1.7 - u * 0.2, G + 1.2 + u * 1.3, 0.2);
    });
  });

  return { width: 4.9, height: 4.6, lookY: 1.75 };
}
