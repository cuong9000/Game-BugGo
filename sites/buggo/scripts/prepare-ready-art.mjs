import {chromium} from '../.taste-skill/playwright-core/index.mjs';
import {writeFile,stat} from 'node:fs/promises';
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
try{const page=await browser.newPage();await page.goto('http://127.0.0.1:4173/');let before=0,after=0;
for(const game of ['gecko','mouse','ant','defender','spider','roach']){const version=['mouse','defender'].includes(game)?'v2':'v1',source=`/assets/game-panels/${game}-ready-${version}.webp`,target=`public/assets/game-panels/${game}-ready-fast-v1.webp`;before+=(await stat('public'+source)).size;
const data=await page.evaluate(async source=>{const img=new Image();img.src=source;await img.decode();const canvas=document.createElement('canvas');canvas.width=680;canvas.height=Math.round(img.naturalHeight*680/img.naturalWidth);canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);return canvas.toDataURL('image/webp',.92).split(',')[1];},source);await writeFile(target,Buffer.from(data,'base64'));after+=(await stat(target)).size;
}console.log(JSON.stringify({before,after,savedPercent:Math.round((1-after/before)*100),width:680}));}finally{await browser.close();}
