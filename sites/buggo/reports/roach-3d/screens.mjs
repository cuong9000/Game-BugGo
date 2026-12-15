import assert from 'node:assert/strict';
import {writeFile,readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
const {chromium}=await import(process.env.PLAYWRIGHT_PATH?pathToFileURL(process.env.PLAYWRIGHT_PATH):'playwright-core');
const phase=process.argv[2]||'after',dir='reports/roach-3d/';
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:["--enable-unsafe-swiftshader"]}),results=[];
try{for(const mobile of [false,true]){
 const p=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1440,height:900},isMobile:mobile,hasTouch:mobile}),errors=[];let posts=0;
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'&&/WebGL|shader|THREE/.test(m.text()))errors.push(m.text());});
 await p.route('**/api/me',r=>r.fulfill({json:{user:null,googleEnabled:false}}));await p.route('**/api/scores',r=>{posts++;return r.abort();});
 const viewSource=(await readFile('public/house/view.js','utf8')).replace('  const controls = new OrbitControls(camera, canvas);','  window.__renderer=renderer; const controls = new OrbitControls(camera, canvas);');
 await p.route('**/house/view.js',r=>r.fulfill({contentType:'text/javascript',body:viewSource}));
 await p.goto('http://127.0.0.1:4174/',{waitUntil:'networkidle'});
 await p.evaluate(async()=>{const {RoachRunner}=await import('/cockroach/runner-engine.js');const step=RoachRunner.prototype.step;RoachRunner.prototype.step=function(){window.__roach=this;return step.call(this);};});
 const surface=p.locator('[data-house-surface]');await surface.focus();await p.keyboard.press('Enter');await p.waitForFunction(()=>document.querySelector('.hub-stage').dataset.houseState==='HOUSE_OVERVIEW');

 const stats=[];
 async function shot(label){
  await p.waitForTimeout(380);
  await p.screenshot({path:dir+phase+'-'+(mobile?'mobile':'desktop')+'-'+label+'.jpg',quality:94});
  stats.push({label,...await p.evaluate(()=>({...__renderer.info.render,...__renderer.info.memory}))});
 }
 await surface.focus();await p.keyboard.press('ArrowRight');await p.keyboard.press('Enter');
 const start=p.locator('[data-roach=start]');await start.waitFor();await shot('ready');
 await start.click();await p.waitForFunction(()=>window.__roach?.state==='playing');
 await shot('run');
 await p.evaluate(()=>{while(__roach.time<6)__roach.step()});
 await shot('lane');
 if(phase==='after'){
  for(const [dist,label] of [[290,'living'],[558,'depot'],[801,'sink']]){
   await p.evaluate(d=>{
    const g=__roach;
    while(g.distance<d&&g.state==='playing'){
     const next=g.obstacles.find(o=>!o.resolved&&o.distance-g.distance<g.speed*1.6);
     if(next){
      const blocked=g.obstacles.filter(o=>o.distance===next.distance).map(o=>o.lane),lane=[0,1,2].find(l=>!blocked.includes(l));
      if(g.targetLane!==lane)g.command({kind:'lane',direction:Math.sign(lane-g.targetLane)});
     }
     g.step();
    }
   },dist);
   await p.waitForTimeout(620);await shot(label);
   assert.ok(await p.evaluate(d=>__roach.distance>=d,dist));
  }
 }
 results.push({mobile,stats,errors});console.log(JSON.stringify(results.at(-1)));await p.close();
 assert.deepEqual(errors,[]);
}}finally{await writeFile(dir+phase+'-results.json',JSON.stringify(results,null,2));await browser.close()}
