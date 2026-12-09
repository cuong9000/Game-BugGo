// Presentation only: move the existing controls, preserving identity and handlers.
export const PANEL_GAMES = Object.freeze(['defender','gecko','mouse','ant','spider','roach']);
export function panelArt(game, mode) {
  if (!PANEL_GAMES.includes(game) || !['ready','paused'].includes(mode)) throw new TypeError('Unknown forest panel');
  if(game==='defender')return `/assets/game-panels/defender-${mode}-mosquito-v1.webp`;
  if(mode==='ready')return `/assets/game-panels/${game}-ready-fast-v1.webp`;
  const version=['mouse','defender'].includes(game)&&mode==='ready'?'v2':'v1';
  return `/assets/game-panels/${game}-${mode}-${version}.webp`;
}
export function clearForestPanel(card, overlay) {
  card.classList.remove('forest-menu-card');
  card.removeAttribute('data-game-panel');
  card.removeAttribute('data-panel-game');
  if (!card.hasAttribute('data-game-result')) card.classList.remove('forest-result-card');
  overlay?.classList.remove('forest-panel-overlay');
  if (!card.hasAttribute('data-game-result')) overlay?.classList.remove('forest-result-overlay');
}
export function skinForestPanel(card, overlay, {gameKey, mode}) {
  card.querySelectorAll('[data-defender="home"],[data-ant="home"],[data-roach="home"],[data-mouse="home"],[data-spider="home"],[data-arena-action="home"],a[href="/#/"]').forEach(node=>node.remove());
  if (!['ready','paused'].includes(mode)) { clearForestPanel(card,overlay); return; }
  if (card.dataset.gamePanel===mode && card.querySelector(':scope > .forest-panel-shell')) return;
  const source=panelArt(gameKey,mode), doc=card.ownerDocument;
  const title=card.querySelector('h1,h2');
  const buttons=[...card.querySelectorAll('button')];
  const settings=card.querySelector('.defender-visual-settings');
  if(settings) settings.hidden=gameKey==='defender'&&['ready','paused'].includes(mode);
  card.querySelectorAll('.defender-hero,.spider-level-emblem,.ant-mascot,.ant-kicker,.roach-kicker,.mouse-kicker').forEach(node=>node.remove());
  // Old portrait art is decorative; instructions and all interactive elements survive.
  card.querySelectorAll('img').forEach(node=>node.remove());
  const shell=doc.createElement('div');shell.className='game-popup-3d game-popup-3d--forest forest-panel-shell';
  const inner=doc.createElement('div');inner.className='game-popup-inner';shell.append(inner);
  const header=doc.createElement('header');header.className='forest-result-art forest-panel-art';
  const img=doc.createElement('img');img.src=source;img.alt='';img.setAttribute('aria-hidden','true');img.width=1374;img.height=1145;header.append(img);
  if(title){title.classList.add('sr-only');header.append(title);}
  const content=doc.createElement('div');content.className='game-popup-content forest-panel-copy';
  const actions=doc.createElement('footer');actions.className='game-popup-actions';
  buttons.forEach((button,index)=>{button.classList.add('button','game-button-3d',button.classList.contains('button-primary')||index===0?'game-button-3d--primary':'game-button-3d--secondary');actions.append(button);});
  content.append(...card.childNodes);
  content.querySelectorAll('div').forEach(node=>{if(!node.textContent.trim()&&!node.querySelector('input,select,img'))node.remove();});
  content.hidden=!content.textContent.trim();content.tabIndex=0;
  actions.hidden=!buttons.length;inner.append(header,content,actions);card.append(shell);
  card.classList.add('forest-result-card','forest-menu-card');card.dataset.gamePanel=mode;card.dataset.panelGame=gameKey;
  overlay?.classList.add('forest-result-overlay','forest-panel-overlay');
}
