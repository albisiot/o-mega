import { BoxGeometry, ConeGeometry, CylinderGeometry, Euler, ExtrudeGeometry, Group, Quaternion, Shape, SphereGeometry, TorusGeometry, Vector2, Vector3 } from "three";
import { CYAN, MAGENTA, ORANGE, aim, archedWall, limb, octagonBase, type Framing, type Kit, type Point } from "@/lib/diorama-kit";
import { figure } from "@/lib/diorama-figure";
import { floor } from "@/lib/diorama-props";

/**
 * Rapace (P393): high over the old town's terracotta roofs, the ex-paratrooper of the Fucina
 * banks round the belfry of a bell tower on great mechanical wings of steel feathers tipped in
 * orange, a clawed glove reaching ahead, and fires a fan of steel feathers back over her
 * shoulder at the black helicopter chasing her: sparks fly off its nose and the bell swings.
 * The price: light and fragile, she flies with a white plaster cast on her shin and a plaster on
 * her cheek.
 */
export function rapace(kit: Kit): Framing {
  const { add, box, cylinder, ball, decorate, tick } = kit;
  const STONE = 0x5d6680;
  const STONE_LIGHT = 0x6f7a96;
  const SUIT = 0x3e4452;
  const STEEL = 0x7a8496;
  const STEEL_DARK = 0x525a6a;
  const TILE = 0x5a2e2a;
  const CAST = 0xeeeae0;
  const F = octagonBase(kit, 0x1e1a22);
  const G = floor(kit, F, 0.06, TILE, 0x3c1c1a, 0.28);

  // The bell tower: a stone shaft, a belfry open on every side with its bell, a pyramid roof.
  const TX = -1.3;
  const TZ = -0.95;
  const shaft = box(0.95, 2.3, 0.95, STONE, TX, G, TZ, { delay: 0.1, ink: 1.02 });
  decorate(shaft, new BoxGeometry(0.1, 0.32, 0.01), 0x1a1c26, [
    [0, 1.0, 0.476],
    [0, 1.75, 0.476],
  ]);
  box(1.08, 0.1, 1.08, STONE_LIGHT, TX, G + 2.3, TZ, { delay: 0.16 });
  [0, Math.PI / 2, Math.PI, -Math.PI / 2].forEach((turn, k) =>
    add(archedWall(0.95, 0.8, 0.1, { x: 0, half: 0.26, spring: 0.42 }), STONE, TX + Math.sin(turn) * 0.425, G + 2.4, TZ + Math.cos(turn) * 0.425, {
      delay: 0.2 + k * 0.03,
      rotation: [0, turn, 0],
      ink: 1.02,
    }),
  );
  box(1.08, 0.1, 1.08, STONE_LIGHT, TX, G + 3.2, TZ, { delay: 0.3 });
  add(new ConeGeometry(0.76, 0.62, 4).rotateY(Math.PI / 4), 0x7a3a2e, TX, G + 3.3, TZ, { delay: 0.34 });
  // The bell hangs from a beam and swings.
  box(0.9, 0.06, 0.06, 0x3e3028, TX, G + 3.08, TZ, { delay: 0.36, noInk: true });
  const bell = new Group();
  bell.position.set(TX, G + 3.08, TZ);
  const bellParts = [
    add(new CylinderGeometry(0.09, 0.22, 0.3, 14), 0x9a7a3a, 0, -0.34, 0, { delay: 0.4 }),
    add(new TorusGeometry(0.21, 0.025, 6, 16).rotateX(Math.PI / 2), 0x7a5a2a, 0, -0.36, 0, { delay: 0.42 }),
    ball(0.045, 0x3e3028, 0, -0.42, 0, { delay: 0.44 }),
  ];
  shaft.parent?.add(bell);
  bellParts.forEach((part) => bell.add(part));

  // A roof ridge of curved tiles and a chimney in front.
  const gable = new Shape([new Vector2(-0.5, 0), new Vector2(0.5, 0), new Vector2(0, 0.38)]);
  const ridge = add(new ExtrudeGeometry(gable, { depth: 1.3, bevelEnabled: false }).translate(0, 0, -0.65), 0x7a3a2e, 1.2, G, 1.0, { delay: 0.2, rotation: [0, -0.75, 0] });
  decorate(
    ridge,
    new BoxGeometry(0.03, 0.62, 0.03),
    0x5a2a22,
    Array.from({ length: 12 }, (_, k) => [(k < 6 ? -0.25 : 0.25), 0.19, -0.55 + (k % 6) * 0.22, k < 6 ? -0.92 : 0.92] as [number, number, number, number]),
  );
  box(0.3, 0.75, 0.3, 0x6a4a40, 1.75, G, -0.25, { delay: 0.26 });
  box(0.38, 0.06, 0.38, 0x4a3430, 1.75, G + 0.75, -0.25, { delay: 0.28 });

  // Rapace, in flight: legs trailing, one claw reaching ahead; her shadow on the roof below.
  add(new CylinderGeometry(0.5, 0.5, 0.004, 18).scale(1, 1, 0.55), 0x2a1412, 0.5, G + 0.003, 0.15, { delay: 0.7, flat: true, noInk: true });
  const facing = -0.15;
  const H = 2.3;
  const u = H / 2.4;
  const flyer = figure(kit, {
    x: 0.45,
    z: 0.3,
    y: G + 1.05,
    facing,
    height: H,
    build: "slim",
    skin: 0xd6a888,
    hair: { style: "short", color: 0x1a1620 },
    face: { mouth: "neutral", brows: "angry" },
    top: { kind: "jacket", color: SUIT, accent: ORANGE },
    bottom: { kind: "trousers", color: SUIT },
    shoes: 0x23222b,
    gloves: 0x2a2a32,
    belt: 0x23222b,
    arms: [
      [-0.45, 1.55, 0.6],
      [0.5, 1.25, -0.25],
    ],
    legs: "stride",
    delay: 0.8,
  });
  const at = flyer.at;
  const parts: Group[] = [...flyer.parts];
  // Orange panels on the shoulders, the plaster on her cheek, the cast on her shin.
  [-1, 1].forEach((s) => parts.push(box(0.2, 0.06, 0.2, ORANGE, ...at(s * 0.3 * u, 1.68 * u, 0), { delay: 1.3, rotation: [0, facing, s * -0.3] })));
  const R = flyer.headRadius;
  decorate(flyer.headPart, new BoxGeometry(0.07, 0.025, 0.01), CAST, [
    [0.12, R * 1.06 - 0.04, R * 0.82, 0.6],
    [0.12, R * 1.06 - 0.04, R * 0.82, -0.6],
  ]);
  parts.push(limb(kit, at(0.17 * u, 0.6 * u, -0.11 * u), at(0.17 * u, 0.2 * u, -0.42 * u), 0.12, 0.115, CAST, { delay: 1.35 }));
  // Claws on the reaching glove.
  const reach = flyer.hands[0];
  const out = new Vector3(...reach).sub(new Vector3(...flyer.elbows[0])).normalize();
  [-1, 0, 1].forEach((k) => {
    const from: Point = [reach[0] + k * 0.05, reach[1] - 0.03, reach[2] + 0.02];
    const to: Point = [from[0] + out.x * 0.18 + k * 0.03, from[1] + out.y * 0.18 - 0.05, from[2] + out.z * 0.18];
    parts.push(add(new ConeGeometry(0.022, 0.18, 5), 0xd8dce6, ...from, { delay: 1.4, rotation: aim(from, to).rotation }));
  });

  // The wings: a steel spar out from each shoulder blade and a fan of pointed steel feathers.
  const wings = [-1, 1].map((s, i) => {
    const rise = 0.45;
    const pieces = [box(0.09, 1.3, 0.07, STEEL_DARK, 0, 0, 0, { delay: 1.1 + i * 0.05, rotation: [0, 0, -s * (Math.PI / 2 - rise)] })];
    for (let k = 0; k < 7; k++) {
      const d = 0.16 + k * 0.17;
      const length = 0.55 + k * 0.1;
      const feather = add(new ConeGeometry(0.085, length, 4).scale(1, 1, 0.35), k % 2 ? STEEL : STEEL_DARK, s * Math.cos(rise) * d, Math.sin(rise) * d, 0, {
        delay: 1.15 + i * 0.05 + k * 0.03,
        rotation: [0, 0, Math.PI + s * (0.35 + k * 0.16)],
      });
      decorate(feather, new BoxGeometry(0.1, length * 0.22, 0.02), ORANGE, [[0, length * 0.62, 0.012]]);
      pieces.push(feather);
    }
    const wing = new Group();
    pieces[0].parent?.add(wing);
    pieces.forEach((piece) => wing.add(piece));
    wing.position.set(...at(s * 0.12, 1.62 * u, -0.22));
    wing.rotation.order = "YXZ";
    wing.rotation.set(-0.25, facing, 0);
    return wing;
  });

  // She dives forward and banks towards the tower: the whole flyer turns about her hips.
  const hips = at(0, 1.05 * u, 0);
  const rig = new Group();
  rig.position.set(...hips);
  flyer.headPart.parent?.add(rig);
  [...parts, ...wings].forEach((part) => {
    part.position.sub(rig.position);
    rig.add(part);
  });
  const turn = new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), facing);
  const back = turn.clone().invert();
  const lean = (roll: number) => rig.quaternion.copy(turn).multiply(new Quaternion().setFromEuler(new Euler(0.5, 0, roll))).multiply(back);
  lean(0.15);
  rig.updateMatrix();
  const launch = new Vector3(...at(0.75, 2.0, -0.3)).sub(rig.position).applyMatrix4(rig.matrix);

  // The helicopter chasing her, its rotor turning.
  const C = new Vector3(1.3, G + 2.95, -1.2);
  const heli: Group[] = [];
  const hull = add(new SphereGeometry(0.26, 16, 12).scale(1.35, 0.85, 0.85), 0x262a34, 0, 0, 0, { delay: 0.5 });
  decorate(hull, new SphereGeometry(0.12, 10, 8).scale(1, 0.8, 1.3), CYAN, [[-0.22, 0.24, 0]]);
  heli.push(hull, box(0.7, 0.07, 0.07, 0x262a34, 0.55, 0.2, 0, { delay: 0.54 }), box(0.06, 0.22, 0.04, 0x262a34, 0.88, 0.18, 0, { delay: 0.56 }));
  heli.push(cylinder(0.03, 0.03, 0.12, 0x14121c, 0, 0.43, 0, { delay: 0.58 }, 6));
  [-1, 1].forEach((s) => heli.push(box(0.5, 0.025, 0.025, 0x14121c, 0, -0.08, s * 0.16, { delay: 0.6, noInk: true })));
  const rotor = new Group();
  rotor.position.set(0, 0.55, 0);
  const blades = [0, Math.PI / 2].map((a) => box(1.15, 0.015, 0.06, 0x14121c, 0, 0, 0, { delay: 0.62, rotation: [0, a, 0], noInk: true }));
  const chopper = new Group();
  hull.parent?.add(chopper);
  heli.forEach((part) => chopper.add(part));
  blades.forEach((blade) => rotor.add(blade));
  chopper.add(rotor);
  chopper.position.copy(C);
  chopper.rotation.y = -0.45;
  const hit = new Vector3(-0.3, 0.12, 0).applyAxisAngle(new Vector3(0, 1, 0), -0.45).add(C);
  const burst = [0, 1, 2, 3].map((k) =>
    box(0.05, 0.36, 0.05, k % 2 ? ORANGE : 0xffd060, hit.x, hit.y - 0.18, hit.z, { delay: 1.8, flat: true, noInk: true, rotation: [0.4, 0, (k * Math.PI) / 4] }),
  );

  // The fan of steel feathers flying from her wing to the helicopter, magenta trails behind.
  const dirs = [-0.12, 0, 0.12, 0.06].map((spread) => new Vector3(hit.x - launch.x, hit.y - launch.y + spread * 3, hit.z - launch.z + spread * 2));
  const darts = dirs.map((d, k) => {
    const rotation = aim([0, 0, 0], [d.x, d.y, d.z]).rotation;
    return {
      d,
      tail: box(0.03, 0.5, 0.01, MAGENTA, 0, 0, 0, { delay: 1.6 + k * 0.04, flat: true, noInk: true, rotation }),
      head: add(new ConeGeometry(0.04, 0.24, 4).scale(1, 1, 0.4), 0xd8dce6, 0, 0, 0, { delay: 1.6 + k * 0.04, rotation }),
    };
  });

  tick((t) => {
    lean(0.15 + Math.sin(t * 0.9) * 0.08);
    rig.position.y = hips[1] + Math.sin(t * 1.8) * 0.06;
    wings.forEach((wing, i) => (wing.rotation.z = (i ? 1 : -1) * Math.sin(t * 3.2) * 0.12));
    rotor.rotation.y = t * 22;
    chopper.position.y = C.y + Math.sin(t * 1.3) * 0.05;
    bell.rotation.z = Math.sin(t * 2.2) * 0.3;
    darts.forEach(({ d, tail, head }, k) => {
      const s = (t * 0.55 + k * 0.27) % 1;
      const p = new Vector3(launch.x, launch.y, launch.z).addScaledVector(d, s);
      const lag = d.clone().setLength(0.5);
      head.position.copy(p);
      tail.position.copy(p).sub(lag);
    });
    const flash = Math.floor(t * 8) % 3 !== 1;
    burst.forEach((ray, k) => (ray.visible = t === 0 || (flash && k % 2 === 0) || (!flash && k % 2 === 1)));
  });

  return { width: 4.9, height: 4.6, lookY: 1.75 };
}
