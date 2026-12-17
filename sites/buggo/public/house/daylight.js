import { AdditiveBlending, Mesh, PlaneGeometry, ShaderMaterial, CubeTexture, SRGBColorSpace } from "./vendor.js";

// A compact reflection probe painted once. Keep it off the diffuse parts so
// the six game environments remain independent of the exterior lighting.
export function daylightProbe() {
  const faces = Array.from({length:6}, (_, i) => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 128;
    const ctx = canvas.getContext("2d");
    const sky = ctx.createLinearGradient(0,0,0,128);
    for (const [y,color] of [[0,"#7db6ec"],[.47,"#fff8de"],[.51,"#718753"],[.68,"#465731"],[1,"#bc9468"]]) sky.addColorStop(y,color);
    ctx.fillStyle = i===2 ? "#7db6ec" : i===3 ? "#bc9468" : sky;
    ctx.fillRect(0,0,128,128);
    if (i===4 || i===1) {
      ctx.fillStyle="#fffdf0";
      for (const x of [21,53]) for (const y of [10,43]) ctx.fillRect(x,y,29,30);
    }
    return canvas;
  });
  const probe = new CubeTexture(faces);
  probe.colorSpace = SRGBColorSpace;
  probe.needsUpdate = true;
  return probe;
}

// Local translucent light volumes share a plane, with depth testing against
// the actual furniture. No fullscreen blur pass or extra render target.
export function addLightPools(model, graphics) {
  const plane=new PlaneGeometry(1,1);
  const night={value:0};
  const material=(shaft,nightOnly=false)=>new ShaderMaterial({
    uniforms:{night},
    transparent:true, depthWrite:false, blending:AdditiveBlending,
    vertexShader:`varying vec2 st;
      void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 st;
      uniform float night;
      void main(){
        vec2 p=st-.5;
        float a=${shaft?`(1.-smoothstep(.12,.37,abs(p.x+.26*p.y)))*smoothstep(.0,.84,st.y)*(1.-smoothstep(.82,1.,st.y))*.126`:
          `pow(max(0.,1.-length(p)*2.),2.6)*.69`};
        a *= ${shaft?"1.-night":nightOnly?"night*.72":"1.+night*.57"};
        gl_FragColor=vec4(1.,.63-.15*night,.21-.10*night,a);
      }`
  });
  const halo=material(false), beam=material(true), glow=material(false,true);
  function pool(parent,x,y,z,w,h,mat) {
    const light=new Mesh(plane,mat);
    light.position.set(x,y,z);
    light.scale.set(w,h,1);
    parent.add(light);
    return light;
  }
  const porch=model.getObjectByName("welcome-gate-garden");
  const lanterns=[];
  for(const s of [-1,1]){
    lanterns.push(pool(porch,s*1.68,2.38,.65,1.45,1.45,halo));
    pool(porch,s*3.65,2.15,-.17,4.55,4.55,glow);
    pool(porch,s*3.65,5.056,.67,3.54,3.54,glow);
  }
  // Reuse a small emissive panel on the back wall of rooms without a lamp.
  const sconce=new ShaderMaterial({
    uniforms:{night}, transparent:true, depthWrite:false, blending:AdditiveBlending,
    vertexShader:glow.vertexShader,
    fragmentShader:`varying vec2 st;
      uniform float night;
      void main(){
        vec2 p=vec2(st.x-.5,st.y-.68);
        float bulb=1.-smoothstep(.06,.077,length(p*vec2(1.,1.75)));
        float halo=exp(-length(p)*9.);
        float pool=(1.-smoothstep(.06,.63,length(p)))*(1.-smoothstep(.0,.08,p.y))
                   *(1.-smoothstep(.02,.21-p.y*.39,abs(p.x)));
        gl_FragColor=vec4(1.,.55+.37*bulb,.12+.55*bulb,night*min(1.,bulb+halo*.8+pool*.4));
      }`
  });
  for (const [id,x] of [["mouse-smash",.24],["jumping-box",.25],["ant-smash",.85]]) {
    pool(model.getObjectByName("interior-"+id),x,2.31,-2.025,2.42,2.42,sconce);
  }
  for(const [id,x] of [["mouse-smash",-.77],["hungry-gecko",-.26],["ninja-cat",.78],
    ["jumping-box",-1.02],["crazy-fly",.55],["ant-smash",-.83]]){
    const parent=model.getObjectByName("interior-"+id);
    pool(parent,x+.18,1.59,-1.42,2.14,2.64,beam).rotation.x=-.53;
    if(id==="hungry-gecko")pool(parent,1.49,2,-1.17,1.67,1.67,halo);
    if(id==="ninja-cat")pool(parent,1.28,2.34,-.99,1.69,1.69,glow);
    if(id==="crazy-fly")pool(parent,1.32,1.24,-1.56,1.35,1.35,halo);
  }
  return (enabled,amount=0)=>{
    if (amount!==night.value) {
      night.value=amount;
      for (const lamp of lanterns) lamp.scale.set(1.45+amount*1.74,1.45+amount*1.74,1);
    }
    sconce.visible=glow.visible=enabled && amount>0;
    halo.visible=enabled && (graphics.tier>0 || amount>0);
    beam.visible=enabled && graphics.tier===2 && amount<1;
  };
}

export function qualityControl(renderer, sun) {
  const preset = new URLSearchParams(location.search).get("quality");
  const named = ["low","medium","high"].indexOf(preset);
  let tier = named >= 0 ? named : (matchMedia("(pointer: coarse)").matches ? 1 : 2);
  let samples = 0, slow = 0;
  function apply() {
    const size = 512 << tier;
    sun.shadow.mapSize.set(size,size);
    sun.shadow.map?.dispose();
    sun.shadow.map = null;
    renderer.shadowMap.needsUpdate = true;
  }
  apply();
  return {
    get tier(){return tier;},
    get ratio(){return [1,1.5,1.75][tier];},
    sample(ms){
      if(named>=0 || !tier || ms<=0 || ms>500) return false;
      if(ms> (tier===2?24:32)) slow++;
      if(++samples<100) return false;
      const drop = slow>55;
      samples=slow=0;
      if(drop){tier--;apply();}
      return drop;
    }
  };
}
