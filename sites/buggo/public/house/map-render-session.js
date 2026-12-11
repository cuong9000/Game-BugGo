import {Color,FogExp2} from './vendor.js';

// A map temporarily borrows the House renderer. Every shared setting is restored.
export function createMapRenderSession({renderer,scene,hemi,sun,fill,rim,focusLight,syncSize,settings={}}){
 const saved={fog:scene.fog,background:scene.background,environment:scene.environment,environmentIntensity:scene.environmentIntensity,pixelRatio:renderer.getPixelRatio(),toneMapping:renderer.toneMapping,exposure:renderer.toneMappingExposure,
  hemiColor:hemi.color.clone(),ground:hemi.groundColor.clone(),hemi:hemi.intensity,sunColor:sun.color.clone(),sun:sun.intensity,
  position:sun.position.clone(),target:sun.target.position.clone(),shadowCamera:sun.shadow.camera.clone(),shadowSize:sun.shadow.mapSize.clone(),shadowIntensity:sun.shadow.intensity,
  fill:fill.intensity,rim:rim.intensity,focus:focusLight.intensity,shadows:renderer.shadowMap.enabled,shadowUpdate:renderer.shadowMap.autoUpdate};
 scene.fog=new FogExp2(settings.fog??0x9bd9db,settings.density??.014);scene.background=new Color(settings.fog??0x9bd9db);
 if(settings.toneMapping!==undefined)renderer.toneMapping=settings.toneMapping;
 if(settings.environment){scene.environment=settings.environment;scene.environmentIntensity=.35;}
 hemi.color.set(settings.hemi??0xe1f5ff);hemi.groundColor.set(settings.ground??0x83ac9a);hemi.intensity=settings.ambient??1.75;
 sun.color.set(settings.sun??0xffe8be);sun.intensity=settings.sunIntensity??2.45;fill.intensity=.40;rim.intensity=.28;focusLight.intensity=0;
 Object.assign(sun.shadow.camera,{left:-13,right:13,top:17,bottom:-17,near:1,far:65});sun.shadow.camera.updateProjectionMatrix();sun.shadow.intensity=.38;
 if(settings.shadowExtent){Object.assign(sun.shadow.camera,{left:-settings.shadowExtent,right:settings.shadowExtent,top:settings.shadowExtent,bottom:-settings.shadowExtent});sun.shadow.camera.updateProjectionMatrix();}
 renderer.toneMappingExposure=settings.exposure??1.05;renderer.shadowMap.autoUpdate=false;
 let disposed=false,lastZ=Infinity,lastShadow=0,lastTier=-1;
 function resizeShadow(size){if(sun.shadow.mapSize.x===size)return;sun.shadow.mapSize.set(size,size);sun.shadow.map?.dispose();sun.shadow.map=null;renderer.shadowMap.needsUpdate=true;}
 return {update(z,tier,now){
   if(disposed)return;
   const cap=[.85,1.15,1.5][tier],budget=Math.sqrt(1_800_000/Math.max(1,renderer.domElement.clientWidth*renderer.domElement.clientHeight));
   const pixelRatio=Math.min(devicePixelRatio||1,cap,budget);
   if(Math.abs(renderer.getPixelRatio()-pixelRatio)>.02)renderer.setPixelRatio(pixelRatio);
   if(tier!==lastTier){renderer.shadowMap.enabled=settings.shadows!==false&&tier>0;if(settings.shadows!==false)resizeShadow(tier===2?1024:512);lastTier=tier;}
   if(Math.abs(z-lastZ)>.25||now-lastShadow>.6){const origin=settings.origin??[0,0,0];sun.position.set(origin[0]-10,origin[1]+17,z+9+origin[2]);sun.target.position.set(origin[0],origin[1],z-6+origin[2]);sun.target.updateMatrixWorld();renderer.shadowMap.needsUpdate=settings.shadows!==false&&tier>0;lastZ=z;lastShadow=now;}
   if(settings.dynamicShadows)renderer.shadowMap.needsUpdate=settings.shadows!==false&&tier>0;
  },stats(){return {calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,geometries:renderer.info.memory.geometries,textures:renderer.info.memory.textures,pixelRatio:renderer.getPixelRatio()};},
  dispose(){
   if(disposed)return;disposed=true;scene.fog=saved.fog;scene.background=saved.background;scene.environment=saved.environment;scene.environmentIntensity=saved.environmentIntensity;
   hemi.color.copy(saved.hemiColor);hemi.groundColor.copy(saved.ground);hemi.intensity=saved.hemi;sun.color.copy(saved.sunColor);sun.intensity=saved.sun;
   sun.position.copy(saved.position);sun.target.position.copy(saved.target);sun.target.updateMatrixWorld();sun.shadow.camera.copy(saved.shadowCamera);sun.shadow.mapSize.copy(saved.shadowSize);sun.shadow.intensity=saved.shadowIntensity;
   // A differently sized map shadow texture must not be reused for the House.
   if(settings.shadows!==false){sun.shadow.map?.dispose();sun.shadow.map=null;}
   fill.intensity=saved.fill;rim.intensity=saved.rim;focusLight.intensity=saved.focus;
   renderer.shadowMap.enabled=saved.shadows;renderer.shadowMap.autoUpdate=saved.shadowUpdate;renderer.shadowMap.needsUpdate=true;renderer.toneMappingExposure=saved.exposure;
   renderer.toneMapping=saved.toneMapping;renderer.setPixelRatio(saved.pixelRatio);syncSize();
  }
 };
}
