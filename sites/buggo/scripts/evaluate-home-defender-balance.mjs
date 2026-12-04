import {HomeDefender} from '../public/home-defender/engine.js';

const results=[];
for(const seed of [3,11,29,57,91]){
 const game=new HomeDefender(seed);game.start();game.player.invulnerable=Infinity;
 let steps=0;
 while(game.wave<=9&&steps<19000){steps++;
  if(game.state==='playing')game.step();
  else if(game.state==='levelup'){
   const preferred=game.levelChoices.findIndex(choice=>['damage','attackSpeed','pet'].includes(choice.id));game.upgrade(preferred>=0?preferred:0);
  }else if(game.state==='shop'){
   const pet=game.shop.findIndex(item=>item?.type==='pet'&&!game.pet.owned&&item.cost<=game.coins);
   if(pet>=0)game.buy(pet);
   for(let i=0;i<game.shop.length;i++)if(game.shop[i]?.type==='weapon'&&game.weapons.length<6&&game.shop[i].cost<=game.coins)game.buy(i);
   game.nextWave();
  }else break;
  game.events.length=0;
 }
 const loadout=game.weapons.map(item=>`${item.type}:${item.level}`),coins=game.coins,level=game.level,petLevel=game.pet.owned?game.pet.level:0;
 for(let i=0;i<1800&&game.state==='playing';i++)game.step();
 results.push({seed,wave:game.wave,state:game.state,coinsBeforeBoss:coins,score:game.score,levelBeforeBoss:level,petLevelBeforeBoss:petLevel,kills:game.kills,weapons:loadout,steps});
}
console.log(JSON.stringify(results));
