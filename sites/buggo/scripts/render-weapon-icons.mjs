import {mkdir,writeFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';

const {chromium}=await import(process.env.PLAYWRIGHT_PATH?pathToFileURL(process.env.PLAYWRIGHT_PATH):'../.taste-skill/playwright-core/index.mjs');
const directory='public/assets/home-defender/weapons';
const browser=await chromium.launch({channel:'chrome',headless:true});
try{
 const page=await browser.newPage();
 await page.goto(process.env.BUGGO_URL??'http://127.0.0.1:4173/',{waitUntil:'networkidle'});
 const icons=await page.evaluate(async()=>{
  const {Box3,DirectionalLight,HemisphereLight,PerspectiveCamera,Scene,Vector3,WebGLRenderer,SRGBColorSpace}=await import('/house/vendor.js');
  const {createWeaponModels,WEAPON_MODEL_TYPES}=await import('/home-defender/weapon-models.js');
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
  // Tilt each design to show its most distinctive face and fill the square.
  const angles={
   electric:[.38,.27,-.59],swatter:[.39,.23,-.56],spray:[.55,.32,.23],
   vacuum:[.39,.36,.06],wind:[.45,.27,-.16],trap:[.56,1.03,.05],
   gun:[.42,.29,.17],zapper:[.28,.27,-.12]
  };
  const models=createWeaponModels(),output=[];
  const v=new Vector3();
  for(const type of WEAPON_MODEL_TYPES)for(let level=1;level<=5;level++){
   const model=models.create(type,level),[yaw,pitch,tilt]=angles[type];
   model.rotation.z=tilt;
   const bounds=new Box3().setFromObject(model);
   model.position.copy(bounds.getCenter(v)).negate();scene.add(model);model.updateMatrixWorld();
   camera.position.setFromSphericalCoords(7,Math.PI/2-pitch,yaw);
   camera.lookAt(0,0,0);camera.updateMatrixWorld();camera.clearViewOffset();camera.zoom=1;camera.updateProjectionMatrix();
   const ndc=new Box3();
   for(const mesh of model.children){
    const pos=mesh.geometry.attributes.position;
    for(let i=0;i<pos.count;i++)ndc.expandByPoint(v.fromBufferAttribute(pos,i).applyMatrix4(mesh.matrixWorld).project(camera));
   }
   const size=ndc.getSize(v);camera.zoom=1.80/Math.max(size.x,size.y);
   const center=ndc.getCenter(v);
   camera.setViewOffset(512,512,256*center.x*camera.zoom,-256*center.y*camera.zoom,512,512);
   renderer.render(scene,camera);
   ctx.clearRect(0,0,256,256);ctx.drawImage(renderer.domElement,0,0,256,256);
   const pixels=ctx.getImageData(0,0,256,256).data;
   let solid=0;
   for(let i=0;i<256*256;i++){
    if(pixels[i*4+3]<128)continue;
    solid++;
    if(i%256<6||i%256>249||i<1536||i>=64000)throw Error(type+' clipped');
   }
   if(solid<6500)throw Error(type+' empty or undersized');
   output.push({type,level,data:icon.toDataURL('image/webp',.98).split(',')[1]});
   scene.remove(model);
  }
  models.dispose();renderer.dispose();renderer.forceContextLoss();return output;
 });
 await mkdir(directory,{recursive:true});
 for(const {type,level,data} of icons)await writeFile(`${directory}/${type}-${level}.webp`,Buffer.from(data,'base64'));
 console.log(JSON.stringify({rendered:icons.length,size:256,source:'shared Three.js weapon-models.js',directory}));
}finally{await browser.close();}
