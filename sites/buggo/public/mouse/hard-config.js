export const RACING_HARD=Object.freeze({aiItemRate:1.25,hazardRate:1.3,hazardWarning:1.5,sideCheeseLane:1.7});
// The second-lap sweeper is unchanged. Increase encounter rate only from lap3.
export function sweeperSchedule(length){const positions=[1.68*length];for(let p=2.68*length;p<5*length;p+=length/RACING_HARD.hazardRate)positions.push(p);return Object.freeze(positions);}
export function chooseAIItem(owner,racers,projectiles,random){
 const active=racers.filter(r=>r!==owner&&r.finishedAt==null),ahead=active.filter(r=>r.progress>owner.progress).sort((a,b)=>a.progress-b.progress)[0],behind=active.some(r=>r.progress<owner.progress&&owner.progress-r.progress<7);
 const incoming=projectiles.some(p=>p.owner!==owner&&Math.abs(p.progress-owner.progress)<8&&Math.abs(p.lane-owner.lane)<1.2);
 const pool=incoming&&owner.shield<=0?['shield','golden','electric']:ahead&&ahead.progress-owner.progress<7?['electric','beetle','tomato','acorn']:ahead?['rocket','golden','beetle']:behind?['honey','shield','rocket']:['rocket','golden','shield'];
 return pool[Math.floor(random()*pool.length)];
}
