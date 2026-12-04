// Stable room IDs remain separate from score/game IDs so existing links and scores survive.
const manifests = [
  {id:'hungry-gecko',gameId:'hungry-gecko',roomId:'hungry-gecko',name:'Tắc kè săn mồi',room:'Phòng khách',icon:'sofa',tone:'lime',status:'active',art:'/assets/hungry-gecko-3d.jpg',version:'1',capabilities:['score','timer','level','audio'],load:()=>import('./adapters/gecko.js')},
  {id:'mouse-smash',gameId:'cheese-heist',roomId:'mouse-smash',name:'Chuột trộm phô mai',room:'Phòng bếp',icon:'cooking',tone:'peach',status:'active',version:'2',capabilities:['score','level','audio'],load:()=>import('./adapters/mouse.js')},
  {id:'ant-smash',gameId:'ant-colony',roomId:'ant-smash',name:'Kiến vận chuyển',room:'Phòng kho',icon:'box',tone:'sand',status:'active',version:'1',capabilities:['score','timer','level','health','audio'],load:()=>import('./adapters/ant.js')},
  {id:'crazy-fly',gameId:'home-defender',roomId:'crazy-fly',name:'BugGO Home Defender',room:'Phòng ngủ',icon:'bed',tone:'rose',status:'active',version:'2',capabilities:['score','timer','level','health','audio'],load:()=>import('./adapters/home-defender.js')},
  {id:'jumping-box',gameId:'spider-web-master',roomId:'jumping-box',name:'Nhện giăng tơ',room:'Phòng tắm',icon:'bath',tone:'blue',status:'active',version:'2',capabilities:['level','audio'],load:()=>import('./adapters/spider.js')},
  {id:'ninja-cat',gameId:'cockroach-survival',roomId:'ninja-cat',name:'Gián sinh tồn',room:'Phòng ăn',icon:'meal',tone:'mint',status:'active',version:'1',capabilities:['score','timer','level','health','audio'],load:()=>import('./adapters/roach.js')}
];

export const games = Object.freeze(manifests.map(manifest=>Object.freeze({...manifest,capabilities:Object.freeze(manifest.capabilities)})));
const byRoom = new Map(games.map(game=>[game.roomId,game]));
const byGame = new Map(games.map(game=>[game.gameId,game]));
if(byRoom.size!==games.length||byGame.size!==games.length)throw new Error('Duplicate BugGO game or room ID');
export const gameForRoom = roomId=>byRoom.get(roomId)??null;
export const gameForScore = gameId=>byGame.get(gameId)??null;
