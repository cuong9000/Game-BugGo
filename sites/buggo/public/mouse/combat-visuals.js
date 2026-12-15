import {Group,Mesh,MeshBasicMaterial,RingGeometry,ShaderMaterial,Shape,ExtrudeGeometry,TubeGeometry,CatmullRomCurve3,Vector3} from '../house/vendor.js';
import {batchPaintedParts} from './house-driver.js';
import {RACE_ASSIST} from './race-accessibility.js';
import {ITEMS,trackPosition} from './combat-racing.js';
// Codex references: aegis-weave (silhouette rim), arcane-missile (flight/impact),
// engine/kit.js shockwave (fast expansion, thinning aftermath). Native Three.js only.
export function createCombatVisuals(world,{shape,geo,art,kart}){
 const materials=[],ringGeo=new RingGeometry(.9,1,32),rings=Array.from({length:12},()=>{const material=new MeshBasicMaterial({color:0xffdd75,transparent:true,opacity:0,depthWrite:false,side:2});materials.push(material);const mesh=new Mesh(ringGeo,material);mesh.rotation.x=-Math.PI/2;mesh.visible=false;world.add(mesh);return{mesh,ttl:0,life:.5,range:1};});
 const shieldMaterial=new ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:{value:0}},vertexShader:'varying vec3 n;varying vec3 v;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec3 n;varying vec3 v;uniform float t;void main(){float f=pow(1.-abs(dot(normalize(n),normalize(v))),2.);vec3 c=mix(vec3(.25,.8,1.),vec3(1.,.65,.85),.5+.5*sin(t+gl_FragCoord.y*.025));gl_FragColor=vec4(c,.06+f*.45);}'});materials.push(shieldMaterial);
 const shield=new Mesh(geo.sphere,shieldMaterial);shield.scale.setScalar(1.1);world.add(shield);
 const boxShape=new Shape();boxShape.moveTo(-.24,-.3);boxShape.lineTo(.24,-.3);boxShape.quadraticCurveTo(.32,-.3,.32,-.22);boxShape.lineTo(.32,.22);boxShape.quadraticCurveTo(.32,.3,.24,.3);boxShape.lineTo(-.24,.3);boxShape.quadraticCurveTo(-.32,.3,-.32,.22);boxShape.lineTo(-.32,-.22);boxShape.quadraticCurveTo(-.32,-.3,-.24,-.3);
 const boxGeo=new ExtrudeGeometry(boxShape,{depth:.42,bevelEnabled:true,bevelSize:.07,bevelThickness:.07,bevelSegments:1,curveSegments:3,steps:1});boxGeo.translate(0,0,-.21);const questionGeo=new TubeGeometry(new CatmullRomCurve3([[-.09,.12,.32],[0,.18,.32],[.1,.13,.32],[.08,.03,.32],[0,-.02,.32],[0,-.08,.32]].map(v=>new Vector3(...v))),12,.025,6,false);
 const boxMaterial=new MeshBasicMaterial({color:0x22cdff,transparent:true,opacity:.87,depthWrite:false}),questionMaterial=new MeshBasicMaterial({color:0xfff9c1,toneMapped:false});materials.push(boxMaterial,questionMaterial);
 const boxes=Array.from({length:18},()=>{const g=new Group(),body=new Mesh(boxGeo,boxMaterial);body.position.y=.6;g.add(body);const question=new Mesh(questionGeo,questionMaterial);question.position.y=.6;g.add(question);shape(g,'sphere',0xffe499,0,.43,.32,.035);art.shadow(g,.45);world.add(g);return g;});
 const trailMaterial=new MeshBasicMaterial({color:0x81715f,transparent:true,opacity:.22,depthWrite:false});materials.push(trailMaterial);const trails=Array.from({length:36},()=>{const m=new Mesh(geo.box,trailMaterial);m.visible=false;world.add(m);return{m,ttl:0};});
 const flames=[],flameMaterial=new ShaderMaterial({transparent:true,depthWrite:false,uniforms:{time:{value:0}},vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 p;uniform float time;void main(){float a=(1.-abs(p.x))*(.75+.2*sin(p.z*14.+time*30.));gl_FragColor=vec4(mix(vec3(1.,.36,.12),vec3(1.,.94,.6),clamp(p.z*.5+.5,0.,1.)),a*.85);}'});materials.push(flameMaterial);
 if(kart)for(const side of [-1,1]){const m=new Mesh(geo.sphere,flameMaterial);m.position.set(side*.45,.48,-1.5);kart.chassis.add(m);flames.push(m);}
 const attach=new Vector3();let trailClock=0;
 const shots=Array.from({length:18},()=>{const g=new Group();const core=shape(g,'sphere',0xe89d53,0,0,0,.24);core.material=core.material.clone();materials.push(core.material);const wings=[-1,1].map(s=>shape(g,'sphere',0xd8efdb,s*.18,.17,0,.22,.04,.18));g.userData={core,wings};g.visible=false;world.add(g);return g;});
 const traps=Array.from({length:12},()=>{const m=shape(world,'wheel',0xdca43c,0,.08,0,.8,.035,.8);m.visible=false;return m;});let shake=0,emit=0;
 const sweepers=Array.from({length:2},()=>shape(world,'sphere',0xe78467,0,.5,0,.65,.5,.65));const ramps=[];for(const f of [.23,.73]){const p=trackPosition(f*gameTrackLength()),m=shape(world,'box',0xd6ac76,p.x,.08,p.z,4,.18,1.3);m.rotation.y=p.heading;m.rotation.x=.1;ramps.push(m);}
 function gameTrackLength(){return 2*Math.PI*14;}
 // The chasing tabby is seen mostly from behind. Keep the lane marker and the driver unobstructed.
 const cat=new Group(),coat=new Group(),tail=new Group(),paws=[];
 world.add(cat);cat.add(coat);coat.add(tail);cat.scale.setScalar(.69);tail.position.set(0,1.02,-1.56);
 const fur=0xf58a31,brown=0x81302a;
 shape(coat,'sphere',fur,0,1,-.59,.91,.81,1.31);
 shape(coat,'sphere',fur,0,1.65,.58,1.06,.96,.91);
 shape(coat,'wheel',0xd41932,0,1.22,.25,1.02,.21,.87);
 shape(coat,'sphere',0xffbd2d,0,1.17,-.638,.14);
 for(const s of [-1,1]){
  const ear=shape(coat,'cheese',brown,s*.73,2.39,.55,1.55,1.67,1.4);
  ear.rotation.set(Math.PI/2,s*.24,0);
  shape(coat,'sphere',0xfff1b3,s*.405,1.84,1.3,.278,.31,.132);
  shape(coat,'sphere',0x28213e,s*.405,1.85,1.415,.088,.211,.051);
  shape(coat,'sphere',0xffdeb0,s*.2,1.44,1.407,.28,.21,.12);
  for(const z of [-1.13,.55]){
   const paw=new Group();paw.position.set(s*.56,.83,z);coat.add(paw);
   shape(paw,'sphere',fur,0,-.24,0,.32,.475,.34);
   shape(paw,'sphere',0xffdcac,0,-.6,.08,.275,.215,.36);paws.push(paw);
  }
  for(let j=0;j<3;j++){
   const stripe=shape(coat,'sphere',brown,s*.625,1.22,-.12-j*.53,.32,.48,.09);
   stripe.rotation.z=s*.72;
  }
 }
 for(let i=-1;i<=1;i++)shape(coat,'sphere',brown,i*.29,2.24,.155,.12,.361,.315).rotation.x=.63;
 shape(coat,'sphere',0x52233a,0,1.54,1.55,.15,.1,.07);
 for(let j=0;j<8;j++)shape(tail,'sphere',j===7?0xffdb9c:j%3===1?brown:fur,
  .19*j,.18*j+.115*Math.sin(j*.8),-.44*Math.sin(j*.33),.193,.205,.191);
 const coatFinishes=new Map(),coatShapes=new Map();
 const keep=(key,make)=>{if(!coatShapes.has(key))coatShapes.set(key,make());return coatShapes.get(key);};
 for(const [joint,key] of [[coat,'coat'],[tail,'tail'],...paws.map(p=>[p,'paw'])]){
  batchPaintedParts(joint,keep,coatFinishes,key,.59);
 }
 materials.push(...coatFinishes.values(),...coatShapes.values());
 art.shadow(cat,1.18);
 function chase(game,time,reduced){
  const cue=game.cat,t=reduced?0:time,charge=Math.min(1,cue.age/RACE_ASSIST.catWarning);
  const pos=trackPosition(game.progress-6.15+charge*1.35,cue.lane);
  cat.position.set(pos.x,pos.y+.113,pos.z);cat.rotation.y=pos.heading;
  // Crouch before the pounce to keep the player visible from the rear camera.
  coat.scale.y=.76+charge*.14;
  coat.position.y=Math.abs(Math.sin(t*12))*.105;
  tail.rotation.z=.19*Math.sin(t*5);
  for(let j=0;j<paws.length;j++)paws[j].rotation.x=Math.sin(t*12)*(j===0||j===3?1:-1)*.58;
  const ahead=trackPosition(game.progress+3,cue.lane);
  catWarning.position.set(ahead.x,ahead.y+.15,ahead.z);
  catWarning.scale.setScalar(.92-.23*charge);
 }
 const catWarning=new Mesh(ringGeo,new MeshBasicMaterial({color:0xff4511,transparent:true,opacity:.94,toneMapped:false,side:2,depthWrite:false}));materials.push(catWarning.material);catWarning.rotation.x=-Math.PI/2;world.add(catWarning);
 function wave(x,z,color,range=1){const r=rings.find(r=>!r.ttl);if(!r)return;r.ttl=r.life;r.range=range;r.mesh.position.set(x,.12,z);r.mesh.material.color.setHex(color);r.mesh.visible=true;}
 function event(e,p,reduced){if(['combatHit','bump','shieldBreak','landing','drift','rocketStart','combatBoost','itemUse','itemPickup','finish'].includes(e.type)){const color=e.kind?ITEMS[e.kind]?.color??0xffd16a:e.type==='combatHit'?0xff805a:0xffd16a;const x=e.x??p.x,z=e.z??p.z;wave(x,z,color,e.kind==='tomato'?3:1);art.burst(x,z,color,reduced?3:e.type==='finish'?70:18);if(!reduced)shake=Math.max(shake,e.type==='combatHit'?.14:.04);}}
 function update(game,dt,time,reduced){const p=game.position;shield.position.set(p.x,.8+Math.sin(game.jump/.95*Math.PI)*1.4,p.z);shield.visible=game.shield>0;shieldMaterial.uniforms.t.value=time;
  const nearby=(game.hazardSchedule??[]).filter(p=>p-game.progress>=-24&&p-game.progress<=48);for(let i=0;i<sweepers.length;i++){const m=sweepers[i];m.visible=game.lap>=2&&nearby[i]!==undefined;if(m.visible){const danger=trackPosition(nearby[i],game.hazardLane??0);m.position.set(danger.x,danger.y+.5,danger.z);m.rotation.z=time*2;}}
  cat.visible=!!game.cat;catWarning.visible=!!game.cat;if(game.cat)chase(game,time,reduced);
  boxes.forEach((m,i)=>{const b=game.itemBoxes[i];m.visible=game.state!=='ready'&&!!b&&!b.taken&&b.progress>game.progress-2&&b.progress<game.progress+gameTrackLength()*.6;if(!m.visible)return;const pos=trackPosition(b.progress,b.lane);m.position.set(pos.x,pos.y+.11+Math.sin(time*3+i)*.08,pos.z);m.rotation.y=pos.heading+Math.PI+(reduced?0:Math.sin(time*2+i)*.44);});
  shots.forEach((m,i)=>{const s=game.projectiles[i];m.visible=!!s;if(!s)return;const pos=trackPosition(s.progress,s.lane);m.position.set(pos.x,.6,pos.z);m.rotation.y=pos.heading;const tint=ITEMS[s.kind].color;m.userData.core.material.color.setHex(tint);m.userData.wings.forEach((w,j)=>{w.visible=s.kind==='beetle';w.rotation.z=Math.sin(time*35)*.4*(j?1:-1);});});
  traps.forEach((m,i)=>{const t=game.traps[i];m.visible=!!t;if(t){const pos=trackPosition(t.progress,t.lane);m.position.set(pos.x,.09,pos.z);}});
  emit-=dt;const tier=game.config.driftThresholds.reduce((n,t)=>n+(game.driftTime>=t),0);if(tier&&emit<=0&&!reduced){const color=[0x67cfff,0xffa544,0xd994ff][tier-1];for(const side of [-1,1])art.burst(p.x+Math.cos(p.heading)*side*.55,p.z-Math.sin(p.heading)*side*.55,color,2+tier);emit=.09;}
  flameMaterial.uniforms.time.value=time;for(const m of flames){m.visible=game.state==='playing'&&game.nitroTime>0;m.scale.set(.11,.11,(reduced?.4:.65+Math.sin(time*24)*.09));}
  trailClock-=dt;if(kart&&game.state==='playing'&&game.driftTime>0&&trailClock<=0&&!reduced){kart.group.updateWorldMatrix(true,true);for(const name of ['RearLeftWheelFX','RearRightWheelFX']){const trail=trails.find(t=>t.ttl===0);if(!trail)break;kart.attachments[name].getWorldPosition(attach);world.worldToLocal(attach);trail.m.position.set(attach.x,.115,attach.z);trail.m.rotation.y=kart.group.rotation.y;trail.m.scale.set(.14,.008,.6);trail.m.visible=true;trail.ttl=1.1;}trailClock=.06;}
  for(const t of trails)if(t.ttl>0){t.ttl=Math.max(0,t.ttl-dt);t.m.scale.x=.14*t.ttl/1.1;t.m.visible=t.ttl>0;}
  for(const r of rings)if(r.ttl>0){r.ttl=Math.max(0,r.ttl-dt);const progress=1-r.ttl/r.life;r.mesh.scale.setScalar(.15+(1-Math.pow(1-progress,3))*r.range);r.mesh.material.opacity=.55*(1-progress);r.mesh.visible=r.ttl>0;}
  shake=Math.max(0,shake-dt);return reduced?0:shake;
 }
 return{event,update,reset(){shake=0;for(const m of sweepers)m.visible=false;cat.visible=false;catWarning.visible=false;for(const r of rings){r.ttl=0;r.mesh.visible=false;}for(const t of trails){t.ttl=0;t.m.visible=false;}},dispose(){for(const m of [...boxes,...shots,...traps,...flames,...trails.map(t=>t.m),shield,...sweepers,cat,catWarning,...ramps,...rings.map(r=>r.mesh)])m.removeFromParent();ringGeo.dispose();boxGeo.dispose();questionGeo.dispose();materials.forEach(m=>m.dispose());}};
}
