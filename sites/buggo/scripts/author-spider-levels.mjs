// Offline authoring/verification only. Runtime loads the checked-in individual level files.
import {mkdir,writeFile} from 'node:fs/promises';
import {SpiderSimulation,validateLevel} from '../public/spider/physics.js';
const worlds=['Khu vườn xanh','Rừng nấm','Nhà kho bỏ hoang','Hang động tơ nhện','Vương quốc côn trùng'];
const tones=['#79b86b','#9b7ac9','#c58b58','#6f83bd','#e2a84b'];
const body=(id='fly',position=[0,4.5],extra={})=>({id,type:'Fly',position,...extra});
const rope=(id='a',anchor=[0,6.3],length=1.8,extra={})=>({id,body:'fly',anchor,length,type:'distance',...extra});
const object=(id,type,position,extra={})=>({id,type,position,...extra});
const cut=(id='a',tick=0)=>({kind:'cut',id,tick});
function base(id,name,extra={}){const world=Math.ceil(id/10);return {id,name,world,chapter:world,worldName:worlds[world-1],worldTone:tones[world-1],environment:['garden','forest','warehouse','cave','kingdom'][world-1],roundSeconds:20,gravity:[0,-10.8],bodies:[body()],targets:[{id:'spider',position:[99,99]}],ropes:[rope()],objects:[],stars:[[99,99],[98,99],[97,99]],hint:'Quan sát vật thể, cắt tơ đúng thứ tự và thời điểm.',solution:{actions:[cut()]},targetRange:[1.0,1.4],...extra};}
const sides=[rope('a',[-2,6.25],2.66),rope('b',[2,6.25],2.66)];
const hints={
 2:'Ba sao nằm trên đường rơi. Hãy thả ruồi từ phía trên.',3:'Một lần vuốt ngang có thể cắt cả hai sợi tơ.',6:'Chiếc lá nghiêng sẽ dẫn ruồi sang bên trái.',7:'Để ruồi trượt trên cành nghiêng rồi rơi tới nhện.',8:'Cắt tơ trái và tơ giữa trước, giữ tơ phải để lấy đà.',9:'Đưa ruồi đi qua khe giữa hai thanh hàng rào.',
 11:'Thả ruồi lên mũ nấm để bật tới nhện phía trên.',12:'Mũ nấm nghiêng làm đổi hướng cú bật.',13:'Cú nảy đầu tiên đưa ruồi tới cây nấm thứ hai.',14:'Lấy đà rơi để nấm đẩy ruồi lên tán cây.',15:'Đu sang bên phải để tránh mũ nấm lớn.',16:'Điểm neo đang chuyển động; chọn thời điểm cắt sợi còn lại.',17:'Đón cây nấm khi nó đi qua đường rơi.',18:'Luồng bào tử nâng ruồi lên và đẩy nhẹ sang bên.',19:'Đu qua khe rồi đáp lên mũ nấm để lấy độ cao.',20:'Theo dõi đường nối giữa ba cây nấm trước khi thả ruồi.',
 21:'Lấy đà đu sang bên để vượt chiếc thùng.',22:'Lò xo tạo cú bật mạnh hơn một mặt sàn thường.',23:'Luồng gió ngang sẽ đưa ruồi sang phải.',24:'Giữ quán tính ban đầu để vượt luồng gió ngược.',25:'Chọn thời điểm bánh răng rời khỏi đường rơi.',26:'Đáp lên bệ nâng và đi cùng chuyển động của nó.',27:'Thả ruồi lên bệ, rồi cắt tơ giữ đối trọng.',28:'Chạm công tắc trước khi tới cánh cửa.',29:'Công tắc mở cửa và quạt; dùng lò xo để kết thúc chuỗi.',30:'Đối trọng nâng băng chuyền. Đợi công tắc mở lối tới lò xo.',
 31:'Cắt lần lượt các tơ bên trái, giữ tơ phải để lấy đà.',32:'Neo tự động bắt ruồi khi đi vào vùng sáng. Cắt tơ mới để đi tiếp.',33:'Chuyển lần lượt qua hai điểm neo tự động.',34:'Tơ xanh có lực đàn hồi. Quan sát hướng vận tốc trước khi cắt.',35:'Sợi tơ mỏng sẽ tự đứt sau một lúc.',36:'Thả hòn đá khỏi đường đi trước khi cắt tơ ruồi.',37:'Pha lê nguy hiểm: đu vòng sang phải, không đáp lên nó.',38:'Cắt tơ, để bong bóng nâng ruồi rồi chạm bong bóng để thả.',39:'Chờ tơ cũ tự đứt, neo đàn hồi sẽ bắt ruồi. Cắt tơ mới đúng lúc.',40:'Dọn đá, chuyển neo, rồi dùng bong bóng để lên cao.',
 41:'Hai ruồi có quán tính hướng vào giữa. Thả cả hai tới cùng nhện.',42:'Mỗi ruồi có một nhện tương ứng. Quan sát vị trí hai đích.',43:'Ruồi vàng phải tới trước: thả ruồi thường muộn hơn.',44:'Kiến đang chở bệ. Đáp lên bệ để đi cùng chúng.',45:'Chờ bọ cánh cứng rời khỏi đường rơi.',46:'Đôi cánh chuồn chuồn tạo luồng gió chếch lên.',47:'Chạm công tắc tím để đổi chiều trọng lực.',48:'Nhện đang di chuyển. Đón đúng thời điểm nó đi qua đường rơi.',49:'Trượt trên lá, tới lò xo và tận dụng gió để vượt mê cung.',50:'Đưa ruồi vàng lên bằng bong bóng trước. Sau đó cho ruồi thường qua cửa và lò xo.'
};
const definitions=[
 base(1,'First Cut',{hint:'Vuốt ngang qua sợi tơ để ruồi rơi xuống nhện.'}),
 base(2,'Three Garden Stars',{bodies:[body('fly',[.4,5.2])],ropes:[rope('a',[.4,6.8],1.6)]}),
 base(3,'Cut Together',{ropes:sides,solution:{actions:[cut('a'),cut('b')]}}),
 base(4,'Swing Right',{ropes:sides,solution:{actions:[cut('a'),cut('b',25)]},hint:'Cắt tơ bên trái, đợi ruồi đu sang phải rồi cắt tơ còn lại.'}),
 base(5,'Swing Left',{ropes:sides,solution:{actions:[cut('b'),cut('a',25)]},hint:'Cắt tơ bên phải để lấy đà sang trái.'}),
 base(6,'Leaf Detour',{bodies:[body('fly',[-.45,4.5])],ropes:[rope('a',[-.45,6.3],1.8)],objects:[object('leaf','LeafPlatform',[0,3.1],{w:1.8,h:.16,rotation:.42})],requires:['platform:leaf'],targetRange:[1,2.3]}),
 base(7,'Slippery Branch',{bodies:[body('fly',[-.7,4.7])],ropes:[rope('a',[-.7,6.5],1.8)],objects:[object('branch','BranchPlatform',[0,3],{w:2.7,h:.20,rotation:-.32})],requires:['platform:branch'],targetRange:[1,2.1]}),
 base(8,'Three Threads',{ropes:[sides[0],rope('middle',[0,6.3],1.8),sides[1]],solution:{actions:[cut('a'),cut('middle',8),cut('b',35)]}}),
 base(9,'Fence Window',{objects:[object('fence-left','WoodenBlock',[-1.5,2.7],{w:2.2,h:.32}),object('fence-right','WoodenBlock',[1.5,2.7],{w:2.2,h:.32})],hint:'Cắt thẳng để đi qua khe giữa hai thanh hàng rào.'}),
 base(10,'Garden Reversal',{ropes:[sides[0],rope('middle',[0,6.3],1.8),sides[1]],solution:{actions:[cut('a'),cut('middle'),cut('b',170)]},objects:[object('garden-block','WoodenBlock',[.3,2.5],{w:.7,h:.32})],targetRange:[1,3.1],hint:'Đợi ruồi đu quay lại rồi mới thả xuống.'}),
 base(11,'First Mushroom Bounce',{objects:[object('m1','MushroomBouncePad',[0,2.2],{w:1.5,h:.18,boost:9})],requires:['bounce:m1'],targetRange:[5.3,6]}),
 base(12,'Tilted Cap',{objects:[object('m1','MushroomBouncePad',[0,2.2],{w:1.7,h:.18,rotation:-.32,boost:5})],requires:['bounce:m1'],targetRange:[2.8,5.5]}),
 base(13,'Double Bounce',{bodies:[body('fly',[-.8,4.5])],ropes:[rope('a',[-.8,6.3],1.8)],objects:[object('m1','MushroomBouncePad',[-.8,2.2],{w:1.2,h:.18,rotation:-.12,boost:1.5,restitution:.8}),object('m2','MushroomBouncePad',[1.3,3.1],{w:1.5,h:.18,boost:6,restitution:.8})],requires:['bounce:m1','bounce:m2'],targetRange:[5,6.5]}),
 base(14,'Reach the Canopy',{objects:[object('m1','MushroomBouncePad',[0,1.5],{w:1.3,h:.18,boost:10})],requires:['bounce:m1'],targetRange:[5.8,6.6]}),
 base(15,'Around the Giant Cap',{ropes:sides,objects:[object('giant','MushroomBouncePad',[0,2.5],{w:2,h:1.0,boost:1})],solution:{actions:[cut('a'),cut('b',25)]}}),
 base(16,'Living Vine',{ropes:[sides[0],rope('b',[2,6.25],2.66,{motion:{x:.6,speed:1.8}})],solution:{actions:[cut('a'),cut('b',30)]},targetRange:[1,3.5]}),
 base(17,'Moving Mushroom',{objects:[object('m1','MovingMushroom',[0,2.3],{w:1.8,h:.18,boost:8,motion:{x:.8,speed:2}})],requires:['bounce:m1'],targetRange:[5.3,6.2]}),
 base(18,'Spore Updraft',{objects:[object('draft','SporeDraft',[0,3],{w:3.6,h:5.6,force:[1.8,15]})],requires:['wind:draft'],targetRange:[5.4,6.1]}),
 base(19,'Swing Bounce Window',{ropes:sides,objects:[object('m1','MushroomBouncePad',[1.8,1.9],{w:1.7,h:.18,boost:8}),object('fence','WoodenBlock',[.6,2.8],{w:.25,h:.8})],solution:{actions:[cut('a'),cut('b',25)]},requires:['bounce:m1'],targetRange:[5.1,6]}),
 base(20,'Forest Bounce Chain',{bodies:[body('fly',[-1.8,5])],ropes:[rope('a',[-1.8,6.8],1.8)],objects:[object('m1','MushroomBouncePad',[-1.8,2.1],{w:1.3,h:.18,rotation:-.1,boost:1.2,restitution:.8}),object('m2','MushroomBouncePad',[0,3.1],{w:1.5,h:.18,rotation:-.12,boost:2,restitution:.8}),object('m3','MushroomBouncePad',[2.3,3],{w:1.5,h:.18,boost:6,restitution:.8})],requires:['bounce:m1','bounce:m2','bounce:m3'],targetRange:[5.3,6.2]}),
 base(21,'Crate Bypass',{ropes:sides,objects:[object('crate','WoodenBlock',[0,2.7],{w:1.6,h:1})],solution:{actions:[cut('a'),cut('b',28)]}}),
 base(22,'Workshop Spring',{objects:[object('spring','Spring',[0,2],{w:1.2,h:.18,boost:8})],requires:['bounce:spring'],targetRange:[5.5,6.4]}),
 base(23,'Crosswind',{objects:[object('fan','WindFan',[0,3],{w:4,h:4,force:[3,0]})],requires:['wind:fan']}),
 base(24,'Against the Wind',{bodies:[body('fly',[0,4.5],{velocity:[4,0]})],objects:[object('fan','WindFan',[0,3],{w:6,h:4,force:[-2.8,0]})],requires:['wind:fan']}),
 base(25,'Turning Teeth',{objects:[object('gear','RotatingGear',[.9,2.5],{radius:.55,spin:3,motion:{x:.6,speed:2}})],solution:{actions:[cut('a',20)]}}),
 base(26,'Cargo Lift',{objects:[object('lift','MovingPlatform',[0,2.5],{w:2,h:.22,motion:{x:1.6,y:.3,speed:1.1}})],requires:['platform:lift'],targetRange:[2.7,4]}),
 base(27,'Counterweight Lift',{bodies:[body(),body('counter',[3.2,5],{role:'weight',type:'Counterweight',radius:.26})],ropes:[rope(),rope('weight',[3.2,6.5],1.5,{body:'counter'})],objects:[object('lift','MovingPlatform',[0,1.6],{w:2.2,h:.22,linkWeight:'counter',linkY:.7,linkX:.3}),object('pulley','Pulley',[3.2,6.5])],solution:{actions:[cut('a'),cut('weight',65)]},requires:['platform:lift','pulley:lift'],targetRange:[2.8,5]}),
 base(28,'Switch and Door',{objects:[object('switch','PressureSwitch',[0,3.7],{w:.8,h:.15,activates:['door']}),object('door','MovingDoor',[0,2.7],{w:1.8,h:.2,requires:'switch',offset:[2.2,0],openSpeed:3})],requires:['switch:switch','switch:door']}),
 base(29,'Domino Workshop',{objects:[object('switch','PressureSwitch',[0,3.8],{w:.8,h:.15,activates:['door','fan']}),object('door','MovingDoor',[0,2.4],{w:1.8,h:.2,requires:'switch',offset:[2.5,0],openSpeed:3}),object('fan','WindFan',[0,3],{w:3,h:3,force:[2,0],requires:'switch'}),object('spring','Spring',[1.2,1.7],{w:2,h:.18,boost:7})],requires:['switch:switch','wind:fan','bounce:spring'],targetRange:[5.2,6.5]}),
 base(30,'Warehouse Assembly',{bodies:[body(),body('counter',[-3,5],{role:'weight',type:'Counterweight',radius:.25})],ropes:[rope(),rope('weight',[-3,6.5],1.5,{body:'counter'})],objects:[object('belt','ConveyorBelt',[0,1.9],{w:2.5,h:.2,speed:1.5,linkWeight:'counter',linkY:.3}),object('pulley','Pulley',[-3,6.5]),object('switch','PressureSwitch',[1,2.7],{w:.6,h:1.6,activates:['door','fan']}),object('door','MovingDoor',[2.3,2.2],{w:.7,h:.25,requires:'switch',offset:[2.5,0],openSpeed:3}),object('fan','WindFan',[2,3],{w:2.5,h:4,force:[-1,0],requires:'switch'}),object('spring','Spring',[2.5,1.5],{w:2,h:.18,boost:7}),object('gear','RotatingGear',[-2.3,3],{radius:.45,spin:2})],solution:{actions:[cut('a'),cut('weight',30)]},requires:['platform:belt','pulley:belt','switch:switch','wind:fan','bounce:spring'],targetRange:[5.2,6.4]}),
 base(31,'Four Silk Threads',{ropes:[rope('a',[-2.4,6.3],3),rope('b',[-.8,6.3],Math.hypot(.8,1.8)),rope('c',[.8,6.3],Math.hypot(.8,1.8)),rope('d',[2.4,6.3],3)],solution:{actions:[cut('a'),cut('b',8),cut('c',16),cut('d',40)]},targetRange:[1,3.2]}),
 base(32,'Automatic Hook',{objects:[object('hook','AutomaticAnchor',[1.1,4.3],{range:1.3,after:.1})],solution:{actions:[cut(),cut('auto-hook',60)]},requires:['attach:auto-hook'],targetRange:[1,2.5]}),
 base(33,'Anchor Relay',{objects:[object('h1','AutomaticAnchor',[1,4.2],{range:1.1,after:.12}),object('h2','AutomaticAnchor',[2,4],{range:1.5,after:.8})],solution:{actions:[cut(),cut('auto-h1',45),cut('auto-h2',95)]},requires:['attach:auto-h1','attach:auto-h2'],targetRange:[1,3]}),
 base(34,'Elastic Silk',{ropes:[rope('a',[0,6.3],1.1,{type:'elastic',stiffness:30,damping:.7})],solution:{actions:[cut('a',30)]},requires:['elastic:a']}),
 base(35,'Fragile Thread',{ropes:[rope('a',[0,6.3],1.8,{type:'fragile',breakAfter:.6})],solution:{actions:[]},requires:['ropeBreak:a']}),
 base(36,'Release the Rock',{bodies:[body(),body('rock',[1.9,3.6],{type:'FallingRock',role:'weight',radius:.38})],ropes:[...sides,rope('rock-thread',[1.9,6.3],2.7,{body:'rock'})],solution:{actions:[cut('rock-thread'),cut('a',15),cut('b',40)]}}),
 base(37,'Crystal Passage',{ropes:sides,objects:[object('crystal','CrystalObstacle',[0,2.8],{w:1.4,h:.8,rotation:.25})],solution:{actions:[cut('a'),cut('b',28)]}}),
 base(38,'Floating Bubble',{objects:[object('bubble','FloatingBubble',[0,3.1],{radius:.55,lift:18})],solution:{actions:[cut(),{kind:'pop',id:'bubble',tick:110}]},requires:['bubble:bubble','pop:bubble'],targetRange:[4.8,6.5]}),
 base(39,'Silk Combination',{ropes:[rope('a',[0,6.3],1.8,{type:'fragile',breakAfter:.4})],objects:[object('hook','AutomaticAnchor',[1,4.2],{range:1.2,after:.6,ropeType:'elastic',stiffness:36})],solution:{actions:[cut('auto-hook',100)]},requires:['ropeBreak:a','attach:auto-hook','elastic:auto-hook'],targetRange:[1,3.2]}),
 base(40,'Cave Master',{bodies:[body(),body('rock',[-2,3.5],{type:'FallingRock',role:'weight',radius:.35})],ropes:[...sides,rope('middle',[0,6.3],1.8,{type:'fragile',breakAfter:.3}),rope('rock-thread',[-2,6.3],2.8,{body:'rock'})],objects:[object('hook','AutomaticAnchor',[1.5,4],{range:1.3,after:.5,ropeType:'fragile'}),object('bubble','FloatingBubble',[2,2.7],{radius:.8,lift:18}),object('crystal','CrystalObstacle',[-.9,2],{w:.5,h:1.2})],solution:{actions:[cut('rock-thread'),cut('a'),cut('b',40),{kind:'pop',id:'bubble',tick:110}]},requires:['ropeBreak:middle','attach:auto-hook','bubble:bubble','pop:bubble'],targetRange:[5.3,7.3]}),
 base(41,'Two Flies One Spider',{bodies:[body('left',[-.9,4.5],{velocity:[1.14,0]}),body('right',[.9,4.5],{velocity:[-1.14,0]})],ropes:[rope('a',[-.9,6.3],1.8,{body:'left'}),rope('b',[.9,6.3],1.8,{body:'right'})],targets:[{id:'spider',position:[0,1.15]}],solution:{actions:[cut('a'),cut('b')]},fixedTargets:true}),
 base(42,'Matching Spiders',{bodies:[body('left',[-1.3,4.5]),body('right',[1.3,4.8])],ropes:[rope('a',[-1.3,6.3],1.8,{body:'left'}),rope('b',[1.3,6.6],1.8,{body:'right'})],targets:[{id:'spider-left',position:[99,99],accepts:['left']},{id:'spider-right',position:[99,99],accepts:['right']}],solution:{actions:[cut('a'),cut('b',15)]}}),
 base(43,'Golden Guest First',{bodies:[body('gold',[-1.3,4.5],{type:'GoldenFly'}),body('fly',[1.3,4.5])],ropes:[rope('a',[-1.3,6.3],1.8,{body:'gold'}),rope('b',[1.3,6.3],1.8)],targets:[{id:'royal',position:[-1.3,1],accepts:['gold']},{id:'regular',position:[1.3,2],accepts:['fly']}],captureOrder:['gold','fly'],solution:{actions:[cut('a'),cut('b',45)]},fixedTargets:true}),
 base(44,'Ant Carriers',{objects:[object('ants','AntCarrier',[0,2.5],{w:2,h:.2,motion:{x:1.2,y:.2,speed:1.6}})],requires:['platform:ants'],targetRange:[2.7,4]}),
 base(45,'Beetle Crossing',{objects:[object('beetle','BeetleObstacle',[0,2.6],{radius:.45,motion:{x:1.5,speed:2.2}})]}),
 base(46,'Dragonfly Breeze',{objects:[object('dragonfly','DragonflyWindZone',[-.5,3.1],{w:4,h:4,force:[3,2]})],requires:['wind:dragonfly']}),
 base(47,'Turn Gravity',{objects:[object('gravity','GravitySwitch',[0,3.6],{w:.9,h:.15,gravity:[0,10.8]})],requires:['gravity:gravity'],targetRange:[5.8,6.5]}),
 base(48,'Moving Royal Spider',{targets:[{id:'spider',position:[99,99],motion:{x:.9,speed:1.8}}],solution:{actions:[cut('a',30)]}}),
 base(49,'Kingdom Labyrinth',{bodies:[body('fly',[-.4,4.5])],ropes:[rope('a',[-.4,6.3],1.8)],objects:[object('leaf','LeafPlatform',[0,3.1],{w:1.8,h:.16,rotation:.42}),object('spring','Spring',[-1.7,1.5],{w:1.8,h:.18,boost:7,rotation:-.12}),object('wind','WindFan',[-1,3.3],{w:4,h:4,force:[2,0]}),object('wall','WoodenBlock',[.3,2.6],{w:.24,h:1.2}),object('gear','RotatingGear',[2.8,3],{radius:.4,spin:2})],requires:['platform:leaf','bounce:spring','wind:wind'],targetRange:[5.0,6.2]}),
 base(50,'Royal Web Finale',{bodies:[body('gold',[-1.6,4.5],{type:'GoldenFly'}),body('fly',[1.6,4.5])],ropes:[rope('a',[-1.6,6.3],1.8,{body:'gold'}),rope('b',[1.6,6.3],1.8)],targets:[{id:'royal',position:[99,99],accepts:['gold']},{id:'regular',position:[99,99],accepts:['fly']}],captureOrder:['gold','fly'],objects:[object('bubble','FloatingBubble',[-1.6,3.1],{radius:.55,lift:18}),object('switch','PressureSwitch',[1.6,3.7],{w:.8,h:.15,activates:['door','fan']}),object('door','MovingDoor',[1.6,2.7],{w:1.4,h:.2,requires:'switch',offset:[2.2,0],openSpeed:3}),object('fan','WindFan',[1.6,3],{w:3,h:3,force:[-1.3,0],requires:'switch'}),object('spring','Spring',[1.2,1.7],{w:2.3,h:.18,boost:7})],solution:{actions:[cut('a'),{kind:'pop',id:'bubble',tick:110},cut('b',160)]},requires:['bubble:bubble','pop:bubble','switch:switch','wind:fan','bounce:spring'],targetRange:[5.2,6.6]}),
];

function probe(spec){
 const game=new SpiderSimulation(spec),path=[],events=[];game.start();let seen=0;
 while(game.state==='playing'&&game.tick<1200){for(const action of spec.solution.actions)if(action.tick===game.tick)game[action.kind](action.id);path.push({tick:game.tick,bodies:game.bodies.map(body=>({...body}))});game.step();for(const event of game.events.slice(seen))events.push({...event,tick:game.tick});seen=game.events.length;}
 return {game,path,events};
}
const hasEvents=(events,requires=[])=>requires.every(key=>events.some(event=>event.type+':'+event.id===key));
function fit(spec){
 spec=structuredClone(spec);spec.hint=hints[spec.id]??spec.hint;if(spec.id===42){spec.bodies[0].color=spec.targets[0].color=0x79aabb;spec.bodies[1].color=spec.targets[1].color=0xbc91b8;}const flies=spec.bodies.filter(body=>body.role!=='weight');
 if(!spec.fixedTargets)for(let index=0;index<flies.length;index++){
  const fly=flies[index],target=spec.targets[index]??spec.targets[0],run=probe(spec);
  const inputs=spec.solution.actions.filter(action=>flies.length===1||action.kind==='pop'||spec.ropes.find(rope=>rope.id===action.id)?.body===fly.id);
  const minimum=Math.max(20,...inputs.map(action=>action.tick+12));let found=false;
  for(const frame of run.path){const p=frame.bodies.find(body=>body.id===fly.id);if(frame.tick<minimum||p.caught||p.y<(spec.targetRange?.[0]??.8)||p.y>(spec.targetRange?.[1]??6.8)||Math.abs(p.x)>4.5)continue;
   const motion=target.motion,t=frame.tick/60*(motion?.speed??1)+(motion?.phase??0);
   target.position=[p.x-(motion?.x??0)*Math.sin(t),p.y-(motion?.y??0)*Math.sin(t+(motion?.yPhase??0))];
   const attempt=probe(spec);if(!attempt.game.bodies.find(body=>body.id===fly.id).caught)continue;
   if(flies.length===1&&!hasEvents(attempt.events,spec.requires))continue;
   found=true;break;
  }
  if(!found)throw Error(`Level ${spec.id}: no target fits; ${run.game.lossReason}; events ${JSON.stringify(run.events.filter(event=>!['cut','star'].includes(event.type)))}`);
 }
 let run=probe(spec);if(run.game.state!=='won'||!hasEvents(run.events,spec.requires))throw Error(`Level ${spec.id}: route fails: ${run.game.lossReason}; ${JSON.stringify(run.events)}`);
 const routes=flies.map(fly=>run.path.map(frame=>frame.bodies.find(body=>body.id===fly.id)).filter(body=>!body.caught));
 function pointAt(route,fraction){const distances=[0];for(let i=1;i<route.length;i++)distances.push(distances.at(-1)+Math.hypot(route[i].x-route[i-1].x,route[i].y-route[i-1].y));const index=distances.findIndex(d=>d>=distances.at(-1)*fraction);return [route[index].x,route[index].y].map(n=>Math.round(n*100000)/100000);}
 spec.stars=flies.length===1?[.20,.46,.73].map(fraction=>pointAt(routes[0],fraction)):[pointAt(routes[0],.5),pointAt(routes[1],.3),pointAt(routes[1],.7)];
 spec.prey=[...flies[0].position];spec.target=[...spec.targets[0].position];spec.optimalCuts=spec.solution.actions.filter(action=>action.kind==='cut').length;spec.special=spec.id%10===0;spec.difficulty=spec.id===50?'Final Challenge':['Easy','Normal','Hard','Expert','Master'][spec.world-1];
 run=probe(spec);if(run.game.state!=='won'||run.game.result.stars!==3)throw Error(`Level ${spec.id}: three-star replay fails ${JSON.stringify(run.game.result)}`);
 if(!spec.solution.actions.every(action=>run.game.trace.some(input=>input.tick===action.tick&&input.id===action.id&&input.kind===action.kind)))throw Error(`Level ${spec.id}: reference contains an unused input`);
 spec.solution.durationTicks=run.game.tick;spec.solution.expectedEvents=spec.requires??[];spec.solution.verifiedStars=3;delete spec.requires;delete spec.targetRange;delete spec.fixedTargets;
 validateLevel(spec);return spec;
}

const chapter=Number(process.argv.find(argument=>argument.startsWith('--chapter='))?.split('=')[1]??1);
await mkdir('public/spider/levels',{recursive:true});
const results=[];
for(const definition of definitions.filter(level=>level.world===chapter)){
 const spec=fit(definition);await writeFile(`public/spider/levels/${String(spec.id).padStart(2,'0')}.js`,'// Authored level; reference inputs verified with the fixed-step simulator.\nexport default '+JSON.stringify(spec,null,2)+';\n');results.push({id:spec.id,ticks:spec.solution.durationTicks,stars:3,target:spec.target,mechanics:spec.objects.map(object=>object.type)});console.log(JSON.stringify(results.at(-1)));
}
if(results.length!==10)throw Error('Each chapter must provide exactly ten levels');
await mkdir('reports/spider-adventure',{recursive:true});await writeFile(`reports/spider-adventure/chapter-${chapter}-solutions.json`,JSON.stringify(results,null,2));
