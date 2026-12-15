import {pathToFileURL} from 'node:url';
import {writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_PATH?pathToFileURL(process.env.PLAYWRIGHT_PATH):'playwright-core');
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
const phase=process.argv[2]||'after';
try{
for(const [width,height] of [[1440,900],[390,844],[820,1024],[844,390],[320,568]].slice(0,phase==='before'?2:5)){
 const mobile=width<1000,errors=[];
 const p=await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile,reducedMotion:width===820?'reduce':'no-preference'});
 p.setDefaultTimeout(14000);
 p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)});
 p.on('console',m=>{if(m.type()==='error'){console.log(m.text().slice(0,160));errors.push(m.text().slice(0,160))}});
 await p.route('**/api/**',r=>r.fulfill({json:{user:null,googleEnabled:false,entries:[]}}));
 await p.goto('http://127.0.0.1:4174/?houseStats=1');
 await p.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='WELCOME_GATE');
 await p.evaluate(async()=>{const {HomeDefender}=await import('/home-defender/engine.js');const start=HomeDefender.prototype.start;HomeDefender.prototype.start=function(...args){window.__game=this;return start.apply(this,args);};});
 const surface=p.locator('[data-house-surface]');await surface.focus();await p.keyboard.press('Enter');
 await p.waitForFunction(()=>document.querySelector('.hub-stage').dataset.houseState==='HOUSE_OVERVIEW');
 await surface.focus();for(const k of ['ArrowUp','Enter'])await p.keyboard.press(k);
 const shot=async name=>{await p.waitForTimeout(650);await p.screenshot({path:'reports/raid-3d/'+phase+'-'+width+'-'+name+'.jpg',quality:92});};
 const btn=name=>p.locator('[data-defender='+name+']').first();
 await btn('start').waitFor();await shot('ready');
 assert.ok(!await p.locator('.defender-visual-settings').isVisible());
 const box=await btn('start').boundingBox();assert.ok(box.y>=0&&box.y+box.height<height,'start button outside viewport');
 if(!mobile){
   const filter=()=>btn('start').evaluate(node=>getComputedStyle(node).filter);
   const normal=await filter();await btn('start').hover();await p.waitForTimeout(260);
   assert.notEqual(await filter(),normal);
   await btn('start').focus();await p.keyboard.press('Enter');
 }
 if(mobile)await btn('start').tap();await p.waitForFunction(()=>window.__game?.state==='playing');
 await p.evaluate(()=>{for(const [i,t] of ['mosquito','fly','ant','cockroach','spider','rat','bee','mosquito'].entries())__game.spawnEnemy(t,Math.cos(i*.785)*7,Math.sin(i*.785)*5)});
 await shot('arena');
 const metrics=await p.evaluate(async()=>{let n=0;const t=performance.now();while(performance.now()-t<1300){await new Promise(requestAnimationFrame);n++}return {...houseStats(),fps:+(1000*n/(performance.now()-t)).toFixed(1),overflow:document.body.scrollWidth>innerWidth}});
 const pos=()=>p.evaluate(()=>__game.player.x),start=await pos();
 if(mobile){
  const box=await p.locator('.defender-joystick').boundingBox();assert.ok(box);
  const cdp=await p.context().newCDPSession(p);
  for(const [type,dx] of [['touchStart',0],['touchMove',32],['touchEnd',0]]){
   await cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:box.x+box.width/2+dx,y:box.y+box.height/2}]});
   if(dx)await p.waitForTimeout(320);
  }
 }else{await p.keyboard.down('ArrowRight');await p.waitForTimeout(330);await p.keyboard.up('ArrowRight');}
 assert.ok(await pos()>start);
 await p.locator('.hub-game-pause:not([hidden])').click();await btn('resume').waitFor();await shot('pause');
 const tick=await p.evaluate(()=>__game.tick);await p.waitForTimeout(220);assert.equal(await p.evaluate(()=>__game.tick),tick);
 await btn('resume').click();await p.waitForFunction(()=>__game.state==='playing');
 await p.locator('[data-hud=home]').click();await p.locator('[data-exit-confirm=save]').click();await p.waitForFunction(()=>document.querySelector('.hub-stage').dataset.houseState==='HOUSE_OVERVIEW');
 assert.equal(metrics.overflow,false);console.log(width,metrics);
 await writeFile('reports/raid-3d/'+phase+'-'+width+'.json',JSON.stringify({metrics,errors},null,2));assert.deepEqual(errors,[]);await p.close();
}
}finally{await browser.close()}