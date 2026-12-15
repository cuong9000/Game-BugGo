import {TRACK_LENGTH,trackPosition,ITEMS,RACE_CONFIG} from './combat-racing.js';
const svg=(body)=>`<svg viewBox="0 0 64 64" aria-hidden="true">${body}</svg>`;
const icons={tomato:svg('<path d="M33 17C5 6 4 52 31 55c28 3 33-45 2-38Z" fill="#ef6f57" stroke="#a94440" stroke-width="3"/><path d="m23 13 8 9 11-9-7 1 1-9-7 9Z" fill="#7fba75"/><path d="m36 14 7-9" stroke="#725443" stroke-width="4"/><path d="M15 28q3-8 9-7" fill="none" stroke="#ffe2c1" stroke-width="4"/>'),shield:svg('<circle cx="32" cy="32" r="25" fill="#b8e6ed" fill-opacity=".7" stroke="#69b8cc" stroke-width="3"/><path d="M15 25q4-12 14-13" fill="none" stroke="white" stroke-width="5"/>'),electric:svg('<path d="m34 5-20 30h15l-4 24 25-35H34Z" fill="#ffe291" stroke="#598eb9" stroke-width="3"/>'),honey:svg('<path d="M32 7C27 22 10 31 12 42c4 23 45 14 40-4C49 27 37 19 32 7Z" fill="#e8b649" stroke="#b18336" stroke-width="3"/>'),acorn:svg('<path d="M15 29q1 26 17 29 18-10 17-29Z" fill="#c39665" stroke="#80624b" stroke-width="3"/><path d="M12 30q-1-18 20-18 23 0 21 18Z" fill="#8b6c55"/><path d="m31 15 3-10" stroke="#725742" stroke-width="5"/>'),beetle:svg('<ellipse cx="32" cy="35" rx="19" ry="21" fill="#78b9a3" stroke="#477c75" stroke-width="3"/><path d="M32 17v36M12 25l-7-6m7 20-7 6m47-20 7-6m-7 20 7 6" fill="none" stroke="#477c75" stroke-width="3"/>'),rocket:svg('<path d="m25 43-7 15 13-8 7 8 2-18" fill="#f6b759"/><path d="M19 41 35 7q24 4 9 37Z" fill="#ffda72" stroke="#b78a49" stroke-width="3"/><circle cx="35" cy="25" r="6" fill="#a9d6da"/>'),golden:svg('<path d="m8 46 29-34 19 34-42 8Z" fill="#ffda63" stroke="#bb8e3b" stroke-width="3"/><circle cx="35" cy="33" r="5" fill="#e4a73d"/><circle cx="24" cy="44" r="4" fill="#e4a73d"/>')};
function addRaceShortcuts(root,ui){
 // The item icon is rebuilt after each pickup. Keep the key on the button itself.
 for(const [selector,label,keys] of [
  ['[data-hold=left]','A / ←','A ArrowLeft'],
  ['[data-hold=right]','D / →','D ArrowRight'],
  ['[data-hold=reverse]','S / ↓','S ArrowDown'],
  ['[data-mouse=cheeseTurbo]','Q'],
  ['[data-mouse=trick]','F'],
  ['[data-mouse=nitro]','Shift'],
  ['[data-mouse=item]','E']
 ]){
  const button=root.querySelector(selector);
  button.dataset.shortcut=label;
  button.setAttribute('aria-keyshortcuts',keys??label);
 }
 const guide=document.createElement('div');
 guide.className='race-shortcuts';
 guide.innerHTML=`
  <span class="race-launch-key"><kbd>W / ↑</kbd> Giữ trong giây cuối để tăng tốc</span>
  <span class="race-drift-key"><kbd>Space</kbd> Drift khi rẽ</span>
  <span><kbd>R</kbd> Cứu xe</span>
  <span><kbd>Esc</kbd> Tạm dừng</span>`;
 ui.append(guide);
 return guide;
}

export function createRaceHUD(root,itemButton){
 const mapPath=Array.from({length:81},(_,i)=>{const p=trackPosition(i/80*TRACK_LENGTH);return`${i?'L':'M'}${60+p.x/18*43},${60+p.z/18*43}`;}).join(' ')+'Z';
 const ui=document.createElement('div');ui.className='race-hud-art';ui.innerHTML=`<div class="race-position"><b data-race-place>6<span>th</span></b><small>/6</small></div><div class="race-top"><div data-race-lap></div><div data-race-cheese></div></div><div class="race-map" aria-label="Bản đồ đường đua"><svg viewBox="0 0 120 120"><path d="${mapPath}" fill="#fff3dc22" stroke="#725e4d" stroke-width="13" stroke-linejoin="round"/><path d="${mapPath}" fill="none" stroke="#fff5e0" stroke-width="9" stroke-linejoin="round"/>${Array.from({length:6},(_,i)=>`<circle data-racer-dot="${i}" cx="103" cy="60" r="${i?3.3:5.2}" fill="${['#ffce50','#75bac0','#ebe7dc','#7d6a5d','#dfa571','#b6bce2'][i]}" stroke="#694f40" stroke-width="1.5"/>`).join('')}</svg></div><div class="race-right-controls mouse-controls"><div class="race-dashboard"><div class="race-speed"><b data-race-speed>0</b><small>km/h</small></div><div class="race-energy"><span>Cheese Turbo</span><i><em data-race-energy></em></i></div><div class="race-drift" data-race-drift>DRIFT <b>—</b></div></div></div><div class="race-announcement" aria-live="polite" data-race-announcement></div>`;
 const actionArt={drift:['Drift','<path d="m13 27 5-12h14l6 12v10H13Z" fill="#f5c157"/><path d="M18 37q-13 1-8 10m22-10q-13 1-8 10M17 26h16M18 32h2m11 0h2" fill="none"/>'],cheeseTurbo:['Turbo','<path d="M13 35 29 11l13 24-27 8Z" fill="#ffd45c"/><circle cx="28" cy="30" r="3"/><path d="m39 12 6-5m-3 15 7-2M11 45l-5 4" fill="none"/>'],nitro:['Nitro','<path d="m29 5-17 25h12l-3 19 19-28H28Z" fill="#7de5df"/>'],trick:['Trick','<path d="M11 23a17 17 0 1 1 2 17M5 14l6 10 11-5" fill="none"/><path d="m24 17 5 9 10 2-7 7 1 10-9-5-9 5 2-10-7-7 10-2Z" fill="#f5c157"/>']};
 for(const [key,[label,art]] of Object.entries(actionArt)){const button=root.querySelector(key==='drift'?'[data-hold=drift]':'[data-mouse='+key+']');button.innerHTML='<svg viewBox="0 0 54 54" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round">'+art+'</svg><span>'+label+'</span>';}
 root.append(ui);ui.querySelector('.race-right-controls').append(root.querySelector('.mouse-actions'));ui.querySelector('[data-race-lap]').append(root.querySelector('[data-defender-resource=lap]'));ui.querySelector('[data-race-cheese]').append(root.querySelector('[data-defender-resource=cargo]'));
 const shortcuts=addRaceShortcuts(root,ui);
 const place=ui.querySelector('[data-race-place]'),speed=ui.querySelector('[data-race-speed]'),energy=ui.querySelector('[data-race-energy]'),drift=ui.querySelector('[data-race-drift]'),announcement=ui.querySelector('[data-race-announcement]'),dots=[...ui.querySelectorAll('[data-racer-dot]')];let lastItem='',lastRank=0,lastSpeed=-1,lastAnn='';
 let previousLap=1,previousCountdown=3,bannerUntil=0,banner='';
 const gap=document.createElement('span');gap.className='race-gap';ui.append(gap);
 let previousCargo=0;const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
 ui.querySelector('[data-race-lap] .defender-resource-icon').innerHTML=svg('<path d="M16 56V8m1 1c10-10 22 9 34-1v29c-12 11-24-10-34 0" fill="#fff4d9" stroke="#795e47" stroke-width="3"/><path d="m21 11 8 3v9l-8-3Zm17 6 8-1v9l-8 1ZM29 24l9 3v9l-9-3Z" fill="#6a737b"/>');
 return{update(game){if(lastRank!==game.rank){lastRank=game.rank;place.innerHTML=`${game.rank}<span>${game.rank===1?'st':game.rank===2?'nd':game.rank===3?'rd':'th'}</span>`;}const reversing=game.speed<-.05;if(ui.dataset.reversing!==String(reversing)){ui.dataset.reversing=String(reversing);ui.querySelector('.race-speed small').textContent=reversing?'km/h / R':'km/h';}const value=Math.round(Math.abs(game.speed)*10);if(value!==lastSpeed){lastSpeed=value;speed.textContent=value;ui.querySelector('.race-speed').style.setProperty('--speed',Math.min(100,value/1.7)+'%');}energy.style.transform=`scaleX(${game.energy/10})`;
  const ahead=game.ai.filter(r=>r.progress>game.progress).sort((a,b)=>a.progress-b.progress)[0];gap.textContent=ahead?`Xe phía trước · ${Math.max(1,Math.round(ahead.progress-game.progress))} m`:'Đang dẫn đầu';ui.querySelector('.race-energy').dataset.ready=String(game.energy>=10);
  const tier=RACE_CONFIG.driftThresholds.reduce((n,t)=>n+(game.driftTime>=t),0);drift.dataset.tier=tier;drift.querySelector('b').textContent=tier?'▰'.repeat(tier):'—';
  if(lastItem!==String(game.item)){lastItem=String(game.item);itemButton.innerHTML=(game.item?icons[game.item]:'<span class="race-empty-item">?</span>')+'<span>Vật phẩm</span>'; itemButton.setAttribute('aria-label',game.item?`${ITEMS[game.item].name} · E`:'Chưa có vật phẩm');if(game.item&&!reducedMotion.matches)itemButton.animate([{transform:'scale(.8) rotateY(-90deg)',filter:'brightness(1.6)'},{offset:.6,transform:'scale(1.12) rotateY(0deg)',filter:'brightness(1.15)'},{transform:'scale(1)',filter:'brightness(1)'}],{duration:420,easing:'ease-out'});}itemButton.disabled=!game.item;
  if(game.cargoWeight>previousCargo&&!reducedMotion.matches)ui.querySelector('[data-race-cheese]').animate([{transform:'scale(1)'},{offset:.4,transform:'scale(1.12)'},{transform:'scale(1)'}],{duration:260});previousCargo=game.cargoWeight;
  for(let i=0;i<dots.length;i++){const racer=i?game.ai[i-1]:game;const p=trackPosition(racer.progress,racer.lane);dots[i].setAttribute('cx',60+p.x/18*43);dots[i].setAttribute('cy',60+p.z/18*43);}
  if(game.countdown===0&&previousCountdown>0){banner='GO!';bannerUntil=game.time+1;}if(game.lap!==previousLap){banner=game.lap===RACE_CONFIG.laps?'FINAL LAP':`LAP ${game.lap}`;bannerUntil=game.time+2;}if(game.countdown>previousCountdown){banner='';bannerUntil=0;}previousLap=game.lap;previousCountdown=game.countdown;
  shortcuts.classList.toggle('is-launching',game.countdown>0);
  const text=game.state==='playing'&&game.countdown>0?Math.ceil(game.countdown):game.state==='over'?'FINISH!':game.time<bannerUntil?banner:'';if(lastAnn!==text){lastAnn=text;announcement.textContent=text;announcement.dataset.startCountdown=game.countdown>0||text==='GO!'?'true':'false';if(!reducedMotion.matches&&(game.countdown>0||text==='GO!'))announcement.animate([{transform:'translateX(-50%) scale(.8)',opacity:.5},{offset:.6,transform:'translateX(-50%) scale(1.08)',opacity:1},{transform:'translateX(-50%) scale(1)',opacity:1}],{duration:280,easing:'ease-out'});}ui.hidden=game.state!=='playing';
 },dispose(){ui.remove();}};
}
