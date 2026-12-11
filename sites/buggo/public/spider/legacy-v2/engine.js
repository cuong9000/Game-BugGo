import {SpiderSimulation} from '../physics.js';
import {SPIDER_LEVELS,loadChapter} from './levels.js';

export const SPIDER_GAME='spider-web-master';
export const SPIDER_RULES='spider-web-master-v2';

export class SpiderPuzzle extends SpiderSimulation{
 constructor(level=1){const spec=typeof level==='object'?level:SPIDER_LEVELS[level-1];if(!spec||spec.pending)throw Error('Load the chapter before creating its puzzle');super(spec);}
 load(level){const spec=typeof level==='object'?level:SPIDER_LEVELS[level-1];if(!spec||spec.pending)throw Error('Unknown or unloaded Spider level');this.reset(spec);}
 async next(){
  if(this.state!=='won'||this.level>=50)return false;
  const current=this.spec,next=current.id+1;
  await loadChapter(Math.ceil(next/10));
  if(this.spec!==current||this.state!=='won')return false;
  this.load(next);return true;
 }
}

export async function replaySpider(trace,level){
 if(!Number.isInteger(level)||level<1||level>50||!Array.isArray(trace)||trace.length>1200)return null;
 let previous=-1;
 for(const action of trace){
  if(!action||!Number.isInteger(action.tick)||action.tick<previous||action.tick>=1200||
   !['cut','pop'].includes(action.kind)||typeof action.id!=='string'||action.id.length>80||
   Object.keys(action).some(key=>!['tick','kind','id'].includes(key)))return null;
  previous=action.tick;
 }
 await loadChapter(Math.ceil(level/10));
 const spec=SPIDER_LEVELS[level-1];
 if(!spec||spec.pending||spec.id!==level)return null;
 const game=new SpiderPuzzle(spec);game.start();let index=0;
 while(game.state==='playing'&&game.tick<1200){
  while(trace[index]?.tick===game.tick){
   const action=trace[index++];
   if(!(action.kind==='cut'?game.cut(action.id):game.pop(action.id)))return null;
  }
  game.step();game.events.length=0;
 }
 if(game.state!=='won'||index!==trace.length)return null;
 return {score:game.result.stars,level:game.level,caught:game.captureOrder.length,seconds:game.time,perfect:game.result.perfect};
}
