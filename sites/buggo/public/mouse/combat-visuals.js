import {Group,Mesh,MeshBasicMaterial,RingGeometry,ShaderMaterial} from '../house/vendor.js';
import {ITEMS,trackPosition} from './combat-racing.js';
// Codex references: aegis-weave (silhouette rim), arcane-missile (flight/impact),
// engine/kit.js shockwave (fast expansion, thinning aftermath). Native Three.js only.
export function createCombatVisuals(world,{shape,geo,art}){
 const materials=[],ringGeo=new RingGeometry(.9,1,32),rings=Array.from({length:12},()=>{const material=new MeshBasicMaterial({color:0xffdd75,transparent:true,opacity:0,depthWrite:false,side:2});materials.push(material);const mesh=new Mesh(ringGeo,material);mesh.rotation.x=-Math.PI/2;mesh.visible=false;world.add(mesh);return{mesh,ttl:0,life:.5,range:1};});
 const shieldMaterial=new ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:{value:0}},vertexShader:'varying vec3 n;varying vec3 v;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec3 n;varying vec3 v;uniform float t;void main(){float f=pow(1.-abs(dot(normalize(n),normalize(v))),2.);vec3 c=mix(vec3(.25,.8,1.),vec3(1.,.65,.85),.5+.5*sin(t+gl_FragCoord.y*.025));gl_FragColor=vec4(c,.06+f*.45);}'});materials.push(shieldMaterial);
 const shield=new Mesh(geo.sphere,shieldMaterial);shield.scale.setScalar(1.1);world.add(shield);
 const boxes=Array.from({length:18},()=>{const g=new Group();shape(g,'box',0x9bd9de,0,.55,0,.65,.65,.65);shape(g,'box',0xffe8a4,0,.55,.34,.14,.5,.02);world.add(g);return g;});
 const shots=Array.from({length:18},()=>{const g=new Group();const core=shape(g,'sphere',0xe89d53,0,0,0,.24);core.material=core.material.clone();materials.push(core.material);const wings=[-1,1].map(s=>shape(g,'sphere',0xd8efdb,s*.18,.17,0,.22,.04,.18));g.userData={core,wings};g.visible=false;world.add(g);return g;});
 const traps=Array.from({length:12},()=>{const m=shape(world,'wheel',0xdca43c,0,.08,0,.8,.035,.8);m.visible=false;return m;});let shake=0,emit=0;
 const sweeper=shape(world,'sphere',0xe78467,0,.5,0,.65,.5,.65);const ramps=[];for(const f of [.23,.73]){const p=trackPosition(f*gameTrackLength()),m=shape(world,'box',0xd6ac76,p.x,.08,p.z,4,.18,1.3);m.rotation.y=p.heading;m.rotation.x=.1;ramps.push(m);}
 function gameTrackLength(){return 2*Math.PI*14;}
 function wave(x,z,color,range=1){const r=rings.find(r=>!r.ttl);if(!r)return;r.ttl=r.life;r.range=range;r.mesh.position.set(x,.12,z);r.mesh.material.color.setHex(color);r.mesh.visible=true;}
 function event(e,p,reduced){if(['combatHit','bump','shieldBreak','landing','drift','rocketStart','combatBoost','itemUse'].includes(e.type)){const color=e.kind?ITEMS[e.kind]?.color??0xffd16a:e.type==='combatHit'?0xff805a:0xffd16a;const x=e.x??p.x,z=e.z??p.z;wave(x,z,color,e.kind==='tomato'?3:1);art.burst(x,z,color,reduced?3:18);if(!reduced)shake=Math.max(shake,e.type==='combatHit'?.14:.04);}}
 function update(game,dt,time,reduced){const p=game.position;shield.position.set(p.x,.8+Math.sin(game.jump/.95*Math.PI)*1.4,p.z);shield.visible=game.shield>0;shieldMaterial.uniforms.t.value=time;
  const danger=trackPosition(game.hazardProgress??gameTrackLength()*.68,game.hazardLane??0);sweeper.position.set(danger.x,.5,danger.z);sweeper.rotation.z=time*2;
  boxes.forEach((m,i)=>{const b=game.itemBoxes[i];m.visible=!!b&&!b.taken;if(!m.visible)return;const pos=trackPosition(b.progress,b.lane);m.position.set(pos.x,Math.sin(time*3+i)*.08,pos.z);m.rotation.y=time*.7;});
  shots.forEach((m,i)=>{const s=game.projectiles[i];m.visible=!!s;if(!s)return;const pos=trackPosition(s.progress,s.lane);m.position.set(pos.x,.6,pos.z);m.rotation.y=pos.heading;const tint=ITEMS[s.kind].color;m.userData.core.material.color.setHex(tint);m.userData.wings.forEach((w,j)=>{w.visible=s.kind==='beetle';w.rotation.z=Math.sin(time*35)*.4*(j?1:-1);});});
  traps.forEach((m,i)=>{const t=game.traps[i];m.visible=!!t;if(t){const pos=trackPosition(t.progress,t.lane);m.position.set(pos.x,.09,pos.z);}});
  emit-=dt;const tier=game.config.driftThresholds.reduce((n,t)=>n+(game.driftTime>=t),0);if(tier&&emit<=0&&!reduced){const color=[0x67cfff,0xffa544,0xd994ff][tier-1];for(const side of [-1,1])art.burst(p.x+Math.cos(p.heading)*side*.55,p.z-Math.sin(p.heading)*side*.55,color,2+tier);emit=.09;}
  for(const r of rings)if(r.ttl>0){r.ttl=Math.max(0,r.ttl-dt);const progress=1-r.ttl/r.life;r.mesh.scale.setScalar(.15+(1-Math.pow(1-progress,3))*r.range);r.mesh.material.opacity=.55*(1-progress);r.mesh.visible=r.ttl>0;}
  shake=Math.max(0,shake-dt);return reduced?0:shake;
 }
 return{event,update,reset(){shake=0;for(const r of rings){r.ttl=0;r.mesh.visible=false;}},dispose(){for(const m of [...boxes,...shots,...traps,shield,sweeper,...ramps,...rings.map(r=>r.mesh)])m.removeFromParent();ringGeo.dispose();materials.forEach(m=>m.dispose());}};
}
