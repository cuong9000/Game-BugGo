import { mkdirSync, writeFileSync } from "node:fs";

const sampleRate = 24_000;
const tau = Math.PI * 2;
const target = new URL("../public/assets/audio/", import.meta.url);
const noteHz = note => 440 * 2 ** ((note - 69) / 12);
let random = 71281;

function noise() {
  random = (Math.imul(random, 1664525) + 1013904223) >>> 0;
  return random / 0x8000_0000 - 1;
}

function mix(buffer, start, duration, render, loop = false) {
  const offset = Math.round(start * sampleRate);
  const frames = Math.round(duration * sampleRate);
  for (let frame = 0; frame < frames; frame++) {
    const position = offset + frame;
    if (!loop && position >= buffer.length) break;
    buffer[position % buffer.length] += render(frame / sampleRate);
  }
}

function bell(buffer, start, note, gain, timbre, loop = false) {
  const frequency = noteHz(note);
  const pluck = timbre === "pluck";
  const wood = timbre === "marimba";
  const duration = pluck ? .39 : .59;
  mix(buffer, start, duration, t => {
    const angle = tau * frequency * t;
    const attack = Math.min(1, t / .007);
    const tail = Math.min(1, (duration - t) / .038);
    const base = Math.sin(angle) * Math.exp(-t * (wood ? 6.6 : 10.1));
    const resonance = pluck
      ? Math.sin(angle * 2 + .14) * .36 * Math.exp(-t * 15) + Math.sin(angle * 3) * .20 * Math.exp(-t * 30)
      : Math.sin(angle * (wood ? 3.99 : 2.76)) * .25 * Math.exp(-t * 27) +
        Math.sin(angle * (wood ? 7.1 : 4.03)) * .08 * Math.exp(-t * 38);
    return gain * attack * tail * (base + resonance);
  }, loop);
}

function drum(buffer, start, gain, type, loop = false) {
  const kick = type === "kick";
  let previous = 0;
  let filtered = 0;
  mix(buffer, start, kick ? .16 : .103, t => {
    const sample = noise();
    filtered += (sample - filtered) * (type === "hat" ? .40 : .23);
    const shimmer = filtered - previous;
    previous = filtered;
    const attack = Math.min(1, t / .004);
    if (kick) return gain * attack * Math.sin(tau * (54 * t + 5.7 * (1 - Math.exp(-t * 19)))) * Math.exp(-t * 28);
    const color = type === "hat" ? shimmer * 1.4 : filtered * .8 + .12 * Math.sin(tau * 188 * t);
    return color * gain * attack * Math.exp(-t * (type === "hat" ? 56 : 39));
  }, loop);
}

function house() {
  const beat = 60 / 112;
  const pcm = new Float32Array(Math.round(32 * beat * sampleRate));
  const chords = [
    [55, 62, 67, 71, 76], [54, 62, 66, 69, 74], [52, 59, 64, 67, 74], [48, 55, 60, 64, 74],
    [55, 62, 67, 71, 76], [47, 54, 59, 62, 69], [57, 64, 67, 72, 76], [50, 57, 60, 66, 69]
  ];
  const theme = [
    [[0,71],[.75,74],[1.5,76],[2.75,74],[3.5,67]],
    [[.25,69],[1,74],[1.75,78],[2.5,76],[3.25,74]],
    [[0,71],[.75,67],[1.5,76],[2.75,79],[3.5,76]],
    [[0,74],[1,72],[1.75,67],[2.25,69],[3.5,67]],
    [[0,71],[.75,74],[1.5,76],[2.25,79],[3.25,83]],
    [[0,78],[.75,74],[1.75,71],[2.75,69]],
    [[.25,69],[1,72],[1.5,76],[2.5,74],[3.25,72]],
    [[0,74],[.75,66],[1.75,69],[2.5,74],[3.5,69]]
  ];
  for (const [bar, chord] of chords.entries()) {
    const start = bar * 4 * beat;
    for (const [time, pitch] of theme[bar]) {
      bell(pcm, start + time * beat, pitch, time % 1 === 0 ? .24 : .18, "marimba", true);
      if (time === 3.5 && bar % 2 === 0) bell(pcm, start + time * beat, pitch + 12, .09, "xylo", true);
    }
    for (const offbeat of [.5, 1.5, 2.5, 3.5]) {
      for (const [index, pitch] of chord.slice(1).entries()) {
        bell(pcm, start + offbeat * beat + index * .011, pitch, .09 - index * .011, "pluck", true);
      }
    }
    bell(pcm, start, chord[0], .27, "pluck", true);
    bell(pcm, start + beat * 2, chord[0] + (bar % 2 ? 12 : 7), .23, "pluck", true);
    drum(pcm, start, .12, "kick", true);
    drum(pcm, start + beat * 2, .083, "kick", true);
    for (const offset of [.5, 1, 1.75, 2.5, 3.25, 3.75]) {
      drum(pcm, start + beat * offset, offset % 1 === 0 ? .125 : .075, "hat", true);
    }
  }
  return pcm;
}

function bonus(finale) {
  const beat = 60 / (finale ? 174 : 156);
  const pcm = new Float32Array(sampleRate * 5);
  const phrase = finale ? [79,83,86,88,86,83,81,86,84,88,91,88,86,83,88,91]
    : [79,74,76,83,79,76,74,78,81,74,76,79,83,86,83,81];
  const roots = finale ? [55,52,60,50] : [55,50,52,60];
  for (let tick = 0; tick * beat / 2 < 5; tick++) {
    const t = tick * beat / 2;
    const root = roots[Math.floor(tick / 8) % roots.length];
    const level = .85 + .19 * t / 5;
    bell(pcm, t, phrase[tick % phrase.length], level * (tick % 4 === 0 ? .27 : .188),
      finale && tick % 4 === 2 ? "xylo" : "marimba");
    if (tick % 2 === 0) {
      bell(pcm, t, root + (tick % 4 ? 7 : 0), finale ? .29 : .235, "pluck");
      drum(pcm, t, tick % 4 ? .095 : .185, tick % 4 ? "brush" : "kick");
    } else {
      drum(pcm, t, finale ? .17 : .11, "hat");
      bell(pcm, t + .012, root + 12, .11, "pluck");
      if (finale && t > .7) bell(pcm, t + beat / 4, phrase[(tick + 2) % phrase.length] - 12, .105, "xylo");
    }
    if (t >= 3 && tick % 2 === 0) bell(pcm, t, finale ? 93 : 88, .185, "xylo");
  }
  return pcm;
}

function riser(finale) {
  const pcm = new Float32Array(sampleRate * 2);
  let phase = 0;
  mix(pcm, 0, 2, t => {
    const p = t / 2;
    phase += tau * (finale ? 277 : 208) * (1 + .47 * p + 1.48 * p * p) / sampleRate;
    const amplitude = (.07 + p * .50) * (.69 + .20 * Math.sin(p * (p + 1) * 10.5));
    const window = Math.min(1, t / .078, (2 - t) / .042);
    return amplitude * window * (Math.sin(phase) + .34 * Math.sin(phase * 2) + .11 * Math.sin(phase * 3));
  });
  bell(pcm, .018, finale ? 79 : 74, .29, "xylo");
  return pcm;
}

function pop() {
  const pcm = new Float32Array(Math.round(.40 * sampleRate));
  for (const [onset, pitch, gain] of [[0,205,.45],[.029,287,.29],[.063,386,.255],[.116,489,.19]]) {
    mix(pcm, onset, .21, t => {
      const attack = Math.min(1, t / .004);
      const phase = tau * (pitch * .046 * (1 - Math.exp(-t * 22)) + 55 * t);
      const snap = noise() * .25 * Math.exp(-t * 145);
      return attack * gain * ((Math.sin(phase) + .25 * Math.sin(phase * 1.87)) * Math.exp(-t * 21) + snap);
    });
  }
  return pcm;
}

function ending() {
  const pcm = new Float32Array(Math.round(.18 * sampleRate));
  bell(pcm, 0, 79, .38, "marimba");
  bell(pcm, .042, 83, .27, "xylo");
  bell(pcm, .083, 91, .21, "marimba");
  return pcm;
}

function wav(name, pcm, peak, fade = 0) {
  if (fade) for (let index = 0; index < fade; index++) pcm[pcm.length - 1 - index] *= index / fade;
  let maximum = 0;
  for (const sample of pcm) maximum = Math.max(maximum, Math.abs(sample));
  const buffer = Buffer.alloc(44 + pcm.length * 2);
  buffer.write("RIFF",0);
  buffer.writeUInt32LE(buffer.length - 8,4);
  buffer.write("WAVEfmt ",8);
  buffer.writeUInt32LE(16,16);
  buffer.writeUInt16LE(1,20);
  buffer.writeUInt16LE(1,22);
  buffer.writeUInt32LE(sampleRate,24);
  buffer.writeUInt32LE(sampleRate * 2,28);
  buffer.writeUInt16LE(2,32);
  buffer.writeUInt16LE(16,34);
  buffer.write("data",36);
  buffer.writeUInt32LE(pcm.length * 2,40);
  for (let index = 0; index < pcm.length; index++) {
    buffer.writeInt16LE(Math.round(pcm[index] * peak / maximum * 32767),44 + index * 2);
  }
  writeFileSync(new URL(name + ".wav", target), buffer);
}

mkdirSync(target,{recursive:true});
wav("buggo-house", house(), .86);
wav("freeze-5", riser(false), .78);
wav("freeze-9", riser(true), .84);
wav("insect-pop", pop(), .65, 320);
wav("bonus-5", bonus(false), .82, 3240);
wav("bonus-9", bonus(true), .91, 3240);
wav("bonus-end", ending(), .54, 860);

