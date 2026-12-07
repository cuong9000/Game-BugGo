import {chromium} from '../.taste-skill/playwright-core/index.mjs';
import {readFile} from 'node:fs/promises';

const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
const games=[
 {name:'gecko',keys:[],start:'[data-arena-action=start]',hud:'[data-shared-game-hud]',timer:true,score:true},
 {name:'mouse',keys:['ArrowLeft'],start:'[data-mouse=start]',hud:'[data-shared-game-hud]',timer:false,score:true},
 {name:'cockroach',keys:['ArrowRight'],start:'[data-roach=start]',hud:'[data-shared-game-hud]',timer:false,score:true},
 {name:'home-defender',keys:['ArrowUp'],start:'[data-defender=start]',hud:'.defender-hud',timer:true,score:true},
 {name:'spider',keys:['ArrowLeft','ArrowUp'],start:'[data-spider=start]',hud:'[data-shared-game-hud]',timer:true,score:false},
 {name:'ant',keys:['ArrowUp','ArrowRight'],start:'[data-ant=start]',hud:'[data-shared-game-hud]',timer:true,score:true}
];
const results=[];
const mosquitoRegistry=(await readFile('public/framework/registry.js','utf8')).replace("import('./adapters/home-defender.js')","import('./adapters/mosquito.js')");
try{
 for(const mobile of [false,true,'tablet'])for(const game of games){
  const page=await browser.newPage({viewport:mobile===true?{width:390,height:844}:mobile==='tablet'?{width:768,height:1024}:{width:1440,height:900},isMobile:mobile===true,hasTouch:mobile===true,reducedMotion:'reduce'});
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  try{
   await page.goto('http://127.0.0.1:4173/',{waitUntil:'networkidle'});
   const surface=page.locator('[data-house-surface]');
   await page.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='WELCOME_GATE');
   await surface.focus();await page.keyboard.press('Enter');
   await page.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='HOUSE_OVERVIEW');
   await surface.focus();for(const key of game.keys)await page.keyboard.press(key);await page.keyboard.press('Enter');
   await page.locator(game.start).waitFor({timeout:15000});
   await page.waitForFunction(selector=>!document.querySelector(selector)?.disabled,game.start,{timeout:15000});
   await page.locator(game.start).click();
   await page.locator(game.hud).waitFor({state:'visible',timeout:10000});
   const result=await page.evaluate(({game,hudSelector})=>{
    const hud=document.querySelector(hudSelector),timer=hud?.querySelector('[data-game-countdown]'),score=document.querySelector(game==='home-defender'?'.defender-top-resources [data-defender-resource="score"]':`${hudSelector} [data-defender-resource="score"]`),rect=hud?.getBoundingClientRect();
    return {timer:!!timer,score:!!score,time:timer?.querySelector('[data-defender-time]')?.textContent,barWidth:timer?.getBoundingClientRect().width??0,
      visible:!!rect&&rect.width>0&&rect.height>0&&rect.left>=-1&&rect.right<=innerWidth+1,
      overflow:document.documentElement.scrollWidth>innerWidth||document.documentElement.scrollHeight>innerHeight};
   },{game:game.name,hudSelector:game.hud});
   if(game.timer){
    await page.waitForTimeout(1200);
    result.laterTime=await page.locator(`${game.hud} [data-defender-time]`).textContent();
    if(Number.parseInt(result.laterTime,10)>=Number.parseInt(result.time,10))throw Error(`Timer did not decrease in ${game.name}: ${result.time} -> ${result.laterTime}`);
   }
   if(result.timer!==game.timer||result.score!==game.score||!result.visible||result.overflow||errors.length||(game.timer&&mobile!==true&&result.barWidth<350))throw Error(JSON.stringify({game:game.name,mobile,result,errors}));
   results.push({game:game.name,mobile,...result,errors});
  }finally{await page.close();}
 }
 for(const mobile of [false,true,'tablet']){
  const page=await browser.newPage({viewport:mobile===true?{width:390,height:844}:mobile==='tablet'?{width:768,height:1024}:{width:1440,height:900},isMobile:mobile===true,hasTouch:mobile===true,reducedMotion:'reduce'});
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  try{
   await page.goto('http://127.0.0.1:4173/classic.html',{waitUntil:'networkidle'});
   await page.locator('#start').click();
   await page.locator('[data-shared-game-hud]').waitFor({state:'visible'});
   const score=await page.locator('[data-shared-game-hud] [data-defender-resource="score"]').count();
   const timer=await page.locator('[data-shared-game-hud] [data-game-countdown]').count();
   const before=await page.locator('[data-shared-game-hud] [data-defender-time]').textContent();
   await page.waitForTimeout(1200);
   const after=await page.locator('[data-shared-game-hud] [data-defender-time]').textContent();
   const barWidth=await page.locator('[data-shared-game-hud] [data-game-countdown]').evaluate(node=>node.getBoundingClientRect().width);
   const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth||document.documentElement.scrollHeight>innerHeight);
   if(score!==1||timer!==1||Number.parseInt(after,10)>=Number.parseInt(before,10)||overflow||errors.length||(mobile!==true&&barWidth<350))throw Error(JSON.stringify({game:'classic',mobile,score,timer,before,after,barWidth,overflow,errors}));
   results.push({game:'classic',mobile,score:!!score,timer:!!timer,time:before,laterTime:after,barWidth,overflow,errors});
  }finally{await page.close();}
 }
 for(const mobile of [false,true,'tablet']){
  const page=await browser.newPage({viewport:mobile===true?{width:390,height:844}:mobile==='tablet'?{width:768,height:1024}:{width:1440,height:900},isMobile:mobile===true,hasTouch:mobile===true,reducedMotion:'reduce'});
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  try{
   await page.route('**/framework/registry.js',route=>route.fulfill({contentType:'text/javascript',body:mosquitoRegistry}));
   await page.goto('http://127.0.0.1:4173/',{waitUntil:'networkidle'});
   const surface=page.locator('[data-house-surface]');
   await page.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='WELCOME_GATE');
   await surface.focus();await page.keyboard.press('Enter');
   await page.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='HOUSE_OVERVIEW');
   await surface.focus();await page.keyboard.press('ArrowUp');await page.keyboard.press('Enter');
   await page.locator('[data-mosquito=start]').click();
   await page.locator('.mosquito-game [data-shared-game-hud]').waitFor({state:'visible'});
   const before=await page.locator('.mosquito-game [data-defender-time]').textContent();
   await page.waitForTimeout(1200);
   const after=await page.locator('.mosquito-game [data-defender-time]').textContent();
   const score=await page.locator('.mosquito-game [data-defender-resource="score"]').count();
   const barWidth=await page.locator('.mosquito-game [data-game-countdown]').evaluate(node=>node.getBoundingClientRect().width);
   const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth||document.documentElement.scrollHeight>innerHeight);
   if(score!==1||Number.parseInt(after,10)>=Number.parseInt(before,10)||overflow||errors.length||(mobile!==true&&barWidth<350))throw Error(JSON.stringify({game:'mosquito',mobile,score,before,after,barWidth,overflow,errors}));
   results.push({game:'mosquito',mobile,score:!!score,timer:true,time:before,laterTime:after,barWidth,overflow,errors,registryOverride:true});
  }finally{await page.close();}
 }
 console.log(JSON.stringify(results,null,2));
}finally{await browser.close();}
