const resourceArt={
 crystal:{name:'Tinh thể',valueAttribute:'data-defender-coins',svg:'<svg class="defender-resource-art" viewBox="0 0 48 48" aria-hidden="true"><defs><linearGradient id="defender-hud-crystal" x1=".1" y1="0" x2=".85" y2="1"><stop stop-color="#f8d4ff"/><stop offset=".45" stop-color="#b977ed"/><stop offset="1" stop-color="#7243bc"/></linearGradient></defs><ellipse cx="24" cy="43" rx="13" ry="3" fill="#654d4b" opacity=".2"/><path d="M14 7h20l10 13-20 23L4 20Z" fill="url(#defender-hud-crystal)" stroke="#6e3f99" stroke-width="2.2" stroke-linejoin="round"/><path d="M4 20h40M14 7l10 36L34 7" fill="none" stroke="#fce9ff" stroke-opacity=".8" stroke-width="2" stroke-linejoin="round"/><path d="m13 12-4 7h8" fill="none" stroke="#fff" stroke-opacity=".95" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'},
 score:{name:'Điểm',valueAttribute:'data-defender-score',svg:'<svg class="defender-resource-art" viewBox="0 0 48 48" aria-hidden="true"><defs><linearGradient id="defender-hud-star" x1=".2" y1="0" x2=".8" y2="1"><stop stop-color="#fff8b3"/><stop offset=".5" stop-color="#ffd749"/><stop offset="1" stop-color="#e99526"/></linearGradient></defs><ellipse cx="24" cy="43" rx="13" ry="3" fill="#654d4b" opacity=".2"/><path d="m24 4 6.2 12.7 14 2-10.1 9.8 2.4 13.9L24 35.8l-12.5 6.6 2.4-13.9L3.8 18.7l14-2Z" fill="#b97129" stroke="#a96a29" stroke-width="2.4" stroke-linejoin="round" transform="translate(0 2)"/><path d="m24 4 6.2 12.7 14 2-10.1 9.8 2.4 13.9L24 35.8l-12.5 6.6 2.4-13.9L3.8 18.7l14-2Z" fill="url(#defender-hud-star)" stroke="#ba752a" stroke-width="2.2" stroke-linejoin="round"/><path d="m19 17 5-8 3 7" fill="none" stroke="#fff8ce" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>'}
};

const filledIcon=(shape,fill)=>`<svg class="defender-resource-art" viewBox="0 0 48 48" aria-hidden="true"><ellipse cx="24" cy="43" rx="13" ry="3" fill="#654d4b" opacity=".2"/>${shape.replaceAll('{fill}',fill)}</svg>`;
Object.assign(resourceArt,{
 life:{name:'Mạng',svg:filledIcon('<path d="M24 40 7 24C-2 14 10 2 22 12l2 3 2-3C38 2 50 14 41 24Z" fill="{fill}" stroke="#a84448" stroke-width="2.4"/><path d="M11 16c3-5 8-6 11-2" fill="none" stroke="#fff9e8" stroke-width="3" stroke-linecap="round"/>','#ed7778')},
 colony:{name:'Số kiến',svg:filledIcon('<ellipse cx="15" cy="28" rx="9" ry="8" fill="{fill}" stroke="#964b2b" stroke-width="2"/><ellipse cx="29" cy="27" rx="9" ry="9" fill="{fill}" stroke="#964b2b" stroke-width="2"/><circle cx="36" cy="18" r="8" fill="{fill}" stroke="#964b2b" stroke-width="2"/><path d="m34 11-3-6m9 7 4-6" stroke="#964b2b" stroke-width="2" stroke-linecap="round"/><circle cx="38" cy="17" r="2" fill="#fff"/>','#d8784b')},
 food:{name:'Thức ăn',svg:filledIcon('<path d="M7 31 27 9l15 7-7 22-24 1Z" fill="{fill}" stroke="#b27a35" stroke-width="2.2" stroke-linejoin="round"/><circle cx="28" cy="19" r="3" fill="#eebd64"/><circle cx="18" cy="31" r="2.5" fill="#eebd64"/>','#ffd36e')},
 cargo:{name:'Phô mai',svg:filledIcon('<path d="M5 32 34 9l9 25-35 6Z" fill="{fill}" stroke="#af7934" stroke-width="2.2" stroke-linejoin="round"/><circle cx="30" cy="23" r="4" fill="#f4ad4e"/><circle cx="18" cy="32" r="3" fill="#f4ad4e"/>','#ffdc76')},
 distance:{name:'Quãng đường',svg:filledIcon('<path d="M8 35c8-9 15-18 30-22M9 35l5 6m24-28-1 10" fill="none" stroke="{fill}" stroke-width="7" stroke-linecap="round"/><circle cx="10" cy="35" r="4" fill="#fff4de"/><circle cx="38" cy="13" r="4" fill="#fff4de"/>','#6ab4c9')},
 speed:{name:'Tốc độ',svg:filledIcon('<path d="m27 4-18 24h13l-2 16 19-26H26Z" fill="{fill}" stroke="#af7531" stroke-width="2.2" stroke-linejoin="round"/>','#ffd068')},
 rank:{name:'Thứ hạng',svg:filledIcon('<path d="M12 40V7m2 2h25l-5 9 5 9H14" fill="{fill}" stroke="#9c6c31" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>','#ffcf66')},
 lap:{name:'Vòng đua',svg:filledIcon('<path d="M37 17a15 15 0 1 0 2 13M37 17V8m0 9-9-2" fill="none" stroke="{fill}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>','#79bd9c')},
 elapsed:{name:'Thời gian đã chơi',svg:filledIcon('<circle cx="24" cy="23" r="17" fill="{fill}" stroke="#9b744f" stroke-width="2.5"/><path d="M24 12v12l9 5" fill="none" stroke="#7b5a3d" stroke-width="3" stroke-linecap="round"/>','#ffe1a0')},
 cuts:{name:'Lần cắt',svg:filledIcon('<circle cx="13" cy="33" r="6" fill="{fill}" stroke="#805d79" stroke-width="2"/><circle cx="33" cy="33" r="6" fill="{fill}" stroke="#805d79" stroke-width="2"/><path d="M17 29 37 8M29 29 10 9" fill="none" stroke="#986e99" stroke-width="4" stroke-linecap="round"/>','#d3b7e8')}
});
resourceArt.stars={...resourceArt.score,name:'Sao'};

export function ResourceCounter({kind,value=0}){
 const art=resourceArt[kind];
 if(!art)throw new RangeError(`Unknown resource counter: ${kind}`);
 const amount=typeof value==='string'?value:Math.max(0,Math.trunc(value));
 return `<div class="defender-resource defender-resource--${kind}" data-defender-resource="${kind}" data-resource-value="${amount}" role="group" aria-label="${art.name}: ${amount}"><span class="defender-resource-icon" aria-hidden="true">${art.svg}</span><b class="defender-resource-number" ${art.valueAttribute??''}>${amount}</b></div>`;
}

export const ScoreCounter=({value=0}={})=>ResourceCounter({kind:'score',value});
export function updateResourceText(element,value){const text=String(value),node=element.querySelector('.defender-resource-number');if(node.textContent!==text)node.textContent=text;element.dataset.resourceValue=text;element.setAttribute('aria-label',`${resourceArt[element.dataset.defenderResource].name}: ${text}`);}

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
     :kind==='score'?icon.animate([{transform:'scale(1)',filter:'drop-shadow(0 0 0 transparent)'},{offset:.5,transform:'scale(1.14)',filter:'drop-shadow(0 0 7px #ffd44e)'},{transform:'scale(1)',filter:'drop-shadow(0 0 0 transparent)'}],{duration:430,easing:'ease-out'}):undefined;
   }
  }
  if(reducedMotion()||duration===0){displayed=target;duration=0;}
  else{const progress=(now-started)/duration;displayed=interpolateCounter(from,target,progress);if(progress>=1)duration=0;}
  const text=String(displayed);if(number.textContent!==text)number.textContent=text;
 }
 return {update,reset,dispose(){effect?.cancel();}};
}
