import {chromium} from '../.taste-skill/playwright-core/index.mjs';
import {mkdir,writeFile} from 'node:fs/promises';
const directory='public/assets/home-defender/weapons';await mkdir(directory,{recursive:true});
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
try{const page=await browser.newPage();await page.goto('http://127.0.0.1:4173/',{waitUntil:'networkidle'});
 const icons=await page.evaluate(async()=>{
  const {AmbientLight,Box3,DirectionalLight,PerspectiveCamera,Scene,Vector3,WebGLRenderer,ACESFilmicToneMapping,SRGBColorSpace}=await import('/house/vendor.js');
  const {createWeaponModels,WEAPON_MODEL_TYPES}=await import('/home-defender/weapon-models.js');
  const renderer=new WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});renderer.setSize(256,256);renderer.setClearColor(0,0);renderer.outputColorSpace=SRGBColorSpace;renderer.toneMapping=ACESFilmicToneMapping;renderer.toneMappingExposure=1.25;
  const scene=new Scene(),camera=new PerspectiveCamera(32,1,.1,20);camera.position.set(1.9,1.5,3.05);camera.lookAt(0,0,0);
  scene.add(new AmbientLight(0xffffff,2));const sun=new DirectionalLight(0xffefd5,3.2);sun.position.set(-3,4,5);scene.add(sun);const rim=new DirectionalLight(0xb9e6ff,1.8);rim.position.set(3,2,-3);scene.add(rim);
  const models=createWeaponModels(),output=[];
  for(const type of WEAPON_MODEL_TYPES)for(let level=1;level<=5;level++){
   const model=models.create(type,level),bounds=new Box3().setFromObject(model),size=bounds.getSize(new Vector3()),center=bounds.getCenter(new Vector3()),scale=1.6/Math.max(size.x,size.y,size.z);model.scale.setScalar(scale);model.position.copy(center).multiplyScalar(-scale);scene.add(model);renderer.render(scene,camera);output.push({type,level,data:renderer.domElement.toDataURL('image/webp',.94).split(',')[1]});scene.remove(model);
  }
  models.dispose();renderer.dispose();renderer.forceContextLoss();return output;
 });
 for(const icon of icons)await writeFile(`${directory}/${icon.type}-${icon.level}.webp`,Buffer.from(icon.data,'base64'));
 console.log(JSON.stringify({rendered:icons.length,size:256,source:'shared Three.js weapon-models.js',directory}));
}finally{await browser.close();}
