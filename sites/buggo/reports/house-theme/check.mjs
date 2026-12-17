import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';

const {chromium}=await import(process.env.PLAYWRIGHT_PATH ? pathToFileURL(process.env.PLAYWRIGHT_PATH) : 'playwright-core');
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
const dir=new URL('./',import.meta.url);
const samples=[],errors=[];
try {
 for(const mobile of [false,true]){
  const page=await browser.newPage({
    viewport:mobile?{width:390,height:844}:{width:1440,height:900},
    isMobile:mobile,hasTouch:mobile,reducedMotion:mobile?'reduce':'no-preference'
  });
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,300))});
  await page.route('**/api/me',r=>r.fulfill({json:{user:null,googleEnabled:false}}));
  await page.route('**/api/scores',r=>{errors.push('Guest score submitted');return r.abort()});
  // Read the actual uniforms and active light set without exposing game hooks.
  await page.route('**/house/view.js',async route=>{
   const response=await route.fetch();
   const source=(await response.text()).replace('const sky = addSky(scene);',`
    const sky = addSky(scene);
    window.lightingSample=()=>{
      let lamps=0;
      scene.traverseVisible(n=>{if(n.isPointLight && n.intensity>0 && n!==focusLight)lamps++});
      const {night,clock,moonCenter,moonRadius}=sky.material.uniforms;
      return {night:night.value,lamps,skyTime:clock.value,
        moon:[moonCenter.value.x*innerWidth,moonCenter.value.y*innerHeight,moonRadius.value*innerHeight],
        sun:sun.intensity,hemi:hemi.intensity,fog:scene.fog?.density,...window.houseStats()};
    };`);
   await route.fulfill({response,body:source});
  });
  await page.goto((process.env.BUGGO_URL||'http://127.0.0.1:4174/')+'?houseStats=1'+(mobile?'&quality=low':''));
  const state=s=>page.waitForFunction(s=>document.querySelector('.hub-stage')?.dataset.houseState===s,s);
  const theme=page.locator('[data-hud=theme]'),surface=page.locator('[data-house-surface]');
  const click=async()=>mobile?theme.tap():theme.click();
  const waitLight=async(value,count)=>{
   await page.waitForFunction(([n,c])=>{
    const a=window.lightingSample();
    return a.night===n&&a.lamps===c;
   },[value,count]);
   assert.equal(await theme.getAttribute('aria-pressed'),String(Boolean(value)));
  };
  async function snap(name){
   await page.waitForTimeout(430);
   const sample=await page.evaluate(()=>{
    const controls=Array.from(document.querySelectorAll('.hub-tools button'),b=>b.getBoundingClientRect());
    const logo=document.querySelector('.hub-logo').getBoundingClientRect();
    const lighting=window.lightingSample();
    const [x,y,r]=lighting.moon;
    const clearSky=!lighting.night || (x>=r && y>=r && [logo,...controls].every(b=>
      Math.hypot(Math.max(0,b.left-x,x-b.right), Math.max(0,b.top-y,y-b.bottom))>r));
    return {width:innerWidth,height:innerHeight,clearSky,canvases:document.querySelectorAll('canvas').length,
     fits:controls.length===5&&controls.every(b=>b.width>=38&&b.x>=logo.right&&b.right<=innerWidth&&b.top>=0&&b.bottom<=innerHeight),
     ...lighting};
   });
   console.log(name,JSON.stringify(sample));
   samples.push({name,...sample});
   assert.equal(sample.canvases,1);assert.ok(sample.fits);assert.ok(sample.clearSky);
   await page.screenshot({path:'reports/house-theme/'+name+'.jpg',quality:95});
   return sample;
  }
  const device=mobile?'mobile':'desktop';
  await state('WELCOME_GATE');await waitLight(0,0);
  const day=await snap(device+'-day');
  await click();await waitLight(1,3);
  assert.equal(await page.evaluate(()=>localStorage.getItem('buggo.house.theme')),'night');
  const night=await snap(device+'-night');
  assert.ok(night.sun<day.sun && night.hemi<day.hemi);
  if(mobile)assert.equal(night.skyTime,0);
  await page.reload();await state('WELCOME_GATE');await waitLight(1,3);
  if(mobile){
    for(const [width,height] of [[320,568],[390,390],[568,320],[768,1024],[844,390]]){
     await page.setViewportSize({width,height});await snap('gate-'+width);
    }
    await page.setViewportSize({width:390,height:844});await page.waitForTimeout(400);
    await page.touchscreen.tap(195,482);
  }else await page.mouse.click(720,603);
  await state('HOUSE_OVERVIEW');await waitLight(1,6);
  await snap(device+'-rooms');
  if(mobile){
   for(const [width,height] of [[320,568],[390,390],[568,320],[768,1024],[844,390]]){
    await page.setViewportSize({width,height});await snap('rooms-'+width);
   }
   await page.setViewportSize({width:390,height:844});
  }else{
   await click();await waitLight(0,0);
   const home=await snap('desktop-day-rooms');
   for(const k of ['sun','hemi','fog'])assert.equal(home[k],day[k]);
   await theme.focus();await page.keyboard.press('Space');await waitLight(1,6);
   await surface.focus();await page.keyboard.press('ArrowLeft');await page.keyboard.press('Enter');
   await state('GAMEPLAY');await page.locator('[data-mouse=start]').waitFor();
   assert.equal(await theme.isVisible(),false);
   const game=await page.evaluate(()=>window.lightingSample());
   assert.equal(game.night,0);assert.equal(game.lamps,0);
   await page.locator('[data-mouse=start]').click();await page.locator('[data-hud=home]').click();
   await page.locator('[data-exit-confirm=save]').click();
   await state('HOUSE_OVERVIEW');await waitLight(1,6);
  }
  await page.locator('[data-hud=home]').click();await state('WELCOME_GATE');await waitLight(1,3);
  await click();await click();await click();await waitLight(0,0);
  const restored=await page.evaluate(()=>window.lightingSample());
  for(const k of ['sun','hemi','fog'])assert.equal(restored[k],day[k]);
  await click();await waitLight(1,3);
  const first=await page.evaluate(()=>window.houseStats());
  for(let i=0;i<2;i++){
   await click();await waitLight(0,0);await click();await waitLight(1,3);
  }
  const last=await page.evaluate(()=>window.houseStats());
  for(const k of ['geometries','textures'])assert.equal(last[k],first[k]);
  console.log(device,'return, persistence, repeated switches OK');
  await page.close();
 }
 assert.deepEqual(errors,[]);
}finally{
 await writeFile(new URL('results.json',dir),JSON.stringify({samples,errors},null,2)+'\n');
 await browser.close();
}
