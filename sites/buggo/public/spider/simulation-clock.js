import {STEP} from './physics.js';

// Spider owns simulation ticks; House remains the only renderer/RAF owner.
// Catch up 10/15 FPS frames without the former 80ms time loss; bound long stalls.
export function createSimulationClock(){
 let accumulator=0;
 return {
  reset(){accumulator=0;},
  get remainder(){return accumulator;},
  advance(game,deltaSeconds,beforeStep){
   if(game.state!=='playing')return 0;
   if(!Number.isFinite(deltaSeconds)||deltaSeconds<0)return 0;
   accumulator+=Math.min(deltaSeconds,.25);
   let steps=0;
   while(accumulator+1e-12>=STEP&&game.state==='playing'&&steps<15){
    beforeStep?.(game);
    if(game.state!=='playing')break;
    game.step();accumulator=Math.max(0,accumulator-STEP);steps++;
   }
   if(game.state!=='playing')accumulator=0;
   return steps;
  }
 };
}
