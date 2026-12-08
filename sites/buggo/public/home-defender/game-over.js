import {icon} from '../ui.js';
import {GamePopup3D,GamePopupHeader,GamePopupMascot,GameButton3D,GameStatDisplay,GamePopupAnimation} from '../framework/game-popup.js';
import {createGamePopupMascot} from '../framework/game-popup-mascot.js';

const trophy=`<svg viewBox="0 0 80 80" aria-hidden="true"><defs><linearGradient id="defender-result-gold" x2=".8" y2="1"><stop stop-color="#fff5ae"/><stop offset=".5" stop-color="#ffcc4d"/><stop offset="1" stop-color="#de8c25"/></linearGradient></defs><ellipse cx="40" cy="72" rx="23" ry="4" fill="#987145" opacity=".18"/><path d="M24 18H12v9c0 12 8 17 19 17m25-26h12v9c0 12-8 17-19 17" fill="none" stroke="#d9912d" stroke-width="7"/><path d="M22 12h36v17c0 15-8 23-18 23S22 44 22 29Z" fill="url(#defender-result-gold)" stroke="#bf7a29" stroke-width="2"/><path d="M36 51h8v12h12v7H24v-7h12Z" fill="url(#defender-result-gold)" stroke="#bf7a29" stroke-width="2"/><path d="m40 20 4 8 9 1-7 6 2 9-8-4-8 4 2-9-7-6 9-1Z" fill="#fff5bb"/><path d="M27 17v12" stroke="#fff8d7" stroke-width="4" stroke-linecap="round"/></svg>`;
const flag=`<svg viewBox="0 0 80 80" aria-hidden="true"><defs><linearGradient id="defender-result-green" x2=".9" y2="1"><stop stop-color="#c4ed9d"/><stop offset="1" stop-color="#4d9d62"/></linearGradient></defs><ellipse cx="40" cy="72" rx="23" ry="4" fill="#557950" opacity=".18"/><path d="M23 13v55" stroke="#98734b" stroke-width="6" stroke-linecap="round"/><circle cx="23" cy="11" r="5" fill="#ffe1a1" stroke="#a88050" stroke-width="2"/><path d="M27 16c14-8 24 8 40 0v31c-16 8-26-8-40 0Z" fill="url(#defender-result-green)" stroke="#4f8856" stroke-width="2"/><path d="m36 29 8 8 13-14" fill="none" stroke="#fff9dd" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

export function gameOverMarkup(game,totalWaves){
 return GamePopup3D({header:GamePopupHeader({title:'Lượt chơi kết thúc',mascot:GamePopupMascot({label:'Người bảo vệ cúi đầu và chớp mắt, buồn nhẹ vì hết lượt'})}),content:GameStatDisplay({label:'Điểm số',value:game.score.toLocaleString('vi-VN'),art:trophy,valueAttributes:`data-result-score aria-label="${game.score} điểm"`})+GameStatDisplay({label:'Đã qua màn',value:`${game.completed}/${totalWaves}`,art:flag,tone:'green'}),actions:GameButton3D({text:'Chơi lại',icon:icon('replay'),action:'restart',actionAttribute:'data-defender',variant:'primary'})+GameButton3D({text:'Xếp hạng',icon:icon('trophy'),action:'ranking',actionAttribute:'data-defender'})});
}

// Presentation only; the existing loop supplies time and its shared renderer.
export function createGameOverPresentation(presentation,{reduced=()=>false}={}){
 const mascot=createGamePopupMascot({createActor:()=>presentation.character(),updateActor:(actor,dt,time,reduced)=>actor.update(dt,time,{vx:0,vz:0},'over',reduced),reduced});
 const transition=GamePopupAnimation({reduced});
 let started=null,scoreNode=null,score=0;
 function close(){scoreNode=null;started=null;mascot.close();transition.cancel();}
 return {
  open(card,value){close();mascot.open(card.querySelector('[data-popup-mascot]'));scoreNode=card.querySelector('[data-result-score]');score=value;if(scoreNode&&!reduced())scoreNode.textContent='0';},
  close,
  update(now,renderer){
   mascot.update(now,renderer);
   if(!scoreNode?.isConnected)return;
   started??=now;const elapsed=Math.max(0,(now-started)/1000);
   if(scoreNode){const progress=reduced()?1:Math.min(1,elapsed/.7);scoreNode.textContent=Math.round(score*(1-(1-progress)**3)).toLocaleString('vi-VN');if(progress===1)scoreNode=null;}
  },
  get busy(){return transition.busy;},
  exit:(element,signal)=>transition.exit(element,signal),
  dispose(){close();mascot.dispose();}
 };
}
