import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
import {chromium} from '../../.taste-skill/playwright-core/index.mjs';
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
const names=['Tắc kè săn mồi','Kiến vận chuyển','Gián sinh tồn','Muỗi đột kích','Nhện giăng tơ','Chuột trộm phô mai'];
const ids=['hungry-gecko','ant-colony','cockroach-survival','home-defender','spider-web-master','cheese-heist'];
const entries=Array.from({length:30},(_,i)=>({gameId:ids[i%6],score:172+i,playedAt:Date.UTC(2026,11,10,9,i),caught:3,level:1,rules:'fixture'}));
const results=[];
const origin=process.env.BUGGO_QA_ORIGIN??'http://127.0.0.1:4173';
const reportRoot=process.env.BUGGO_QA_REPORT_DIR??'reports/account-popup-layout';
try{
 for(const [width,height] of [[1440,900],[390,844],[320,568],[844,390]]){
  const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'}),errors=[];let mode='many',failLogout=false,logoutCalls=0;
  page.on('pageerror',error=>errors.push(error.message));
  await page.route('**/api/me',route=>route.fulfill({json:{user:{id:1,name:'Nguyễn Minh Cường có tên hiển thị rất dài',avatar:'leaf',avatarUrl:'/assets/mark.svg'},googleEnabled:true}}));
  await page.route('**/api/history',route=>route.fulfill(mode==='error'?{status:503,json:{error:'Chưa tải được lịch sử kiểm thử'}}:{json:{entries:mode==='empty'?[]:mode==='short'?entries.slice(0,1):entries,best:999}}));
  await page.route('**/api/logout',route=>{logoutCalls++;return route.fulfill(failLogout?{status:503,json:{error:'Chưa đăng xuất được'}}:{json:{user:null}});});
  await page.goto(origin);await page.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='WELCOME_GATE');
  await page.locator('[data-house-surface]').focus();await page.keyboard.press('Enter');await page.waitForFunction(()=>document.querySelector('.hub-stage')?.dataset.houseState==='HOUSE_OVERVIEW');
  await page.locator('[data-hud=profile]').click();const dialog=page.locator('#dialog');await dialog.locator('tbody tr').nth(29).waitFor();
  assert.equal(await dialog.locator('.ranking-privacy,.notice,.history-list').count(),0);
  assert.deepEqual(await dialog.locator('thead th').allTextContents(),['Tên game','Thời gian','Điểm']);
  for(let i=0;i<6;i++)assert.equal((await dialog.locator('tbody tr').nth(i).locator('td').first().innerText()).trim(),names[i]);
  assert.match(await dialog.locator('tbody tr').first().locator('time').innerText(),/16:00\s+10\/12\/2026/);
  const columns=await dialog.locator('thead th').evaluateAll(nodes=>nodes.map(node=>node.getBoundingClientRect().width));const total=columns.reduce((a,b)=>a+b,0);[.5,.3,.2].forEach((ratio,i)=>assert.ok(Math.abs(columns[i]/total-ratio)<.005,'50/30/20 column ratio'));
  const row=await dialog.locator('.account-summary-row').boundingBox(),avatar=await dialog.locator('.account-summary-row .avatar').boundingBox(),logout=await dialog.locator('[data-logout]').boundingBox();assert.ok(avatar.y>=row.y&&logout.y>=row.y&&avatar.y+avatar.height<=row.y+row.height+1&&logout.y+logout.height<=row.y+row.height+1,'single account row');
  const scroller=dialog.locator('.history-scroll');assert.equal(await scroller.evaluate(node=>node.scrollHeight>node.clientHeight),true);
  assert.equal(await dialog.evaluate(node=>node.scrollHeight>node.clientHeight+1),false,'dialog itself does not scroll');
  const footerBefore=await dialog.locator('.platform-popup-footer').boundingBox();await scroller.evaluate(node=>node.scrollTop=node.scrollHeight);const footerAfter=await dialog.locator('.platform-popup-footer').boundingBox();assert.equal(footerAfter.y,footerBefore.y);assert.equal(await dialog.evaluate(node=>node.scrollTop),0);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  await scroller.evaluate(node=>node.scrollTop=0);await page.screenshot({path:`${reportRoot}/${width}x${height}.png`});
  for(const nextMode of ['short','empty','error']){
   await dialog.locator('[data-close]').click();mode=nextMode;await page.locator('[data-hud=profile]').click();
   if(mode==='short'){await dialog.locator('tbody tr').waitFor();assert.equal(await dialog.locator('tbody tr').count(),1);}
   if(mode==='empty')await dialog.getByText('Chưa có lượt chơi đã lưu').waitFor();
   if(mode==='error')await dialog.getByText('Chưa tải được lịch sử kiểm thử').waitFor();
   const modeFooter=await dialog.locator('.platform-popup-footer').boundingBox();assert.ok(modeFooter.y>=0&&modeFooter.y+modeFooter.height<=height,'footer visible in '+mode);assert.equal(await dialog.evaluate(node=>node.scrollHeight>node.clientHeight+1),false,'no outer scrolling in '+mode);
  }
  failLogout=true;await dialog.locator('[data-logout]').click();await dialog.locator('#profile-status').getByText('Chưa đăng xuất được').waitFor();assert.equal(await dialog.locator('[data-logout]').isEnabled(),true);
  failLogout=false;await dialog.locator('[data-logout]').click();await dialog.locator('.auth-option-google').waitFor();assert.equal(logoutCalls,2);assert.equal(await dialog.locator('#ranking-privacy').isVisible(),true,'pre-login public leaderboard disclosure retained');
  assert.deepEqual(errors,[]);const result={width,height,ratio:'50/30/20',sixGameNames:true,timeZone:'Asia/Ho_Chi_Minh',independentHistoryScroll:true,identitySingleRow:true,emptyAndError:true,logoutRetry:true,errors};results.push(result);console.log(JSON.stringify(result));await page.close();
 }
 await writeFile(`${reportRoot}/results.json`,JSON.stringify(results,null,2));
}finally{await browser.close();}
