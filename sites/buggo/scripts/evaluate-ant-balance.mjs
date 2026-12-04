import {Colony, CONFIG, distance} from '../public/ants/engine.js';

for (let seed = 1; seed <= 10; seed++) {
  const game = new Colony(seed);
  game.state = 'playing';
  while (game.state === 'playing') {
    if (game.tick % 30 === 0) {
      const leader = game.ants[0];
      const carrying = game.food.some(food => food.status === 'carry' && food.team.includes(leader.id));
      const target = carrying ? game.nest : game.food
        .filter(food => food.status === 'ground' && CONFIG.food[food.type][2] <= game.ants.length)
        .sort((left, right) => distance(leader, left) - distance(leader, right))[0];
      if (target) game.command({kind: 'target', x: target.x, z: target.z}, false);
    }
    game.step();
    game.events.length = 0;
  }
  console.log(JSON.stringify({seed, level: game.level, xp: game.xp, score: game.score,
    delivered: game.delivered, life: game.life, seconds: game.time}));
}
