import {mascotColors as face} from '../house/mascot-details.js';
import {dark,silver,brass,amber,red,ice,pi,sides} from './foundry-kit.js';

function legs(b,phase,pace,tint,pairs=3,worker=false){
 const {put}=b;
 for(const side of sides)for(let j=0;j<pairs;j++){
  const row=j-(pairs-1)/2,tripod=(j%2?-1:1)*side;
  const step=Math.cos(phase)*pace*tripod,lift=Math.max(0,Math.sin(phase)*tripod)*pace;
  b.push(side*.17,.36,row*.28,-side*(row*.45+step*.33),1,0,side*lift*.26);
  put('rod',tint,side*.19,.038,0,.056,.45,.056,0,0,-side*1.38);
  put('bead',worker?tint:brass,side*.405,.065,0,worker ? .066 : .093);
  put('rod',worker?tint:dark,side*.485,-.11,0,.068,.44,.068,0,0,side*.41);
  put('bead',tint,side*.57,-.302,.026,worker ? .079 : .108,.073,worker ? .115 : .152);
  b.pop();
 }
}

// The worker faces +Z, with the same round segments and antennae as the house ant.
export function porter(b,ant,level,time,leader=false,enemy=false,preview=false,reduced=false){
 const {put}=b;
 const pace=reduced?0:Math.min(1,Math.hypot(ant.vx,ant.vz)/3.2),phase=time*17+ant.id*2.1;
 const bump=!reduced&&ant.bump>0?Math.sin((1-ant.bump/.24)*pi):0;
 const size=leader?1.14+.012*level:.77;
 b.push(ant.x,0,ant.z,ant.angle,size);
 b.shadow(.045,0,.74,1.07,.092);
 if(leader&&!preview){
  for(let j=0;j<4;j++)put('arc',amber,0,.102,0,.91,.91,1,-pi/2,0,j*pi/2+.24);
 }
 legs(b,phase,pace,enemy?dark:face.leg,3,true);
 const sway=pace*Math.sin(phase);
 const t=reduced?0:time;
 b.push(0,.032*Math.abs(sway)+bump*.18,0,0,1-bump*.1,bump*.1,sway*.05);
 put('chitin',enemy?0x54257a:face.abdomen,0,.464,-.572,.465,.433,.586,-.15);
 put('chitin',enemy?0x713095:face.thorax,0,.449,-.091,.352,.318,.369);
 // Lift the gaze towards the play camera without moving the carrying surface.
 b.push(0,.753+Math.sin(t*4)*.014,.433,preview ? .19 : 0,1,preview ? -.17 : -.51);
 put('chitin',enemy?0x994ad1:face.ant,0,0,0,.528,.501,.495);
 const blink=reduced?1:1-.93*Math.max(0,1-Math.abs(((t+ant.id*.32)%4.4)-3.91)/.105);
 for(const s of sides){
  const tint=enemy?dark:face.abdomen;
  const twitch=Math.sin(t*5+s)*.07;
  b.push(s*.145,.402,.039,0,1,twitch,-s*.44);
  put('rod',tint,0,.133,0,.032,.312,.032);
  put('bead',tint,0,.286,0,.033);
  put('rod',tint,s*.049,.389,.017,.031,.235,.031,.157,0,-s*.454);
  put('chitin',tint,s*.099,.491,.035,.078,.08,.078);
  b.pop();
  b.push(s*.201,.114,.398,s*.18);
  put('chitin',enemy?0xff7952:face.white,0,0,0,.188,.209*blink,.144);
  put('chitin',face.iris,.014,.012*blink,.084,.135,.152*blink,.088);
  put('chitin',face.pupil,.014,.024*blink,.105,.12,.137*blink,.084);
  put('lamp',0xffffff,-.031,.081*blink,.181,.036,.039*blink,.018);
  put('dot',0xfff9e9,.057,-.027*blink,.177,.017,.018*blink,.013);
  b.pop();
 }
 put('smile',face.mouth,.015,-.115,.487,.174,.17,.157,-.244);
 put('chitin',face.tongue,.027,-.198,.524,.067,.026,.014,-.244);
 if(preview){
  // The little cookie is a preview prop, never an extra collectible.
  put('tube',0xe3a953,.288,-.405,.516,.263,.131,.27,.255,.22,-.18);
  for(const [x,z] of [[.18,.476],[.36,.414],[.365,.607],[.235,.667]]){
   put('bead',0x965029,x,-.328-(z-.516)*.257-(x-.288)*.18,z,.037,.022,.034);
  }
 }
 b.pop();b.pop();b.pop();
}

const heights=[.67,.61,.43,.31,.9,.719,.78,.77,.75];
export function cargo(b,f,hero,ants,level,time,highlight){
 const {put}=b,t=f.type;
 const captain=f.team.includes(hero.id)?hero:ants.find(a=>a.id===f.team[0]);
 const size=[.47,.51,.55,.566,.65,.68,.707,.76,.87][t];
 const lift=f.status==='carry'?1:f.status==='lift'?Math.min(1,f.lift/.35):0;
 const scale=captain===hero?1.14+.012*level:.77;
 const bob=Math.sin(time*3+f.id)*.028;
 const y=heights[t]*size+.072+(1-lift)*bob+lift*(scale*.91-.072);
 const dist=lift*scale*.453,angle=captain?.angle??0;
 b.push(f.x-Math.sin(angle)*dist,0,f.z-Math.cos(angle)*dist,angle);
 if(!lift)b.shadow(0,0,size*.94,size*.78,.028);
 if((highlight||t>=7)&&!lift){
  const radius=size*(1.31+Math.sin(time*6)*.09);
  put('ring',amber,0,.063,0,radius,radius,1,-pi/2);
  for(const s of sides)put('strip',amber,s*.13,1.21+bob*3,0,.34,.105,.102,0,0,s*.51);
 }
 b.push(0,y,0,t>=7?time*.54:f.id*.76,size);
 if(t===0){
  put('box',0xfff6d9,0,0,0,1.32,1.31,1.32);
  for(const s of sides)put('box',0xffdea3,s*.29,.661,-s*.27,.27,.037,.255);
 }else if(t===1){
  put('shell',0xcf6621,0,0,0,1,.613,.763);
  put('shell',0xffb23b,0,.136,0,.977,.567,.752);
  for(let j=-1;j<=1;j++)put('shell',0xffe29d,j*.45,.613-Math.abs(j)*.064,0,.129,.105,.4,0,-.24,-j*.35);
 }else if(t===2){
  put('shell',0xfff4d0,0,0,0,.521,.436,1.054);
  put('shell',0xffdfa2,-.18,.341,-.067,.099,.073,.56);
 }else if(t===3){
  put('tube',0x97401a,0,-.094,0,1,.4,1);
  put('tube',0xffaf42,0,.101,0,.978,.317,.978);
  for(let j=0;j<8;j++)put('bead',0x622c22,Math.cos(j*2.4)*Math.sqrt(j)*.284,.269,Math.sin(j*2.4)*Math.sqrt(j)*.284,.112,.073,.123);
 }else if(t===4){
  for(const s of sides)put('shell',0xff3929,s*.224,0,0,.695,.872,.819);
  put('rod',0x622821,0,.949,0,.064,.64,.064,0,0,-.22);
  put('shell',0x92d533,.371,1.155,0,.405,.082,.214,0,0,.38);
 }else if(t===5){
  put('shell',0xf737ae,0,0,0,.8,.709,.707);
  for(const s of sides){
   put('fang',0xff9bdc,s*1.003,0,0,.502,.71,.512,0,0,s*pi/2);
   put('shell',0xffe4ad,s*.321,0,0,.117,.671,.666);
  }
 }else if(t===6){
  put('box',0xb75c27,0,-.222,0,1.52,1.033,1.38);
  for(const dy of [-.26,.352])put('box',0xffeac3,0,dy,0,1.555,.25,1.42);
  for(const s of sides)put('shell',0xfe3546,s*.33,.638,0,.294);
 }else if(t===7){
  put('hex',brass,0,0,0,.88,1.06,.88);
  put('hex',amber,0,.45,0,.81,.48,.81);
  put('strip',0xfffead,0,.709,0,.65,.06,.64,0,.785);
 }else{
  put('box',0x9d4022,0,-.1,0,1.84,1.235,1.371);
  put('tube',brass,0,.385,0,.678,1.89,.678,0,0,pi/2);
  for(const s of sides)put('box',amber,s*.648,.086,0,.161,1.66,1.426);
  put('box',dark,0,.19,.743,.482,.51,.144);
  put('lamp',ice,0,.19,.827,.12);
 }
 b.pop();b.pop();
}

export function predator(b,e,t,hit){
 const {put}=b,k=e.kind;
 if(k===3){porter(b,{...e,angle:0,vx:0,vz:0},1,t,false,true);return;}
 b.push(e.x,k===4?Math.max(0,-hit*10):0,e.z,0,.97);
 if(k===4){
  put('shell',0xd8622d,0,.582,-.28,1.04,.558,1.174);
  put('box',dark,0,.546,-1.16,1.91,1.06,.57);
  for(let i=-2;i<=2;i++)put('shell',brass,i*.406,.415,i===-2?.211:.902,.244,.366,i===-2?.433:.693);
 }else{
  const tint=[0x693999,0xb34924,0x69aa32][k];
  if(k!==2)legs(b,t*15,.71,dark,k===0?4:3);
  put('shell',tint,0,.536,-.37,.718,.553,.878);
  put('shell',dark,0,.497,.383,.61,.47,.496);
  for(const s of sides){
   put('lamp',0xff3f39,s*.241,.668,.762,.159,.151,.109);
   put('fang',silver,s*.274,.284,.828,.123,.426,.112,2.4,-s*.42);
   if(k===0)put('bead',red,s*.426,.77,.605,.102);
   if(k===1)put('shell',0x843922,s*.282,.853,-.424,.328,.25,.846);
   if(k===2)put('shell',0x76ba3f,s*.539,.309,-.116,.204,.258,.54);
  }
  if(k===2){put('shell',tint,0,.273,-1.232,.248,.21,.879);put('shell',0xff7092,0,.316,1.286,.106,.09,.616);}
 }
 b.pop();
}
