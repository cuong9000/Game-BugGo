import { CircleGeometry, Color, Group, Mesh, MeshBasicMaterial, ShaderMaterial, SphereGeometry } from "./vendor.js";
import { EVOLUTION_STAGES, stagePose } from "../gameplay/evolution-stages.js";
import { clamp } from "./arena-layout.js";

const stageColors = EVOLUTION_STAGES.map(stage => ({ accent: new Color(stage.accent), markings: new Color(stage.markings) }));
const colorsByPart = new Map([
  [0x7dc52e, "skin"], [0x69ad2b, "back"], [0x88c937, "muzzle"], [0x93cd38, "muzzle"],
  [0xa5d542, "pads"], [0xa0d43d, "pads"], [0xcde064, "belly"], [0xbdcf56, "bellyLine"], [0x467729, "nostrils"],
  [0xf5ab44, "markings"], [0xeab357, "markings"], [0xf0aa3a, "markings"], [0xf4ad46, "markings"],
  [0xf3b04a, "markings"], [0xffc95d, "markings"], [0x8aa749, "crest"], [0xfce098, "crestEdge"]
]);

export function connectEvolutionRig(hero, {housePalette = false} = {}) {
  const rest = new Map();
  const tintable = new Map();
  const byPart = new Map();
  hero.traverse(node => {
    const part = node.userData.motion;
    if (part) {
      const matches = byPart.get(part) ?? [];
      matches.push(node);
      byPart.set(part, matches);
      rest.set(node, { position: node.position.clone(), rotation: node.rotation.clone(), scale: node.scale.clone() });
    }
    const material = node.material;
    const pigment = colorsByPart.get(material?.color?.getHex());
    if (pigment) tintable.set(material, pigment);
  });

  const torso = byPart.get("evo-torso")[0];
  const head = byPart.get("gecko-head")[0];
  const tail = byPart.get("gecko-tail")[0];
  const arms = byPart.get("evo-arm");
  const legs = byPart.get("evo-leg");
  const eyes = byPart.get("evo-eye");
  const marks = byPart.get("evo-mark");
  const fins = byPart.get("evo-fin");
  const regalia = byPart.get("evo-regalia")[0];
  const warmIvory = new Color(0xfff1b9);
  const gold = new Color(0xffcf45);
  const colors = {
    skin: new Color(), back: new Color(), muzzle: new Color(), pads: new Color(),
    belly: new Color(), bellyLine: new Color(), nostrils: new Color(), markings: new Color(),
    crest: new Color(), crestEdge: new Color()
  };
  const shape = { accent: colors.skin };

  return {
    pose(age, light = 0) {
      stagePose(age, shape);
      const torsoBase = rest.get(torso);
      const youth = clamp((6 - age) / 5, 0, 1);
      torso.scale.set(shape.torsoWidth, shape.torsoHeight, shape.torsoDepth);
      torso.position.set(torsoBase.position.x * shape.torsoWidth,
        torsoBase.position.y * (shape.torsoHeight * .62 + shape.legLength * .38), torsoBase.position.z + youth * .11);

      head.position.y = shape.headHeight;
      head.position.z = rest.get(head).position.z - youth * .23;
      head.scale.set(shape.headSize, shape.headSize, shape.headSize);
      tail.position.y = rest.get(tail).position.y * shape.legLength;
      tail.scale.set(shape.tailLength, shape.tailHeight, .62 + shape.tailHeight * .35);

      for (const arm of arms) {
        const base = rest.get(arm);
        arm.position.x = base.position.x * shape.torsoWidth;
        arm.position.y = base.position.y * shape.torsoHeight;
        arm.scale.setScalar(shape.armLength);
        arm.rotation.z = base.rotation.z + arm.userData.direction * shape.armPitch;
      }
      for (const leg of legs) {
        const { position } = rest.get(leg);
        leg.position.x = position.x * shape.stance;
        leg.scale.set(.72 + shape.stance * .28, shape.legLength, .78 + shape.legLength * .22);
      }
      for (const eye of eyes) eye.scale.set(shape.eyeSize, shape.eyeSize * shape.eyeRoundness, shape.eyeSize);
      for (const mark of marks) {
        const reveal = clamp((age - mark.userData.age + .6) / .6, 0, 1);
        mark.visible = reveal > 0;
        if (mark.visible) mark.scale.copy(rest.get(mark).scale).multiplyScalar(reveal);
      }
      if (housePalette) {
        // Grow the natural markings without replacing the house skin with level colours.
        for (const fin of fins) fin.visible = false;
        regalia.visible = false;
        colors.skin.setHex(0x7dc52e);
        return shape;
      }
      for (const fin of fins) {
        const reveal = clamp((age - fin.userData.age + .58) / .58, 0, 1);
        fin.visible = reveal > 0;
        if (fin.visible) fin.scale.copy(rest.get(fin).scale).multiplyScalar(reveal * (.52 + .103 * (age - 4)));
      }
      const royalReveal = clamp((age - 9.38) / .62, 0, 1);
      regalia.visible = royalReveal > 0;
      if (regalia.visible) regalia.scale.copy(rest.get(regalia).scale).multiplyScalar(royalReveal);

      const index = Math.floor(age) - 1;
      const mix = age - index - 1;
      const from = stageColors[index];
      const to = stageColors[Math.min(index + 1, stageColors.length - 1)];
      const strength = (age - 1) / (stageColors.length - 1);
      const golden = clamp(age - 9, 0, 1);
      colors.skin.lerpColors(from.accent, to.accent, mix);
      colors.markings.lerpColors(from.markings, to.markings, mix);
      colors.back.copy(colors.skin).multiplyScalar(.72);
      colors.muzzle.copy(colors.skin).lerp(warmIvory, .18);
      colors.pads.copy(colors.skin).lerp(warmIvory, .29);
      colors.belly.copy(warmIvory).lerp(colors.skin, .18);
      colors.bellyLine.copy(colors.belly).multiplyScalar(.84);
      colors.nostrils.copy(colors.back).multiplyScalar(.52);
      colors.crest.copy(colors.skin).lerp(colors.markings, .25 + golden * .47);
      colors.crestEdge.copy(colors.crest).lerp(gold, .79 * clamp((age - 7.8) / 2.2, 0, 1)).lerp(warmIvory, .26);
      for (const [material, pigment] of tintable) {
        material.color.copy(colors[pigment]);
        const skin = pigment === "skin" || pigment === "back" || pigment === "muzzle" || pigment === "pads" ||
          pigment === "crest" || pigment === "crestEdge";
        material.emissive?.copy(golden > 0 ? gold : colors.skin);
        material.emissiveIntensity = skin ? light * (.14 + strength * .44) + golden * .17 : 0;
      }
      return shape;
    }
  };
}

export function createGrowthEffects(hero) {
  const ringMaterial = new ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { accent: { value: new Color() }, strength: { value: .60 } },
    vertexShader: `
      varying vec2 radial;
      void main() {
        radial = uv * 2.0 - 1.0;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec2 radial;
      uniform vec3 accent;
      uniform float strength;
      void main() {
        float edge = abs(length(radial) - 0.72);
        float light = 1.0 - smoothstep(0.015, 0.19, edge);
        float core = 1.0 - smoothstep(0.008, 0.051, edge);
        gl_FragColor = vec4(mix(accent, vec3(1.0, 0.98, 0.90), core * 0.71), (light * 0.35 + core * 0.65) * strength);
        #include <colorspace_fragment>
      }
    `
  });
  const ring = new Mesh(new CircleGeometry(1, 44), ringMaterial);
  ring.name = "evolution-ground-ring";
  ring.position.set(-.19, .011, .08);
  ring.scale.set(1.37, .91, 1);
  ring.rotation.x = -Math.PI / 2;
  hero.add(ring);

  const glowMaterial = new ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { strength: { value: 0 } },
    vertexShader: `
      varying vec2 radial;
      void main() {
        radial = uv * 2.0 - 1.0;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec2 radial;
      uniform float strength;
      void main() {
        float r = length(radial);
        float soft = 1.0 - smoothstep(0.14, 1.0, r);
        float rim = (1.0 - smoothstep(0.0, 0.2, abs(r - 0.66))) * 0.23;
        gl_FragColor = vec4(vec3(1.0, 0.69, 0.13), (soft * 0.78 + rim) * strength);
      }
    `
  });
  const glow = new Mesh(new CircleGeometry(1, 42), glowMaterial);
  glow.name = "evolution-golden-glow";
  glow.position.set(-.23, 1.17, -.85);
  glow.scale.set(1.54, 1.42, 1);
  glow.visible = false;
  hero.add(glow);
  const group = new Group();
  group.visible = false;
  hero.add(group);
  const geometry = new SphereGeometry(1, 8, 6);
  const ivory = new Color(0xfff9d6);
  const particles = Array.from({ length: 20 }, () => {
    const material = new MeshBasicMaterial({ transparent: true, depthWrite: false });
    const mote = new Mesh(geometry, material);
    group.add(mote);
    return mote;
  });

  return (progress, age, accent, elapsed, reduced) => {
    const golden = clamp(age - 9, 0, 1);
    const strength = (age - 1) / (stageColors.length - 1);
    ringMaterial.uniforms.accent.value.copy(accent);
    ringMaterial.uniforms.strength.value = .54 + strength * .24 + Math.sin(Math.PI * progress) * .14;
    glow.visible = golden > .015;
    if (glow.visible) {
      const pulse = reduced ? 0 : Math.sin(elapsed * 3.4);
      glowMaterial.uniforms.strength.value = (.42 + pulse * .055) * golden;
    }
    group.visible = !reduced && progress > 0 && progress < 1;
    if (!group.visible) return;
    const count = Math.round(7 + strength * 13);
    for (const [index, mote] of particles.entries()) {
      mote.visible = index < count;
      if (!mote.visible) continue;
      const fraction = clamp((progress - index % 3 * .055) / .74, 0, 1);
      const angle = index * 2.4 + fraction * .7;
      const distance = .46 + fraction * (.46 + strength * .29);
      const radius = (.024 + strength * .020 + (index % 4) * .009) * (.75 + fraction * .25);
      mote.position.set(Math.cos(angle) * distance, .23 + (index % 4) * .25 + .37 * fraction,
        .30 + Math.sin(angle) * .43);
      mote.scale.setScalar(radius);
      mote.material.color.copy(accent).lerp(ivory, index % 2 ? .54 : .24);
      mote.material.opacity = Math.sin(Math.PI * fraction) * (.63 + strength * .27);
    }
  };
}
