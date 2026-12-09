export const preload=()=>import('../../cockroach/game.js');
export async function mount(context){
 const {mountRoach}=await preload();
 if(context.signal.aborted)return null;
 return mountRoach(context.container,context.view,{signal:context.signal,onReturnHome:context.onReturnHome,
  onGamePhase:context.onGamePhase,api:context.api,getUser:context.getUser});
}
