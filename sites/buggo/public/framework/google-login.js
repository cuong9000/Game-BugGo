// OAuth runs in a secondary window. Never navigate, rebuild or reload the game page.
export function createGoogleLogin({getAccount,onSuccess,onStatus,owner=window}){
 let current;
 function finish(){const active=current;if(!active)return;current=null;owner.clearInterval(active.timer);owner.removeEventListener('message',active.message);owner.removeEventListener('focus',active.focus);active.channel?.close();onStatus('');}
 async function check(active,completed=false){
  if(current!==active||active.checking)return;active.checking=true;
  if(Date.now()-active.started>300000){finish();onStatus('Phiên đăng nhập đã hết hạn. Hãy thử lại.');return;}
  try{const account=await getAccount();if(current!==active)return;if(account.user){finish();try{active.popup.close();}catch{}await onSuccess(account);return;}
   if(completed){finish();onStatus('Đăng nhập chưa hoàn tất. Hãy thử lại.');}
  }catch{if(completed&&current===active){finish();onStatus('Chưa kiểm tra được đăng nhập. Hãy thử lại.');}}
  finally{active.checking=false;}
 }
 return {
  start(){
   if(current){if(current.popup.closed)finish();else{try{current.popup.focus();}catch{}return;}}
   const bytes=new Uint8Array(32);owner.crypto.getRandomValues(bytes);const attempt=Array.from(bytes,n=>n.toString(16).padStart(2,'0')).join('');
   const popup=owner.open('/api/auth/google?popup='+attempt,'buggo-google-login','popup=yes,width=520,height=680');
   if(!popup){onStatus('Trình duyệt đang chặn cửa sổ đăng nhập. Hãy cho phép popup rồi thử lại.');return;}
   const active={attempt,popup,started:Date.now(),checking:false};current=active;
   const received=data=>{if(current!==active||data?.type!=='buggo:google-complete'||data.attempt!==attempt)return;if(data.success)void check(active,true);else{finish();onStatus('Đăng nhập Google chưa hoàn tất. Hãy thử lại.');}};
   active.message=event=>{if(event.origin===owner.location.origin&&event.source===popup)received(event.data);};
   active.focus=()=>void check(active);
   owner.addEventListener('message',active.message);owner.addEventListener('focus',active.focus);
   try{active.channel=new owner.BroadcastChannel('buggo-google-'+attempt);active.channel.onmessage=event=>received(event.data);}catch{}
   // Poll the server cookie as a fallback when Google's opener isolation severs window.opener.
   active.timer=owner.setInterval(()=>void check(active),1200);
   onStatus('Đang chờ đăng nhập Google…');
  },
  destroy:finish
 };
}
