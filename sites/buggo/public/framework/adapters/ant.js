export async function mount(context){
 const {mountColony}=await import('../../ants/game.js');
 if(context.signal.aborted)return null;
 return mountColony(context.container,context.view,{signal:context.signal,onReturnHome:context.onReturnHome,
  onGamePhase:context.onGamePhase,api:context.api,getUser:context.getUser});
}
