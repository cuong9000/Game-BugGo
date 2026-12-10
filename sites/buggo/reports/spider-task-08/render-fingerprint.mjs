import {createHash} from 'node:crypto';
import {Group} from '../../public/house/vendor.js';
import {createGameplayObjects} from '../../public/spider/game-objects.js';
import {SpiderSimulation} from '../../public/spider/physics.js';
import {SPIDER_LEVELS} from '../../public/spider/legacy-v1/levels.js';
export function historicalRenderFingerprints(){
 const root=new Group(),art=createGameplayObjects(root),out=[];
 for(const spec of SPIDER_LEVELS){const game=new SpiderSimulation(spec);art.reset(game);art.update(game,0,true);root.updateMatrixWorld(true);const meshes=[];
  root.traverse(node=>{if(node.isMesh&&node.visible){const material=node.material;meshes.push({positions:Array.from(node.geometry.attributes.position.array),matrix:node.matrixWorld.elements,color:material.color?.getHex(),opacity:material.opacity,transparent:material.transparent,roughness:material.roughness,metalness:material.metalness});}});
  out.push({id:spec.id,sha256:createHash('sha256').update(JSON.stringify(meshes)).digest('hex')});
 }art.dispose();return out;
}
