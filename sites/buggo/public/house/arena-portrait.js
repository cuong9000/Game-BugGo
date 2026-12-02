import { DirectionalLight, HemisphereLight, NeutralToneMapping, PerspectiveCamera, Scene, WebGLRenderer } from "./vendor.js";

export function createArenaPortrait(surface, hero) {
  let renderer;
  try {
    renderer = new WebGLRenderer({ alpha: true, antialias: true, powerPreference: "low-power" });
  } catch {
    return null;
  }
  renderer.toneMapping = NeutralToneMapping;
  const canvas = renderer.domElement;
  canvas.setAttribute("aria-hidden", "true");
  surface.append(canvas);

  const scene = new Scene();
  const camera = new PerspectiveCamera(27, 1, .1, 15);
  camera.position.set(.10, 1.23, 4.95);
  camera.lookAt(0, 1.02, 0);
  const fill = new HemisphereLight(0xfff2cf, 0xe3c9a5, 1.75);
  const key = new DirectionalLight(0xffeed8, 2.32);
  key.position.set(-2, 4.5, 5);
  scene.add(hero, fill, key);

  const parts = new Map();
  hero.traverse(node => {
    const motion = node.userData.motion;
    if (!motion || node === hero) return;
    const tracks = parts.get(motion) ?? [];
    tracks.push({ node, y: node.position.y, sy: node.scale.y });
    parts.set(motion, tracks);
  });
  const head = parts.get("gecko-head")[0].node;
  const jaw = parts.get("arena-jaw")[0];
  const smile = parts.get("arena-smile")[0].node;
  const eyes = parts.get("gecko-gaze");
  const blinks = parts.get("blink");
  for (const motion of ["arena-static-tongue", "fly-bob"]) {
    for (const { node } of parts.get(motion)) node.visible = false;
  }

  let lastFrame = -Infinity;
  let width = 0;
  let height = 0;
  let record = false;

  return {
    reset(newRecord) {
      record = newRecord;
      lastFrame = -Infinity;
    },
    paint(elapsed, reduced) {
      const w = surface.clientWidth;
      const h = surface.clientHeight;
      if (!w || !h) return;
      const resized = w !== width || h !== height;
      if (!resized && elapsed - lastFrame < 33) return;
      if (resized) {
        width = w;
        height = h;
        const fit = Math.min(1, w / h / 1.12);
        camera.fov = 2 * Math.atan(Math.tan(27 * Math.PI / 360) / fit) * 180 / Math.PI;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.7));
        renderer.setSize(w, h, false);
      }
      lastFrame = elapsed;
      const t = reduced ? 1.05 : elapsed / 1000;
      const sway = reduced ? 0 : Math.sin(t * 2.8);
      const bounce = record && !reduced ? Math.abs(Math.sin(t * 4.1)) * .041 : 0;
      hero.position.y = bounce;
      hero.scale.set(1, 1 + sway * .012, 1);
      const dip = Math.min(1, t / .69);
      head.rotation.set(record ? -.12 + sway * .025 : .045 + dip * .23, -.08, record ? sway * .06 : -.125);
      smile.rotation.z = record ? 0 : Math.PI;
      smile.scale.y = record ? .87 : .255;
      jaw.node.position.y = jaw.y - (record ? .055 : 0);
      for (const eye of eyes) eye.node.position.y = eye.y - (record ? 0 : .017);
      const blink = reduced ? 0 : Math.max(0, 1 - Math.abs(t % 3.72 - .97) / .105);
      for (const face of blinks) face.node.scale.y = face.sy * (1 - blink * .90);
      renderer.render(scene, camera);
    },
    destroy() {
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    }
  };
}
