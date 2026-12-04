const resourceArt={
 crystal:{name:'Tinh thể',valueAttribute:'data-defender-coins',svg:'<svg class="defender-resource-art" viewBox="0 0 48 48" aria-hidden="true"><defs><linearGradient id="defender-hud-crystal" x1=".1" y1="0" x2=".85" y2="1"><stop stop-color="#f8d4ff"/><stop offset=".45" stop-color="#b977ed"/><stop offset="1" stop-color="#7243bc"/></linearGradient></defs><ellipse cx="24" cy="43" rx="13" ry="3" fill="#654d4b" opacity=".2"/><path d="M14 7h20l10 13-20 23L4 20Z" fill="url(#defender-hud-crystal)" stroke="#6e3f99" stroke-width="2.2" stroke-linejoin="round"/><path d="M4 20h40M14 7l10 36L34 7" fill="none" stroke="#fce9ff" stroke-opacity=".8" stroke-width="2" stroke-linejoin="round"/><path d="m13 12-4 7h8" fill="none" stroke="#fff" stroke-opacity=".95" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'},
 score:{name:'Điểm',valueAttribute:'data-defender-score',svg:'<svg class="defender-resource-art" viewBox="0 0 48 48" aria-hidden="true"><defs><linearGradient id="defender-hud-star" x1=".2" y1="0" x2=".8" y2="1"><stop stop-color="#fff8b3"/><stop offset=".5" stop-color="#ffd749"/><stop offset="1" stop-color="#e99526"/></linearGradient></defs><ellipse cx="24" cy="43" rx="13" ry="3" fill="#654d4b" opacity=".2"/><path d="m24 4 6.2 12.7 14 2-10.1 9.8 2.4 13.9L24 35.8l-12.5 6.6 2.4-13.9L3.8 18.7l14-2Z" fill="#b97129" stroke="#a96a29" stroke-width="2.4" stroke-linejoin="round" transform="translate(0 2)"/><path d="m24 4 6.2 12.7 14 2-10.1 9.8 2.4 13.9L24 35.8l-12.5 6.6 2.4-13.9L3.8 18.7l14-2Z" fill="url(#defender-hud-star)" stroke="#ba752a" stroke-width="2.2" stroke-linejoin="round"/><path d="m19 17 5-8 3 7" fill="none" stroke="#fff8ce" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>'}
};

export function ResourceCounter({kind,value=0}){
 const art=resourceArt[kind];
 if(!art)throw new RangeError(`Unknown resource counter: ${kind}`);
 const amount=Math.max(0,Math.trunc(value));
 return `<div class="defender-resource defender-resource--${kind}" data-defender-resource="${kind}" data-resource-value="${amount}" role="group" aria-label="${art.name}: ${amount}"><span class="defender-resource-icon" aria-hidden="true">${art.svg}</span><b class="defender-resource-number" ${art.valueAttribute}>${amount}</b></div>`;
}

export function interpolateCounter(from,to,progress){
 const t=Math.max(0,Math.min(1,progress));
 return Math.round(from+(to-from)*(1-(1-t)**3));
}

export function createResourceCounter(element,{reducedMotion=()=>false}={}){
 const kind=element.dataset.defenderResource,art=resourceArt[kind],number=element.querySelector('.defender-resource-number'),icon=element.querySelector('.defender-resource-art');
 let displayed=Number(number.textContent),from=displayed,target=displayed,started=0,duration=0,effect;
 const label=value=>{element.dataset.resourceValue=String(value);element.setAttribute('aria-label',`${art.name}: ${value}`);};
 function reset(value){effect?.cancel();effect=undefined;target=Math.max(0,Math.trunc(value));displayed=target;from=target;duration=0;number.textContent=String(target);label(target);}
 function update(value,now){
  const next=Math.max(0,Math.trunc(value));
  if(next!==target){
   const previous=target;target=next;from=displayed;started=now;duration=Math.min(480,Math.max(260,Math.abs(next-from)*3));label(target);
   effect?.cancel();effect=undefined;
   if(!reducedMotion()&&next>previous){
    effect=kind==='crystal'
     ?icon.animate([{transform:'translateY(0) scale(1)'},{offset:.45,transform:'translateY(-5px) scale(1.15)'},{transform:'translateY(0) scale(1)'}],{duration:380,easing:'ease-out'})
     :icon.animate([{transform:'scale(1)',filter:'drop-shadow(0 0 0 transparent)'},{offset:.5,transform:'scale(1.14)',filter:'drop-shadow(0 0 7px #ffd44e)'},{transform:'scale(1)',filter:'drop-shadow(0 0 0 transparent)'}],{duration:430,easing:'ease-out'});
   }
  }
  if(reducedMotion()||duration===0){displayed=target;duration=0;}
  else{const progress=(now-started)/duration;displayed=interpolateCounter(from,target,progress);if(progress>=1)duration=0;}
  const text=String(displayed);if(number.textContent!==text)number.textContent=text;
 }
 return {update,reset,dispose(){effect?.cancel();}};
}
