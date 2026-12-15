import {pathToFileURL} from 'node:url';
const {chromium}=await import(process.env.PLAYWRIGHT_PATH?pathToFileURL(process.env.PLAYWRIGHT_PATH):'playwright-core');
const dir='reports/mouse-night/';
import {mkdir,readFile,writeFile} from 'node:fs/promises';import assert from 'node:assert/strict';
await mkdir(dir,{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']}),results=[];
try{
 const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'}),errors=[];let posts=0;
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'&&/WebGL|shader|THREE/.test(m.text()))errors.push(m.text());});await p.route('**/api/me',r=>r.fulfill({json:{user:null,googleEnabled:false}}));await p.route('**/api/scores',r=>{posts++;return r.abort();});
 const view=(await readFile('public/house/view.js','utf8')).replace('  const controls = new OrbitControls(camera, canvas);','  window.__renderer=renderer;const controls = new OrbitControls(camera, canvas);');await p.route('**/house/view.js',r=>r.fulfill({contentType:'text/javascript',body:view}));await p.goto(process.env.BUGGO_URL||'http://127.0.0.1:4174/',{waitUntil:'networkidle'});

 const surface=p.locator('[data-house-surface]');
 await surface.focus();
 await p.keyboard.press('Enter');
 await p.waitForFunction(()=>document.querySelector('.hub-stage').dataset.houseState==='HOUSE_OVERVIEW');
 await surface.focus();
 await p.keyboard.press('ArrowLeft');
 await p.keyboard.press('Enter');
 const start=p.locator('.mouse-ready [data-mouse=start]');
 await start.waitFor();
 for(const [width,height] of [[1440,900],[1024,768],[768,1024],[390,844],[320,568],[568,320],[844,390]]){
  await p.setViewportSize({width,height});
  await p.waitForTimeout(520);
  const info=await p.evaluate(()=>{
   const root=document.querySelector('.mouse-ready');
   const fits=el=>{const b=el.getBoundingClientRect();return b.left>=0&&b.top>=0&&b.right<=innerWidth&&b.bottom<=innerHeight;};
   const btn=root.querySelector('[data-mouse=start]'),b=btn.getBoundingClientRect();
   return {visible:[...root.querySelectorAll('.mouse-card h1,.mouse-card p,.mouse-card button')].every(fits),
    active:btn.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)),
    canvases:document.querySelectorAll('canvas').length,images:root.querySelectorAll('.mouse-card img').length,
    calls:__renderer.info.render.calls,triangles:__renderer.info.render.triangles};
  });
  console.log(width,height,info);
  await p.screenshot({path:dir+'reduced-'+width+'.jpg',quality:94});
  results.push({width,height,...info});
 }
 await start.tap();
 await p.locator('[data-mouse=cheeseTurbo]').waitFor();
 for(const [width,height] of [[844,390],[568,320],[320,568],[390,844],[768,1024],[1440,900]]){
  await p.setViewportSize({width,height});await p.waitForTimeout(580);
  await p.screenshot({path:dir+'controls-'+width+'.jpg',quality:90});
  const blocked=await p.evaluate(()=>Array.from(document.querySelectorAll('.mouse-controls button,[data-hud]')).filter(b=>{
   const r=b.getBoundingClientRect();if(!r.width||!r.height)return false;
   return r.x<0||r.y<0||r.right>innerWidth||r.bottom>innerHeight||!b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
  }).map(b=>b.outerHTML.slice(0,82)));
  console.log('blocked',width,blocked);assert.deepEqual(blocked,[]);
 }
 assert.deepEqual(errors,[]);assert.equal(posts,0);
 await writeFile(dir+'layout.json',JSON.stringify(results,null,2));
 assert.ok(results.every(r=>r.visible&&r.active&&r.canvases===1&&r.images===0&&r.calls>0));
 await p.close();
}finally{await browser.close();}
