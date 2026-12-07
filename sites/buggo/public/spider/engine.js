import {SPIDER_LEVELS,SPIDER_STEP,SPIDER_ROUND_SECONDS} from './levels.js';

const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
function segmentsDistance(a,b,c,d){
 const dot=(u,v)=>u[0]*v[0]+u[1]*v[1],sub=(u,v)=>[u[0]-v[0],u[1]-v[1]];
 const u=sub(b,a),v=sub(d,c),w=sub(a,c),aa=dot(u,u),bb=dot(u,v),cc=dot(v,v),dd=dot(u,w),ee=dot(v,w),denom=aa*cc-bb*bb;
 let s=denom?clamp((bb*ee-cc*dd)/denom,0,1):0,t=cc?clamp((bb*s+ee)/cc,0,1):0;
 s=aa?clamp((bb*t-dd)/aa,0,1):0;
 return distance([a[0]+u[0]*s,a[1]+u[1]*s],[c[0]+v[0]*t,c[1]+v[1]*t]);
}
export class SpiderPuzzle{
 constructor(level=1){this.load(level);}
 get remaining(){return Math.max(0,(this.spec.roundSeconds ?? SPIDER_ROUND_SECONDS)-this.tick*SPIDER_STEP);}
 load(level){const spec=SPIDER_LEVELS[level-1];if(!spec)throw new RangeError('Unknown Spider level');this.spec=spec;this.level=level;this.state='ready';this.x=spec.prey[0];this.y=spec.prey[1];this.vx=0;this.vy=0;this.tick=0;this.cuts=0;this.ropes=spec.ropes.map(rope=>({...rope,cut:false}));this.stars=spec.stars.map((point,index)=>({point,id:index,collected:false}));this.events=[];this.trace=[];this.result=null;this.lossReason=null;}
 start(){if(this.state!=='ready')return false;this.state='playing';return true;}
 pause(){if(this.state!=='playing')return false;this.state='paused';return true;}
 resume(){if(this.state!=='paused')return false;this.state='playing';return true;}
 restart(){this.load(this.level);this.start();}
 cutStroke(a,b,tolerance=.13){if(this.state!=='playing')return [];
  const result=[];for(const rope of this.ropes){if(rope.cut)continue;
   if(segmentsDistance(a,b,rope.anchor,[this.x,this.y])<=tolerance){rope.cut=true;this.cuts++;result.push(rope.id);this.trace.push({tick:this.tick,id:rope.id});this.events.push({type:'cut',id:rope.id});}
  }return result;
 }
 cut(id){const rope=this.ropes.find(item=>item.id===id);if(!rope||rope.cut||this.state!=='playing')return false;
  rope.cut=true;this.cuts++;this.trace.push({tick:this.tick,id:rope.id});this.events.push({type:'cut',id:rope.id});return true;
 }
 step(){if(this.state!=='playing')return;
  this.tick++;if(this.remaining<=0){this.state='lost';this.lossReason='timeout';this.events.push({type:'lost',reason:'timeout'});return;}
  const prev=[this.x,this.y];this.vy-=10.8*SPIDER_STEP;this.vx*=.999;this.vy*=.999;
  this.x+=this.vx*SPIDER_STEP;this.y+=this.vy*SPIDER_STEP;
  for(let i=0;i<5;i++)for(const rope of this.ropes){if(rope.cut)continue;const dx=this.x-rope.anchor[0],dy=this.y-rope.anchor[1],length=Math.hypot(dx,dy);
   if(length<=rope.length||length<.0001)continue;const nx=dx/length,ny=dy/length;this.x=rope.anchor[0]+nx*rope.length;this.y=rope.anchor[1]+ny*rope.length;
   const outward=this.vx*nx+this.vy*ny;if(outward>0){this.vx-=outward*nx;this.vy-=outward*ny;}
  }
  this.vx=clamp(this.vx,-12,12);this.vy=clamp(this.vy,-12,12);
  for(const star of this.stars)if(!star.collected&&segmentsDistance(prev,[this.x,this.y],star.point,star.point)<.3){star.collected=true;this.events.push({type:'star',id:star.id});}
  const target=this.spec.target;if(segmentsDistance(prev,[this.x,this.y],target,target)<.47){this.state='won';const stars=this.stars.filter(star=>star.collected).length;
   this.result={stars,cuts:this.cuts,perfect:stars===3&&this.cuts<=this.spec.optimalCuts};this.events.push({type:'win',...this.result});return;}
  for(const block of this.spec.obstacles??[])if(this.x>block.x-block.w/2-.18&&this.x<block.x+block.w/2+.18&&this.y>block.y-block.h/2-.18&&this.y<block.y+block.h/2+.18){this.state='lost';this.lossReason='obstacle';this.events.push({type:'lost',reason:'obstacle'});return;}
  if(this.y<.34||Math.abs(this.x)>5.1){this.state='lost';this.lossReason='floor';this.events.push({type:'lost',reason:'floor'});}
 }
}
