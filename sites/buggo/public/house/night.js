import {Color, PointLight} from "./vendor.js";
import {houseRooms} from "./rooms.js";

// The gate, the cutaway and games use one renderer. Snapshot daylight once,
// and keep all night-only lights attached to their respective GLB layers.
export function createHouseLighting({model, sky, scene, sun, hemi, fill, rim, plaque}) {
  const uniforms = sky.material.uniforms;
  const porch = model.getObjectByName("welcome-gate-garden");
  const clouds = model.getObjectByName("clouds");
  const colors = [];
  const levels = [];
  function tint(target, hex) {
    colors.push({target, day:target.clone(), night:new Color(hex)});
  }
  function level(target, key, night) {
    levels.push({target, key, day:target[key], night});
  }

  tint(scene.fog.color, 0x233774);
  level(scene.fog, "density", .012);
  tint(plaque.material.emissive, 0xffd08a);
  tint(hemi.color, 0x93b3ff);
  tint(hemi.groundColor, 0x6851a3);
  level(hemi, "intensity", .53);
  tint(sun.color, 0x829aff);
  level(sun, "intensity", .77);
  tint(fill.color, 0x9588ff);
  level(fill, "intensity", .25);
  tint(rim.color, 0x74bdff);
  level(rim, "intensity", 1.45);

  // Tint only the window curtains on the facade. Some residents also use velvet.
  for (const material of new Set(porch.children.filter(n=>n.isMesh).map(n=>n.material))) {
    switch (material.name) {
      case "BugGO warm room":
        tint(material.emissive, 0xffb044);
        level(material, "emissiveIntensity", 3.6);
        break;
      case "BugGO velvet":
        tint(material.emissive, 0xff8b2d);
        level(material, "emissiveIntensity", 1.12);
        break;
      case "BugGO glass":
        level(material, "opacity", .11);
        break;
      case "BugGO lantern":
        tint(material.emissive, 0xffcd61);
        level(material, "emissiveIntensity", 5);
        break;
    }
  }

  const lamps = [];
  function lamp(parent,x,y,z,power,range) {
    const light = new PointLight(0xffb654,0,range,1.65);
    light.position.set(x,y,z);
    light.visible=false;
    parent.add(light);
    lamps.push(light);
    level(light, "intensity", power);
  }
  for (const side of [-1,1]) lamp(porch,side*1.68,2.38,1.04,5.6,4.5);
  lamp(porch,0,1.53,1.96,3.7,4.6);

  const panes = new Set();
  for (const {id} of houseRooms) {
    const room = model.getObjectByName("interior-"+id);
    lamp(room,0,2.62,1.02,15.4,5.1);
    room.traverse(node=>{
      if(node.material?.name==="BugGO window")panes.add(node.material);
    });
  }
  for (const pane of panes) {
    tint(pane.emissive,0x273ca1);
    level(pane,"emissiveIntensity",.45);
  }

  for (const cloud of clouds.children) {
    // Clip tracks animate position, so fade their size around the pivot.
    for (const axis of ["x","y","z"]) level(cloud.scale,axis,.001);
  }
  let amount = 0;
  let activeGate;
  function set(value) {
    if (value === amount) return;
    amount = uniforms.night.value = value;
    for (const {target,day,night} of colors) target.lerpColors(day,night,value);
    for (const {target,key,day,night} of levels) target[key] = day+(night-day)*value;
    if (!value) {
      for (const light of lamps) light.visible = false;
      activeGate = undefined;
    }
    clouds.visible = value<1;
  }

  // Place the moon in clear sky to the left of the sign, above it on phones.
  function frame(aspect,atGate,clock) {
    if (!amount) return;
    // Both sets are in the scene during the fly-through. Only light the
    // current one, avoiding a separate nine-light shader for that journey.
    if (atGate !== activeGate) {
      for (const light of lamps) light.visible = (light.parent === porch) === atGate;
      activeGate = atGate;
    }
    const portrait = Math.max(0,Math.min(1,(1.22-aspect)*1.8));
    uniforms.aspect.value = aspect;
    uniforms.clock.value = clock;
    // On square screens there is very little sky below the toolbar.
    // Use the space between the logo and the controls in the overview.
    const aboveRooms = !atGate && aspect>=.8;
    const moonY = atGate ? .071+.06*portrait : .059+.122*portrait;
    uniforms.moonCenter.value.set(.5-Math.min(aboveRooms ? .235 : .31,.30/aspect),
      aboveRooms ? .059 : moonY);
    uniforms.moonRadius.value = Math.min(.09*aspect, (atGate ? .046 : .036)+portrait*.01);
  }
  return {set,frame};
}
