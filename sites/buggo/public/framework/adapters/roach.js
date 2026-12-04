export async function mount(context){
 const {mountRoach}=await import('../../cockroach/game.js');
 if(context.signal.aborted)return null;
 return mountRoach(context.container,context.view,{signal:context.signal,onReturnHome:context.onReturnHome,
  onGamePhase:context.onGamePhase,api:context.api,getUser:context.getUser});
}
