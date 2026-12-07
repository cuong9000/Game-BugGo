import {ResourceCounter,ScoreCounter,createResourceCounter,updateResourceText} from './game-hud-resource.js';
import {CountdownProgressBar,updateCountdownProgressBar} from './game-hud-timer.js';

export const SharedHUDTheme=Object.freeze({background:'#fff5dc',border:'#cda178',shadow:'#9a6d4d66',ink:'#65432e',radius:16,breakpoint:640});
export const LevelIndicator=({level=1}={})=>`<span class="buggo-hud-level" data-game-level aria-label="Cấp độ ${level}">Lv.${level}</span>`;
export const WaveIndicator=({wave,total}={})=>`<span class="buggo-hud-level" data-game-wave aria-label="Wave ${wave} trên ${total}">Wave ${wave}/${total}</span>`;

export function SharedGameHUD({score=false,timer=null,level=null,resources=[],actions='',className='',hidden=false}={}){
 const main=[score!==false?ScoreCounter({value:score===true?0:score}):'',...resources.filter(item=>item.kind==='life').map(item=>ResourceCounter(item))].join('');
 const details=[...resources.filter(item=>item.kind!=='life').map(item=>ResourceCounter(item)),level!==null&&!timer?LevelIndicator({level}):'',actions].join('');
 return `<div class="buggo-game-hud ${className}" data-shared-game-hud ${hidden?'hidden':''}>${main?`<div class="buggo-game-hud-primary">${main}</div>`:''}${timer?`<div class="buggo-game-hud-clock">${CountdownProgressBar(timer)}</div>`:''}${details?`<div class="buggo-game-hud-details">${details}</div>`:''}</div>`;
}

export function createSharedGameHUD(root,{reducedMotion=()=>false}={}){
 const counters=new Map([...root.querySelectorAll('[data-defender-resource]')].map(node=>[node.dataset.defenderResource,node]));
 const animated=new Map([...counters].filter(([,node])=>Number.isFinite(Number(node.dataset.resourceValue))).map(([kind,node])=>[kind,createResourceCounter(node,{reducedMotion})]));
 const timer=root.querySelector('[data-game-countdown]');
 function update({score,resources={},timeRemaining,waveDuration,currentLevel,indicatorKind='none',currentWave,totalWaves},now=performance.now()){
  if(score!==undefined)resources={...resources,score};
  for(const [kind,value] of Object.entries(resources)){
   if(!counters.has(kind))continue;
   if(typeof value==='number'&&animated.has(kind))animated.get(kind).update(value,now);else updateResourceText(counters.get(kind),value);
  }
  if(timer&&timeRemaining!==undefined)updateCountdownProgressBar(timer,{timeRemaining,waveDuration,currentLevel,indicatorKind,currentWave,totalWaves});
  if(!timer&&currentLevel!==undefined){const level=root.querySelector('[data-game-level]');if(level&&level.textContent!==`Lv.${currentLevel}`){level.textContent=`Lv.${currentLevel}`;level.setAttribute('aria-label',`Cấp độ ${currentLevel}`);}}
 }
 function reset(values={}){for(const [kind,counter] of animated)counter.reset(values[kind]??0);}
 return {update,reset,dispose(){for(const counter of animated.values())counter.dispose();}};
}
