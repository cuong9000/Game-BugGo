import {safe} from '../ui.js';
export const GameIcon3D=art=>`<span class="game-icon-3d" aria-hidden="true">${art}</span>`;
export const GamePopupMascot=({label})=>`<div class="game-popup-mascot"><canvas width="256" height="256" data-popup-mascot role="img" aria-label="${safe(label)}"></canvas></div>`;
export const GamePopupHeader=({title,mascot=''})=>`<header class="game-popup-header">${mascot}<h2>${safe(title)}</h2></header>`;
export const GameButton3D=({text,icon='',action,variant='secondary',disabled=false,actionAttribute='data-popup-action'})=>`<button type="button" class="button game-button-3d game-button-3d--${variant}" ${/^data-[a-z-]+$/.test(actionAttribute)?actionAttribute:'data-popup-action'}="${safe(action)}" ${disabled?'disabled':''}>${icon}<span>${safe(text)}</span></button>`;
export const GameCloseButton=({action,label='Đóng'})=>`<button type="button" class="game-button-3d game-button-3d--danger game-popup-close" data-popup-close="${safe(action)}" aria-label="${safe(label)}">×</button>`;
export const GameStatDisplay=({label,value,art,tone='gold',valueAttributes=''})=>`<div class="game-stat-display game-stat-display--${tone}">${GameIcon3D(art)}<div class="game-stat-copy"><span>${safe(label)}</span><b ${valueAttributes}>${safe(String(value))}</b></div></div>`;
export const GameRewardCard=({title,art,content=''})=>`<article class="game-reward-card">${GameIcon3D(art)}<strong>${safe(title)}</strong>${content}</article>`;
export const GamePopup3D=({header,content,actions,variant='defeat'})=>`<div class="game-popup-3d game-popup-3d--${variant}"><div class="game-popup-inner">${header}<div class="game-popup-content">${content}</div><footer class="game-popup-actions">${actions}</footer></div></div>`;
export function GamePopupAnimation({reduced=()=>false}={}){
 let motion=null,busy=false;
 return {get busy(){return busy;},cancel(){motion?.cancel();motion=null;busy=false;},async exit(element,signal){
  if(busy)return false;busy=true;
  if(!reduced()&&element?.animate){motion=element.animate([{opacity:1,transform:'scale(1)'},{opacity:0,transform:'translateY(9px) scale(.94)'}],{duration:180,easing:'ease-in',fill:'forwards'});try{await motion.finished;}catch{return false;}}
  return !signal?.aborted;
 }};
}
