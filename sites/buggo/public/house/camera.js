import { CatmullRomCurve3, Vector3 } from "./vendor.js";
import { gateLayout as gate, trailX } from "./gate-layout.js";

const overviewFov = 38;
const overviewTarget = new Vector3(0, 4.02, 0);
const framing = [
  [-6.94, 8.75, -1.98], [6.94, 8.75, -1.98], [3.83, 9.25, -2.22],
  [-6.7, 7.48, -.76], [6.7, 7.48, -.76], [-6.52, .12, 2.45], [6.52, .12, 2.45],
  [-8.39, -.34, 0], [8.39, -.34, 0], [-4.1, -.9, 3.95], [4.1, -.9, 3.95], [0, -.9, 4.81]
].map(point => new Vector3(...point));

function overviewLens(aspect) {
  return Math.max(overviewFov, 2 * Math.atan(.314 / aspect) * 180 / Math.PI);
}

export function overviewDistance(aspect, direction) {
  const right = new Vector3().crossVectors(new Vector3(0, 1, 0), direction).normalize();
  const up = new Vector3().crossVectors(direction, right);
  const tanY = Math.tan(overviewLens(aspect) / 2 * Math.PI / 180);
  const tanX = tanY * aspect;
  const margin = aspect < 1.13 ? .89 : .88;
  return Math.max(...framing.map(point => {
    const offset = point.clone().sub(overviewTarget);
    return offset.dot(direction) + Math.max(
      Math.abs(offset.dot(right)) / (tanX * margin),
      Math.abs(offset.dot(up)) / (tanY * .9)
    );
  }));
}

export function overview(aspect) {
  const direction = new Vector3(aspect < 1.1 ? .27 : .61, aspect < 1.1 ? .37 : .43, 1).normalize();
  const distance = overviewDistance(aspect, direction);
  return {
    position: overviewTarget.clone().addScaledVector(direction, distance),
    target: overviewTarget.clone(),
    distance,
    fov: overviewLens(aspect)
  };
}

export function roomCamera(room, aspect) {
  const origin = new Vector3(room.x, room.y, 0);
  if (room.id === "hungry-gecko") {
    return {
      position: origin.clone().add(new Vector3(0, 1.58, 1.99)),
      target: origin.add(new Vector3(0, 1.00, -.66)),
      fov: Math.min(64, Math.max(40, 2 * Math.atan(.525 / aspect) * 180 / Math.PI))
    };
  }
  const portraitFov = 2 * Math.atan(.54 / aspect) * 180 / Math.PI;
  return {
    position: origin.clone().add(new Vector3(...room.end)),
    target: origin.add(new Vector3(...room.target)),
    fov: Math.min(112, Math.max(54, portraitFov))
  };
}

export function entryCurve(room, start, end) {
  const side = Math.sign(start.x - room.x);
  // The camera lines up with the open frontage before dropping to eye level.
  return new CatmullRomCurve3([
    start.clone(),
    new Vector3(room.x + side * .92, room.y + 3.34, 7.3),
    new Vector3(room.x + room.end[0] * .88, room.y + 1.88, 4.07),
    end.clone()
  ]);
}

export function welcomePose(aspect) {
  const near = 8.8;
  const portraitFraming = Math.max(0, Math.min(1, (.96 - aspect) / .45));
  const halfWidth = .438 + .083 * portraitFraming;
  const fov = Math.max(39.5, 2 * Math.atan(halfWidth / aspect) * 180 / Math.PI);
  return {
    position: new Vector3(gate.x - .33, gate.y + 2.24, gate.z + near),
    target: new Vector3(gate.x, gate.y + 2.40, gate.z - .16),
    fov
  };
}

export function welcomeCurve(start, end) {
  const height = gate.y + 2.24;
  const after = gate.z - 4.8;
  const climb = Math.max(end.position.z + 1.12, gate.z - 8.6);
  return new CatmullRomCurve3([
    start.position.clone(),
    new Vector3(gate.x - .14, height + .03, gate.z + 4.36),
    new Vector3(gate.x, height + .07, gate.z + .32),
    new Vector3(gate.x, height + .14, gate.z - 1.62),
    new Vector3(trailX(after), height + .91, after),
    new Vector3(trailX(climb) * .65 + end.position.x * .35,
      height + (end.position.y - height) * .47, climb),
    end.position.clone()
  ], false, "centripetal");
}

export function welcomeLook(position, start, end, target) {
  const after = gate.z - position.z;
  const settleAt = Math.min(9.0, gate.z - end.position.z - .10);
  const range = Math.max(.4, settleAt - 1.25);
  const t = Math.min(1, Math.max(0, (after - 1.25) / range));
  const blend = t * t * (3 - 2 * t);
  const next = position.z - (start.position.z - start.target.z);
  target.set(
    (start.target.x + (trailX(next) - start.target.x) * t) * (1 - blend) + end.target.x * blend,
    start.target.y * (1 - blend) + end.target.y * blend,
    next * (1 - blend) + end.target.z * blend
  );
  return start.fov + (end.fov - start.fov) * blend;
}
