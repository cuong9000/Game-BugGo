// Replay-versioned balancing. Speed never depends on food/XP.
export const RUNNER_CONFIG=Object.freeze({
 step:1/30,life:3,lanes:Object.freeze([-2.35,0,2.35]),laneSwitch:.17,
 jumpDuration:.86,jumpHeight:1.6,slideDuration:.85,dashDuration:.6,dashCooldown:4,
 invulnerability:1.8,jumpClearance:.32,baseSpeed:5.4,maxSpeed:17.6,
 speedRamp:Object.freeze([[0,5.4],[30,7],[69,11],[127.5,15],[205.5,17.6]]),
 segmentLength:12,viewAhead:75,minPatternGap:15.2,reactionSeconds:1.15,patternGapFactor:.8,combinationChance:Object.freeze({initial:.5,maximum:.8,rampSeconds:300}),
 tutorial:Object.freeze([{at:8,kind:'slipper',cue:'lane'},{at:17,kind:'water',cue:'jump'},{at:26,kind:'beam',cue:'slide'}]),
 practiceUntil:30,protectLastTutorialLife:true,combinationAt:30,chaseAt:95,chaseEvery:27,chaseLength:3,
 dashThrough:Object.freeze(['box','broom']),distancePointEvery:2,
 xp:[0,90,220,410,650,950,1310,1740,2250,2850],
 milestones:Object.freeze([200,500,1000]),milestoneEvery:500,
 food:[['Hạt đường',5,0xffffff,28],['Vụn bánh mì',10,0xe4af70,25],['Hạt cơm',15,0xfff1cd,20],
 ['Bánh quy',20,0xbe8752,16],['Trái cây',30,0xe9835f,10],['Viên kẹo',50,0xd878b9,6],
 ['Phô mai',80,0xffcc43,4],['Thức ăn vàng',150,0xffde34,2],['Bánh vàng',300,0xffb800,1]],
 colors:[0xbc7044,0xc39a5a,0xb96239,0x6bb565,0xe87b42,0x438fcb,0x4acbc9,0x9c6bba,0xe4b838,0x443827]
});
export const HAZARD_LABELS=Object.freeze({box:'Thùng thực phẩm',beam:'Khe thấp',gap:'Vệt chất tẩy',slipper:'Dép',broom:'Chổi',water:'Vũng nước',hand:'Bàn tay cầm dép'});
export const RUNNER_AREAS=Object.freeze([
 {name:'Sàn bếp',floor:0xe3bc8d,accent:0x89b5a5,kinds:['slipper','box','water']},
 {name:'Gầm bàn',floor:0xcba47b,accent:0xc17a55,kinds:['beam','broom','slipper']},
 {name:'Kệ thực phẩm',floor:0xe8cba3,accent:0xa4bd77,kinds:['box','beam','slipper']},
 {name:'Gần bồn rửa',floor:0xbad7cf,accent:0x75b4cd,kinds:['water','gap','broom']}
]);
export function speedAt(seconds){const keys=RUNNER_CONFIG.speedRamp;for(let i=1;i<keys.length;i++)if(seconds<keys[i][0]){const[a,x]=keys[i-1],[b,y]=keys[i];return x+(y-x)*Math.max(0,(seconds-a)/(b-a));}return keys.at(-1)[1];}
export function distanceAt(seconds){let distance=0;const keys=RUNNER_CONFIG.speedRamp;for(let i=1;i<keys.length;i++){const[a,x]=keys[i-1],[b,y]=keys[i],duration=Math.min(Math.max(0,seconds-a),b-a);distance+=duration*(x+speedAt(a+duration))/2;if(seconds<=b)return distance;}return distance+Math.max(0,seconds-keys.at(-1)[0])*keys.at(-1)[1];}
export function timeAt(distance){let lo=0,hi=distance/RUNNER_CONFIG.baseSpeed+1;for(let i=0;i<30;i++){const mid=(lo+hi)/2;if(distanceAt(mid)<distance)lo=mid;else hi=mid;}return hi;}
export const areaAt=distance=>Math.floor(Math.max(0,distance)/250)%RUNNER_AREAS.length;
export const nextMilestone=distance=>RUNNER_CONFIG.milestones.find(value=>value>distance)??(Math.floor(distance/RUNNER_CONFIG.milestoneEvery)+1)*RUNNER_CONFIG.milestoneEvery;
