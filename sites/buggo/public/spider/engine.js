import {SpiderSimulation} from './physics.js';
import {SPIDER_LEVELS} from './levels.js';
export class SpiderPuzzle extends SpiderSimulation{
 constructor(level=1){const spec=typeof level==='object'?level:SPIDER_LEVELS[level-1];if(!spec||spec.pending)throw Error('Load the chapter before creating its puzzle');super(spec);}
 load(level){const spec=typeof level==='object'?level:SPIDER_LEVELS[level-1];if(!spec||spec.pending)throw Error('Unknown or unloaded Spider level');this.reset(spec);}
}
