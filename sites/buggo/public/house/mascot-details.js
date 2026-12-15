// Same warm colours and curved smile as the house mascots in house-art.
import {ExtrudeGeometry,Shape} from './vendor.js';

export const mascotColors=Object.freeze({
  white:0xfff9eb, iris:0xa36629, pupil:0x241410, mouth:0x571d1a, tongue:0xe97a7e,
  ant:0xe97555, thorax:0xdd6d48, abdomen:0xa84b33, leg:0x703c3a,
  spider:0xf19145, arch:0xe5813e, foot:0x904e3a
});

// A single indexed mesh also works with the instanced worker ants.
export function mascotSmile(){
  const path=new Shape();
  path.moveTo(-.94,.19);
  path.bezierCurveTo(-.57,-.03,.29,-.04,.83,.30);
  path.bezierCurveTo(.99,.40,.97,.10,.77,-.20);
  path.bezierCurveTo(.54,-.60,.08,-.79,-.30,-.65);
  path.bezierCurveTo(-.68,-.50,-.92,-.15,-.94,.19);
  const geometry=new ExtrudeGeometry(path,{depth:.05,curveSegments:5,bevelSize:.036,bevelThickness:.032,bevelSegments:1});
  geometry.setIndex(Array.from({length:geometry.attributes.position.count},(_,i)=>i));
  return geometry;
}

// Same eye profile as eyes() in scripts/house-art.mjs, local to a blink pivot.
// The narrow amber rim sits behind the pupil and both catchlights.
export function paintMascotEye(eye,ball,radius,look){
 const dot=(color,x,y,z,w,h,d)=>ball(eye,color,x*radius,y*radius,z*radius,w*radius,h*radius,d*radius);
 const x=look/radius;
 dot(mascotColors.white,0,0,0,1,1.115,.73);
 dot(mascotColors.iris,x,.08,.552,.665,.78,.35);
 dot(mascotColors.pupil,x,.08,.58,.637,.752,.365);
 dot(0xffffff,x-.17,.38,.897,.19,.19,.08);
 dot(0xfff9e8,x+.181,-.188,.919,.07,.074,.038);
}
