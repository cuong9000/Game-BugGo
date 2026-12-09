export const preload=()=>import('../../spider/game.js');
export async function mount(context){
 const {mountSpider}=await preload();
 if(context.signal.aborted)return null;
 return mountSpider(context.container,context.view,{signal:context.signal,onReturnHome:context.onReturnHome,
  onGamePhase:context.onGamePhase,api:context.api,getUser:context.getUser});
}
