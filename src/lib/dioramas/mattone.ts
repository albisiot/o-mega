import { BoxGeometry, ConeGeometry, ExtrudeGeometry, Quaternion, Shape, TetrahedronGeometry, TorusGeometry, Vector3 } from "three";
import { CYAN, INK, MAGENTA, YELLOW, aim, cable, limb, octagonBase, type Framing, type Kit, type Point } from "@/lib/diorama-kit";
import { figure } from "@/lib/diorama-figure";
import { floor, rubble } from "@/lib/diorama-props";

/**
 * Mattone (P405): on a demolition site in the Fosse, under a half-pulled-down tenement, the
 * father of the Ruocco, grey curls and a thick grey moustache, dusty denim jacket buttoned up,
 * grabs the rusty steel beam hanging from the crane and drags it down one-handed: his arm has
 * turned to steel from the fist to the shoulder, a shine runs up it and shards whirl round it,
 * and the steel is already creeping onto his collar and cheek. The price: slow as he is, a snail
 * on the rubble at his boots is winning the race.
 */
export function mattone(kit: Kit): Framing {
  const { add, box, cylinder, ball, decorate, tick, motes } = kit;
  const BRICK = 0x8a4a3a;
  const STEEL = 0xaab6c4;
  const RUST = 0x6a4a3e;
  const F = octagonBase(kit, 0x1e1c22);
  const G = floor(kit, F, 0.06, 0x3a3640, 0x28242c, 0.55);

  // The tenement, half pulled down: brick stubs of falling height, a floor slab sticking out.
  [
    [-1.35, 0.7, 2.6],
    [-0.7, 0.6, 1.9],
    [-0.15, 0.5, 1.2],
    [0.3, 0.4, 0.6],
  ].forEach(([x, w, h], i) => {
    const part = box(w, h, 0.22, i % 2 ? BRICK : 0x7a4234, x, G, -1.45, { delay: 0.1 + i * 0.04 });
    const joints: Point[] = [];
    for (let y = 0.2; y < h; y += 0.2) joints.push([0, y, 0.111]);
    decorate(part, new BoxGeometry(w, 0.012, 0.01), 0x5a2e26, joints);
    if (h > 1.5) decorate(part, new BoxGeometry(0.26, 0.4, 0.012), 0x141a26, [[0, h - 0.75, 0.115]]);
  });
  box(1.3, 0.08, 0.55, 0x6a6470, -1.0, G + 1.85, -1.1, { delay: 0.3, rotation: [0, 0, -0.06] });
  [-0.55, -0.45, -0.38].forEach((x, i) => cylinder(0.012, 0.012, 0.35, 0x8a5a40, x, G + 1.83, -1.0 + i * 0.12, { delay: 0.34, rotation: [0.3, 0, -1.2 + i * 0.3], noInk: true }, 5));
  rubble(kit, -0.55, -0.85, G, 0.35, 7, 0.45, 0x7a4234);
  rubble(kit, 0.75, -0.55, G, 0.4, 5, 0.35, 0x5a5462);

  // The crane: a mast at the back, a jib reaching over him, the hook and its chains.
  const mast = box(0.16, 3.9, 0.16, YELLOW, 1.5, G, -1.15, { delay: 0.2 });
  decorate(
    mast,
    new BoxGeometry(0.012, 0.22, 0.012),
    INK,
    Array.from({ length: 12 }, (_, k) => [0, 0.25 + k * 0.3, 0.085, k % 2 ? 0.7 : -0.7] as [number, number, number, number]),
  );
  const jibFrom: Point = [1.6, G + 3.85, -1.28];
  const jibTo: Point = [-0.05, G + 3.85, 0.75];
  const jib = aim(jibFrom, jibTo);
  box(0.12, jib.length, 0.12, YELLOW, ...jibFrom, { delay: 0.3, rotation: jib.rotation });
  box(0.34, 0.3, 0.3, 0x3a3e4c, 1.5, G + 3.6, -1.15, { delay: 0.32 });
  const hook: Point = [0.38, G + 3.35, 0.3];
  box(0.012, 0.42, 0.012, INK, hook[0], hook[1] + 0.08, hook[2], { delay: 0.36, noInk: true });
  box(0.14, 0.14, 0.1, 0x3a3e4c, hook[0], hook[1] - 0.06, hook[2], { delay: 0.38 });

  // The beam: an I-section from his fist up to its far end, slung from the hook.
  const near = new Vector3(-0.6, G + 2.62, 0.58);
  const far = new Vector3(1.3, G + 3.0, 0.1);
  const section = new Shape();
  [
    [-0.1, -0.12],
    [0.1, -0.12],
    [0.1, -0.08],
    [0.025, -0.08],
    [0.025, 0.08],
    [0.1, 0.08],
    [0.1, 0.12],
    [-0.1, 0.12],
    [-0.1, 0.08],
    [-0.025, 0.08],
    [-0.025, -0.08],
    [-0.1, -0.08],
  ].forEach(([x, y], i) => (i ? section.lineTo(x, y) : section.moveTo(x, y)));
  const span = far.clone().sub(near);
  const beam = new ExtrudeGeometry(section, { depth: span.length(), bevelEnabled: false }).translate(0, 0, -span.length() / 2);
  beam.applyQuaternion(new Quaternion().setFromUnitVectors(new Vector3(0, 0, 1), span.clone().normalize()));
  beam.computeBoundingBox();
  const centre = near.clone().lerp(far, 0.5);
  add(beam, RUST, centre.x, centre.y + (beam.boundingBox?.min.y ?? 0), centre.z, { delay: 0.5 });
  [0.3, 0.75].forEach((s, i) => {
    const p = near.clone().lerp(far, s);
    cable(kit, [[hook[0], hook[1] - 0.06, hook[2]], [(hook[0] + p.x) / 2, (hook[1] + p.y) / 2, (hook[2] + p.z) / 2], [p.x, p.y + 0.12, p.z]], 0.014, 0x4a4f5c, 0.55 + i * 0.03);
  });

  // Mattone, hauling it down.
  const man = figure(kit, {
    x: -0.2,
    z: 0.35,
    y: G,
    facing: 0.3,
    height: 2.45,
    build: "broad",
    skin: 0xc08a62,
    hair: { style: "curly", color: 0xb8b8bc },
    face: { mouth: "frown", brows: "angry", beard: "moustache", beardColor: 0xc8c8cc },
    top: { kind: "jacket", color: 0x3a5a86, accent: 0x2c4468 },
    bottom: { kind: "trousers", color: 0x3a3428 },
    shoes: 0x3a2c22,
    arms: [
      [-0.45, 2.48, 0.1],
      [0.62, 1.0, 0.18],
    ],
    legs: "wide",
    delay: 0.8,
  });
  const u = 2.45 / 2.4;
  decorate(man.headPart, new BoxGeometry(0.2, 0.06, 0.05), 0xc8c8cc, [[0, 0.17 * u, 0.2 * u]]);
  // The right arm in steel, a shine running up it; steel creeping onto collar and cheek.
  const shoulder = man.at(-0.5 * u, 1.72 * u, 0);
  const [elbow] = man.elbows;
  const [hand] = man.hands;
  ball(0.21, STEEL, shoulder[0], shoulder[1] - 0.21, shoulder[2], { delay: 1.3 });
  const upper = limb(kit, shoulder, elbow, 0.17, 0.16, STEEL, { delay: 1.32 });
  const fore = limb(kit, elbow, hand, 0.15, 0.13, STEEL, { delay: 1.34 });
  [upper, fore].forEach((part) => decorate(part, new BoxGeometry(0.03, 0.3, 0.01), 0xf4fbff, [[0.07, 0.2, 0.12, 0.1]]));
  ball(0.14, STEEL, hand[0], hand[1] - 0.12, hand[2], { delay: 1.36 });
  [
    [-0.32, 1.62, 0.26],
    [-0.2, 1.72, 0.24],
    [-0.36, 1.45, 0.3],
  ].forEach(([x, y, z], i) => box(0.12, 0.1, 0.04, STEEL, ...man.at(x * u, y * u, z * u), { delay: 1.4 + i * 0.02, rotation: [0, 0.3, 0.4 * i] }));
  decorate(man.headPart, new BoxGeometry(0.06, 0.1, 0.02), STEEL, [[-0.15 * u, 0.2 * u, 0.12 * u, 0.2]]);
  const shine = add(new TorusGeometry(0.17, 0.02, 6, 20).rotateX(Math.PI / 2), CYAN, ...hand, { delay: 1.6, flat: true, noInk: true });
  const shards = Array.from({ length: 7 }, (_, k) =>
    add(new TetrahedronGeometry(0.045 + (k % 3) * 0.015), k % 2 ? MAGENTA : 0xdfe8f2, ...hand, { delay: 1.6 + k * 0.03, flat: true, noInk: true }),
  );
  motes(10, 0xb8a89a, 0.025, [-1.2, G + 0.1, -0.8], [0.8, G + 2.2, 0.6], 0.8);

  // The snail on a stone by his boot, overtaking him.
  ball(0.12, 0x5a5462, 0.55, G - 0.04, 1.0, { delay: 1.0 });
  const shell = add(new TorusGeometry(0.05, 0.03, 8, 14), 0xc08a50, 0.5, G + 0.18, 1.0, { delay: 1.1 });
  const foot = box(0.16, 0.04, 0.05, 0x8a9a7a, 0.52, G + 0.17, 1.0, { delay: 1.1 });
  decorate(foot, new ConeGeometry(0.008, 0.07, 4), 0x8a9a7a, [
    [0.08, 0.06, 0.015, -0.4],
    [0.08, 0.06, -0.015, -0.4],
  ]);

  const SPAN = 0.14;
  tick((t) => {
    // The shine runs from his fist up to his shoulder, again and again.
    const s = (t * 0.6) % 1;
    const [a, b] = s < 0.5 ? [hand, elbow] : [elbow, shoulder];
    const k = s < 0.5 ? s * 2 : s * 2 - 1;
    shine.position.set(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k);
    shine.rotation.set(...aim(a, b).rotation);
    shards.forEach((shard, i) => {
      const angle = t * 2.2 + i * 0.9;
      const p = elbow.map((v, j) => v + (hand[j] - v) * ((i % 4) / 3));
      shard.position.set(p[0] + Math.cos(angle) * 0.3, p[1] + Math.sin(angle * 1.3) * 0.15, p[2] + Math.sin(angle) * 0.3);
      shard.rotation.set(angle, angle * 1.7, 0);
    });
    const crawl = (t * 0.012) % SPAN;
    shell.position.x = 0.5 + crawl;
    foot.position.x = 0.52 + crawl;
  });

  return { width: 4.9, height: 4.7, lookY: 1.95 };
}
