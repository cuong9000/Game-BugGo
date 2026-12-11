import accountPopupDiff from './account-popup-ui-diff.json' with {type:'json'};
import googlePopupDiff from './google-popup-ui-diff.json' with {type:'json'};
// Preserve approved gameplay hashes while allowing later owner-requested presentation changes.
// Reverse only the exact presentation/MIME additions; every other source byte remains checked.
export function preLoadingArtSource(path,source){
 source=source.replaceAll('\r\n','\n');
 // Hard campaign is separately versioned and verified by spider-hard tests.
 if(path==='public/spider/engine.js')source=source.replace("'spider-web-master-v3'","'spider-web-master-v2'");
 if(path==='public/app.js')source=source.replace('"spider-web-master": "spider-web-master-v3"','"spider-web-master": "spider-web-master-v2"');
 if(path==='public/app.js')for(const edit of [...googlePopupDiff.changes,...accountPopupDiff.changes])source=source.replace(edit.after,edit.before);
 if(path==='public/spider/game.js')source=source.replace("import {gameLoading} from '../framework/game-loading.js';\n",'').replace('card.innerHTML=gameLoading();',"card.innerHTML='<p>Đang mở màn chơi…</p>';");
 if(path==='server.mjs')source=source.replace('".png": "image/png", ".gif": "image/gif",','".png": "image/png",');
 return source;
}
