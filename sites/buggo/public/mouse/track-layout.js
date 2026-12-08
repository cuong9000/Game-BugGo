import {CatmullRomCurve3,Vector3} from '../house/vendor.js';
import {TRACK_LENGTH} from './engine.js';
// One arc-length sampler serves rendering, car placement, AI, pickups and camera.
const points=[[14,0],[15,7],[9,13],[2,15],[-6,13],[-14,8],[-15,0],[-13,-9],[-5,-14],[3,-15],[11,-12],[15,-6]].map(([x,z])=>new Vector3(x,0,z));
const source=new CatmullRomCurve3(points,true,'centripetal'),factor=TRACK_LENGTH/source.getLength();for(const p of points)p.multiplyScalar(factor);
export const RACING_LINE=new CatmullRomCurve3(points,true,'centripetal');RACING_LINE.arcLengthDivisions=1024;RACING_LINE.updateArcLengths();
const position=new Vector3(),tangent=new Vector3();
export function sampleRacingTrack(progress,lane=0){const phase=((progress/TRACK_LENGTH)%1+1)%1;RACING_LINE.getPointAt(phase,position);RACING_LINE.getTangentAt(phase,tangent);let y=0;for(const centre of [.23,.73]){const d=Math.abs(phase-centre);if(d<.07)y=.55*Math.cos(d/.07*Math.PI/2)**2;}return{x:position.x+tangent.z*lane,z:position.z-tangent.x*lane,y,heading:Math.atan2(tangent.x,tangent.z)};}
