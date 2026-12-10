import test from 'node:test';
import assert from 'node:assert/strict';
import {Group} from '../public/house/vendor.js';
import {createGameplayObjects,GAMEPLAY_TYPES} from '../public/spider/game-objects.js';
import {SpiderSimulation} from '../public/spider/physics.js';
import {SPIDER_LEVELS,loadAllChapters} from '../public/spider/levels.js';
await loadAllChapters();
const added=['SpikeTrap','TeleportPortal','ElectricTrap','PatrolBee'];
function fixture(){
 const game=new SpiderSimulation(SPIDER_LEVELS[0]);
 game.objects.push(
  {id:'spike',type:'SpikeTrap',position:[-2,1],x:-2,y:1,w:1.1,h:.5,active:true},
  {id:'portal-a',type:'TeleportPortal',position:[-1,3],x:-1,y:3,radius:.4,pair:'portal-b',active:true},
  {id:'portal-b',type:'TeleportPortal',position:[1,3],x:1,y:3,radius:.4,pair:'portal-a',active:true},
  {id:'electric',type:'ElectricTrap',position:[2,2],x:2,y:2,w:1.2,h:.5,active:true,telegraph:'safe'},
  {id:'bee',type:'PatrolBee',position:[-2,4],x:-2,y:4,radius:.35,active:true,vx:1,vy:0}
 );return game;
}
const actor=(art,id)=>[...art.pool.values()].find(a=>a.config.id===id);

test('all added mechanics have real bounded Three.js models and typed collider references',()=>{
 const root=new Group(),art=createGameplayObjects(root),game=fixture();art.reset(game);art.update(game,0,true);
 for(const type of added){assert.ok(GAMEPLAY_TYPES.includes(type));const item=[...art.pool.values()].find(a=>a.type===type);assert.ok(item&&item.node.children.length);assert.ok(item.node.children.length<40);assert.equal(typeof item.reset,'function');assert.equal(typeof item.update,'function');assert.equal(typeof item.dispose,'function');}
 const bee=actor(art,'bee');assert.equal(bee.collider.radius,.35);assert.equal(bee.refs.beeWings.length,2);
 assert.ok(actor(art,'spike').refs.spikes.length>=3);art.dispose();assert.equal(root.children.length,0);
});

test('electric safe warning and active phases remain visually distinct in reduced motion',()=>{
 const art=createGameplayObjects(new Group()),game=fixture();art.reset(game);const trap=game.objects.find(o=>o.id==='electric'),visual=actor(art,'electric');
 for(const phase of ['safe','warning','active']){trap.telegraph=phase;art.update(game,2,true);assert.equal(visual.node.userData.telegraph,phase);assert.equal(visual.refs.electricHalo.visible,phase!=='safe');assert.equal(visual.refs.electricArcs.every(a=>a.visible),phase==='active');}
 trap.active=false;art.update(game,3,true);assert.equal(visual.node.userData.telegraph,'safe');assert.ok(visual.refs.electricArcs.every(a=>!a.visible));art.dispose();
});

test('portal pulse follows simulation impact time and bee wing/facing animation is deterministic',()=>{
 const art=createGameplayObjects(new Group()),game=fixture();art.reset(game);const portal=game.objects.find(o=>o.id==='portal-a'),bee=game.objects.find(o=>o.id==='bee');
 portal.lastTeleportAt=0;game.tick=6;bee.vx=-1;art.update(game,.1,false);const p=actor(art,'portal-a'),b=actor(art,'bee');assert.equal(p.refs.portalPulse.visible,true);assert.equal(b.node.userData.facing,-1);const angle=b.refs.beeWings[0].wing.rotation.z;
 art.update(game,.1,false);assert.equal(b.refs.beeWings[0].wing.rotation.z,angle);bee.vx=1;game.tick=60;art.update(game,1,true);assert.equal(p.refs.portalPulse.visible,false);assert.equal(b.node.userData.facing,1);assert.equal(b.refs.beeWings[0].wing.rotation.z,-.35);art.dispose();
});

test('timed stars hide only when explicitly unavailable or expired, without changing ordinary stars',()=>{
 const art=createGameplayObjects(new Group()),game=fixture();art.reset(game);const star=game.stars[0],visual=actor(art,star.id);
 art.update(game,0,true);assert.equal(visual.node.visible,true);star.visible=false;art.update(game,1,true);assert.equal(visual.node.visible,false);star.visible=true;star.expired=true;art.update(game,2,true);assert.equal(visual.node.visible,false);delete star.expired;star.collected=true;art.update(game,3,true);assert.equal(visual.node.visible,false);art.dispose();
});

test('all mechanic animations reuse geometry and materials across frames; reset and dispose cleanly',()=>{
 const root=new Group(),art=createGameplayObjects(root),game=fixture();art.reset(game);art.update(game,0,false);const references=new Map();
 for(const a of art.pool.values())a.node.traverse(node=>{if(node.isMesh)references.set(node,node.geometry);});
 const size=art.pool.size;for(let i=0;i<90;i++){game.tick=i;game.objects.find(o=>o.id==='electric').telegraph=['safe','warning','active'][i%3];art.update(game,i/60,false);}
 assert.equal(art.pool.size,size);for(const [mesh,geometry]of references)assert.equal(mesh.geometry,geometry);
 art.reset(fixture());art.update(fixture(),0,true);assert.equal(art.pool.size,size);assert.equal(actor(art,'portal-a').refs.portalPulse.visible,false);assert.equal(actor(art,'electric').node.userData.telegraph,'safe');art.dispose();assert.equal(root.children.length,0);assert.equal(art.pool.size,0);
});

test('the original fifty authored levels still render with the extended mechanic factory',()=>{
 const art=createGameplayObjects(new Group());for(const spec of SPIDER_LEVELS){const game=new SpiderSimulation(spec);art.reset(game);art.update(game,0,true);}art.dispose();assert.equal(art.pool.size,0);
});
