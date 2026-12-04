import {chromium} from '../.taste-skill/playwright-core/index.mjs';
import {mkdir} from 'node:fs/promises';

const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
const results=[];
try{
 for(const mobile of [false,true]){
  const mode=mobile?'mobile':'desktop',page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1365,height:768},isMobile:mobile,hasTouch:mobile}),errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto('http://127.0.0.1:4173/',{waitUntil:'networkidle'});
  await page.evaluate(async()=>{const {HomeDefender}=await import('/home-defender/engine.js'),start=HomeDefender.prototype.start;
   HomeDefender.prototype.spawnEdge=function(){};
   HomeDefender.prototype.start=function(...args){const result=start.apply(this,args);if(result)window.__qaDefender=this;return result;};});
  const surface=page.locator('[data-house-surface]');await page.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='WELCOME_GATE');
  await surface.focus();await page.keyboard.press('Enter');await page.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='HOUSE_OVERVIEW');
  await surface.focus();await page.keyboard.press('ArrowUp');await page.keyboard.press('Enter');
  await page.locator('[data-defender=start]').click();await page.locator('.defender-overlay').waitFor({state:'hidden'});
  const wave=page.locator('[data-defender-wave-timer] .defender-time-track');if(await wave.getAttribute('aria-valuemax')!=='60')throw Error(`${mode}: wave timer does not start at 60`);
  await page.evaluate(()=>{const game=window.__qaDefender;game.player.invulnerable=Infinity;game.player.critChance=1;game.spawnEnemy('cockroach',.9,0);});
  await page.waitForFunction(()=>document.querySelector('.defender-damage-number.is-critical:not([hidden])'),null,{timeout:2000});
  await mkdir('reports/home-defender',{recursive:true});await page.screenshot({path:`reports/home-defender/${mode}-weapon-critical-v3.png`});
  await page.evaluate(()=>{const game=window.__qaDefender;game.coins=100;game.waveTick=1799;});
  await page.locator('[data-defender=next]').waitFor({state:'visible',timeout:3000});
  const pet=page.locator('.defender-shop-item').filter({hasText:'Nhận nuôi Tắc kè'});
  if(await pet.count()!==1)throw Error(`${mode}: pet offer missing`);
  if(await page.locator('.defender-inventory-slot').count()!==6)throw Error(`${mode}: not six slots`);
  await pet.locator('[data-defender=buy]').click();
  const petSlots=page.locator('.defender-inventory-slot .defender-slot-main .defender-pet-art');if(await petSlots.count()!==1)throw Error(`${mode}: Pet did not enter one equipment slot`);
  if(await page.evaluate(()=>window.__qaDefender.weapons.length)!==2)throw Error(`${mode}: Pet did not join weapon inventory`);
  await page.locator('[data-defender=next]').click();await page.locator('.defender-overlay').waitFor({state:'hidden'});
  await page.waitForFunction(()=>document.querySelector('[data-defender-wave]')?.textContent==='2/10'&&Number(document.querySelector('.defender-time-track')?.getAttribute('aria-valuenow'))>=59,null,{timeout:2000});
  const resetSeconds=Number(await wave.getAttribute('aria-valuenow'));
  if(resetSeconds<59||resetSeconds>60)throw Error(`${mode}: Wave 2 did not reset timer: ${resetSeconds}`);
  await page.waitForTimeout(350);await page.screenshot({path:`reports/home-defender/${mode}-gecko-basic-v3.png`});
  await page.evaluate(()=>{const game=window.__qaDefender;game.weapons[0].cooldown=100;game.pet.xp=100;game.syncPetEvolution();game.player.critChance=1;
   window.__qaPetHits=[];const hit=game.damageEnemy.bind(game);game.damageEnemy=(enemy,...args)=>{if(args[1]==='pet')window.__qaPetHits.push(enemy.id);return hit(enemy,...args);};
   for(let i=0;i<10;i++)game.spawnEnemy('cockroach',game.pet.x+Math.cos(i*Math.PI/5)*1.5,game.pet.z+Math.sin(i*Math.PI/5)*1.5);});
  await page.waitForFunction(()=>document.querySelector('.defender-damage-number.is-critical:not([hidden])'),null,{timeout:3500});
  await mkdir('reports/home-defender',{recursive:true});await page.screenshot({path:`reports/home-defender/${mode}-gecko-tail-v3.png`});
  await page.waitForFunction(()=>window.__qaPetHits?.length>=10,null,{timeout:3500});
  await page.waitForTimeout(900);await page.screenshot({path:`reports/home-defender/${mode}-gecko-evolved-v3.png`});
  const outcome=await page.evaluate(()=>({level:window.__qaDefender.pet.level,hits:window.__qaPetHits.length,unique:new Set(window.__qaPetHits).size,slots:document.querySelectorAll('.defender-inventory-slot').length,petSlots:document.querySelectorAll('.defender-inventory-slot .defender-slot-main .defender-pet-art').length,overflow:document.documentElement.scrollWidth>innerWidth||document.documentElement.scrollHeight>innerHeight}));
  if(outcome.level!==4||outcome.hits!==10||outcome.unique!==10||outcome.slots!==6||outcome.petSlots!==1||outcome.overflow||errors.length)throw Error(`${mode}: ${JSON.stringify({outcome,errors})}`);
  results.push({mode,...outcome,errors});await page.close();
 }
 console.log(JSON.stringify(results));
}finally{await browser.close();}
