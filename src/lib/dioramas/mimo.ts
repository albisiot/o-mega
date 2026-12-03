import { BoxGeometry, CylinderGeometry, Group, SphereGeometry, TorusGeometry, Vector3 } from "three";
import { CYAN, MAGENTA, YELLOW, limb, octagonBase, type Framing, type Kit, type Point } from "@/lib/diorama-kit";
import { figure, type FigureSpec } from "@/lib/diorama-figure";
import { bollard, floor, lamp } from "@/lib/diorama-props";

/**
 * Mimo (P380): on the harbour promenade, by his upturned bowler with a few coins and the Guitti's
 * striped trunk, the white-faced mime of the Guitti copies a fighter's flying kick at the same
 * instant, mirrored to the last finger: the two soles meet in mid-air in a magenta shock and the
 * two of them bob as one. He has no ideas of his own: the thought bubble over his head is blank.
 */
export function mimo(kit: Kit): Framing {
  const { add, box, cylinder, ball, decorate, tick } = kit;
  const WHITE = 0xf2efe8;
  const BLACK = 0x1c1a20;
  const F = octagonBase(kit, 0x1f1d28);
  const G = floor(kit, F, 0.06, 0x2e3446, 0x222838, 0.5);

  // The promenade: a kerb over the water, a bollard, a lamp, his hat and the company's trunk.
  box(3.2, 0.14, 0.3, 0x5d6680, 0.0, G, -1.85, { delay: 0.1 });
  bollard(kit, -1.0, -1.85, G + 0.14, 0.14);
  const light = lamp(kit, 1.45, -1.25, G, 0.18, 2.2, CYAN);
  const hat = cylinder(0.17, 0.15, 0.2, BLACK, -1.45, G, 0.45, { delay: 0.3 }, 16);
  add(new TorusGeometry(0.22, 0.03, 6, 20).rotateX(Math.PI / 2), BLACK, -1.45, G + 0.2, 0.45, { delay: 0.32 });
  decorate(hat, new CylinderGeometry(0.05, 0.05, 0.015, 10), YELLOW, [[-0.04, 0.21, 0.03], [0.05, 0.215, -0.02], [0.0, 0.225, 0.06]]);
  const trunk = box(0.8, 0.45, 0.45, 0x5e4a3a, 1.35, G, 0.75, { delay: 0.35, rotation: [0, -0.5, 0] });
  decorate(trunk, new BoxGeometry(0.1, 0.45, 0.46), MAGENTA, [[-0.25, 0.225, 0], [0.05, 0.225, 0], [0.35, 0.225, 0]]);
  decorate(trunk, new BoxGeometry(0.82, 0.04, 0.47), WHITE, [[0, 0.38, 0]]);

  // The two flyers on one line, facing each other; their soles meet at M.
  const M: Point = [0.05, 0, -0.05];
  const dir = new Vector3(0.41, 0, -0.91).normalize();
  const HEIGHT = 2.3;
  const u = HEIGHT / 2.4;
  /** A flying kick: the figure built standing with its own legs, kicking with `side`, then leaned back. */
  const flyer = (spec: FigureSpec, side: number, facing: number, at: Point, legColor: number, shoe: number) => {
    const body = figure(kit, { ...spec, x: at[0], z: at[2], y: at[1], facing, height: HEIGHT });
    body.parts.slice(0, 6).forEach((part) => (part.visible = false));
    const legs: Group[] = [];
    (
      [
        [[side * 0.17, 1.08, 0], [side * 0.15, 1.0, 0.5], [side * 0.13, 0.95, 0.98], [side * 0.13, 1.18, 1.02]],
        [[-side * 0.17, 1.08, 0], [-side * 0.2, 0.75, 0.38], [-side * 0.2, 0.42, 0.0], [-side * 0.2, 0.36, 0.24]],
      ] as Point[][]
    ).forEach(([hip, knee, ankle, toe], k) => {
      const [h, n, a, t] = [hip, knee, ankle, toe].map(([x, y, z]) => body.at(x * u, y * u, z * u));
      legs.push(limb(kit, h, n, 0.12, 0.11, legColor, { delay: (spec.delay ?? 1) + k * 0.02 }));
      legs.push(ball(0.11, legColor, n[0], n[1] - 0.11, n[2], { delay: (spec.delay ?? 1) + 0.02 }));
      legs.push(limb(kit, n, a, 0.105, 0.09, legColor, { delay: (spec.delay ?? 1) + 0.04 }));
      legs.push(limb(kit, a, t, 0.095, 0.085, shoe, { delay: (spec.delay ?? 1) + 0.06 }));
    });
    const hips = body.at(0, 1.08 * u, 0);
    const lean = new Group();
    lean.position.set(...hips);
    legs[0].parent?.add(lean);
    [...body.parts, ...legs].forEach((part) => {
      part.position.sub(lean.position);
      lean.add(part);
    });
    lean.quaternion.setFromAxisAngle(new Vector3(Math.cos(facing), 0, -Math.sin(facing)), -0.15);
    return { body, lean };
  };
  const Y = G + 0.7;
  const reach = 0.98 * u + 0.02;
  const fighterFacing = Math.atan2(dir.x, dir.z);
  const fighter = flyer(
    {
      x: 0,
      z: 0,
      y: 0,
      skin: 0xc89068,
      hair: { style: "ponytail", color: 0x2a1e1c },
      face: { mouth: "open", brows: "angry" },
      headwear: { kind: "headband", color: MAGENTA },
      top: { kind: "tank", color: CYAN },
      bottom: { kind: "trousers", color: 0x23283a },
      arms: [[-0.25, 1.75, 0.45], [0.5, 1.5, -0.3]],
      delay: 0.6,
    },
    -1,
    fighterFacing,
    [M[0] - dir.x * reach, Y, M[2] - dir.z * reach],
    0x23283a,
    0xe0dccf,
  );
  // Mimo: white face, high black brows, striped top, braces; the same kick, mirrored.
  const mime = flyer(
    {
      x: 0,
      z: 0,
      y: 0,
      skin: 0xf4f0ea,
      hair: { style: "short", color: BLACK },
      face: { mouth: "frown", brows: "raised" },
      top: { kind: "shirt", color: WHITE },
      bottom: { kind: "trousers", color: BLACK },
      gloves: WHITE,
      arms: [[-0.5, 1.5, -0.3], [0.25, 1.75, 0.45]],
      delay: 0.9,
    },
    1,
    fighterFacing + Math.PI,
    [M[0] + dir.x * reach, Y, M[2] + dir.z * reach],
    BLACK,
    BLACK,
  );
  const torso = mime.body.parts[7];
  [0.12, 0.3, 0.48].forEach((y, k) => decorate(torso, new CylinderGeometry(0.3 + k * 0.015, 0.3 + k * 0.015, 0.07, 18).scale(1, 1, 0.72), BLACK, [[0, y, 0]]));
  decorate(torso, new BoxGeometry(0.05, 0.72, 0.02), BLACK, [[-0.14, 0.36, 0.24], [0.14, 0.36, 0.24]]);

  // The shock where the soles meet, and their shadows on the paving.
  const hit = new Vector3(...M).setY(Y + 1.02 * u);
  const shock = [0, 1].map((k) => {
    const ring = add(new TorusGeometry(0.22 + k * 0.12, 0.025, 6, 28).rotateY(fighterFacing), k ? WHITE : MAGENTA, hit.x, hit.y - 0.24 - k * 0.12, hit.z, { delay: 1.5 + k * 0.05, flat: true, noInk: true });
    const pivot = new Group();
    pivot.position.copy(hit);
    ring.parent?.add(pivot);
    ring.position.sub(pivot.position);
    pivot.add(ring);
    return pivot;
  });
  ball(0.09, WHITE, hit.x, hit.y - 0.09, hit.z, { delay: 1.5, flat: true, noInk: true });
  [fighter, mime].forEach(({ body }) => add(new CylinderGeometry(0.45, 0.45, 0.004, 18).scale(1, 1, 0.6), 0x14121c, body.at(0, 0, 0.3)[0], G, body.at(0, 0, 0.3)[2], { delay: 0.5, flat: true, noInk: true }));

  // His blank thought bubble.
  const head = mime.body.head;
  const bubble = [
    ball(0.05, WHITE, head[0] - 0.2, head[1] + 0.3, head[2] + 0.1, { delay: 1.7 }),
    ball(0.08, WHITE, head[0] - 0.32, head[1] + 0.45, head[2] + 0.15, { delay: 1.75 }),
    add(new SphereGeometry(0.3, 16, 10).scale(1.3, 0.8, 0.5), WHITE, head[0] - 0.55, head[1] + 0.6, head[2] + 0.2, { delay: 1.8 }),
  ];

  const flyers = [fighter.lean, mime.lean];
  const rest = flyers.map((lean) => lean.position.y);
  const bubbleRest = bubble.map((part) => part.position.y);
  const hitY = hit.y;
  tick((t) => {
    // The two bob as one, the shock rings spread from their soles, the bubble floats.
    const bob = Math.sin(t * 2.4) * 0.06;
    flyers.forEach((lean, k) => (lean.position.y = rest[k] + bob));
    shock.forEach((pivot, k) => {
      const s = (t * 1.2 + k * 0.5) % 1;
      pivot.scale.setScalar(0.6 + s);
      pivot.visible = s < 0.85;
      pivot.position.y = hitY + bob;
    });
    bubble.forEach((part, k) => (part.position.y = bubbleRest[k] + bob + Math.sin(t * 1.3 + k) * 0.02));
    light.visible = Math.floor(t * 4) % 17 !== 3;
  });

  return { width: 4.9, height: 4.6, lookY: 1.6 };
}
