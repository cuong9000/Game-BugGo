import {dark,iron,steel,silver,brass,amber,ice,mint,pi,sides} from './foundry-kit.js';

// Top-down painted steel. UVs run from the far edge to the near edge, so
// markings and dents stay attached to the same points as the camera moves.
export function deckPaint(size=1536){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=size;
 const c=canvas.getContext('2d');c.scale(size/1536,size/1536);
 let seed=279;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function rect(color,x,y,w,h){c.fillStyle=color;c.fillRect(x,y,w,h);}
 function line(color,w,...points){
  c.beginPath();c.strokeStyle=color;c.lineWidth=w;
  for(let j=0;j<points.length;j+=2)c.lineTo(points[j],points[j+1]);
  c.stroke();
 }
 function circle(x,y,r,color){c.beginPath();c.arc(x,y,r,0,2*pi);c.fillStyle=color;c.fill();}
 rect('#122135',0,0,1536,1536);
 for(let i=0;i<8;i++)for(let j=0;j<8;j++){
  c.save();c.translate(i*192,j*192);
  c.beginPath();c.moveTo(11,2);c.lineTo(181,2);c.lineTo(190,11);c.lineTo(190,181);
  c.lineTo(181,190);c.lineTo(11,190);c.lineTo(2,181);c.lineTo(2,11);c.closePath();
  const metal=c.createLinearGradient(0,0,120,210);
  metal.addColorStop(0,'#465d74');metal.addColorStop(1,'#35485e');
  c.fillStyle=metal;c.fill();c.clip();rect('rgba(7,26,49,'+rand()*.19+')',0,0,192,192);
  line('#8195a780',2,2,180,2,11,11,2,185,2);line('#1c3145',4,7,190,185,190,190,183,190,8);
  for(const x of [12,180])for(const y of [12,180]){
   circle(x,y+1,4,'#19293e');circle(x,y,3,'#69809a');line('#263a50',1,x-2,y+1,x+2,y-1);
  }
  for(let m=0;m<80;m++){
   const x=rand()*190,y=rand()*190;
   line(m%3?'#000e210e':'#eefcff13',rand()*1.4,x,y,x+rand()*55,y-rand()*5);
  }
  if((i+2*j)%5===1){
   rect('#34475d',56,155,80,24);
   for(let m=0;m<9;m++){rect('#142739',62+m*8,159,4,15);rect('#617895',62+m*8,174,4,1.5);}
  }
  c.restore();
 }
 // Dual carriageway, recessed seams and numbering.
 for(const side of sides){
  const x=768+side*244;
  rect('#ffc54363',x,64,3,1408);rect('#ffc54344',x-10*side,64,2,1408);
  for(let j=100;j<1440;j+=86)rect('#ffc54384',x+side*5,j,5,31);
  for(let j=0;j<4;j++){
   c.save();c.translate(768+side*474,217+j*346);c.rotate(-pi/2);
   c.font='900 53px Arial';c.fillStyle='#adc7dd1b';c.fillText('0'+(4-j),-90,-7);
   rect('#a6ccdc22',-91,0,182,4);c.restore();
  }
 }
 for(let j=0;j<4;j++){
  c.save();c.translate(768,768);c.rotate(j*pi/2);c.translate(-768,-768);
  rect('#0c1e34',0,0,1536,41);rect('#9eafb9',0,41,1536,3);
  for(let i=0;i<1550;i+=48)line('#e9a433',18,i,33,i+24,8);
  for(let i=0;i<1500;i+=192)rect('#68edfb',i+62,51,68,3);
  c.restore();
 }
 const light=c.createRadialGradient(768,722,466,768,722,1040);
 light.addColorStop(0,'#00192800');light.addColorStop(1,'#051022a8');rect(light,0,0,1536,1536);
 for(let i=0;i<16500;i++)rect(i%3?'#000b191f':'#afebff18',rand()*1536,rand()*1536,rand()*3,rand()*2);
 return canvas;
}

function crate(b,r,h){
 const {put}=b;
 put('box',0xbd5218,0,h*.5,0,1.7*r,h,1.49*r);
 put('box',brass,0,h,0,1.78*r,.126,1.57*r);
 for(const s of sides){
  put('box',iron,s*.68*r,h*.52,0,.18*r,h+.18,r*1.63);
  put('box',steel,s*.68*r,h+.126,0,.081*r,.03,r*1.59);
  put('box',dark,0,h*.5,s*.756*r,r*1.01,h*.75,.04);
  put('box',brass,0,h*.5,s*.78*r,r*.93,h*.64,.06);
  put('box',iron,0,h+.106,s*.67*r,r*1.74,.08,.136*r);
  put('box',0xf37d0b,0,h+.083,0,1.04*r,.051,.111*r,0,s*.77);
  for(const t of sides){
   put('box',iron,s*.804*r,h*.52,t*.695*r,.223*r,h+.22,.238*r);
   put('box',silver,s*.805*r,h+.146,t*.691*r,.115*r,.03,.122*r);
  }
 }
 put('box',dark,0,h+.133,0,.58*r,.07,.58*r,0,.785);
 put('box',amber,0,h+.185,0,.367*r,.053,.367*r,0,.785);
}

function reactor(b,r){
 const {put}=b;
 put('tube',0x10768c,0,1.164,0,r*.794,2.28,r*.794);
 for(const y of [.2,.391,1.765,2.125]){
  put('tube',dark,0,y,0,r*.867,.18,r*.867);
  put('tube',steel,0,y+.063,0,r*.88,.072,r*.88);
 }
 for(let i=0;i<8;i++){
  b.push(0,0,0,i*pi/4);
  put('box',iron,0,1.12,.792*r,.254,1.36,.206);
  put('strip',ice,0,1.16,.899*r,.077,.893,.028);
  b.pop();
 }
 put('tube',steel,0,2.288,0,r*.887,.144,r*.887);
 put('tube',dark,0,2.365,0,r*.703,.062,r*.703);
 put('ring',ice,0,2.408,0,r*.626,r*.626,1,-pi/2);
 put('hex',iron,0,2.433,0,r*.48,.16,r*.48);
 put('hex',brass,0,2.535,0,r*.374,.111,r*.374);
 put('hex',dark,0,2.61,0,r*.194,.046,r*.194);
}

function nest(b){
 const {put}=b;
 b.push(0,0,9);
 b.shadow(.04,.07,2.13,2.08);
 put('tube',dark,0,.006,0,1.981,.076,1.981);
 put('ring',mint,0,.062,0,1.421,1.421,1,-pi/2);
 for(let j=0;j<12;j++){
  b.push(0,0,0,j*pi/6);
  put('box',iron,0,.113,1.718,.814,.164,.473);
  put('box',steel,0,.208,1.765,.721,.075,.327);
  put('strip',mint,0,.26,1.803,.442,.03,.087);
  put('box',dark,0,.156,1.494,.528,.136,.183);
  put('box',0x184152,0,.049,.884,.341,.012,.658,0,.302);
  if(j%3===0)for(const s of sides)put('strip',mint,s*.11,.073,1.132,.336,.022,.082,0,-s*.66);
  b.pop();
 }
 put('hex',iron,0,.05,0,.594,.036,.594);
 put('hex',0x177f65,0,.073,0,.461,.013,.461);
 b.pop();
}

// Cut-away perimeter with power rails, twin coolant lines and furnace vents.
function border(b){
 const {put}=b;
 put('box',0x0b1326,0,-4.01,0,150,.4,150);
 for(let j=0;j<4;j++){
  b.push(0,0,0,j*pi/2);
  put('box',dark,0,-.67,12.636,26,1.22,.396);
  put('box',steel,0,-.08,12.56,25.21,.185,.199);
  put('box',iron,0,-2.43,14.72,30,.27,3.62);
  put('box',dark,0,-.79,17,35,1.72,1.04);
  for(let k=-3;k<=3;k++){
   const x=k*3.56;
   put('box',iron,x,.089,12.707,3.44,.273,.342);
   put('strip',0xff9922,x,.247,12.707,2.09,.052,.121);
   put('box',steel,x,-.538,13.368,.49,.541,1.725);
   put('box',dark,x,-.362,13.41,.371,.236,1.407);
   put('strip',0xff4d16,x,-2.224,15.045,3.42,.1,1.298);
   for(let m=-4;m<=4;m++)put('box',iron,x+.387*m,-2.06,15.05,.143,.18,1.52);
   for(const d of [13.384,16.082]){
    put('tube',d<14?0xad391d:0x296d89,x,-1.168,d,.417,3.61,.417,0,0,pi/2);
    for(const s of sides)put('tube',steel,x+s*1.273,-1.168,d,.463,.173,.463,0,0,pi/2);
   }
   put('box',iron,x,-.174,17.075,3.127,.79,1.278);
   put('box',steel,x,.26,17.075,3.071,.19,.964);
   for(let m=-2;m<=2;m++)put('box',dark,x+m*.314,.39,17.07,.202,.095,.735,0,.25);
   for(const s of sides)put('strip',ice,x+s*1.24,.39,17.075,.089,.093,.68);
  }
  for(let k=-5;k<=5;k++){
   const x=k*3.851,h=1.07+Math.cos(k*4+j)*.76;
   put('box',0x16223b,x,-3.827+h,19.85,3.69,h*2,4.42);
   put('box',iron,x,-3.81+2*h,19.824,3.39,.182,4);
   for(let m=0;m<4;m++)put('box',dark,x,-3.68+2*h,18.77+m*.611,2.91,.12,.217);
  }
  b.pop();
 }
}

export function buildDepot(b,config){
 const {put}=b;
 border(b);nest(b);
 for(const {x,z,r,type} of config.obstacles){
  b.push(x,0,z,type==='bottle'?.178:-.13);
  b.shadow(.11,.125,r*1.136,r*1.06);
  if(type==='bottle')reactor(b,r);
  else if(type==='box')crate(b,r,1.26*r);
  else{
   crate(b,.87*r,.742);
   b.push(-.16,.855,0,.379);crate(b,.56,.683);b.pop();
  }
  b.pop();
 }
 for(const {x,z,r,type} of config.terrain){
  b.push(x,0,z);
  put('tube',dark,0,-.004,0,r,.04,r);
  if(type==='water'){
   put('tube',0x06668d,0,.013,0,r*.968,.024,r*.968);
   put('shell',0x0999bf,-.087,.032,.038,r*.897,.045,r*.886);
   for(let j=0;j<3;j++){
    const rad=.29+j*.374;
    for(const s of sides)put('arc',j%2?0x3dc1e5:0x7debf4,-.216,.081,.117,rad,rad*.84,1,-pi/2,0,s*pi*.54+j*.29);
   }
   for(const [x,z] of [[.93,-.54],[-.93,.611],[.41,.918]]){
    put('shell',0x59d9ef,x,.071,z,.116,.095,.116);
    put('dot',0xb9fcff,x-.03,.144,z,.063,.026,.048);
   }
   for(let i=0;i<4;i++)put('arc',0x299cc2,0,.046,0,r*.981,r*.98,1,-pi/2,0,i*pi/2);
  }else{
   for(let i=0;i<6;i++){
    b.push(0,0,0,i*pi/3);
    put('box',iron,0,.023,.845,.743,.026,.657,0,.426);
    put('strip',0xff6318,0,.045,.436,.054,.012,.943,0,-.357);
    b.pop();
   }
  }
  b.pop();
 }
 b.end();
}
