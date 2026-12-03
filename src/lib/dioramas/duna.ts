import { BoxGeometry, ConeGeometry, CylinderGeometry, ExtrudeGeometry, Shape, SphereGeometry, TorusGeometry } from "three";
import { CYAN, MAGENTA, YELLOW, cable, limb, octagonBase, type Framing, type Kit, type Point } from "@/lib/diorama-kit";
import { figure } from "@/lib/diorama-figure";
import { crate, floor } from "@/lib/diorama-props";

/**
 * Duna (P373): the lido's lifeguard rises from her beach as a tower of sand from the waist down,
 * curls blowing, in her red-and-white rash suit; her left arm turns to sand and reaches across
 * the shore as a huge hand that grips the smugglers' boat by the gunwale and tips it. The lido is
 * closed: umbrellas furled, a red flag on the yellow lifeguard tower. Gadgets are not her thing:
 * the rescue jet ski lies beached on its side, smoking.
 */
export function duna(kit: Kit): Framing {
  const { add, box, cylinder, ball, decorate, tick } = kit;
  const SAND = 0xe0c88f;
  const SAND_DARK = 0xb89a62;
  const SEA = 0x0e3a4e;
  const FOAM = 0xcfeef7;
  const RED = 0xd8283a;
  const WHITE = 0xf2efe8;
  const F = octagonBase(kit, SAND_DARK);
  const G = floor(kit, F, 0.06, SAND, SAND_DARK, 0);

  // The sea over the front right of the base, edged with a line of foam.
  const shore: [number, number][] = [
    [-0.95, 2.28], [-0.4, 1.55], [0.3, 1.15], [0.8, 0.55], [1.5, 0.2], [2.28, -0.75],
  ];
  const sea = new Shape();
  sea.moveTo(shore[0][0], -shore[0][1]);
  shore.slice(1).forEach(([x, z]) => sea.lineTo(x, -z));
  [[2.3, 0.95], [0.95, 2.3], [-0.95, 2.3]].forEach(([x, z]) => sea.lineTo(x, -z));
  sea.closePath();
  add(new ExtrudeGeometry(sea, { depth: 0.02, bevelEnabled: false }).rotateX(-Math.PI / 2), SEA, 0, G, 0, { delay: 0.08, flat: true, noInk: true });
  cable(kit, shore.map(([x, z]) => [x, G + 0.02, z] as Point), 0.025, FOAM, 0.12);

  // The closed lido: the yellow lifeguard tower with a red flag, furled umbrellas, stacked sunbeds.
  const TX = -1.35;
  const TZ = -1.05;
  [-1, 1].forEach((sx) => [-1, 1].forEach((sz) => box(0.06, 1.3, 0.06, YELLOW, TX + sx * 0.25, G, TZ + sz * 0.22, { delay: 0.2, rotation: [sz * -0.08, 0, sx * 0.08] })));
  box(0.62, 0.06, 0.55, YELLOW, TX, G + 1.3, TZ, { delay: 0.26 });
  box(0.5, 0.42, 0.06, WHITE, TX, G + 1.36, TZ - 0.24, { delay: 0.28 });
  [0.4, 0.8].forEach((y) => box(0.55, 0.05, 0.05, YELLOW, TX, G + y, TZ + 0.24, { delay: 0.3, noInk: true }));
  cylinder(0.02, 0.02, 0.9, 0x23222b, TX + 0.22, G + 1.36, TZ - 0.2, { delay: 0.32 }, 6);
  const flag = box(0.34, 0.22, 0.02, RED, TX + 0.22, G + 2.0, TZ - 0.2, { delay: 0.36 });
  flag.children.forEach((mesh) => mesh.position.setX(0.17));
  [0, 1, 2].forEach((k) => {
    const x = 0.05 + k * 0.32;
    cylinder(0.02, 0.02, 1.5, 0x23222b, x, G, -1.75 + k * 0.08, { delay: 0.3 + k * 0.04, rotation: [0.12, 0, 0.1 - k * 0.1] }, 6);
    add(new ConeGeometry(0.14, 0.9, 8), k % 2 ? MAGENTA : CYAN, x + (k - 1) * 0.055, G + 0.55, -1.68 + k * 0.08, { delay: 0.34 + k * 0.04, rotation: [0.12, 0, 0.1 - k * 0.1] });
  });
  [0, 1, 2].forEach((k) => {
    const bed = box(0.5, 0.05, 1.0, WHITE, 1.25, G + 0.12 + k * 0.09, -1.0, { delay: 0.4 + k * 0.04, rotation: [0, 0.55 + k * 0.05, 0] });
    decorate(bed, new BoxGeometry(0.5, 0.06, 0.06), CYAN, [[0, 0.0, -0.3], [0, 0.0, 0.2]]);
  });
  box(0.48, 0.12, 0.08, 0x9aa0ab, 1.25, G, -1.0, { delay: 0.38, rotation: [0, 0.55, 0], noInk: true });

  // The rescue jet ski she cannot drive, beached on its side and smoking.
  const ski = add(new SphereGeometry(0.3, 14, 10).scale(1.7, 0.55, 0.85), WHITE, -1.45, G - 0.02, 0.85, { delay: 0.45, rotation: [0.5, 0.7, 0] });
  decorate(ski, new SphereGeometry(0.31, 14, 6, 0, Math.PI * 2, Math.PI * 0.6, Math.PI * 0.4).scale(1.7, 0.6, 0.86), RED, [[0, 0.16, 0]]);
  decorate(ski, new BoxGeometry(0.4, 0.1, 0.18), 0x23222b, [[-0.08, 0.34, 0]]);
  decorate(ski, new BoxGeometry(0.05, 0.05, 0.4), 0x23222b, [[0.25, 0.42, 0]]);
  const smoke = [0, 1, 2].map((k) => ball(0.08 + k * 0.03, 0x6a6e7a, -1.5, G + 0.45 + k * 0.25, 0.75, { delay: 0.5 + k * 0.05, noInk: true }));

  // The smugglers' boat, tipped towards her, crates sliding to the rail.
  const BX = 1.35;
  const BZ = 0.95;
  const hull = new Shape();
  hull.moveTo(-0.65, -0.3);
  hull.quadraticCurveTo(0.2, -0.38, 0.75, 0);
  hull.quadraticCurveTo(0.2, 0.38, -0.65, 0.3);
  hull.closePath();
  const boat = add(new ExtrudeGeometry(hull, { depth: 0.34, bevelEnabled: false }).rotateX(-Math.PI / 2), 0x2a3a5a, BX, G - 0.08, BZ, { delay: 0.5, rotation: [0.32, 0.75, 0] });
  decorate(boat, new ExtrudeGeometry(hull, { depth: 0.04, bevelEnabled: false }).rotateX(-Math.PI / 2).scale(1.03, 1, 1.05), CYAN, [[0, 0.22, 0]]);
  decorate(boat, new ExtrudeGeometry(hull, { depth: 0.02, bevelEnabled: false }).rotateX(-Math.PI / 2).scale(0.9, 1, 0.84), 0x5e4a3a, [[0, 0.335, 0]]);
  const cargo = [crate(kit, BX + 0.05, BZ + 0.12, G + 0.2, 0.6, 0.26, 0x6b5442, 0.6), crate(kit, BX - 0.25, BZ - 0.05, G + 0.18, 0.62, 0.24, 0x5e4a3a, 0.9)];

  // Duna: the top half of a lifeguard on a tower of sand.
  const lifeguard = figure(kit, {
    x: -0.35,
    z: 0.0,
    y: G + 0.75,
    facing: 0.5,
    height: 2.4,
    skin: 0xe8b890,
    hair: { style: "curly", color: 0xf0d080 },
    face: { mouth: "neutral", brows: "angry", marks: 0xb06a40 },
    top: { kind: "shirt", color: RED },
    bottom: { kind: "trousers", color: SAND },
    arms: [[-0.65, 1.15, 0.35], [0.7, 1.75, 0.35]],
    delay: 0.9,
  });
  const head = lifeguard.parts.indexOf(lifeguard.headPart);
  lifeguard.parts.forEach((part, i) => (part.visible = i > 6 && !(i >= head - 4 && i <= head - 2)));
  decorate(lifeguard.parts[7], new BoxGeometry(0.1, 0.72, 0.02), WHITE, [
    [-0.27, 0.36, 0.17, 0.08],
    [0.27, 0.36, 0.17, -0.08],
  ]);
  // The sand: a tower from the beach to her waist, lumps round it, a skirt of sand on the ground.
  const waist = G + 0.75 + 1.08;
  add(new CylinderGeometry(0.3, 0.75, waist - G, 18), SAND, -0.35, G, 0.0, { delay: 0.7 });
  add(new SphereGeometry(1.0, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.35, 1), SAND_DARK, -0.35, G, 0.0, { delay: 0.65 });
  [
    [0.4, 0.5, 0.25, 0.22],
    [-0.35, 0.8, 0.2, 0.2],
    [0.1, 1.2, -0.25, 0.18],
    [-0.15, 0.3, 0.45, 0.25],
  ].forEach(([dx, y, dz, r], k) => ball(r, k % 2 ? SAND_DARK : SAND, -0.35 + dx, G + y, dz, { delay: 0.75 + k * 0.03 }));
  const swirls = [0, 1].map((k) =>
    add(new TorusGeometry(0.66 - k * 0.2, 0.035, 6, 30, Math.PI * 1.3).rotateX(Math.PI / 2).rotateZ(0.2), SAND_DARK, -0.35, G + 0.35 + k * 0.6, 0.0, { delay: 0.85 + k * 0.05, rotation: [0, k * 2, 0] }),
  );

  // Her left arm turns to sand from the elbow and reaches down to the boat as a huge hand.
  const elbow = lifeguard.elbows[1];
  const grip: Point = [BX - 0.2, G + 0.52, BZ - 0.32];
  cable(kit, [elbow, [elbow[0] + 0.45, elbow[1] - 0.05, elbow[2] + 0.35], [grip[0] - 0.15, grip[1] + 0.35, grip[2] - 0.1], grip], 0.13, SAND, 1.3);
  ball(0.24, SAND, grip[0], grip[1] - 0.2, grip[2], { delay: 1.45 });
  const fingers = [-0.16, -0.05, 0.06, 0.17].map((d, k) => {
    const from: Point = [grip[0] + d, grip[1] + 0.05, grip[2] + 0.12];
    const to: Point = [from[0] + 0.05, from[1] - 0.28, from[2] + 0.32];
    return limb(kit, from, to, 0.07, 0.055, k % 2 ? SAND_DARK : SAND, { delay: 1.5 + k * 0.03 });
  });
  void fingers;
  const grains = [0, 1, 2, 3, 4].map((k) => ball(0.03, SAND_DARK, grip[0] - 0.4 + k * 0.12, grip[1], grip[2] - 0.1 + k * 0.03, { delay: 1.6, noInk: true }));

  const cargoRest = cargo.map((part) => part.position.y);
  const smokeRest = smoke.map((part) => part.position.y);
  tick((t) => {
    // The boat rocks in her grip, sand trickles from her arm, the jet ski smokes, the flag flaps.
    boat.rotation.x = 0.32 + Math.sin(t * 2.2) * 0.04;
    cargo.forEach((part, k) => (part.position.y = cargoRest[k] + Math.sin(t * 2.2) * 0.03));
    grains.forEach((grain, k) => {
      const s = (t * 0.7 + k * 0.21) % 1;
      grain.position.y = grip[1] + 0.25 - s * (grip[1] + 0.2 - G);
    });
    smoke.forEach((puff, k) => {
      const s = (t * 0.35 + k / 3) % 1;
      puff.position.y = smokeRest[0] + s * 0.8;
      puff.position.x = -1.5 + s * 0.2;
    });
    flag.rotation.y = Math.sin(t * 3) * 0.25;
    swirls.forEach((swirl, k) => (swirl.rotation.y = k * 2 + t * (k ? -0.8 : 0.6)));
  });

  return { width: 4.9, height: 4.6, lookY: 1.7 };
}
