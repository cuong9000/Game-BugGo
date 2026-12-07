import {Group} from '../house/vendor.js';
export function buildEnvironment(art,chapter){
 const root=new Group();
 const colors=[{sky:0xc2e9dd,floor:0x89b97b,wall:0xd6e5bd,wood:0xbb916a},{sky:0xbfcacb,floor:0x709b83,wall:0xa8b9b1,wood:0xa18d75},{sky:0xdfc9a1,floor:0xbb996d,wall:0xe1d0ac,wood:0xa87e54},{sky:0x7788a9,floor:0x6b7894,wall:0x8893ad,wood:0x9490b4},{sky:0xc9e8d4,floor:0x9ac59a,wall:0xdde4b9,wood:0xc7a36d}][chapter-1];
 const mesh=(...args)=>art.mesh(root,...args);
 mesh('box',colors.sky,0,3.7,-3,100,100,.15,'basic');mesh('box',colors.wall,0,3.5,-1.4,11,8,.25);mesh('box',colors.floor,0,-.1,0,12,.3,4);
 if(chapter===1){
  for(let i=0;i<13;i++)mesh('box',i%2?0xcdb28b:0xdac49b,(i-6)*.85,.7,-.9,.5,1.55,.12);
  for(const x of[-5.1,5.1]){mesh('stem',0x9a7856,x,2.6,-.65,.20,5.5,.20).rotation.z=x<0?-.1:.1;for(let i=0;i<5;i++){const branch=mesh('stem',colors.wood,x+(x<0?.4:-.4),4+i*.44,-.7,.08,1.4,.08);branch.rotation.z=x<0?-1.1:1.1;const leaf=mesh('leaf',i%2?0x89b677:0x72a56b,x+(x<0?.7:-.7),4+i*.44,-.6,.6,.6,.6);leaf.rotation.z=x<0?-.8:.8;}}
  for(let i=0;i<14;i++){const x=Math.sin(i*2.3)*5.1;mesh('rock',i%2?0xa4b7a0:0xd5c7a5,x,.06,-.6+(i%3)*.3,.2+(i%3)*.08,.15,.2);const leaf=mesh('leaf',0x79a66b,x,.12,-.5,.28,.35,.3);leaf.rotation.z=i;mesh('round',[0xf1bb9e,0xf1d485,0xd694b2][i%3],x+.12,.43,-.5,.09,.07,.09);}
 }else if(chapter===2){
  for(const side of[-1,1])for(let i=0;i<4;i++){const x=side*(4.4+(i%2)*.3),y=.4+i*1.45;mesh('stem',0xd2c5a2,x,y+.2,-.65,.13,.8,.13);mesh('round',i%2?0xa382ad:0xc58e9e,x,y+.65,-.65,.65,.25,.5);for(let j=0;j<3;j++)mesh('round',0xf3dcc0,x+(j-1)*.24,y+.85,-.35,.05,.035,.05);}
  for(let i=0;i<8;i++){const vine=mesh('stem',0x7f9f7f,(i-3.5)*1.3,6.3,-1.0,.03,1.2+(i%3)*.5,.03);vine.rotation.z=Math.sin(i)*.3;mesh('round',0xdce6ad,(i-3.5)*1.3,5.6-(i%3)*.2,-.9,.04,.06,.04,'light');}
 }else if(chapter===3){
  for(const x of[-4.8,4.8]){for(let i=0;i<4;i++){mesh('box',colors.wood,x,.8+i*1.6,-.7,1.3,.13,.7);mesh('box',i%2?0xbe976c:0xc7a67e,x,.99+i*1.6,-.7,.65,.35,.42);}for(const side of[-.65,.65])mesh('box',0x8f8172,x+side,3.1,-.8,.08,6.4,.1);}
  mesh('box',0xa58d6c,0,5.5,-1.2,2.2,1.5,.1);mesh('box',0xffebbf,0,5.5,-1.12,1.9,1.25,.06,'basic');for(const x of[-.55,0,.55])mesh('box',0xb79d76,x,5.5,-1.04,.06,1.3,.05);
  for(let i=0;i<9;i++)mesh('box',i%2?0xbda17d:0xc9b18d,(i-4)*1.3,.04,0,1.2,.03,3);
 }else if(chapter===4){
  for(const side of[-1,1])for(let i=0;i<7;i++){mesh('rock',i%2?0x7b829b:0x9393a9,side*(4.8+(i%2)*.3),i*1.1,-.7,.7,.8,.65);const cone=mesh('cone',0xb3c6dd,side*(4.6+(i%2)*.1),.3+(i%3)*.35,-.4,.18,.7+(i%3)*.5,.2);cone.rotation.z=-side*.18;}
  for(let i=0;i<9;i++)mesh('cone',0x9b9bb7,(i-4)*1.15,7,-.5,.28,1+(i%3)*.3,.3).rotation.z=Math.PI;
  for(let i=0;i<10;i++)mesh('round',i%2?0xb4d9e8:0xc6b4dc,Math.sin(i*2.1)*4.7,.2+(i%4)*1.4,-.8,.04,.06,.04,'light');
 }else{
  for(const side of[-1,1]){mesh('stem',0xb4bd91,side*4.7,2.7,-.8,.6,5.7,.6);mesh('cone',0xd1a273,side*4.7,5.9,-.8,.9,1.1,.9);for(let i=0;i<3;i++)mesh('box',0xe5d7a5,side*4.7,1.4+i*1.4,-.13,.35,.46,.1);const flag=mesh('sail',0xe6a2b5,side*4.7,6.2,-.7,.4,.4,.4);flag.rotation.z=-.3;}
  mesh('box',0xdec98f,0,6.7,-.7,9.6,.25,.45);for(let i=0;i<9;i++){const leaf=mesh('leaf',i%2?0x8db07d:0xb5ca86,(i-4)*.9,6.5,-.5,.4,.45,.4);leaf.rotation.z=i%2?.8:-.8;}
  for(const x of[-3.5,3.5]){mesh('stem',0xbfa477,x,1.1,-.3,.035,2.2,.035);mesh('round',0xffdf95,x,2.1,-.3,.17,.22,.17,'light');}
 }
 art.batch(root);return root;
}
