import {mkdir,writeFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';

const {chromium}=await import(process.env.PLAYWRIGHT_PATH?pathToFileURL(process.env.PLAYWRIGHT_PATH):'../.taste-skill/playwright-core/index.mjs');
const directory='public/assets/home-defender/pets';
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage();
 await page.route('**/api/**',route=>route.fulfill({json:{user:null,googleEnabled:false,entries:[]}}));
 await page.goto(process.env.BUGGO_URL??'http://127.0.0.1:4173/',{waitUntil:'networkidle'});
 const icons=await page.evaluate(async()=>{
  const {Box3,DirectionalLight,HemisphereLight,PerspectiveCamera,Scene,Vector3,WebGLRenderer,SRGBColorSpace}=await import('/house/vendor.js');
  const {createRaidGecko}=await import('/home-defender/raid-gecko.js');
  const renderer=new WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});
  renderer.setSize(512,512);renderer.setClearColor(0,0);renderer.outputColorSpace=SRGBColorSpace;
  const icon=document.createElement('canvas');icon.width=icon.height=256;
  const ctx=icon.getContext('2d');ctx.imageSmoothingQuality='high';
  const scene=new Scene(),camera=new PerspectiveCamera(19,1,.1,40);
  scene.add(new HemisphereLight(0xfff9ef,0x9d9ccc,1.35));
  function light(color,strength,x,y,z){
   const source=new DirectionalLight(color,strength);source.position.set(x,y,z);scene.add(source);
  }
  light(0xfff3da,2.52,-3,5,4);light(0xa8e6ff,2.95,3,3,-4);light(0xb2cfff,.63,3,1,4);
  const rig=createRaidGecko({portrait:true}),model=rig.root,output=[];
  scene.add(model);model.getObjectByName('contact').visible=false;
  const v=new Vector3();
  for(let level=1;level<=4;level++){
   rig.reset();
   rig.update({owned:true,level,x:0,z:0},{x:5,z:0},0,0,true);
   // A three-quarter stance keeps both eyes, the front paw and the crest visible at HUD size.
   model.getObjectByName('head').rotation.set(-.46,.105,0);
   model.getObjectByName('jaw').rotation.x=.14;
   model.getObjectByName('tail-0').rotation.set(.16,.77,0);
   model.getObjectByName('fore-right').position.z=.19;
   model.getObjectByName('fore-left').position.z=-.095;
   model.updateMatrixWorld();
   camera.position.setFromSphericalCoords(6.7,Math.PI/2-.805,.68);
   camera.lookAt(0,.69,0);camera.updateMatrixWorld();camera.clearViewOffset();camera.zoom=1;camera.updateProjectionMatrix();
   const ndc=new Box3();
   model.traverseVisible(mesh=>{
    if(!mesh.isMesh)return;
    const pos=mesh.geometry.attributes.position;
    for(let i=0;i<pos.count;i++)ndc.expandByPoint(v.fromBufferAttribute(pos,i).applyMatrix4(mesh.matrixWorld).project(camera));
   });
   const size=ndc.getSize(v);camera.zoom=1.88/Math.max(size.x,size.y);
   const center=ndc.getCenter(v);
   camera.setViewOffset(512,512,256*center.x*camera.zoom,-256*center.y*camera.zoom,512,512);
   renderer.render(scene,camera);
   ctx.clearRect(0,0,256,256);ctx.drawImage(renderer.domElement,0,0,256,256);
   const pixels=ctx.getImageData(0,0,256,256).data;
   let solid=0;
   for(let i=0;i<256*256;i++){
    if(pixels[i*4+3]<128)continue;
    solid++;
    if(i%256<6||i%256>249||i<1536||i>=64000)throw Error(level+' clipped');
   }
   if(solid<6500)throw Error(level+' empty or undersized');
   output.push({level,data:icon.toDataURL('image/webp',.98).split(',')[1]});
  }
  rig.dispose();renderer.dispose();renderer.forceContextLoss();return output;
 });
 await mkdir(directory,{recursive:true});
 for(const {level,data} of icons)await writeFile(`${directory}/gecko-${level}.webp`,Buffer.from(data,'base64'));
 console.log(JSON.stringify({rendered:icons.length,size:256,source:'shared Three.js raid-gecko.js',directory}));
}finally{await browser.close();}
