const DOT_SOURCES=new Set(['dot','poison','burn','bleed']);

export function damageTextKind(event){
 if(event.lethal)return 'lethal';
 if(event.critical)return 'critical';
 if(event.source==='pet')return 'pet';
 if(DOT_SOURCES.has(event.source))return 'dot';
 return 'normal';
}

// One fixed DOM pool is shared by every weapon and the Pet. Entries keep a
// world-space anchor, so a dead insect can disappear without taking its text.
export class FloatingDamageText{
 constructor(container,{capacity=28,reducedMotion=()=>false,random=Math.random}={}){
  this.container=container;this.reducedMotion=reducedMotion;this.random=random;this.sequence=0;
  this.entries=Array.from({length:capacity},()=>{
   const node=document.createElement('span');node.className='defender-damage-number';node.hidden=true;container.append(node);
   return {node,active:false,screen:{x:0,y:0,visible:false}};
  });
 }
 spawn(event,now){
  if(!Number.isFinite(event.value)||event.value<=0)return;
  let entry=this.entries.find(item=>!item.active);
  if(!entry)for(const item of this.entries)if(item.kind!=='lethal'&&item.kind!=='player'&&(!entry||item.sequence<entry.sequence))entry=item;
  if(!entry)return;
  const kind=event.presentationReward?'crystal':event.source==='player'?'player':damageTextKind(event),offset=(this.random()-.5)*32;
  entry.active=true;entry.sequence=++this.sequence;entry.start=now;entry.duration=kind==='critical'?800:700;
  entry.x=event.x;entry.z=event.z;entry.y=(event.flying?.28:0)+(event.radius??.4)*(event.elite?2.8:2.3)+(event.boss?.45:.25);
  entry.drift=offset;entry.kind=kind;entry.node.textContent=`${event.presentationReward?'+':'-'}${Math.round(event.value)}`;
  entry.node.className=`defender-damage-number is-${kind}`;entry.node.hidden=false;
 }
 update(now,project){
  for(const entry of this.entries){if(!entry.active)continue;
   const progress=Math.max(0,(now-entry.start)/entry.duration);
   if(progress>=1){entry.active=false;entry.node.hidden=true;continue;}
   project(entry.x,entry.y,entry.z,entry.screen);
   if(!entry.screen.visible){entry.node.hidden=true;continue;}
   entry.node.hidden=false;
   const reduced=this.reducedMotion(),bounce=entry.kind==='critical'?1.36:1.2;
   const scale=reduced?1:progress<.23?.8+(bounce-.8)*progress/.23:progress<.48?bounce-(bounce-1)*(progress-.23)/.25:1;
   const rise=reduced?0:progress*38,drift=reduced?0:entry.drift*progress;
   entry.node.style.transform=`translate3d(${entry.screen.x+drift}px,${entry.screen.y-rise}px,0) translate(-50%,-50%) scale(${scale})`;
   entry.node.style.opacity=progress<.5?'1':String(2*(1-progress));
  }
 }
 clear(){for(const entry of this.entries){entry.active=false;entry.node.hidden=true;}}
 dispose(){this.clear();for(const entry of this.entries)entry.node.remove();this.entries.length=0;}
}
