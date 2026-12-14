import { PlaneGeometry, CircleGeometry, Mesh, MeshBasicMaterial, SRGBColorSpace, TextureLoader } from "./vendor.js";
import { medallion, brand } from "./medallion.js";
import { finishSurface } from "./surfaces.js";

export async function prepareWelcomeGate(model, probe) {
  const parent = model.getObjectByName("welcome-gate-garden");
  const left = parent.getObjectByName("garden-door-left");
  const right = parent.getObjectByName("garden-door-right");
  const texture = await new TextureLoader().loadAsync("/assets/buggo-logo.png");
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  const sign = brand(texture);
  sign.position.set(0, 7.04, .56);
  const {root:button,enamel} = medallion(probe);
  button.position.set(0,1.8,.44);
  parent.add(sign,button);
  // Interior light spilling through the gap between the two moving leaves.
  const spill = new Mesh(new PlaneGeometry(2.31,3.1),new MeshBasicMaterial({
    color:0xffecb5, transparent:true, depthWrite:false, toneMapped:false, opacity:0
  }));
  spill.position.set(0,1.8,-.12);
  parent.add(spill);
  let pressed = false, time = 0, signHeight = 7.04;
  const sweep = {value:-2};
  enamel.material.onBeforeCompile = shader => {
    shader.uniforms.gloss = sweep;
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform float gloss;")
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
      float streak = normal.x - normal.y*.44 - gloss;
      totalEmissiveRadiance += vec3(.33,.29,.16)*exp(-160.*streak*streak);`);
  };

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
    const handleX = side * (.81 - 1.16);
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
    resize(aspect) {
      const portrait = Math.min(1,Math.max(0,(1-aspect)*2));
      signHeight = 7.04 + portrait*2.46;
      sign.position.y=signHeight;
      sign.scale.setScalar(1+portrait*.5);
    },
    setVisible(value) { parent.visible = value; },
    press(value) {
      pressed = value;
      button.position.z = value ? .34 : .44;
    },
    transition(p) {
      button.visible = p < 1;
      button.scale.setScalar(Math.max(.001,1-p*p));
      enamel.material.emissiveIntensity = .14 + Math.sin(p*Math.PI)*1.5;
    },
    updateCue(seconds) {
      time += seconds;
      sweep.value = (time % 4.5)*1.6-1;
      sign.position.y = signHeight + .043*Math.sin(time*1.83);
      button.scale.setScalar(pressed ? .94 : light.attention.value ? 1.06 : 1+.018*Math.sin(time*2.9));
      enamel.material.emissiveIntensity=.14+light.attention.value*.26+Math.max(0,Math.cos(time*1.5))**36*.36;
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
      sweep.value=-2;
      light.strength.value = 0;
      for (const { sparkle } of glints) sparkle.visible = false;
    },
    setAngle(angle) {
      spill.material.opacity=.78*Math.sin(Math.min(Math.PI,angle*1.95));
      left.rotation.y = angle;
      right.rotation.y = -angle;
    }
  };
}
