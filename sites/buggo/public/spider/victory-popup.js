import {GamePopup3D} from '../framework/game-popup.js';
import {applyForestResult} from '../framework/forest-game-over.js';

export function victoryStars(value){
 const stars=Math.max(0,Math.min(3,Math.trunc(Number(value)||0)));
 const path='M40 4 50 25 74 29 57 46 61 70 40 59 19 70 23 46 6 29 30 25Z';
 return `<header class="spider-victory-stars" role="img" aria-label="Đạt ${stars} trên 3 sao"><svg viewBox="0 0 280 126" aria-hidden="true"><defs><linearGradient id="spider-win-gold" x2=".8" y2="1"><stop stop-color="#fffaa7"/><stop offset=".5" stop-color="#ffdb3e"/><stop offset="1" stop-color="#ffb20b"/></linearGradient><linearGradient id="spider-win-silver" x2=".8" y2="1"><stop stop-color="#fffef3"/><stop offset="1" stop-color="#c3c8c8"/></linearGradient></defs>${[0,1,2].map(i=>`<g class="spider-victory-star ${i<stars?'is-earned':'is-empty'}" transform="translate(${[7,94,190][i]} ${[42,7,42][i]}) scale(${i===1?1.18:1})" style="--star-order:${i}"><path d="${path}" transform="translate(0 4)" fill="${i<stars?'#ce8808':'#858e91'}" stroke="${i<stars?'#c78408':'#8a9395'}" stroke-width="6" stroke-linejoin="round"/><path d="${path}" fill="url(#spider-win-${i<stars?'gold':'silver'})" stroke="${i<stars?'#f5be1f':'#b7bec0'}" stroke-width="5" stroke-linejoin="round"/><path d="M32 25 40 9 47 25M13 31l16-2" fill="none" stroke="${i<stars?'#fffcc7':'#fff'}" stroke-width="5" stroke-linecap="round" opacity=".85"/></g>`).join('')}</svg></header>`;
}

// Restyle the existing result DOM; keep every action, label and save-status node.
export function skinSpiderVictory(card,overlay,stars){
 const buttons=[...card.querySelectorAll('.spider-win-actions button')];
 const content=[...card.children].filter(node=>!node.matches('.spider-level-emblem,.spider-stars,.spider-win-actions'));
 const wrapper=card.ownerDocument.createElement('div');
 wrapper.innerHTML=GamePopup3D({variant:'forest',header:victoryStars(stars),content:'<div class="spider-victory-copy"></div>',actions:''});
 const popup=wrapper.firstElementChild,copy=popup.querySelector('.spider-victory-copy'),actions=popup.querySelector('.game-popup-actions');
 content.forEach(node=>copy.append(node));
 actions.classList.add('spider-victory-actions');
 if(buttons.length===2)actions.classList.add('is-final');
 for(const button of buttons){button.classList.add('game-button-3d',button.classList.contains('button-primary')?'game-button-3d--primary':'game-button-3d--neutral');actions.append(button);}
 card.replaceChildren(popup);applyForestResult(card,overlay,true);card.dataset.gameResult='spider';card.setAttribute('data-result-extra','');card.classList.add('spider-victory-card');
}
