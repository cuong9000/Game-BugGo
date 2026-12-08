import {forestGameOverMarkup} from '../framework/forest-game-over.js';
import {GamePopupAnimation} from '../framework/game-popup.js';


export function gameOverMarkup(game){return forestGameOverMarkup({gameKey:'defender',score:game.score,metricText:game.completed+' MÀN',actionAttribute:'data-defender'});}

// Generated header art needs no portrait renderer or additional animation loop.
export function createGameOverPresentation({reduced=()=>false}={}){
 if(typeof Image!=='undefined'){const art=new Image();art.src='/assets/home-defender/game-over-header-v1.webp';}
 const transition=GamePopupAnimation({reduced});
 let started=null,scoreNode=null,score=0;
 function close(){scoreNode=null;started=null;transition.cancel();}
 return {
  open(card,value){close();scoreNode=card.querySelector('[data-result-score]');score=value;if(scoreNode&&!reduced())scoreNode.textContent='0';},
  close,
  update(now){
   if(!scoreNode?.isConnected)return;
   started??=now;const elapsed=Math.max(0,(now-started)/1000);
   if(scoreNode){const progress=reduced()?1:Math.min(1,elapsed/.7);scoreNode.textContent=Math.round(score*(1-(1-progress)**3)).toLocaleString('vi-VN');if(progress===1)scoreNode=null;}
  },
  get busy(){return transition.busy;},
  exit:(element,signal)=>transition.exit(element,signal),
  dispose:close
 };
}
