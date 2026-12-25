// Web Audio API synthesizer for Anatomy Adventure 2.0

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
    osc.stop(now + duration + 0.015);
  }

  function play(type, muted = false) {
    if (muted) return;
    try {
      const ctx = getCtx();
      switch (type) {
        case "jump":
          tone(ctx, 290, 0, 0.13, "triangle", 0.07, 540);
          break;
        case "doubleJump":
          tone(ctx, 430, 0, 0.11, "triangle", 0.065, 790);
          tone(ctx, 660, 0.045, 0.11, "sine", 0.045, 980);
          break;
        case "dash":
          tone(ctx, 560, 0, 0.11, "sawtooth", 0.04, 210);
          tone(ctx, 820, 0.02, 0.08, "triangle", 0.035, 380);
          break;
        case "bounce":
          tone(ctx, 220, 0, 0.18, "sine", 0.08, 760);
          tone(ctx, 440, 0.06, 0.14, "triangle", 0.05, 920);
          break;
        case "atp":
          tone(ctx, 880, 0, 0.06, "sine", 0.05);
          tone(ctx, 1174.66, 0.05, 0.09, "sine", 0.05);
          break;
        case "bonus":
          tone(ctx, 659.25, 0, 0.07, "triangle", 0.065);
          tone(ctx, 880, 0.06, 0.08, "triangle", 0.065);
          tone(ctx, 1318.5, 0.12, 0.16, "sine", 0.07);
          break;
        case "toxin":
          tone(ctx, 210, 0, 0.1, "sawtooth", 0.045, 135);
          tone(ctx, 145, 0.09, 0.14, "square", 0.04, 95);
          break;
        case "stomp":
          tone(ctx, 320, 0, 0.08, "square", 0.05, 160);
          tone(ctx, 520, 0.06, 0.11, "triangle", 0.065, 860);
          break;
        case "collect":
          tone(ctx, 587.33, 0, 0.09, "sine", 0.065);
          tone(ctx, 880, 0.07, 0.15, "sine", 0.065);
          break;
        case "shield":
          tone(ctx, 440, 0, 0.09, "triangle", 0.06);
          tone(ctx, 659.25, 0.07, 0.09, "triangle", 0.06);
          tone(ctx, 987.77, 0.14, 0.18, "sine", 0.055);
          break;
        case "correct":
          tone(ctx, 523.25, 0, 0.1, "triangle", 0.065);
          tone(ctx, 659.25, 0.08, 0.1, "triangle", 0.065);
          tone(ctx, 783.99, 0.16, 0.18, "sine", 0.07);
          break;
        case "wrong":
          tone(ctx, 240, 0, 0.13, "sawtooth", 0.045, 165);
          tone(ctx, 165, 0.12, 0.18, "sawtooth", 0.045, 115);
          break;
        case "portal":
          tone(ctx, 523.25, 0, 0.1, "sine", 0.065);
          tone(ctx, 659.25, 0.09, 0.1, "sine", 0.065);
          tone(ctx, 783.99, 0.18, 0.1, "sine", 0.065);
          tone(ctx, 1046.5, 0.27, 0.28, "triangle", 0.075);
          break;
        case "victory":
          tone(ctx, 523.25, 0, 0.11, "triangle", 0.065);
          tone(ctx, 659.25, 0.11, 0.11, "triangle", 0.065);
          tone(ctx, 783.99, 0.22, 0.11, "triangle", 0.065);
          tone(ctx, 1046.5, 0.34, 0.18, "triangle", 0.075);
          tone(ctx, 1318.5, 0.5, 0.32, "sine", 0.075);
          break;
        case "gameover":
          tone(ctx, 330, 0, 0.16, "sawtooth", 0.045, 290);
          tone(ctx, 277, 0.16, 0.16, "sawtooth", 0.045, 240);
          tone(ctx, 220, 0.32, 0.32, "sawtooth", 0.05, 140);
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
