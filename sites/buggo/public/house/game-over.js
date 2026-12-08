import {activePath} from '../ui.js';
import {createForestResult} from '../framework/forest-game-over.js';

export const GAME_OVER='GAME_OVER';
export function gameOverMarkup(){return '<dialog class="forest-result-dialog" data-game-over aria-label="Trò chơi kết thúc"><div data-result-card></div><p class="sr-only" data-round-save-status role="status"></p><p class="forest-share-status" role="status" hidden></p><input class="forest-share-copy" type="text" aria-label="Nội dung để sao chép" readonly hidden></dialog>';}

export function createGameOver(root,_createPortrait,signal,actions={}){
 const card=root.querySelector('[data-result-card]'),saveStatus=root.querySelector('[data-round-save-status]'),shareStatus=root.querySelector('.forest-share-status'),copyField=root.querySelector('.forest-share-copy');let result=null;
 const resultUI=createForestResult({root,card,gameKey:'gecko',signal,reduced:()=>matchMedia('(prefers-reduced-motion: reduce)').matches,onRestart:()=>{hide();actions.restart?.();},onExit:()=>{hide();actions.exit?.();},onExtra:share});
 root.addEventListener('cancel',event=>event.preventDefault(),{signal});
 function hide(){result=null;resultUI.hide();shareStatus.hidden=true;copyField.hidden=true;if(root.open)root.close();}
 async function share(){
  const selected=result;if(!selected)return;const title='Tắc kè săn mồi · BugGO',text='Mình vừa ghi '+selected.score+' điểm trong Tắc kè săn mồi!',url=new URL('/#'+activePath+'/play',location.origin).href;
  if(navigator.share){try{await navigator.share({title,text,url});return;}catch(error){if(error.name==='AbortError')return;}}
  const payload=text+' '+url;try{await navigator.clipboard.writeText(payload);if(result!==selected)return;shareStatus.textContent='Đã sao chép kết quả';shareStatus.hidden=false;copyField.hidden=true;}catch{if(result!==selected)return;shareStatus.hidden=true;copyField.value=payload;copyField.hidden=false;copyField.select();}
 }
 return {show(snapshot){if(root.open)return;result=snapshot;saveStatus.textContent='';shareStatus.hidden=copyField.hidden=true;resultUI.show({score:snapshot.score,metricText:'CẤP '+(snapshot.level??1),extra:{text:'CHIA SẺ',icon:'share'}});root.showModal();card.querySelector('button')?.focus();},hide,paint(){return false;},announceSave(outcome){if(root.open)saveStatus.textContent=outcome.label;},share,destroy(){hide();resultUI.dispose();}};
}
