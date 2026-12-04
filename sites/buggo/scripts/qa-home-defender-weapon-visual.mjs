import {chromium} from '../.taste-skill/playwright-core/index.mjs';
import {readFile,mkdir} from 'node:fs/promises';
import {itemArt} from '../public/home-defender/item-art.js';
import {WEAPONS} from '../public/home-defender/config.js';

const css=await readFile(new URL('../public/home-defender/game.css',import.meta.url),'utf8');
const names=['Basic','Uncommon','Rare','Epic','Legendary'];
const rows=Object.entries(WEAPONS).map(([id,weapon])=>`<div class="preview-name">${weapon.name}</div>${names.map((_,index)=>`<div class="preview-art">${itemArt(id,index+1)}</div>`).join('')}`).join('');
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
try{
 const page=await browser.newPage({viewport:{width:960,height:1000},reducedMotion:'reduce'});
 await page.setContent(`<html><head><style>${css}\nbody{margin:0;background:#fff6e6;font:700 15px Arial;color:#493d37;padding:24px}.preview{display:grid;grid-template-columns:190px repeat(5,1fr);gap:8px;align-items:center}.preview>div{min-width:0}.preview-heading{text-align:center;font-size:14px}.preview-name{font-size:14px}.preview-art{display:grid;place-items:center;min-height:90px;border:1px solid #e2d0b3;border-radius:12px;background:#fffdf6}.preview-art .defender-item-art{width:82px;height:82px}</style></head><body><div class="preview"><div></div>${names.map(name=>`<div class="preview-heading">${name}</div>`).join('')}${rows}</div></body></html>`);
 const count=await page.locator('.preview-art .defender-weapon-art').count();
 if(count!==40)throw Error(`Expected 40 weapon previews, got ${count}`);
 const basic=await page.locator('.preview-art .defender-weapon-art[data-weapon-level="1"]').first().evaluate(node=>({background:getComputedStyle(node).backgroundImage,shadow:getComputedStyle(node).boxShadow,filter:getComputedStyle(node.querySelector('svg')).filter,fill:node.querySelector('svg').getAttribute('fill'),stroke:node.querySelector('svg').getAttribute('stroke')}));
 if(basic.background!=='none'||basic.shadow!=='none'||basic.filter!=='none'||basic.fill!=='none'||basic.stroke!=='#000000')throw Error(`Basic treatment is not plain outline: ${JSON.stringify(basic)}`);
 await mkdir('reports/home-defender',{recursive:true});
 await page.screenshot({path:'reports/home-defender/weapon-evolution-sheet.png',fullPage:true});
 console.log(JSON.stringify({weaponTypes:8,visualLevels:5,previews:count,basic}));
}finally{await browser.close();}
