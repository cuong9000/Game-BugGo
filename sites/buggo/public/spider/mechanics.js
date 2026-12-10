// Optional mechanics. No baseline level branches, clocks, renderer or persistence.
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function segmentDistance(a,b,p){const dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy||1)));return Math.hypot(p[0]-a[0]-dx*t,p[1]-a[1]-dy*t);}

export function electricPhase(object,time){
 const period=object.period??3,active=object.activeSeconds??.6,warning=object.warningSeconds??.6;
 const elapsed=((time+(object.phase??0))%period+period)%period;
 return {telegraph:elapsed>=period-active?'active':elapsed>=period-active-warning?'warning':'safe',phaseElapsed:elapsed/period};
}

export function resetMechanics(game){
 for(const object of game.objects)if(object.type==='ElectricTrap')Object.assign(object,electricPhase(object,0),{enabledAt:0,mechanicEnabled:object.active});
 for(const window of game.spec.starWindows??[]){const star=game.stars[window.index];star.visible=(window.from??0)<=0;star.expired=false;}
}

export function updateMechanics(game,time){
 for(const object of game.objects){
  if(object.type!=='ElectricTrap')continue;
  if(object.active&&!object.mechanicEnabled)object.enabledAt=time;
  object.mechanicEnabled=object.active;
  const next=object.active?electricPhase(object,time-object.enabledAt):{telegraph:'safe',phaseElapsed:0},previous=object.telegraph;
  Object.assign(object,next);
  if(object.active&&next.telegraph!==previous)game.events.push({type:{safe:'electricSafe',warning:'electricWarning',active:'electricActive'}[next.telegraph],id:object.id,point:[object.x,object.y]});
 }
 for(const window of game.spec.starWindows??[]){
  const star=game.stars[window.index];if(star.collected)continue;
  const visible=time>=(window.from??0)&&time<window.until,expired=time>=window.until;
  if(visible&&!star.visible)game.events.push({type:'starAppear',id:star.id,point:[...star.point]});
  if(expired&&!star.expired)game.events.push({type:'starExpire',id:star.id,point:[...star.point]});
  star.visible=visible;star.expired=expired;
 }
}

export function isMechanicHazard(object){
 return object.type==='SpikeTrap'||object.type==='PatrolBee'||object.type==='ElectricTrap'&&object.telegraph==='active';
}

export function tryTeleport(game,body,previous){
 if(body.role==='weight'||body.bubble||game.ropes.some(rope=>rope.body===body.id&&!rope.cut))return false;
 if(body.portalLock){
  const lock=body.portalLock;
  if(game.time<lock.until||lock.portals.some(id=>{const portal=game.objects.find(object=>object.id===id);return portal&&distance(body,portal)<(portal.radius??.4)+body.radius+.02;}))return false;
  delete body.portalLock;
 }
 for(const portal of game.objects){
  if(portal.type!=='TeleportPortal'||!portal.active||segmentDistance(previous,[body.x,body.y],[portal.x,portal.y])>(portal.radius??.4)+body.radius)continue;
  const exit=game.objects.find(object=>object.id===portal.pair&&object.type==='TeleportPortal'&&object.active);if(!exit)continue;
  const rotation=portal.velocityRotation??0,c=Math.cos(rotation),s=Math.sin(rotation),vx=body.vx,vy=body.vy;
  body.x=exit.x+(portal.exitOffset?.[0]??0);body.y=exit.y+(portal.exitOffset?.[1]??0);
  body.vx=vx*c-vy*s;body.vy=vx*s+vy*c;
  body.portalLock={until:game.time+Math.max(portal.cooldownSeconds??.35,exit.cooldownSeconds??.35),portals:[portal.id,exit.id]};
  portal.lastTeleportAt=exit.lastTeleportAt=game.time;
  previous[0]=body.x;previous[1]=body.y;
  game.events.push({type:'teleport',id:portal.id,exit:exit.id,body:body.id,point:[portal.x,portal.y],exitPoint:[body.x,body.y]});
  return true;
 }
 return false;
}
