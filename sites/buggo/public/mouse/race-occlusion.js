import {Matrix4,Vector3,Box3,Float32BufferAttribute} from '../house/vendor.js';
// One prebuilt fade attribute per static prop batch; no mesh/material churn.
export function createRaceOcclusion(root){
 const owned=[],entries=[],matrix=new Matrix4(),box=new Box3(),size=new Vector3(),local=new Matrix4();root.updateWorldMatrix(true,true);const inverse=root.matrixWorld.clone().invert();
 root.traverse(mesh=>{if(!mesh.isMesh)return;const count=mesh.isInstancedMesh?mesh.count:1,shapes=[];mesh.geometry.computeBoundingBox();
  for(let i=0;i<count;i++){if(mesh.isInstancedMesh)mesh.getMatrixAt(i,local);else local.identity();matrix.multiplyMatrices(inverse,mesh.matrixWorld).multiply(local);box.copy(mesh.geometry.boundingBox).applyMatrix4(matrix);box.getSize(size);if(size.y>.7&&box.max.y>.9){shapes.push({index:i,center:box.getCenter(new Vector3()),half:size.clone().multiplyScalar(.5)});}}
  if(!shapes.length)return;
  const oldGeometry=mesh.geometry,oldMaterial=mesh.material,geometry=oldGeometry.clone(),material=oldMaterial.clone(),values=new Float32Array(count).fill(1),attribute=mesh.isInstancedMesh?mesh.instanceMatrix.clone():new Float32BufferAttribute(new Float32Array(geometry.attributes.position.count).fill(1),1);if(mesh.isInstancedMesh){attribute.array=values;attribute.itemSize=1;attribute.count=count;}geometry.setAttribute('buggoFade',attribute);mesh.geometry=geometry;mesh.material=material;material.transparent=false;material.depthWrite=true;
  // Screen-door fade retains opaque depth ordering; avoids sorting whole prop
  // batches and repeated full-screen translucent overdraw in the kitchen.
  material.onBeforeCompile=shader=>{shader.vertexShader='attribute float buggoFade; varying float vBuggoFade;\n'+shader.vertexShader;shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvBuggoFade=buggoFade;');shader.fragmentShader='varying float vBuggoFade;\n'+shader.fragmentShader;shader.fragmentShader=shader.fragmentShader.replace('#include <alphatest_fragment>','diffuseColor.a *= vBuggoFade;\nif(vBuggoFade < .999 && mod(floor(gl_FragCoord.x) + 3. * floor(gl_FragCoord.y), 16.) / 16. > vBuggoFade) discard;\n#include <alphatest_fragment>');};material.customProgramCacheKey=()=> 'buggo-prop-fade-v2';
  entries.push({mesh,shapes,values,attribute});owned.push({mesh,geometry,material,oldGeometry,oldMaterial});
 });
 function intersects(from,to,b){let near=0,far=1;for(const axis of ['x','y','z']){const d=to[axis]-from[axis],min=b.center[axis]-b.half[axis]-.12,max=b.center[axis]+b.half[axis]+.12;if(Math.abs(d)<1e-8){if(from[axis]<min||from[axis]>max)return false;}else{let a=(min-from[axis])/d,c=(max-from[axis])/d;if(a>c)[a,c]=[c,a];near=Math.max(near,a);far=Math.min(far,c);if(near>far)return false;}}return true;}
 const from=new Vector3(),hero=new Vector3(),ahead=new Vector3();
 return {update(camera,p,next,room,dt){from.set((camera.position.x-room.x)/.12,(camera.position.y-room.y-.18)/.12,camera.position.z/.12);hero.set(p.x,p.y+1,p.z);ahead.set(next.x,next.y+.4,next.z);let faded=0;
  for(const e of entries){let dirty=false;for(const b of e.shapes){const blocked=intersects(from,hero,b)||intersects(from,ahead,b),target=blocked?.12:1,value=e.values[b.index],next=value+(target-value)*Math.min(1,dt*14);if(blocked)faded++;if(Math.abs(next-value)>.001){e.values[b.index]=next;dirty=true;}}if(dirty){if(!e.mesh.isInstancedMesh)e.attribute.array.fill(e.values[0]);e.attribute.needsUpdate=true;}}return faded;
 },dispose(){for(const r of owned){r.mesh.geometry=r.oldGeometry;r.mesh.material=r.oldMaterial;r.geometry.dispose();r.material.dispose();}}};
}
