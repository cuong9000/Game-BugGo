import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { DirectionalLight, FogExp2, GLTFLoader, HemisphereLight, Scene } from "../public/house/vendor.js";
import { createHouseLighting } from "../public/house/night.js";
import { addLightPools } from "../public/house/daylight.js";
import { woodPlaque } from "../public/house/medallion.js";
import { addSky } from "../public/house/world.js";

test("house night lights follow the gate and six rooms, then restore daylight before gameplay", async () => {
  const asset = await readFile(new URL("../public/assets/house/buggo-house.glb", import.meta.url));
  const {scene:model} = await new GLTFLoader().parseAsync(
    asset.buffer.slice(asset.byteOffset, asset.byteOffset + asset.byteLength), ""
  );
  const scene = new Scene();
  scene.fog = new FogExp2(0xdde7cc, .0079);
  const sky = addSky(scene), plaque = woodPlaque();
  const sun = new DirectionalLight(0xffead0, 2.42);
  const hemi = new HemisphereLight(0xdcf2ff, 0xffccb0, 1.35);
  const fill = new DirectionalLight(0xcbe7ff, .61), rim = new DirectionalLight(0xffca93, 1.15);
  const porch = model.getObjectByName("welcome-gate-garden");
  const clouds = model.getObjectByName("clouds");
  const material = name => porch.children.find(n=>n.material?.name===name).material;
  const pane = material("BugGO warm room"), glass = material("BugGO glass"), lantern = material("BugGO lantern");
  const snapshot = () => [
    ...[sun,hemi,fill,rim].map(light=>[light.intensity,light.color.getHex()]),
    scene.fog.color.getHex(), scene.fog.density, hemi.groundColor.getHex(),
    pane.emissive.getHex(), pane.emissiveIntensity, lantern.emissiveIntensity,
    glass.opacity, plaque.material.emissive.getHex(), clouds.visible, clouds.children[0].scale.toArray()
  ];
  const day = snapshot();
  const lighting = createHouseLighting({model,sky,scene,sun,hemi,fill,rim,plaque});
  const effects = addLightPools(model,{tier:0});
  const lamps = [];
  model.traverse(n=>{if (n.isPointLight) lamps.push(n)});
  const active = () => lamps.filter(l=>l.visible && l.intensity>0);
  const halo = porch.children.find(n=>n.material?.uniforms?.night).material;
  const paneDay = pane.emissiveIntensity, lampDay = lantern.emissiveIntensity;
  const uniforms = sky.material.uniforms;
  effects(true,0);
  assert.deepEqual(snapshot(),day);
  assert.equal(halo.visible,false);

  lighting.set(.5);
  assert.equal(uniforms.night.value,.5);
  assert.ok(sun.intensity < day[0][0] && sun.intensity > .77);
  lighting.set(1);
  lighting.frame(1.6,true,12);
  effects(true,1);
  assert.equal(active().length,3);
  assert.ok(active().every(l=>l.parent===porch));
  assert.ok(pane.emissiveIntensity > paneDay && lantern.emissiveIntensity > lampDay);
  assert.equal(clouds.visible,false);
  assert.equal(halo.visible,true);
  assert.equal(uniforms.clock.value,12);
  assert.ok(uniforms.moonCenter.value.y > uniforms.moonRadius.value);

  lighting.frame(390/844,false,13);
  assert.equal(new Set(active().map(l=>l.parent)).size,6);
  assert.ok(active().every(l=>l.parent.name.startsWith("interior-")));
  assert.ok(uniforms.moonCenter.value.x * uniforms.aspect.value > uniforms.moonRadius.value);
  lighting.set(0);
  effects(false);
  assert.equal(uniforms.night.value,0);
  assert.ok(lamps.every(l=>!l.visible && !l.intensity));
  assert.equal(halo.visible,false);
  assert.deepEqual(snapshot(),day);
});
