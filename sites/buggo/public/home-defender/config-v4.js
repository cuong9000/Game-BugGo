import {GameplayBalanceConfig} from './gameplay-balance-config-v4.js';

export const DEFENDER_STEP=1/30;
export const WAVE_SECONDS=Object.freeze(Array(10).fill(GameplayBalanceConfig.waveSeconds));
export const ARENA=Object.freeze({x:8.2,z:5.8,maxEnemies:75,spawnWarning:.65});
export const ENEMIES=Object.freeze({
 mosquito:{hp:10,speed:2.8,damage:5,radius:.35,score:8,color:0x579396,flying:true},
 fly:{hp:8,speed:3.2,damage:4,radius:.32,score:8,color:0x6f9ba0,flying:true},
 ant:{hp:15,speed:2.1,damage:6,radius:.37,score:10,color:0xcf7044},
 cockroach:{hp:34,speed:1.6,damage:9,radius:.55,score:18,color:0xa85430,armor:.18},
 spider:{hp:20,speed:2,damage:7,radius:.45,score:13,color:0xd57739,slow:true},
 rat:{hp:29,speed:2.7,damage:9,radius:.55,score:17,color:0xaaa5a8},
 bee:{hp:18,speed:3.1,damage:8,radius:.4,score:14,color:0xe9ae3d,flying:true}
});
export const WEAPONS=Object.freeze({
 electric:{name:'Vợt muỗi điện',cost:7,damage:11,range:1.65,cooldown:.72,color:0xffd85c,mode:'arc'},
 spray:{name:'Bình xịt',cost:8,damage:4,range:3.1,cooldown:.45,color:0x92d58e,mode:'cone'},
 swatter:{name:'Vỉ đập ruồi',cost:7,damage:14,range:1.4,cooldown:.8,color:0xf3a47e,mode:'melee'},
 vacuum:{name:'Máy hút bụi',cost:9,damage:5,range:3.5,cooldown:.55,color:0x9ec4d9,mode:'vacuum'},
 zapper:{name:'Đèn bắt côn trùng',cost:10,damage:8,range:3.4,cooldown:1.1,color:0xb4a8e7,mode:'pulse'},
 wind:{name:'Quạt mini',cost:8,damage:5,range:3,cooldown:.6,color:0x8bd4d0,mode:'push'},
 trap:{name:'Bẫy dính',cost:7,damage:5,range:2.4,cooldown:1.15,color:0xc9b58a,mode:'slow'},
 gun:{name:'Súng bắn côn trùng',cost:11,damage:12,range:6.2,cooldown:.85,color:0xffc65b,mode:'projectile',projectileSpeed:11}
});
export const BOSS_TYPES=Object.freeze({
 mosquito:{name:'Muỗi Chúa',hp:180,speed:3,damage:11,color:0x3c898f,attacks:['charge','summon','storm']},
 spider:{name:'Nhện Săn Mồi',hp:215,speed:2.2,damage:12,color:0xc9713c,attacks:['web','jump','summon']},
 rat:{name:'Chuột Đầu Đàn',hp:245,speed:2.7,damage:14,color:0xaca4aa,attacks:['charge','sweep','throw']},
 ant:{name:'Kiến Chúa',hp:230,speed:2,damage:11,color:0xc9603c,attacks:['summon','shield','formation']},
 cockroach:{name:'Gián Thiết Giáp',hp:265,speed:2.2,damage:15,color:0x9f5232,attacks:['shield','charge','storm']}
});
export const PLAYER_LEVEL_XP=Object.freeze([0,8,20,36,56,80,108,140,176,216]);
export const PET_LEVEL_XP=Object.freeze([0,18,45,80]);
export const SHOP_RARITY=Object.freeze({common:{name:'Thường',color:'#827f86',cost:1,level:1},uncommon:{name:'Khá',color:'#4f9fcf',cost:1.45,level:1},rare:{name:'Hiếm',color:'#a476cc',cost:2.2,level:2},legendary:{name:'Huyền thoại',color:'#d75852',cost:3.4,level:3}});
export const UPGRADE_POOL=Object.freeze([
 {id:'damage',name:'Sức mạnh',detail:'+20% sát thương'},
 {id:'speed',name:'Chân nhanh',detail:'+12% tốc độ'},
 {id:'health',name:'Bền bỉ',detail:'+20 HP tối đa và hồi 20 HP'},
 {id:'armor',name:'Áo chắn',detail:'+8% giảm sát thương'},
 {id:'range',name:'Tầm xa',detail:'+12% tầm đánh'},
 {id:'pet',name:'Bạn đồng hành',detail:'+20% sát thương Pet'},
 {id:'magnet',name:'Nam châm',detail:'+0.4m hút tinh thể'},
 {id:'attackSpeed',name:'Nhanh tay',detail:'+12% tốc độ tấn công'},
 {id:'dodge',name:'Né tránh',detail:'+5% cơ hội né đòn'},
 {id:'critChance',name:'Mắt tinh',detail:'+7% cơ hội chí mạng'},
 {id:'critDamage',name:'Đòn hiểm',detail:'+20% sát thương chí mạng'},
 {id:'regen',name:'Hồi sức',detail:'+0.2 HP mỗi giây'},
 {id:'lifeSteal',name:'Hút sinh lực',detail:'+4% sát thương hồi HP'},
 {id:'knockback',name:'Đẩy lùi',detail:'+0.16m đẩy lùi'},
 {id:'petSpeed',name:'Lưỡi nhanh',detail:'+12% tốc độ Pet tấn công'},
 {id:'petXp',name:'Bồi dưỡng Pet',detail:'+20% EXP Pet'},
 {id:'luck',name:'Vận may',detail:'+8% cơ hội vật phẩm hiếm'}
]);
