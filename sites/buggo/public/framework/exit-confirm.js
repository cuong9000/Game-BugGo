import {GamePopup3D,GamePopupHeader,GameButton3D} from './game-popup.js';
import {icon} from '../ui.js';

export function createExitConfirm(host,{signal,onContinue,onSave}){
 const dialog=document.createElement('dialog');dialog.className='exit-confirm-dialog';dialog.setAttribute('aria-labelledby','exit-confirm-title');dialog.setAttribute('aria-describedby','exit-confirm-description');
 dialog.innerHTML=`<div class="forest-result-card exit-confirm-card" data-game-panel="exit">${GamePopup3D({variant:'forest',header:GamePopupHeader({title:'KẾT THÚC LƯỢT CHƠI?'}),content:'<p id="exit-confirm-description">Điểm số hiện tại sẽ được lưu vào bảng xếp hạng trước khi thoát game.</p><p class="exit-confirm-guest" hidden>Bạn đang chơi khách. Kết quả chỉ được lưu trên thiết bị.</p><p class="exit-confirm-status" role="status" hidden></p>',actions:GameButton3D({text:'Chơi tiếp',icon:icon('play'),action:'continue',variant:'primary',actionAttribute:'data-exit-confirm'})+GameButton3D({text:'Lưu & Thoát',icon:icon('exit'),action:'save',actionAttribute:'data-exit-confirm'})})}</div>`;
 const title=dialog.querySelector('h2');title.id='exit-confirm-title';title.classList.add('sr-only');
 title.parentElement.classList.add('forest-result-art','forest-panel-art');
 const titleArt=document.createElement('img');titleArt.className='exit-confirm-title-art';titleArt.src='/assets/platform-titles/exit-confirm-gecko-v2.webp';titleArt.alt='';titleArt.setAttribute('aria-hidden','true');titleArt.width=880;titleArt.height=733;titleArt.decoding='async';title.before(titleArt);
 host.append(dialog);let busy=false,previousFocus;
 const status=dialog.querySelector('.exit-confirm-status'),buttons=[...dialog.querySelectorAll('button')];
 function continuePlay(){if(busy||!dialog.open)return;dialog.close();onContinue();previousFocus?.isConnected&&previousFocus.focus({preventScroll:true});}
 dialog.addEventListener('cancel',event=>{event.preventDefault();continuePlay();},{signal});
 dialog.addEventListener('keydown',event=>event.stopPropagation(),{signal});
 dialog.addEventListener('click',async event=>{
  const action=event.target.closest('[data-exit-confirm]')?.dataset.exitConfirm;if(!action||busy)return;
  if(action==='continue'){continuePlay();return;}
  busy=true;buttons.forEach(b=>b.disabled=true);dialog.setAttribute('aria-busy','true');status.hidden=false;status.textContent='Đang lưu kết quả…';
  try{await onSave();if(!signal.aborted)dialog.close();}
  catch(error){if(!signal.aborted){status.textContent=error?.message||'Chưa lưu được kết quả. Hãy thử lại hoặc chơi tiếp.';status.setAttribute('role','alert');}}
  finally{busy=false;if(!signal.aborted){buttons.forEach(b=>b.disabled=false);dialog.removeAttribute('aria-busy');}}
 },{signal});
 signal.addEventListener('abort',()=>{dialog.close();dialog.remove();},{once:true});
 return {get open(){return dialog.open;},show({guest=false}={}){if(dialog.open||signal.aborted)return;previousFocus=document.activeElement;status.hidden=true;status.setAttribute('role','status');dialog.querySelector('.exit-confirm-guest').hidden=!guest;dialog.showModal();buttons[0].focus();}};
}
