export const GeckoEvolutionConfig=Object.freeze([
 Object.freeze({level:1,name:'Gecko Bite',label:'Cắn cận chiến',color:'#92D86D',range:.76,acquire:3.5,cooldown:1.35,windup:.15,damage:1,targets:1,skill:'bite'}),
 Object.freeze({level:2,name:'Gecko Tongue Strike',label:'Phóng lưỡi',color:'#219653',range:3.5,acquire:4.2,cooldown:1.25,windup:.18,damage:1.15,targets:1,skill:'tongue'}),
 Object.freeze({level:3,name:'Gecko Sonic Roar',label:'Sóng âm',color:'#1976D2',range:2.6,acquire:4.3,cooldown:2.1,windup:.28,damage:.85,targets:75,skill:'sonic'}),
 Object.freeze({level:4,name:'Gecko Tail Cyclone',label:'Bão đuôi',color:'#9333EA',range:3.35,acquire:4.8,cooldown:4.2,windup:.35,damage:.95,targets:10,skill:'tail',hitInterval:.095})
]);

export function geckoStage(level){return GeckoEvolutionConfig[Math.min(3,Math.max(0,Math.trunc(level)-1))];}
