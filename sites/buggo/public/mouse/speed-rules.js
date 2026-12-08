// Shared by every combat racer; cosmetic character variants do not affect speed.
export function advanceRacerSpeed(speed,{lane=0,boost=false,driftBoost=false,stunned=false,throttle=1},config){
 const edge=Math.abs(lane)>=config.edgeStart;
 const limit=edge?config.maxSpeed*config.edgeSpeedFactor:config.maxSpeed+(boost?config.nitroExtraSpeed:0)+(driftBoost?2.5:0);
 const reverse=throttle<0,acceleration=stunned?0:reverse?-config.brake:config.acceleration*throttle+(boost?config.nitroAcceleration:0);
 const drag=Math.sign(speed)*config.drag;
 return Math.max(-config.reverseSpeed,Math.min(limit,speed+(acceleration-drag)*config.step));
}
