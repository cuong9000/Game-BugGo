const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));

export function waveTimerState({currentWave,totalWaves,timeRemaining,waveDuration}){
 const duration=Number.isFinite(waveDuration)&&waveDuration>0?waveDuration:1;
 const remaining=clamp(Number.isFinite(timeRemaining)?timeRemaining:0,0,duration);
 const progress=remaining/duration;
 return {
  wave:`${currentWave}/${totalWaves}`,
  duration,
  remaining,
  seconds:Math.ceil(remaining),
  progress,
  urgency:progress<=.15?'critical':progress<=.35?'warning':'normal'
 };
}

export function WaveTimerBar(props){
 const state=waveTimerState(props);
 return `<div class="defender-wave-timer" data-defender-wave-timer data-urgency="${state.urgency}" style="--wave-progress:${state.progress}"><span class="defender-wave-indicator"><small>Wave</small><b data-defender-wave>${state.wave}</b></span><div class="defender-time-track" role="progressbar" aria-label="Thời gian còn lại của Wave ${props.currentWave}" aria-valuemin="0" aria-valuemax="${state.duration}" aria-valuenow="${state.seconds}"><span class="defender-time-fill" aria-hidden="true"></span></div><span class="defender-time-seconds" data-defender-time aria-hidden="true">${state.seconds}s</span></div>`;
}

export function updateWaveTimerBar(element,props){
 const state=waveTimerState(props);
 if(element.dataset.wave!==state.wave){
  element.dataset.wave=state.wave;
  element.querySelector('[data-defender-wave]').textContent=state.wave;
  const track=element.querySelector('.defender-time-track');
  track.setAttribute('aria-label',`Thời gian còn lại của Wave ${props.currentWave}`);
  track.setAttribute('aria-valuemax',String(state.duration));
 }
 if(element.dataset.seconds!==String(state.seconds)){
  element.dataset.seconds=String(state.seconds);
  element.querySelector('[data-defender-time]').textContent=`${state.seconds}s`;
  element.querySelector('.defender-time-track').setAttribute('aria-valuenow',String(state.seconds));
 }
 if(element.dataset.urgency!==state.urgency)element.dataset.urgency=state.urgency;
 const progress=state.progress.toFixed(4);
 if(element.style.getPropertyValue('--wave-progress')!==progress)element.style.setProperty('--wave-progress',progress);
}
