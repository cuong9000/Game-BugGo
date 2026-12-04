// First Web: five authored puzzles. Coordinates are in the XY gameplay plane.
export const SPIDER_STEP = 1 / 60;
export const FIRST_WEB = Object.freeze([
  {id:1,name:'First Cut',prey:[0,4.5],target:[0,1.15],ropes:[{id:'a',anchor:[0,6.3],length:1.8}],stars:[[0,3.8],[0,2.9],[0,2.05]],optimalCuts:1,hint:'Vuốt ngang qua sợi tơ để ruồi rơi xuống nhện.'},
  {id:2,name:'Swing Together',prey:[0,4.5],target:[1.75,1.15],ropes:[{id:'a',anchor:[-2,6.25],length:2.66},{id:'b',anchor:[2,6.25],length:2.66}],stars:[[.65,4.05],[1.2,3.2],[1.6,2.25]],optimalCuts:2,hint:'Cắt sợi bên trái trước để ruồi đu sang phải, rồi cắt sợi còn lại.'},
  {id:3,name:'Wrong Direction',prey:[0,4.5],target:[-1.75,1.15],ropes:[{id:'a',anchor:[-2,6.25],length:2.66},{id:'b',anchor:[2,6.25],length:2.66}],stars:[[-.65,4.05],[-1.2,3.2],[-1.6,2.25]],optimalCuts:2,hint:'Nhện ở bên trái. Hãy chọn sợi khiến ruồi đu đúng hướng.'},
  {id:4,name:'Three Threads',prey:[0,4.5],target:[1.75,1.15],ropes:[{id:'a',anchor:[-2,6.25],length:2.66},{id:'b',anchor:[0,6.3],length:1.8},{id:'c',anchor:[2,6.25],length:2.66}],stars:[[.65,4.05],[1.2,3.2],[1.6,2.25]],optimalCuts:3,hint:'Cắt sợi giữa và sợi bên trái, chờ ruồi đu rồi cắt sợi bên phải.'},
  {id:5,name:'First Perfect Web',prey:[0,4.5],target:[1.8,1.15],ropes:[{id:'a',anchor:[-2,6.25],length:2.66},{id:'b',anchor:[0,6.3],length:1.8},{id:'c',anchor:[2,6.25],length:2.66}],stars:[[.65,4.05],[1.2,3.2],[1.6,2.25]],obstacles:[{x:-.4,y:2.25,w:1.35,h:.38}],optimalCuts:3,hint:'Đu sang phải để tránh khối đá, rồi thả ruồi xuống nhện.'}
]);
