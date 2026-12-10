import {setting} from '../ui.js';
import {SOUND_KEY} from '../audio/audio-manager.js';
export function createSpiderAudio(){
 let context,master,ambient,noise,filter,voices=[],phase='ready',chapter=1,disposed=false;
 function ensure(){if(context||disposed)return;try{context=new AudioContext();master=context.createGain();master.gain.value=1;master.connect(context.destination);ambient=context.createGain();ambient.gain.value=0;ambient.connect(master);
  for(const ratio of[1,1.5]){const osc=context.createOscillator(),gain=context.createGain();osc.type='sine';osc.frequency.value=130*ratio;gain.gain.value=.5;osc.connect(gain).connect(ambient);osc.start();voices.push({osc,ratio});}
  const buffer=context.createBuffer(1,context.sampleRate*2,context.sampleRate),data=buffer.getChannelData(0);for(let i=0;i<data.length;i++){const value=Math.sin(i*12.9898)*43758.5453;data[i]=(value-Math.floor(value))*2-1;}
  noise=context.createBufferSource();noise.buffer=buffer;noise.loop=true;filter=context.createBiquadFilter();filter.type='lowpass';const gain=context.createGain();gain.gain.value=.12;noise.connect(filter).connect(gain).connect(ambient);noise.start();
 }catch{}}
 function update(next=phase,world=chapter){phase=next;chapter=world;if(!context)return;const now=context.currentTime,muted=setting(SOUND_KEY)==='true';master.gain.setTargetAtTime(muted?0:1,now,.03);ambient.gain.setTargetAtTime(next==='playing'?.003:0,now,.15);const base=[146.83,130.81,164.81,110,174.61][world-1]??146.83;for(const{osc,ratio}of voices){osc.frequency.setTargetAtTime(base*ratio,now,.3);osc.type=['sine','sine','triangle','sine','triangle'][world-1]??'sine';}filter?.frequency.setTargetAtTime([1000,650,220,400,1300][world-1]??800,now,.3);}
 function resume(world){ensure();if(!context)return;void context.resume();update('playing',world);}
 function cue(type){if(disposed||setting(SOUND_KEY)==='true')return;ensure();if(!context||context.state!=='running')return;const osc=context.createOscillator(),gain=context.createGain(),time=context.currentTime;const frequency={cut:480,ropeBreak:360,star:820,bounce:330,pop:580,attach:620,switch:520,gravity:240,catch:440,win:880,lost:180,teleport:680,electricWarning:430,electricActive:190,starAppear:740,starExpire:280}[type]??400;
  osc.frequency.setValueAtTime(frequency,time);osc.frequency.exponentialRampToValueAtTime(type==='lost'?110:frequency*1.35,time+.12);gain.gain.setValueAtTime(.018,time);gain.gain.exponentialRampToValueAtTime(.0001,time+.2);osc.connect(gain).connect(master);osc.start();osc.stop(time+.22);osc.onended=()=>{osc.disconnect();gain.disconnect();};
 }
 return {resume,update,cue,dispose(){if(disposed)return;disposed=true;for(const{osc}of voices){try{osc.stop();}catch{}osc.disconnect();}try{noise?.stop();}catch{}noise?.disconnect();filter?.disconnect();voices=[];void context?.close();}};
}
