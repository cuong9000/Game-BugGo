import {Group, Mesh, CylinderGeometry, BoxGeometry, SphereGeometry, MeshStandardMaterial, Vector3} from '../house/vendor.js';
import {icon} from '../ui.js';

const palettes = [
  [0xb6d889,0x499867,0xffd589], [0xa4bcaa,0xb45a76,0xffe4b0],
  [0xd2ad82,0x996947,0xe9c17f], [0x979bb7,0x787494,0xbbc8de],
  [0xe1c881,0xbf9955,0xffdf82]
];
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const pathX=id=>Math.sin((id-1)*1.03)*2.65;
const pathZ=id=>-(id-1)*1.45;
const mixColor=(a,b,t)=>{
  const channel=shift=>Math.round(((a>>shift)&255)*(1-t)+((b>>shift)&255)*t);
  return (channel(16)<<16)|(channel(8)<<8)|channel(0);
};

export function adventureMap(panel, spider, progress, options, select) {
  const group=new Group(), token=spider.clone(), chunks=new Map(), materials=new Map();
  group.add(token);
  const geo={stone:new CylinderGeometry(1,1.06,1,16), rock:new SphereGeometry(1,8,5), box:new BoxGeometry(1,1,1), cone:new CylinderGeometry(.12,1,1,7)};
  function mesh(parent,type,color,x,y,z,w,h,d){
    if(!materials.has(color)) materials.set(color,new MeshStandardMaterial({color,roughness:.92}));
    const obj=new Mesh(geo[type],materials.get(color));
    obj.position.set(x,y,z);obj.scale.set(w,h,d);parent.add(obj);return obj;
  }
  function mushroom(root,x,z,size,cap){
    mesh(root,'stone',0xe9d6aa,x,.25*size,z,.15*size,.50*size,.15*size);
    mesh(root,'rock',cap,x,.55*size,z,.48*size,.20*size,.46*size);
    for(const offset of [-.22,.19])mesh(root,'rock',0xffe9c1,x+offset*size,.79*size,z+.11*size,.055*size,.025*size,.055*size);
  }
  function web(root,x,z){
    // A flat radial web stays below the selectable level markers.
    const strand=(ax,az,bx,bz)=>{
      const dx=bx-ax,dz=bz-az;
      mesh(root,'box',0xded9d4,x+(ax+bx)/2,.025,z+(az+bz)/2,Math.hypot(dx,dz),.012,.012).rotation.y=-Math.atan2(dz,dx);
    };
    for(let i=0;i<8;i++){
      const angle=i*Math.PI/4,next=(i+1)*Math.PI/4;
      strand(0,0,Math.cos(angle)*.43,Math.sin(angle)*.43);
      for(const radius of [.24,.43])strand(Math.cos(angle)*radius,Math.sin(angle)*radius,Math.cos(next)*radius,Math.sin(next)*radius);
    }
  }
  function decorate(root,section,i,edge,z,leaf,light){
    const x=edge,opposite=-edge,shift=(i%3)*.18;
    if(section===0){
      mesh(root,'stone',0xb58657,x,.31,z,.13,.64,.13);
      mesh(root,'cone',leaf,x,.80,z,.62,1.00,.62);
      for(const side of [-1,1]){
        mesh(root,'rock',0x5cab69,x+side*.72,.03,z+shift,.34,.08,.27);
        mesh(root,'rock',side<0?0xffd998:0xffa8b2,x+side*.72,.13,z+shift,.075,.06,.075);
      }
    }else if(section===1){
      mesh(root,'stone',0x719578,x,.005,z,1.45,.025,1.12);
      mushroom(root,x-.24,z,1.20,i%2?0xc9647a:0xa14c73);
      mushroom(root,x+.54,z+.35,.66,0xe1a273);
      if(i%2===0)mushroom(root,opposite,z-.25,.72,0x9e6dba);
    }else if(section===2){
      for(let p=0;p<3;p++)mesh(root,'box',p%2?0xb88a5e:0xc69b70,opposite*.75,-.042,z+(p-1)*.37,2.55,.035,.31);
      const crate=mesh(root,'box',leaf,x,.37,z,.78,.74,.76);
      mesh(crate,'box',light,0,0,.51,.12,1.16,.05).rotation.z=.78;
      if(i%2===0){
        mesh(root,'stone',0x85654f,x-.78,.28,z+.30,.25,.56,.25);
        mesh(root,'stone',0xcda46f,x-.78,.58,z+.30,.25,.06,.25);
      }
    }else if(section===3){
      mesh(root,'rock',0x747c9a,x,.05,z,1.1,.14,.85);
      mesh(root,'cone',leaf,x-.30,.47,z,.33,.95,.33);
      mesh(root,'cone',0xa2a5c7,x+.30,.35,z+.24,.20,.72,.20);
      if(i%2===0)web(root,opposite*.92,z+.10);
      if(i%3===0)mesh(root,'cone',0x9bc8d3,x+.76,.24,z-.37,.14,.50,.14);
    }else{
      mesh(root,'rock',0xc39d58,x,.04,z,1.0,.13,.82);
      mesh(root,'cone',0xb98445,x,.38,z,.53,.68,.53);
      mesh(root,'rock',0xf5d982,x,.73,z,.16,.10,.16);
      for(const side of [-1,1]){
        mesh(root,'cone',leaf,x+side*.76,.31,z+side*.22,.18,.63,.18);
        mesh(root,'rock',side<0?0xffbb6b:0xf5dc88,x+side*.76,.67,z+side*.22,.11,.09,.11);
      }
      if(i%2===0)mesh(root,'rock',0xf0e6b9,opposite,.09,z,.30,.22,.27);
    }
  }
  panel.innerHTML='<div class="trail-caption"><b></b><small></small></div><div class="trail-labels"></div><div class="trail-tools"><button type="button" data-trail-back aria-label="Về ngôi nhà">'+icon('home')+'</button><button type="button" data-trail-current aria-label="Đến màn hiện tại">'+icon('map')+'</button><button type="button" data-trail-sound aria-label="Âm thanh">'+icon('sound')+'</button></div>';
  const labels=panel.querySelector('.trail-labels'), caption=panel.querySelector('b');
  let center=5,target=5,walker=1,from=1,to=1,walk=1,zoom=0,pending=0,velocity=0,drag=null,ignoreClick=false;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const focus=id=>clamp(id,4.5,46.5);
  panel.querySelector('[data-trail-back]').onclick=()=>options.onBack?.();
  panel.querySelector('[data-trail-current]').onclick=()=>{target=focus(progress.unlocked);velocity=0;};
  const sound=panel.querySelector('[data-trail-sound]');
  const sharedSound=()=>panel.closest('.hub-stage')?.querySelector('[data-hud=sound]');
  sound.onclick=()=>{sharedSound()?.click();sound.setAttribute('aria-label',sharedSound()?.getAttribute('aria-label')||'Âm thanh');};
  panel.addEventListener('wheel',e=>{e.preventDefault();if(!pending){walk=1;velocity=0;target=focus(target-e.deltaY*.014);}}, {...options,passive:false});
  panel.addEventListener('pointerdown',e=>{if(pending||e.target.closest('.trail-tools'))return;drag={id:e.pointerId,y:e.clientY,start:e.clientY};velocity=0;ignoreClick=false;},options);
  panel.addEventListener('pointermove',e=>{if(drag?.id!==e.pointerId)return;if(Math.abs(e.clientY-drag.start)>5){ignoreClick=true;panel.setPointerCapture(e.pointerId);}if(ignoreClick){walk=1;const diff=(e.clientY-drag.y)*10/panel.clientHeight;target=focus(target+diff);velocity=clamp(diff*24,-8,8);}drag.y=e.clientY;},options);
  for(const event of ['pointerup','pointercancel','lostpointercapture'])panel.addEventListener(event,()=>{drag=null;},options);
  function makeChunk(section){
    const root=new Group(),buttons=[],[earth,leaf,light]=palettes[section];
    group.add(root);
    const floaters=[];
    for(let i=0;i<10;i++){
      const id=section*10+i+1,x=pathX(id),z=pathZ(id),special=id%10===0;
      // Each strip owns its colour; recolouring one shared base changed the whole world.
      const ground=section&&i<3?mixColor(palettes[section-1][0],earth,(i+1)/3):earth;
      mesh(root,'box',ground,0,-.45,z,60,.7,1.51);
      if(section===2){
        // Broad floorboards make the warehouse read as an interior from above.
        for(const offset of [-.38,.38])mesh(root,'box',offset<0?0xc59869:0xd2a575,0,-.088,z+offset,60,.018,.69);
        if(i%2===0)for(const post of [-6.7,6.7])mesh(root,'box',0x8b674b,post,.39,z,.24,.98,.24);
      }
      if(id<50)for(let n=0;n<4;n++){
        const a=id+n/4,b=a+.25,dx=pathX(b)-pathX(a),dz=pathZ(b)-pathZ(a);
        const road=mesh(root,'box',0xf1d7a4,(pathX(a)+pathX(b))/2,-.054,(pathZ(a)+pathZ(b))/2,.70,.10,Math.hypot(dx,dz)+.14);road.rotation.y=Math.atan2(dx,dz);
      }
      const size=special?.63:.51,color=id<progress.unlocked||progress.best[id-1]>0?0x63be80:id===progress.unlocked?0xffbb49:0xa9ada6;
      mesh(root,'rock',0x928e74,x+.07,.005,z+.07,size*1.12,.025,size*1.05);
      mesh(root,'stone',special?light:0xc0a57e,x,.08,z,size,.20,size);
      mesh(root,'stone',color,x,.21,z,size*.96,.14,size*.96);
      const side=i%2?1:-1,edge=side*(4.2+(i%3)*.6);
      decorate(root,section,i,edge,z,leaf,light);
      if(i===4||i===8){const bug=mesh(root,'rock',0xc94c42,-edge,.65,z,.20,.17,.23);mesh(bug,'rock',0x493a32,0,.1,.8,.63,.68,.5);floaters.push(bug);}
      if(special)for(const s of [-1,1])mesh(root,'cone',light,x+s*.78,.48,z-.35,.22,id===50?1.8:.9,.22);
      const btn=document.createElement('button');btn.type='button';btn.dataset.spiderLevel=id;btn.disabled=id>progress.unlocked;
      btn.className='trail-node';btn.setAttribute('aria-label','Màn '+id+(btn.disabled?', chưa mở khóa':''));
      btn.innerHTML='<b>'+id+'</b><small>'+(btn.disabled?icon('lock',11):'★'.repeat(progress.stars[id-1]||0))+'</small>';
      btn.onclick=e=>{e.stopPropagation();if((!ignoreClick||e.detail===0)&&!pending&&!btn.disabled){pending=id;zoom=0;target=focus(id);}ignoreClick=false;};
      labels.append(btn);buttons.push({btn,x,z});
    }
    chunks.set(section,{root,buttons,floaters});
  }
  function remove(section){const c=chunks.get(section);group.remove(c.root);for(const {btn} of c.buttons)btn.remove();chunks.delete(section);}
  function open(previous){
    for(const section of chunks.keys())remove(section);
    to=progress.unlocked;from=previous??to;walk=from===to||reduced.matches?1:0;walker=from;
    target=center=focus(from);pending=velocity=0;drag=null;ignoreClick=false;
    panel.querySelector('small').textContent='★ '+progress.stars.reduce((a,b)=>a+b,0)+' · '+(progress.unlocked-1+(progress.best[49]>0?1:0))+'/50';
  }
  const vec=new Vector3();
  function frame(dt,time,camera,canvas){
    if(walk<1){walk=Math.min(1,walk+dt*.8);target=focus(from+(to-from)*walk);}
    walker=from+(to-from)*walk;
    if(!drag&&!pending){target=focus(target+velocity*dt);velocity*=Math.exp(-8*dt);}
    center+=(target-center)*(1-Math.exp(-12*dt));
    const section=clamp(Math.floor((center-1)/10),0,4);
    for(let k=Math.max(0,section-1);k<=Math.min(4,section+1);k++)if(!chunks.has(k))makeChunk(k);
    for(const k of chunks.keys())if(Math.abs(k-section)>1)remove(k);
    caption.textContent=['Khu vườn xanh','Rừng nấm','Nhà kho bỏ hoang','Hang động tơ nhện','Vương quốc côn trùng'][section];
    const w=canvas.clientWidth,h=canvas.clientHeight,aspect=w/h;
    group.scale.x=Math.min(1,aspect*.99);
    const z=pathZ(center),scale=1-zoom*.09;
    camera.position.set(0,11.8*scale,z+5.5*scale);camera.lookAt(0,0,z);camera.fov=49;camera.far=175;camera.updateProjectionMatrix();camera.updateMatrixWorld();
    for(const c of chunks.values()){
      for(const b of c.buttons){
        vec.set(b.x*group.scale.x,.31,b.z).project(camera);
        b.btn.hidden=Math.abs(vec.y)>1.05;
        if(!b.btn.hidden)b.btn.style.transform='translate('+((vec.x+1)*w/2)+'px,'+((1-vec.y)*h/2)+'px) translate(-50%,-50%)';
      }
      for(const bug of c.floaters)if(Math.abs(bug.position.z-z)<9)bug.position.y=.55+.13*Math.sin(time*2+bug.position.z);
    }
    token.position.set(pathX(walker)-.73,.37+(reduced.matches?0:.055*Math.sin(time*4)),pathZ(walker));token.scale.setScalar(.75);token.rotation.x=-.43;
    if(pending){zoom=Math.min(1,zoom+dt*4);if(zoom===1||reduced.matches){const id=pending;pending=0;zoom=0;select(id);}}
  }
  return {group,open,frame,dispose(){for(const k of chunks.keys())remove(k);Object.values(geo).forEach(g=>g.dispose());materials.forEach(m=>m.dispose());}};
}
