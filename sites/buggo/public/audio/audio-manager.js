import { TICK_RATE } from "../gameplay/round-state.js";

export const SOUND_KEY = "tac-ke-bat-ruoi.muted";

export const AUDIO_STATE = Object.freeze({
  home: "HOME_BGM",
  room: "ROOM_BGM",
  hunt: "GAMEPLAY_SFX_ONLY",
  freeze: "BONUS_FREEZE",
  explosion: "BONUS_EXPLOSION",
  rain: "BONUS_RAIN",
  end: "BONUS_END",
  over: "GAME_OVER",
  paused: "PAUSED"
});

export const AUDIO_LEVELS = Object.freeze({
  house: .30, sfx: .60, riser: .40, pop: .60, rain: .50, ending: .60
});
const assets = ["buggo-house", "freeze-5", "freeze-9", "insect-pop", "bonus-5", "bonus-9", "bonus-end"];
const shared = Symbol.for("buggo.audio");

function cue(area, game) {
  if (!game || game.phase === "menu") return { state: area, key: "buggo-house", volume: AUDIO_LEVELS.house, loop: true };
  if (game.phase === "paused") return { state: AUDIO_STATE.paused };
  if (game.phase === "result") return { state: AUDIO_STATE.over };
  const age = (game.stage?.age ?? 0) / TICK_RATE;
  const level = game.level >= 9 ? 9 : 5;
  switch (game.stage?.phase) {
    case "BONUS_FREEZE":
      return { state: AUDIO_STATE.freeze, key: "freeze-" + level, offset: age, volume: AUDIO_LEVELS.riser };
    case "BONUS_EXPLOSION":
      return { state: AUDIO_STATE.explosion, key: "insect-pop", offset: age, volume: AUDIO_LEVELS.pop };
    case "BONUS_RAIN":
      return { state: AUDIO_STATE.rain, key: "bonus-" + level, offset: age, volume: AUDIO_LEVELS.rain, duck: true };
    case "LEVEL_TRANSITION":
      return { state: AUDIO_STATE.end, key: "bonus-end", offset: age, volume: AUDIO_LEVELS.ending };
    default: return { state: AUDIO_STATE.hunt };
  }
}

function hold(param, now) {
  if (param.cancelAndHoldAtTime) param.cancelAndHoldAtTime(now);
  else {
    const value = param.value;
    param.cancelScheduledValues(now);
    param.setValueAtTime(value, now);
  }
}

function savedMute(owner) {
  try { return owner.localStorage.getItem(SOUND_KEY) === "true"; }
  catch { return false; }
}

function createAudioManager(owner) {
  const downloads = new Map();
  const decoded = new Map();
  const documents = new WeakSet();
  let context;
  let master;
  let sfx;
  let lastUnlock = -Infinity;
  let unlocked = false;
  let muted = savedMute(owner);
  let hidden = owner.document.hidden;
  let area = AUDIO_STATE.home;
  let game;
  let active;
  let fading;
  let selected;
  let revision = 0;
  let houseOffset = 0;

  function load(key) {
    if (!downloads.has(key)) {
      downloads.set(key, owner.fetch("/assets/audio/" + key + ".wav", { priority: key === "buggo-house" ? "auto" : "low" })
        .then(response => response.ok ? response.arrayBuffer() : null).catch(() => null));
    }
    return downloads.get(key);
  }

  function buffer(key) {
    if (!decoded.has(key)) {
      decoded.set(key, load(key).then(bytes => bytes && context.decodeAudioData(bytes.slice(0)))
        .catch(() => null));
    }
    return decoded.get(key);
  }

  function canHear() {
    return unlocked && !muted && !hidden && context?.state === "running";
  }

  function canPlaySfx() {
    return canHear() && game?.phase === "playing";
  }

  function muteSfx() {
    if (!sfx) return;
    sfx.gain.setValueAtTime(0, context.currentTime);
    sfx.disconnect();
    sfx = null;
  }

  function disconnect(track) {
    if (!track) return;
    try { track.source.stop(context.currentTime); } catch {}
    track.source.disconnect();
    track.gain.disconnect();
  }

  function closeFade() {
    disconnect(fading);
    fading = null;
  }

  function stopTrack(seconds) {
    if (!active) return;
    const track = active;
    active = null;
    const now = context.currentTime;
    if (track.loop) houseOffset = (track.offset + Math.max(0, now - track.start) + seconds) % track.source.buffer.duration;
    if (!seconds) return disconnect(track);
    fading = track;
    hold(track.gain.gain, now);
    track.gain.gain.linearRampToValueAtTime(0, now + seconds);
    track.source.stop(now + seconds);
  }

  function reconcile() {
    const preference = cue(area, game);
    const key = canHear() ? preference.key : undefined;
    if (key === selected) {
      if (!canHear() || preference.state === AUDIO_STATE.paused || preference.state === AUDIO_STATE.over) closeFade();
      return;
    }
    selected = key;
    const ticket = ++revision;
    closeFade();
    const fade = canHear() && !key && active?.loop && preference.state === AUDIO_STATE.hunt ? .42 : 0;
    stopTrack(fade);
    if (!key) return;
    void buffer(key).then(clip => {
      if (!clip || ticket !== revision || !canHear()) return;
      const desired = cue(area, game);
      if (desired.key !== key) return;
      const offset = desired.loop ? houseOffset : desired.offset;
      if (offset >= clip.duration) return;
      closeFade();
      const source = context.createBufferSource();
      const gain = context.createGain();
      const start = context.currentTime;
      source.buffer = clip;
      source.loop = Boolean(desired.loop);
      source.connect(gain).connect(master);
      const track = { source, gain, start, offset, loop: desired.loop, duck: desired.duck, volume: desired.volume };
      active = track;
      source.onended = () => {
        if (active === track) active = null;
        if (fading === track) fading = null;
        source.disconnect();
        gain.disconnect();
      };
      gain.gain.setValueAtTime(desired.loop ? 0 : desired.volume, start);
      if (desired.loop) gain.gain.linearRampToValueAtTime(desired.volume, start + .32);
      source.start(start, offset);
      if (desired.state === AUDIO_STATE.end && game) game.endPlayed = true;
    });
  }

  function unlock(event) {
    if (!event?.isTrusted || muted || hidden || (unlocked && context?.state === "running")) return;
    const now = owner.performance.now();
    if (now - lastUnlock < 55) return;
    lastUnlock = now;
    const Context = owner.AudioContext || owner.webkitAudioContext;
    if (!Context) return;
    try {
      if (!context) {
        context = new Context();
        master = context.createGain();
        master.connect(context.destination);
        context.addEventListener("statechange", reconcile);
        for (const clip of assets) void buffer(clip);
      }
      void context.resume().then(() => {
        unlocked = context.state === "running" || unlocked;
        reconcile();
      }).catch(() => {});
    } catch {
      lastUnlock = -Infinity;
    }
  }

  function setMuted(value) {
    muted = Boolean(value);
    if (muted) muteSfx();
    reconcile();
  }

  function syncVisibility() {
    hidden = owner.document.hidden;
    if (hidden) muteSfx();
    reconcile();
  }

  const facade = {
    get state() { return canPlaySfx() ? "running" : "suspended"; },
    get currentTime() { return context.currentTime; },
    get destination() {
      if (!sfx) {
        sfx = context.createGain();
        sfx.gain.value = AUDIO_LEVELS.sfx;
        sfx.connect(master);
      }
      return sfx;
    },
    createOscillator: () => context.createOscillator(),
    createGain: () => context.createGain()
  };

  function duck() {
    if (!active?.duck || !canPlaySfx()) return;
    const now = context.currentTime;
    const {volume, gain: { gain }} = active;
    hold(gain, now);
    gain.linearRampToValueAtTime(volume * .66, now + .025);
    gain.linearRampToValueAtTime(volume, now + .26);
  }

  function tongue() {
    if (!canPlaySfx()) return;
    const chirp = context.createOscillator();
    const gain = context.createGain();
    const now = context.currentTime;
    chirp.type = "triangle";
    chirp.frequency.setValueAtTime(437, now);
    chirp.frequency.exponentialRampToValueAtTime(711, now + .032);
    chirp.frequency.exponentialRampToValueAtTime(218, now + .092);
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(.038, now + .012);
    gain.gain.exponentialRampToValueAtTime(.001, now + .093);
    chirp.connect(gain).connect(facade.destination);
    chirp.start(now);
    chirp.stop(now + .10);
    chirp.onended = () => { chirp.disconnect(); gain.disconnect(); };
  }

  function playMissedEnding(session, level) {
    void buffer("bonus-end").then(clip => {
      if (!clip || !canPlaySfx() || game !== session || session.level !== level) return;
      const chime = context.createBufferSource();
      chime.buffer = clip;
      chime.connect(facade.destination);
      chime.onended = () => chime.disconnect();
      chime.start();
    });
  }

  function detach(ownerWindow) {
    if (game?.owner !== ownerWindow) return;
    game = null;
    muteSfx();
    reconcile();
  }

  owner.document.addEventListener("visibilitychange", syncVisibility);
  return {
    preload() { for (const clip of assets) void load(clip); },
    get state() { return cue(area, game).state; },
    setArea(value) { area = value; reconcile(); },
    setMuted, unlock, detach,
    roomCue() {
      if (!context || context.state!=="running" || !canHear() || game) return;
      const note=context.createOscillator(), volume=context.createGain(), t=context.currentTime;
      note.frequency.setValueAtTime(620,t);
      note.frequency.exponentialRampToValueAtTime(846,t+.085);
      volume.gain.setValueAtTime(.0001,t);
      volume.gain.exponentialRampToValueAtTime(.026,t+.012);
      volume.gain.exponentialRampToValueAtTime(.0001,t+.128);
      note.connect(volume).connect(context.destination);
      note.onended=()=>{note.disconnect();volume.disconnect();};
      note.start(t);
      note.stop(t+.13);
    },
    bindGestures(doc) {
      if (documents.has(doc)) return;
      documents.add(doc);
      const activate = event => {
        if (event.repeat || event.altKey || event.ctrlKey || event.metaKey || event.key === "Escape" ||
            event.target?.closest?.("#sound, [data-hud='sound']") || (event.button !== undefined && event.button !== 0)) return;
        unlock(event);
      };
      for (const type of ["pointerup", "touchend", "click", "keydown"]) {
        doc.addEventListener(type, activate, { capture: true, passive: true });
      }
    },
    connectGame(ownerWindow) {
      muteSfx();
      const session = { owner: ownerWindow, phase: "menu", stage: null, level: 1, endPlayed: false };
      game = session;
      reconcile();
      ownerWindow.addEventListener("pagehide", event => {
        if (!event.persisted) detach(ownerWindow);
      });
      return {
        facade,
        update(phase, stage, level) {
          if (game !== session) return;
          if (stage?.phase === AUDIO_STATE.freeze) session.endPlayed = false;
          const leavingBonus = phase === "playing" &&
            ((session.level === 5 && level === 6) || (session.level === 9 && level === 10));
          Object.assign(session, {phase,stage,level});
          if (phase !== "playing") muteSfx();
          reconcile();
          // A long frame can cross the short transition without rendering it.
          if (leavingBonus && !session.endPlayed && canPlaySfx()) playMissedEnding(session, level);
        },
        reset() {
          if (game !== session) return;
          muteSfx();
          Object.assign(session, {phase:"playing",stage:null,level:1,endPlayed:false});
          reconcile();
        },
        tongue() { if (game === session) tongue(); },
        duck() { if (game === session) duck(); }
      };
    }
  };
}

export function getSiteAudio() {
  let owner = window;
  try { if (window.parent.location.origin === location.origin) owner = window.parent; }
  catch {}
  owner[shared] ??= createAudioManager(owner);
  return owner[shared];
}
