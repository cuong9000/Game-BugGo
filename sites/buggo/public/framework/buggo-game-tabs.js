import {safe} from '../ui.js';

// Controlled tab component: the host owns data fetching and change events.
// Icons are transparent offline renders of the shared Three.js House models.
const foliage='<svg viewBox="0 0 40 100" aria-hidden="true"><path d="M30 95C4 70 32 48 13 6" fill="none" stroke="#4D8C25" stroke-width="4"/><g fill="#75B82A" stroke="#4D8C25" stroke-width="1.5"><path d="M23 78C0 82 1 62 5 57c16 0 22 9 18 21Z"/><path d="M19 55C40 54 39 36 35 31c-16 0-22 12-16 24Z"/><path d="M17 30C0 28 2 11 6 7c12 1 17 12 11 23Z"/></g><g fill="#fff8dd"><ellipse cx="15" cy="87" rx="5" ry="3"/><ellipse cx="15" cy="87" rx="5" ry="3" transform="rotate(60 15 87)"/><ellipse cx="15" cy="87" rx="5" ry="3" transform="rotate(120 15 87)"/></g><circle cx="15" cy="87" r="2" fill="#ffd461"/></svg>';
export function BugGoGameTabs({games,activeTab,panelId='ranking-content',idPrefix='ranking-tab-'}){
 return `<div class="buggo-tabs-frame"><span class="buggo-tabs-leaves buggo-tabs-leaves--left">${foliage}</span><div class="ranking-game-tabs buggo-game-tabs" role="tablist" aria-label="Chọn game">${games.map(game=>{const selected=game.gameId===activeTab;return `<button type="button" id="${safe(idPrefix+game.id)}" role="tab" data-ranking-game="${safe(game.gameId)}" aria-controls="${safe(panelId)}" aria-label="${safe(game.name)}" title="${safe(game.name)}" aria-selected="${selected}" tabindex="${selected?0:-1}"><img src="/assets/ranking-characters/${safe(game.id)}.webp" alt="" width="64" height="64" decoding="async"><span class="buggo-tab-rays" aria-hidden="true"></span></button>`;}).join('')}</div><span class="buggo-tabs-leaves buggo-tabs-leaves--right">${foliage}</span></div>`;
}
export function updateGameTabs(root,activeTab){
 root.querySelectorAll('[data-ranking-game]').forEach(button=>{const selected=button.dataset.rankingGame===activeTab;button.setAttribute('aria-selected',String(selected));button.tabIndex=selected?0:-1;});
}
