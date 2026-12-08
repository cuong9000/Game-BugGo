// Mesh groups are reused between weapon attacks; shared geometry/materials remain
// owned by the presentation layer. Only per-effect trail materials are owned here.
export class EffectObjectPool{
 constructor(capacity=80){this.capacity=capacity;this.free=new Map();this.materials=new Set();this.count=0;}
 take(key){const list=this.free.get(key),item=list?.pop();if(item){this.count--;this.materials.delete(item.ownMaterial);}return item;}
 release(item){if(!item.poolKey)return false;item.mesh.removeFromParent();if(item.ownMaterial)this.materials.add(item.ownMaterial);
  if(this.count>=this.capacity){item.ownMaterial?.dispose();this.materials.delete(item.ownMaterial);return true;}
  if(!this.free.has(item.poolKey))this.free.set(item.poolKey,[]);this.free.get(item.poolKey).push(item);this.count++;return true;
 }
 dispose(){for(const m of this.materials)m.dispose();this.materials.clear();this.free.clear();this.count=0;}
}
