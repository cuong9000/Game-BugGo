import * as T from "three";
import { gateLayout as layout, trailX } from "../public/house/gate-layout.js";
import { ball, box, disk, group, motionGroup, motionPivot, stick } from "./house-art.mjs";

const maple = 0xb77f50;
const goldOak = 0xe4af70;
const cream = 0xffebbd;
const sage = 0x98b877;
const timber = new T.MeshStandardMaterial({ name: "BugGO wood", color: 0xc99561, roughness: .72 });

const doorWood = timber.clone();
doorWood.name = "BugGO door wood";
const paintedWood = new T.MeshStandardMaterial({ name: "BugGO door wood", color: 0x7eaf9b, roughness: .76 });
const brass = new T.MeshStandardMaterial({
  name: "BugGO door brass", color: 0xf3bd6c, emissive: 0xffb957, emissiveIntensity: .09,
  roughness: .33, metalness: .17
});
const lightFrame = new T.MeshStandardMaterial({ color: 0xd1e4c1, roughness: .76 });

function solid(parent, geometry, material, x = 0, y = 0, z = 0) {
  const mesh = new T.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}

function extrude(parent, shape, depth, material, z, bevel = .045) {
  return solid(parent, new T.ExtrudeGeometry(shape, {
    depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 16
  }), material, 0, 0, z);
}

function arch(parent, inner, outer, depth, z, color) {
  const shape = new T.Shape();
  const [radiusX, radiusY] = outer;
  const [insideX, insideY] = inner;
  for (let i = 0; i <= 28; i++) {
    const angle = Math.PI * i / 28;
    const x = Math.cos(angle) * radiusX;
    const y = layout.spring + Math.sin(angle) * radiusY;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  for (let i = 28; i >= 0; i--) {
    const angle = Math.PI * i / 28;
    shape.lineTo(Math.cos(angle) * insideX, layout.spring + Math.sin(angle) * insideY);
  }
  shape.closePath();
  return extrude(parent, shape, depth, new T.MeshStandardMaterial({ color, roughness: .78 }), z);
}

function panelHeight(x) {
  return layout.spring + layout.rise * Math.sqrt(Math.max(0, 1 - (x / layout.opening) ** 2));
}

function makeDoorPanel(hingeX, centerEdge, outerEdge) {
  const panel = new T.Shape();
  panel.moveTo(outerEdge - hingeX, .155);
  panel.lineTo(centerEdge - hingeX, .155);
  for (let i = 0; i <= 19; i++) {
    const x = T.MathUtils.lerp(centerEdge, outerEdge, i / 19);
    panel.lineTo(x - hingeX, panelHeight(x) - .085);
  }
  panel.closePath();
  return panel;
}

function door(parent, side) {
  const hingeX = side * layout.opening;
  const hinge = group(parent, hingeX, 0, 0);
  hinge.name = side < 0 ? "welcome-door-left" : "welcome-door-right";
  hinge.userData.hinge = true;
  const centerEdge = side * .037;
  const outerEdge = hingeX + -side * .05;
  const panel = makeDoorPanel(hingeX, centerEdge, outerEdge);
  extrude(hinge, panel, .207, doorWood, -.105, .029);

  for (let i = 1; i < 6; i++) {
    const absoluteX = T.MathUtils.lerp(centerEdge, outerEdge, i / 6);
    const height = panelHeight(absoluteX) - .37;
    box(hinge, absoluteX - hingeX, .24 + height / 2, .111, .018, height, .026, 0xa57448);
  }
  const midpoint = (outerEdge + centerEdge) / 2 - hingeX;
  for (const y of [.55, 2.47]) {
    box(hinge, midpoint, y, .156, 1.88, .22, .117, goldOak);
    for (const dx of [-.76, .76]) {
      ball(hinge, midpoint + dx, y, .221, .045, .043, .027, 0x8d684c, true);
    }
  }
  addHandle(hinge, centerEdge - hingeX + side * .46, 0xc78748);
}

function addHandle(hinge, x, baseColor) {
  ball(hinge, x, 1.54, .163, .119, .119, .071, baseColor);
  ball(hinge, x, 1.54, .235, .083, .083, .075, 0xffc56b).material = brass;
}

function tree(parent, x, z, size) {
  const trunk = group(parent, x, 0, z, size);
  stick(trunk, [0, -.1, 0], [.08, 2.54, .02], .158, 0xa27a54);
  const leaves = motionPivot(trunk, "tree-sway", [0, 1.65, 0]);
  ball(leaves, .03, 2.8, -.09, .95, 1.08, .88, sage);
  ball(leaves, -.59, 2.39, .19, .67, .77, .66, 0xa8c587, true);
  ball(leaves, .59, 2.52, .22, .71, .79, .62, 0x8fac6a, true);
}

function garden(parent) {
  tree(parent, -4.29, -.97, 1.06);
  tree(parent, 4.30, -1.29, 1.14);
  for (const [x, z, w, tone] of [
    [-4.37, .82, .82, 0x9ebd73], [-3.63, .44, .59, sage], [-4.69, 1.18, .56, 0xb2c883],
    [4.23, .71, .82, 0x91b270], [4.63, 1.23, .61, sage], [3.7, .25, .54, 0xaac77d]
  ]) {
    ball(parent, x, w * .43, z, w, w * .64, w * .63, tone, true);
  }
  for (const [i, [x, z]] of [[-3.85, 1.85], [-3.4, 1.48], [-4.2, 1.21], [-2.68, .97],
    [2.69, .98], [3.43, 1.7], [4.1, 1.75], [3.87, 1.31], [4.36, 1.01]].entries()) {
    const bloom = group(parent, x, 0, z, i % 3 === 0 ? .88 : 1.07);
    const tint = [0xfff0c1, 0xf2a681, 0xe7c3e3][i % 3];
    stick(bloom, [0, 0, 0], [.023, .35, 0], .024, 0x78a34f);
    for (let j = 0; j < 5; j++) {
      const a = j * Math.PI * .4;
      ball(bloom, .023 + Math.sin(a) * .081, .357 + Math.cos(a) * .073, .042,
        .064, .061, .036, tint, true);
    }
    ball(bloom, .023, .357, .074, .052, .052, .028, 0xffc34b, true);
  }
}

function mascotEyes(parent, y, z, apart, size) {
  const eyes = motionGroup(parent, "blink", 0, y, z);
  for (const side of [-1, 1]) {
    const x = side * apart;
    ball(eyes, x, 0, 0, size, size * 1.09, size * .70, "eye");
    ball(eyes, x + .03, .013, size * .59, size * .61, size * .68, size * .36, "pupil");
    ball(eyes, x + .004, size * .28, size * .90, size * .171, size * .17, size * .082, "shine", true);
  }
}

function grin(g, y, z) {
  ball(g, .023, y, z, .119, .070, .039, "mouth");
  ball(g, .029, y - .027, z + .029, .055, .028, .018, "coral", true);
}

function ladybug(parent) {
  const bug = motionGroup(parent, "breathe", -3.06, .018, 1.18, .69);
  bug.userData.fabric = true;
  bug.rotation.y = .23;
  ball(bug, -.107, .503, -.164, .455, .404, .476, 0xd87850);
  ball(bug, -.139, .636, -.262, .442, .347, .448, 0xf29869);
  for (const [x, y, z, r] of [[-.44, .654, .018, .113], [-.35, .847, -.089, .098],
    [.109, .837, -.087, .083], [-.508, .521, -.212, .082]]) {
    ball(bug, x, y, z, r, r * .83, .052, 0x8d4d3b, true);
  }
  ball(bug, .042, .64, .272, .293, .307, .261, 0x995d49);
  for (const side of [-1, 1]) {
    stick(bug, [side * .21, .39, .12], [side * .37, .205, .25], .042, 0x8e5746, true);
    ball(bug, side * .237, .112, .199, .105, .083, .113, 0x8e5746);
    stick(bug, [side * .115, .854, .252], [side * .214, 1.035, .277], .031, 0x8e5746, true);
    ball(bug, side * .224, 1.043, .278, .057, .054, .053, 0xb07154, true);
  }
  mascotEyes(bug, .701, .465, .114, .119);
  grin(bug, .532, .507);
}

function caterpillar(parent) {
  const worm = motionGroup(parent, "breathe", 3.07, .021, 1.23, .735);
  worm.userData.fabric = true;
  worm.rotation.y = -.25;
  for (const [x, y, z, r, shade] of [
    [.57, .224, -.29, .205, 0x9bbc5d], [.335, .27, -.196, .253, 0x9fca65],
    [.091, .318, -.12, .288, 0xa8ce66], [-.08, .416, .056, .284, 0xa8d679]
  ]) {
    ball(worm, x, y, z, r, r * .94, r, shade);
    ball(worm, x, .083, z + .143, .089, .073, .116, 0x83a650, true);
  }
  ball(worm, -.189, .587, .16, .318, .314, .287, 0xb7db79);
  const face = group(worm, -.181, 0, .078);
  mascotEyes(face, .629, .299, .117, .125);
  grin(face, .492, .338);
  for (const side of [-1, 1]) {
    const x = -.187 + side * .137;
    stick(worm, [x, .823, .188], [x + side * .089, 1.012, .181], .031, 0x87ab51, true);
    ball(worm, x + side * .097, 1.028, .181, .065, .067, .061, 0xe1c661, true);
  }
}

export function buildWelcomeGate(gate) {
  for (const side of [-1, 1]) {
    const x = side * 2.36;
    box(gate, x, .177, -.015, .76, .34, .82, 0xc4ad81);
    box(gate, x, 1.575, -.03, .59, 2.65, .66, maple).material = timber;
    box(gate, x, 2.73, -.027, .68, .23, .73, goldOak);
    box(gate, x, .58, -.004, .65, .17, .73, goldOak);
    for (const y of [.76, 2.27]) {
      ball(gate, x - side * .065, y, .313, .062, .060, .036, 0x936d4d, true);
    }
    door(gate, side);
  }
  arch(gate, [2.035, .989], [2.65, 1.355], .62, -.337, 0xc78956);
  arch(gate, [2.52, 1.27], [2.77, 1.51], .75, -.401, sage);
  arch(gate, [2.071, 1.018], [2.17, 1.115], .071, .312, goldOak);
  box(gate, 0, layout.signHeight, .399, 2.89, .86, .309, 0x9f744e);
  box(gate, 0, layout.signHeight, .523, 2.67, .681, .095, 0xf6d496);
  for (const x of [-1.196, 1.196]) ball(gate, x, layout.signHeight, .583, .041, .039, .024, maple, true);
}

export function buildWelcomeDecor(gate) {
  box(gate, 0, .063, .14, 4.78, .108, .76, 0xe7cf9d);
  for (const [x, z] of [[-3.55, 1.23], [3.65, 1.15], [-2.51, 1.73], [2.84, 1.98]]) {
    ball(gate, x, .074, z, .245, .138, .178, cream, true);
  }
  garden(gate);
  ladybug(gate);
  caterpillar(gate);
}

function gardenDoor(gate, side) {
  const hingeX = side * layout.opening;
  const hinge = group(gate, hingeX, 0, 0);
  hinge.name = side < 0 ? "garden-door-left" : "garden-door-right";
  hinge.userData.hinge = true;
  const center = side * .033;
  const outer = hingeX - side * .052;
  const mid = (center + outer) / 2 - hingeX;
  const panel = makeDoorPanel(hingeX, center, outer);
  const windowY = 2.46;
  const aperture = new T.Path();
  aperture.absellipse(mid, windowY, .43, .54, 0, Math.PI * 2, true);
  panel.holes.push(aperture);
  extrude(hinge, panel, .203, paintedWood, -.105, .028);

  for (const dx of [-.67, -.55, .55, .67]) {
    box(hinge, mid + dx, 1.48, .125, .019, 2.52, .025, 0x659586);
  }
  box(hinge, mid, .73, .123, 1.30, .81, .045, 0x9ac6ad);
  box(hinge, mid, .73, .153, 1.09, .621, .036, 0x81afa0);
  box(hinge, mid, .294, .144, 1.83, .143, .103, 0xadd0b5);

  const windowTrim = new T.Shape();
  windowTrim.absellipse(mid, windowY, .516, .633, 0, Math.PI * 2);
  windowTrim.holes.push(aperture);
  extrude(hinge, windowTrim, .08, lightFrame, .104, .025);
  for (const dx of [-.17, .17]) {
    const height = .54 * 2 * Math.sqrt(1 - (dx / .43) ** 2);
    box(hinge, mid + dx, windowY, .099, .071, height, .079, 0x9bc8b1);
  }
  box(hinge, mid, windowY, .111, .839, .076, .085, 0x9bc8b1);

  for (const y of [.47, 2.94]) {
    box(hinge, outer - hingeX - side * .09, y, .17, .216, .121, .107, 0xb59663);
    ball(hinge, outer - hingeX - side * .12, y, .229, .039, .038, .023, 0xe3bf7f, true);
  }
  addHandle(hinge, center - hingeX + side * .46, 0xbf9861);
}

export function buildGardenGate(gate) {
  for (const side of [-1, 1]) {
    const x = side * 2.36;
    box(gate, x, .19, -.028, .77, .36, .79, 0xd4bd96);
    box(gate, x, 1.575, -.026, .59, 2.64, .64, 0xf1d3a3);
    box(gate, x, 1.55, .298, .31, 1.96, .049, 0xe5bf8b);
    box(gate, x, .52, .014, .65, .162, .718, 0xe4b681);
    box(gate, x, 2.72, -.015, .69, .227, .736, 0xe7b883);
    gardenDoor(gate, side);
  }
  arch(gate, [2.035, .989], [2.66, 1.372], .62, -.337, 0xe1b483);
  arch(gate, [2.51, 1.27], [2.79, 1.53], .745, -.404, 0xc88468);
  arch(gate, [2.07, 1.013], [2.19, 1.127], .074, .308, 0xf0cf9c);
  for (let i = 0; i < 23; i++) {
    const angle = .072 + (Math.PI - .144) * i / 22;
    const x = 2.77 * Math.cos(angle);
    const y = layout.spring + 1.51 * Math.sin(angle);
    const shingle = box(gate, x, y, -.034, .41, .126, .811, i % 3 === 0 ? 0xe2a085 : 0xda9377);
    shingle.rotation.z = Math.atan2(1.51 * Math.cos(angle), -2.77 * Math.sin(angle));
  }

  for (const x of [-.97, .97]) {
    box(gate, x, layout.signHeight + .175, .397, .113, .51, .116, 0xae8057);
  }
  disk(gate, 0, layout.signHeight, .45, 1.415, .17, .426, 0xa77953).rotation.x = Math.PI / 2;
  disk(gate, 0, layout.signHeight, .527, 1.331, .085, .374, 0xffe6b7).rotation.x = Math.PI / 2;
  for (const x of [-1.15, 1.15]) ball(gate, x, layout.signHeight, .572, .037, .036, .021, 0xb48b61, true);
}

export function extendTrail(parent) {
  const rows = 64;
  const positions = [];
  const colors = [];
  const index = [];
  const sand = [0xdabe88, 0xf0dca5, 0xeed49b, 0xf0dca5, 0xdabe88].map(code => new T.Color(code));
  for (let row = 0; row <= rows; row++) {
    const z = T.MathUtils.lerp(18.87, 49.9, row / rows);
    const halfWidth = 1.34 + Math.sin(z * .35) * .086;
    for (let col = 0; col < 5; col++) {
      const edge = (col - 2) / 2;
      positions.push(
        trailX(z) + halfWidth * edge + Math.sin(z * .93 + col) * .039,
        layout.y + (col === 0 || col === 4 ? .013 : .042),
        z
      );
      const color = sand[col];
      const tone = .955 + .04 * Math.sin(row * .59 + col * 1.6);
      colors.push(color.r * tone, color.g * tone, color.b * tone);
      if (row && col) {
        const a = row * 5 + col;
        index.push(a - 6, a - 1, a - 5, a - 5, a - 1, a);
      }
    }
  }
  const path = new T.BufferGeometry();
  path.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  path.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  path.setIndex(index);
  path.computeVertexNormals();
  solid(parent, path, new T.MeshStandardMaterial({ vertexColors: true, roughness: .96 }));
}
