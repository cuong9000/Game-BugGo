import {chromium} from '../.taste-skill/playwright-core/index.mjs';
import {writeFile} from 'node:fs/promises';
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
try{const page=await browser.newPage();await page.goto('http://127.0.0.1:4173/');
for(const[path,width]of [['/assets/game-panels/defender-ready-mosquito-v1',680],['/assets/game-panels/defender-paused-mosquito-v1',680],['/assets/home-defender/game-over-header-mosquito-v1',1374]]){
 const output=await page.evaluate(async({path,width})=>{const img=new Image();img.src=path+'.png';await img.decode();const c=document.createElement('canvas');c.width=width;c.height=Math.round(img.naturalHeight*width/img.naturalWidth);const ctx=c.getContext('2d');ctx.drawImage(img,0,0,c.width,c.height);return {data:c.toDataURL('image/webp',.94).split(',')[1],width:c.width,height:c.height,cornerAlpha:ctx.getImageData(0,0,1,1).data[3]};},{path,width});
 await writeFile('public'+path+'.webp',Buffer.from(output.data,'base64'));console.log(JSON.stringify({path,width:output.width,height:output.height,cornerAlpha:output.cornerAlpha}));
}}finally{await browser.close();}
