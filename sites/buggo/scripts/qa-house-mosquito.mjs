import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium} from '../.taste-skill/playwright-core/index.mjs';
const baseline=execFileSync('git',['show','HEAD:sites/buggo/public/assets/house/buggo-house.glb'],{maxBuffer:20*1024*1024}),browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true}),results=[];
await mkdir('reports/house-mosquito',{recursive:true});
try{for(const[width,height]of[[1168,781],[390,844]]){
 const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'}),errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});await page.route('**/api/me',r=>r.fulfill({json:{user:null,googleEnabled:false}}));await page.route('**/__baseline-house.glb',r=>r.fulfill({contentType:'model/gltf-binary',body:baseline}));
 await page.goto('http://127.0.0.1:4173/',{waitUntil:'networkidle'});const surface=page.locator('[data-house-surface]');await surface.focus();await page.keyboard.press('Enter');await page.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='HOUSE_OVERVIEW');await page.waitForTimeout(300);await page.screenshot({path:`reports/house-mosquito/${width}-house.png`});
 const comparison=await page.evaluate(async()=>{
  const {GLTFLoader}=await import('/house/vendor.js'),loader=new GLTFLoader(),[old,current]=await Promise.all([loader.loadAsync('/__baseline-house.glb'),loader.loadAsync('/assets/house/buggo-house.glb')]);
  const fingerprint=async root=>{const meshes=[];root.traverse(n=>{if(!n.isMesh)return;meshes.push({position:n.position.toArray(),rotation:n.quaternion.toArray(),scale:n.scale.toArray(),vertices:Array.from(n.geometry.attributes.position.array),indices:n.geometry.index?Array.from(n.geometry.index.array):null,material:{color:n.material.color?.getHex(),roughness:n.material.roughness,opacity:n.material.opacity}});});const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(meshes)));return [...new Uint8Array(hash)].map(v=>v.toString(16).padStart(2,'0')).join('');};
  const unchanged=[];for(const id of ['hungry-gecko','mouse-smash','ant-smash','jumping-box','ninja-cat'])unchanged.push({id,same:(await fingerprint(old.scene.getObjectByName('characters-'+id)))===(await fingerprint(current.scene.getObjectByName('characters-'+id)))});
  const mascot=current.scene.getObjectByName('characters-crazy-fly');let mosquito=0,wings=0;mascot.traverse(n=>{if(n.userData.species==='mosquito')mosquito++;if(n.userData.motion==='fly-wing')wings++;});
  for(const model of [old.scene,current.scene]){const geometries=new Set(),materials=new Set();model.traverse(n=>{if(n.geometry)geometries.add(n.geometry);if(n.material)materials.add(n.material);});geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());}
  return {unchanged,mosquito,wings};
 });assert.ok(comparison.unchanged.every(r=>r.same));assert.equal(comparison.mosquito,1);assert.equal(comparison.wings,2);
 await surface.focus();await page.keyboard.press('ArrowUp');await page.keyboard.press('Enter');await page.locator('[data-defender=start]').waitFor();await page.locator('[data-defender=start]').click();await page.locator('.hub-game-pause:not([hidden]):not(:disabled)').waitFor();await page.locator('.hub-home').click();await page.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='HOUSE_OVERVIEW');assert.deepEqual(errors,[]);
 results.push({width,height,...comparison,gameEntry:true,returnHome:true,errors});console.log(JSON.stringify(results.at(-1)));await page.close();
}await writeFile('reports/house-mosquito/results.json',JSON.stringify(results,null,2));}finally{await browser.close();}
