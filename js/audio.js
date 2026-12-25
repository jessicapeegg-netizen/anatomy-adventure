// Web Audio API Synthesizer: Multi-note SFX + Procedural Biome Chiptune BGM

const SoundFX = (() => {
  let audioCtx = null;
  let bgmTimer = null;
  let bgmBiome = null;
  let bgmStep = 0;
  let bgmMuted = false;

  const BGM_PATTERNS = {
    bone: {
      tempo: 250,
      type: "triangle",
      notes: [392, 440, 523.25, 440, 587.33, 523.25, 440, 329.63],
      bass: [196, 196, 261.63, 261.63, 293.66, 293.66, 220, 196]
    },
    muscle: {
      tempo: 205,
      type: "square",
      notes: [329.63, 392, 440, 523.25, 440, 392, 329.63, 293.66],
      bass: [164.81, 164.81, 220, 220, 196, 196, 146.83, 164.81]
    },
    breath: {
      tempo: 280,
      type: "sine",
      notes: [523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 523.25, 440],
      bass: [261.63, 220, 196, 220, 261.63, 293.66, 261.63, 196]
    },
    neural: {
      tempo: 215,
      type: "triangle",
      notes: [440, 523.25, 659.25, 783.99, 659.25, 587.33, 523.25, 493.88],
      bass: [220, 220, 196, 196, 174.61, 174.61, 164.81, 196]
    },
    blood: {
      tempo: 195,
      type: "sawtooth",
      notes: [293.66, 349.23, 440, 349.23, 523.25, 440, 392, 329.63],
      bass: [146.83, 146.83, 174.61, 174.61, 130.81, 130.81, 164.81, 146.83]
    },
    boss: {
      tempo: 165,
      type: "sawtooth",
      notes: [220, 261.63, 311.13, 329.63, 311.13, 261.63, 246.94, 220],
      bass: [110, 110, 130.81, 130.81, 123.47, 123.47, 110, 98]
    }
  };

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

  function startBGM(biome = "bone") {
    if (bgmBiome === biome && bgmTimer) return;
    stopBGM();
    bgmBiome = biome;
    bgmStep = 0;
    const pat = BGM_PATTERNS[biome] || BGM_PATTERNS.bone;

    bgmTimer = setInterval(() => {
      if (bgmMuted) return;
      try {
        const ctx = getCtx();
        if (ctx.state === "suspended") return;
        const idx = bgmStep % pat.notes.length;
        const leadVol = pat.type === "sawtooth" || pat.type === "square" ? 0.015 : 0.022;
        tone(ctx, pat.notes[idx], 0, (pat.tempo / 1000) * 0.78, pat.type, leadVol);
        if (bgmStep % 2 === 0) {
          tone(ctx, pat.bass[idx], 0, (pat.tempo / 1000) * 1.3, "triangle", 0.018);
        }
        bgmStep++;
      } catch (e) {}
    }, pat.tempo);
  }

  function stopBGM() {
    if (bgmTimer) {
      clearInterval(bgmTimer);
      bgmTimer = null;
    }
    bgmBiome = null;
  }

  function setBGMMuted(muted) {
    bgmMuted = Boolean(muted);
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
        case "bossHit":
          tone(ctx, 180, 0, 0.12, "square", 0.065, 90);
          tone(ctx, 440, 0.08, 0.16, "triangle", 0.07, 880);
          break;
        case "bossDefeat":
          tone(ctx, 392, 0, 0.1, "triangle", 0.07);
          tone(ctx, 523.25, 0.09, 0.1, "triangle", 0.07);
          tone(ctx, 659.25, 0.18, 0.1, "triangle", 0.07);
          tone(ctx, 783.99, 0.27, 0.12, "triangle", 0.075);
          tone(ctx, 1046.5, 0.38, 0.32, "sine", 0.08);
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
        case "achievement":
          tone(ctx, 783.99, 0, 0.08, "sine", 0.06);
          tone(ctx, 1046.5, 0.07, 0.1, "sine", 0.065);
          tone(ctx, 1318.5, 0.15, 0.2, "triangle", 0.07);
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
    } catch (e) {}
  }

  return { play, startBGM, stopBGM, setBGMMuted };
})();
