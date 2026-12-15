import {createPortraitWeb} from './creatures.js';
import {Group} from '../house/vendor.js';
import {createWoodland,buildForeground} from './woodland.js';
import {createGameplayObjects} from './game-objects.js';
import {createMapQuality} from './map-quality.js';

const loaders=[()=>import('./environments/garden.js'),()=>import('./environments/forest.js'),()=>import('./environments/warehouse.js'),()=>import('./environments/cave.js'),()=>import('./environments/kingdom.js')];
const lighting=[{fog:0xd6e9cb,sun:0xffedc9},{fog:0xb6c6bc,sun:0xf3e7c9},{fog:0xe3cfa9,sun:0xffdba5},{fog:0x8899bd,sun:0xd9ddff,hemi:0xbed2ed,ambient:1.9},{fog:0xd9e6c3,sun:0xffe4ad}];
export function createAdventureScene(world,view,origin=[0,0,0]){
 const actors=new Group(),intro=new Group();world.add(actors,intro);
 const objects=createGameplayObjects(actors,{detailed:true}),quality=createMapQuality({mobile:innerWidth<650}),art=objects.art;let woodland,environment,chapter,session,disposed=false,generation=0;
 const hero=objects.mascot,portraitWeb=createPortraitWeb(art);intro.add(hero,portraitWeb);
 art.mesh(intro,'stem',0xfff9d6,0,5,-.05,.012,10,.012,'basic');
 const strokes=Array.from({length:18},()=>{
  const mesh=art.mesh(world,'stem',0xbaffff,0,0,.22,1,1,1,'basic');mesh.visible=false;
  return {mesh,born:-1};
 });
 let cursor=0;
 function stroke(a,b,time){
  const dx=b[0]-a[0],dy=b[1]-a[1],distance=Math.hypot(dx,dy);
  if(distance<.002)return;
  const mark=strokes[cursor++%strokes.length];mark.born=time;
  mark.mesh.position.set(a[0]+dx/2,a[1]+dy/2,.22);
  mark.mesh.rotation.z=-Math.atan2(dx,dy);mark.mesh.scale.y=distance+.01;
 }
 const bounds={minX:-2.7,maxX:2.7,minY:0,maxY:7.4};
 const celebration=Array.from({length:18},(_,i)=>{const node=art.mesh(world,'star',i%2?0xf2c768:0xe8a4be,0,0,.7,.07,.07,.07,'basic');node.visible=false;return node;});
 async function load(game){
  const request=++generation,worldId=game.spec.world;const module=await loaders[worldId-1]();if(disposed||request!==generation)return false;
  if(chapter!==worldId){if(environment){art.release(environment);environment.removeFromParent();}woodland?.dispose();
   woodland=createWoodland(art,worldId);world.add(woodland.group);
   environment=buildForeground(module.default,art,worldId);world.add(environment);chapter=worldId;}
  for(const mark of strokes)mark.born=-1;
  objects.reset(game);session?.dispose();session=view.beginSpiderEnvironment?.({...lighting[worldId-1],density:.004,origin,exposure:1.03,dynamicShadows:true});
  const xs=[-2.7,2.7],ys=[0,7.4];
  for(const item of [...game.spec.bodies,...game.spec.targets,...game.spec.objects]){const [x,y]=item.position,m=item.motion;const w=(item.w??((item.radius??.2)*2))/2+Math.abs(m?.x??0);xs.push(x-w-.5,x+w+.5);ys.push(y-(item.h??.3)/2-Math.abs(m?.y??0)-.3,y+(item.h??.3)/2+Math.abs(m?.y??0)+.4);}
  for(const rope of game.spec.ropes){xs.push(rope.anchor[0]-.3,rope.anchor[0]+.3);ys.push(rope.anchor[1]+.3);}
  for(const p of game.spec.stars){xs.push(p[0]-.4,p[0]+.4);ys.push(p[1]-.4,p[1]+.4);}
  bounds.minX=Math.min(...xs.filter(Number.isFinite));bounds.maxX=Math.max(...xs.filter(Number.isFinite));bounds.minY=Math.min(...ys);bounds.maxY=Math.max(...ys);return true;
 }
 return {mascot:objects.mascot,objects,bounds,load,
  stroke,
  frame(game,time,dt,reduced,aspect,span){
   quality.sample(dt);
   woodland?.animate(time,reduced,span,aspect);
   intro.visible=game.state==='ready';actors.visible=!intro.visible;
   if(intro.visible){
    const t=reduced?0:time;
    const landscape=innerHeight<=520&&aspect>1;
    intro.position.set((bounds.minX+bounds.maxX)/2-(landscape?span*aspect*.21:0),
     (bounds.minY+bounds.maxY)/2+span*(landscape?.02:.21)+.065*Math.sin(t*2),.6);
    intro.scale.setScalar(span*(landscape?.42:Math.min(.30,aspect*.43)));
    hero.rotation.set(.045*Math.sin(t*2),.14*Math.sin(t*1.3),.08*Math.sin(t*1.9));
    portraitWeb.quaternion.copy(hero.quaternion);
   }else objects.update(game,time,reduced);
   for(const {mesh,born} of strokes){
    const life=1-(time-born)/.17;
    mesh.visible=life>0&&!reduced&&game.state==='playing';
    if(mesh.visible)mesh.scale.x=mesh.scale.z=.033*life;
   }
   session?.update(0,quality.tier,time);celebration.forEach((node,i)=>{node.visible=game.state==='won'&&game.level===50;const phase=reduced?i/18:(time*.12+i/18)%1;node.position.set(Math.sin(i*2.4)*2.7,7-phase*6.5,.7);node.rotation.z=reduced?0:time*(i%2?1:-1);});},
  stats(){return {...session?.stats(),quality:quality.tier,actorPool:objects.pool.size};},
  dispose(){if(disposed)return;disposed=true;generation++;session?.dispose();woodland?.dispose();art.release(portraitWeb);intro.removeFromParent();actors.removeFromParent();strokes.forEach(({mesh})=>mesh.removeFromParent());if(environment){art.release(environment);environment.removeFromParent();}celebration.forEach(node=>node.removeFromParent());objects.dispose();}
 };
}
