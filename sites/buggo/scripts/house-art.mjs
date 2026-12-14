import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

const palette = {
  eye: 0xfff9eb, amber: 0xa36629, pupil: 0x241410, mouth: 0x571d1a, shine: 0xffffff,
  coral: 0xe97a7e, tongue: 0xf27f96, silk: 0xffefcd,
  red: 0xdd6d48, rust: 0xa84b33, orange: 0xe7843d, gold: 0xffc665,
  wing: 0xe5f2f4, vein: 0xf4fbfb
};

const materials = new Map();
const boxGeometry = new T.BoxGeometry(1, 1, 1);
const softBoxes = new Map();
const ballGeometry = new T.SphereGeometry(1, 26, 18);
const mediumBallGeometry = new T.SphereGeometry(1, 19, 13);
const smallBallGeometry = new T.SphereGeometry(1, 12, 8);
const eyeGeometry = new T.SphereGeometry(1, 36, 25);
const cylinderGeometry = new T.CylinderGeometry(1, 1, 1, 22);
const threeCylinderGeometry = new T.CylinderGeometry(1, 1, 1, 3);

const polished = new Map([
  ["eye", { roughness: .24, clearcoat: .54, clearcoatRoughness: .29 }],
  ["amber", { roughness: .25, clearcoat: .5, clearcoatRoughness: .23 }],
  ["pupil", { roughness: .13, clearcoat: .67, clearcoatRoughness: .18 }],
  ["tongue", { roughness: .43, clearcoat: .16 }],
  ["wing", { roughness: .4, iridescence: .09, transparent: true, opacity: .82 }],
  ["vein", { roughness: .55, transparent: true, opacity: .95, emissive: 0xf2fbff, emissiveIntensity: .32 }],
  ["mouth", { roughness: .62 }],
  ["shine", { roughness: .32, emissive: 0xfff2dc, emissiveIntensity: .34 }],
  ["silk", { roughness: .81 }]
]);

function material(pigment, fabric) {
  const color = typeof pigment === "string" ? palette[pigment] : pigment;
  const finish = polished.has(pigment) ? pigment : fabric ? "velvet" : "clay";
  const key = finish + "-" + color;
  if (!materials.has(key)) {
    const velvet = {
      name: "BugGO velvet", roughness: .94, sheen: 1, sheenRoughness: .84,
      sheenColor: new T.Color(color).lerp(new T.Color(0xffd7b7), .56)
    };
    const surface = polished.get(finish) ?? (finish === "velvet" ? velvet : { roughness: .72 });
    const Material = finish === "clay" ? T.MeshStandardMaterial : T.MeshPhysicalMaterial;
    materials.set(key, new Material({ color, ...surface }));
  }
  return materials.get(key);
}

function mesh(parent, geo, x, y, z, sx, sy, sz, color) {
  const item = new T.Mesh(geo, material(color, parent.userData.fabric));
  item.position.set(x, y, z);
  item.scale.set(sx, sy, sz);
  parent.add(item);
  return item;
}

export function box(parent, x, y, z, w, h, d, color) {
  const smallest = Math.min(w, h, d);
  if (smallest < .13 || Math.max(w, h, d) > 4.3) return mesh(parent, boxGeometry, x, y, z, w, h, d, color);
  const key = [w, h, d].join("/");
  if (!softBoxes.has(key)) {
    softBoxes.set(key, new RoundedBoxGeometry(w, h, d, 2, Math.min(.096, smallest * .24)));
  }
  return mesh(parent, softBoxes.get(key), x, y, z, 1, 1, 1, color);
}

export function ball(parent, x, y, z, w, h, d, color, small = false) {
  const geometry = small ? smallBallGeometry : Math.max(w, h, d) < .28 ? mediumBallGeometry : ballGeometry;
  return mesh(parent, geometry, x, y, z, w, h, d, color);
}

export function disk(parent, x, y, z, w, h, d, color, sides = 12) {
  return mesh(parent, sides === 3 ? threeCylinderGeometry : cylinderGeometry, x, y, z, w, h, d, color);
}

export function stick(parent, from, to, width, color, ends = false) {
  const a = new T.Vector3(...from);
  const b = new T.Vector3(...to);
  const delta = b.clone().sub(a);
  const mid = a.clone().lerp(b, .5);
  const part = disk(parent, mid.x, mid.y, mid.z, width, delta.length(), width, color);
  part.quaternion.setFromUnitVectors(T.Object3D.DEFAULT_UP, delta.normalize());
  if (ends) {
    for (const [x, y, z] of [from, to]) ball(parent, x, y, z, width, width, width, color, true);
  }
  return part;
}

function tube(parent, points, radius, color, steps = 18) {
  const path = new T.CatmullRomCurve3(points.map(point => new T.Vector3(...point)));
  mesh(parent, new T.TubeGeometry(path, steps, radius, 11, false), 0, 0, 0, 1, 1, 1, color);
}

function taper(parent, points, radii, color, segments = 23) {
  const curve = new T.CatmullRomCurve3(points.map(point => new T.Vector3(...point)));
  const sides = 13;
  const geometry = new T.TubeGeometry(curve, segments, 1, sides, false);
  const position = geometry.getAttribute("position");
  for (let ring = 0; ring <= segments; ring++) {
    const fraction = ring / segments;
    const center = curve.getPointAt(fraction);
    const sample = fraction * (radii.length - 1);
    const index = Math.min(Math.floor(sample), radii.length - 2);
    const radius = T.MathUtils.lerp(radii[index], radii[index + 1], sample - index);
    for (let side = 0; side <= sides; side++) {
      const vertex = ring * (sides + 1) + side;
      position.setXYZ(vertex,
        center.x + (position.getX(vertex) - center.x) * radius,
        center.y + (position.getY(vertex) - center.y) * radius,
        center.z + (position.getZ(vertex) - center.z) * radius);
    }
  }
  return mesh(parent, geometry, 0, 0, 0, 1, 1, 1, color);
}

function roundedLimb(parent, from, to, radius, color) {
  const a = new T.Vector3(...from);
  const b = new T.Vector3(...to);
  const offset = b.clone().sub(a);
  const middle = a.lerp(b, .47);
  const part = ball(parent, middle.x, middle.y, middle.z, radius, offset.length() * .5 + radius * .62, radius, color);
  part.quaternion.setFromUnitVectors(T.Object3D.DEFAULT_UP, offset.normalize());
}

export function group(parent, x = 0, y = 0, z = 0, scale = 1) {
  const item = new T.Group();
  item.position.set(x, y, z);
  item.scale.setScalar(scale);
  if (parent.userData.fabric) item.userData.fabric = true;
  parent.add(item);
  return item;
}

export function motionGroup(parent, kind, x = 0, y = 0, z = 0, scale = 1, direction = 1) {
  const part = group(parent, x, y, z, scale);
  part.userData.motion = kind;
  part.userData.direction = direction;
  return part;
}

export function motionPivot(parent, kind, position, direction = 1) {
  const [x, y, z] = position;
  return group(motionGroup(parent, kind, x, y, z, 1, direction), -x, -y, -z);
}

function eyes(g, x, y, z, apart, radius, look = .04, lift = .08) {
  const blink = motionPivot(g, "blink", [x, y, z]);
  for (const side of [-1, 1]) {
    const xx = x + side * apart;
    const gazeY = y + radius * lift;
    ball(blink, xx, y, z, radius, radius * 1.115, radius * .73, "eye").rotation.z = -.085 * side;
    ball(blink, xx + look, gazeY, z + radius * .58, radius * .637, radius * .752, radius * .365, "pupil");
    ball(blink, xx + look - radius * .17, gazeY + radius * .30, z + radius * .897,
      radius * .19, radius * .19, radius * .080, "shine", true);
    ball(blink, xx + look + radius * .181, gazeY - radius * .268, z + radius * .919,
      radius * .07, radius * .074, radius * .038, "shine", true);
  }
}

const smile = new T.Shape();
smile.moveTo(-.94, .19);
smile.bezierCurveTo(-.57, -.03, .29, -.04, .83, .30);
smile.bezierCurveTo(.99, .40, .97, .10, .77, -.20);
smile.bezierCurveTo(.54, -.60, .08, -.79, -.30, -.65);
smile.bezierCurveTo(-.68, -.50, -.92, -.15, -.94, .19);
const smileGeometry = new T.ExtrudeGeometry(smile, {
  depth: .05, curveSegments: 8, bevelEnabled: true, bevelSize: .037, bevelThickness: .034, bevelSegments: 2
});

function mouth(g, x, y, z, radius) {
  mesh(g, smileGeometry, x, y, z, radius, radius, radius, "mouth").rotation.x = -.155;
  ball(g, x + radius * .08, y - radius * .483, z + radius * .11,
    radius * .437, radius * .16, radius * .096, "coral");
}

function antenna(g, y, z, width, color) {
  for (const sign of [-1, 1]) {
    const tip = [sign * width * 1.32, y + .41, z + .06];
    tube(g, [[sign * width * .48, y, z], [sign * width * .82, y + .27, z], tip], .035, color);
    ball(g, ...tip, .066, .067, .066, color, true);
  }
}

function eyeBall(g, x, y, z, width, height, depth, color) {
  return mesh(g, eyeGeometry, x, y, z, width, height, depth, color);
}

function geckoEye(g, x, y, z, radius, tilt, evolution) {
  const eye = evolution ? motionGroup(g, "evo-eye", x, y, z) : group(g, x, y, z);
  eye.rotation.z = tilt;
  eyeBall(eye, 0, 0, -radius * .38, radius * 1.23, radius * 1.24, radius * .715, 0x93cd38);
  const blink = motionGroup(eye, "blink");
  const gaze = motionGroup(blink, "gecko-gaze");
  eyeBall(blink, 0, 0, 0, radius, radius * 1.09, radius * .711, "eye");
  eyeBall(gaze, radius * .286, radius * .17, radius * .544, radius * .617, radius * .714, radius * .306, "amber");
  eyeBall(gaze, radius * .352, radius * .216, radius * .727, radius * .476, radius * .57, radius * .193, "pupil");
  ball(gaze, radius * .214, radius * .573, radius * .862, radius * .171, radius * .176, radius * .083, "shine", true);
  ball(gaze, radius * .526, radius * .021, radius * .87, radius * .073, radius * .074, radius * .037, "shine", true);
}

function geckoHand(g, wrist, mirror, skin) {
  const [x, y, z] = wrist;
  ball(g, x, y, z, .142, .154, .118, skin);
  for (const [dx, dy, pad] of [[.23, .048, .075], [.14, .213, .088], [-.022, .25, .082], [-.175, .126, .071]]) {
    const tip = [x + dx * mirror, y + dy, z + .07];
    taper(g, [wrist, [x + dx * mirror * .53, y + dy * .64, z + .032], tip], [.069, .055, .047], skin, 9);
    ball(g, ...tip, pad, pad * 1.04, pad * .72, 0xa5d542);
  }
}

const finShape = new T.Shape();
finShape.moveTo(-.44, .02);
finShape.bezierCurveTo(-.49, .36, -.19, .77, .11, .91);
finShape.bezierCurveTo(.22, .97, .27, .97, .26, .82);
finShape.bezierCurveTo(.18, .41, .44, .26, .46, .02);
finShape.quadraticCurveTo(0, -.15, -.44, .02);
const finGeometry = new T.ExtrudeGeometry(finShape, {
  depth: .08, curveSegments: 8, bevelEnabled: true, bevelSize: .046, bevelThickness: .039, bevelSegments: 2
});
const royalJewel = new T.OctahedronGeometry(1);

function evolutionCrest(head) {
  for (const [x, y, z, width, height, angle, age] of [
    [-.43, .34, -.20, .25, .22, .93, 4],
    [-.34, .48, -.22, .26, .30, .64, 5],
    [-.19, .57, -.23, .24, .36, .39, 6],
    [-.01, .60, -.21, .25, .37, .06, 7],
    [.19, .55, -.19, .23, .30, -.41, 8]
  ]) {
    const fin = motionGroup(head, "evo-fin", x, y, z);
    fin.userData.age = age;
    fin.rotation.z = angle;
    mesh(fin, finGeometry, 0, 0, 0, width, height, .76, 0x8aa749);
    mesh(fin, finGeometry, 0, height * .074, .057, width * .54, height * .71, .15, 0xfce098);
  }

  const crown = motionGroup(head, "evo-regalia", .036, .49, .226);
  crown.userData.age = 10;
  const band = [[-.297,-.041,-.05],[-.197,.004,-.006],[-.09,-.018,.052],[0,-.064,.068],
    [.094,-.013,.043],[.188,.015,-.01],[.287,-.042,-.081]];
  tube(crown, band, .022, 0xffaf28, 17);
  tube(crown, band.map(([x,y,z]) => [x,y+.023,z+.005]), .013, 0xffe384, 17);
  for (const [x, y, z] of [[-.143, .083, .052], [.155, .083, .046]]) {
    const tip = mesh(crown, finGeometry, x, y - .08, z, .101, .175, .36, 0xffc444);
    tip.rotation.z = x * -3.1;
  }
  mesh(crown, royalJewel, 0, .065, .088, .109, .139, .052, 0xffe17a);
  mesh(crown, royalJewel, 0, .070, .138, .078, .105, .044, 0xe84acb);
  ball(crown, -.020, .108, .167, .019, .024, .012, "shine", true);
}

function evolutionMarks(body, head, tail) {
  // Position the markings on the existing belly surface.
  for (const [u, v, size, age] of [
    [-.63, .25, .036, 4], [.65, .23, .036, 4],
    [-.70, -.13, .027, 5], [.70, -.16, .027, 5],
    [-.56, -.48, .032, 7], [.55, -.49, .032, 7],
    [-.35, .49, .026, 8], [.37, .48, .026, 8],
    [-.31, -.66, .024, 9], [.30, -.66, .024, 9],
    [-.22, .64, .027, 10], [.22, .64, .027, 10]
  ]) {
    const z = .210 + .191 * Math.sqrt(1 - u ** 2 - v ** 2);
    const spot = motionGroup(body, "evo-mark", .064 + .341 * u, .003 + .584 * v, z);
    spot.userData.age = age;
    ball(spot, 0, 0, 0, size, size * 1.16, .016, age >= 8 ? 0xf0aa3a : 0xeab357, true);
  }
  for (const [x, y, z, size, age] of [
    [.358, .36, .16, .046, 6], [.43, .266, .179, .032, 7],
    [.171, .472, .21, .045, 8], [-.060, .511, .19, .044, 9],
    [-.19, .515, -.043, .074, 10], [-.04, .578, -.044, .081, 10], [.117, .542, -.044, .071, 10]
  ]) {
    const mark = motionGroup(head, "evo-mark", x, y, z);
    mark.userData.age = age;
    ball(mark, 0, 0, 0, size, size * .66, size * .75, age === 10 ? 0xffc95d : 0xf4ad46, true);
  }
  for (const [x, y, z, size, age] of [
    [-.72, .30, -.508, .062, 2], [-.97, .30, -.474, .055, 3],
    [-1.25, .37, -.341, .055, 4], [-1.42, .52, -.237, .044, 6], [-1.44, .69, -.239, .036, 7],
    [-1.29, .90, -.303, .028, 8], [-1.16, .92, -.394, .021, 9]
  ]) {
    const mark = motionGroup(tail, "evo-mark", x, y, z);
    mark.userData.age = age;
    ball(mark, 0, 0, 0, size, size * .73, size * .65, 0xf3b04a, true);
  }
}

function gecko(g, evolution = false) {
  const skin = 0x7dc52e;
  const back = 0x69ad2b;
  const belly = 0xcde064;
  const spots = 0xf5ab44;

  const tail = motionPivot(g, "gecko-tail", [-.32, .35, -.55]);
  if (evolution) {
    const curl = [[-.32,.35,-.55],[-.68,.23,-.69],[-1.03,.20,-.62],[-1.37,.33,-.45],
      [-1.51,.57,-.34],[-1.43,.82,-.33],[-1.25,.93,-.39],[-1.08,.84,-.46],[-1.12,.69,-.47]];
    taper(tail, curl, [.221,.185,.159,.133,.109,.088,.066,.051,.035], back, 38);
    ball(tail, ...curl.at(-1), .038, .042, .036, back, true);
  } else {
    taper(tail, [
      [-.32, .35, -.55], [-.75, .32, -.73], [-1.09, .43, -.79],
      [-1.35, .64, -.72], [-1.39, .91, -.55]
    ], [.236, .194, .138, .090, .037], back);
    ball(tail, -1.39, .91, -.55, .040, .047, .041, back, true);
    ball(tail, -1.124, .531, -.716, .101, .054, .032, spots).rotation.z = -.49;
  }

  const body = evolution ? motionGroup(g, "evo-torso", -.27, .67, -.217) : group(g, -.27, .67, -.217);
  body.rotation.z = -.28;
  body.rotation.y = .13;
  ball(body, 0, 0, -.083, .453, .675, .38, back);
  ball(body, .064, .003, .205, .341, .584, .191, belly);
  for (const [x, y, z, w, h, angle] of [
    [-.301, .328, .138, .105, .118, -.32],
    [-.397, .143, .117, .082, .088, -.49],
    [-.321, -.182, .146, .114, .096, -.21],
    [.339, -.288, .104, .085, .065, .34]
  ]) {
    ball(body, x, y, z, w, h, .035, spots).rotation.y = angle;
  }
  for (const y of [-.30, -.118, .074]) {
    const profile = [1, 2, 3, 4, 5, 6, 7].map(index => {
      const horizontal = (index - 4) / 4;
      const x = .064 + horizontal * .341;
      const height = y - .028 * (1 - horizontal ** 2);
      const visibleDepth = .205 + .191 * Math.sqrt(1 - horizontal ** 2 - ((height - .003) / .584) ** 2);
      return [x, height, visibleDepth - .002];
    });
    tube(body, profile, .0055, 0xbdcf56, 11);
  }

  for (const side of [-1, 1]) {
    const footX = -.235 + .52 * side;
    const leg = evolution ? motionPivot(g, "evo-leg", [footX, 0, 0], side) : g;
    taper(leg, [
      [-.23 + side * .262, .465, -.242], [footX, .287, -.118], [footX + side * .055, .123, .092]
    ], [.173, .143, .093], skin, 18);
    ball(leg, footX + side * .055, .11, .164, .162, .096, .197, skin);
    for (const toe of [-1, 0, 1]) {
      ball(leg, footX + side * .055 + toe * .099, .076, .302 - Math.abs(toe) * .045,
        .079, .059, .097, 0xa0d43d);
    }
  }

  const leftArm = evolution ? motionPivot(g, "evo-arm", [-.51, .947, -.116], -1) : g;
  taper(leftArm, [[-.51, .947, -.116], [-.69, .73, .103], [-.817, .77, .435], [-.857, .845, .553]],
    [.155, .135, .108, .093], skin);
  geckoHand(leftArm, [-.857, .845, .553], -1, skin);

  const rightArm = evolution ? motionPivot(g, "evo-arm", [.06, .95, -.087]) : g;
  taper(rightArm, [[.06, .95, -.087], [.309, .753, .116], [.549, .804, .362], [.70, .958, .448]],
    [.15, .128, .104, .085], skin);
  geckoHand(rightArm, [.70, .958, .448], 1, skin);

  const head = motionGroup(g, "gecko-head", -.099, 1.486, .071);
  head.rotation.set(-.105, .303, .182);
  ball(head, 0, .044, -.113, .564, .503, .452, skin);
  const jaw = motionGroup(head, "arena-jaw", 0, -.16, .30);
  ball(jaw, .031, -.057, -.081, .491, .282, .345, belly);
  ball(jaw, .048, -.096, .063, .424, .218, .202, belly);

  geckoEye(head, -.242, .176, .307, .248, -.117, evolution);
  geckoEye(head, .238, .245, .253, .213, .093, evolution);
  ball(head, .066, .011, .435, .435, .169, .221, skin).rotation.z = .091;
  ball(head, .172, -.022, .533, .309, .128, .174, 0x88c937).rotation.z = .087;
  for (const [x, y, z] of [[.133, .061, .655], [.329, .097, .572]]) {
    ball(head, x, y, z, .027, .022, .012, 0x467729, true).rotation.y = .14;
  }

  for (const [x, y, z, w, h, depth, tilt] of [
    [-.478, .141, .202, .068, .091, .034, -.32],
    [-.439, -.010, .29, .081, .064, .030, -.24],
    [-.319, .421, .11, .095, .034, .066, .23],
    [-.132, .497, .142, .096, .031, .048, .41],
    [.017, .512, .084, .054, .024, .043, .25]
  ]) {
    ball(head, x, y, z, w, h, depth, spots).rotation.z = tilt;
  }
  const smile = motionGroup(head, "arena-smile", .081, -.162, .564);
  mouth(smile, 0, 0, 0, .396);
  if (evolution) {
    motionGroup(head, "arena-mouth", .122, -.237, .597);
    evolutionMarks(body, head, tail);
    evolutionCrest(head);
    return;
  }

  head.updateMatrix();
  const root = new T.Vector3(.122, -.237, .597).applyMatrix4(head.matrix);
  const tip = [1.375, 1.793, .659];
  const tongue = motionGroup(g, "arena-static-tongue");
  motionGroup(head, "arena-mouth", .122, -.237, .597);
  taper(tongue, [root.toArray(), [.456, 1.337, .811], [.785, 1.419, .777], [1.068, 1.650, .711], tip],
    [.093, .104, .087, .077, .066], "tongue", 29);
  ball(tongue, root.x, root.y, root.z, .093, .087, .075, "tongue");
  const tongueTip = ball(tongue, ...tip, .099, .066, .073, "tongue");
  tongueTip.rotation.z = .17;
  head.attach(tongue);

  const prey = motionGroup(g, "fly-bob", 1.445, 1.902, .650, .325);
  prey.rotation.set(-.058, .315, -.091);
  fly(prey);
}

function mouse(g) {
  const tail = motionPivot(g, "mouse-tail", [-.37, .25, -.21]);
  tube(tail, [[-.37, .25, -.21], [-.91, .14, -.53], [-1.14, .37, -.26], [-1.11, .62, .02]], .064, 0xe7a1a5);
  ball(g, -.12, .55, -.12, .61, .59, .49, 0x8a88aa);
  ball(g, -.11, .48, .23, .4, .39, .24, 0xd9d0dc);
  ball(g, -.12, 1.04, .17, .57, .49, .45, 0x9e9bb9);
  for (const side of [-1, 1]) {
    const x = -.12 + side * .39;
    ball(g, x, 1.43, .06, .31, .35, .14, 0x7d7b9c).rotation.z = side * -.28;
    ball(g, x, 1.45, .17, .22, .25, .062, 0xf2adb3).rotation.z = side * -.28;
    const foot = motionPivot(g, "mouse-foot", [-.13 + side * .34, .12, .28], side);
    ball(foot, -.13 + side * .34, .12, .28, .23, .12, .24, 0xa2a0bd);
    for (const y of [.9, .99]) {
      stick(g, [-.11 + side * .23, y, .53], [-.11 + side * .61, y + (y - .95), .65], .012, 0x53445b);
    }
  }
  eyes(g, -.12, 1.14, .5, .196, .177, .055);
  ball(g, -.115, .9, .54, .29, .16, .17, 0xdfd6e0);
  mouth(g, -.09, .85, .68, .124);
  ball(g, -.07, .967, .69, .113, .072, .079, 0x4b354f);
  const wedge = motionPivot(g, "mouse-cheese", [.62, .42, .55]);
  const cheese = disk(wedge, .62, .42, .55, .42, .25, .42, "gold", 3);
  cheese.rotation.y = -.35;
  for (const [x, z, r] of [[.56, .51, .074], [.73, .67, .057], [.56, .72, .043]]) {
    ball(wedge, x, .548, z, r, .014, r, 0xfa962d, true);
  }
  stick(g, [.31, .64, .16], [.56, .53, .42], .13, 0x9e9bb9, true);
  stick(g, [-.52, .67, .12], [-.31, .49, .59], .12, 0x9e9bb9, true);
}

function ant(g, carry = true) {
  ball(g, -.52, .38, -.21, .48, .37, .39, "rust");
  ball(g, -.16, .38, -.05, .31, .26, .29, "red");
  ball(g, .26, .61, .11, .43, .4, .39, 0xe97555);
  for (const s of [-1, 1]) {
    for (const x of [-.42, -.09, .15]) {
      const hip = [x, .34, s * .21];
      const knee = [x - .08, .3, s * .51];
      const leg = motionPivot(g, "ant-leg", hip, s);
      stick(leg, hip, knee, .042, 0x703c3a, true);
      stick(leg, knee, [x + .04, .06, s * .57], .034, 0x703c3a, true);
    }
  }
  const face = group(g, .25, .05, .08);
  antenna(face, .87, .13, .26, "rust");
  eyes(face, .01, .66, .29, .16, .158, .038);
  mouth(face, .03, .47, .394, .134);
  if (carry) {
    const crumb = disk(g, .52, .26, .59, .25, .13, .26, 0xe3a953);
    crumb.rotation.set(.16, .22, -.19);
    for (const [x, z] of [[.42, .54], [.58, .48], [.61, .69]]) {
      ball(g, x, .333, z, .035, .022, .032, 0x9d6b41, true);
    }
  }
}

const wingShape = new T.SphereGeometry(1, 23, 16);
const wingPositions = wingShape.getAttribute("position");
for (let vertex = 0; vertex < wingPositions.count; vertex++) {
  const height = (wingPositions.getY(vertex) + 1) / 2;
  wingPositions.setXYZ(vertex,
    wingPositions.getX(vertex) * (.758 + height * .454) * .242,
    height * .785,
    wingPositions.getZ(vertex) * .051);
}
wingShape.computeVertexNormals();

function flyWing(g, direction) {
  const far = direction === 1;
  const wing = motionGroup(g, "fly-wing", direction * .161, far ? .665 : .591, far ? -.454 : -.303, far ? .97 : 1, direction);
  wing.rotation.set(far ? -.224 : -.263, direction * .19, far ? -.325 : .583);
  mesh(wing, wingShape, 0, 0, 0, 1, 1, 1, "wing");
  const veins = group(wing, 0, 0, .013);
  tube(veins, [[.004, .093, .038], [.008, .34, .057], [-.015, .585, .049], [-.025, .742, .026]],
    .007, "vein", 13);
  for (const path of [
    [[.007, .285, .057], [.106, .397, .050], [.206, .506, .032]],
    [[-.004, .414, .057], [-.092, .485, .049], [-.194, .579, .030]],
    [[-.013, .545, .053], [.074, .611, .046], [.144, .679, .031]]
  ]) {
    tube(veins, path, .006, "vein", 9);
  }
}

function fly(g) {
  const shell = 0x266b78;
  const blue = 0x32848f;
  const legs = 0x1c4753;
  ball(g, -.012, .422, -.193, .467, .345, .521, shell);
  ball(g, .028, .453, .058, .41, .342, .359, 0x2d7683);
  ball(g, .042, .499, .315, .351, .314, .314, blue);
  for (const side of [-1, 1]) {
    flyWing(g, side);
    for (const z of [-.413, -.216, -.022]) {
      const end = [side * .319, .06, z + .134];
      taper(g, [[side * .248, .279, z], [side * .350, .184, z + .072], end],
        [.044, .037, .023], legs, 10);
      ball(g, ...end, .024, .027, .026, legs, true);
    }
  }
  const blink = motionPivot(g, "blink", [.09, .607, .589]);
  for (const x of [-.064, .244]) {
    eyeBall(blink, x, .607, .589, .157, .174, .115, "eye");
    eyeBall(blink, x + .045, .624, .672, .090, .106, .059, "pupil");
    ball(blink, x + .027, .665, .724, .031, .032, .014, "shine", true);
    ball(blink, x + .083, .591, .723, .010, .011, .008, "shine", true);
  }

  const snout = group(g, .185, .416, .548);
  snout.rotation.y = .53;
  taper(snout, [[0, 0, 0], [.008, .016, .105], [.005, .014, .199]],
    [.075, .050, .062], shell, 11);
  ball(snout, .005, .014, .203, .071, .069, .031, blue);
  ball(snout, .006, .015, .23, .038, .038, .013, 0x17313a, true);
}

function mosquito(g) {
  g.userData.species = 'mosquito';
  const dark = 0x70434b, coral = 0xd87970;
  // A narrow banded abdomen, long articulated legs and a long proboscis
  // distinguish this mascot from the round blue fly used by Gecko gameplay.
  for (const [z, radius, color] of [[-.76,.14,0x854752],[-.58,.19,coral],[-.37,.21,0xa95059],[-.17,.22,coral]]) {
    ball(g, 0, .47, z, radius, radius*.92, .18, color);
  }
  ball(g, 0, .52, .04, .255, .28, .29, 0xad515c);
  ball(g, 0, .58, .34, .285, .285, .28, 0xe68b7b);
  for (const side of [-1,1]) {
    flyWing(g, side);
    for (const [index,z] of [-.28,-.04,.19].entries()) {
      const knee=[side*(.64+index*.035), .21, z-.18];
      const foot=[side*(.77+index*.02), -.13, z+.13];
      taper(g, [[side*.18,.39,z],knee,foot], [.028,.023,.016],dark,12);
      ball(g,...knee,.032,.032,.032,coral,true);
    }
    const antennaTip=[side*.32,1.1,.46];
    tube(g,[[side*.12,.78,.35],[side*.21,.98,.37],antennaTip],.019,dark,12);
    ball(g,...antennaTip,.033,.04,.032,coral,true);
    for (const y of [.88,.96])tube(g,[[side*.17,y,.37],[side*.29,y+.06,.39]],.009,dark,6);
  }
  const blink=motionPivot(g,'blink',[0,.65,.55]);
  for(const side of [-1,1]){
    eyeBall(blink,side*.15,.65,.53,.165,.183,.115,'eye');
    eyeBall(blink,side*.15+.025,.65,.626,.087,.106,.057,'pupil');
    ball(blink,side*.15+.005,.693,.67,.029,.03,.012,'shine',true);
  }
  taper(g,[[0,.48,.55],[0,.4,.91],[0,.24,1.28]],[.048,.029,.013],dark,18);
  ball(g,0,.24,1.28,.017,.017,.022,0x4d343d,true);
}

function spider(g) {
  const abdomen = group(g, -.27, .66, -.52);
  abdomen.rotation.x = 1.26;
  abdomen.rotation.z = -.24;
  const bands = [
    [0, .54, 0x9e4529], [.54, .96, 0xc66634], [.96, 1.32, 0xde803a],
    [1.32, 1.62, 0xb45a35], [1.62, 1.98, 0xec8a42], [1.98, 2.35, 0xbc5a31], [2.35, Math.PI, 0xe48139]
  ];
  for (const [from, to, color] of bands) {
    const slice = new T.SphereGeometry(1, 28, 6, 0, Math.PI * 2, from, to - from);
    mesh(abdomen, slice, 0, 0, 0, .665, .692, .569, color);
  }
  const face = group(g, .13, .76, .25);
  face.rotation.y = .14;
  face.rotation.z = -.08;
  ball(face, 0, 0, 0, .568, .515, .487, 0xf19145);
  eyes(face, .015, .106, .377, .223, .232, .087, .21);
  mouth(face, .064, -.177, .453, .232);
  ball(face, -.387, -.031, .347, .097, .052, .041, 0xffac67);
  ball(face, .42, -.039, .322, .086, .050, .035, 0xffad66);

  let raisedToe;
  for (const side of [-1, 1]) {
    for (const [index, startZ] of [-.66, -.35, -.07, .25].entries()) {
      const hip = [.03 + side * .39, .56 + index * .033, startZ];
      const raised = side === 1 && index === 3;
      const arch = [side * (.75 + index * .055), raised ? 1.17 : .74 + (index % 2) * .069, startZ + .026];
      const toe = raised ? [1.044, 1.04, .635] : [side * (1.10 + index * .038), .135, startZ + .26 + index * .108];
      const wrist = [toe[0] * .94, toe[1] + (raised ? .092 : .104), toe[2] - .086];
      const leg = raised ? g : motionPivot(g, "spider-leg", hip, side);
      tube(leg, [hip, arch, wrist], index >= 2 ? .107 : .096, 0xe5813e);
      roundedLimb(leg, wrist, toe, .107, 0x904e3a);
      if (raised) raisedToe = toe;
    }
  }

  const hub = [1.06, .325, .979];
  const strands = 8;
  const strand = [0, 1, 2, 3].map(layer => .27 + .24 * layer);
  const spoke = (angle, radius) => [
    hub[0] + Math.cos(angle) * radius * .665,
    hub[1] + Math.sin(angle) * radius * .285,
    hub[2] - Math.sin(angle) * radius * .373
  ];
  const angle = index => (index + .18) * Math.PI * 2 / strands;
  for (let index = 0; index < strands; index++) {
    const end = spoke(angle(index), 1);
    stick(g, hub, end, .009, "silk");
    for (const radius of strand) {
      const a = spoke(angle(index), radius);
      const b = spoke(angle(index + .5), radius * .875);
      const c = spoke(angle(index + 1), radius);
      tube(g, [a, b, c], .007, "silk", 6);
    }
  }
  stick(g, raisedToe, spoke(angle(1), 1), .011, "silk");
  ball(g, ...hub, .027, .025, .023, "silk", true);
}

function roach(g) {
  const shell = ball(g, 0, .56, -.14, .49, .6, .51, 0xa75227);
  shell.rotation.x = -.31;
  for (const side of [-1, 1]) {
    ball(g, side * .22, .67, -.25, .256, .48, .43, side === 1 ? 0xa85a30 : 0xbc6b39).rotation.z = side * -.22;
    for (const [i, y] of [.2, .44, .65].entries()) {
      const knee = [side * .59, y + .08, .14];
      const hip = [side * .35, y, -.04];
      const leg = motionPivot(g, "roach-leg", hip, i === 1 ? -side : side);
      stick(leg, hip, knee, .062, 0x723c2e, true);
      stick(leg, knee, [side * .62, y - .085, .3], .052, 0x723c2e, true);
    }
  }
  ball(g, 0, .53, .15, .35, .45, .274, 0xe99136);
  for (const y of [.37, .54, .69]) ball(g, 0, y, .33, .305, .052, .108, 0xefaa48);
  ball(g, 0, 1.012, .12, .48, .38, .38, "orange");
  antenna(g, 1.27, .09, .345, 0x925131);
  eyes(g, 0, 1.089, .37, .196, .175, .061);
  mouth(g, .06, .87, .484, .151);
}

export function buildEvolutionGecko(parent) {
  gecko(motionGroup(parent, "breathe"), true);
  const clayFinishes = new Map();
  parent.traverse(node => {
    const source = node.material;
    if (!source?.isMeshStandardMaterial || source.isMeshPhysicalMaterial) return;
    if (!clayFinishes.has(source)) {
      const belly = [0xcde064, 0xbdcf56].includes(source.color.getHex());
      clayFinishes.set(source, new T.MeshPhysicalMaterial({
        color: source.color, roughness: belly ? .59 : .38, clearcoat: belly ? .12 : .4, clearcoatRoughness: .31
      }));
    }
    node.material = clayFinishes.get(source);
  });
}

// Keep one velvet surface per pivot so stripes and spots batch with each
// other. Leave polished eyes, silk, wings and the gameplay fly palette intact.
const fur = new T.MeshPhysicalMaterial({
  name: "BugGO velvet", vertexColors: true, roughness: .94,
  sheen: .8, sheenColor: 0xffd7b7, sheenRoughness: .84
});
function batchFur(node) {
  if (!node.isMesh || node.material.name !== "BugGO velvet") return;
  const color = node.material.color;
  const geometry = node.geometry.clone();
  const count = geometry.attributes.position.count;
  const rgb = new T.BufferAttribute(new Uint8Array(count * 3), 3, true);
  for (let i = 0; i < count; i++) rgb.setXYZ(i, color.r, color.g, color.b);
  geometry.setAttribute("color", rgb);
  node.geometry = geometry;
  node.material = fur;
}

export function characterSet(parent, id) {
  parent.userData.fabric = true;
  switch (id) {
    case "mouse-smash":
      mouse(motionGroup(parent, "breathe", .01, 0, -.31, 1.12));
      break;
    case "hungry-gecko":
      gecko(motionGroup(parent, "breathe", -.253, 0, -.518, .894));
      break;
    case "ninja-cat":
      roach(motionGroup(parent, "breathe", -.05, 0, -.22, 1.12));
      break;
    case "ant-smash":
      ant(motionGroup(parent, "ant-walk", .23, 0, -.52, 1.11));
      ant(motionGroup(parent, "ant-walk", -.93, 0, -.72, .66), false);
      ant(motionGroup(parent, "ant-walk", .9, 0, -1.08, .6), false);
      break;
    case "crazy-fly": {
      const hover = motionGroup(parent, "fly-bob", .065, .583, -.579, 1.18);
      hover.rotation.set(.052, .24, -.035);
      mosquito(hover);
      break;
    }
    case "jumping-box":
      spider(motionGroup(parent, "breathe", -.06, 0, -.65, 1.01));
      break;
  }
  if (id !== "hungry-gecko") parent.traverse(batchFur);
}
