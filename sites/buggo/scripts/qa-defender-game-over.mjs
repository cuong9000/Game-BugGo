import assert from 'node:assert/strict';
import {chromium} from '../.taste-skill/playwright-core/index.mjs';
import {mkdir,writeFile} from 'node:fs/promises';
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
const results=[];await mkdir('reports/defender-game-over',{recursive:true});
try{
 for(const [width,height,reduced] of [[1440,900,false],[390,844,false],[320,640,true],[844,390,false]]){
  const page=await browser.newPage({viewport:{width,height},reducedMotion:reduced?'reduce':'no-preference'}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  await page.addInitScript(()=>{window.__webglCanvases=new Set();const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(kind,...args){if(kind==='webgl'||kind==='webgl2')window.__webglCanvases.add(this);return get.call(this,kind,...args);};});
  await page.goto(process.argv[2]??'http://127.0.0.1:4173/',{waitUntil:'networkidle'});
  await page.evaluate(async()=>{const {HomeDefender}=await import('/home-defender/engine.js'),start=HomeDefender.prototype.start;HomeDefender.prototype.start=function(...args){window.__qaGame=this;return start.apply(this,args);};});
  const surface=page.locator('[data-house-surface]');await surface.focus();await page.keyboard.press('Enter');
  await page.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='HOUSE_OVERVIEW');
  await surface.focus();await page.keyboard.press('ArrowUp');await page.keyboard.press('Enter');
  await page.locator('[data-defender=start]').waitFor({timeout:15000}).catch(async error=>{await page.screenshot({path:'reports/defender-game-over/failure.png'});console.log(JSON.stringify({errors,text:await page.locator('body').innerText()}));throw error;});
  await page.locator('[data-defender=start]').click();
  await page.waitForFunction(()=>window.__qaGame?.state==='playing');
  // Local deterministic presentation fixture; no online score/account is created.
  await page.evaluate(()=>{const g=window.__qaGame;g.completed=1;g.wave=2;g.book.award('qa-result',184);g.player.invulnerable=0;g.player.dodge=0;g.hurt(10000);});
  await page.locator('.defender-card--result').waitFor();await page.waitForTimeout(1000);
  const first=await page.evaluate(()=>{
   const card=document.querySelector('.defender-card--result'),rect=card.getBoundingClientRect(),canvas=card.querySelector('[data-popup-mascot]'),pixels=canvas.getContext('2d').getImageData(0,0,256,256).data,mascot=canvas.getBoundingClientRect();return {text:card.innerText,score:card.querySelector('[data-result-score]').textContent,waves:card.querySelector('.game-stat-display--green b').textContent,portraitPixels:pixels.filter((v,i)=>i%4===3&&v>0).length,mascotProtrudes:mascot.top<rect.top,inlineValues:[...card.querySelectorAll('.game-stat-display')].every(node=>{const a=node.querySelector('.game-icon-3d').getBoundingClientRect(),b=node.querySelector('.game-stat-copy').getBoundingClientRect();return a.right<=b.left+1&&Math.abs(a.height-b.height)<2;}),buttonVariants:[...card.querySelectorAll('.game-button-3d')].map(node=>node.className),webglContexts:window.__webglCanvases.size,insideViewport:rect.left>=0&&rect.right<=innerWidth&&rect.top>=0&&rect.bottom<=innerHeight&&mascot.top>=0,scrollbar:document.documentElement.scrollWidth>innerWidth||document.documentElement.scrollHeight>innerHeight};
  });
  assert.equal(first.score,'184');assert.equal(first.waves,'1/10');assert.ok(first.portraitPixels>1000&&first.mascotProtrudes&&first.inlineValues);assert.equal(first.webglContexts,1);assert.ok(first.insideViewport);assert.equal(first.scrollbar,false);
  assert.doesNotMatch(first.text,/Kỷ lục|Pet|sinh tồn|online|Về ngôi nhà|kẻ địch/);
  await page.screenshot({path:`reports/defender-game-over/${width}x${height}.png`});
  await page.locator('[data-defender=ranking]').click();await page.locator('[data-defender=result]').click();await page.waitForTimeout(800);
  await page.locator('[data-defender=restart]').click();await page.waitForFunction(()=>window.__qaGame?.state==='playing'&&window.__qaGame.completed===0&&window.__qaGame.score===0&&window.__qaGame.wave===1);
  const texturesAfterRestart=await page.evaluate(()=>document.querySelector('.defender-game').defenderDiagnostics().render.textures);
  for(let i=0;i<4;i++){
   await page.evaluate(()=>{const g=window.__qaGame;g.player.invulnerable=0;g.player.dodge=0;g.hurt(10000);});await page.locator('.defender-card--result').waitFor();await page.waitForTimeout(90);
   await page.locator('[data-defender=restart]').click();await page.waitForFunction(()=>window.__qaGame?.state==='playing'&&window.__qaGame.completed===0);
  }
  const renderer=await page.evaluate(()=>({contexts:window.__webglCanvases.size,textures:document.querySelector('.defender-game').defenderDiagnostics().render.textures}));assert.equal(renderer.contexts,1);assert.equal(renderer.textures,texturesAfterRestart);assert.deepEqual(errors,[]);
  results.push({width,height,reduced,...first,restarts:5,texturesAfterRestart,renderer,errors});await page.close();
 }
 await writeFile('reports/defender-game-over/qa.json',JSON.stringify(results,null,2));console.log(JSON.stringify(results));
}finally{await browser.close();}
