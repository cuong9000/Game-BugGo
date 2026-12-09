import {GamePopup3D} from '../framework/game-popup.js';
import {applyForestResult} from '../framework/forest-game-over.js';

const cup='<svg viewBox="0 0 80 80" aria-hidden="true"><defs><linearGradient id="defender-complete-gold" x2=".8" y2="1"><stop stop-color="#fff9aa"/><stop offset=".5" stop-color="#ffcf3e"/><stop offset="1" stop-color="#e59418"/></linearGradient></defs><path d="M24 17H12v11c0 12 9 15 17 15m27-26h12v11c0 12-9 15-17 15" fill="none" stroke="#d89122" stroke-width="7"/><path d="M22 10h36v21c0 13-7 21-18 21S22 44 22 31Zm14 42h8v11h12v8H24v-8h12Z" fill="url(#defender-complete-gold)" stroke="#bd7b1f" stroke-width="2"/><path d="m40 18 4 9 10 1-7 7 2 9-9-5-9 5 2-9-7-7 10-1Z" fill="#fff6b6"/></svg>';

// Retain original DOM nodes, event attributes, disabled states and save status.
export function skinDefenderCompletion(card,overlay,mode){
 const title=card.querySelector('h2'),summary=mode==='shop'?card.querySelector('.defender-shop-summary'):null;
 const footer=mode==='shop'?card.querySelector('.defender-actions'):null;
 const actions=footer?[...footer.children]:[...card.querySelectorAll(':scope > button')];
 const content=[...card.children].filter(node=>node!==title&&node!==summary&&node!==footer&&!actions.includes(node)&&!node.matches('.defender-hero'));
 const wrapper=card.ownerDocument.createElement('div');wrapper.innerHTML=GamePopup3D({variant:'forest',header:`<header class="defender-completion-header">${mode==='victory'?`<div class="defender-completion-cup">${cup}</div>`:''}</header>`,content:'<div class="defender-completion-content"></div>',actions:''});
 const shell=wrapper.firstElementChild,header=shell.querySelector('header'),body=shell.querySelector('.defender-completion-content'),buttons=shell.querySelector('footer');
 if(title)header.append(title);if(summary)header.append(summary);content.forEach(node=>body.append(node));
 for(const button of actions){button.classList.add('game-button-3d',button.classList.contains('button-primary')?'game-button-3d--primary':'game-button-3d--neutral');buttons.append(button);}
 body.querySelectorAll('.defender-shop-toolbar button').forEach(button=>button.classList.add('game-button-3d',button.matches('[data-defender=reroll]')?'game-button-3d--reward':'game-button-3d--neutral'));
 card.replaceChildren(shell);card.classList.add('forest-result-card','defender-completion-card');
 if(mode==='shop'){card.dataset.gamePanel='shop';overlay.classList.add('forest-result-overlay');}
 else{applyForestResult(card,overlay,true);card.dataset.gameResult='defender';card.setAttribute('data-result-extra','');}
}
