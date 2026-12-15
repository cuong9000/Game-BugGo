import {
 BoxGeometry,CanvasTexture,DirectionalLight,Mesh,MeshStandardMaterial,SRGBColorSpace
} from '../house/vendor.js';
import {createFoundryKit,pi,amber,ice,brass,mint} from './foundry-kit.js';
import {porter,cargo,predator} from './cargo-actors.js';
import {buildDepot,deckPaint} from './depot.js';
import {CONFIG,NEST_CONFIG,hazardActive,hazardThreat} from './engine.js';

export function createColonyArt(world,compact){
 const kit=createFoundryKit(world,compact);
 const texture=new CanvasTexture(deckPaint(compact?1024:1536));
 texture.colorSpace=SRGBColorSpace;texture.anisotropy=4;
 const floor=new Mesh(new BoxGeometry(25,.3,25),new MeshStandardMaterial({map:texture,roughness:.72,metalness:.18}));
 floor.position.y=-.18;world.add(floor);
 // Local cool backlight outlines the carapace against the warm house key.
 const rim=new DirectionalLight(0x7cdfff,1.65);rim.position.set(3,4,-6);
 world.add(rim,rim.target);
 buildDepot(kit.batch('depot'),CONFIG);
 const actors=kit.batch('crew'),{put}=actors;
 function update(game,time,reduced,tutorial,guidePath){
  const hero=game.ants[0],preview=game.state==='ready'||game.state==='starting';
  actors.begin(preview);
  const t=reduced?0:time;
  const nestRadius=NEST_CONFIG.safeRadius;
  put('ring',mint,0,.065,9,nestRadius,nestRadius,1,-pi/2);
  for(let j=0;j<6;j++){
   actors.push(0,0,9,j*pi/3);
   if(game.delivered>=1+2*j){
    put('hex',brass,0,.274,1.706,.224,.199,.224);
    put('dot',mint,0,.392,1.706,.123,.096,.123);
   }
   actors.pop();
  }
  if(preview){
   porter(actors,{...hero,angle:-.91+Math.sin(t*.9)*.093},1,t,true,false,true);
  }else{
   for(const a of game.ants)porter(actors,a,game.level,t,a===hero,false,false,reduced);
   for(const f of game.food){
    const dropping=f.status==='ground'&&f.born>0&&!reduced;
    actors.push(0,dropping?Math.max(0,1-(game.time-f.born)*2)*3:0,0);
    cargo(actors,f,hero,game.ants,game.level,t,tutorial&&f.intro&&f.type===2);
    actors.pop();
   }
   for(const e of game.enemies){
    if(!hazardThreat(e))continue;
    const delay=e.age-NEST_CONFIG.warningSeconds;
    if(hazardActive(e)||e.kind===4&&delay>=-.2)predator(actors,e,t,delay);
    else{
     put('strip',0xffeead,e.x,.14,e.z-.135,.104,.068,.574);
     put('dot',0xffeead,e.x,.14,e.z+.34,.085);
    }
    for(let i=0;i<4;i++)put('arc',0xff6336,e.x,.12,e.z,e.r,e.r,1,-pi/2,0,pi*i/2+t*1.84);
   }
   if(game.invulnerable>0||game.effects[2]>0)put('ring',ice,hero.x,.119,hero.z,1.116,1.116,1,-pi/2);
   if(game.state==='playing'){
    let index=0;
    for(const p of game.goal?hero.path:guidePath){
     put('dot',mint,p.x,.178,p.z,.095,.047,.095);
     if(++index===32)break;
    }
    if(game.rain>0&&!reduced)for(let i=0;i<32;i++)
     put('strip',0x85ceed,Math.sin(i*2.4)*10,5-((t*6+i*.47)%5),Math.cos(i*2.4)*10,.017,.314,.018,0,0,-.182);
   }
  }
  actors.end();
 }
 function dispose(){
  kit.dispose();world.remove(floor,rim,rim.target);floor.geometry.dispose();floor.material.dispose();texture.dispose();
 }
 return {floor,update,dispose};
}
