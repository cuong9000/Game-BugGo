import { CircleGeometry, Mesh, MeshBasicMaterial, PlaneGeometry, SRGBColorSpace, TextureLoader } from "./vendor.js";
import { gateLayout as layout } from "./gate-layout.js";
import { finishSurface } from "./surfaces.js";

export async function prepareWelcomeGate(model) {
  const wood = model.getObjectByName("welcome-gate");
  const garden = model.getObjectByName("welcome-gate-garden");
  const useWood = new URLSearchParams(location.search).get("gate") === "wood";
  wood.visible = useWood;
  garden.visible = !useWood;
  const parent = useWood ? wood : garden;
  const door = useWood ? "welcome" : "garden";
  const left = parent.getObjectByName(door + "-door-left");
  const right = parent.getObjectByName(door + "-door-right");
  const texture = await new TextureLoader().loadAsync("/assets/buggo-logo.png");
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  const aspect = texture.image.width / texture.image.height;
  const width = Math.min(2.29, .555 * aspect);
  const sign = new Mesh(
    new PlaneGeometry(width, width / aspect),
    new MeshBasicMaterial({ map: texture, transparent: true, alphaTest: .12, depthWrite: false, toneMapped: false })
  );
  sign.position.set(0, layout.signHeight, layout.signDepth + .005);
  parent.add(sign);

  const light = {
    sweep: { value: -3.01 }, strength: { value: .69 }, attention: { value: 0 }
  };
  const handles = new Set();
  const glints = [];
  const glintGeometry = new CircleGeometry(1, 4);
  for (const hinge of [left, right]) {
    hinge.traverse(node => {
      if (!node.isMesh) return;
      if (node.material.name === "BugGO door wood") {
        node.material = node.material.clone();
        finishSurface(node.material, { ...light, offset: hinge.position.x });
      }
      if (node.material.name === "BugGO door brass") handles.add(node.material);
    });
    const side = Math.sign(hinge.position.x);
    const handleX = side * (.493 - layout.opening);
    for (const [i, dx] of [-.123, .101].entries()) {
      const y = 1.70 + i * .11;
      const sparkle = new Mesh(glintGeometry, new MeshBasicMaterial({
        color: 0xffedb1, transparent: true, opacity: 0, depthWrite: false, toneMapped: false
      }));
      sparkle.position.set(handleX + dx, y, .33);
      sparkle.rotation.z = .165;
      sparkle.visible = false;
      hinge.add(sparkle);
      glints.push({ sparkle, y, delay: (side > 0 ? .18 : 0) + i * .29 });
    }
  }
  let elapsed = .16;

  function updateHandles(value) {
    for (const handle of handles) handle.emissiveIntensity = value;
  }

  return {
    setVisible(value) {
      wood.visible = Boolean(value) && useWood;
      garden.visible = Boolean(value) && !useWood;
    },
    updateCue(seconds) {
      elapsed = (elapsed + Math.min(seconds, .12)) % 4.25;
      const t = Math.min(1, elapsed / 2.18);
      light.sweep.value = -3.45 + 7.16 * t;
      const tails = Math.min(1, 10 * t, 10 * (1 - t));
      light.strength.value = tails * (.7 + light.attention.value * .26);
      updateHandles(.13 + .065 * (1 + Math.cos(elapsed * 3.096)) + light.attention.value * .33);
      for (const { sparkle, y, delay } of glints) {
        const progress = Math.max(0, Math.min(1, (elapsed - .59 - delay) / .82));
        const glow = Math.sin(Math.PI * progress);
        sparkle.visible = glow > .035;
        sparkle.material.opacity = glow * .86;
        sparkle.scale.setScalar(.05 * (.45 + .55 * glow));
        sparkle.position.y = y + progress * .12;
      }
    },
    setAttention(active) {
      light.attention.value = active ? .88 : 0;
      updateHandles(active ? .43 : .14);
    },
    clearSweep() {
      light.strength.value = 0;
      for (const { sparkle } of glints) sparkle.visible = false;
    },
    setAngle(angle) {
      left.rotation.y = angle;
      right.rotation.y = -angle;
    }
  };
}
