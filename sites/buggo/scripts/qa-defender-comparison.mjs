import http from 'node:http';import {execFileSync} from 'node:child_process';
import {chromium} from '../.taste-skill/playwright-core/index.mjs';import {mkdir,writeFile} from 'node:fs/promises';
// Read-only baseline proxy: old Home Defender sources from HEAD, all other assets
// from the existing local server. No checkout/reset or production data changes.
const cached=new Map(),server=http.createServer(async(req,res)=>{try{const path=new URL(req.url,'http://localhost').pathname;
 if(/^\/home-defender\/[a-z0-9-]+\.(js|css)$/.test(path)){if(!cached.has(path))cached.set(path,execFileSync('git',['show','HEAD:sites/buggo/public'+path],{cwd:'../..',encoding:'utf8'}));res.writeHead(200,{'Content-Type':path.endsWith('.css')?'text/css':'text/javascript'});res.end(cached.get(path));}
 else{const upstream=await fetch('http://127.0.0.1:4173'+req.url);res.writeHead(upstream.status,{'Content-Type':upstream.headers.get('content-type')||'application/octet-stream'});res.end(Buffer.from(await upstream.arrayBuffer()));}
 }catch(e){res.writeHead(500);res.end(String(e));}});
await new Promise(resolve=>server.listen(4174,'127.0.0.1',resolve));
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true}),results=[];
try{for(const port of [4174,4173]){
 console.log('Benchmark starting',port);
 const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'}),errors=[];page.setDefaultTimeout(15000);page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{const original=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(...args){const gl=original.apply(this,args);if(gl&&['webgl','webgl2'].includes(args[0])&&!gl.__qaWrapped){gl.__qaWrapped=true;window.__qaDraws=0;for(const name of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced']){const fn=gl[name];if(fn)gl[name]=function(...values){window.__qaDraws++;return fn.apply(this,values);};}}return gl;};});
 await page.goto('http://127.0.0.1:'+port+'/',{waitUntil:'networkidle'});
 await page.evaluate(async()=>{const {HomeDefender}=await import('/home-defender/engine.js'),start=HomeDefender.prototype.start;HomeDefender.prototype.start=function(...args){const result=start.apply(this,args);window.__qaDefender=this;return result;};});
 const surface=page.locator('[data-house-surface]');await surface.focus();await page.keyboard.press('Enter');await page.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='HOUSE_OVERVIEW');await surface.focus();await page.keyboard.press('ArrowUp');await page.keyboard.press('Enter');await page.locator('[data-defender=start]').click();
 await page.evaluate(()=>{const g=window.__qaDefender;g.seed=42;g.spawnEdge=()=>{};g.enemies=[];g.warnings=[];g.player.hp=g.player.maxHp=100000;g.xp=-1000000;g.weapons=['electric','spray','swatter','zapper','vacuum','gun'].map(type=>({type,level:3,cooldown:0}));const types=['mosquito','fly','ant','cockroach','spider','rat','bee'];for(let i=0;i<75;i++){const a=i*Math.PI*2/75,e=g.spawnEnemy(types[i%7],Math.cos(a)*4,Math.sin(a)*3);e.hp=e.maxHp=10000;e.speed=.1;}});
 await page.waitForTimeout(6500);
 console.log('Sampling frames',port);
 const timing=await page.evaluate(()=>new Promise(resolve=>{const samples=[],draws=[];let last=0,finished=false;function done(){if(finished)return;finished=true;samples.sort((a,b)=>a-b);draws.sort((a,b)=>a-b);resolve({samples:samples.length,medianFrameMs:samples[Math.floor(samples.length*.5)],p95FrameMs:samples[Math.floor(samples.length*.95)],medianDrawCalls:draws[Math.floor(draws.length*.5)],render:document.querySelector('.defender-game')?.defenderDiagnostics?.()?.render});}setTimeout(done,12000);function frame(t){if(finished)return;if(last){samples.push(t-last);draws.push(window.__qaDraws??0);window.__qaDraws=0;}last=t;if(samples.length<120)requestAnimationFrame(frame);else done();}requestAnimationFrame(frame);}));
 console.log('Sample complete',port,JSON.stringify(timing));
 results.push({version:port===4174?'before-HEAD':'after-working-tree',fixture:'same seed, 75 insects, six weapons, ordinary AI, immortal QA player, reduced motion, adaptive quality',timing,errors});await page.close();
 }await mkdir('reports/defender-upgrade',{recursive:true});await writeFile('reports/defender-upgrade/comparison.json',JSON.stringify(results,null,2));console.log(JSON.stringify(results));if(results.some(r=>r.errors.length))process.exitCode=1;
}finally{await browser.close();server.closeAllConnections();server.close();}
