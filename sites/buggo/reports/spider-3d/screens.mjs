import {pathToFileURL} from 'node:url';
import {writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_PATH?pathToFileURL(process.env.PLAYWRIGHT_PATH):'playwright-core');
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--enable-precise-memory-info']});
const phase=process.argv[2]||'after';
try{
for(const [width,height] of [[1440,900],[390,844],[820,1024],[844,390]].slice(0,phase==='after'?4:2)){
 const mobile=width<1000,errors=[],metrics={};
 const p=await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile,reducedMotion:width===820?'reduce':'no-preference'});
 p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)});
 p.on('console',m=>{if(m.type()==='error'){console.log(m.text().slice(0,250));errors.push(m.text().slice(0,250))}});
 await p.route('**/api/**',r=>r.fulfill({json:{user:null,googleEnabled:false,entries:[]}}));
 await p.goto('http://127.0.0.1:4174/?houseStats=1');
 await p.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='WELCOME_GATE');
 const surface=p.locator('[data-house-surface]');await surface.focus();await p.keyboard.press('Enter');
 await p.waitForFunction(()=>document.querySelector('.hub-stage').dataset.houseState==='HOUSE_OVERVIEW');
 await surface.focus();for(const k of ['ArrowLeft','ArrowUp','Enter'])await p.keyboard.press(k);
 const shot=async name=>{await p.waitForTimeout(560);await p.screenshot({path:'reports/spider-3d/'+phase+'-'+width+'-'+name+'.jpg',quality:91});};
 const btn=name=>p.locator('[data-spider='+name+']').first();
 await btn('start').waitFor();await shot('ready');
 const swipe=async (x1,y1,x2,y2)=>{
  if(!mobile){
   await p.mouse.move(x1,y1);await p.mouse.down();await p.mouse.move(x2,y2,{steps:10});await p.mouse.up();return;
  }
  const cdp=await p.context().newCDPSession(p);
  for(const [type,touchPoints] of [['touchStart',[{x:x1,y:y1}]],['touchMove',[{x:x2,y:y2}]],['touchEnd',[]]]){
   await cdp.send('Input.dispatchTouchEvent',{type,touchPoints});
  }
  await cdp.detach();
 };
 const map=p.locator('[data-spider-map]');
 if(!mobile)await btn('start').hover();
 await btn('map').click();await map.waitFor({state:'visible'});await shot('map');
 await swipe(width*.28,height*.23,width*.28,height*.8);
 await p.waitForTimeout(500);await map.focus();await p.keyboard.press('Home');await p.waitForTimeout(700);
 await map.locator('[data-spider-level="1"]').click();await btn('start').waitFor();await btn('start').click();await shot('level1');
 metrics.level1=await p.evaluate(async()=>{let n=0;const t=performance.now();while(performance.now()-t<1900){await new Promise(requestAnimationFrame);n++}return {...houseStats(),fps:+(1000*n/(performance.now()-t)).toFixed(1),heap:+(performance.memory.usedJSHeapSize/1048576).toFixed(1),overflow:document.body.scrollWidth>innerWidth}});
 console.log(width,metrics.level1);
 await p.keyboard.press('Escape');await btn('resume').waitFor();await shot('pause');await btn('resume').click();
 await p.waitForTimeout(180);
 await swipe(width*.40,height*.332,width*.60,height*.332);
 await p.locator('[data-spider-state=won][data-spider-stars="3"]').waitFor({timeout:4500});
 await shot('win');await btn('restart').click();
 await p.locator('[data-spider-state=playing][data-spider-stars="0"]').waitFor();
 await p.locator('[data-hud=home]').click();await p.locator('[data-exit-confirm=save]').click();await p.waitForFunction(()=>document.querySelector('.hub-stage').dataset.houseState==='HOUSE_OVERVIEW');
 await writeFile('reports/spider-3d/'+phase+'-'+width+'.json',JSON.stringify({metrics,errors},null,2));assert.deepEqual(errors,[]);await p.close();
}
}finally{await browser.close()}
