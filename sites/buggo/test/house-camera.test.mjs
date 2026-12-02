import assert from "node:assert/strict";
import test from "node:test";
import { entryCurve, overview, roomCamera } from "../public/house/camera.js";
import { houseRooms, roomDepth } from "../public/house/rooms.js";
import { Vector3 } from "../public/house/vendor.js";

test("every camera route enters through the clear frontage of its room", () => {
  for (const aspect of [.38, .46, .72, 1, 1.4, 1.75, 2.25]) {
    const initial = overview(aspect);
    for (const azimuth of [-.42, 0, .7]) {
      for (const polar of [.83, 1.04, 1.44]) {
        const start = initial.target.clone().add(new Vector3().setFromSphericalCoords(initial.distance * .81, polar, azimuth));
        for (const room of houseRooms) {
          const end = roomCamera(room, aspect);
          const curve = entryCurve(room, start, end.position);
          assert.ok(curve.getPointAt(1).distanceTo(end.position) < 1e-6);
          for (const point of curve.getPoints(260)) {
            if (point.z > roomDepth / 2 + .18) continue;
            assert.ok(
              Math.abs(point.x - room.x) < 1.1 && point.y > room.y + 1.25 && point.y < room.y + 2.61 && point.z > 1.7,
              room.id + " enters its unobstructed aisle"
            );
          }
        }
      }
    }
  }
});
