export const preload=()=>import('../../house/arena.js');
export async function mount(context){
 const options={...context.gameOptions,inHub:true,onReturnHome:context.onReturnHome,onPanel:context.onPanel,
  signal:context.signal,reduced:context.reduced,onGamePhase:context.onGamePhase,getUser:context.getUser};
 if(context.view){
  const {mountArena}=await preload();
  if(context.signal.aborted)return null;
  return mountArena(context.container,context.view,options);
 }
 const {mountGame}=await import('../../game.js');
 if(context.signal.aborted)return null;
 return mountGame(context.container,options);
}
