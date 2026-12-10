import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {Group} from '../public/house/vendor.js';
import {createGameplayObjects} from '../public/spider/game-objects.js';
import {SpiderSimulation} from '../public/spider/physics.js';
import {SPIDER_LEVELS as legacy} from '../public/spider/legacy-v1/levels.js';
import {historicalRenderFingerprints} from '../reports/spider-task-08/render-fingerprint.mjs';
const actor=(art,id)=>[...art.pool.values()].find(a=>a.config.id===id);
function fixture(){const s=structuredClone(legacy[0]);s.ropes[0]={...s.ropes[0],type:'fragile',breakAfter:2,visualStyle:'cave-warning',warningSeconds:1};s.bodies.push({id:'rock',type:'FallingRock',role:'weight',position:[-2,4],radius:.24,visualStyle:'cave-warning'});s.ropes.push({id:'rock-rope',body:'rock',anchor:[-2,6],length:2,type:'fragile',breakAfter:2,warningSeconds:1,visualStyle:'cave-warning'});return new SpiderSimulation(s);}
function advance(g,tick){while(g.tick<tick&&g.state==='playing')g.step();}

test('opt-in cave warnings use simulation time, countdown and red urgency before actual automatic breaks',()=>{
 const root=new Group(),art=createGameplayObjects(root),g=fixture();g.start();art.reset(g);advance(g,30);art.update(g,100,true);
 const rock=actor(art,'rock'),anchor=actor(art,'rock-rope-anchor'),rope=actor(art,'rock-rope');assert.equal(rock.refs.caveWarning.visible,false);assert.equal(anchor.refs.caveWarning.visible,false);
 advance(g,90);art.update(g,200,true);assert.equal(rock.refs.caveWarning.visible,true);assert.equal(anchor.refs.caveWarning.visible,true);assert.equal(rock.refs.caveWarningDots.filter(x=>x.visible).length,2);assert.equal(rope.refs.thread.material.color.getHex(),0xe5a343);
 advance(g,112);art.update(g,300,true);assert.equal(rock.refs.caveWarningDots.filter(x=>x.visible).length,1);assert.equal(rope.refs.thread.material.color.getHex(),0xdd6d58);
 art.update(g,300,false);const before=JSON.stringify([g.tick,g.bodies,g.ropes,g.objects,g.events,g.trace]);g.pause();const signScale=rock.refs.caveWarningSign.scale.x;for(let i=0;i<20;i++)art.update(g,i,false);assert.equal(rock.refs.caveWarningSign.scale.x,signScale);assert.equal(JSON.stringify([g.tick,g.bodies,g.ropes,g.objects,g.events,g.trace]),before);
 g.resume();advance(g,122);art.update(g,400,true);assert.equal(g.ropes.find(r=>r.id==='rock-rope').cut,true);assert.ok(g.events.some(e=>e.type==='ropeBreak'&&e.id==='rock-rope'));assert.equal(rock.refs.caveWarning.visible,false);assert.equal(anchor.node.visible,false);assert.equal(g.cuts,0);
 art.dispose();assert.equal(root.children.length,0);
});

test('cave countdown models reuse meshes and reset cleanly without changing simulation state',()=>{
 const root=new Group(),art=createGameplayObjects(root),g=fixture();g.start();art.reset(g);advance(g,90);art.update(g,g.time,true);const rock=actor(art,'rock'),geometry=rock.refs.caveWarningSign.geometry,poolSize=art.pool.size;
 for(let i=0;i<50;i++)art.update(g,i/60,false);assert.equal(rock.refs.caveWarningSign.geometry,geometry);assert.equal(art.pool.size,poolSize);
 g.restart();art.reset(g);art.update(g,0,true);assert.equal(actor(art,'rock').refs.caveWarning.visible,false);assert.equal(actor(art,'rock-rope').refs.thread.material,actor(art,'rock-rope').refs.normalThreadMaterial);art.dispose();assert.equal(root.children.length,0);
});

test('all50 historical unflagged model fingerprints equal the pre-TASK08 renderer baseline',async()=>{
 const expected=JSON.parse(await readFile(new URL('../reports/spider-task-08/render-baseline.json',import.meta.url)));assert.equal(expected.length,50);assert.deepEqual(historicalRenderFingerprints(),expected);
});
