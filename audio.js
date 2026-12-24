import { musicBtns, sfxBtns } from './dom.js';

// --- Audio Engine (Music + SFX Separate Toggles) ---
export const audioEngine = (() => {
  let ctx = null, masterGain = null, musicGain = null, sfxGain = null, musicTimer = null, stepIndex = 0;
  let musicMuted = localStorage.getItem('paper_glide_music_muted') === '1';
  let sfxMuted = localStorage.getItem('paper_glide_sfx_muted') === '1';

  const MELODY = [293.66, 349.23, 440.0, 523.25, 440.0, 392.0, 349.23, 261.63];
  const BASS = [146.83, 146.83, 174.61, 174.61, 130.81, 130.81, 196.0, 196.0];

  function init() {
    if (ctx) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    ctx = new AudioCtx();
    masterGain = ctx.createGain(); masterGain.gain.value = 0.85; masterGain.connect(ctx.destination);
    musicGain = ctx.createGain(); musicGain.gain.value = musicMuted ? 0 : 0.13; musicGain.connect(masterGain);
    sfxGain = ctx.createGain(); sfxGain.gain.value = sfxMuted ? 0 : 0.85; sfxGain.connect(masterGain);
    musicTimer = setInterval(playMusicStep, 460);
  }

  function playMusicStep() {
    if (!ctx || ctx.state !== 'running' || !musicGain || musicMuted) return;
    const now = ctx.currentTime;
    const bassOsc = ctx.createOscillator();
    const bassFilter = ctx.createBiquadFilter();
    const bassEnv = ctx.createGain();
    bassOsc.type = 'triangle';
    bassOsc.frequency.setValueAtTime(BASS[stepIndex % BASS.length], now);
    bassFilter.type = 'lowpass'; bassFilter.frequency.setValueAtTime(420, now);
    bassEnv.gain.setValueAtTime(0.001, now);
    bassEnv.gain.linearRampToValueAtTime(0.28, now + 0.08);
    bassEnv.gain.exponentialRampToValueAtTime(0.001, now + 0.95);
    bassOsc.connect(bassFilter).connect(bassEnv).connect(musicGain);
    bassOsc.start(now); bassOsc.stop(now + 1.0);

    if (stepIndex % 2 === 0) {
      const leadOsc = ctx.createOscillator();
      const leadEnv = ctx.createGain();
      leadOsc.type = 'sine';
      leadOsc.frequency.setValueAtTime(MELODY[(stepIndex / 2) % MELODY.length], now);
      leadEnv.gain.setValueAtTime(0.001, now);
      leadEnv.gain.linearRampToValueAtTime(0.14, now + 0.03);
      leadEnv.gain.exponentialRampToValueAtTime(0.001, now + 0.52);
      leadOsc.connect(leadEnv).connect(musicGain);
      leadOsc.start(now); leadOsc.stop(now + 0.55);
    }
    stepIndex += 1;
  }

  function unlock() { init(); if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {}); }

  function syncUI() {
    musicBtns.forEach((btn) => {
      btn.textContent = musicMuted ? 'Music: OFF' : 'Music: ON';
      btn.classList.toggle('muted', musicMuted);
    });
    sfxBtns.forEach((btn) => {
      btn.textContent = sfxMuted ? 'SFX: OFF' : 'SFX: ON';
      btn.classList.toggle('muted', sfxMuted);
    });
  }

  function toggleMusic() {
    unlock();
    musicMuted = !musicMuted;
    localStorage.setItem('paper_glide_music_muted', musicMuted ? '1' : '0');
    syncUI();
    if (musicGain && ctx) musicGain.gain.setTargetAtTime(musicMuted ? 0 : 0.13, ctx.currentTime, 0.05);
    if (!musicMuted) playClick();
  }

  function toggleSfx() {
    unlock();
    sfxMuted = !sfxMuted;
    localStorage.setItem('paper_glide_sfx_muted', sfxMuted ? '1' : '0');
    syncUI();
    if (sfxGain && ctx) sfxGain.gain.setTargetAtTime(sfxMuted ? 0 : 0.85, ctx.currentTime, 0.04);
    if (!sfxMuted) playClick();
  }

  function updateMusicMix(speedRatio, state, crashing) {
    if (!ctx || !musicGain || musicMuted) return;
    let target = 0.07;
    if (crashing) target = 0.03;
    else if (state === 'paused') target = 0.04;
    else if (state === 'playing') target = 0.13 + speedRatio * 0.05;
    musicGain.gain.setTargetAtTime(target, ctx.currentTime, 0.18);
  }

  function playIntro() {
    if (sfxMuted) return; unlock(); if (!ctx || !sfxGain) return;
    const now = ctx.currentTime;
    const len = Math.floor(ctx.sampleRate * 0.55);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource(); src.buffer = buf;
    const filter = ctx.createBiquadFilter(); filter.type = 'bandpass'; filter.Q.value = 2.2;
    filter.frequency.setValueAtTime(180, now);
    filter.frequency.exponentialRampToValueAtTime(1450, now + 0.24);
    filter.frequency.exponentialRampToValueAtTime(260, now + 0.54);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now); g.gain.linearRampToValueAtTime(0.18, now + 0.18); g.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
    src.connect(filter).connect(g).connect(sfxGain); src.start(now); src.stop(now + 0.56);

    [330, 495, 660].forEach((freq, i) => {
      const osc = ctx.createOscillator(), og = ctx.createGain();
      osc.type = 'sine'; const t0 = now + 0.56 + i * 0.05;
      osc.frequency.setValueAtTime(freq, t0);
      og.gain.setValueAtTime(0.001, t0); og.gain.exponentialRampToValueAtTime(0.09, t0 + 0.02); og.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.45);
      osc.connect(og).connect(sfxGain); osc.start(t0); osc.stop(t0 + 0.48);
    });
  }

  function playCoin(mult = 1) {
    if (sfxMuted) return; unlock(); if (!ctx || !sfxGain) return;
    const now = ctx.currentTime, base = 580 + Math.min(mult, 8) * 55;
    [base, base * 1.33].forEach((freq, idx) => {
      const osc = ctx.createOscillator(), g = ctx.createGain();
      osc.type = 'sine'; const t0 = now + idx * 0.055;
      osc.frequency.setValueAtTime(freq, t0);
      g.gain.setValueAtTime(0.001, t0); g.gain.exponentialRampToValueAtTime(0.16, t0 + 0.015); g.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.22);
      osc.connect(g).connect(sfxGain); osc.start(t0); osc.stop(t0 + 0.24);
    });
  }

  function playNearMiss() {
    if (sfxMuted) return; unlock(); if (!ctx || !sfxGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(380, now); osc.frequency.exponentialRampToValueAtTime(620, now + 0.11);
    g.gain.setValueAtTime(0.05, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(g).connect(sfxGain); osc.start(now); osc.stop(now + 0.15);
  }

  function playClick() {
    if (sfxMuted) return; unlock(); if (!ctx || !sfxGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = 'triangle'; osc.frequency.setValueAtTime(420, now); osc.frequency.exponentialRampToValueAtTime(240, now + 0.06);
    g.gain.setValueAtTime(0.12, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    osc.connect(g).connect(sfxGain); osc.start(now); osc.stop(now + 0.08);
  }

  function playCrash() {
    if (sfxMuted) return; unlock(); if (!ctx || !sfxGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = 'sawtooth'; osc.frequency.setValueAtTime(140, now); osc.frequency.exponentialRampToValueAtTime(34, now + 0.32);
    g.gain.setValueAtTime(0.24, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
    osc.connect(g).connect(sfxGain); osc.start(now); osc.stop(now + 0.36);
  }

  syncUI();
  return { unlock, toggleMusic, toggleSfx, updateMusicMix, playIntro, playCoin, playNearMiss, playClick, playCrash };
})();
