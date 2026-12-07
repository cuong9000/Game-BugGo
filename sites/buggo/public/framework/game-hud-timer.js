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
 const kind=props.indicatorKind??'wave',label=kind==='wave'?'Wave':kind==='level'?'Lv.':'',value=kind==='wave'?state.wave:kind==='level'?String(props.currentLevel??1):'';
 return `<div class="defender-wave-timer" data-defender-wave-timer data-game-countdown data-indicator-kind="${kind}" data-urgency="${state.urgency}" style="--wave-progress:${state.progress}">${kind!=='none'?`<span class="defender-wave-indicator"><small>${label}</small><b data-defender-wave>${value}</b></span>`:''}<div class="defender-time-track" role="progressbar" aria-label="Thời gian còn lại" aria-valuemin="0" aria-valuemax="${state.duration}" aria-valuenow="${state.seconds}"><span class="defender-time-fill" aria-hidden="true"></span></div><span class="defender-time-seconds" data-defender-time aria-hidden="true">${state.seconds}s</span></div>`;
}

export function updateWaveTimerBar(element,props){
 const state=waveTimerState(props);
 const kind=props.indicatorKind??'wave',indicator=kind==='wave'?state.wave:kind==='level'?String(props.currentLevel??1):'';
 if(element.dataset.wave!==indicator){
  element.dataset.wave=indicator;
  const indicatorNode=element.querySelector('[data-defender-wave]');if(indicatorNode)indicatorNode.textContent=indicator;
  element.querySelector('.defender-time-track').setAttribute('aria-label',kind==='wave'?`Thời gian còn lại của Wave ${props.currentWave}`:'Thời gian còn lại');
 }
 if(element.dataset.duration!==String(state.duration)){
  element.dataset.duration=String(state.duration);
  element.querySelector('.defender-time-track').setAttribute('aria-valuemax',String(state.duration));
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

export const CountdownProgressBar=props=>WaveTimerBar({...props,indicatorKind:props.indicatorKind??'none'});
export const updateCountdownProgressBar=(element,props)=>updateWaveTimerBar(element,{...props,indicatorKind:props.indicatorKind??'none'});
