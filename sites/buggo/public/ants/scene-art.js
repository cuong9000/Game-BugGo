import {CanvasTexture,Group,Mesh,MeshBasicMaterial,MeshStandardMaterial,RingGeometry,HemisphereLight,SRGBColorSpace} from '../house/vendor.js';

export function createColonyArt(world,{shape,geo,mat,config}){
 const owned=[],textures=[];
 const wood=document.createElement('canvas');wood.width=512;wood.height=512;const ctx=wood.getContext('2d');
 ctx.fillStyle='#c99254';ctx.fillRect(0,0,512,512);
 for(let plank=0;plank<8;plank++){const y=plank*64;ctx.fillStyle=plank%2?'#d6a166':'#ce985d';ctx.fillRect(0,y,512,63);ctx.fillStyle='#92633b';ctx.fillRect(0,y,512,2);
  for(let i=0;i<24;i++){ctx.strokeStyle=i%3?'#b67e4330':'#f7d39b55';ctx.lineWidth=1;ctx.beginPath();for(let x=0;x<=512;x+=16){const yy=y+4+i*2.3+Math.sin(x*.025+i*1.7+plank)*1.6;if(x===0)ctx.moveTo(x,yy);else ctx.lineTo(x,yy);}ctx.stroke();}
  ctx.fillStyle='#a57043';ctx.fillRect((plank%3)*170,y,1,64);
 }
 const texture=new CanvasTexture(wood);texture.colorSpace=SRGBColorSpace;textures.push(texture);
 const floorMaterial=new MeshStandardMaterial({map:texture,color:0xffedcd,roughness:.72});owned.push(floorMaterial);
 const floor=shape(world,'box',0xdca262,0,-.18,0,25,.3,25);floor.material=floorMaterial;
 world.add(new HemisphereLight(0xfff1d3,0x9d765c,.6));
 const shadowMaterial=new MeshBasicMaterial({color:0x5d3825,transparent:true,opacity:.16,depthWrite:false});owned.push(shadowMaterial);
 function shadow(parent,x,z,r=1){const m=new Mesh(geo.disc,shadowMaterial);m.rotation.x=-Math.PI/2;m.position.set(x,.022,z);m.scale.set(r,r*.72,1);parent.add(m);return m;}
 for(const o of config.obstacles){const g=new Group();g.position.set(o.x,0,o.z);world.add(g);shadow(g,.15,.25,o.r*1.12);
  if(o.type==='bottle'){
   shape(g,'cylinder',0x5caaaf,0,1.6,0,o.r*.9,3.2,o.r*.9);
   for(const y of [.12,3.18])shape(g,'cylinder',0xc9d2cd,0,y,0,o.r*.94,.13,o.r*.94);
   shape(g,'cylinder',0xdce1d8,0,3.26,0,o.r*.83,.035,o.r*.83);
   const tab=shape(g,'cylinder',0x829c9b,0,3.3,.12,.24,.045,.38);tab.rotation.y=.3;
   shape(g,'box',0xffe8b8,0,1.5,o.r*.905,o.r*1.2,.28,.025);
  }else{
   const r=o.r*.9;shape(g,'box',0xcf9d61,0,.95,0,r*2,1.9,r*1.7);
   shape(g,'box',0xe1b87e,0,1.92,0,r*2,.06,r*1.7);
   shape(g,'box',0xf2d5a1,0,1.96,0,.32,.025,r*1.72);
   shape(g,'box',0xf2d5a1,0,1.1,r*.86,.32,1.65,.025);
   for(const x of [-.6,.6])shape(g,'box',0x91643b,x*r,.9,r*.87,.24,.09,.025);
  }
 }
 const nest=new Group();nest.position.set(0,0,9);world.add(nest);shadow(nest,0,0,1.8);
 const hole=shape(nest,'disc',0x35241c,0,.035,0,.95,.95,1);hole.rotation.x=-Math.PI/2;
 for(let i=0;i<18;i++){const a=i*Math.PI*2/18,r=1.05+Math.sin(i*2.3)*.1;shape(nest,'sphere',i%3?0xba884d:0xd6a561,Math.cos(a)*r,.2,Math.sin(a)*r,.36,.28,.32);}
 for(let i=0;i<16;i++){const a=i*2.4,r=1.5+(i%3)*.13;shape(nest,'sphere',i%2?0x967a60:0xc7b193,Math.cos(a)*r,.08,Math.sin(a)*r,.1,.09,.13);}
 const ringGeo=new RingGeometry(.95,1,48);owned.push(ringGeo);const glowMaterial=new MeshBasicMaterial({color:0xffdb73,transparent:true,opacity:.35,depthWrite:false,side:2});owned.push(glowMaterial);
 const glow=new Mesh(ringGeo,glowMaterial);glow.rotation.x=-Math.PI/2;glow.position.y=.04;glow.scale.setScalar(1.6);nest.add(glow);
 function foodModel(type){const group=new Group();
  group.userData.halfHeight=[.325,.65,.3,.14,1,.7,.35,1,1][type];
  const body=shape(group,type===0?'box':type===3?'cylinder':'sphere',config.food[type][3],0,0,0);group.userData.body=body;
  if(type===0)body.scale.set(.7,.65,.7);
  else if(type===2){body.scale.set(.48,.3,1.2);body.rotation.z=.2;}
  else if(type===3){body.scale.set(1,.28,1);for(let i=0;i<7;i++){const a=i*2.4;shape(group,'sphere',0x6e422a,Math.cos(a)*.6,.3,Math.sin(a)*.6,.12,.07,.12);}}
  else if(type===1){body.scale.set(.9,.65,.75);for(let i=0;i<4;i++)shape(group,'sphere',0xf4d59b,Math.sin(i*2)*.5,.4,Math.cos(i*2)*.4,.3,.27,.3);}
  else if(type===6){body.visible=false;shape(group,'box',0xf4c27b,0,0,0,1.4,.7,1.2);shape(group,'box',0xffeed5,0,.4,0,1.4,.15,1.2);shape(group,'sphere',0xe97765,0,.6,0,.25);}
  else if(type===5){body.scale.set(.8,.7,.8);for(const s of [-1,1])shape(group,'sphere',0xf1b8e3,s*.95,0,0,.45,.4,.4);}
  return group;
 }
 const chambers=Array.from({length:6},(_,i)=>{const chamber=new Group(),a=i*2.4;chamber.position.set(Math.cos(a)*1.55,0,Math.sin(a)*1.55);nest.add(chamber);shape(chamber,'sphere',0xba884d,0,.15,0,.55,.25,.5);shape(chamber,'box',0xe3bb70,0,.42,0,.5,.06,.35);chamber.visible=false;return chamber;});
 return {floor,shadow,foodModel,update(time,nearNest,delivered=0){glow.material.opacity=.18+(nearNest?.3:0)+Math.sin(time*4)*.06;glow.scale.setScalar(1.6);chambers.forEach((m,i)=>m.visible=delivered>=1+i*2);},dispose(){owned.forEach(r=>r.dispose());textures.forEach(t=>t.dispose());}};
}
