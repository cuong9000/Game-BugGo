import {Color,Mesh,PlaneGeometry,ShaderMaterial,Vector3} from '../house/vendor.js';

export function createMapOcean(root){
 const geometry=new PlaneGeometry(220,220,24,48);geometry.rotateX(-Math.PI/2);
 const shores=Array.from({length:8},()=>new Vector3(0,0,0));
 const uniforms={uTime:{value:0},uXScale:{value:1},uDetail:{value:1},uShores:{value:shores},uDeep:{value:new Color(0x168fa8)},uShallow:{value:new Color(0x77e7d5)}};
 const material=new ShaderMaterial({uniforms,transparent:true,depthWrite:false,
  vertexShader:`uniform float uTime; varying vec3 vWorld; varying float vDepth;
   void main(){vec3 p=position;vec4 world=modelMatrix*vec4(p,1.);p.y+=sin(world.x*.8+uTime*.55)*cos(world.z*.45-uTime*.4)*.018;
   world=modelMatrix*vec4(p,1.);vWorld=world.xyz;vec4 view=viewMatrix*world;vDepth=-view.z;gl_Position=projectionMatrix*view;}`,
  fragmentShader:`uniform float uTime;uniform float uXScale;uniform float uDetail;uniform vec3 uDeep;uniform vec3 uShallow;uniform vec3 uShores[8];varying vec3 vWorld;varying float vDepth;
   void main(){vec2 p=vec2(vWorld.x/uXScale,vWorld.z);float channel=1.-smoothstep(2.5,6.4,abs(p.x-sin(p.y*.14)*1.1));float shore=0.;float foam=0.;
    for(int i=0;i<8;i++){if(uDetail<.5&&i>=4)break;if(uShores[i].z>.01){float d=length(p-uShores[i].xy)/uShores[i].z;shore=max(shore,1.-smoothstep(.45,1.75,d));
     float rings=(.5+.5*sin(d*24.-uTime*1.6));foam=max(foam,rings*pow(max(0.,1.-abs(d-.93)*3.8),2.));}}
    float swell=sin(p.x*.75+uTime*.35)*sin(p.y*.42-uTime*.22);vec3 color=mix(uDeep,uShallow,clamp(channel*.58+shore*.58+swell*.025,0.,1.));
    if(uDetail>.5){vec2 q=p*.85+vec2(sin(p.y*1.3+uTime*.18),cos(p.x*1.1-uTime*.14))*.35;
    float cells=abs(sin(q.x*2.8+sin(q.y*1.9+uTime*.2)))*abs(sin(q.y*2.6+sin(q.x*1.8-uTime*.16)));
    float caustic=pow(1.-cells,16.)*(channel+shore)*.055*uDetail;
    float sunTrack=exp(-pow((p.x+2.5+sin(p.y*.12)*2.)/6.,2.));
    float glint=pow(max(0.,sin(q.x*4.+sin(q.y*1.4+uTime*.3))*cos(q.y*5.+sin(q.x*2.-uTime*.2))),22.)*.14*sunTrack*uDetail;
    color+=vec3(.58,.85,.70)*caustic+vec3(.8,.9,.72)*glint;}
    color=mix(color,vec3(.88,1.,.94),foam*.30);float haze=1.-exp(-vDepth*vDepth*.00012);color=mix(color,vec3(.55,.84,.84),haze*.70);
    gl_FragColor=vec4(color,mix(.90,.96,1.-channel));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 });
 const mesh=new Mesh(geometry,material);mesh.position.y=-.08;mesh.renderOrder=1;mesh.receiveShadow=false;root.add(mesh);
 return {update(z,time,islands,tier,reduced){mesh.position.z=z-25;uniforms.uXScale.value=root.scale.x||1;uniforms.uTime.value=reduced?0:time;uniforms.uDetail.value=tier===0?.35:1;
   const nearest=[...islands].sort((a,b)=>Math.abs(a.z-z)-Math.abs(b.z-z));for(let i=0;i<8;i++){const island=nearest[i];shores[i].set(island?.x??0,island?.z??0,island?.radius??0);}},
  dispose(){geometry.dispose();material.dispose();mesh.removeFromParent();}};
}
