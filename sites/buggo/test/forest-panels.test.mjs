import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {PANEL_GAMES,panelArt} from '../public/framework/forest-panels.js';
for(const game of PANEL_GAMES)for(const mode of ['ready','paused'])test(`Forest ${game} ${mode} has a real generated WebP asset`,async()=>{
 const file=await readFile(new URL('../public'+panelArt(game,mode),import.meta.url));
 assert.equal(file.toString('ascii',0,4),'RIFF');assert.equal(file.toString('ascii',8,12),'WEBP');assert.ok(file.length>10000);
});
test('Unknown menu artwork cannot silently use the wrong title',()=>{assert.throws(()=>panelArt('unknown','ready'));assert.throws(()=>panelArt('mouse','over'));});
