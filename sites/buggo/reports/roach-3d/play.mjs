import assert from 'node:assert/strict';
import {writeFile,readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
const {chromium}=await import(process.env.PLAYWRIGHT_PATH?pathToFileURL(process.env.PLAYWRIGHT_PATH):'playwright-core');
import {replayRoachRunner} from '../../public/cockroach/runner-engine.js';
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:["--enable-unsafe-swiftshader"]}),results=[];
try{for(const mobile of [false,true]){
 const p=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1440,height:900},isMobile:mobile,hasTouch:mobile}),errors=[];let posts=0;
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'&&/WebGL|shader|THREE/.test(m.text()))errors.push(m.text());});
 await p.route('**/api/me',r=>r.fulfill({json:{user:null,googleEnabled:false}}));await p.route('**/api/scores',r=>{posts++;return r.abort();});
 const viewSource=(await readFile('public/house/view.js','utf8')).replace('  const controls = new OrbitControls(camera, canvas);','  window.__renderer=renderer; const controls = new OrbitControls(camera, canvas);');
 await p.route('**/house/view.js',r=>r.fulfill({contentType:'text/javascript',body:viewSource}));
 await p.goto('http://127.0.0.1:4174/',{waitUntil:'networkidle'});
 await p.evaluate(async()=>{const {RoachRunner}=await import('/cockroach/runner-engine.js');const step=RoachRunner.prototype.step,random=RoachRunner.prototype.random;RoachRunner.prototype.random=function(){this.initialSeed??=this.seed;return random.call(this);};RoachRunner.prototype.step=function(){window.__roach=this;return step.call(this);};});
 const surface=p.locator('[data-house-surface]');await surface.focus();await p.keyboard.press('Enter');await p.waitForFunction(()=>document.querySelector('.hub-stage').dataset.houseState==='HOUSE_OVERVIEW');
 let first=true;async function enter(){await p.waitForTimeout(300);await surface.focus();if(first){await p.keyboard.press('ArrowRight');first=false;}await p.keyboard.press('Enter');await p.locator('[data-roach=start]').click();await p.waitForFunction(()=>window.__roach?.state==='playing');}
 await enter();
 const session=await p.context().newCDPSession(p);
 async function swipe(dx,dy){const b=await p.locator('.roach-input').boundingBox(),x=b.x+b.width/2,y=b.y+b.height*.6;for(const[type,points]of[['touchStart',[{x,y}]],['touchMove',[{x:x+dx,y:y+dy}]],['touchEnd',[]]])await session.send('Input.dispatchTouchEvent',{type,touchPoints:points});}
 await (mobile?swipe(-90,0):p.keyboard.press('ArrowLeft'));await p.waitForFunction(()=>__roach.lane===0,null,{timeout:3000});
 await (mobile?swipe(90,0):p.keyboard.press('ArrowRight'));await p.waitForFunction(()=>__roach.lane===1,null,{timeout:3000});
 await (mobile?swipe(0,-90):p.keyboard.press('Space'));assert.ok(await p.evaluate(()=>__roach.jumpTime>0));await p.waitForFunction(()=>__roach.jumpTime===0);
 await (mobile?swipe(0,90):p.keyboard.press('ArrowDown'));assert.ok(await p.evaluate(()=>__roach.slideTime>0));
 await p.locator('[data-roach=dash]').click();assert.ok(await p.evaluate(()=>__roach.dashCooldown>0));
 await p.screenshot({path:`reports/roach-3d/after-${mobile?'mobile':'desktop'}.png`});
 const performanceSample=await p.evaluate(()=>new Promise(resolve=>{const frames=[],start=performance.now();let last=start;function sample(now){frames.push(now-last);last=now;if(now-start<1500)requestAnimationFrame(sample);else{frames.sort((a,b)=>a-b);resolve({fps:1000/(frames.reduce((a,b)=>a+b,0)/frames.length),p95FrameMs:frames[Math.floor(frames.length*.95)],drawCalls:__renderer.info.render.calls,triangles:__renderer.info.render.triangles,memory:{...__renderer.info.memory}});}}requestAnimationFrame(sample);}));
 await p.keyboard.press('Escape');await p.locator('[data-roach=resume]').waitFor();const tick=await p.evaluate(()=>__roach.tick);await p.waitForTimeout(250);assert.equal(await p.evaluate(()=>__roach.tick),tick);assert.equal(await p.locator('[data-roach=exit]').isVisible(),false);await p.locator('[data-roach=resume]').click();
 // Drive real deterministic engine ticks to late scenery/events without waiting five real minutes.
 for(const [time,name]of[[42,'table'],[102,'sink'],[210,'maximum-speed']]){await p.evaluate(time=>{const g=__roach;while(g.time<time&&g.state==='playing'){const next=g.obstacles.find(o=>!o.resolved&&o.distance-g.distance<g.speed*1.7);if(next){const blocked=g.obstacles.filter(o=>o.distance===next.distance).map(o=>o.lane),lane=[0,1,2].find(l=>!blocked.includes(l));if(g.targetLane!==lane)g.command({kind:'lane',direction:Math.sign(lane-g.targetLane)});}g.step();}},time);await p.waitForTimeout(80);await p.screenshot({path:`reports/roach-3d/${mobile?'mobile':'desktop'}-${name}.png`});assert.equal(await p.evaluate(()=>__roach.life),3);}
 const late=await p.evaluate(()=>({time:__roach.time,distance:__roach.distance,score:__roach.score,level:__roach.level}));
 assert.ok(await p.evaluate(()=>__roach.collected>0));
 for(const [width,height]of(mobile?[[320,640],[844,390],[390,844]]:[[1024,768],[1440,900]])){await p.setViewportSize({width,height});await p.waitForTimeout(120);assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth||document.documentElement.scrollHeight>innerHeight),false);assert.ok(await p.evaluate(()=>__renderer.getPixelRatio()<=1.5));}
 await p.evaluate(()=>{const g=__roach;while(g.state==='playing'&&g.life===3&&g.time<420)g.step();});await p.waitForFunction(()=>__roach.life===2);await p.locator('.roach-game.roach-hit').waitFor();await p.screenshot({path:`reports/roach-3d/${mobile?'mobile':'desktop'}-hit.png`});
 await p.evaluate(()=>{const g=__roach;while(g.state==='playing'&&g.time<600)g.step();});await p.locator('[data-result-action=restart]').waitFor();assert.match(await p.locator('.roach-result-details').textContent(),/Va chạm cuối/);await p.locator('.roach-card .forest-result-art img').evaluate(img=>img.decode());await p.waitForTimeout(400);await p.screenshot({path:`reports/roach-3d/${mobile?'mobile':'desktop'}-result.png`});
 const record=await p.evaluate(()=>({trace:__roach.trace,seed:__roach.initialSeed,score:__roach.score}));
 const replay=replayRoachRunner(record.trace,record.seed);assert.equal(replay.score,record.score);
 await p.locator('[data-result-action=restart]').click();await p.waitForFunction(()=>__roach.state==='playing'&&__roach.time<2);assert.equal(await p.evaluate(()=>__roach.life),3);
 if(!mobile){for(const[time,key]of[[6,'ArrowLeft'],[11,'ArrowRight'],[16.7,'Space'],[25.7,'ArrowDown']]){await p.waitForFunction(time=>__roach.time>=time,time,{timeout:15000});await p.keyboard.press(key);}await p.waitForFunction(()=>__roach.time>27);assert.equal(await p.evaluate(()=>__roach.life),3);}
 await p.locator('[data-hud=home]').click();await p.locator('[data-exit-confirm=continue]').click();assert.equal(await p.evaluate(()=>__roach.state),'playing');await p.locator('[data-hud=home]').click();await p.locator('[data-exit-confirm=save]').click();await p.waitForFunction(()=>document.querySelector('.hub-stage').dataset.houseState==='HOUSE_OVERVIEW');
 const canvasCounts=[],memory=[];for(let i=0;i<6;i++){if(i===5)await p.evaluate(()=>localStorage.setItem('buggo.roach.graphics','low'));await enter();await p.waitForTimeout(120);if(i===5){assert.equal(await p.locator('.roach-game').getAttribute('data-visual-quality'),'0');assert.ok(await p.evaluate(()=>__renderer.getPixelRatio()<=.85));await p.screenshot({path:`reports/roach-3d/low-${mobile?'mobile':'desktop'}.png`});}await p.locator('[data-hud=home]').click();await p.locator('[data-exit-confirm=save]').click();await p.waitForFunction(()=>document.querySelector('.hub-stage').dataset.houseState==='HOUSE_OVERVIEW');canvasCounts.push(await p.locator('canvas').count());memory.push(await p.evaluate(()=>({...__renderer.info.memory})));}
 const overflow=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth||document.documentElement.scrollHeight>innerHeight);assert.equal(overflow,false);assert.ok(canvasCounts.every(n=>n===1));assert.equal(posts,0);assert.deepEqual(errors,[]);
 assert.deepEqual(memory.at(-1),memory[1]);results.push({mobile,keyboardOrTouch:true,pause:true,restart:true,confirmExit:true,lifecycleCycles:7,canvasCounts,memory,performanceSample,replay,late,errors,overflow,guestScorePosts:posts});console.log(JSON.stringify(results.at(-1)));await p.close();
}await writeFile('reports/roach-3d/browser-results.json',JSON.stringify(results,null,2));}finally{await browser.close();}
