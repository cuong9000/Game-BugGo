export const preload=()=>import('../../home-defender/game.js');
export async function mount(context){
 const {mountHomeDefender}=await preload();
 if(context.signal.aborted)return null;
 return mountHomeDefender(context.container,context.view,{signal:context.signal,onReturnHome:context.onReturnHome,onGamePhase:context.onGamePhase,api:context.api,getUser:context.getUser});
}
