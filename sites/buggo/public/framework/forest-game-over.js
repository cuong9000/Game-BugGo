import {safe,icon} from '../ui.js';
import {GamePopup3D,GameButton3D,GamePopupAnimation} from './game-popup.js';

export const GAME_OVER_ART=Object.freeze({
 defender:'/assets/home-defender/game-over-header-mosquito-v1.webp',
 gecko:'/assets/game-over/gecko-header-v1.webp',mouse:'/assets/game-over/mouse-header-v1.webp',
 ant:'/assets/game-over/ant-header-v1.webp',spider:'/assets/game-over/spider-header-v1.webp',roach:'/assets/game-over/roach-header-v1.webp'
});
const badge='<svg viewBox="0 0 32 36" aria-hidden="true"><path d="M16 2 29 8v14c0 6-13 12-13 12S3 28 3 22V8Z" fill="#ffd76a" stroke="#d58a23" stroke-width="2"/><path d="m9 17 5 5 9-10" fill="none" stroke="white" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const door='<svg viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5H6v23h9M15 5l7-2v11M22 23v7l-7-2V5M19 18h11m-4-4 4 4-4 4"/><circle cx="18" cy="19" r=".8" fill="currentColor" stroke="none"/></svg>';

export function preloadGameOverArt(key){if(typeof Image!=='undefined'&&GAME_OVER_ART[key]){const art=new Image();art.src=GAME_OVER_ART[key];}}
export function forestGameOverMarkup({gameKey,score=0,value,label='ĐIỂM SỐ',metricText='',actionAttribute='data-result-action',extra=null}){
 if(!GAME_OVER_ART[gameKey])throw Error('Unknown result art: '+gameKey);
 const amount=Number.isFinite(score)?Math.max(0,score):0,display=value??amount.toLocaleString('vi-VN');
 const rankingEnabled=gameKey!=='spider';
 const auxiliary=extra&&extra.icon!=='trophy'?(rankingEnabled?`<button type="button" class="forest-result-auxiliary" ${actionAttribute}="extra">${icon(extra.icon??'trophy')}<span>${safe(extra.text)}</span></button>`:GameButton3D({text:extra.text,icon:icon(extra.icon??'map'),action:'extra',actionAttribute,variant:'neutral'})):'';
 return GamePopup3D({variant:'forest',header:`<header class="forest-result-art"><h2 class="sr-only">TRÒ CHƠI KẾT THÚC</h2><img src="${GAME_OVER_ART[gameKey]}" width="1374" height="1145" alt="" aria-hidden="true" decoding="async"></header>`,content:`<div class="forest-result-summary"><span>${safe(label)}</span><b data-result-score aria-label="${safe(String(value??amount))} ${label==='ĐIỂM SỐ'?'điểm':safe(label.toLocaleLowerCase('vi-VN'))}">${safe(String(display))}</b><div class="forest-result-waves">${badge}<strong>${safe(metricText)}</strong></div></div>`,actions:GameButton3D({text:'CHƠI LẠI',icon:icon('replay'),action:'restart',actionAttribute,variant:'primary'})+GameButton3D({text:'THOÁT GAME',icon:door,action:'exit',actionAttribute})+(rankingEnabled?GameButton3D({text:'XẾP HẠNG',icon:icon('trophy'),action:'ranking',actionAttribute,variant:'neutral'}):'')+auxiliary});
}

export function applyForestResult(card,overlay,show){card.classList.toggle('forest-result-card',show);card.toggleAttribute('data-game-result',show);if(!show){card.removeAttribute('data-result-extra');card.removeAttribute('aria-busy');}overlay?.classList.toggle('forest-result-overlay',show);}

// Uses the host's existing loop/navigation/save callbacks. No renderer, timer or RAF.
export function createForestResult({root,card,overlay,gameKey,signal,reduced=()=>false,onRestart,onExit,onRanking,onExtra,beforeAction}){
 const motion=GamePopupAnimation({reduced});let busy=false,generation=0;
 preloadGameOverArt(gameKey);
 function hide(){generation++;busy=false;motion.cancel();applyForestResult(card,overlay,false);}
 root.addEventListener('click',async event=>{
  const button=event.target.closest('[data-result-action]');if(!button||!card.contains(button))return;
  event.preventDefault();event.stopImmediatePropagation();if(busy||button.disabled||signal.aborted)return;
  const action=button.dataset.resultAction,callback={restart:onRestart,exit:onExit,ranking:onRanking,extra:onExtra}[action];if(!callback)return;
  busy=true;const request=++generation;card.setAttribute('aria-busy','true');for(const b of card.querySelectorAll('button'))b.disabled=true;
  try{await beforeAction?.(action);if(signal.aborted||request!==generation)return;if(action==='extra'||action==='ranking'){await callback();return;}if(!await motion.exit(card.querySelector('.game-popup-3d'),signal)||signal.aborted||request!==generation)return;hide();await callback();}
  finally{if(request===generation&&!signal.aborted){busy=false;card.removeAttribute('aria-busy');for(const b of card.querySelectorAll('button'))b.disabled=false;}}
 },{signal,capture:true});
 signal.addEventListener('abort',hide,{once:true});
 return {show(data){hide();applyForestResult(card,overlay,true);card.dataset.gameResult=gameKey;card.toggleAttribute('data-result-extra',Boolean(data.extra));card.innerHTML=forestGameOverMarkup({...data,gameKey});},hide,dispose:hide};
}
