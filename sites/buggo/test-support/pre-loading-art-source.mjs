// Preserve approved gameplay hashes while allowing the later, explicitly requested loading artwork.
// Reverse only the exact presentation/MIME additions; every other source byte remains checked.
export function preLoadingArtSource(path,source){
 source=source.replaceAll('\r\n','\n');
 if(path==='public/spider/game.js')source=source.replace("import {gameLoading} from '../framework/game-loading.js';\n",'').replace('card.innerHTML=gameLoading();',"card.innerHTML='<p>Đang mở màn chơi…</p>';");
 if(path==='server.mjs')source=source.replace('".png": "image/png", ".gif": "image/gif",','".png": "image/png",');
 return source;
}
