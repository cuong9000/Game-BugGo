import {Group,InstancedMesh,Matrix4} from '../house/vendor.js';

// Articulated actors keep their scene graph for animation, but share GPU draws.
// Layer 1 holds source meshes; the main camera renders the layer-0 instances.
export class ActorBatchRenderer{
 constructor(parent,capacity=1536){this.parent=parent;this.root=new Group();parent.add(this.root);this.capacity=capacity;this.batches=new Map();this.nodes=new WeakMap();this.inverse=new Matrix4();this.matrix=new Matrix4();this.visibleParts=0;}
 actorNodes(actor){if(!this.nodes.has(actor)){const nodes=[];actor.traverse(n=>{if(n.isMesh){n.layers.disable(0);nodes.push(n);}});this.nodes.set(actor,nodes);}return this.nodes.get(actor);}
 sync(actors,{shadows=true,lowGeometry=null}={}){
  this.parent.updateWorldMatrix(true,false);this.inverse.copy(this.parent.matrixWorld).invert();this.visibleParts=0;
  for(const b of this.batches.values()){b.count=0;b.castShadow=shadows;}
  for(const actor of actors){actor.updateWorldMatrix(true,true);for(const node of this.actorNodes(actor)){
   let visible=true;for(let n=node;n&&n!==this.parent;n=n.parent)if(!n.visible){visible=false;break;}if(!visible)continue;
   const geometry=lowGeometry?.get(node.geometry)??node.geometry,key=geometry.uuid+node.material.uuid;let batch=this.batches.get(key);if(!batch){batch=new InstancedMesh(geometry,node.material,this.capacity);batch.instanceMatrix.setUsage(35048);/* WebGL DYNAMIC_DRAW */batch.count=0;batch.frustumCulled=false;batch.castShadow=shadows;this.root.add(batch);this.batches.set(key,batch);}
   if(batch.count>=this.capacity)continue;this.matrix.multiplyMatrices(this.inverse,node.matrixWorld);batch.setMatrixAt(batch.count++,this.matrix);this.visibleParts++;
  }}
  for(const b of this.batches.values()){b.visible=b.count>0;if(b.count){b.instanceMatrix.clearUpdateRanges();b.instanceMatrix.addUpdateRange(0,b.count*16);b.instanceMatrix.needsUpdate=true;}}
 }
 reset(){for(const b of this.batches.values()){b.count=0;b.visible=false;}}
 dispose(){this.root.removeFromParent();for(const b of this.batches.values())b.dispose();this.batches.clear();this.nodes=new WeakMap();}
}
