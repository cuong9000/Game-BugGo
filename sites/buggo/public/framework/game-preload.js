import {panelArt} from './forest-panels.js';
const artKeys={'hungry-gecko':'gecko','mouse-smash':'mouse','ant-smash':'ant','crazy-fly':'defender','jumping-box':'spider','ninja-cat':'roach'};
let classicHints=false;
function hintClassicEngine(){
 if(classicHints||typeof document==='undefined')return;classicHints=true;
 for(const [rel,href,as]of [['modulepreload','/arena-engine.js'],['preload','/arena-base.js','script'],['prefetch','/arena-engine.html?arena=1&progression=1','document']]){
  const link=document.createElement('link');link.rel=rel;link.href=href;if(as)link.as=as;document.head.append(link);
 }
}
// App-lifetime module/image cache only: never mount a game, scene, timer or engine here.
export function createGamePreloader({decode=src=>{const image=new Image();image.src=src;return image.decode().then(()=>image);}}={}){
 const pending=new Map();
 return function preload(game){
  if(!game||game.status!=='active')return Promise.resolve();
  if(!pending.has(game.id)){
   if(game.id==='hungry-gecko')hintClassicEngine();
   const art=artKeys[game.id];
   const task=Promise.all([game.load().then(module=>module.preload?.()),art?decode(panelArt(art,'ready')):null]);
   pending.set(game.id,task);task.catch(()=>{if(pending.get(game.id)===task)pending.delete(game.id);});
  }
  return pending.get(game.id);
 };
}
export const preloadGame=createGamePreloader();
