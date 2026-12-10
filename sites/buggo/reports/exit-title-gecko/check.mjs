import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {chromium} from '../../.taste-skill/playwright-core/index.mjs';
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
try{
 const page=await browser.newPage();await page.emulateMedia({reducedMotion:'reduce'});
 const source=await readFile('public/assets/platform-titles/exit-confirm-gecko-v2.png');
 await page.goto('http://127.0.0.1:4173/');
 const encoded=await page.evaluate(async()=>{const image=new Image();image.src='/assets/platform-titles/exit-confirm-gecko-v2.png';await image.decode();const canvas=document.createElement('canvas');canvas.width=880;canvas.height=Math.round(image.naturalHeight*880/image.naturalWidth);const context=canvas.getContext('2d');context.drawImage(image,0,0,canvas.width,canvas.height);return {data:canvas.toDataURL('image/webp',.88).split(',')[1],width:canvas.width,height:canvas.height,cornerAlpha:context.getImageData(0,0,1,1).data[3]};});
 assert.equal(encoded.cornerAlpha,0,'transparent artwork preserved');
 const webp=Buffer.from(encoded.data,'base64');await writeFile('public/assets/platform-titles/exit-confirm-gecko-v2.webp',webp);
 const results=[];
 for(const [width,height] of [[1440,900],[390,844],[320,568],[844,390]]){
  await page.setViewportSize({width,height});await page.reload();
  await page.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='WELCOME_GATE');
  await page.evaluate(async()=>{document.querySelectorAll('.exit-confirm-dialog').forEach(node=>node.remove());const {createExitConfirm}=await import('/framework/exit-confirm.js');const abort=new AbortController();window.titlePopupAbort=abort;window.titlePopup=createExitConfirm(document.body,{signal:abort.signal,onContinue(){},async onSave(){}});window.titlePopup.show({guest:true});await document.querySelector('.exit-confirm-title-art').decode();});
  const popup=page.locator('.exit-confirm-dialog');
  assert.equal(await popup.getAttribute('aria-labelledby'),'exit-confirm-title');
  assert.equal(await popup.locator('h2').innerText(),'KẾT THÚC LƯỢT CHƠI?');
  const box=await popup.boundingBox(),image=await popup.locator('img').boundingBox();
  assert.ok(box.x>=0&&box.y>=0&&box.x+box.width<=width+1&&box.y+box.height<=height+1);
  assert.ok(image.width<=box.width&&image.height>90,JSON.stringify({width,height,box,image}));
  assert.ok(image.y>=0&&image.y+image.height<=height,'entire title artwork inside viewport');
  const panel=await popup.locator('.game-popup-3d').boundingBox();assert.ok(image.y<panel.y,'title protrudes above frame like Gecko ready popup');
  const placement=await popup.evaluate(node=>{const reference=document.createElement('div');reference.className='forest-result-card forest-menu-card';reference.dataset.gamePanel='ready';reference.style.cssText=`position:fixed;left:-5000px;width:${node.clientWidth}px`;reference.innerHTML='<div class="game-popup-3d game-popup-3d--forest"><div class="game-popup-inner"><header class="forest-result-art forest-panel-art"></header></div></div>';document.body.append(reference);const actual=getComputedStyle(node.querySelector('.forest-result-art')),expected=getComputedStyle(reference.querySelector('.forest-result-art'));const result={actualWidth:actual.width,expectedWidth:expected.width,actualMargin:actual.marginTop,expectedMargin:expected.marginTop};reference.remove();return result;});
  assert.equal(placement.actualMargin,placement.expectedMargin);assert.equal(placement.actualWidth,placement.expectedWidth);
  const buttons=popup.locator('button');assert.equal(await buttons.count(),2);
  const firstAction=await buttons.nth(0).boundingBox(),secondAction=await buttons.nth(1).boundingBox();assert.ok(secondAction.y>=firstAction.y+firstAction.height,'actions stacked vertically');assert.ok(Math.abs(secondAction.x-firstAction.x)<1&&Math.abs(secondAction.width-firstAction.width)<1,'actions have matching widths');
  assert.equal(await popup.evaluate(node=>node.scrollHeight>node.clientHeight+1),false,'no popup scrollbar');
  const actionBox=await buttons.nth(1).boundingBox();assert.ok(actionBox.y>=0&&actionBox.y+actionBox.height<=height,'actions visible without scrolling');
  await buttons.nth(1).scrollIntoViewIfNeeded();assert.ok(await buttons.nth(1).isVisible());
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  await page.screenshot({path:`reports/exit-title-gecko/${width}x${height}.png`});
  await buttons.nth(0).click();assert.equal(await popup.isVisible(),false);
  await page.evaluate(()=>window.titlePopupAbort.abort());assert.equal(await popup.count(),0);
  results.push({width,height,artLoaded:true,accessibleTitle:true,continue:true,abortCleanup:true,insideViewport:true,placement});
 }
 await writeFile('reports/exit-title-gecko/results.json',JSON.stringify({asset:{width:encoded.width,height:encoded.height,pngBytes:source.length,webpBytes:webp.length,transparent:true},results},null,2));
 console.log(JSON.stringify({assetBytes:webp.length,viewports:results.length,passed:true}));
}finally{await browser.close();}
