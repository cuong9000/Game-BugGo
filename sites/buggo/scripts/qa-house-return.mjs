import {chromium} from '../.taste-skill/playwright-core/index.mjs';

const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
try{
  const page=await browser.newPage({viewport:{width:1912,height:913},deviceScaleFactor:.8,reducedMotion:'reduce'});
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto('http://127.0.0.1:4173/',{waitUntil:'networkidle'});
  const surface=page.locator('[data-house-surface]');
  await surface.focus();await page.keyboard.press('Enter');
  await page.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='HOUSE_OVERVIEW');
  const samples=[];
  let selected=1;
  const rooms=[1,2,0,3,4,5];
  for(let cycle=1;cycle<=50;cycle++){
    const wanted=rooms[(cycle-1)%rooms.length];
    await surface.focus();
    if(Math.floor(wanted/3)!==Math.floor(selected/3))await page.keyboard.press(Math.floor(wanted/3)?'ArrowUp':'ArrowDown');
    const shift=(wanted%3-selected%3+3)%3;
    for(let step=0;step<shift;step++)await page.keyboard.press('ArrowRight');
    selected=wanted;
    await page.keyboard.press('Enter');
    await page.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='GAMEPLAY');
    await page.waitForTimeout(120);
    await page.locator('.hub-home').click();
    await page.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='HOUSE_OVERVIEW');
    if(cycle<=6||[10,25,50].includes(cycle)){
      await page.screenshot({path:`reports/house-return-${cycle}.png`});
      const gpu=await page.locator('.hub-surface canvas').evaluate(canvas=>{
        const gl=canvas.getContext('webgl2');
        return {viewport:[...gl.getParameter(gl.VIEWPORT)],width:gl.drawingBufferWidth,height:gl.drawingBufferHeight};
      });
      samples.push({cycle,room:wanted,canvas:await page.locator('.hub-surface canvas').count(),state:await page.locator('.hub-stage').getAttribute('data-house-state'),gpu});
    }
  }
  console.log(JSON.stringify({samples,errors}));
  if(errors.length||samples.some(sample=>sample.canvas!==1||sample.gpu.viewport[2]!==sample.gpu.width||sample.gpu.viewport[3]!==sample.gpu.height))process.exitCode=1;
}finally{await browser.close();}
