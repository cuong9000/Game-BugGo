import {weaponVisual} from './weapon-visual-config.js';
import {geckoStage} from './gecko-evolution-config.js';

const art={
 electric:{tone:'#36bcb7',drawing:'<ellipse cx="30" cy="24" rx="15" ry="18"/><path d="M23 44 17 58M20 13h20M18 23h24M20 33h20M25 8v32M34 7v35"/><path d="m45 8-4 9h6l-5 9"/>'},
 spray:{tone:'#79bf78',drawing:'<rect x="20" y="22" width="25" height="34" rx="7"/><path d="M27 22v-8h15v6H28M40 14h12v6H40M15 19h-4M12 27H7M10 35H5"/><circle cx="33" cy="39" r="6"/>'},
 swatter:{tone:'#df8367',drawing:'<ellipse cx="32" cy="22" rx="16" ry="18"/><path d="M32 40v17M24 17h16M23 25h18M28 9v26M36 9v26"/>'},
 vacuum:{tone:'#6da9ca',drawing:'<rect x="13" y="31" width="32" height="20" rx="8"/><path d="M45 37h6c7 0 7-10 0-10H39V15h-9M22 31v-7h12M20 52v4m17-4v4"/><circle cx="29" cy="41" r="6"/>'},
 zapper:{tone:'#a392dc',drawing:'<path d="M24 17h16l5 30H19l5-30ZM20 51h24M28 17V9h8v8M29 24v18m6-18v18M20 30h24m-23 8h22"/><path d="m10 23-4-3m48 3 4-3M10 39l-4 3m48-3 4 3"/>'},
 wind:{tone:'#5ebcbd',drawing:'<circle cx="32" cy="30" r="18"/><circle cx="32" cy="30" r="4"/><path d="M32 26c-7-18-17-11-11-3 3 4 7 4 11 3Zm4 4c18-7 11-17 3-11-4 3-4 7-3 11Zm-4 4c7 18 17 11 11 3-3-4-7-4-11-3Zm-4-4c-18 7-11 17-3 11 4-3 4-7 3-11ZM32 48v10"/>'},
 trap:{tone:'#c29a62',drawing:'<path d="M12 41h40l-5 12H17l-5-12ZM18 41V26l14-9 14 9v15"/><path d="m25 34 4-4 4 4 5-5M23 47h18"/>'},
 gun:{tone:'#e8a64a',drawing:'<path d="M10 25h34l7 7-7 7H30l-3 13H17l3-17H10V25ZM34 25v-7h10v7M26 39l-3 8"/><circle cx="40" cy="32" r="2"/>'},
 heal:{tone:'#dd817a',drawing:'<rect x="13" y="21" width="38" height="33" rx="7"/><path d="M25 21v-7h14v7M28 31h8v5h5v8h-5v5h-8v-5h-5v-8h5v-5Z"/>'},
 pet:{tone:'#79b961',drawing:'<path d="M12 38c0-16 10-24 24-22 12 2 19 11 16 24-4 13-18 17-30 12-7-3-10-7-10-14Z"/><circle cx="24" cy="28" r="6"/><circle cx="41" cy="27" r="6"/><circle cx="26" cy="27" r="2"/><circle cx="43" cy="26" r="2"/><path d="M31 43c6 5 12 4 16-1"/>'}
};

const weaponSurfaces={
 electric:'<ellipse cx="30" cy="24" rx="15" ry="18"/>',
 spray:'<rect x="20" y="22" width="25" height="34" rx="7"/>',
 swatter:'<ellipse cx="32" cy="22" rx="16" ry="18"/>',
 vacuum:'<rect x="13" y="31" width="32" height="20" rx="8"/>',
 zapper:'<path d="M24 17h16l5 30H19l5-30Z"/>',
 wind:'<circle cx="32" cy="30" r="18"/>',
 trap:'<path d="M12 41h40l-5 12H17l-5-12Z"/>',
 gun:'<path d="M10 25h34l7 7-7 7H30l-3 13H17l3-17H10Z"/>'
};

export function itemArt(id,level=1){
 const item=art[id]??art.trap;
 if(id==='pet'){
  const stage=geckoStage(level),fill=stage.level===1?'none':stage.color,detail=stage.level===2?'<path d="M37 44c7 6 15 2 17-5"/>':stage.level===3?'<path d="M48 8c7 3 10 10 9 17M52 4c10 5 15 13 14 24"/>':stage.level===4?'<path d="M11 48c-6 4-8 10-5 13 4 4 10-2 13-6M49 9l4-5 2 7"/>':'';
  return `<span class="defender-item-art defender-pet-art" data-pet-level="${stage.level}" style="--item-tone:${stage.color};--pet-color:${stage.color}" aria-hidden="true"><svg viewBox="0 0 68 68" fill="${fill}" fill-opacity="${stage.level===1?0:.72}" stroke="${stage.level===1?'#161616':stage.color}" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 38c0-16 10-24 24-22 12 2 19 11 16 24-4 13-18 17-30 12-7-3-10-7-10-14Z"/><circle cx="24" cy="28" r="6" fill="#fff8e9"/><circle cx="41" cy="27" r="6" fill="#fff8e9"/><circle cx="26" cy="27" r="2" fill="#2d2625"/><circle cx="43" cy="26" r="2" fill="#2d2625"/><path d="M31 43c6 5 12 4 16-1" fill="none"/>${detail}</svg></span>`;
 }
 if(Object.hasOwn(weaponSurfaces,id)){
  const visual=weaponVisual(level),surface=visual.fill==='none'?'':`<g class="defender-weapon-surface" fill="${visual.fill}" fill-opacity="${visual.fillOpacity}" stroke="none">${weaponSurfaces[id]}</g>`;
  return `<span class="defender-item-art defender-weapon-art" data-weapon-level="${visual.level}" style="--item-tone:${visual.color};--weapon-color:${visual.color};--weapon-glow:${visual.glow}" aria-hidden="true"><svg viewBox="0 0 64 64" fill="none" stroke="${visual.stroke}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">${surface}${item.drawing}</svg></span>`;
 }
 return `<span class="defender-item-art" style="--item-tone:${item.tone}" aria-hidden="true"><svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">${item.drawing}</svg></span>`;
}

const typeIcons={
 weapon:'<path d="m5 19 9-9m-6 8 3 3m-1-11 4 4m-3-3 8-8 2 2-8 8M4 20l2 2"/>',
 pet:'<path d="M12 2 3 6v6c0 5 3.6 8.6 9 10 5.4-1.4 9-5 9-10V6l-9-4Z"/><path d="m8 12 3 3 5-6"/>',
 heal:'<path d="M9 3h6m-5 0v4h4V3M8 7h8l2 4v9a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v-9l2-4Z"/><path d="M12 11v7m-3.5-3.5h7"/>'
};

export function itemTypeIcon(type){
 return `<svg class="defender-item-type-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${typeIcons[type]??typeIcons.weapon}</svg>`;
}

export function crystalIcon(){
 return '<svg class="defender-crystal-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><path d="m7 3-5 7 10 11 10-11-5-7Z" fill="currentColor"/><path d="M2 10h20M7 3l5 18L17 3" stroke="#eafff3" stroke-opacity=".8"/></svg>';
}
