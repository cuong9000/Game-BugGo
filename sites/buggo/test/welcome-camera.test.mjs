import assert from "node:assert/strict";
import test from "node:test";
import { overview, welcomeCurve, welcomeLook, welcomePose } from "../public/house/camera.js";
import { gateLayout as gate } from "../public/house/gate-layout.js";
import { Vector3 } from "../public/house/vendor.js";

test("welcome camera approaches through the clear doorway before climbing to the house", () => {
  for (const aspect of [.35, .42, .462, .75, 1, 1.6, 2.25]) {
    const start = welcomePose(aspect);
    const end = overview(aspect);
    const curve = welcomeCurve(start, end);
    const samples = curve.getPoints(450);
    let previous = start.position.z;
    let crossed = false;
    for (const point of samples) {
      assert.ok(point.z <= previous + .014, "the camera keeps moving toward the house");
      previous = point.z;
      if (Math.abs(point.z - gate.z) < 2.10) {
        crossed = true;
        assert.ok(Math.abs(point.x - gate.x) < gate.opening - .72, "clears the two opened door leaves");
        assert.ok(point.y > gate.y + .8 && point.y < gate.y + gate.spring - .2, "clears the threshold and arch");
      }
    }
    assert.equal(crossed, true);
    assert.ok(end.position.y > start.position.y);
    assert.ok(samples.at(-1).distanceTo(end.position) < .0001);
    const target = new Vector3();
    assert.equal(welcomeLook(start.position, start, end, target), start.fov);
    assert.ok(target.distanceTo(start.target) < .0001);
    assert.ok(Math.abs(welcomeLook(end.position, start, end, target) - end.fov) < .0001);
    assert.ok(target.distanceTo(end.target) < .0001);
  }
});
