import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { gunzipSync } from "node:zlib";
import { createAmbient } from "../public/house/ambient.js";
import { Group } from "../public/house/vendor.js";
import { houseRooms } from "../public/house/rooms.js";
import { gateLayout } from "../public/house/gate-layout.js";
import { gameForRoom } from "../public/framework/registry.js";
import { qualityControl } from "../public/house/daylight.js";

test("shipped cottage keeps both hinges, six registered rooms and their moving occupants", async () => {
  const file = new URL("../public/assets/house/buggo-house.glb",import.meta.url);
  const bytes = await readFile(file);
  assert.ok(bytes.equals(gunzipSync(await readFile(new URL(file.href+".gz")))));
  const {nodes,materials} = JSON.parse(bytes.subarray(20,20+bytes.readUInt32LE(12)).toString());
  const named = name => nodes.find(n=>n.name===name);
  const gate = named("welcome-gate-garden");
  const orchard = gate.children.map(i=>nodes[i]).filter(n=>n.extras?.motion==="orchard-sway");
  assert.equal(orchard.length,6);
  const pivots = new Group();
  for (const crown of orchard) {
    const node = new Group();
    node.userData = crown.extras;
    pivots.add(node);
  }
  const breeze = createAmbient(pivots);
  breeze.update(.05);
  for(const pivot of pivots.children) assert.ok(Math.abs(pivot.rotation.z)>0 && Math.abs(pivot.rotation.z)<.02);
  breeze.reset();
  for(const pivot of pivots.children) assert.equal(pivot.rotation.z,0);
  for(const [sign,side] of [[-1,"left"],[1,"right"]]){
    assert.equal(orchard.filter(n=>n.extras.direction===sign).length,3);
    const hinge=named("garden-door-"+side);
    assert.ok(gate.children.includes(nodes.indexOf(hinge)));
    assert.ok(hinge.extras.hinge);
    assert.ok(Math.abs((hinge.translation?.[0] ?? hinge.matrix[12])-sign*gateLayout.opening)<1e-5);
  }
  assert.equal(houseRooms.length,6);
  for(const {id} of houseRooms){
    assert.equal(gameForRoom(id).roomId,id);
    for(const layer of ["shell-","interior-","characters-"]) assert.ok(named(layer+id)?.children.length);
    assert.ok(named("characters-"+id).children.some(i=>nodes[i].extras?.motion));
  }
  for(const finish of ["glass","door brass","plaster","wood","velvet","stone","foliage","citrus","petals"])
    assert.ok(materials.some(m=>m.name==="BugGO "+finish),finish);
});

test("house quality ignores isolated stalls, reduces the shadow budget and honors a fixed tier", t=>{
  const renderer={shadowMap:{}};
  const shadow={mapSize:{set(w){this.width=w;}}};
  const host={location:globalThis.location,matchMedia:globalThis.matchMedia};
  t.after(()=>{for(const [k,v] of Object.entries(host)) if(v===undefined)delete globalThis[k];else globalThis[k]=v;});
  globalThis.matchMedia=()=>({matches:false});
  globalThis.location={search:""};
  const q=qualityControl(renderer,{shadow});
  for(let i=0;i<100;i++)q.sample(i===0?110:16);
  assert.equal(q.tier,2);
  for(let i=0;i<100;i++)q.sample(37);
  assert.equal(shadow.mapSize.width,1024);
  for(let i=0;i<100;i++)q.sample(37);
  assert.equal(q.tier,0);
  assert.equal(shadow.mapSize.width,512);
  globalThis.location.search="?quality=high";
  const fixed=qualityControl(renderer,{shadow});
  for(let i=0;i<150;i++)fixed.sample(38);
  assert.equal(fixed.tier,2);
  assert.equal(shadow.mapSize.width,2048);
});
