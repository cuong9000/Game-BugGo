import {chromium} from '../.taste-skill/playwright-core/index.mjs';
import {mkdir,writeFile} from 'node:fs/promises';
const directory='public/assets/ranking-characters';await mkdir(directory,{recursive:true});
const allIds=['hungry-gecko','mouse-smash','ant-smash','ninja-cat','crazy-fly','jumping-box'];
const requestedIds=process.argv.slice(2),selectedIds=requestedIds.length?requestedIds:allIds;
if(selectedIds.some(id=>!allIds.includes(id)))throw new Error('Unknown ranking character');
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
try{const page=await browser.newPage();await page.goto('http://127.0.0.1:4173/',{waitUntil:'networkidle'});
 const output=await page.evaluate(async ids=>{
  const T=await import('/house/vendor.js'),{scene:house}=await new T.GLTFLoader().loadAsync('/assets/house/buggo-house.glb');
  const renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});renderer.setSize(256,256);renderer.setClearColor(0,0);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(32,1,.1,30);camera.position.set(1.1,.7,3.8);camera.lookAt(0,0,0);
  scene.add(new T.AmbientLight(0xffffff,1.8));const sun=new T.DirectionalLight(0xffefd5,3);sun.position.set(-3,5,5);scene.add(sun);const rim=new T.DirectionalLight(0xb9e6ff,1.5);rim.position.set(3,2,-2);scene.add(rim);
  const output=[];
  for(const id of ids){
   const original=house.getObjectByName('characters-'+id);if(!original)throw Error('Missing character '+id);
   const model=original.children[0].clone(true);model.position.set(0,0,0);model.rotation.set(0,0,0);model.updateMatrixWorld(true);
   const bounds=new T.Box3().setFromObject(model),size=bounds.getSize(new T.Vector3()),center=bounds.getCenter(new T.Vector3()),scale=1.85/Math.max(size.x,size.y,size.z);model.scale.multiplyScalar(scale);model.position.copy(center).multiplyScalar(-scale);scene.add(model);renderer.render(scene,camera);output.push({id,data:renderer.domElement.toDataURL('image/webp',.96).split(',')[1]});scene.remove(model);
  }
  renderer.dispose();renderer.forceContextLoss();return output;
 },selectedIds);for(const {id,data}of output)await writeFile(`${directory}/${id}.webp`,Buffer.from(data,'base64'));console.log(JSON.stringify({rendered:output.length,characters:selectedIds,source:'existing House GLB characters',directory}));
}finally{await browser.close();}
