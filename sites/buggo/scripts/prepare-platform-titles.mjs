import {chromium} from '../.taste-skill/playwright-core/index.mjs';
import {writeFile} from 'node:fs/promises';
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
try{const page=await browser.newPage();await page.goto('http://127.0.0.1:4173/');
for(const name of ['leaderboard','account','settings']){
 const data=await page.evaluate(async name=>{const img=new Image();img.src=`/assets/platform-titles/${name}-v1.png`;await img.decode();const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=Math.round(img.naturalHeight*1080/img.naturalWidth);canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);return canvas.toDataURL('image/webp',.94).split(',')[1];},name);
 await writeFile(`public/assets/platform-titles/${name}-v1.webp`,Buffer.from(data,'base64'));console.log(name);
}}finally{await browser.close();}
