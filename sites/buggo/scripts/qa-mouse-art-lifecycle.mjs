import {chromium} from '../.taste-skill/playwright-core/index.mjs';
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
try{const page=await browser.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('http://127.0.0.1:4173/');const result=await page.evaluate(async()=>{
 const {mountMouse}=await import('/mouse/game.js'),{PerspectiveCamera}=await import('/house/vendor.js');const host=document.createElement('div');document.body.append(host);const canvas={clientWidth:1440,clientHeight:900},camera=new PerspectiveCamera();let active=0,peak=0,callback;
 const view={beginMiniGame(world,tick){callback=tick;active++;peak=Math.max(peak,active);return()=>{active--;callback=null;};}};
 for(let i=0;i<20;i++){const abort=new AbortController(),dispose=mountMouse(host,view,{signal:abort.signal,onReturnHome(){},onGamePhase(){}});host.querySelector('[data-mouse=start]').click();for(let j=0;j<10;j++)callback(performance.now()+j*16,camera,canvas);dispose();abort.abort();if(active||host.childElementCount)throw Error('Cleanup failure');}
 host.remove();return{cycles:20,activeCallbacksAfter:active,peakCallbacks:peak,canvases:document.querySelectorAll('canvas').length};});console.log(JSON.stringify({...result,errors}));if(errors.length)process.exitCode=1;}finally{await browser.close();}
