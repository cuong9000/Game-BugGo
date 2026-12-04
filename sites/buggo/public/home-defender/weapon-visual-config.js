// Presentation only. The engine still decides which weapon levels can be earned.
export const WeaponVisualConfig=Object.freeze({
 1:Object.freeze({level:1,name:'Basic',color:'#000000',stroke:'#000000',fill:'none',fillOpacity:0,glow:0,particles:0,webglColor:0x000000,outline:true}),
 2:Object.freeze({level:2,name:'Uncommon',color:'#219653',stroke:'#176b3b',fill:'#219653',fillOpacity:.52,glow:0,particles:0,webglColor:0x219653,outline:false}),
 3:Object.freeze({level:3,name:'Rare',color:'#1976D2',stroke:'#105398',fill:'#1976D2',fillOpacity:.68,glow:.24,particles:0,webglColor:0x1976d2,outline:false}),
 4:Object.freeze({level:4,name:'Epic',color:'#9333EA',stroke:'#6e22ad',fill:'#9333EA',fillOpacity:.76,glow:.48,particles:3,webglColor:0x9333ea,outline:false}),
 5:Object.freeze({level:5,name:'Legendary',color:'#E6A000',stroke:'#9e6900',fill:'#E6A000',fillOpacity:.84,glow:.68,particles:5,webglColor:0xe6a000,outline:false})
});

export function weaponVisual(level){
 const normalized=Number.isFinite(level)?Math.min(5,Math.max(1,Math.trunc(level))):1;
 return WeaponVisualConfig[normalized];
}
