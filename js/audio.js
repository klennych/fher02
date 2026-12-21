/**
 * Romantic Web Audio Synthesizer:
 * - Soft piano + music-box lullaby loop (starts cleanly on first user interaction)
 * - Gentle UI & celebration sound effects (chimes, pops, heart swells)
 */
window.LoveAudio = (function () {
  let ctx = null;
  let masterGain = null;
  let musicGain = null;
  let sfxGain = null;
  let isPlaying = false;
  let loopTimer = null;
  let stepIndex = 0;

  // Gentle romantic waltz/lullaby progression in F major / D minor (warm music-box + felt piano)
  const MELODY_SEQUENCE = [
    // Bar 1 (Fmaj7)
    { notes: [349.23, 440.0], bass: 174.61 },
    { notes: [523.25], bass: null },
    { notes: [659.25], bass: null },
    { notes: [587.33], bass: 220.0 },
    { notes: [523.25], bass: null },
    { notes: [440.0], bass: null },
    // Bar 2 (Dm7)
    { notes: [293.66, 440.0], bass: 146.83 },
    { notes: [523.25], bass: null },
    { notes: [587.33], bass: null },
    { notes: [659.25], bass: 220.0 },
    { notes: [587.33], bass: null },
    { notes: [523.25], bass: null },
    // Bar 3 (Bbmaj7)
    { notes: [349.23, 466.16], bass: 116.54 },
    { notes: [587.33], bass: null },
    { notes: [698.46], bass: null },
    { notes: [659.25], bass: 174.61 },
    { notes: [587.33], bass: null },
    { notes: [523.25], bass: null },
    // Bar 4 (C9sus4 -> C7)
    { notes: [392.0, 523.25], bass: 130.81 },
    { notes: [587.33], bass: null },
    { notes: [523.25], bass: null },
    { notes: [440.0], bass: 196.0 },
    { notes: [392.0], bass: null },
    { notes: [440.0], bass: null },
  ];

  function ensureContext() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
      masterGain = ctx.createGain();
      masterGain.gain.value = 0.85;
      masterGain.connect(ctx.destination);

      musicGain = ctx.createGain();
      musicGain.gain.value = 0.34;

      // Soft warm delay echo for dreamy atmosphere
      const delay = ctx.createDelay(1.0);
      delay.delayTime.value = 0.36;
      const feedback = ctx.createGain();
      feedback.gain.value = 0.28;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 1800;

      musicGain.connect(masterGain);
      musicGain.connect(delay);
      delay.connect(filter);
      filter.connect(feedback);
      feedback.connect(delay);
      filter.connect(masterGain);

      sfxGain = ctx.createGain();
      sfxGain.gain.value = 0.45;
      sfxGain.connect(masterGain);
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playPianoTone(freq, duration = 1.4, volume = 0.18, type = 'triangle', dest = musicGain) {
    const ac = ensureContext();
    if (!ac || !dest) return;
    const now = ac.currentTime;
    const osc = ac.createOscillator();
    const oscHarm = ac.createOscillator();
    const gain = ac.createGain();
    const filter = ac.createBiquadFilter();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    oscHarm.type = 'sine';
    oscHarm.frequency.setValueAtTime(freq * 2, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2200, now);
    filter.frequency.exponentialRampToValueAtTime(750, now + duration);

    const harmGain = ac.createGain();
    harmGain.gain.value = 0.22;

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);

    osc.connect(filter);
    oscHarm.connect(harmGain);
    harmGain.connect(filter);
    filter.connect(gain);
    gain.connect(dest);

    osc.start(now);
    oscHarm.start(now);
    osc.stop(now + duration + 0.05);
    oscHarm.stop(now + duration + 0.05);
  }

  function tickMusic() {
    if (!isPlaying) return;
    const step = MELODY_SEQUENCE[stepIndex % MELODY_SEQUENCE.length];
    step.notes.forEach((n, idx) => {
      playPianoTone(n, 1.5, idx === 0 ? 0.14 : 0.1, 'sine', musicGain);
    });
    if (step.bass) {
      playPianoTone(step.bass, 2.2, 0.14, 'triangle', musicGain);
    }
    stepIndex++;
    loopTimer = setTimeout(tickMusic, 520);
  }

  function startMusic() {
    ensureContext();
    if (isPlaying) return true;
    isPlaying = true;
    stepIndex = 0;
    tickMusic();
    return true;
  }

  function stopMusic() {
    isPlaying = false;
    if (loopTimer) {
      clearTimeout(loopTimer);
      loopTimer = null;
    }
  }

  function toggleMusic() {
    if (isPlaying) {
      stopMusic();
      return false;
    }
    startMusic();
    return true;
  }

  function playKeyTap(digit = 0) {
    ensureContext();
    const scale = [523.25, 587.33, 659.25, 698.46, 783.99, 880.0, 987.77, 1046.5, 587.33, 659.25];
    const freq = scale[Number(digit) % scale.length] || 587.33;
    playPianoTone(freq, 0.28, 0.16, 'sine', sfxGain);
  }

  function playError() {
    ensureContext();
    playPianoTone(293.66, 0.25, 0.18, 'triangle', sfxGain);
    setTimeout(() => playPianoTone(261.63, 0.35, 0.18, 'triangle', sfxGain), 130);
  }

  function playSparkleChime() {
    ensureContext();
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      setTimeout(() => playPianoTone(f, 0.7, 0.16, 'sine', sfxGain), i * 85);
    });
  }

  function playFlowerPop() {
    ensureContext();
    const ac = ctx;
    if (!ac || !sfxGain) return;
    const now = ac.currentTime;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(860, now + 0.14);
    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    osc.connect(gain);
    gain.connect(sfxGain);
    osc.start(now);
    osc.stop(now + 0.22);
  }

  function playGiftBurst() {
    ensureContext();
    [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.5].forEach((f, i) => {
      setTimeout(() => playPianoTone(f, 0.9, 0.18, 'sine', sfxGain), i * 65);
    });
  }

  return {
    startMusic,
    stopMusic,
    toggleMusic,
    isPlaying: () => isPlaying,
    playKeyTap,
    playError,
    playSparkleChime,
    playFlowerPop,
    playGiftBurst,
  };
})();
