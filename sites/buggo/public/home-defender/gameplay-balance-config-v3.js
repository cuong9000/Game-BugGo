// V3 tuning is kept apart from combat logic so wave, spawn and EXP pacing can
// be adjusted together without changing score or crystal rewards.
export const GameplayBalanceConfig=Object.freeze({
 waveSeconds:60,
 previousWaveSeconds:Object.freeze([20,25,30,35,40,45,50,55,60,90]),
 experienceFactor:.6,
 enemyExperience:Object.freeze({mosquito:1,fly:1,ant:1,cockroach:1.5,spider:1.3,rat:1.4,bee:1.2}),
 bossExperience:18,
 initialSpawnSeconds:.7,
 nextWaveSpawnSeconds:.6
});

export function spawnPace(wave){return GameplayBalanceConfig.waveSeconds/GameplayBalanceConfig.previousWaveSeconds[wave-1];}
export function spawnInterval(wave){return Math.max(.38,1.5-wave*.11)*spawnPace(wave);}
export function enemyExperience(type,crystalValue){
 return Math.round(crystalValue*GameplayBalanceConfig.experienceFactor*(GameplayBalanceConfig.enemyExperience[type]??1)*100)/100;
}
