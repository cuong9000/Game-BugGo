export class Countdown{
 constructor(seconds,step){
  if(!Number.isFinite(seconds)||seconds<=0||!Number.isFinite(step)||step<=0)throw new RangeError('Invalid countdown');
  this.seconds=seconds;this.step=step;
 }
 elapsed(tick){return Math.min(this.seconds,Math.max(0,tick*this.step));}
 remaining(tick){return Math.max(0,this.seconds-this.elapsed(tick));}
 done(tick){return this.elapsed(tick)>=this.seconds;}
}

export class ScoreBook{
 constructor(){this.points=0;this.pending=new Map();this.awarded=new Set();}
 award(id,value,multiplier=1){
  if(typeof id!=='string'||!id||!Number.isFinite(value)||value<0||!Number.isFinite(multiplier)||multiplier<1||multiplier>10)
   throw new RangeError('Invalid score event');
  if(this.awarded.has(id))return 0;
  const points=Math.round(value*multiplier);
  this.awarded.add(id);this.pending.delete(id);this.points+=points;
  return points;
 }
 stage(id,value){
  if(typeof id!=='string'||!id||!Number.isFinite(value)||value<0)throw new RangeError('Invalid pending score');
  if(this.awarded.has(id)||this.pending.has(id))return false;
  this.pending.set(id,value);return true;
 }
 confirm(id,multiplier=1){return this.pending.has(id)?this.award(id,this.pending.get(id),multiplier):0;}
 discard(id){return this.pending.delete(id);}
}

export function levelForXp(xp,thresholds){
 if(!Number.isFinite(xp)||xp<0||!Array.isArray(thresholds)||!thresholds.length)throw new RangeError('Invalid level config');
 let level=1;while(level<thresholds.length&&xp>=thresholds[level])level++;
 return level;
}
