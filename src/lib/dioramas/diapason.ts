import { BoxGeometry, CylinderGeometry, DodecahedronGeometry, TorusGeometry, Vector3 } from "three";
import { MAGENTA, YELLOW, limb, octagonBase, type Framing, type Kit, type Point } from "@/lib/diorama-kit";
import { figure } from "@/lib/diorama-figure";
import { floor, ring, skyline } from "@/lib/diorama-props";

/**
 * Diapason (P356): the blind piano tuner of the Nucleo kneels on the rubble of a collapsed house,
 * strikes his long steel tuning fork on a broken beam and lays his other palm on the stones to
 * listen. Rings of magenta echo spread over the heap and draw, on a fallen slab, the outline of a
 * man trapped beneath it, who flickers in time with them. The house's upright piano sticks out
 * of the rubble behind him; his white cane lies where he dropped it, since he cannot hurry.
 */
export function diapason(kit: Kit): Framing {
  const { add, box, decorate, tick } = kit;
  const STONE = 0x4a4e66;
  const BRICK = 0x5a3a4a;
  const WOOD = 0x5e4a3a;
  const F = octagonBase(kit, 0x1c1b26);
  const G = floor(kit, F, 0.06, 0x2a2836, 0x1c1a24, 0.5);

  // The city behind, and what is left of the house: a wall with an empty window.
  skyline(kit, -1.75, G - 0.3, 0.1, [0x2a2f4a, 0x3a2a4a, 0x22344a], -1.2, 1.25);
  const wall = box(1.4, 2.1, 0.25, 0x4a4060, -0.75, G, -1.45, { delay: 0.15, ink: 1.02 });
  decorate(wall, new BoxGeometry(0.42, 0.55, 0.01), 0x101420, [[-0.1, 1.35, 0.126]]);
  box(0.6, 0.35, 0.25, 0x4a4060, -0.2, G + 2.0, -1.45, { delay: 0.2, rotation: [0, 0, -0.5] });

  // The heap: a low mound, blocks, bricks and beams.
  add(new CylinderGeometry(0.95, 1.85, 0.4, 9), 0x3a3848, -0.2, G, -0.15, { delay: 0.2 });
  (
    [
      [-0.9, 0.3, 0.4, 0.22, BRICK],
      [0.4, -0.7, 0.4, 0.2, STONE],
      [-1.2, -0.5, 0.3, 0.18, STONE],
      [0.2, 0.55, 0.32, 0.15, BRICK],
      [-0.55, -0.85, 0.42, 0.16, BRICK],
      [1.25, 0.05, 0.12, 0.17, STONE],
      [-1.45, 0.55, 0.1, 0.14, BRICK],
      [0.9, -0.35, 0.25, 0.13, BRICK],
    ] as [number, number, number, number, number][]
  ).forEach(([x, z, y, s, color], i) => add(new DodecahedronGeometry(s), color, x, G + y - s * 0.4, z, { delay: 0.3 + i * 0.03, rotation: [i, i * 2, 0] }));
  box(1.6, 0.14, 0.16, WOOD, 0.35, G + 0.42, -0.55, { delay: 0.35, rotation: [0, 0.5, 0.25] });

  // The fallen slab, and the man under it drawn by the echo.
  const slab = box(1.4, 0.1, 0.9, 0x5a5e70, 0.75, G + 0.05, 0.9, { delay: 0.4, rotation: [0.4, 0.3, -0.05] });
  // A man lying face down, one arm reaching out: lines of light on the slab's top.
  const ghost = (
    [
      [-0.2, 0.0, 0.3, 0.05],
      [-0.2, 0.0, -0.5, 0.18],
      [-0.2, 0.0, -0.5, -0.16],
      [0.3, 0.05, 0.48, -0.22],
      [0.48, -0.22, 0.64, -0.32],
      [0.3, 0.05, 0.5, 0.3],
      [-0.5, 0.18, -0.62, 0.38],
      [-0.58, 0.01, -0.2, 0.0],
    ] as [number, number, number, number][]
  ).map(([x0, z0, x1, z1]) => {
    decorate(slab, new BoxGeometry(Math.hypot(x1 - x0, z1 - z0) + 0.04, 0.006, 0.045), MAGENTA, [[(x0 + x1) / 2, 0.103, (z0 + z1) / 2]]);
    const mesh = slab.children[slab.children.length - 1];
    mesh.rotation.y = Math.atan2(-(z1 - z0), x1 - x0);
    return mesh;
  });
  decorate(slab, new TorusGeometry(0.12, 0.022, 6, 18).rotateX(Math.PI / 2), MAGENTA, [[-0.72, 0.103, 0.01]]);
  ghost.push(slab.children[slab.children.length - 1]);

  // The piano, half buried behind him.
  const piano = box(0.95, 0.95, 0.42, 0x3a2228, 1.15, G + 0.05, -0.75, { delay: 0.45, rotation: [0.12, -0.45, -0.22] });
  decorate(piano, new BoxGeometry(0.85, 0.06, 0.2), 0xf0ece0, [[0, 0.55, 0.3]]);
  decorate(piano, new BoxGeometry(0.04, 0.03, 0.12), 0x14121c, [-0.3, -0.18, -0.05, 0.12, 0.24].map((x) => [x, 0.59, 0.27] as [number, number, number]));
  decorate(piano, new BoxGeometry(0.85, 0.04, 0.24), 0x3a2228, [[0, 0.52, 0.32]]);

  // The price: he cannot hurry, so his white cane stays where he dropped it.
  limb(kit, [-1.55, G + 0.03, 0.95], [-1.0, G + 0.2, 1.3], 0.018, 0.018, 0xe8e8f0, { delay: 0.5 });
  box(0.04, 0.12, 0.04, 0xc02a3a, -1.05, G + 0.12, 1.27, { delay: 0.52, rotation: [0.3, 0, 1.2] });

  // Diapason, kneeling on the heap, fork struck, palm on the stones.
  const tuner = figure(kit, {
    x: -0.45,
    z: -0.1,
    y: G + 0.4,
    facing: 0.4,
    height: 2.35,
    skin: 0xd4a888,
    hair: { style: "bald", color: 0x9a9aa0 },
    face: { mouth: "neutral", brows: "calm", eyes: 0xeef2ff, glow: true, beard: "goatee", beardColor: 0xb8b8c0 },
    top: { kind: "coat", color: 0x24463c, accent: 0x1c3830 },
    bottom: { kind: "trousers", color: 0x22302c },
    shoes: 0x2a2622,
    arms: [
      [-0.55, 0.95, 0.65],
      [0.45, 0.4, 0.5],
    ],
    legs: "kneel",
    delay: 0.8,
  });
  decorate(tuner.parts[8], new BoxGeometry(0.05, 0.05, 0.02), 0x8a9a90, [0.15, 0.3, 0.45].map((y) => [0, y, 0.255] as [number, number, number]));

  // The tuning fork: a stem in his fist and two long prongs down to the beam.
  const [forkHand] = tuner.hands;
  const hand = new Vector3(...forkHand);
  const dir = new Vector3(-0.25, -1, 0.12).normalize();
  const side = new Vector3().crossVectors(dir, new Vector3(0, 1, 0)).normalize();
  const neck = hand.clone().addScaledVector(dir, 0.12);
  limb(kit, forkHand, [neck.x, neck.y, neck.z], 0.016, 0.016, 0xc8ccd8, { delay: 1.4 });
  [-1, 1].forEach((s) => {
    const a = neck.clone().addScaledVector(side, s * 0.035);
    const b = a.clone().addScaledVector(dir, 0.36);
    limb(kit, [a.x, a.y, a.z], [b.x, b.y, b.z], 0.014, 0.014, 0xc8ccd8, { delay: 1.42 });
  });
  box(0.09, 0.02, 0.02, 0xc8ccd8, neck.x, neck.y - 0.01, neck.z, { delay: 1.42, rotation: [0, Math.atan2(-side.z, side.x), 0] });
  const tip: Point = [neck.x + dir.x * 0.36, neck.y + dir.y * 0.36, neck.z + dir.z * 0.36];

  // The broken beam he strikes, sticking out of the heap in front of him.
  limb(kit, [-0.05, G + 0.3, 0.1], [tip[0] - 0.12, tip[1] - 0.1, tip[2] + 0.1], 0.08, 0.08, WOOD, { delay: 0.4 });
  add(new DodecahedronGeometry(0.06), 0xd8c8a8, tip[0] - 0.14, tip[1] - 0.14, tip[2] + 0.12, { delay: 0.45 });

  // The echo, spreading from the fork's tip.
  const rings = [0, 1, 2].map((k) => ring(kit, [tip[0], G + 0.43, tip[2]], 0.5, MAGENTA, 1.6 + k * 0.05));
  const spark = add(new DodecahedronGeometry(0.05), YELLOW, tip[0], tip[1] - 0.05, tip[2], { delay: 1.5, flat: true, noInk: true });

  tick((t) => {
    // Every ring grows out from the fork and fades; the trapped man shows as they cross him.
    rings.forEach((part, k) => {
      const u = (t / 2.4 + k / 3) % 1;
      part.children[0].scale.setScalar(0.2 + u * 2.4);
      part.visible = u < 0.92;
    });
    const beat = (t / 2.4) % (1 / 3);
    ghost.forEach((mesh) => (mesh.visible = beat < 0.25));
    spark.visible = ((t / 2.4) % (1 / 3)) < 0.12;
  });

  return { width: 4.9, height: 4.2, lookY: 1.35 };
}
