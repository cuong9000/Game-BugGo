// Rendering only. Never imported by the deterministic score/replay engine.
export const VISUAL_ZONES=Object.freeze([
 {name:'Bếp BugGO',floor:0xd4a87d,road:0xe7c69c,accent:0x91b9a5,light:0xffe3bc},
 {name:'Phòng khách',floor:0xb69b85,road:0xc8bbba,accent:0x94abb7,light:0xe7e9ff},
 {name:'Nhà kho',floor:0xb69b78,road:0xd3c6a8,accent:0xb39170,light:0xffe6bd},
 {name:'Bếp · bồn rửa',floor:0xb1c7bb,road:0xd0ded0,accent:0x8cbab8,light:0xdff5eb}
]);
export const TRACK_VISUAL_CONFIG=Object.freeze({length:12,count:12,behind:24,zoneLength:250,transitionLength:24});
export const visualZoneAt=distance=>Math.floor(Math.max(0,distance)/TRACK_VISUAL_CONFIG.zoneLength)%VISUAL_ZONES.length;
export const VISUAL_HAZARD_LABELS=Object.freeze({box:'Hộp rơi',beam:'Vợt ngang',gap:'Bẫy dính',slipper:'Dép',broom:'Bình xịt',water:'Vũng nước',hand:'Bàn tay cầm dép'});
export function segmentPlacement(distance,logical){return 4+distance-(logical+.5)*TRACK_VISUAL_CONFIG.length;}
export function createTrackPool({world,makeSegment,configureSegment}){
 const c=TRACK_VISUAL_CONFIG,segments=Array.from({length:c.count},(_,i)=>{const g=makeSegment(i);g.userData.logical=NaN;world.add(g);return g;});
 let base=NaN,recycled=0;
 return {segments,update(distance){
  const first=Math.floor((distance-c.behind)/c.length);
  if(first!==base){for(let logical=first;logical<first+c.count;logical++){const slot=((logical%c.count)+c.count)%c.count,g=segments[slot];if(g.userData.logical!==logical){g.userData.logical=logical;configureSegment(g,logical,visualZoneAt((logical+.5)*c.length));recycled++;}}base=first;}
  for(const g of segments)g.position.z=segmentPlacement(distance,g.userData.logical);
 },get recycled(){return recycled;}};
}
export class VisualQuality{
 constructor({low=false}={}){this.tier=low?0:1;this.samples=0;this.slow=0;this.ready=false;}
 update(dt,playing){if(!playing||dt<=0||dt>.12)return false;this.samples++;if(dt>.024)this.slow++;if(this.samples<180)return false;const change=this.slow>42&&this.tier>0;this.samples=0;this.slow=0;if(change)this.tier=0;return change;}
 get particles(){return this.tier===0?16:32;}
}
