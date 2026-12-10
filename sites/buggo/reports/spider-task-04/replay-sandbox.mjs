import {writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {MECHANICS_SANDBOX} from '../../public/spider/sandbox-levels.js';
import {replaySolution} from '../../public/spider/physics.js';
const results=MECHANICS_SANDBOX.map(sample=>{const {game}=replaySolution(sample.spec);return {sandboxId:sample.sandboxId,title:sample.title,initialState:sample.spec,sha256:createHash('sha256').update(JSON.stringify(sample.spec)).digest('hex'),inputs:game.trace.map(a=>({...a,seconds:a.tick/60})),outcome:game.state,stars:game.result?.stars,ticks:game.tick,seconds:game.time,events:game.events};});
await writeFile(new URL('./sandbox-solutions.json',import.meta.url),JSON.stringify(results,null,2));console.log(JSON.stringify({samples:results.length,won:results.filter(x=>x.outcome==='won').length,stars:results.reduce((s,x)=>s+x.stars,0)}));
