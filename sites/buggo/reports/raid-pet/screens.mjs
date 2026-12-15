import {pathToFileURL} from 'node:url';
import {readFile,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_PATH?pathToFileURL(process.env.PLAYWRIGHT_PATH):'playwright-core');
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
const phase=process.argv[2]||'after',dir='reports/raid-pet/';
try{
for(const width of [1440,390]){
 const mobile=width<650,errors=[];
 const p=await browser.newPage({viewport:{width,height:mobile?844:900},isMobile:mobile,hasTouch:mobile,reducedMotion:'no-preference'});
 p.setDefaultTimeout(18000);
 p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)});
 p.on('console',m=>{if(m.type()==='error'){console.log(m.text().slice(0,160));errors.push(m.text().slice(0,160))}});
 await p.route('**/api/**',r=>r.fulfill({json:{user:null,googleEnabled:false,entries:[]}}));
 const view=(await readFile('public/house/view.js','utf8')).replace('const controls = new OrbitControls(camera, canvas);','window.__scene=scene;const controls = new OrbitControls(camera, canvas);');
 await p.route('**/house/view.js',r=>r.fulfill({contentType:'text/javascript',body:view}));
 await p.goto(new URL('/?houseStats=1',process.env.BUGGO_URL||'http://127.0.0.1:4174/').href);
 await p.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='WELCOME_GATE');
 await p.evaluate(async()=>{const {HomeDefender}=await import('/home-defender/engine.js');const start=HomeDefender.prototype.start;HomeDefender.prototype.start=function(...args){window.__game=this;const result=start.apply(this,args);this.spawnEdge=()=>{};return result;};});
 const surface=p.locator('[data-house-surface]');await surface.focus();await p.keyboard.press('Enter');
 await p.waitForFunction(()=>document.querySelector('.hub-stage').dataset.houseState==='HOUSE_OVERVIEW');
 await surface.focus();for(const k of ['ArrowUp','Enter'])await p.keyboard.press(k);
 const shot=async(name,clip)=>{await p.waitForTimeout(300);await p.screenshot({path:dir+phase+'-'+width+'-'+name+'.jpg',quality:95,clip});};
 await p.locator('[data-defender=start]').click();await p.waitForFunction(()=>window.__game?.state==='playing');
 const checkRig=phase!=='before';
 if(checkRig)assert.equal(await p.evaluate(()=>__scene.getObjectByName('raid-gecko').visible),false);
 await p.evaluate(()=>{__game.coins=250;__game.finishWave()});
 await p.locator('.defender-card--shop').waitFor();
 const checkIcons=async level=>{
  if(!checkRig)return;
  const icons=p.locator('[data-pet-level="'+level+'"] img');
  await icons.first().waitFor();
  await icons.evaluateAll(nodes=>Promise.all(nodes.map(n=>n.decode())));
  assert.ok(await icons.evaluateAll(nodes=>nodes.every(n=>n.naturalWidth===256&&n.width>0)));
 };
 await checkIcons(1);await shot('shop');
 await p.locator('[data-shop-type="pet"] button[data-defender="buy"]').first().click();
 await p.waitForFunction(()=>__game.pet.owned);
 if(checkRig){
  await p.locator('.defender-slot-main:has(.defender-pet-art)').click();
  await p.locator('.defender-weapon-details-art .defender-pet-art').first().waitFor({state:'attached'});
  await shot('inventory');
  if(mobile)assert.ok(await p.locator('.defender-slot-details').evaluate(panel=>{
   const bounds=panel.getBoundingClientRect(),clip=panel.closest('.game-popup-content').getBoundingClientRect();
   return bounds.top>=clip.top-2&&bounds.bottom<=clip.bottom+2;
  }),'the complete companion detail must be visible after tapping the pet slot');
 }
 await p.locator('[data-defender=next]').click();await p.waitForFunction(()=>__game.state==='playing'&&__game.wave===2);
 await p.waitForTimeout(650);
 await shot('playing');
 const metrics=await p.evaluate(async()=>{let n=0;const t=performance.now();while(performance.now()-t<1200){await new Promise(requestAnimationFrame);n++}return {...houseStats(),fps:+(1000*n/(performance.now()-t)).toFixed(1),diagnostics:document.querySelector('.defender-game').defenderDiagnostics()}});
 console.log(width,metrics.fps,metrics.calls,metrics.triangles);

 const clip={x:width/2-170,y:mobile?265:305,width:340,height:290};
 const skills=[];
 if(checkRig)await p.evaluate(()=>{window.rig=__scene.getObjectByName('raid-gecko');__game.weapons[0].cooldown=80});
 for(const level of [1,2,3,4]){
  await p.evaluate(async level=>{const {PET_LEVEL_XP}=await import('/home-defender/config-v3.js');__game.pet.xp=PET_LEVEL_XP[level-1];__game.syncPetEvolution()},level);
  await p.waitForFunction(level=>document.querySelector('.defender-slot [data-pet-level="'+level+'"]'),level);
  await checkIcons(level);await p.waitForTimeout(730);await shot('stage'+level,clip);
  if(!checkRig)continue;
  const prev=await p.evaluate(level=>{
   const g=__game,pet=g.pet;pet.cooldown=0;
   const target=g.spawnEnemy('mosquito',pet.x-(level===1?.65:1.76),pet.z+.45);
   target.hp=target.maxHp=200;target.speed=0;
   if(level===4)for(let k=1;k<=3;k++){const e=g.spawnEnemy('fly',pet.x-k*.6,pet.z+1.72);e.speed=0}
   return g.petDamage;
  },level);
  await p.waitForFunction(prev=>__game.petDamage>prev,prev);
  const cue=await p.evaluate(()=>({jaw:rig.getObjectByName('jaw').rotation.x,heading:rig.rotation.y,damage:__game.petDamage,skill:__game.pet.level,state:__game.pet.state}));
  assert.ok(cue.jaw>.2&&cue.heading<0,JSON.stringify(cue));skills.push(cue);
  await p.screenshot({path:dir+phase+'-'+width+'-skill'+level+'.jpg',clip,quality:96});
  await p.evaluate(()=>{__game.enemies.length=0;__game.crystals.length=0});
  await p.waitForFunction(()=>__game.pet.state==='follow');
  await p.waitForTimeout(170);
 }
 const session=await p.context().newCDPSession(p);
 const touch=(type,touchPoints)=>session.send('Input.dispatchTouchEvent',{type,touchPoints});
 if(mobile){
  const box=await p.locator('.defender-joystick').boundingBox();
  const x=box.x+box.width/2,y=box.y+box.height/2;
  await touch('touchStart',[{x,y}]);await touch('touchMove',[{x:x+42,y}]);
 }else await p.keyboard.down('KeyD');
 const movement=[];
 for(const distance of [1.15,2.4,3.65]){
  await p.waitForFunction(x=>__game.player.x>x,distance);
  if(checkRig)movement.push(await p.evaluate(()=>({tick:__game.tick,hero:__game.player.x,pet:__game.pet.x,visual:rig.position.x,heading:rig.rotation.y,foot:rig.getObjectByName('fore-left').position.z,tail:rig.getObjectByName('tail-3').rotation.y})));
  await p.screenshot({path:dir+phase+'-'+width+'-run'+movement.length+'.jpg',quality:93});
 }
 if(mobile)await touch('touchEnd',[]);else await p.keyboard.up('KeyD');
 await p.waitForFunction(()=>__game.pet.x>0);
 await shot('follow');
 await p.locator('[data-hud=pause]').click();
 const tick=await p.evaluate(()=>__game.tick);await p.waitForTimeout(250);
 assert.equal(await p.evaluate(()=>__game.tick),tick);
 await p.locator('[data-defender=resume]').click();
 if(checkRig){
  assert.ok(movement[2].visual>movement[0].visual&&movement[2].pet>movement[0].pet);
  assert.ok(movement.some(sample=>sample.heading>1));
  assert.notEqual(movement[0].tail,movement[2].tail);
  await p.evaluate(()=>{__game.pet.retreat=.52});
  await p.waitForFunction(()=>!rig.visible);
  await p.waitForFunction(()=>rig.visible&&__game.pet.retreat===0);
  await p.emulateMedia({reducedMotion:'reduce'});await p.waitForTimeout(390);
  const pose=()=>p.evaluate(()=>[rig.getObjectByName('tail-4').rotation.y,rig.getObjectByName('head').rotation.x]);
  const still=await pose();await p.waitForTimeout(360);assert.deepEqual(await pose(),still);
 }
 await p.locator('[data-hud=home]').click();await p.locator('[data-exit-confirm=save]').click();await p.waitForFunction(()=>document.querySelector('.hub-stage').dataset.houseState==='HOUSE_OVERVIEW');
 await writeFile(dir+phase+'-'+width+'.json',JSON.stringify({metrics,skills,movement,errors},null,2));assert.deepEqual(errors,[]);await p.close();
}
}finally{await browser.close()}