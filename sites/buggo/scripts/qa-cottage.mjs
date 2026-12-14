import {writeFile,mkdir} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
const {chromium}=await import(process.env.PLAYWRIGHT_PATH?pathToFileURL(process.env.PLAYWRIGHT_PATH):'playwright-core');
const [tag='after',width='1280',height='800',action='']=process.argv.slice(2);
const dir='reports/cottage';
await mkdir(dir,{recursive:true});
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:+width,height:+height},hasTouch:+width<1024,reducedMotion:action==='cycles'?'reduce':'no-preference'});
const errors=[],samples=[];
const cdp=await page.context().newCDPSession(page);
page.on('pageerror',e=>errors.push(e.stack));
page.on('console',m=>{if(m.type()==='error') errors.push([m.text(),m.location().url])});
const wait=s=>page.waitForFunction(v=>document.querySelector('.hub-stage')?.dataset.houseState===v,s,{timeout:45000});
async function leaveGame(){
 await page.locator('.hub-home').click();
 await page.locator('[data-exit-confirm=save]').click();
 await wait('HOUSE_OVERVIEW');
 await page.waitForTimeout(300);
}
const snap=async name=>page.screenshot({path:dir+'/'+tag+'-'+name+'.jpg',quality:92});
async function measure(name){
 if(action==="cycles")await cdp.send("HeapProfiler.collectGarbage");
 const data=await page.evaluate(async()=>{
 const gl=document.querySelector('.hub-surface canvas').getContext('webgl2');
 const ext=gl.getExtension('WEBGL_debug_renderer_info');
 const initial=window.countFrames();let n=0,start=performance.now(),now=start;
 while(now-start<1250){await new Promise(requestAnimationFrame);now=performance.now();n++}
 return {renderFps:+(1000*(window.countFrames()-initial)/(now-start)).toFixed(1),rafHz:+(1000*n/(now-start)).toFixed(1),gpu:ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),heap:performance.memory?.usedJSHeapSize,canvas:document.querySelectorAll('.hub-surface canvas').length,overflow:document.documentElement.scrollWidth>innerWidth,state:document.querySelector('.hub-stage').dataset.houseState,metrics:window.houseStats?.()};
 }); samples.push({name,...data});console.log(name,data);
}
await page.addInitScript(()=>{
 let frames=0;
 const proto=WebGL2RenderingContext.prototype, clear=proto.clear;
 proto.clear=function(mask){
  if((mask & this.COLOR_BUFFER_BIT)&&this.canvas.closest('.hub-surface')&&!this.getParameter(this.FRAMEBUFFER_BINDING)) frames++;
  return clear.call(this,mask);
 };
 window.countFrames=()=>frames;
});
try{
 page.setDefaultTimeout(12000);
 await page.goto('http://127.0.0.1:4173/?houseStats=1&quality='+(process.argv[6]||'auto'));
 await page.waitForSelector('.hub-surface canvas');
 await wait("WELCOME_GATE");await page.waitForTimeout(1150);
 if(action==='tools'){
   for(const name of ['profile','leaderboard']){
     await page.locator('[data-hud='+name+']').click();
     await page.locator('[data-hub-panel='+name+']').waitFor();
     await page.waitForTimeout(450);await snap(name);
     await page.locator('#dialog [data-close]').last().click();
     samples.push({name,opened:true});
   }
   const sound=page.locator('[data-hud=sound]');
   const before=await sound.getAttribute('aria-label');
   await sound.click();
   if(before===await sound.getAttribute('aria-label'))throw Error('sound toggle did not update');
   await sound.click();
   samples.push({sound:true});
 }
 await snap('welcome');await measure('welcome');
 const key=async k=>page.keyboard.press(k);
 const focus=()=>page.locator('[data-house-surface]').focus();
 if(action==='cycles'){await focus();await key('Enter');}
 else {
   const y=+height*(.5+1.735/(Math.max(14.6,16.7*height/width)*.705));
   const click=(x,y)=> +width<1024?page.touchscreen.tap(x,y):page.mouse.click(x,y);
   await click(width/2,y);await click(width/2,y);
   await page.waitForTimeout(555);await snap('doors');
 }
 await wait('HOUSE_OVERVIEW');await page.waitForTimeout(500);
 await snap('home');await measure('home');
 if(action!=='cycles'){
   if(+width<1024)await page.touchscreen.tap(width*.5,height*.62);
   else await page.mouse.move(width*.5,height*.62);
   await page.waitForTimeout(450);await snap('highlight');
   const label=page.locator('[data-house-label]');
   await label.waitFor({state:"visible"});
   const title=await label.innerText();
   const coords=await page.evaluate(()=>window.houseStats().play);
   if(+width<1024){
     await page.touchscreen.tap(15,height*.85);
     await label.waitFor({state:'hidden'});
     await page.touchscreen.tap(width*.5,height*.62);
     await page.waitForTimeout(400);
     await page.touchscreen.tap(...coords);
   }else await page.mouse.click(width*.5,height*.62);
   await wait("GAMEPLAY");
   await page.locator('[data-arena-action=start]').click();
   await page.locator('.hub-home').waitFor({state:"visible"});
   await page.waitForTimeout(500);await snap("playing");
   await leaveGame();
   await snap("returned");
   samples.push({title,coords,returned:true});
   await page.locator('.hub-home').click();await wait('WELCOME_GATE');
   await page.waitForTimeout(300);await snap('reverse');
   await page.locator('[data-hud=settings]').click();
   await page.locator('[data-hub-settings]').waitFor();
   await key("Escape");
   samples.push({reverse:true,settings:true});
 }
 if(action==='cycles'){
 let selected=1;
 for(let i=0;i<Number(process.env.COTTAGE_CYCLES||12);i++){
 const wanted=[1,2,0,3,4,5][i%6];
 await focus();
 if(Math.floor(wanted/3)!==Math.floor(selected/3))await key(wanted>2?'ArrowUp':'ArrowDown');
 for(let j=0;j<(wanted%3-selected%3+3)%3;j++)await key('ArrowRight');
 selected=wanted;await key('Enter');await wait('GAMEPLAY');await page.waitForTimeout(550);
 const name=['mouse','arena-action','roach','spider','defender','ant'][wanted];
 const start=page.locator('[data-'+name+'=start]');
 if(wanted===3){
   const level=page.locator('button[data-spider-level="1"]:visible');
   await start.or(level).first().waitFor();
   if(await level.isVisible())await level.click();
 }
 await start.click({timeout:15000});
 await page.locator('.hub-home').waitFor({state:'visible',timeout:15000});
 await page.waitForTimeout(750);
 if(i<6)await snap('game'+wanted);
 await leaveGame();
 await measure('return'+i);
 }
 }
}catch(e){await snap('issue');errors.push(e.message);throw e;}finally{console.log(errors);await writeFile(dir+'/'+tag+'.json',JSON.stringify({samples,errors},null,2));await browser.close()}
