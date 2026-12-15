import assert from 'node:assert/strict';
import {writeFile,readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
const {chromium}=await import(process.env.PLAYWRIGHT_PATH?pathToFileURL(process.env.PLAYWRIGHT_PATH):'playwright-core');
const phase=process.argv[2]||'after',dir='reports/roach-3d/';
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:["--enable-unsafe-swiftshader"]}),results=[];
try{for(const mobile of [true]){
 const p=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1440,height:900},reducedMotion:'reduce',isMobile:mobile,hasTouch:mobile}),errors=[];let posts=0;
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'&&/WebGL|shader|THREE/.test(m.text()))errors.push(m.text());});
 await p.route('**/api/me',r=>r.fulfill({json:{user:null,googleEnabled:false}}));await p.route('**/api/scores',r=>{posts++;return r.abort();});
 const viewSource=(await readFile('public/house/view.js','utf8')).replace('  const controls = new OrbitControls(camera, canvas);','  window.__renderer=renderer; const controls = new OrbitControls(camera, canvas);');
 await p.route('**/house/view.js',r=>r.fulfill({contentType:'text/javascript',body:viewSource}));
 await p.goto('http://127.0.0.1:4174/',{waitUntil:'networkidle'});
 await p.evaluate(async()=>{const {RoachRunner}=await import('/cockroach/runner-engine.js');const step=RoachRunner.prototype.step;RoachRunner.prototype.step=function(){window.__roach=this;return step.call(this);};});
 const surface=p.locator('[data-house-surface]');await surface.focus();await p.keyboard.press('Enter');await p.waitForFunction(()=>document.querySelector('.hub-stage').dataset.houseState==='HOUSE_OVERVIEW');

 await surface.focus();await p.keyboard.press('ArrowRight');await p.keyboard.press('Enter');
 const start=p.locator('[data-roach=start]');await start.waitFor();
 for(const [width,height] of [[1440,900],[1024,768],[768,1024],[390,844],[320,568],[568,320],[844,390]]){
  await p.setViewportSize({width,height});await p.waitForTimeout(480);
  const info=await p.evaluate(()=>{
   const el=document.querySelector('.roach-card'),btn=el.querySelector('.button'),b=btn.getBoundingClientRect();
   const visible=[...el.children].every(n=>{const r=n.getBoundingClientRect();return r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight;});
   return {visible,active:btn.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)),canvases:document.querySelectorAll('canvas').length};
  });
  results.push({width,height,...info});console.log(width,height,info);
  await p.screenshot({path:dir+'reduced-'+width+'.jpg',quality:92});
 }
 await start.tap();
 await p.waitForFunction(()=>window.__roach?.state==='playing');
 for(const [width,height] of [[844,390],[568,320],[320,568],[390,844]]){
  await p.setViewportSize({width,height});await p.waitForTimeout(490);
  assert.ok(await p.evaluate(()=>['[data-roach=dash]','[data-hud=pause]','[data-hud=home]'].every(q=>{
   const el=document.querySelector(q),r=el.getBoundingClientRect();
   return el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
  })));
  await p.screenshot({path:dir+'play-'+width+'.jpg',quality:92});
 }
 assert.deepEqual(errors,[]);assert.equal(posts,0);assert.ok(results.every(v=>v.visible&&v.active&&v.canvases===1));
}}finally{await writeFile(dir+'layout.json',JSON.stringify(results,null,2));await browser.close();}
