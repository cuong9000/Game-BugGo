import {chromium} from '../.taste-skill/playwright-core/index.mjs';
import {mkdir,writeFile} from 'node:fs/promises';
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
try {
 const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:4173/',{waitUntil:'networkidle'});
 const result=await page.evaluate(async()=>{
  const {Group,PerspectiveCamera}=await import('/house/vendor.js');
  const {mountHomeDefender}=await import('/home-defender/game.js');
  const host=document.createElement('div');host.style.cssText='position:fixed;inset:0;z-index:999';document.body.append(host);
  let callback=null,world=null,active=0,peak=0;const camera=new PerspectiveCamera(51,1440/900,.1,100),canvas=document.querySelector('canvas');
  const view={beginMiniGame(scene,tick){world=scene;callback=tick;active++;peak=Math.max(peak,active);return()=>{active--;callback=null;};}};
  const frames=[];
  for(let i=0;i<20;i++){
   const abort=new AbortController(),dispose=mountHomeDefender(host,view,{signal:abort.signal,onReturnHome(){},onGamePhase(){},api:async()=>({}),getUser:()=>null});
   host.querySelector('[data-defender=start]').click();await new Promise(r=>setTimeout(r,20));
   let now=performance.now();for(let j=0;j<30;j++){const start=performance.now();callback(now+=16.667,camera,canvas);frames.push(performance.now()-start);}
   dispose();abort.abort();if(host.childElementCount||active)throw Error('Lifecycle cleanup failed');
  }
  host.remove();frames.sort((a,b)=>a-b);return {cycles:20,activeLoopsAfter:active,peakLoops:peak,canvasCount:document.querySelectorAll('canvas').length,updateP95Ms:frames[Math.floor(frames.length*.95)]};
 });
 // Render the new instanced effects through the actual shared Three.js renderer.
 const vfx=await page.evaluate(async()=>{
  const {Group,PerspectiveCamera,WebGLRenderer}=await import('/house/vendor.js');
  const {CombatVFX}=await import('/home-defender/combat-vfx.js');
  const {Scene}=await import('/house/vendor.js');const scene=new Scene(),camera=new PerspectiveCamera(50,1,.1,100);camera.position.set(0,5,6);camera.lookAt(0,0,0);
  const renderer=new WebGLRenderer({alpha:true});renderer.setSize(400,400);const fx=new CombatVFX(scene);
  fx.event({type:'damage',x:0,z:0,source:'electric',critical:true,lethal:true});fx.update(.08);renderer.render(scene,camera);
  const stats={calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,particles:fx.pool.filter(p=>p.ttl>0).length};fx.dispose();renderer.dispose();renderer.forceContextLoss();return stats;
 });
 await mkdir('reports/home-defender-vfx',{recursive:true});const report={...result,vfx,errors};await writeFile('reports/home-defender-vfx/lifecycle.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report));if(errors.length)process.exitCode=1;
} finally {await browser.close();}
