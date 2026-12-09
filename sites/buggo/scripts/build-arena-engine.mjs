import {build} from 'esbuild';
import {readFile,writeFile,stat} from 'node:fs/promises';
// Same classic simulation/DOM contract, packaged for its invisible House controller.
await build({entryPoints:['public/classic-bridge.js'],bundle:true,format:'esm',minify:true,legalComments:'eof',outfile:'public/arena-engine.js',plugins:[{name:'keep-game-adapters-lazy',setup(build){build.onResolve({filter:/^\.\/adapters\/[^/]+\.js$/},args=>args.importer.replaceAll('\\','/').endsWith('/framework/registry.js')?{path:'/framework/adapters/'+args.path.split('/').at(-1),external:true}:null);}}]});
const [html,shell,original]=await Promise.all(['public/classic.html','public/arena-shell.js','public/game-original.js'].map(path=>readFile(path,'utf8')));
await writeFile('public/arena-base.js',`"use strict";\n${shell}\n${original}`);
const engine=html.replace(/\s*<link\b[^>]*>/g,'').replace('src="/arena-shell.js"','src="/arena-base.js"').replace('<script src="/game-original.js" defer></script>','').replace('src="/classic-bridge.js"','src="/arena-engine.js"');
const output=engine.replace(/[ \t]+$/gm,'');await writeFile('public/arena-engine.html',output);console.log(JSON.stringify({arenaBundleBytes:(await stat('public/arena-engine.js')).size,arenaHtmlBytes:Buffer.byteLength(output)}));
