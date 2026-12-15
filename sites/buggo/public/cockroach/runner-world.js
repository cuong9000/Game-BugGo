// Rendering only. Never imported by the deterministic score/replay engine.
export const VISUAL_ZONES=Object.freeze([
 {name:'Bếp BugGO',floor:0x312237,road:0xffefe4,accent:0x12efcd,light:0xffc489},
 {name:'Phòng khách',floor:0x482641,road:0xffdaed,accent:0xff5491,light:0xffbadd},
 {name:'Nhà kho',floor:0x392633,road:0xffe2bd,accent:0xffa920,light:0xffb864},
 {name:'Bếp · bồn rửa',floor:0x172c44,road:0xd6f5ff,accent:0x49c9ff,light:0x87dfff}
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
