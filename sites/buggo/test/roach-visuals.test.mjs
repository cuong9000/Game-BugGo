import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {Group,Mesh,BoxGeometry,SphereGeometry,CircleGeometry,CylinderGeometry,MeshStandardMaterial,Box3} from '../public/house/vendor.js';
import {createTrackPool,segmentPlacement,VisualQuality} from '../public/cockroach/runner-world.js';
import {createRunnerArt} from '../public/cockroach/runner-art.js';

test('track ring recycles only behind camera and preserves all visible positions at seams',()=>{
 let allocations=0,configured=0;const world=new Group(),track=createTrackPool({world,makeSegment(){allocations++;return new Group();},configureSegment(){configured++;}});
 track.update(1000);let positions=new Map(track.segments.map(g=>[g.userData.logical,g.position.z]));
 for(let distance=1000.25;distance<10000;distance+=.25){track.update(distance);for(const g of track.segments){const logical=g.userData.logical;if(positions.has(logical))assert.ok(Math.abs(g.position.z-positions.get(logical)-.25)<1e-8);else assert.ok(g.position.z<-100,'incoming segment is beyond the forward view');assert.equal(g.position.z,segmentPlacement(distance,logical));}positions=new Map(track.segments.map(g=>[g.userData.logical,g.position.z]));}
 assert.equal(allocations,12);assert.equal(world.children.length,12);assert.ok(configured<770);
});

test('adaptive low quality is bounded, ignores pause/stalls and cannot oscillate quality',()=>{
 const quality=new VisualQuality();for(let i=0;i<180;i++)quality.update(.03,false);assert.equal(quality.tier,1);
 for(let i=0;i<180;i++)quality.update(.03,true);assert.equal(quality.tier,0);assert.equal(quality.particles,16);
 for(let i=0;i<1000;i++)quality.update(.01,true);assert.equal(quality.tier,0);
});

test('historical Roach v3 snapshot preserves pre-hard gameplay and immutable v2 replay',async()=>{
 const old=JSON.parse(await readFile(new URL('../reports/cockroach-upgrade/build.json',import.meta.url)));
 for(const [original,snapshot]of [['runner-engine.js','runner-engine-v3.js'],['runner-config.js','runner-config-v3.js'],['runner-engine-v2.js','runner-engine-v2.js']]){
 const source=(await readFile(new URL('../public/cockroach/'+snapshot,import.meta.url),'utf8')).replaceAll("'./runner-config-v3.js'","'./runner-config.js'");
 assert.equal(createHash('sha256').update(source).digest('hex'),old.sourceHashes['public/cockroach/'+original],snapshot);}
});

test('batched scenery and hazard bounds retain shared geometry until its owner disposes it',()=>{
 const world=new Group(),geo={box:new BoxGeometry(1,1,1),sphere:new SphereGeometry(1,12,8),disc:new CircleGeometry(1,24),cylinder:new CylinderGeometry(1,1,1,12)},materials=new Map(),mat=c=>{if(!materials.has(c))materials.set(c,new MeshStandardMaterial({color:c}));return materials.get(c);};
 const shape=(parent,type,color,x=0,y=0,z=0,sx=1,sy=sx,sz=sx)=>{const mesh=new Mesh(geo[type],mat(color));mesh.position.set(x,y,z);mesh.scale.set(sx,sy,sz);parent.add(mesh);return mesh;};
 const art=createRunnerArt({geo,mat,shape}),zones=art.scenery(world,0);assert.equal(zones.length,4);
 for(const zone of zones){assert.ok(zone.children.length<=4);assert.ok(zone.children.every(c=>c.isInstancedMesh));}
 const repeat=art.scenery(world,1);assert.equal(repeat[0].children[0].instanceMatrix,zones[0].children[0].instanceMatrix,'pool copies share already-uploaded instance buffers');
 const warm=art.warmup(world);assert.ok(warm.children.length>0);assert.ok(warm.position.y<0);assert.ok(warm.children.every(node=>node.frustumCulled===false));
 for(const kind of ['box','broom','slipper','water','gap']){const g=art.hazard(world,kind),bounds=new Box3().setFromObject(g);assert.ok(bounds.max.y<.34,kind+': jumpable blocker exceeds jump clearance');assert.ok(bounds.max.x-bounds.min.x<2.6);}
 let disposed=0;for(const geometry of Object.values(geo))geometry.addEventListener('dispose',()=>disposed++);art.dispose();assert.equal(disposed,0,'batch disposal must not dispose shared geometry');for(const g of Object.values(geo))g.dispose();assert.equal(disposed,Object.keys(geo).length);for(const m of materials.values())m.dispose();
});
