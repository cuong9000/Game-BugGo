// One online session per actual puzzle. Networking never gates the simulation.
function wait(ms,signal){
 if(signal.aborted)return Promise.reject(new Error('Lượt chơi đã đóng.'));
 return new Promise((resolve,reject)=>{const stop=()=>{clearTimeout(timer);reject(new Error('Lượt chơi đã đóng.'));};const timer=setTimeout(()=>{signal.removeEventListener('abort',stop);resolve();},ms);signal.addEventListener('abort',stop,{once:true});});
}
export function openSpiderRound({api,ownerId,getUser,level,rules,signal,now=()=>performance.now(),delay=wait}){
 const saves=new Map();
 const ready=Promise.resolve().then(()=>{
  if(signal.aborted)throw new Error('Lượt chơi đã đóng.');
  return api('rounds','POST',{gameId:'spider-web-master',rules,level});
 }).then(result=>{if(!result?.id)throw new Error('Chưa tạo được phiên online.');return {id:result.id,receivedAt:now()};},error=>({error})).catch(error=>({error}));
 return {ready,save(trace,seconds,endTick){
  const key=endTick===undefined?'complete':JSON.stringify([endTick,seconds,trace]);if(saves.has(key))return saves.get(key);
  const snapshot=structuredClone(trace);
  const pending=(async()=>{
   const round=await ready;if(round.error)throw round.error;
   const valid=()=>{if(signal.aborted||getUser?.()?.id!==ownerId)throw new Error('Tài khoản hoặc lượt chơi đã thay đổi.');};valid();
   // The server's round must exist for the full replay duration. Its creation
   // preceded this response; using response receipt is a conservative lower bound.
   // This wait delays only submission, never gameplay or navigation.
   const remaining=Math.max(0,Math.ceil(seconds*1000)-(now()-round.receivedAt));
   if(remaining>0)await delay(remaining,signal);valid();
   return api('scores','POST',{id:round.id,trace:snapshot,...(endTick===undefined?{}:{endTick})});
  })();saves.set(key,pending);void pending.catch(()=>{if(saves.get(key)===pending)saves.delete(key);});return pending;
 }};
}
