export async function mount(context){
 const {mountHomeDefender}=await import('../../home-defender/game.js');
 if(context.signal.aborted)return null;
 return mountHomeDefender(context.container,context.view,{signal:context.signal,onReturnHome:context.onReturnHome,onGamePhase:context.onGamePhase,api:context.api,getUser:context.getUser});
}
