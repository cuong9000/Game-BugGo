export const NEST_CONFIG=Object.freeze({
 safeRadius:2.2,introRadius:4.8,learnSeconds:12,warningSeconds:1.35,attackSeconds:.65,hazardLifetime:3.8,maxHazards:2,hazardRadius:1.4,hazardAttempts:20,
 respawnImmunity:3,deliveryImmunity:.8,routeRefresh:.3,
 phases:Object.freeze([{at:0,name:'Thu thập',goal:'Nhặt thức ăn và mang về tổ',interval:12},{at:40,name:'Mở rộng tổ',goal:'Chọn đường tránh vùng đỏ để giao thức ăn',interval:5},{at:85,name:'Đưa đàn về tổ',goal:'Mưa tới! Hoàn thành chuyến giao cuối',interval:3}]),
 introFood:Object.freeze([{type:2,x:0,z:6.4},{type:1,x:-1.8,z:6.8},{type:3,x:2.4,z:6.3}]),
 skillHelp:Object.freeze(['Tăng tốc trong 5 giây','Mang đồ nặng với ít kiến hơn','Chặn một đòn nguy hiểm','Dừng vùng nguy hiểm trong 2 giây','Nhân đôi điểm giao trong 5 giây','Hút thức ăn nhỏ trong bán kính 4','Bổ sung kiến đến sức chứa hiện tại']),
 enemies:Object.freeze(['Nhện','Gián','Kẻ săn mồi','Kiến đối địch','Bàn tay']),
});
export const phaseAt=seconds=>seconds>=85?3:seconds>=40?2:1;
export const hazardActive=e=>e.age>=NEST_CONFIG.warningSeconds&&e.age<NEST_CONFIG.warningSeconds+NEST_CONFIG.attackSeconds;
export const hazardThreat=e=>e.age<NEST_CONFIG.warningSeconds+NEST_CONFIG.attackSeconds;
