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
  const surface=page.locator('[data-house-surface]');
  await page.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='WELCOME_GATE');
  await surface.focus();await page.keyboard.press('Enter');
  await page.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='HOUSE_OVERVIEW');
  await surface.focus();await page.keyboard.press('ArrowUp');await page.keyboard.press('Enter');
  await page.locator('[data-defender=start]').click();await page.locator('.defender-overlay').waitFor({state:'hidden'});
  const before=await page.locator('.defender-damage-number').count();if(before!==28)throw Error(`${mode}: expected 28 precreated labels, found ${before}`);
  await page.evaluate(()=>{const game=window.__qaDefender;game.weapons=[];game.player.invulnerable=Infinity;
   let enemy=game.spawnEnemy('cockroach',-2.7,-1.3);game.damageEnemy(enemy,10,'electric');
   enemy=game.spawnEnemy('cockroach',-1,-1.3);game.damageEnemy(enemy,10,'electric',0,1,true);
   enemy=game.spawnEnemy('cockroach',1,-1.3);game.damageEnemy(enemy,10,'pet');
   enemy=game.spawnEnemy('cockroach',2.7,-1.3);game.damageEnemy(enemy,10,'poison');
   enemy=game.spawnEnemy('ant',0,-2.4);game.damageEnemy(enemy,100,'electric');});
  await page.waitForFunction(()=>document.querySelectorAll('.defender-damage-number:not([hidden])').length>=5);
  const labels=await page.locator('.defender-damage-number:not([hidden])').evaluateAll(nodes=>nodes.map(node=>({text:node.textContent,kind:node.className,position:node.getBoundingClientRect().toJSON(),color:getComputedStyle(node).color})));
  for(const kind of ['normal','critical','pet','dot','lethal'])if(!labels.some(label=>label.kind.includes(`is-${kind}`)))throw Error(`${mode}: missing ${kind}: ${JSON.stringify(labels)}`);
  if(labels.some(label=>!/^-[0-9]+$/.test(label.text)||label.position.width<=0||label.position.height<=0))throw Error(`${mode}: invalid label: ${JSON.stringify(labels)}`);
  const normal=labels.find(label=>label.kind.includes('is-normal')),critical=labels.find(label=>label.kind.includes('is-critical'));
  if(critical.position.height<normal.position.height*1.4)throw Error(`${mode}: critical label is not 40% larger`);
  await mkdir('reports/home-defender',{recursive:true});await page.screenshot({path:`reports/home-defender/${mode}-floating-damage.png`});
  await page.waitForTimeout(900);
  if(await page.locator('.defender-damage-number:not([hidden])').count())throw Error(`${mode}: labels did not expire`);
  if(await page.locator('.defender-damage-number').count()!==28)throw Error(`${mode}: DOM pool size changed`);
  if(errors.length)throw Error(`${mode}: ${JSON.stringify(errors)}`);
  results.push({mode,labels:labels.map(({text,kind,color})=>({text,kind,color})),pool:before,errors});
  await page.close();
 }
 console.log(JSON.stringify(results));
}finally{await browser.close();}
