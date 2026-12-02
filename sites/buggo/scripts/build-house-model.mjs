import { mkdir, writeFile } from "node:fs/promises";
import { gzipSync } from "node:zlib";
import * as T from "three";
import { GLTFExporter } from "three/addons/exporters/GLTFExporter.js";
import { mergeGeometries, mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
import { houseRooms, roomDepth, roomHeight, roomWidth } from "../public/house/rooms.js";
import { gateLayout, trailX } from "../public/house/gate-layout.js";
import { buildGardenGate, buildWelcomeDecor, buildWelcomeGate, extendTrail } from "./welcome-art.mjs";
import { ball, box, buildEvolutionGecko, characterSet, disk, group, motionGroup, motionPivot, stick } from "./house-art.mjs";

const house = new T.Scene();
const halfDepth = roomDepth / 2;
const halfWidth = roomWidth / 2;
const trim = 0xf7d6a1;
const plaster = 0xf7dfb9;
const wood = 0xc38f64;
const darkWood = 0x916651;
const sky = 0x9bd9ed;
const leaf = 0x83b84d;
const cream = 0xffefd2;
const teal = 0x509281;
const roof = 0xcd7356;
const groups = [];

function layer(name, x = 0, y = 0, z = 0) {
  const node = group(house, x, y, z);
  node.name = name;
  groups.push(node);
  return node;
}

function frame(g, x, y, z, w, h, glass = sky) {
  box(g, x, y, z, w + .16, h + .17, .13, trim);
  box(g, x, y, z + .075, w, h, .045, glass);
  box(g, x, y - h * .18, z + .1, w * .94, h * .035, .025, 0xc2ebee).rotation.z = .24;
  box(g, x, y, z + .111, .055, h, .063, cream);
  box(g, x, y, z + .111, w, .055, .063, cream);
  box(g, x, y - h / 2 - .1, z + .08, w + .28, .09, .3, wood);
}

function pot(g, x, y, z, scale = 1) {
  const plant = group(g, x, y, z, scale);
  disk(plant, 0, .17, 0, .23, .34, .23, 0xd77a57);
  disk(plant, 0, .32, 0, .261, .072, .261, 0xf39a6d);
  for (const [angle, height] of [[0, .68], [2.2, .63], [4.3, .75]]) {
    const a = Math.sin(angle) * .23;
    const b = Math.cos(angle) * .23;
    stick(plant, [0, .3, 0], [a, height, b], .034, 0x71924e);
    ball(plant, a, height, b, .14, .29, .16, angle === 0 ? 0xadc962 : leaf, true).rotation.z = -a * 2.6;
  }
}

function rug(g, x, z, sx, sz, edge, color) {
  disk(g, x, .025, z, sx, .05, sz, edge);
  disk(g, x, .054, z, sx * .92, .017, sz * .91, color);
}

const shadowMaterial = new T.MeshBasicMaterial({
  name: "BugGO contact shade", color: 0x805439, vertexColors: true, transparent: true, depthWrite: false
});

function shadow(g, x, z, sx, sz, y = .068) {
  const positions = [];
  const colors = [];
  const indices = [];
  const steps = 28;
  for (const [layer, [radius, opacity]] of [[0, .33], [.55, .24], [.79, .11], [1, 0]].entries()) {
    for (let index = 0; index < steps; index++) {
      const angle = 2 * Math.PI * index / steps;
      positions.push(Math.sin(angle) * radius * sx, y, Math.cos(angle) * radius * sz);
      colors.push(1, 1, 1, opacity);
      if (layer === 0) continue;
      const a = (layer - 1) * steps + index;
      const b = (layer - 1) * steps + (index + 1) % steps;
      indices.push(a, a + steps, b, a + steps, b + steps, b);
    }
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("color", new T.Float32BufferAttribute(colors, 4));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const shade = new T.Mesh(geometry, shadowMaterial);
  shade.position.set(x, 0, z);
  g.add(shade);
}

function kitchen(g) {
  frame(g, -.77, 2.36, -2.22, 1.37, .98);
  box(g, -.82, .48, -1.86, 2.14, .95, .7, 0xdd985c);
  box(g, -.82, .99, -1.85, 2.24, .12, .78, cream);
  for (const x of [-1.49, -.82, -.15]) {
    box(g, x, .72, -1.49, .57, .32, .07, 0xeab279);
    box(g, x, .72, -1.44, .22, .04, .04, darkWood);
  }
  box(g, .93, 1.01, -1.83, 1.0, 1.99, .76, 0xe79b7c);
  box(g, .93, 1.42, -1.426, .87, 1.05, .08, 0xf0b394);
  box(g, .93, .59, -1.426, .87, .52, .08, 0xf0b394);
  box(g, .63, 1.21, -1.372, .06, .28, .07, cream);
  pot(g, -1.56, 1.055, -1.69, .5);
  disk(g, -.37, 1.075, -1.74, .19, .12, .2, teal);
  disk(g, -.37, 1.265, -1.74, .145, .28, .14, 0xe2b677);
  rug(g, 0, -.33, 1.42, 1.13, 0xefab63, 0xffe2a4);
  shadow(g, -.09, -.35, .81, .62);
}

function living(g) {
  frame(g, -.26, 2.38, -2.22, 1.54, .99, 0xa6deed);
  box(g, -.43, .39, -1.86, 2.27, .45, .78, 0x709dcc);
  box(g, -.43, .86, -2.08, 2.13, .66, .29, 0x84b0db);
  for (const x of [-1.4, .54]) {
    box(g, x, .68, -1.73, .27, .52, .75, 0x8fbae1);
  }
  for (const x of [-.86, -.04]) {
    box(g, x, .65, -1.68, .77, .2, .59, 0xa0c6e6);
  }
  const cushions = group(g);
  cushions.userData.fabric = true;
  ball(cushions, -.83, .994, -1.825, .245, .23, .139, 0xffc985).rotation.z = .16;
  ball(cushions, .032, 1.01, -1.825, .24, .224, .133, 0xe59e83).rotation.z = -.26;
  disk(g, 1.49, .065, -1.59, .32, .14, .28, 0xbf946e);
  stick(g, [1.49, .09, -1.59], [1.49, 2.11, -1.59], .044, 0xb28264);
  const shade = group(g, 1.49, 2.08, -1.59);
  shade.userData.fabric = true;
  disk(shade, 0, 0, 0, .38, .36, .35, 0xffd294);
  disk(shade, 0, -.179, 0, .342, .022, .311, 0xffe9b5);
  pot(g, -1.72, 0, -1.16, .7);
  rug(g, .02, -.4, 1.55, 1.14, 0x92c5ea, 0xd8e8f2);
  shadow(g, -.17, -.58, 1.12, .66);
}

function dining(g) {
  frame(g, .78, 2.44, -2.22, 1.34, .96);
  box(g, -.94, .52, -1.92, 1.49, .8, .48, 0xc78f59);
  box(g, -.94, .96, -1.92, 1.59, .11, .57, cream);
  for (const x of [-1.38, -.95, -.52]) {
    box(g, x, .54, -1.662, .39, .57, .058, 0xe4b278);
    ball(g, x, .68, -1.615, .034, .034, .038, darkWood, true);
  }
  disk(g, 1.25, 1.05, -1.4, .63, .13, .56, 0xc48657);
  disk(g, 1.25, .52, -1.4, .099, 1.01, .099, wood);
  disk(g, 1.25, .07, -1.4, .39, .12, .35, wood);
  disk(g, 1.23, 1.141, -1.39, .255, .05, .222, cream);
  ball(g, 1.15, 1.24, -1.38, .1, .093, .099, 0xd78f58, true);
  ball(g, 1.28, 1.24, -1.39, .095, .093, .095, 0xd78f58, true);
  pot(g, -1.15, 1.02, -1.91, .6);
  rug(g, 0, -.32, 1.46, 1.14, 0xe9b56b, 0xf9e1ab);
  shadow(g, 0, -.51, .77, .58);
}

function bathroom(g) {
  for (const x of [-1.42, 0, 1.42]) {
    box(g, x, .62, -2.172, 1.38, 1.16, .055, 0x9dd4c8);
    for (const y of [.32, .64, .96]) box(g, x, y, -2.135, 1.38, .026, .029, 0xc3e8d9);
  }
  frame(g, -1.02, 2.42, -2.22, 1.19, .9);
  box(g, -.98, .36, -1.72, 1.65, .62, .88, 0xf0f0d8);
  box(g, -.98, .68, -1.72, 1.76, .1, 1.0, 0xfff5db);
  box(g, -.98, .736, -1.72, 1.45, .024, .69, 0x86caba);
  stick(g, [-1.63, .73, -1.94], [-1.63, 1.02, -1.94], .049, 0xbc9b70, true);
  stick(g, [-1.63, 1.02, -1.94], [-1.45, 1.02, -1.94], .045, 0xbc9b70, true);
  box(g, 1.3, .52, -1.87, .9, .82, .67, 0x70ab99);
  box(g, 1.3, .97, -1.85, 1.02, .18, .76, cream);
  disk(g, 1.32, 2.01, -2.177, .45, .13, .5, 0xc69b70).rotation.x = Math.PI / 2;
  disk(g, 1.32, 2.01, -2.108, .384, .053, .431, 0xafe4e8).rotation.x = Math.PI / 2;
  rug(g, .03, -.31, 1.36, .95, 0x76c4b9, 0xb0e3d0);
  shadow(g, -.05, -.44, 1.23, .5);
}

function bedroom(g) {
  frame(g, .55, 2.46, -2.22, 1.43, .89, 0xb4dff2);
  const bed = group(g, -1.04, 0, -1.34);
  box(bed, 0, .28, 0, 1.34, .34, 1.76, 0xb68574);
  box(bed, 0, .61, -.78, 1.31, .85, .18, 0xd39d8e);
  box(bed, 0, .49, .01, 1.32, .22, 1.65, cream);
  box(bed, 0, .623, .31, 1.36, .15, 1.01, 0xa899d1);
  box(bed, -.13, .65, -.48, .91, .17, .39, 0xffdaaa);
  box(bed, 0, .707, .35, 1.35, .026, .12, 0xc6b7e8);
  box(g, 1.32, .39, -1.87, .69, .71, .58, 0xc7967f);
  box(g, 1.32, .75, -1.87, .76, .095, .63, cream);
  stick(g, [1.32, .8, -1.87], [1.32, 1.19, -1.87], .041, darkWood);
  disk(g, 1.32, 1.24, -1.87, .25, .24, .24, 0xffca8a);
  rug(g, .37, -.19, 1.43, 1.05, 0xdbaed1, 0xf0dbe9);
  shadow(g, .09, -.54, .65, .49);
}

function storage(g) {
  frame(g, -.83, 2.53, -2.22, 1.17, .78, 0xb4dee5);
  for (const x of [.82, 1.73]) box(g, x, 1.12, -1.93, .095, 2.19, .56, darkWood);
  for (const y of [.35, 1.13, 1.95]) box(g, 1.275, y, -1.93, 1.06, .102, .6, wood);
  for (const [x, y, z, size] of [[1.15, .64, -1.85, .48], [1.34, 1.39, -1.91, .38], [-1.28, .37, -1.71, .72]]) {
    box(g, x, y, z, size, size * .89, size * .82, 0xd1a16c);
    box(g, x, y + size * .43, z, size * 1.05, .09, size * .87, 0xeab879);
    box(g, x, y + .015, z + size * .425, size * .32, size * .17, .028, cream);
  }
  disk(g, -.39, .31, -1.86, .31, .61, .29, 0xa09ab4);
  rug(g, 0, -.27, 1.48, 1, 0xd0ab7d, 0xe9ce9b);
  shadow(g, 0, -.5, 1.11, .54);
}

const interiors = { "mouse-smash": kitchen, "hungry-gecko": living, "ninja-cat": dining,
  "ant-smash": bathroom, "crazy-fly": bedroom, "jumping-box": storage };

for (const room of houseRooms) {
  const { x, y, id, wall, floor, accent } = room;
  const frontInset = room.level === 2 ? .32 : 0;
  const shell = layer("shell-" + id, x, y, 0);
  const flooring = box(shell, 0, -.12, -frontInset / 2, roomWidth, .24, roomDepth - frontInset, floor);
  if (id === "jumping-box") {
    flooring.material = new T.MeshStandardMaterial({ name: "BugGO wood", color: floor, roughness: .71 });
  }
  box(shell, 0, 1.56, -halfDepth, roomWidth, 3.13, .18, wall);
  box(shell, 0, .1, -halfDepth + .1, roomWidth, .2, .11, accent);
  box(shell, 0, -.183, halfDepth + .059 - frontInset, roomWidth - .1, .14, .13, accent);
  box(shell, 0, -.26, halfDepth + .075 - frontInset, roomWidth + .11, .09, .2, trim);
  for (const stripe of [0, 1, 2, 3, 4, 5]) {
    box(shell, -.99 + stripe * .4, -.003, 1.66 - frontInset + (stripe % 2) * .05, .014, .011, 1.27, trim);
  }
  const inside = layer("interior-" + id, x, y, 0);
  interiors[id](inside);
  characterSet(layer("characters-" + id, x, y, 0), id);
}

const framing = layer("framing");
const outer = roomWidth * 1.5;
for (const [index, x] of [-outer, -halfWidth, halfWidth, outer].entries()) {
  for (const level of [1, 2]) {
    const y = .38 + (level - 1) * roomHeight;
    const partition = layer(`partition-${level}-${index}`, x, y, 0);
    const edge = index === 0 || index === 3;
    box(partition, 0, 1.57, -1.61, .19, 3.14, 1.51, edge ? plaster : 0xffe7b9);
    box(partition, 0, 1.55, -.827, .33, 3.16, .155, trim);
    box(partition, 0, .075, level === 2 ? .19 : .35, .142, .17, level === 2 ? 1.9 : 2.22, trim);
    if (edge) box(partition, 0, .19, level === 2 ? 1.91 : 2.13, .24, .38, .18, trim);
  }
}
box(framing, 0, .125, 0, roomWidth * 3 + .34, .29, roomDepth + .23, 0xd99666);
box(framing, 0, .25, 0, roomWidth * 3 + .42, .105, roomDepth + .33, trim);
box(framing, 0, .38 + roomHeight * 2 - .249, -2.35, roomWidth * 3 + .37, .26, .36, trim);

const top = layer("roof");
const ridge = { y: 8.53, z: -1.99 };
const ends = [{ y: 7.06, z: -3.23 }, { y: 7.45, z: -.85 }];
for (const end of ends) {
  const y = (ridge.y + end.y) / 2;
  const z = (ridge.z + end.z) / 2;
  const angle = Math.atan2(ridge.y - end.y, end.z - ridge.z);
  const length = Math.hypot(end.z - ridge.z, ridge.y - end.y);
  box(top, 0, y, z, roomWidth * 3 + .82, .2, length, roof).rotation.x = angle;
  for (let i = 0; i < 28; i++) {
    const x = (i - 13.5) * .465;
    box(top, x, y + .095, z, .345, .09, length + .03, i % 5 === 0 ? 0xe59972 : 0xdb8966).rotation.x = angle;
  }
  box(top, 0, end.y + .015, end.z, roomWidth * 3 + .99, .205, .16, 0xc9654d);
}
box(top, 0, ridge.y + .072, ridge.z, roomWidth * 3 + .82, .22, .29, 0xee8b65);
box(top, 3.82, 8.44, -2.24, .64, 1.21, .56, 0xd78368);
box(top, 3.82, 9.046, -2.24, .82, .2, .7, 0xf5ad87);
box(top, 3.82, 9.147, -2.24, .47, .026, .43, darkWood);

const garden = layer("garden");
const terrace = new T.Group();
garden.add(terrace);
disk(terrace, 0, -.547, .08, 8.28, .82, 4.61, 0xc6a47b);
disk(terrace, 0, -.178, .08, 8.39, .31, 4.71, 0xaad176);
disk(terrace, 0, -.037, .08, 8.29, .065, 4.62, 0xc4df8e);
for (const [x, z, sx, sz] of [[0, 2.63, 1.01, .34], [.11, 3.14, 1.07, .35], [.48, 3.63, 1.12, .34], [.94, 4.08, 1.17, .32]]) {
  disk(garden, x, .022, z, sx, .072, sz, 0xf3d9a5);
}
for (const [x, z, scale] of [[-7.01, -.99, 1.26], [6.94, -.98, 1.3], [-6.63, -2.64, 1.4], [6.73, 2.54, .88], [-7, 2.17, .79]]) {
  const tree = group(garden, x, 0, z, scale);
  stick(tree, [0, 0, 0], [0, 1.19, 0], .13, 0xa77d57);
  const crown = motionPivot(tree, "tree-sway", [0, .91, 0]);
  ball(crown, 0, 1.31, 0, .65, .71, .61, leaf, true);
  ball(crown, -.29, 1.1, .21, .51, .53, .43, 0xa8c866, true);
  ball(crown, .29, 1.49, -.19, .47, .52, .46, 0x93be63, true);
}
for (const [x, z] of [[-5.84, 2.78], [-5.46, 2.93], [-3.01, 3.59], [-3.24, 3.71], [4.77, 3.28], [5.08, 3.08], [6.15, 1.59], [-6.25, .92]]) {
  const flower = group(garden, x, 0, z);
  stick(flower, [0, 0, 0], [0, .22, 0], .03, 0x719a45);
  for (let i = 0; i < 5; i++) {
    const angle = i / 5 * Math.PI * 2;
    ball(flower, Math.cos(angle) * .09, .225, Math.sin(angle) * .09, .072, .041, .066, cream, true);
  }
  ball(flower, 0, .25, 0, .071, .05, .071, 0xf5ae4d, true);
}
for (const [x, z, s] of [[-7.3, -3.5, .86], [-4.4, -3.94, .71], [6.2, -3.61, .91], [-4.48, 3.48, .7], [4.81, 3.72, .66]]) {
  ball(garden, x, .17 * s, z, .69 * s, .5 * s, .58 * s, 0xa4c866, true);
}
const clouds = layer("clouds");
for (const [x, y, z, scale] of [
  [-11.3, 8.6, -10.8, 1.65], [8.9, 8.5, -9.4, 1.45],
  [-23.0, 11.1, -24.1, 2.12], [13.9, 10.5, -23.8, 2.3], [1.1, 14.3, -34.1, 1.96]
]) {
  const cloud = motionGroup(clouds, "cloud", x, y, z, scale);
  ball(cloud, -.45, 0, 0, .81, .32, .54, 0xf4fbf1);
  ball(cloud, .14, .18, -.04, .7, .49, .56, 0xf8fff5);
  ball(cloud, .76, -.035, .015, .69, .31, .48, 0xf5fbef);
}

const { x: gateX, y: gateY, z: gateZ } = gateLayout;
buildWelcomeGate(layer("welcome-gate", gateX, gateY, gateZ));
buildGardenGate(layer("welcome-gate-garden", gateX, gateY, gateZ));
buildWelcomeDecor(layer("welcome-decor", gateX, gateY, gateZ));

const meadow = layer("landscape");
const field = new T.PlaneGeometry(240, 240, 60, 60);
field.rotateX(-Math.PI / 2);
const ground = field.getAttribute("position");
const tones = [];
const lightGrass = new T.Color(0xafca91);
const darkGrass = new T.Color(0x94b984);
const grassTone = new T.Color();
for (let i = 0; i < ground.count; i++) {
  const x = ground.getX(i);
  const z = ground.getZ(i);
  const distance = Math.hypot(x * .8, z);
  const fade = Math.min(1, distance / 28);
  const ripple = Math.sin(x * .19 + z * .15) * Math.cos(z * .23 - x * .08);
  let y = -1.02 + ripple * .46 * fade ** 2;
  if (distance < 10.6) y = -1.041;
  if (z >= 12) {
    const corridor = 1 - T.MathUtils.smoothstep(Math.abs(x - trailX(z)), 1.82, 6.6);
    y = T.MathUtils.lerp(y, gateLayout.y, corridor);
  }
  ground.setY(i, y);
  grassTone.copy(lightGrass).lerp(darkGrass, .48 + ripple * .38);
  tones.push(grassTone.r, grassTone.g, grassTone.b);
}
field.computeVertexNormals();
field.setAttribute("color", new T.Float32BufferAttribute(tones, 3));
meadow.add(new T.Mesh(field, new T.MeshStandardMaterial({ vertexColors: true, roughness: .93 })));

for (const [x, z, sx, sy, sz, tone] of [
  [-36, -47, 25, 8, 15, 0xa6bd88], [-13, -58, 29, 9, 17, 0xb2c697],
  [22, -44, 25, 6, 14, 0xb3c98b], [43, -43, 25, 7, 16, 0xa4bf91],
  [-43, -21, 16, 4.2, 11, 0xb4c797], [-26, -28, 16, 3.8, 11, 0xb9c88f],
  [36, -20, 16, 4.6, 12, 0xabc18b], [-42, 15, 10, 3.4, 13, 0xb9cc95]
]) {
  ball(meadow, x, -2.24, z, sx, sy, sz, tone);
}

for (const [x, z, size, tone] of [
  [-11.1, -4.5, 1.18, 0x99b87a], [11.9, -.8, 1.06, 0x90b36c], [-13.4, 4.0, .98, 0x96b974],
  [14.7, 6.0, .97, 0xa4be7a], [-17.3, -7.4, 1.1, 0x99b97b], [6, -14.4, 1.2, 0x9ebc7d],
  [17.8, -9.4, 1.2, 0x9ab67d], [-9.3, -12.6, .81, 0xa3bd82], [22.5, -15, .92, 0xa0bd84],
  [-21.7, -17.2, 1.1, 0xa3ba84], [14.3, -18, .99, 0xa7be85], [-28.8, 5.2, 1.08, 0x9fb777]
]) {
  const plant = group(meadow, x, -.98, z, size);
  stick(plant, [0, -.17, 0], [0, 1.93, .02], .148, 0xa58e66);
  const canopy = motionPivot(plant, "tree-sway", [0, 1.13, 0]);
  ball(canopy, 0, 2.19, -.08, .87, 1.08, .84, tone, true);
  ball(canopy, -.58, 1.87, .15, .59, .73, .61, 0xb0c785, true);
  ball(canopy, .53, 1.97, .34, .57, .67, .55, tone, true);
}

for (const [x, y, z, width] of [[.95, -.23, 4.48, .95], [1.01, -.49, 4.79, 1.04], [1.08, -.75, 5.1, 1.13]]) {
  disk(meadow, x, y, z, width, .17, .38, 0xe7cc97);
}
for (let index = 0; index < 16; index++) {
  const z = 5.42 + .91 * index;
  const x = .91 + .16 * index + Math.sin(index * .36) * .40;
  disk(meadow, x, -.982, z, 1.03 + .034 * index, .068, .57, index % 3 === 1 ? 0xe6ce98 : 0xe9d39f);
}

extendTrail(meadow);

for (let i = 0; i < 36; i++) {
  const angle = i * 2.39996;
  const distance = 7.45 + 5.3 * ((i * 13) % 35) / 35;
  const x = Math.cos(angle) * distance * 1.21;
  const z = Math.sin(angle) * distance * .86;
  if (Math.abs(x - .95) < 1.65 && z > 3) continue;
  const grass = group(meadow, x, -1.04, z);
  for (const [j, dx] of [-.092, .014, .104].entries()) {
    const tuft = ball(grass, dx, .134 + (j === 1 ? .04 : 0), .02, .031, .145, .022,
      j === 1 ? 0xa8c26b : 0x94b36b, true);
    tuft.rotation.z = dx * -3.25;
  }
  if (i % 5 === 0) {
    ball(grass, 0, .263, .037, .063, .047, .053, i % 2 ? 0xf4d89b : 0xffebc5, true);
  }
}

const evolution = new T.Scene();
buildEvolutionGecko(evolution);

// Batch static meshes by material while retaining pivots for the animated parts.
house.updateMatrixWorld(true);
evolution.updateMatrixWorld(true);
const moving = [];
const hasPivot = node => node.userData.motion || node.userData.hinge;
for (const scene of [house, evolution]) scene.traverse(node => {
  if (hasPivot(node)) moving.push(node);
});
for (const node of [...moving.reverse(), ...groups]) {
  const byMaterial = new Map();
  const pivots = [];
  const inverse = node.matrixWorld.clone().invert();
  function collect(child) {
    if (hasPivot(child)) {
      pivots.push(child);
    } else if (child.isMesh) {
      const geometry = child.geometry.index ? child.geometry.toNonIndexed() : child.geometry.clone();
      geometry.deleteAttribute("uv");
      geometry.applyMatrix4(inverse.clone().multiply(child.matrixWorld));
      if (!byMaterial.has(child.material)) byMaterial.set(child.material, []);
      byMaterial.get(child.material).push(geometry);
    } else {
      child.children.forEach(collect);
    }
  }
  node.children.forEach(collect);
  for (const pivot of pivots) node.attach(pivot);
  node.clear();
  if (pivots.length) node.add(...pivots);
  for (const [material, geometries] of byMaterial) {
    const combined = mergeGeometries(geometries);
    node.add(new T.Mesh(mergeVertices(combined), material));
    combined.dispose();
    geometries.forEach(geometry => geometry.dispose());
  }
}

// The Three.js exporter uses FileReader for the final Blob in browser builds.
globalThis.FileReader ||= class {
  readAsArrayBuffer(blob) {
    blob.arrayBuffer().then(result => {
      this.result = result;
      this.onloadend();
    });
  }
};

const output = new URL("../public/assets/house/", import.meta.url);
await mkdir(output, { recursive: true });
for (const [name, scene] of [["buggo-house", house], ["gecko-evolution", evolution]]) {
  const glb = await new GLTFExporter().parseAsync(scene, { binary: true });
  const bytes = new Uint8Array(glb);
  const gzip = gzipSync(bytes, { level: 9 });
  await Promise.all([
    writeFile(new URL(name + ".glb", output), bytes),
    writeFile(new URL(name + ".glb.gz", output), gzip)
  ]);
  console.log(`${name} · ${(bytes.length / 1024).toFixed(0)} KB · gzip ${(gzip.length / 1024).toFixed(0)} KB`);
}
