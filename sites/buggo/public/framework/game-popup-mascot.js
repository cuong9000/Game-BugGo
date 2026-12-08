import {AmbientLight,Color,DirectionalLight,PerspectiveCamera,Scene,SRGBColorSpace,Vector4,WebGLRenderTarget} from '../house/vendor.js';
// Host supplies the existing model, animation and renderer. No new WebGL context.
export function createGamePopupMascot({createActor,updateActor,reduced=()=>false}){
 const size=256,scene=new Scene(),camera=new PerspectiveCamera(34,1,.1,20),viewport=new Vector4(),scissor=new Vector4(),clearColor=new Color();
 scene.add(new AmbientLight(0xffffff,2));const light=new DirectionalLight(0xffefd9,3);light.position.set(-3,5,4);scene.add(light);
 camera.position.set(0,1.65,5.3);camera.lookAt(0,1.16,0);
 const buffer=document.createElement('canvas');buffer.width=buffer.height=size;const bufferContext=buffer.getContext('2d');
 let actor=null,target=null,canvas=null,context=null,pixels=null,frame=null,lastPaint=-Infinity,started=null;
 function close(){target?.dispose();target=null;canvas=null;context=null;pixels=null;frame=null;lastPaint=-Infinity;started=null;}
 return {open(element){close();canvas=element;context=canvas?.getContext('2d');if(!actor){actor=createActor();scene.add(actor.root);actor.root.rotation.y=-.13;}},close,
  update(now,renderer){
   if(!canvas?.isConnected||!renderer||!context||now-lastPaint<(reduced()?1000:1000/24))return;lastPaint=now;started??=now;
   if(!target){target=new WebGLRenderTarget(size,size);target.texture.colorSpace=SRGBColorSpace;pixels=new Uint8Array(size*size*4);frame=bufferContext.createImageData(size,size);}
   updateActor(actor,1/24,(now-started)/1000,reduced());
   const previous=renderer.getRenderTarget(),autoClear=renderer.autoClear,alpha=renderer.getClearAlpha(),scissorTest=renderer.getScissorTest();
   renderer.getViewport(viewport);renderer.getScissor(scissor);renderer.getClearColor(clearColor);
   try{renderer.setRenderTarget(target);renderer.setScissorTest(false);renderer.autoClear=true;renderer.setClearColor(0x000000,0);renderer.render(scene,camera);renderer.readRenderTargetPixels(target,0,0,size,size,pixels);frame.data.set(pixels);bufferContext.putImageData(frame,0,0);context.setTransform(1,0,0,-1,0,size);context.clearRect(0,0,size,size);context.drawImage(buffer,0,0);}
   finally{renderer.setRenderTarget(previous);renderer.setViewport(viewport);renderer.setScissor(scissor);renderer.setScissorTest(scissorTest);renderer.autoClear=autoClear;renderer.setClearColor(clearColor,alpha);}
  },dispose(){close();actor?.dispose?.();scene.clear();actor=null;buffer.width=buffer.height=0;}
 };
}
