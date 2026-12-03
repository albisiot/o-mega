import { BoxGeometry, Color, ConeGeometry, CylinderGeometry, Group, SphereGeometry, TorusGeometry, Vector3 } from "three";
import { CYAN, YELLOW, cable, colorOf, limb, octagonBase, type Framing, type Kit, type Point } from "@/lib/diorama-kit";
import { figure } from "@/lib/diorama-figure";
import { bollard, floor } from "@/lib/diorama-props";

/**
 * Colata (P377): the Fucina's founder, turned to molten bronze, pours across the harbour cobbles
 * as a wave from the chest down, stern bald head and scraps of his leather apron still on him;
 * his right arm has run out into a whip that coils round a guardian's round shield and drags
 * him off his feet. He can't hide and doesn't feel a thing: behind him lies the trail he left,
 * hardening dark as it cools, and the lamp post he brushed past, bent and glowing.
 */
export function colata(kit: Kit): Framing {
  const { add, box, cylinder, ball, decorate, tick } = kit;
  const MOLTEN = 0xff8a00;
  const BRONZE = 0xd8782a;
  const COOLED = 0x5a3a2a;
  const LEATHER = 0x4a3024;
  const STEEL = 0x3a4a6a;
  const F = octagonBase(kit, 0x1f1d28);
  const G = floor(kit, F, 0.06, 0x343448, 0x24242f, 0.3);

  // The quay's edge at the back: a kerb, bollards, and the lamp post he bent on his way.
  box(3.6, 0.12, 0.35, 0x5d6680, 0.2, G, -1.85, { delay: 0.1, rotation: [0, -0.2, 0] });
  bollard(kit, 0.9, -1.75, G + 0.12, 0.15);
  bollard(kit, -0.3, -1.95, G + 0.12, 0.18);
  const bend: Point = [-1.55, G + 1.0, -0.55];
  cylinder(0.05, 0.06, 1.0, 0x23222b, bend[0], G, bend[2], { delay: 0.2 }, 8);
  limb(kit, bend, [bend[0] + 0.55, G + 0.75, bend[2] + 0.45], 0.05, 0.04, 0x23222b, { delay: 0.24 });
  ball(0.08, MOLTEN, bend[0], bend[1] - 0.08, bend[2], { delay: 0.26, flat: true });
  box(0.14, 0.12, 0.14, YELLOW, bend[0] + 0.58, G + 0.6, bend[2] + 0.48, { delay: 0.28, flat: true, rotation: [0.5, 0, 0.6] });

  // The trail he poured: dark and hard far back, still glowing near him.
  const trail: [number, number, number][] = [
    [-1.95, 0.85, 0.3],
    [-1.7, 0.55, 0.34],
    [-1.4, 0.28, 0.38],
  ];
  trail.forEach(([x, z, r], k) => {
    const crust = add(new SphereGeometry(r, 16, 8).scale(1.3, 0.22, 0.9), k === 2 ? 0x8a4a22 : k ? COOLED : 0x3a2a24, x, G, z, { delay: 0.3 + k * 0.04, rotation: [0, 0.8, 0] });
    if (k) decorate(crust, new BoxGeometry(r * 0.9, 0.02, 0.025), MOLTEN, [[0, r * 0.21, 0, 0], [r * 0.3, r * 0.19, r * 0.3, 0]]);
  });

  // The guardian, braced and leaning back, his round shield caught in the whip.
  const GF = -1.8;
  const guard = figure(kit, {
    x: 1.15,
    z: 0.05,
    y: G,
    facing: GF,
    height: 2.35,
    build: "broad",
    skin: 0xd8a888,
    face: { mouth: "open", brows: "angry" },
    headwear: { kind: "helmet", color: STEEL, accent: CYAN },
    top: { kind: "armor", color: STEEL, accent: 0x2a3550 },
    bottom: { kind: "trousers", color: 0x23283a },
    shoes: 0x1c1a20,
    arms: [[-0.35, 1.3, 0.55], [0.15, 1.45, 0.6]],
    legs: "stride",
    delay: 0.5,
  });
  // The shield on his arms, the whip's coils round it; then he and it lean back as one.
  const C = guard.at(0.05, 1.5, 0.85);
  const shield = add(new CylinderGeometry(0.42, 0.42, 0.06, 24).rotateX(Math.PI / 2), 0x8a93a3, C[0], C[1] - 0.42, C[2], { delay: 0.9, rotation: [0, GF, 0] });
  decorate(shield, new TorusGeometry(0.36, 0.03, 6, 24), CYAN, [[0, 0.42, 0.035]]);
  decorate(shield, new SphereGeometry(0.08, 10, 6), 0x5d6680, [[0, 0.42, 0.04]]);
  const coils = [-0.45, 0.35].map((tilt, k) =>
    add(new TorusGeometry(0.45, 0.05, 8, 28).scale(0.2, 1, 1).rotateX(tilt).rotateY(GF - Math.PI / 2), k ? YELLOW : MOLTEN, C[0], C[1] - 0.45 * Math.cos(tilt) - 0.05, C[2], { delay: 1.45 + k * 0.05, flat: true }),
  );
  const feet = guard.at(0, 0, -0.25);
  const lean = new Group();
  lean.position.set(...feet);
  guard.parts[0].parent?.add(lean);
  [...guard.parts, shield, ...coils].forEach((part) => {
    part.position.sub(lean.position);
    lean.add(part);
  });
  lean.quaternion.setFromAxisAngle(new Vector3(Math.cos(GF), 0, -Math.sin(GF)), -0.28);
  const grip = new Vector3(C[0], C[1] + 0.4, C[2]).sub(lean.position).applyQuaternion(lean.quaternion).add(lean.position);

  // Colata: the top half of a stern bronze man on a wave of molten metal.
  const FACING = 0.75;
  const founder = figure(kit, {
    x: -0.75,
    z: -0.2,
    y: G + 0.25,
    facing: FACING,
    height: 2.45,
    build: "heavy",
    skin: 0xe08838,
    hair: { style: "bald", color: 0x5a2410 },
    face: { mouth: "frown", brows: "angry", eyes: YELLOW, glow: true },
    top: { kind: "apron", color: BRONZE, accent: LEATHER, sleeves: "long" },
    arms: [[-0.85, 1.75, 0.5], [0.6, 1.25, 0.3]],
    delay: 0.9,
  });
  // His legs are the wave; his right forearm is the whip.
  const head = founder.parts.indexOf(founder.headPart);
  founder.parts.forEach((part, i) => (part.visible = i > 6 && !(i >= head - 9 && i <= head - 7)));
  const waist = founder.at(0, 1.08 * (2.45 / 2.4), 0);
  // The wave: a column under him on a spreading pool, and a crest curling over behind his back.
  const ahead: Point = [Math.sin(FACING), 0, Math.cos(FACING)];
  const wave = [
    add(new CylinderGeometry(0.4, 0.55, waist[1] - G, 18), MOLTEN, waist[0], G, waist[2], { delay: 0.7, flat: true }),
    add(new SphereGeometry(1.0, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2).scale(0.8, 0.3, 1.35), BRONZE, waist[0] + ahead[0] * 0.25, G, waist[2] + ahead[2] * 0.25, { delay: 0.65, rotation: [0, FACING, 0] }),
  ];
  const crest = add(new TorusGeometry(0.55, 0.17, 10, 20, Math.PI * 1.1).rotateY(Math.PI / 2), MOLTEN, waist[0] - ahead[0] * 0.55, G + 0.15, waist[2] - ahead[2] * 0.55, { delay: 0.75, flat: true });
  crest.rotation.order = "YXZ";
  crest.rotation.set(0, FACING, 0.25);
  [
    [0.35, 0.35, 0.2, 0.18],
    [-0.3, 0.6, 0.1, 0.16],
    [0.1, 0.25, -0.38, 0.2],
  ].forEach(([dx, y, dz, r], k) => ball(r, k % 2 ? YELLOW : MOLTEN, waist[0] + dx, G + y, waist[2] + dz, { delay: 0.78 + k * 0.03, flat: true }));
  // Glowing runnels down his bronze chest and arms.
  decorate(founder.parts[7], new BoxGeometry(0.035, 0.32, 0.02), YELLOW, [
    [-0.33, 0.45, 0.22, 0.1],
    [0.36, 0.3, 0.2, -0.15],
    [-0.2, 0.62, 0.3, 0.05],
  ]);
  const tongues = [0.2, 0.9, 1.6, 2.6, 3.6, 4.6].map((a, k) => {
    const base: Point = [waist[0] + Math.sin(a + FACING) * 0.62, G + 0.05, waist[2] + Math.cos(a + FACING) * 0.62];
    return add(new ConeGeometry(0.12, 0.45 + (k % 2) * 0.2, 8), k % 2 ? MOLTEN : YELLOW, ...base, { delay: 0.8 + k * 0.03, flat: true, rotation: [Math.cos(a + FACING) * 0.5, 0, -Math.sin(a + FACING) * 0.5] });
  });
  // The whip: from his elbow out over the cobbles and twice round the shield.
  const elbow = founder.elbows[0];
  const whip = cable(kit, [elbow, [elbow[0] + 0.45, elbow[1] + 0.3, elbow[2] + 0.3], [grip.x - 0.4, grip.y + 0.25, grip.z - 0.3], [grip.x, grip.y, grip.z]], 0.07, MOLTEN, 1.3);
  const drips = [0, 1, 2, 3].map((k) => ball(0.04, MOLTEN, grip.x - 0.25 + k * 0.12, grip.y, grip.z - 0.1 + k * 0.05, { delay: 1.6, flat: true, noInk: true }));

  const hot = new Color(YELLOW);
  const warm = new Color(MOLTEN);
  tick((t) => {
    // The metal throbs between orange and yellow, drops fall from the coils, the guardian strains.
    const beat = (Math.sin(t * 3) + 1) / 2;
    colorOf(wave[0]).lerpColors(warm, hot, beat * 0.6);
    colorOf(crest).lerpColors(hot, warm, beat);
    colorOf(whip).lerpColors(warm, hot, 1 - beat * 0.6);
    tongues.forEach((tongue, k) => (tongue.children[0].scale.y = 0.85 + 0.2 * Math.sin(t * 4 + k)));
    drips.forEach((drip, k) => (drip.position.y = grip.y - 0.3 - ((t * 0.8 + k * 0.25) % 1) * (grip.y - 0.3 - G)));
    coils.forEach((coil, k) => colorOf(coil).lerpColors(k ? hot : warm, k ? warm : hot, beat));
  });

  return { width: 4.9, height: 4.4, lookY: 1.4 };
}
