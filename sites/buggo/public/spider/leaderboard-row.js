import {avatar,icon,safe} from '../ui.js';
export function spiderRankingRow(entry,currentUserId){
 return `<li class="ranking-row ranking-row--spider">
  <span class="rank-number ${entry.rank<=3?'podium-'+entry.rank:''}">${entry.rank}</span>
  ${avatar(entry.name,entry.avatar,entry.avatarUrl)}
  <div class="ranking-player"><strong>${safe(entry.name)}${entry.id===currentUserId?' <small class="tag">Bạn</small>':''}</strong>
   <small class="ranking-stars" aria-label="${entry.score} sao"><span class="ranking-star-count">${entry.score}</span>${icon('star',15)}</small></div>
  <div class="ranking-score ranking-score--spider"><b class="ranking-levels" aria-label="${entry.levels} màn hoàn thành">${icon('flag',19)}<span class="ranking-level-count">${entry.levels}</span></b></div>
 </li>`;
}
