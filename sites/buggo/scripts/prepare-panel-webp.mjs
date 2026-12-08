import {pathToFileURL} from 'node:url';
import {writeFile} from 'node:fs/promises';
import {panelArt} from '../public/framework/forest-panels.js';
const {chromium}=await import(pathToFileURL(process.env.BUGGO_PLAYWRIGHT_PATH).href);
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
try{const page=await browser.newPage();await page.goto('http://127.0.0.1:4173/');
for(const game of ['defender','gecko','mouse','ant','spider','roach'])for(const mode of ['ready','paused']){
if(process.argv[2]&&process.argv[2]!==game||process.argv[3]&&process.argv[3]!==mode)continue;
const path=panelArt(game,mode),file=`public${path}`;
const data=await page.evaluate(async path=>{const img=new Image();img.src=path;await img.decode();const c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;c.getContext('2d').drawImage(img,0,0);return c.toDataURL('image/webp',.94).split(',')[1];},path.replace(/\.webp$/,'.png'));
await writeFile(file,Buffer.from(data,'base64'));console.log(file);
}}finally{await browser.close();}
