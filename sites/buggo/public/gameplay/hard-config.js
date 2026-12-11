import {LEVELS} from './levels.js';
import {SHIELD} from './insect-config.js';
export const HARD_LEVELS=Object.freeze(LEVELS.map((base,i)=>Object.freeze({...base,
 speed:i<2?base.speed:Object.freeze(base.speed.map(value=>value*(i<5?1.2:1.35))),
 beeSpeed:base.speed,bee:base.bee>0?base.bee+.05:0,
 shieldOdds:SHIELD.odds[i].map(chance=>i<2?chance:Math.min(1,chance+.10))
})));
