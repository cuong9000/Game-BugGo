// First Web: five authored puzzles. Coordinates are in the XY gameplay plane.
export const SPIDER_STEP = 1 / 60;
export const SPIDER_ROUND_SECONDS = 20;
export const FIRST_WEB = Object.freeze([
  {id:1,name:'First Cut',prey:[0,4.5],target:[0,1.15],ropes:[{id:'a',anchor:[0,6.3],length:1.8}],stars:[[0,3.8],[0,2.9],[0,2.05]],optimalCuts:1,hint:'Vuốt ngang qua sợi tơ để ruồi rơi xuống nhện.'},
  {id:2,name:'Swing Together',prey:[0,4.5],target:[1.75,1.15],ropes:[{id:'a',anchor:[-2,6.25],length:2.66},{id:'b',anchor:[2,6.25],length:2.66}],stars:[[.65,4.05],[1.2,3.2],[1.6,2.25]],optimalCuts:2,hint:'Cắt sợi bên trái trước để ruồi đu sang phải, rồi cắt sợi còn lại.'},
  {id:3,name:'Wrong Direction',prey:[0,4.5],target:[-1.75,1.15],ropes:[{id:'a',anchor:[-2,6.25],length:2.66},{id:'b',anchor:[2,6.25],length:2.66}],stars:[[-.65,4.05],[-1.2,3.2],[-1.6,2.25]],optimalCuts:2,hint:'Nhện ở bên trái. Hãy chọn sợi khiến ruồi đu đúng hướng.'},
  {id:4,name:'Three Threads',prey:[0,4.5],target:[1.75,1.15],ropes:[{id:'a',anchor:[-2,6.25],length:2.66},{id:'b',anchor:[0,6.3],length:1.8},{id:'c',anchor:[2,6.25],length:2.66}],stars:[[.65,4.05],[1.2,3.2],[1.6,2.25]],optimalCuts:3,hint:'Cắt sợi giữa và sợi bên trái, chờ ruồi đu rồi cắt sợi bên phải.'},
  {id:5,name:'First Perfect Web',prey:[0,4.5],target:[1.8,1.15],ropes:[{id:'a',anchor:[-2,6.25],length:2.66},{id:'b',anchor:[0,6.3],length:1.8},{id:'c',anchor:[2,6.25],length:2.66}],stars:[[.65,4.05],[1.2,3.2],[1.6,2.25]],obstacles:[{x:-.4,y:2.25,w:1.35,h:.38}],optimalCuts:3,hint:'Đu sang phải để tránh khối đá, rồi thả ruồi xuống nhện.'}
]);

// The authored opening web remains unchanged. Later levels are generated from
// the same physics-safe puzzle family so progression can expand to 50 nodes
// without duplicating hand-tuned gameplay code.
const WORLDS = Object.freeze([
  { id: 1, name: 'Khu vườn xanh', tone: '#79b86b' },
  { id: 2, name: 'Rừng nấm kỳ bí', tone: '#9b7ac9' },
  { id: 3, name: 'Nhà kho bỏ hoang', tone: '#c58b58' },
  { id: 4, name: 'Hang động tơ nhện', tone: '#6f83bd' },
  { id: 5, name: 'Vương quốc côn trùng', tone: '#e2a84b' }
]);

function generatedLevel(id) {
  const world = Math.ceil(id / 10);
  const phase = id - 1;
  const side = id % 2 ? 1 : -1;
  const ropes = 3 + Math.min(2, Math.floor((id - 6) / 12));
  const anchors = ropes === 3 ? [-2, 0, 2] : [-2.8, -1, 1, 2.8];
  const targetX = side * (1.2 + (phase % 4) * .18);
  return {
    id, name: `Web ${id}`, world, worldName: WORLDS[world - 1].name,
    worldTone: WORLDS[world - 1].tone,
    prey: [0, 4.5], target: [targetX, 1.15],
    ropes: anchors.slice(0, ropes).map((x, index) => ({ id: String.fromCharCode(97 + index), anchor: [x, 6.25], length: Math.abs(x) < .5 ? 1.8 : 2.66 })),
    stars: [[targetX * .38, 4.05], [targetX * .72, 3.2], [targetX * .9, 2.25]],
    obstacles: id > 15 ? [{ x: side * .35, y: 2.25, w: 1.15 + (id % 3) * .12, h: .38 }] : [],
    optimalCuts: ropes,
    roundSeconds: Math.max(14, 20 - Math.floor((id - 1) / 10)),
    difficulty: id <= 10 ? 'Easy' : id <= 20 ? 'Normal' : id <= 30 ? 'Hard' : id <= 40 ? 'Expert' : id < 50 ? 'Master' : 'Final Challenge',
    special: id % 10 === 0,
    hint: 'Cắt từng sợi tơ đúng thời điểm, giữ ruồi đi theo quỹ đạo an toàn.'
  };
}

export const SPIDER_WORLDS = WORLDS;
const authoredLevels = FIRST_WEB.map(spec => ({ ...spec, world: 1, worldName: WORLDS[0].name, worldTone: WORLDS[0].tone, roundSeconds: SPIDER_ROUND_SECONDS, difficulty: 'Easy', special: spec.id === 10 }));
export const SPIDER_LEVELS = Object.freeze([...authoredLevels, ...Array.from({ length: 45 }, (_, index) => generatedLevel(index + 6))]);
