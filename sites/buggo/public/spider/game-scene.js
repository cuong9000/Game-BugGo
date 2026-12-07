import {createGameplayObjects} from './game-objects.js';
import {createMapQuality} from './map-quality.js';

const loaders=[()=>import('./environments/garden.js'),()=>import('./environments/forest.js'),()=>import('./environments/warehouse.js'),()=>import('./environments/cave.js'),()=>import('./environments/kingdom.js')];
const lighting=[{fog:0xd6e9cb,sun:0xffedc9},{fog:0xb6c6bc,sun:0xf3e7c9},{fog:0xe3cfa9,sun:0xffdba5},{fog:0x8899bd,sun:0xd9ddff,hemi:0xbed2ed,ambient:1.9},{fog:0xd9e6c3,sun:0xffe4ad}];
export function createAdventureScene(world,view,origin=[0,0,0]){
 const objects=createGameplayObjects(world),quality=createMapQuality({mobile:innerWidth<650}),art=objects.art;let environment,chapter,session,disposed=false,generation=0;
 const bounds={minX:-2.7,maxX:2.7,minY:0,maxY:7.4};
 const celebration=Array.from({length:18},(_,i)=>{const node=art.mesh(world,'star',i%2?0xf2c768:0xe8a4be,0,0,.7,.07,.07,.07,'basic');node.visible=false;return node;});
 async function load(game){
  const request=++generation,worldId=game.spec.world;const module=await loaders[worldId-1]();if(disposed||request!==generation)return false;
  if(chapter!==worldId){if(environment){art.release(environment);environment.removeFromParent();}environment=module.default(art);world.add(environment);chapter=worldId;}
  objects.reset(game);session?.dispose();session=view.beginSpiderEnvironment?.({...lighting[worldId-1],density:.004,origin,exposure:1.03,dynamicShadows:true});
  const xs=[-2.7,2.7],ys=[0,7.4];
  for(const item of [...game.spec.bodies,...game.spec.targets,...game.spec.objects]){const [x,y]=item.position,m=item.motion;const w=(item.w??((item.radius??.2)*2))/2+Math.abs(m?.x??0);xs.push(x-w-.5,x+w+.5);ys.push(y-(item.h??.3)/2-Math.abs(m?.y??0)-.3,y+(item.h??.3)/2+Math.abs(m?.y??0)+.4);}
  for(const rope of game.spec.ropes){xs.push(rope.anchor[0]-.3,rope.anchor[0]+.3);ys.push(rope.anchor[1]+.3);}
  for(const p of game.spec.stars){xs.push(p[0]-.4,p[0]+.4);ys.push(p[1]-.4,p[1]+.4);}
  bounds.minX=Math.min(...xs.filter(Number.isFinite));bounds.maxX=Math.max(...xs.filter(Number.isFinite));bounds.minY=Math.min(...ys);bounds.maxY=Math.max(...ys);return true;
 }
 return {mascot:objects.mascot,objects,bounds,load,
  frame(game,time,dt,reduced){quality.sample(dt);objects.update(game,time,reduced);session?.update(0,quality.tier,time);celebration.forEach((node,i)=>{node.visible=game.state==='won'&&game.level===50;const phase=reduced?i/18:(time*.12+i/18)%1;node.position.set(Math.sin(i*2.4)*2.7,7-phase*6.5,.7);node.rotation.z=reduced?0:time*(i%2?1:-1);});},
  stats(){return {...session?.stats(),quality:quality.tier,actorPool:objects.pool.size};},
  dispose(){if(disposed)return;disposed=true;generation++;session?.dispose();if(environment){art.release(environment);environment.removeFromParent();}celebration.forEach(node=>node.removeFromParent());objects.dispose();}
 };
}
