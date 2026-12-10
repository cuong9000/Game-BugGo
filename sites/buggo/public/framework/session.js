// One owner for asynchronous loading and cleanup. Games continue to own their rules and frame updates.
export async function mountRegisteredGame(manifest,context){
 if(!manifest||manifest.status!=='active'||typeof manifest.load!=='function')throw new Error('Game is not available');
 if(context.signal.aborted)return null;
 let cleanup=null,disposed=false;
 const stop=()=>{
  if(disposed)return;
  disposed=true;
  context.signal.removeEventListener('abort',stop);
  cleanup?.();
  cleanup=null;
 };
 stop.pause=()=>{if(!disposed)return cleanup?.pause?.();};
 stop.resume=()=>{if(!disposed)return cleanup?.resume?.();};
 stop.getExitState=()=>!disposed?cleanup?.getExitState?.()??{active:false}:({active:false});
 stop.saveAndExit=()=>!disposed?cleanup?.saveAndExit?.():undefined;
 context.signal.addEventListener('abort',stop,{once:true});
 try{
  const module=await manifest.load();
  if(disposed||context.signal.aborted)return null;
  if(typeof module?.mount!=='function')throw new Error('Invalid game module');
  const mounted=await module.mount(context);
  if(disposed||context.signal.aborted){mounted?.();return null;}
  if(typeof mounted!=='function')throw new Error('Game module did not return cleanup');
  cleanup=mounted;
  return stop;
 }catch(error){stop();throw error;}
}
