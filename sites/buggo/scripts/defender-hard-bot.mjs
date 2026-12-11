// QA input policy only: no health, damage, currency, XP or spawn overrides.
export function drive(g){
 if(g.state==='levelup'){
 const order=g.player.hp<g.player.maxHp*.55?['health','lifeSteal','regen','damage','attackSpeed','speed','armor']:['damage','attackSpeed','lifeSteal','health','range','speed','armor'];
 const index=g.levelChoices.map((c,i)=>({i,rank:order.indexOf(c.id)})).filter(x=>x.rank>=0).sort((a,b)=>a.rank-b.rank)[0]?.i??0;g.upgrade(index);return;
 }
 if(g.state==='shop'){
 const heal=g.shop.findIndex(x=>x?.type==='heal'&&x.cost<=g.coins);if(heal>=0&&g.player.hp<g.player.maxHp*.7)g.buy(heal);
 const pet=g.shop.findIndex(x=>x?.type==='pet'&&!g.pet.owned&&x.cost<=g.coins);if(pet>=0)g.buy(pet);
 for(let i=0;i<g.shop.length;i++)if(g.shop[i]?.type==='weapon'&&g.shop[i].cost<=g.coins&&g.weapons.length<6)g.buy(i);
 g.merge();g.nextWave();return;
 }
 if(g.state!=='playing'||g.tick%6)return;
 const p=g.player,all=[...g.enemies,...(g.boss?[g.boss]:[])];let best=null;
 for(let i=0;i<16;i++){
 const a=i/16*Math.PI*2,x=Math.cos(a),z=Math.sin(a),nx=p.x+x*2.4,nz=p.z+z*2.4;
 let cost=Math.max(0,Math.abs(nx)-6.8)**2*20+Math.max(0,Math.abs(nz)-4.5)**2*20;
 for(const e of all){const d=Math.hypot(nx-e.x,nz-e.z);cost+=8/(d*d+.12);}
 const crystal=g.crystals.filter(c=>Math.hypot(c.x-p.x,c.z-p.z)<5).sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0];if(crystal)cost+=Math.hypot(nx-crystal.x,nz-crystal.z)*.5;
 if(!best||cost<best.cost)best={x,z,cost};
 }
 g.command({kind:'move',x:best.x,z:best.z});
}
