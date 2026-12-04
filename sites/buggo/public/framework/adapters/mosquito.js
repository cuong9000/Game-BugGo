export async function mount(context){
 const {mountMosquito}=await import('../../mosquito/game.js');
 if(context.signal.aborted)return null;
 return mountMosquito(context.container,context.view,{signal:context.signal,onReturnHome:context.onReturnHome,
  onGamePhase:context.onGamePhase,api:context.api,getUser:context.getUser});
}
