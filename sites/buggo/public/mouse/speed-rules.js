// Shared by every combat racer; cosmetic character variants do not affect speed.
export function advanceRacerSpeed(speed,{lane=0,boost=false,driftBoost=false,stunned=false,throttle=1},config){
 const edge=Math.abs(lane)>=config.edgeStart;
 const limit=edge?config.maxSpeed*config.edgeSpeedFactor:config.maxSpeed+(boost?config.nitroExtraSpeed:0)+(driftBoost?2.5:0);
 const acceleration=stunned?0:config.acceleration*throttle+(boost?config.nitroAcceleration:0);
 return Math.max(0,Math.min(limit,speed+(acceleration-config.drag)*config.step));
}
