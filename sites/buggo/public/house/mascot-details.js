// Same warm colours and curved smile as the three house mascots in house-art.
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
