// Home Defender V4 economy and spawn tuning. Integer crystal pips keep drops
// deterministic for replay while avoiding fractional currency in the HUD.
export const GameplayBalanceConfig=Object.freeze({
 waveSeconds:60,
 previousWaveSeconds:Object.freeze([20,25,30,35,40,45,50,55,60,90]),
 spawnMultiplier:2,
 scoreFactor:.4,
 normalCrystalPipsPerKill:2,
 normalCrystalPipsPerDrop:5,
 normalCrystalInitialPips:3,
 eliteCrystalValue:2,
 experienceFactor:.6,
 enemyExperience:Object.freeze({mosquito:1,fly:1,ant:1,cockroach:1.5,spider:1.3,rat:1.4,bee:1.2}),
 bossExperience:18,
 initialSpawnSeconds:.7,
 nextWaveSpawnSeconds:.6
});

export function spawnPace(wave){return GameplayBalanceConfig.waveSeconds/GameplayBalanceConfig.previousWaveSeconds[wave-1];}
export function spawnInterval(wave){return Math.max(.38,1.5-wave*.11)*spawnPace(wave)/GameplayBalanceConfig.spawnMultiplier;}
export function enemyScore(type,elite=false){
 const baseScore={mosquito:8,fly:8,ant:10,cockroach:18,spider:13,rat:17,bee:14}[type];
 if(baseScore===undefined)throw new RangeError('Unknown enemy');
 return Math.max(1,Math.round(baseScore*(elite?2:1)*GameplayBalanceConfig.scoreFactor));
}
export function enemyExperience(type,crystalValue){
 return Math.round(crystalValue*GameplayBalanceConfig.experienceFactor*(GameplayBalanceConfig.enemyExperience[type]??1)*100)/100;
}
