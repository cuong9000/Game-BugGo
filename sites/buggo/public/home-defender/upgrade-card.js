const shapes={
 fist:'<g stroke="#edge" stroke-width="2.7" stroke-linejoin="round"><rect x="27" y="21" width="12" height="28" rx="6" fill="url(#main)"/><rect x="38" y="18" width="12" height="30" rx="6" fill="url(#main)"/><rect x="49" y="20" width="12" height="28" rx="6" fill="url(#main)"/><rect x="59" y="25" width="10" height="25" rx="5" fill="url(#main)"/><path d="M27 42c-9-8-18 1-12 10l14 22c4 6 26 8 35-1l8-15c4-8-2-14-9-11l-11 6-9-8c-6-5-12-3-15 3Z" fill="url(#main)"/><path d="M31 51c4-3 9-3 13 1" fill="none" stroke="#fff" stroke-opacity=".75" stroke-linecap="round"/></g>',
 sword:'<g stroke="#edge" stroke-width="2.7" stroke-linejoin="round"><path d="M61 13 78 18 73 35 46 61 36 51Z" fill="url(#main)"/><path d="m63 20-20 33" stroke="#fff" stroke-opacity=".8" stroke-width="3"/><path d="m31 49 16 16-6 6-16-16Z" fill="#f6d891"/><path d="m26 70 7-7 8 8-7 7Z" fill="url(#main)"/></g>',
 heart:'<g stroke="#edge" stroke-width="2.8" stroke-linejoin="round"><path d="M48 77C35 67 17 53 17 38c0-10 7-17 17-17 7 0 12 3 14 9 3-6 8-9 15-9 10 0 17 7 17 17 0 15-18 29-32 39Z" fill="url(#main)"/><path d="M29 33c4-7 10-7 13-2" stroke="#fff" stroke-opacity=".75" stroke-width="4" stroke-linecap="round" fill="none"/></g>',
 shield:'<g stroke="#edge" stroke-width="3" stroke-linejoin="round"><path d="M48 13 76 25v22c0 16-11 27-28 36C31 74 20 63 20 47V25Z" fill="url(#main)"/><path d="M48 24 65 31v17c0 10-6 17-17 24-11-7-17-14-17-24V31Z" fill="#fff" fill-opacity=".22"/><path d="m37 48 8 8 15-18" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/></g>',
 shoe:'<g stroke="#edge" stroke-width="2.7" stroke-linejoin="round"><path d="M23 53c11-3 17-13 21-30l17 4c-2 11 2 20 11 24l12 7-4 13H21c-9 0-13-5-12-11 1-4 7-6 14-7Z" fill="url(#main)"/><path d="M19 71h61M49 34l10 5m-13 4 11 5m-15 3 11 5" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/></g>',
 gecko:'<g stroke="#edge" stroke-width="2.7" stroke-linejoin="round"><path d="M23 55c-4-16 7-33 24-35 19-2 32 10 31 27-1 16-14 28-32 29-11 1-20-7-23-21Z" fill="url(#main)"/><ellipse cx="35" cy="42" rx="10" ry="11" fill="#fffaf2"/><ellipse cx="61" cy="40" rx="10" ry="11" fill="#fffaf2"/><circle cx="38" cy="43" r="5" fill="#352a2a" stroke="none"/><circle cx="63" cy="41" r="5" fill="#352a2a" stroke="none"/><path d="M39 62c9 7 19 5 25-2" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/><circle cx="22" cy="53" r="3" fill="#fff7b0" stroke="none"/></g>',
 magnet:'<g stroke="#edge" stroke-width="2.8" stroke-linejoin="round"><path d="M24 20h17v34c0 12 14 12 14 0V20h17v35c0 32-48 32-48 0Z" fill="url(#main)"/><path d="M24 34h17m14 0h17" stroke="#fff" stroke-width="5"/></g>',
 crystal:'<g stroke="#edge" stroke-width="2.4" stroke-linejoin="round"><path d="m48 19 24 13-6 28-18 18-18-18-6-28Z" fill="url(#main)"/><path d="m48 19 6 35-6 24-18-18-6-28Zm6 35 18-22-6 28-18 18Z" fill="#fff" fill-opacity=".25"/></g>',
 star:'<g stroke="#edge" stroke-width="2.7" stroke-linejoin="round"><path d="m48 12 10 23 25 3-19 17 5 27-21-13-21 13 5-27-19-17 25-3Z" fill="url(#main)"/><path d="m48 23 5 13" stroke="#fff" stroke-width="4" stroke-linecap="round"/></g>',
 bolt:'<g stroke="#edge" stroke-width="2.5" stroke-linejoin="round"><path d="m56 10-31 42h21l-6 34 31-45H49Z" fill="url(#main)"/><path d="m56 22-17 25" stroke="#fff" stroke-opacity=".8" stroke-width="4" stroke-linecap="round"/></g>',
 eye:'<g stroke="#edge" stroke-width="2.8" stroke-linejoin="round"><path d="M11 49c11-16 24-24 37-24s26 8 37 24C74 65 61 73 48 73S22 65 11 49Z" fill="url(#main)"/><circle cx="48" cy="49" r="18" fill="#fffaf3"/><circle cx="48" cy="49" r="11" fill="url(#main)"/><circle cx="50" cy="50" r="6" fill="#2c303b"/><circle cx="45" cy="44" r="3" fill="#fff" stroke="none"/></g>',
 clover:'<g stroke="#edge" stroke-width="2.4" stroke-linejoin="round"><path d="M48 54c-26-2-29-24-17-30 9-5 16 0 17 9 1-9 9-14 18-9 12 6 9 28-18 30Zm0 0c-26 2-29 24-17 30 9 5 16 0 17-9 1 9 9 14 18 9 12-6 9-28-18-30Z" fill="url(#main)"/><path d="M48 51c9 11 13 22 15 37" fill="none" stroke="#edge" stroke-width="4"/><circle cx="41" cy="34" r="4" fill="#fff" fill-opacity=".65" stroke="none"/></g>',
 feather:'<g stroke="#edge" stroke-width="2.7" stroke-linejoin="round"><path d="M22 75C30 34 55 15 80 15c2 27-16 54-58 60Z" fill="url(#main)"/><path d="M25 72c18-22 32-34 52-51M44 47l-15-7m28-4-8-11" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="3" stroke-linecap="round"/></g>',
 droplet:'<g stroke="#edge" stroke-width="2.8" stroke-linejoin="round"><path d="M48 12c10 16 25 31 25 46a25 25 0 0 1-50 0C23 43 38 28 48 12Z" fill="url(#main)"/><path d="M34 51c1-7 5-13 10-17" stroke="#fff" stroke-opacity=".7" stroke-width="5" stroke-linecap="round" fill="none"/></g>',
 rings:'<g fill="none" stroke="#edge" stroke-width="3"><circle cx="48" cy="48" r="35" fill="url(#main)"/><circle cx="48" cy="48" r="24" stroke="#fff" stroke-opacity=".9" stroke-width="5"/><circle cx="48" cy="48" r="11" stroke="#edge" stroke-width="4"/><circle cx="48" cy="48" r="4" fill="#fff"/></g>'
};

const decorate=(primary,secondary='',mark='')=>`${primary}${secondary}${mark}`;
const mini=(shape,x=41,y=-5,scale=.52)=>`<g transform="translate(${x} ${y}) scale(${scale})">${shape}</g>`;
const waves='<g fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"><path d="M13 39c-7 5-7 13 0 18M5 31c-12 12-12 24 0 35"/></g>';
const plus='<g stroke="#fff" stroke-width="7" stroke-linecap="round"><path d="M48 32v32M32 48h32"/></g>';
const speedLines='<g stroke="#fff" stroke-width="4" stroke-linecap="round"><path d="M6 35h19M3 47h16M8 58h13"/></g>';

export const UpgradeIconConfig=Object.freeze({
 damage:{light:'#ffe0a2',main:'#f49b43',dark:'#bd5f25',drawing:shapes.fist},
 speed:{light:'#bef0ff',main:'#53b6df',dark:'#2e77a8',drawing:decorate(shapes.shoe,'',speedLines)},
 health:{light:'#ffbec1',main:'#ef5969',dark:'#ac334e',drawing:shapes.heart},
 armor:{light:'#c8e6f9',main:'#6495ca',dark:'#3d618f',drawing:shapes.shield},
 range:{light:'#d4e8ff',main:'#5fa9e7',dark:'#2c70b9',drawing:shapes.rings},
 pet:{light:'#dbf7ae',main:'#81cb5c',dark:'#488b42',drawing:decorate(shapes.gecko,mini(shapes.star,48,-6,.36))},
 magnet:{light:'#a7f3ea',main:'#4ec4b1',dark:'#25897b',drawing:decorate(shapes.magnet,mini(shapes.crystal,37,35,.38))},
 attackSpeed:{light:'#ffeba5',main:'#f9bc42',dark:'#bd752c',drawing:decorate(shapes.sword,mini(shapes.bolt,36,3,.52))},
 dodge:{light:'#d9e9ff',main:'#8bb7ed',dark:'#527cbd',drawing:decorate(shapes.feather,'',speedLines)},
 critChance:{light:'#f6d4ff',main:'#ca80e5',dark:'#8957b8',drawing:decorate(shapes.eye,mini(shapes.star,47,-1,.3))},
 critDamage:{light:'#ffd6ac',main:'#f07a3f',dark:'#aa4140',drawing:decorate(shapes.sword,mini(shapes.bolt,20,26,.54))},
 regen:{light:'#ffc8ca',main:'#f56872',dark:'#b83b54',drawing:decorate(shapes.heart,'',plus)},
 lifeSteal:{light:'#e8cbff',main:'#a46bd4',dark:'#68459f',drawing:decorate(shapes.droplet,mini(shapes.heart,30,33,.38))},
 knockback:{light:'#ffe1a8',main:'#e9a74d',dark:'#a6662c',drawing:decorate(shapes.fist,'',waves)},
 petSpeed:{light:'#d9f7b2',main:'#8dd668',dark:'#4a9646',drawing:decorate(shapes.gecko,mini(shapes.bolt,47,-10,.4))},
 petXp:{light:'#dbf7b3',main:'#91cf6c',dark:'#4c9149',drawing:decorate(shapes.gecko,mini(shapes.star,41,-10,.55))},
 luck:{light:'#dcf6b0',main:'#77c65f',dark:'#378449',drawing:shapes.clover}
});

const escapeHtml=value=>String(value).replace(/[&<>"']/g,character=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[character]));

export function upgradeIcon(id){
 const config=UpgradeIconConfig[id]??{light:'#ffe9ac',main:'#f6bc51',dark:'#a5682e',drawing:shapes.star};
 const prefix=`defender-upgrade-${id.replace(/[^a-zA-Z0-9-]/g,'')}`;
 const drawing=config.drawing.replaceAll('#main',`#${prefix}-main`).replaceAll('#edge',config.dark);
 return `<svg class="defender-upgrade-icon" viewBox="0 0 96 96" aria-hidden="true"><defs><linearGradient id="${prefix}-main" x1=".15" y1="0" x2=".85" y2="1"><stop stop-color="${config.light}"/><stop offset=".5" stop-color="${config.main}"/><stop offset="1" stop-color="${config.dark}"/></linearGradient></defs><ellipse cx="49" cy="84" rx="25" ry="5" fill="#76563b" opacity=".16"/><g class="defender-upgrade-illustration">${drawing}</g></svg>`;
}

export function UpgradeCard(choice,index){
 const value=choice.detail.match(/^(\+[\d.]+(?:%|m)?)(.*)$/),amount=value?.[1]??choice.detail,context=value?.[2]?.trim()??'';
 return `<button type="button" class="defender-upgrade-card" data-defender="upgrade" data-index="${index}" data-upgrade-id="${escapeHtml(choice.id)}" style="--upgrade-order:${index}" aria-label="${escapeHtml(choice.name)}, ${escapeHtml(choice.detail)}"><span class="defender-upgrade-art">${upgradeIcon(choice.id)}</span><span class="defender-upgrade-name">${escapeHtml(choice.name)}</span><span class="defender-upgrade-value"><b>${escapeHtml(amount)}</b>${context?`<small>${escapeHtml(context)}</small>`:''}</span></button>`;
}
