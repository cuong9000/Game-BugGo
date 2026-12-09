export const preload=()=>import('../../mouse/game.js');
export async function mount(context){
 const {mountMouse}=await preload();
 if(context.signal.aborted)return null;
 return mountMouse(context.container,context.view,{signal:context.signal,onReturnHome:context.onReturnHome,
  onGamePhase:context.onGamePhase,onPanel:context.onPanel,api:context.api,getUser:context.getUser});
}
