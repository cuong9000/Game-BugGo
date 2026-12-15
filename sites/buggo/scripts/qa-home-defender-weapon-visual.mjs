import {pathToFileURL} from 'node:url';
import {mkdir,readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {itemArt} from '../public/home-defender/item-art.js';
import {WEAPONS} from '../public/home-defender/config.js';
import {WeaponVisualConfig} from '../public/home-defender/weapon-visual-config.js';

const {chromium}=await import(process.env.PLAYWRIGHT_PATH?pathToFileURL(process.env.PLAYWRIGHT_PATH):'../.taste-skill/playwright-core/index.mjs');
const css=await readFile(new URL('../public/home-defender/game.css',import.meta.url),'utf8');
const levels=Object.values(WeaponVisualConfig);
const rows=Object.entries(WEAPONS).map(([id,weapon])=>`
 <div class="name">${weapon.name}</div>
 ${levels.map(({level})=>`<div class="tile">${itemArt(id,level)}</div>`).join('')}`).join('');
const browser=await chromium.launch({channel:'chrome',headless:true});
try{
 const page=await browser.newPage({viewport:{width:1232,height:1370},reducedMotion:'reduce'});
 const base=process.env.BUGGO_URL??'http://127.0.0.1:4173/';
 await page.goto(base,{waitUntil:'networkidle'});
 await page.setContent(`<!doctype html><html lang="vi"><head><meta charset="utf-8"><base href="${base}"><style>${css}
 body{margin:0;color:#fff2c6;background:linear-gradient(140deg,#102945,#0f192f);font:700 19px "Segoe UI",sans-serif;padding:38px 42px}
 header{font-size:19px;color:#ffda7a;letter-spacing:2px;margin-bottom:8px}
 h1{font-size:42px;font-weight:900;margin:0 0 24px;letter-spacing:-1px}
 main{display:grid;grid-template-columns:222px repeat(5,1fr);gap:10px;align-items:center}
 .tile{display:grid;place-items:center;height:134px;background:linear-gradient(#fffdf6,#ffefd5);border-radius:18px;border:2px solid #f4d39b}
 .tile .defender-weapon-art{width:132px;height:132px;background:none;box-shadow:none;border:0}
 .tile img{filter:drop-shadow(0 4px 2px #4a203a35)}
 .name{font-size:20px;color:#fff7e3}
 .tier{text-align:center;font-weight:800;line-height:42px}
 .tier::before{content:'';display:inline-block;width:13px;height:13px;margin-right:9px;background:var(--tone);border-radius:5px;box-shadow:0 0 0 2px #ffffff3a}
 </style></head><body><header>BUGGO · MUỖI ĐỘT KÍCH</header><h1>Bộ sưu tập trang bị 3D</h1>
 <main><div></div>${levels.map(({level,color})=>`<div style="--tone:${color}" class="tier">Cấp ${level}</div>`).join('')}${rows}</main></body></html>`);
 const stats=await page.evaluate(async()=>{
  const icons=[...document.querySelectorAll('img')];
  await Promise.all(icons.map(img=>img.decode()));
  const canvas=document.createElement('canvas');canvas.width=canvas.height=256;
  const context=canvas.getContext('2d',{willReadFrequently:true});
  return icons.map(img=>{
   context.clearRect(0,0,256,256);context.drawImage(img,0,0);
   const data=context.getImageData(0,0,256,256).data;
   let solid=0,color=0,edge=0;
   for(let i=0;i<data.length;i+=4){
    if(data[i+3]<190)continue;
    solid++;
    if(Math.max(data[i],data[i+1],data[i+2])-Math.min(data[i],data[i+1],data[i+2])>42)color++;
    if((i/4)%256<4||(i/4)%256>251||i/4<1024||i/4>64511)edge++;
   }
   return {src:img.src,size:img.naturalWidth,solid,color,edge};
  });
 });
 assert.equal(stats.length,40);assert.equal(new Set(stats.map(i=>i.src)).size,40);
 for(const image of stats){
  assert.equal(image.size,256);assert.equal(image.edge,0);
  assert.ok(image.solid>6000&&image.color>2200,JSON.stringify(image));
 }
 await mkdir('reports/raid-gear',{recursive:true});
 await page.screenshot({path:'reports/raid-gear/collection.jpg',quality:96,fullPage:true});
 console.log('Checked 40 full-colour icons with transparent margins');
}finally{await browser.close();}
