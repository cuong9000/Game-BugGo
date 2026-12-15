import {pathToFileURL} from 'node:url';
const {chromium}=await import(process.env.PLAYWRIGHT_PATH?pathToFileURL(process.env.PLAYWRIGHT_PATH):'playwright-core');
const phase=process.argv[2]||'after',dir='reports/mouse-night/';
import {readFile,writeFile} from 'node:fs/promises';import assert from 'node:assert/strict';
import {replayCombatRacing} from '../../public/mouse/combat-racing.js';
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']}),results=[];
try{for(const mobile of [false,true]){
 const p=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1440,height:900},isMobile:mobile,hasTouch:mobile}),errors=[];let posts=0;
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'&&/WebGL|shader|THREE/.test(m.text()))errors.push(m.text());});await p.route('**/api/me',r=>r.fulfill({json:{user:null,googleEnabled:false}}));await p.route('**/api/scores',r=>{posts++;return r.abort();});
 const view=(await readFile('public/house/view.js','utf8')).replace('  const controls = new OrbitControls(camera, canvas);','  window.__renderer=renderer;const controls = new OrbitControls(camera, canvas);');await p.route('**/house/view.js',r=>r.fulfill({contentType:'text/javascript',body:view}));await p.goto(process.env.BUGGO_URL||'http://127.0.0.1:4174/',{waitUntil:'networkidle'});
 await p.evaluate(async()=>{const{CombatRacing}=await import('/mouse/combat-racing.js');const start=CombatRacing.prototype.start,step=CombatRacing.prototype.step,command=CombatRacing.prototype.command,random=CombatRacing.prototype.random;CombatRacing.prototype.random=function(){this.initialSeed??=this.seed;return random.call(this);};CombatRacing.prototype.start=function(){window.__race=this;window.__events=[];return start.call(this);};const capture=g=>e=>window.__events.push({type:e.type,kind:e.kind,time:g.time,lap:g.lap});CombatRacing.prototype.step=function(){const n=this.events.length;const r=step.call(this);this.events.slice(n).forEach(capture(this));return r;};CombatRacing.prototype.command=function(...args){const n=this.events.length,r=command.apply(this,args);this.events.slice(n).forEach(capture(this));return r;};});
 const surface=p.locator('[data-house-surface]');await surface.focus();await p.keyboard.press('Enter');await p.waitForFunction(()=>document.querySelector('.hub-stage').dataset.houseState==='HOUSE_OVERVIEW');let first=true;

 const stats=[];
 async function shot(label){
  await p.waitForTimeout(420);
  await p.screenshot({path:dir+phase+'-'+(mobile?'mobile':'desktop')+'-'+label+'.jpg',quality:95});
  stats.push({label,...await p.evaluate(()=>({...__renderer.info.memory,...__renderer.info.render}))});
 }
 async function enter(){
  await p.waitForTimeout(350);await surface.focus();
  if(first)await p.keyboard.press('ArrowLeft');
  await p.keyboard.press('Enter');const start=p.locator('[data-mouse=start]');await start.waitFor();
  if(first){await shot('ready');first=false;}
  if(mobile)await start.tap();else await start.click();
  await p.waitForFunction(()=>window.__race?.state==='playing');
 }
 await enter();await shot('start');
 await p.waitForFunction(()=>__race.time>1.4);await shot('race');
 if(phase==='final'){
  await p.waitForFunction(()=>!!__race.cat,null,{timeout:25000});await shot('cat');
  await p.waitForTimeout(960);await shot('chase');
  assert.deepEqual(errors,[]);
  results.push({mobile,stats,errors});console.log(JSON.stringify(results.at(-1)));await p.close();continue;}
 const cdp=await p.context().newCDPSession(p);
 async function holdButtons(actions,ms){const touchPoints=[];for(let i=0;i<actions.length;i++){const b=await p.locator(`[data-hold=${actions[i]}]`).boundingBox();touchPoints.push({x:b.x+b.width/2,y:b.y+b.height/2,id:i+1});}await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints});await p.waitForTimeout(ms);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
 const perf=p.evaluate(()=>new Promise(resolve=>{const samples=[];let last=performance.now();function frame(now){const g=window.__race;if(g?.state==='over'){resolve(samples);return;}if(g?.state==='playing')samples.push({ms:now-last,occluded:document.querySelector('.mouse-game')?.raceDiagnostics?.().occluded??0,calls:__renderer.info.render.calls,triangles:__renderer.info.render.triangles,geometries:__renderer.info.memory.geometries});last=now;requestAnimationFrame(frame);}requestAnimationFrame(frame);})).catch(()=>[]);
 await p.waitForFunction(()=>__race.item!==null,{},{timeout:20000});if(mobile)await p.locator('[data-mouse=item]').tap();else await p.keyboard.press('KeyE');assert.ok(await p.evaluate(()=>__events.some(e=>e.type==='itemUse')));
 await p.waitForFunction(()=>!!__race.cat,{},{timeout:20000});await p.screenshot({path:`reports/mouse-night/${mobile?'mobile':'desktop'}-cat.png`});
 if(mobile)await holdButtons(['right'],580);else{await p.keyboard.down('ArrowRight');await p.waitForTimeout(580);await p.keyboard.up('ArrowRight');}
 await p.waitForTimeout(1050);if(mobile)await holdButtons(['left'],580);else{await p.keyboard.down('ArrowLeft');await p.waitForTimeout(580);await p.keyboard.up('ArrowLeft');}
 await p.waitForFunction(()=>__race.energy>=10,{},{timeout:18000});if(mobile)await p.locator('[data-mouse=cheeseTurbo]').tap();else await p.keyboard.press('KeyQ');assert.ok(await p.evaluate(()=>__events.some(e=>e.type==='combatBoost')));
 await p.waitForFunction(()=>__race.jump>.2,{},{timeout:12000});if(mobile)await p.locator('[data-mouse=trick]').tap();else await p.keyboard.press('KeyF');assert.ok(await p.evaluate(()=>__race.trick));
 if(mobile){await holdButtons(['right'],1300);await holdButtons(['left'],1300);}else{await p.keyboard.down('Space');await p.keyboard.down('KeyD');await p.waitForTimeout(1300);await p.keyboard.up('KeyD');await p.keyboard.up('Space');await p.keyboard.down('KeyA');await p.waitForTimeout(1300);await p.keyboard.up('KeyA');}if(!mobile)assert.ok(await p.evaluate(()=>__events.some(e=>e.type==='drift')));if(await p.evaluate(()=>__race.nitro>=.35)){if(mobile)await p.locator('[data-mouse=nitro]').tap();else await p.keyboard.press('ShiftLeft');}
 await p.keyboard.press('Escape');await p.locator('[data-mouse=resume]').waitFor();const tick=await p.evaluate(()=>__race.tick);await p.waitForTimeout(200);assert.equal(await p.evaluate(()=>__race.tick),tick);await p.locator('[data-mouse=resume]').click();
 await p.keyboard.down('KeyD');await p.waitForTimeout(1900);await p.keyboard.up('KeyD');assert.ok(await p.evaluate(()=>__events.some(e=>e.type==='bump')));await p.screenshot({path:`reports/mouse-night/${mobile?'mobile':'desktop'}-barrier.png`});await p.keyboard.down('KeyA');await p.waitForTimeout(1050);await p.keyboard.up('KeyA');
 await p.locator('[data-result-action=restart]').waitFor({timeout:100000});const frames=await perf;const final=await p.evaluate(()=>({lap:__race.lap,time:__race.time,picked:__race.picked,score:__race.score,rank:__race.finishRank,events:[...new Set(__events.map(e=>e.type))]}));const recorded=await p.evaluate(()=>({seed:__race.initialSeed,trace:__race.trace}));assert.equal(replayCombatRacing(recorded.trace,recorded.seed).score,final.score);assert.equal(final.lap,5);assert.ok(final.events.includes('hazardWarning'));assert.equal(await p.locator('[data-hold=drift]').isVisible(),false);assert.ok(final.picked>=10);assert.match(await p.locator('.mouse-result-detail').textContent(),/5\/5/);await p.waitForTimeout(400);await p.screenshot({path:`reports/mouse-night/${mobile?'mobile':'desktop'}-result.png`});await writeFile(`reports/mouse-night/${mobile?'mobile':'desktop'}-round.json`,JSON.stringify({final,recorded,frames},null,2));
 await p.locator('[data-result-action=restart]').click();await p.waitForFunction(()=>__race.countdown>0&&__race.picked===0);await p.waitForTimeout(200);await p.locator('[data-hud=home]').click();await p.locator('[data-exit-confirm=save]').click();await p.waitForFunction(()=>document.querySelector('.hub-stage').dataset.houseState==='HOUSE_OVERVIEW');
 const memory=[];for(let i=0;i<3;i++){await enter();await p.waitForTimeout(150);await p.locator('[data-hud=home]').click();await p.locator('[data-exit-confirm=save]').click();await p.waitForFunction(()=>document.querySelector('.hub-stage').dataset.houseState==='HOUSE_OVERVIEW');assert.equal(await p.locator('canvas').count(),1);memory.push(await p.evaluate(()=>({...__renderer.info.memory})));}assert.deepEqual(memory.at(-1),memory[1]);assert.deepEqual(errors,[]);assert.equal(posts,0);
 const sorted=frames.map(f=>f.ms).sort((a,b)=>a-b);const result={mobile,stats,...final,frames:frames.length,fps:1000/(sorted.reduce((a,b)=>a+b,0)/sorted.length),p95:sorted[Math.floor(sorted.length*.95)],max:Math.max(...sorted),maxTriangles:Math.max(...frames.map(f=>f.triangles)),maxGeometries:Math.max(...frames.map(f=>f.geometries)),maxCalls:Math.max(...frames.map(f=>f.calls)),occlusionFrames:frames.filter(f=>f.occluded>0).length,memory,errors,guestScorePosts:posts};results.push(result);console.log(JSON.stringify(result));await p.close();
}await writeFile(dir+phase+'-results.json',JSON.stringify(results,null,2));}finally{await browser.close();}
