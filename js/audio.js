// Web Audio API synthesizer with multi-note retro game sound effects

const SoundFX = (() => {
  let audioCtx = null;

  function getCtx() {
    audioCtx ||= new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === "suspended") {
      audioCtx.resume();
    }
    return audioCtx;
  }

  function tone(ctx, freq, startOffset, duration, type = "sine", volume = 0.06, endFreq = null) {
    const now = ctx.currentTime + startOffset;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.01);
  }

  function play(type, muted = false) {
    if (muted) return;
    try {
      const ctx = getCtx();
      switch (type) {
        case "jump":
          tone(ctx, 290, 0, 0.13, "triangle", 0.07, 520);
          break;
        case "doubleJump":
          tone(ctx, 420, 0, 0.12, "triangle", 0.065, 760);
          tone(ctx, 640, 0.05, 0.1, "sine", 0.04, 920);
          break;
        case "collect":
          tone(ctx, 587, 0, 0.09, "sine", 0.065);
          tone(ctx, 880, 0.07, 0.14, "sine", 0.065);
          break;
        case "shield":
          tone(ctx, 440, 0, 0.09, "triangle", 0.06);
          tone(ctx, 660, 0.07, 0.09, "triangle", 0.06);
          tone(ctx, 990, 0.14, 0.18, "sine", 0.055);
          break;
        case "correct":
          tone(ctx, 523.25, 0, 0.1, "triangle", 0.065);
          tone(ctx, 659.25, 0.08, 0.1, "triangle", 0.065);
          tone(ctx, 783.99, 0.16, 0.18, "sine", 0.07);
          break;
        case "wrong":
          tone(ctx, 240, 0, 0.13, "sawtooth", 0.045, 165);
          tone(ctx, 165, 0.12, 0.18, "sawtooth", 0.045, 120);
          break;
        case "portal":
          tone(ctx, 523.25, 0, 0.1, "sine", 0.065);
          tone(ctx, 659.25, 0.09, 0.1, "sine", 0.065);
          tone(ctx, 783.99, 0.18, 0.1, "sine", 0.065);
          tone(ctx, 1046.5, 0.27, 0.26, "triangle", 0.075);
          break;
        default:
          tone(ctx, 400, 0, 0.12, "sine", 0.05);
      }
    } catch (e) {
      // Ignore audio errors when autoplay is restricted
    }
  }

  return { play };
})();
