// Owner-approved increases relative to the existing V6 balance, not base enemy stats.
export const HARD_WAVES=Object.freeze(Array.from({length:10},(_,i)=>Object.freeze({
 density:i<2?1:i<5?1.2:i<8?1.3:1.4,
 health:1+Math.max(0,i-2)/7*.2,
 speed:1+Math.max(0,i-2)/7*.1
})));
export function waveDifficulty(wave){return HARD_WAVES[Math.max(0,Math.min(9,wave-1))];}
