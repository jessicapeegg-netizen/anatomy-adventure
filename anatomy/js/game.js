// Anatomy Adventure 2.0: Full 2D Platformer Engine, 4 Biomes, Dash, Enemies, Springs & Quiz 2.0

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const W = 960;
const H = 540;

const SCREENS = [
  "startScreen",
  "levelScreen",
  "gameScreen",
  "gameOverScreen",
  "resultScreen",
  "leaderboardScreen"
];

const state = {
  mode: "menu",
  playerName: "",
  classroom: "ม.4/1",
  studentNo: "",
  gameMode: "challenge",
  renderMode: "3d",
  character: "explorer",
  hat: "🤠",
  level: 0,
  score: 0,
  hearts: 3,
  maxHealth: 3,
  answered: 0,
  correct: 0,
  wrong: 0,
  streak: 0,
  maxStreak: 0,
  atpCollected: 0,
  defeatedEnemies: 0,
  runTimeSec: 0,
  review: new Set(),
  topicStats: {},
  wrongList: [],
  muted: false,
  bgmMuted: false,
  bioOrbs: [],
  springs: [],
  traps: [],
  enemies: [],
  boss: null,
  atps: [],
  bonusCrystals: [],
  toxinOrbs: [],
  runQuestions: [],
  answerSlotPlan: [],
  heartPickup: null,
  shieldPickup: null,
  camera: { x: 0 },
  checkpoint: { x: 56, y: 390 },
  checkpoints: [],
  activeCheckpoint: 0,
  fallDeathY: 640,
  isRespawning: false,
  respawnTimer: 0,
  trapCooldown: 0,
  portalHintCooldown: 0,
  portalAnnounced: false,
  power: { shield: 0 },
  worldTime: 0,
  bgMotes: [],
  bursts: [],
  afterimages: [],
  floatTexts: [],
  shake: 0,
  question: null,
  questionAnswered: false,
  quizStartMs: 0,
  quizTimerRaf: null
};

const prefersReducedMotion =
  window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let player = null;
let currentLevel = null;
let raf = null;
let last = 0;
let leaderboardData = [];
let roundId = "";
let savedRoundId = "";
let canvasDpr = 1;

function resizeCanvasHiDPI() {
  const dpr = window.devicePixelRatio || 1;
  const cssScale = canvas.clientWidth ? canvas.clientWidth / W : 1;
  const effectiveScale = Math.min(Math.max(dpr, cssScale * dpr), 2.5);
  canvasDpr = effectiveScale;
  const targetW = Math.round(W * effectiveScale);
  const targetH = Math.round(H * effectiveScale);
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }
}

function detectTouchCapability() {
  const isCoarse =
    (window.matchMedia && window.matchMedia("(hover: none) and (pointer: coarse)").matches) ||
    navigator.maxTouchPoints > 0;
  if (isCoarse) {
    document.body.classList.add("show-touch");
  }
}

function toggleTouchControls() {
  const currentlyShown =
    document.body.classList.contains("show-touch") ||
    (!document.body.classList.contains("hide-touch") &&
      window.matchMedia &&
      window.matchMedia("(hover: none) and (pointer: coarse)").matches);

  if (currentlyShown) {
    document.body.classList.remove("show-touch");
    document.body.classList.add("hide-touch");
    showFeedback("ซ่อนปุ่มควบคุมแบบสัมผัสแล้ว");
  } else {
    document.body.classList.remove("hide-touch");
    document.body.classList.add("show-touch");
    showFeedback("แสดงปุ่มควบคุมแบบสัมผัสแล้ว 🎮");
  }
}

async function toggleFullscreen() {
  const frame = document.getElementById("gameFrame");
  if (!frame) return;
  try {
    if (!document.fullscreenElement) {
      await (frame.requestFullscreen?.() || frame.webkitRequestFullscreen?.());
    } else {
      await (document.exitFullscreen?.() || document.webkitExitFullscreen?.());
    }
  } catch (e) {
    showFeedback("เบราว์เซอร์นี้ไม่รองรับโหมดเต็มหน้าจอ");
  }
}

const keys = { left: false, right: false };
const touch = { left: false, right: false };

function stopMovement() {
  keys.left = false;
  keys.right = false;
  touch.left = false;
  touch.right = false;
  if (player) player.vx = 0;
}

function show(id) {
  SCREENS.forEach((screenId) => {
    document.getElementById(screenId).classList.toggle("hidden", screenId !== id);
  });
}

function esc(value) {
  const d = document.createElement("div");
  d.textContent = value;
  return d.innerHTML;
}

function playSound(type) {
  SoundFX.play(type, state.muted);
}

function addFloatText(x, y, text, color = "#fef08a") {
  state.floatTexts.push({ x, y, text, color, life: 1.0, vy: -46 });
}

function spawnBurst(x, y, color = "#fef08a", count = 12) {
  if (prefersReducedMotion) return;
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + Math.random() * 0.45;
    const speed = 55 + Math.random() * 145;
    state.bursts.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 45,
      size: 2.5 + Math.random() * 3.5,
      color,
      life: 1
    });
  }
}

const previewCanvas = document.getElementById("previewCanvas");
const previewCtx = previewCanvas ? previewCanvas.getContext("2d") : null;
const startBgCanvas = document.getElementById("startBgCanvas");
const startBgCtx = startBgCanvas ? startBgCanvas.getContext("2d") : null;
let previewRaf = null;

function resizeStartBgCanvas() {
  if (!startBgCanvas) return;
  const rect = startBgCanvas.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = Math.max(320, Math.round(rect.width * dpr));
  const h = Math.max(240, Math.round(rect.height * dpr));
  if (startBgCanvas.width !== w || startBgCanvas.height !== h) {
    startBgCanvas.width = w;
    startBgCanvas.height = h;
  }
}

function getTheme() {
  const fallback = {
    id: "anatomy",
    startColors: ["#0b2239", "#1c1934", "#0b2b3c", "#2a0b1d"],
    symbols: ["🧬", "🦴", "💪", "🫁", "🧠", "❤️"],
    orbEmoji: "🧬",
    orbName: "Bio-Orb",
    orbColor: "#2dd4bf",
    orbDark: "#0f766e",
    coinEmoji: "⚡",
    coinLabel: "ATP",
    coinColor: "#facc15",
    bonusEmoji: "💎",
    bonusLabel: "คริสตัล",
    bonusColor: "#34d399",
    hazardEmoji: "☠️",
    hazardLabel: "สารพิษ",
    hazardColor: "#84cc16",
    enemyLabel: "เชื้อโรค"
  };
  return typeof GAME_THEME !== "undefined" ? { ...fallback, ...GAME_THEME } : fallback;
}

function drawStartBgPanorama(now) {
  if (!startBgCtx || !startBgCanvas) return;
  resizeStartBgCanvas();
  const g = startBgCtx;
  const w = startBgCanvas.width;
  const h = startBgCanvas.height;
  const t = prefersReducedMotion ? 0 : now / 1000;
  const th = getTheme();

  // Thematic panoramic gradient backdrop
  const bg = g.createLinearGradient(0, 0, w, h);
  const sc = th.startColors || ["#0b2239", "#1c1934", "#0b2b3c", "#2a0b1d"];
  bg.addColorStop(0, sc[0]);
  bg.addColorStop(0.32, sc[1]);
  bg.addColorStop(0.68, sc[2]);
  bg.addColorStop(1, sc[3]);
  g.fillStyle = bg;
  g.fillRect(0, 0, w, h);

  if (th.id !== "anatomy") {
    // Theme-authentic animated Start Screen backdrop
    const rad1 = g.createRadialGradient(w * 0.2, h * 0.25, 10, w * 0.2, h * 0.25, w * 0.35);
    rad1.addColorStop(0, th.orbColor + "33");
    rad1.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = rad1;
    g.fillRect(0, 0, w, h);

    const rad2 = g.createRadialGradient(w * 0.82, h * 0.72, 10, w * 0.82, h * 0.72, w * 0.35);
    rad2.addColorStop(0, th.bonusColor + "33");
    rad2.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = rad2;
    g.fillRect(0, 0, w, h);

    // Subtle thematic waves / orbits
    g.save();
    for (let k = 0; k < 2; k++) {
      g.beginPath();
      g.strokeStyle = k === 0 ? th.orbColor + "38" : th.coinColor + "2e";
      g.lineWidth = 2.5;
      for (let x = 0; x <= w; x += 24) {
        const y = h * (0.35 + k * 0.32) + Math.sin(x * 0.009 + t * (k ? -1.1 : 1.1) + k * 2) * 34;
        if (x === 0) g.moveTo(x, y);
        else g.lineTo(x, y);
      }
      g.stroke();
    }
    g.restore();

    // Floating thematic subject symbols
    const syms = th.symbols || [th.orbEmoji, th.coinEmoji, th.bonusEmoji];
    g.save();
    g.textAlign = "center";
    g.textBaseline = "middle";
    for (let i = 0; i < 16; i++) {
      const px = ((i * 157 + t * (16 + (i % 4) * 5)) % (w + 80)) - 40;
      const py = ((i * 89) % (h - 40)) + 20 + Math.sin(t * 1.3 + i) * 14;
      g.globalAlpha = 0.22 + (i % 3) * 0.06;
      g.font = `700 ${18 + (i % 4) * 7}px "Space Grotesk", "Prompt", sans-serif`;
      g.fillStyle = i % 2 ? "#ffffff" : th.orbColor;
      g.fillText(syms[i % syms.length], px, py);
    }
    g.restore();
    return;
  }

  // Soft zone ambient blooms
  const blooms = [
    { x: w * 0.14, y: h * 0.28, r: w * 0.28, color: "rgba(186, 230, 253, 0.14)" },
    { x: w * 0.38, y: h * 0.72, r: w * 0.26, color: "rgba(244, 63, 94, 0.15)" },
    { x: w * 0.68, y: h * 0.26, r: w * 0.28, color: "rgba(45, 212, 191, 0.16)" },
    { x: w * 0.88, y: h * 0.74, r: w * 0.28, color: "rgba(225, 29, 72, 0.18)" }
  ];
  blooms.forEach((b) => {
    const rad = g.createRadialGradient(b.x, b.y, 10, b.x, b.y, b.r);
    rad.addColorStop(0, b.color);
    rad.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = rad;
    g.fillRect(0, 0, w, h);
  });

  // ZONE 1 (Left): Bone Bridge — Ribcage cathedral arches & vertebrae
  g.save();
  g.strokeStyle = "rgba(226, 232, 240, 0.14)";
  g.lineWidth = Math.max(6, w * 0.01);
  for (let i = 0; i < 3; i++) {
    const rx = w * (0.06 + i * 0.09);
    const ry = h * 0.82;
    g.beginPath();
    g.arc(rx, ry, h * (0.28 + i * 0.06), Math.PI * 1.05, Math.PI * 1.95);
    g.stroke();
  }
  g.restore();

  // ZONE 2 (Mid-Left): Muscle Rush — Striated pulsing muscle-fiber ribbons
  g.save();
  for (let b = 0; b < 3; b++) {
    g.strokeStyle = b % 2 ? "rgba(251, 113, 133, 0.16)" : "rgba(251, 191, 36, 0.12)";
    g.lineWidth = Math.max(8, h * 0.022);
    g.beginPath();
    const baseY = h * (0.64 + b * 0.11);
    for (let x = w * 0.18; x <= w * 0.56; x += 28) {
      const wy = baseY + Math.sin(x * 0.014 + t * 1.3 + b) * 16;
      if (x === w * 0.18) g.moveTo(x, wy);
      else g.lineTo(x, wy);
    }
    g.stroke();
  }
  g.restore();

  // ZONE 3 (Mid-Right): Breath Valley — Rising alveoli bubbles & O2 mist
  g.save();
  for (let i = 0; i < 12; i++) {
    const bx = w * 0.56 + ((i * 73) % (w * 0.34)) + Math.sin(t + i) * 10;
    const by = ((h - ((t * (18 + (i % 4) * 7) + i * 67) % (h + 60))) + h) % h;
    const br = 8 + (i % 5) * 5;
    g.fillStyle = "rgba(103, 232, 249, 0.11)";
    g.strokeStyle = "rgba(186, 230, 253, 0.24)";
    g.lineWidth = 1.5;
    g.beginPath();
    g.arc(bx, by, br, 0, Math.PI * 2);
    g.fill();
    g.stroke();
  }
  g.restore();

  // ZONE 4 (Far Right): Blood Citadel — Gliding biconcave Red Blood Cells
  g.save();
  for (let i = 0; i < 9; i++) {
    const rx = w * 0.72 + ((w * 0.32 - ((t * (22 + (i % 3) * 10) + i * 83) % (w * 0.34))) + w * 0.34) % (w * 0.34);
    const ry = h * 0.16 + ((i * 89) % (h * 0.72)) + Math.sin(t * 1.5 + i) * 8;
    const rad = 10 + (i % 4) * 3.5;
    g.save();
    g.translate(rx, ry);
    g.rotate(Math.sin(t + i) * 0.4);
    g.fillStyle = "rgba(244, 63, 94, 0.24)";
    g.beginPath();
    g.ellipse(0, 0, rad * 1.45, rad * 0.85, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "rgba(136, 19, 55, 0.32)";
    g.beginPath();
    g.ellipse(0, 0, rad * 0.65, rad * 0.32, 0, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }
  g.restore();

  // FULL-WIDTH HERO ELEMENT: Glowing DNA Double Helix Ribbon across horizon
  g.save();
  const helixY = h * 0.48;
  const amp = Math.min(48, h * 0.085);
  const step = Math.max(18, w / 44);
  for (let x = -20; x <= w + 20; x += step) {
    const phase = x * 0.011 - t * 1.1;
    const y1 = helixY + Math.sin(phase) * amp;
    const y2 = helixY - Math.sin(phase) * amp;

    // Base-pair rung
    g.strokeStyle = "rgba(94, 234, 212, 0.16)";
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(x, y1);
    g.lineTo(x, y2);
    g.stroke();

    // Strand nodes
    g.fillStyle = "rgba(45, 212, 191, 0.36)";
    g.beginPath();
    g.arc(x, y1, 3.5, 0, Math.PI * 2);
    g.fill();

    g.fillStyle = "rgba(253, 224, 71, 0.32)";
    g.beginPath();
    g.arc(x, y2, 3.5, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();

  // Floating ATP golden energy sparks
  g.save();
  for (let i = 0; i < 16; i++) {
    const sx = ((i * 137 + t * 16) % (w + 40)) - 20;
    const sy = ((i * 97) % h) + Math.sin(t * 2 + i) * 10;
    g.fillStyle = i % 2 ? "rgba(253, 224, 71, 0.42)" : "rgba(94, 234, 212, 0.38)";
    g.beginPath();
    g.arc(sx, sy, 2 + (i % 3), 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
}

function renderHatChoices(keepCurrentHat = false) {
  const c = CHARACTERS[state.character];
  const container = document.getElementById("hatChoices");
  const hint = document.getElementById("hatMatchHint");
  if (!container || !c) return;

  const validHats = c.hats.map((h) => h.emoji);
  if (!keepCurrentHat || !validHats.includes(state.hat)) {
    state.hat = c.defaultHat;
  }

  if (hint) {
    hint.textContent = `คัดพิเศษสำหรับ ${c.name}`;
  }

  container.replaceChildren();
  c.hats.forEach((h) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `hat-choice${h.emoji === state.hat ? " selected" : ""}`;
    btn.dataset.hat = h.emoji;
    btn.title = h.label;
    btn.setAttribute("aria-label", h.label);
    btn.textContent = h.emoji;
    btn.onclick = () => {
      state.hat = h.emoji;
      container.querySelectorAll(".hat-choice").forEach((x) => {
        x.classList.toggle("selected", x === btn);
      });
      updatePreview();
    };
    container.appendChild(btn);
  });
}

function updatePreview() {
  const c = CHARACTERS[state.character];
  const nameInput = document.getElementById("playerName");
  const typedName = nameInput ? nameInput.value.trim() : "";

  const roleTagEl = document.getElementById("previewRoleTag");
  if (roleTagEl) roleTagEl.textContent = c.roleTag;
  document.getElementById("previewName").textContent = c.name;
  const playerTagEl = document.getElementById("previewPlayerTag");
  if (playerTagEl) {
    playerTagEl.textContent = typedName ? `นักผจญภัย: ${typedName}` : "พร้อมออกผจญภัย!";
  }
  document.getElementById("previewPerkTitle").textContent = c.perkTitle;
  document.getElementById("previewPerkDesc").textContent = c.perkDesc;

  startPreviewLoop();
}

function startPreviewLoop() {
  if ((!previewCtx && !startBgCtx) || previewRaf) return;
  const tick = (now) => {
    const startHidden = document.getElementById("startScreen").classList.contains("hidden");
    if (startHidden) {
      previewRaf = null;
      return;
    }
    drawStartBgPanorama(now);
    drawPreviewStage(now);
    previewRaf = requestAnimationFrame(tick);
  };
  previewRaf = requestAnimationFrame(tick);
}

function drawPreviewStage(now) {
  if (!previewCtx) return;
  const c = CHARACTERS[state.character];
  const w = previewCanvas.width;
  const h = previewCanvas.height;
  previewCtx.clearRect(0, 0, w, h);

  // Soft class-colored spotlight backdrop
  const glow = previewCtx.createRadialGradient(w / 2, h * 0.44, 10, w / 2, h * 0.48, 95);
  glow.addColorStop(0, `${c.glow}55`);
  glow.addColorStop(1, "rgba(15, 23, 42, 0)");
  previewCtx.fillStyle = glow;
  previewCtx.fillRect(0, 0, w, h);

  // Glowing sci-fi pedestal
  previewCtx.save();
  previewCtx.fillStyle = "rgba(15, 23, 42, 0.55)";
  previewCtx.beginPath();
  previewCtx.ellipse(w / 2, h * 0.84, 52, 11, 0, 0, Math.PI * 2);
  previewCtx.fill();
  previewCtx.strokeStyle = c.glow;
  previewCtx.lineWidth = 2;
  previewCtx.globalAlpha = 0.65 + 0.25 * Math.sin(now / 360);
  previewCtx.beginPath();
  previewCtx.ellipse(w / 2, h * 0.84, 46, 8, 0, 0, Math.PI * 2);
  previewCtx.stroke();
  previewCtx.restore();

  // Orbiting ambient sparkles
  for (let i = 0; i < 4; i++) {
    const a = now / 900 + (Math.PI * 2 * i) / 4;
    const ox = w / 2 + Math.cos(a) * 68;
    const oy = h * 0.48 + Math.sin(a * 1.4) * 26;
    previewCtx.save();
    previewCtx.globalAlpha = 0.65;
    previewCtx.fillStyle = i % 2 ? "#fde047" : c.glow;
    previewCtx.beginPath();
    previewCtx.arc(ox, oy, 2.6, 0, Math.PI * 2);
    previewCtx.fill();
    previewCtx.restore();
  }

  // Draw the detailed role-authentic character centered on pedestal
  const bob = prefersReducedMotion ? 0 : Math.sin(now / 360) * 4.5;
  previewCtx.save();
  previewCtx.translate(w / 2, h * 0.82 + bob);
  previewCtx.scale(2.05, 2.05);
  previewCtx.translate(0, -54);
  drawCharacterSprite(previewCtx, state.character, state.hat, {
    now,
    walkPhase: 0,
    speedX: 0,
    shielded: c.startShield > 0
  });
  previewCtx.restore();
}

// Detailed role-authentic vector character renderer (used in BOTH Start Preview & Gameplay!)
function drawCharacterSprite(g, charKey, hatEmoji, opts = {}) {
  const c = CHARACTERS[charKey] || CHARACTERS.explorer;
  const now = opts.now || 0;
  const walkPhase = opts.walkPhase || 0;
  const speedX = opts.speedX || 0;
  const shielded = Boolean(opts.shielded);
  const legSwing = Math.sin(walkPhase) * 6;
  const armSwing = -Math.sin(walkPhase) * 5;
  const blinking = Math.floor(now / 150) % 28 === 0;

  // Shield aura
  if (shielded) {
    g.save();
    g.strokeStyle = "#38bdf8";
    g.fillStyle = "rgba(56, 189, 248, 0.16)";
    g.lineWidth = 2.6;
    g.beginPath();
    g.arc(0, 27, 34 + Math.sin(now / 180) * 2, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.restore();
  }

  // === BACK LAYER (Backpack / Cape / Mantle) ===
  if (charKey === "explorer") {
    // Modern teal-amber academic field backpack
    g.fillStyle = "#047857";
    g.beginPath();
    g.roundRect(-21, 24, 12, 21, 5);
    g.fill();
    g.fillStyle = "#f59e0b";
    g.fillRect(-20, 30, 10, 4.5);
    g.fillStyle = "#fef3c7";
    g.fillRect(-17, 31.2, 4, 2);
  } else if (charKey === "hero") {
    // Billowing sapphire-gold academic knight cape
    const billow = Math.abs(speedX) * 0.035 + Math.sin(now / 120) * 4;
    g.fillStyle = "#1d4ed8";
    g.beginPath();
    g.moveTo(-8, 26);
    g.quadraticCurveTo(-26 - billow, 35, -23 - billow * 0.65, 52);
    g.lineTo(-9, 46);
    g.closePath();
    g.fill();
    g.strokeStyle = "#facc15";
    g.lineWidth = 2;
    g.stroke();
  } else if (charKey === "wizard") {
    // Flowing starlight-indigo grand scholar cloak
    const sway = Math.sin(now / 190) * 3.5;
    g.fillStyle = "#4c1d95";
    g.beginPath();
    g.moveTo(-11, 25);
    g.quadraticCurveTo(-24 - sway, 38, -20, 53);
    g.lineTo(14, 53);
    g.quadraticCurveTo(17, 40, 11, 25);
    g.closePath();
    g.fill();
    g.strokeStyle = "#fbbf24";
    g.lineWidth = 1.4;
    g.stroke();
  }

  // === LEGS & BOOTS ===
  const legColor =
    charKey === "explorer"
      ? "#0f766e"
      : charKey === "scientist"
        ? "#1e293b"
        : charKey === "hero"
          ? "#1e40af"
          : "#3b0764";
  const bootColor =
    charKey === "explorer"
      ? "#f59e0b"
      : charKey === "scientist"
        ? "#0284c7"
        : charKey === "hero"
          ? "#facc15"
          : "#fbbf24";

  g.strokeStyle = legColor;
  g.lineWidth = 6.5;
  g.lineCap = "round";
  g.beginPath();
  g.moveTo(-6, 46);
  g.lineTo(-7 - legSwing, 53);
  g.moveTo(6, 46);
  g.lineTo(7 + legSwing, 53);
  g.stroke();

  // Boots
  g.fillStyle = bootColor;
  g.beginPath();
  g.roundRect(-11 - legSwing, 50, 8.5, 4.5, 2.5);
  g.roundRect(4 + legSwing, 50, 8.5, 4.5, 2.5);
  g.fill();

  // === TORSO / ROLE OUTFIT ===
  if (charKey === "explorer") {
    // Fresh emerald-teal scholar-explorer hoodie + coral scarf + gold compass badge
    g.fillStyle = "#059669";
    g.beginPath();
    g.roundRect(-13.5, 25, 27, 24, 8);
    g.fill();
    g.fillStyle = "#34d399";
    g.fillRect(-3, 27, 6, 20);
    // Gold compass emblem
    g.fillStyle = "#fde047";
    g.beginPath();
    g.arc(0, 34, 4, 0, Math.PI * 2);
    g.fill();
    // Coral academic scarf
    g.fillStyle = "#fb7185";
    g.beginPath();
    g.roundRect(-11, 23.5, 22, 5.5, 3);
    g.fill();
  } else if (charKey === "scientist") {
    // Cobalt-sky turtleneck + glowing ID lanyard
    g.fillStyle = "#0284c7";
    g.beginPath();
    g.roundRect(-12, 25, 24, 23, 6);
    g.fill();
    g.fillStyle = "#38bdf8";
    g.fillRect(-3.5, 34, 7, 5);
    // Crisp pearl-white lab coat panels
    g.fillStyle = "#ffffff";
    g.beginPath();
    g.roundRect(-14.5, 25, 11.5, 25, [6, 2, 2, 4]);
    g.roundRect(3, 25, 11.5, 25, [2, 6, 4, 2]);
    g.fill();
    g.strokeStyle = "#94a3b8";
    g.lineWidth = 1.2;
    g.stroke();
    // Glowing lab pens
    g.fillStyle = "#10b981";
    g.fillRect(6, 33, 2.2, 5.5);
    g.fillStyle = "#f59e0b";
    g.fillRect(9.2, 33, 2.2, 5.5);
  } else if (charKey === "hero") {
    // Radiant sapphire-blue & gold cyber-knight suit
    g.fillStyle = "#2563eb";
    g.beginPath();
    g.roundRect(-14, 25, 28, 24, 7);
    g.fill();
    // Gold shoulder pauldrons & belt
    g.fillStyle = "#facc15";
    g.beginPath();
    g.roundRect(-15.5, 24, 8.5, 6, 3);
    g.roundRect(7, 24, 8.5, 6, 3);
    g.fill();
    g.fillRect(-14, 41, 28, 4);
    // Lightning star chest emblem
    g.fillStyle = "#fef08a";
    g.beginPath();
    g.moveTo(2, 28);
    g.lineTo(-4, 35);
    g.lineTo(0, 35);
    g.lineTo(-2, 41);
    g.lineTo(5, 33);
    g.lineTo(1, 33);
    g.closePath();
    g.fill();
  } else if (charKey === "wizard") {
    // Starlight indigo-violet grand scholar robe with gold collar & runes
    g.fillStyle = "#6d28d9";
    g.beginPath();
    g.moveTo(-12.5, 25);
    g.lineTo(12.5, 25);
    g.lineTo(16, 51);
    g.lineTo(-16, 51);
    g.closePath();
    g.fill();
    // Gold celestial collar & trim
    g.fillStyle = "#fbbf24";
    g.fillRect(-3, 25, 6, 26);
    g.fillRect(-13.5, 38, 27, 3.5);
    g.fillStyle = "#fef08a";
    g.beginPath();
    g.arc(-8, 32, 2, 0, Math.PI * 2);
    g.arc(8, 45, 2, 0, Math.PI * 2);
    g.fill();
  }

  // === HEAD, HAIR & FACE (Expressive Scholar-Hero Style) ===
  g.fillStyle = "#ffe0c2";
  g.beginPath();
  g.arc(0, 15, 15, 0, Math.PI * 2);
  g.fill();

  // Stylish hair matching role + playful front tuft
  g.fillStyle =
    charKey === "explorer"
      ? "#115e59"
      : charKey === "scientist"
        ? "#0f172a"
        : charKey === "hero"
          ? "#d97706"
          : "#ddd6fe";
  g.beginPath();
  g.arc(-1.5, 10.5, 14.5, Math.PI * 0.92, Math.PI * 2.08);
  g.fill();
  // Dynamic hair tuft
  g.beginPath();
  g.moveTo(2, 1);
  g.quadraticCurveTo(9, -3, 12, 4);
  g.quadraticCurveTo(6, 4, 2, 1);
  g.fill();

  // Rosy cheeks
  g.fillStyle = "rgba(251, 113, 133, 0.45)";
  g.beginPath();
  g.arc(9.5, 19.5, 3.2, 0, Math.PI * 2);
  g.fill();

  // Larger expressive anime-style eyes (with blink) + glossy catchlights
  g.fillStyle = "#0f172a";
  if (blinking) {
    g.lineWidth = 2.2;
    g.strokeStyle = "#0f172a";
    g.beginPath();
    g.moveTo(2.5, 15);
    g.lineTo(7, 15);
    g.moveTo(10, 15);
    g.lineTo(14.5, 15);
    g.stroke();
  } else {
    g.beginPath();
    g.ellipse(4.8, 14.5, 2.3, 2.8, 0, 0, Math.PI * 2);
    g.ellipse(11.6, 14.5, 2.3, 2.8, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#ffffff";
    g.beginPath();
    g.arc(5.5, 13.4, 0.95, 0, Math.PI * 2);
    g.arc(12.3, 13.4, 0.95, 0, Math.PI * 2);
    g.fill();
  }

  // Cheerful smile
  g.strokeStyle = "#b45309";
  g.lineWidth = 1.7;
  g.beginPath();
  g.arc(8.2, 19, 3.1, 0.12 * Math.PI, 0.88 * Math.PI);
  g.stroke();

  // === FRONT ARM & ROLE PROP ===
  const handX = 14 + armSwing;
  const handY = 39;
  g.strokeStyle = "#ffd1ad";
  g.lineWidth = 5;
  g.lineCap = "round";
  g.beginPath();
  g.moveTo(10, 31);
  g.lineTo(handX, handY);
  g.stroke();

  if (charKey === "explorer") {
    // Gleaming brass compass in hand
    g.fillStyle = "#f59e0b";
    g.beginPath();
    g.arc(handX + 3, handY - 1, 5, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#fef9c3";
    g.beginPath();
    g.arc(handX + 3, handY - 1, 3.2, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#ef4444";
    g.fillRect(handX + 2.2, handY - 3.2, 1.6, 4.2);
  } else if (charKey === "scientist") {
    // Glowing emerald/cyan Erlenmeyer flask with bubbles
    g.save();
    g.translate(handX + 4, handY - 1);
    g.fillStyle = "#e0f2fe";
    g.beginPath();
    g.moveTo(-2, -7);
    g.lineTo(2, -7);
    g.lineTo(6, 5);
    g.lineTo(-6, 5);
    g.closePath();
    g.fill();
    g.fillStyle = "#2dd4bf";
    g.beginPath();
    g.moveTo(-4, 0);
    g.lineTo(4, 0);
    g.lineTo(5.5, 4.5);
    g.lineTo(-5.5, 4.5);
    g.closePath();
    g.fill();
    // Rising bubble
    g.fillStyle = "#ffffff";
    g.beginPath();
    g.arc(0, -2 - ((now / 120) % 6), 1.3, 0, Math.PI * 2);
    g.fill();
    g.restore();
  } else if (charKey === "hero") {
    // Golden energy gauntlet aura
    g.fillStyle = "#facc15";
    g.beginPath();
    g.arc(handX + 1, handY, 4.5, 0, Math.PI * 2);
    g.fill();
    g.globalAlpha = 0.45 + 0.25 * Math.sin(now / 150);
    g.fillStyle = "#fef08a";
    g.beginPath();
    g.arc(handX + 1, handY, 8, 0, Math.PI * 2);
    g.fill();
    g.globalAlpha = 1;
  } else if (charKey === "wizard") {
    // Arcane wooden staff + floating glowing crystal orb
    g.strokeStyle = "#78350f";
    g.lineWidth = 3.2;
    g.beginPath();
    g.moveTo(handX + 3, handY + 14);
    g.lineTo(handX + 7, handY - 22);
    g.stroke();
    const orbPulse = 5 + Math.sin(now / 180) * 1.2;
    g.fillStyle = "rgba(56, 189, 248, 0.35)";
    g.beginPath();
    g.arc(handX + 7, handY - 25, orbPulse + 4, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#38bdf8";
    g.beginPath();
    g.arc(handX + 7, handY - 25, orbPulse, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#ffffff";
    g.beginPath();
    g.arc(handX + 5.5, handY - 26.5, 1.8, 0, Math.PI * 2);
    g.fill();
  }

  // === MATCHING EMOJI HAT / EYEWEAR ===
  const isEyewear = ["🥽", "👓", "🕶️"].includes(hatEmoji);
  g.font = isEyewear ? "20px serif" : "26px serif";
  g.textAlign = "center";
  g.fillText(hatEmoji, isEyewear ? 5 : 0, isEyewear ? 20 : 2);
}

function stopQuizTimer() {
  if (state.quizTimerRaf) {
    cancelAnimationFrame(state.quizTimerRaf);
    state.quizTimerRaf = null;
  }
}

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Randomly pick 20 unique questions (5 per level) from the 50-question bank every new run
function buildBalancedAnswerSlots(total) {
  const slots = [];
  const base = Math.floor(total / 4);
  for (let s = 0; s < 4; s++) {
    for (let k = 0; k < base; k++) slots.push(s);
  }
  const rem = total - slots.length;
  const extras = [0, 1, 2, 3];
  for (let i = extras.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [extras[i], extras[j]] = [extras[j], extras[i]];
  }
  for (let k = 0; k < rem; k++) slots.push(extras[k]);
  for (let i = slots.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [slots[i], slots[j]] = [slots[j], slots[i]];
  }
  return slots;
}

function buildRunQuestions() {
  const used = new Set();
  const allIndices = shuffleArray(QUESTION_BANK.map((_, idx) => idx));
  const perLevel = [];

  LEVELS.forEach((lvl) => {
    const preferred = new Set(lvl.preferredTopics || []);
    const picked = [];

    // First pick up to 4 random questions matching this level's body systems
    for (const idx of allIndices) {
      if (picked.length >= 4) break;
      if (!used.has(idx) && preferred.has(QUESTION_BANK[idx][0])) {
        picked.push(idx);
        used.add(idx);
      }
    }

    // Fill remaining slots (to 5) with random unused questions from the full bank
    for (const idx of allIndices) {
      if (picked.length >= QUESTIONS_PER_LEVEL) break;
      if (!used.has(idx)) {
        picked.push(idx);
        used.add(idx);
      }
    }

    perLevel.push(shuffleArray(picked));
  });

  return perLevel;
}

function setRenderMode(mode) {
  const can3D = typeof Renderer3D !== "undefined" && Renderer3D.isAvailable();
  const desired = mode === "3d" && can3D ? "3d" : "2d";
  state.renderMode = desired;
  const c3d = document.getElementById("gameCanvas3d");
  const toggleBtn = document.getElementById("renderToggleBtn");
  if (desired === "3d") {
    const ok = Renderer3D.init(c3d);
    if (ok) {
      c3d.classList.remove("hidden");
      if (currentLevel) Renderer3D.loadLevel(currentLevel, state);
    } else {
      state.renderMode = "2d";
      c3d.classList.add("hidden");
    }
  } else if (c3d) {
    c3d.classList.add("hidden");
  }
  if (toggleBtn) toggleBtn.textContent = state.renderMode.toUpperCase();
  document.querySelectorAll("[data-render]").forEach((b) => {
    b.classList.toggle("selected", b.dataset.render === state.renderMode);
  });
}

function resetGame() {
  stopMovement();
  stopQuizTimer();
  SoundFX.stopBGM();
  document.getElementById("questionModal").classList.add("hidden");
  document.getElementById("pauseModal").classList.add("hidden");
  const startCharDef = CHARACTERS[state.character] || CHARACTERS.explorer;
  const baseHearts = Math.round((3 + (startCharDef.extraHeart || 0)) * 10) / 10;
  Object.assign(state, {
    mode: "menu",
    level: 0,
    score: 0,
    hearts: baseHearts,
    maxHealth: baseHearts,
    answered: 0,
    correct: 0,
    wrong: 0,
    streak: 0,
    maxStreak: 0,
    atpCollected: 0,
    defeatedEnemies: 0,
    runTimeSec: 0,
    review: new Set(),
    topicStats: {},
    wrongList: [],
    bioOrbs: [],
    springs: [],
    traps: [],
    enemies: [],
    boss: null,
    atps: [],
    bonusCrystals: [],
    toxinOrbs: [],
    runQuestions: buildRunQuestions(),
    answerSlotPlan: buildBalancedAnswerSlots(TOTAL_RUN_QUESTIONS),
    heartPickup: null,
    shieldPickup: null,
    camera: { x: 0 },
    checkpoint: { x: 56, y: 390 },
    checkpoints: [],
    activeCheckpoint: 0,
    fallDeathY: 640,
    isRespawning: false,
    respawnTimer: 0,
    trapCooldown: 0,
    portalHintCooldown: 0,
    portalAnnounced: false,
    power: { shield: 0 },
    worldTime: 0,
    bgMotes: [],
    bursts: [],
    afterimages: [],
    floatTexts: [],
    shake: 0,
    question: null,
    questionAnswered: false
  });
  if (raf) {
    cancelAnimationFrame(raf);
    raf = null;
  }
  show("startScreen");
  startPreviewLoop();
}

function showLevelIntro() {
  const l = LEVELS[state.level];
  const levelScreen = document.getElementById("levelScreen");
  levelScreen.classList.remove("biome-bone", "biome-muscle", "biome-breath", "biome-neural", "biome-blood");
  levelScreen.classList.add(`biome-${l.biome}`);
  document.getElementById("levelBiomeBadge").textContent =
    `LEVEL ${state.level + 1} / ${MAX_LEVELS} • ${l.systemName}`;
  document.getElementById("levelTitle").textContent = l.name;
  document.getElementById("levelDifficulty").textContent = l.difficulty;
  document.getElementById("levelFact").textContent = l.fact;
  state.mode = "intro";
  show("levelScreen");
}

function initLevel() {
  document.activeElement?.blur?.();
  stopMovement();
  stopQuizTimer();
  const l = LEVELS[state.level];
  const charDef = CHARACTERS[state.character];

  const plats = l.platforms.map((p) => ({
    baseX: p.x,
    baseY: p.y,
    x: p.x,
    y: p.y,
    prevX: p.x,
    prevY: p.y,
    dx: 0,
    dy: 0,
    w: p.w,
    h: p.h,
    moveX: p.moveX || 0,
    moveY: p.moveY || 0,
    speed: p.speed || 0,
    phase: p.phase || 0
  }));

  const lastPlat = plats[plats.length - 1];
  currentLevel = {
    ...l,
    platforms: plats,
    finish: lastPlat.x + lastPlat.w - 68,
    finishY: lastPlat.y
  };

  // 5 Bio-Orbs (Randomized unique questions for this run) anchored to platforms
  if (!state.runQuestions || state.runQuestions.length !== MAX_LEVELS) {
    state.runQuestions = buildRunQuestions();
  }
  const levelQIndices = state.runQuestions[state.level];
  state.bioOrbs = l.questionPlats.map((platIdx, i) => ({
    platIdx,
    offsetX: plats[platIdx].w * 0.42,
    offsetY: -32,
    x: plats[platIdx].x + plats[platIdx].w * 0.42,
    y: plats[platIdx].y - 32,
    questionIndex: levelQIndices[i],
    taken: false
  }));

  // Bonus Score Crystals (+40 pts) & Penalty Toxin Orbs (-25 pts)
  state.bonusCrystals = (l.bonusCrystals || []).map((b, i) => ({
    platIdx: b.plat,
    offsetX: plats[b.plat].w * b.ratio,
    offsetY: b.offsetY || -70,
    x: plats[b.plat].x + plats[b.plat].w * b.ratio,
    y: plats[b.plat].y + (b.offsetY || -70),
    taken: false,
    phase: i * 1.1
  }));

  state.toxinOrbs = (l.toxinOrbs || []).map((tx, i) => ({
    platIdx: tx.plat,
    offsetX: plats[tx.plat].w * tx.ratio,
    offsetY: tx.offsetY || -26,
    x: plats[tx.plat].x + plats[tx.plat].w * tx.ratio,
    y: plats[tx.plat].y + (tx.offsetY || -26),
    taken: false,
    phase: i * 1.4
  }));

  // Tendon Bounce Springs
  state.springs = (l.springs || []).map((s) => ({
    platIdx: s.plat,
    offsetX: plats[s.plat].w * s.ratio - 18,
    x: plats[s.plat].x + plats[s.plat].w * s.ratio - 18,
    y: plats[s.plat].y - 12,
    w: 36,
    h: 12,
    compress: 0
  }));

  // Spikes / Hazard traps
  state.traps = (l.traps || []).map((t, j) => ({
    platIdx: t.plat,
    offsetX: plats[t.plat].w * t.ratio - 15,
    x: plats[t.plat].x + plats[t.plat].w * t.ratio - 15,
    y: plats[t.plat].y,
    w: 30,
    h: 22,
    phase: j * 1.9
  }));

  // Patrolling Microbe Enemies
  state.enemies = (l.enemies || []).map((e) => {
    const p = plats[e.plat];
    return {
      platIdx: e.plat,
      x: p.x + p.w * 0.55,
      y: p.y - 30,
      w: 32,
      h: 30,
      speed: e.speed || 65,
      dir: -1,
      alive: true,
      bobPhase: Math.random() * 6
    };
  });

  // ATP Energy Orbs along jump arcs
  state.atps = [];
  (l.atpArcs || []).forEach((arc) => {
    for (let i = 0; i < arc.count; i++) {
      state.atps.push({
        x: arc.x + i * arc.dx,
        y: arc.y + i * arc.dy,
        taken: false,
        phase: i * 0.7
      });
    }
  });

  // Checkpoints
  state.checkpoints = l.checkpointPlats.map((platIdx, index) => {
    const p = plats[platIdx];
    return {
      platIdx,
      offsetX: Math.min(28, p.w * 0.18),
      x: p.x + Math.min(28, p.w * 0.18),
      y: p.y - 54,
      active: index === 0,
      index
    };
  });

  // Heart & Shield Pickups
  state.heartPickup =
    typeof l.heartPlat === "number" && plats[l.heartPlat]
      ? {
          platIdx: l.heartPlat,
          offsetX: plats[l.heartPlat].w * 0.25,
          x: plats[l.heartPlat].x + plats[l.heartPlat].w * 0.25,
          y: plats[l.heartPlat].y - 42,
          taken: false
        }
      : null;

  state.shieldPickup =
    typeof l.shieldPlat === "number" && plats[l.shieldPlat]
      ? {
          platIdx: l.shieldPlat,
          offsetX: plats[l.shieldPlat].w * 0.75,
          x: plats[l.shieldPlat].x + plats[l.shieldPlat].w * 0.75,
          y: plats[l.shieldPlat].y - 44,
          taken: false
        }
      : null;

  // Ambient biome motes
  state.bgMotes = Array.from({ length: 28 }, (_, i) => ({
    x: (i * 97) % W,
    y: (i * 53) % H,
    r: 3 + (i % 6) * 2.2,
    speed: 12 + (i % 5) * 7,
    phase: i * 0.9
  }));

  state.activeCheckpoint = 0;
  state.checkpoint = { x: state.checkpoints[0].x, y: plats[0].y };
  state.fallDeathY = 640;
  state.isRespawning = false;
  state.respawnTimer = 0;
  state.trapCooldown = 0;
  state.portalHintCooldown = 0;
  state.portalAnnounced = false;
  state.power.shield = Math.max(state.power.shield, charDef.startShield || 0);
  state.bursts = [];
  state.afterimages = [];
  state.floatTexts = [];

  player = {
    x: 56,
    y: plats[0].y - 54,
    w: 32,
    h: 54,
    vx: 0,
    vy: 0,
    dir: 1,
    jumpCount: 0,
    coyoteTimer: 0,
    jumpBuffer: 0,
    dashTimer: 0,
    dashCooldown: 0,
    walkPhase: 0,
    scaleX: 1,
    scaleY: 1,
    inv: 0,
    onGround: false,
    standingPlat: null
  };

  // Mini-Boss Battle on Level 4 guarding the final Portal
  if (state.level === MAX_LEVELS - 1) {
    const bp = plats[plats.length - 1];
    state.boss = {
      platIdx: plats.length - 1,
      x: bp.x + 70,
      y: bp.y - 76,
      w: 76,
      h: 76,
      hp: 3,
      maxHp: 3,
      dir: 1,
      speed: 88,
      hurtTimer: 0,
      alive: true
    };
  } else {
    state.boss = null;
  }

  state.camera = { x: 0 };
  state.mode = "playing";
  show("gameScreen");
  resizeCanvasHiDPI();
  setRenderMode(state.renderMode);
  SoundFX.startBGM(l.biome);

  const frame = document.querySelector(".game-frame");
  frame.classList.remove("level-pulse");
  void frame.offsetWidth;
  frame.classList.add("level-pulse");

  if (charDef.startShield > 0) {
    showFeedback(`${charDef.mark} สกิล${charDef.name}: เริ่มด่านพร้อมโล่ป้องกัน 🛡️`);
  }

  loopStart();
}

function loopStart() {
  if (!raf) {
    last = performance.now();
    raf = requestAnimationFrame(loop);
  }
}

function loop(now) {
  const dt = Math.min(0.033, (now - last) / 1000);
  last = now;
  if (state.mode === "playing") update(dt);
  if (["playing", "question", "paused"].includes(state.mode)) {
    draw(now);
    raf = requestAnimationFrame(loop);
  } else {
    raf = null;
  }
}

function overlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function showFeedback(text) {
  const el = document.getElementById("worldFeedback");
  if (!el) return;
  el.textContent = text;
  el.classList.add("show");
  clearTimeout(showFeedback.timer);
  showFeedback.timer = setTimeout(() => el.classList.remove("show"), 1500);
}

function respawnPlayer(kind = "fall") {
  if (state.isRespawning || state.mode !== "playing") return;
  state.isRespawning = true;
  stopMovement();

  const cp = state.checkpoints[state.activeCheckpoint] || state.checkpoints[0];
  const targetPlat = currentLevel.platforms[cp ? cp.platIdx : 0] || currentLevel.platforms[0];
  const spawnX = Math.max(
    targetPlat.x + 14,
    Math.min((cp ? cp.x : targetPlat.x + 24), targetPlat.x + targetPlat.w - player.w - 14)
  );

  player.x = spawnX;
  player.y = targetPlat.y - player.h;
  player.vx = 0;
  player.vy = 0;
  player.jumpCount = 0;
  player.coyoteTimer = 0.12;
  player.jumpBuffer = 0;
  player.dashTimer = 0;
  player.onGround = true;
  player.inv = 2.2;
  state.respawnTimer = 0.36;
  state.shake = 0.35;

  spawnBurst(player.x + player.w / 2, player.y + player.h / 2, "#ef5b5b", 16);
  addFloatText(player.x + player.w / 2, player.y - 10, "-0.3 ❤️", "#fda4af");
  showFeedback(kind === "fall" ? "ตกจากฉาก! กลับจุด Checkpoint (-0.3 ❤️)" : "โดนโจมตี! -0.3 ❤️");
  playSound("wrong");
}

function activateCheckpoint(cp) {
  if (cp.active) return;
  cp.active = true;
  state.activeCheckpoint = cp.index;
  state.checkpoint = { x: cp.x, y: cp.y };
  state.score += 25;
  spawnBurst(cp.x + 10, cp.y + 10, "#34d399", 18);
  addFloatText(cp.x, cp.y - 12, "🚩 Checkpoint +25", "#6ee7b7");
  showFeedback("🚩 บันทึกจุด Checkpoint! +25 คะแนน");
  playSound("collect");
}

function executeJump() {
  const charDef = CHARACTERS[state.character];
  const isFirstJump = player.onGround || player.coyoteTimer > 0;
  if (isFirstJump) {
    player.vy = -485 * charDef.jumpMul;
    player.jumpCount = 1;
    player.onGround = false;
    player.standingPlat = null;
    player.coyoteTimer = 0;
    player.jumpBuffer = 0;
    player.scaleX = 0.82;
    player.scaleY = 1.22;
    spawnBurst(player.x + player.w / 2, player.y + player.h, "#ffffff", 7);
    playSound("jump");
  } else if (player.jumpCount < 2) {
    player.vy = -435 * charDef.jumpMul;
    player.jumpCount = 2;
    player.jumpBuffer = 0;
    player.scaleX = 0.85;
    player.scaleY = 1.2;
    spawnBurst(player.x + player.w / 2, player.y + player.h, "#fde047", 11);
    playSound("doubleJump");
  }
}

function jump() {
  if (state.mode !== "playing" || !player) return;
  if (player.onGround || player.coyoteTimer > 0 || player.jumpCount < 2) {
    executeJump();
  } else {
    player.jumpBuffer = 0.13;
  }
}

function dash() {
  if (state.mode !== "playing" || !player || state.isRespawning) return;
  if (player.dashCooldown > 0 || player.dashTimer > 0) return;

  const charDef = CHARACTERS[state.character];
  player.dashTimer = 0.15;
  player.dashCooldown = charDef.dashCooldown;
  player.vx = player.dir * 650;
  player.vy = 0;
  player.scaleX = 1.28;
  player.scaleY = 0.78;
  spawnBurst(player.x + player.w / 2, player.y + player.h / 2, "#38bdf8", 12);
  playSound("dash");
}

function update(dt) {
  if (state.mode !== "playing" || state.hearts <= 0) return;

  if (state.isRespawning) {
    state.respawnTimer -= dt;
    if (state.respawnTimer <= 0) state.isRespawning = false;
    return;
  }

  const charDef = CHARACTERS[state.character];
  state.worldTime += dt * (prefersReducedMotion ? 0.35 : 1);
  state.runTimeSec += dt;
  state.shake = Math.max(0, state.shake - dt * 1.9);
  state.portalHintCooldown = Math.max(0, state.portalHintCooldown - dt);
  if (state.trapCooldown > 0) state.trapCooldown -= dt;

  // Update moving platforms
  currentLevel.platforms.forEach((p) => {
    p.prevX = p.x;
    p.prevY = p.y;
    if (p.moveX) {
      p.x = p.baseX + Math.sin(state.worldTime * p.speed + p.phase) * p.moveX;
    }
    if (p.moveY) {
      p.y = p.baseY + Math.sin(state.worldTime * p.speed + p.phase) * p.moveY;
    }
    p.dx = p.x - p.prevX;
    p.dy = p.y - p.prevY;
  });

  // Sync anchored entities to platforms
  state.bioOrbs.forEach((orb) => {
    const p = currentLevel.platforms[orb.platIdx];
    orb.x = p.x + orb.offsetX;
    orb.y = p.y + orb.offsetY;
  });
  state.bonusCrystals.forEach((b) => {
    const p = currentLevel.platforms[b.platIdx];
    b.x = p.x + b.offsetX;
    b.y = p.y + b.offsetY;
  });
  state.toxinOrbs.forEach((tx) => {
    const p = currentLevel.platforms[tx.platIdx];
    tx.x = p.x + tx.offsetX;
    tx.y = p.y + tx.offsetY;
  });
  state.springs.forEach((s) => {
    const p = currentLevel.platforms[s.platIdx];
    s.x = p.x + s.offsetX;
    s.y = p.y - s.h;
    s.compress = Math.max(0, s.compress - dt * 5);
  });
  state.traps.forEach((t) => {
    const p = currentLevel.platforms[t.platIdx];
    t.x = p.x + t.offsetX;
    t.y = p.y;
  });
  state.checkpoints.forEach((cp) => {
    const p = currentLevel.platforms[cp.platIdx];
    cp.x = p.x + cp.offsetX;
    cp.y = p.y - 54;
  });
  if (state.heartPickup) {
    const p = currentLevel.platforms[state.heartPickup.platIdx];
    state.heartPickup.x = p.x + state.heartPickup.offsetX;
    state.heartPickup.y = p.y - 42;
  }
  if (state.shieldPickup) {
    const p = currentLevel.platforms[state.shieldPickup.platIdx];
    state.shieldPickup.x = p.x + state.shieldPickup.offsetX;
    state.shieldPickup.y = p.y - 44;
  }

  // Carry player with moving platform if standing on one
  if (player.onGround && player.standingPlat) {
    player.x += player.standingPlat.dx;
    player.y += player.standingPlat.dy;
  }

  // Player dash & horizontal movement
  player.dashCooldown = Math.max(0, player.dashCooldown - dt);
  if (player.dashTimer > 0) {
    player.dashTimer -= dt;
    player.vy = 0;
    if (!prefersReducedMotion) {
      state.afterimages.push({
        x: player.x,
        y: player.y,
        dir: player.dir,
        life: 0.35
      });
    }
  } else {
    const left = keys.left || touch.left;
    const right = keys.right || touch.right;
    const maxSpeed = 275 * charDef.speedMul;
    const accel = 1750 * charDef.speedMul;

    if (left === right) {
      player.vx *= Math.pow(0.0008, dt);
      if (Math.abs(player.vx) < 8) player.vx = 0;
    } else if (left) {
      player.vx -= accel * dt;
      player.dir = -1;
    } else if (right) {
      player.vx += accel * dt;
      player.dir = 1;
    }
    player.vx = Math.max(-maxSpeed, Math.min(maxSpeed, player.vx));
    player.vy += 1290 * dt;
  }

  const prevBottom = player.y + player.h;
  player.x += player.vx * dt;
  player.y += player.vy * dt;

  const wasOnGround = player.onGround;
  player.onGround = false;
  player.standingPlat = null;

  currentLevel.platforms.forEach((p) => {
    if (
      player.x + player.w - 4 >= p.x &&
      player.x + 4 <= p.x + p.w &&
      player.vy >= 0 &&
      player.y + player.h >= p.y &&
      prevBottom <= p.y + Math.max(14, Math.abs(p.dy) + 10)
    ) {
      player.y = p.y - player.h;
      player.vy = 0;
      player.onGround = true;
      player.standingPlat = p;
      player.jumpCount = 0;
      player.coyoteTimer = 0.12;
    }
  });

  if (!wasOnGround && player.onGround) {
    player.scaleX = 1.2;
    player.scaleY = 0.82;
    spawnBurst(player.x + player.w / 2, player.y + player.h, "rgba(255,255,255,0.7)", 4);
  }

  if (!player.onGround) {
    player.coyoteTimer = Math.max(0, player.coyoteTimer - dt);
  }

  if (player.jumpBuffer > 0) {
    player.jumpBuffer = Math.max(0, player.jumpBuffer - dt);
    if (player.onGround || player.coyoteTimer > 0) {
      executeJump();
    }
  }

  // Smooth squash recovery & walk animation
  player.scaleX += (1 - player.scaleX) * Math.min(1, dt * 14);
  player.scaleY += (1 - player.scaleY) * Math.min(1, dt * 14);
  if (player.onGround && Math.abs(player.vx) > 25) {
    player.walkPhase += dt * 15;
  } else {
    player.walkPhase = 0;
  }

  // Springs (Tendon Bounce Pads)
  state.springs.forEach((s) => {
    if (
      player.vy >= 0 &&
      overlap(player, { x: s.x, y: s.y - 6, w: s.w, h: s.h + 8 })
    ) {
      player.vy = -670 * charDef.jumpMul;
      player.onGround = false;
      player.standingPlat = null;
      player.jumpCount = 1;
      player.scaleX = 0.76;
      player.scaleY = 1.3;
      s.compress = 1;
      spawnBurst(s.x + s.w / 2, s.y, "#fde047", 14);
      addFloatText(s.x + s.w / 2, s.y - 16, "เด้งสูง! ↑", "#fde047");
      playSound("bounce");
    }
  });

  // Update patrolling enemies & combat
  state.enemies.forEach((e) => {
    if (!e.alive) return;
    const p = currentLevel.platforms[e.platIdx];
    e.x += e.dir * e.speed * dt + p.dx;
    e.y = p.y - e.h;
    e.bobPhase += dt * 6;

    const minX = p.x + 12;
    const maxX = p.x + p.w - e.w - 12;
    if (e.x <= minX) {
      e.x = minX;
      e.dir = 1;
    } else if (e.x >= maxX) {
      e.x = maxX;
      e.dir = -1;
    }

    if (overlap(player, e)) {
      const stomping = player.vy > 0 && prevBottom <= e.y + e.h * 0.55;
      if (stomping) {
        e.alive = false;
        player.vy = -390;
        player.jumpCount = 1;
        state.score += 50;
        state.defeatedEnemies++;
        if (state.defeatedEnemies >= 5) {
          GameFeatures.unlockAchievement("pathogen_hunter", state.muted);
        }
        spawnBurst(e.x + e.w / 2, e.y + e.h / 2, "#a855f7", 18);
        const th = getTheme();
        addFloatText(e.x + e.w / 2, e.y - 12, `+50 กำจัด${th.enemyLabel}!`, "#d8b4fe");
        playSound("stomp");
      } else {
        damage("enemy");
      }
    }
  });

  // Mini-Boss AI & Stomp Combat (Level 4)
  if (state.boss && state.boss.alive) {
    const b = state.boss;
    const bp = currentLevel.platforms[b.platIdx];
    b.hurtTimer = Math.max(0, b.hurtTimer - dt);
    b.x += b.dir * b.speed * dt;
    b.y = bp.y - b.h;
    const minX = bp.x + 24;
    const maxX = bp.x + bp.w - b.w - 105;
    if (b.x <= minX) {
      b.x = minX;
      b.dir = 1;
    } else if (b.x >= maxX) {
      b.x = maxX;
      b.dir = -1;
    }

    if (player.x > bp.x - 240) {
      SoundFX.startBGM("boss");
    }

    if (b.hurtTimer <= 0 && overlap(player, b)) {
      const stomping = player.vy > 0 && prevBottom <= b.y + b.h * 0.52;
      if (stomping) {
        b.hp -= 1;
        b.hurtTimer = 0.9;
        player.vy = -440;
        player.jumpCount = 1;
        state.shake = 0.35;
        if (b.hp <= 0) {
          b.alive = false;
          state.score += 200;
          spawnBurst(b.x + b.w / 2, b.y + b.h / 2, "#facc15", 34);
          addFloatText(b.x + b.w / 2, b.y - 16, "👑 +200 ปราบบอสสำเร็จ!", "#fde047");
          showFeedback("👑 ปราบบอสเชื้อโรคยักษ์สำเร็จ! +200 คะแนน!");
          playSound("bossDefeat");
          GameFeatures.unlockAchievement("boss_slayer", state.muted);
        } else {
          spawnBurst(b.x + b.w / 2, b.y + 12, "#fb7185", 20);
          addFloatText(b.x + b.w / 2, b.y - 14, `💥 บอสเหลือ ${b.hp}/${b.maxHp} HP!`, "#fda4af");
          playSound("bossHit");
        }
      } else {
        damage("enemy");
      }
    }
  }

  // Checkpoints
  state.checkpoints.forEach((cp) => {
    if (
      !cp.active &&
      overlap(player, { x: cp.x - 6, y: cp.y - 8, w: 40, h: 64 })
    ) {
      activateCheckpoint(cp);
    }
  });

  // Fall bounds
  if (player.y > state.fallDeathY || player.x < -80 || player.x > currentLevel.finish + 300) {
    damage("fall");
    return;
  }

  // Small Energy / Theme Orbs (+15 or boosted by crystalBonus)
  const th = getTheme();
  const itemMul = (CHARACTERS[state.character] && CHARACTERS[state.character].crystalBonus) || 1;
  state.atps.forEach((a) => {
    if (!a.taken && overlap(player, { x: a.x - 14, y: a.y - 14, w: 28, h: 28 })) {
      a.taken = true;
      const pts = Math.round(15 * itemMul);
      state.score += pts;
      state.atpCollected++;
      spawnBurst(a.x, a.y, th.coinColor, 9);
      addFloatText(a.x, a.y - 10, `+${pts} ${th.coinEmoji} ${th.coinLabel}`, "#fef08a");
      playSound("atp");
    }
  });

  // Bonus Crystals / Theme Items (+40 or boosted by crystalBonus)
  state.bonusCrystals.forEach((b) => {
    if (!b.taken && overlap(player, { x: b.x - 18, y: b.y - 18, w: 36, h: 36 })) {
      b.taken = true;
      const pts = Math.round(40 * itemMul);
      state.score += pts;
      spawnBurst(b.x, b.y, th.bonusColor, 18);
      addFloatText(b.x, b.y - 14, `+${pts} ${th.bonusEmoji} ${th.bonusLabel}!`, "#6ee7b7");
      playSound("bonus");
    }
  });

  // Penalty Hazard Orbs (-25 score, no heart loss)
  state.toxinOrbs.forEach((tx) => {
    if (!tx.taken && overlap(player, { x: tx.x - 15, y: tx.y - 15, w: 30, h: 30 })) {
      tx.taken = true;
      state.score = Math.max(0, state.score - 25);
      state.shake = Math.max(state.shake, 0.2);
      spawnBurst(tx.x, tx.y, th.hazardColor, 16);
      addFloatText(tx.x, tx.y - 14, `-25 ${th.hazardEmoji} ${th.hazardLabel}!`, "#fca5a5");
      showFeedback(`${th.hazardEmoji} โดน${th.hazardLabel}! หัก -25 คะแนน`);
      playSound("toxin");
    }
  });

  // Bio-Orbs (Quiz Triggers)
  state.bioOrbs.forEach((orb) => {
    if (!orb.taken && overlap(player, { x: orb.x - 20, y: orb.y - 24, w: 40, h: 48 })) {
      collectBioOrb(orb);
    }
  });

  // Spikes / Traps
  state.traps.forEach((t) => {
    if (
      state.trapCooldown <= 0 &&
      overlap(player, { x: t.x + 3, y: t.y - t.h + 4, w: t.w - 6, h: t.h - 4 })
    ) {
      state.trapCooldown = 1.4;
      damage("trap");
    }
  });

  // Heart Pickup
  if (
    state.heartPickup &&
    !state.heartPickup.taken &&
    overlap(player, {
      x: state.heartPickup.x - 16,
      y: state.heartPickup.y - 16,
      w: 32,
      h: 32
    })
  ) {
    state.heartPickup.taken = true;
    state.hearts = Math.min(state.maxHealth, Math.round((state.hearts + 0.5) * 10) / 10);
    spawnBurst(state.heartPickup.x, state.heartPickup.y, "#fb7185", 16);
    addFloatText(state.heartPickup.x, state.heartPickup.y - 12, "+0.5 ❤️", "#fda4af");
    showFeedback("❤️ ฟื้นพลังชีวิต +0.5!");
    playSound("collect");
  }

  // Shield Pickup
  if (
    state.shieldPickup &&
    !state.shieldPickup.taken &&
    overlap(player, {
      x: state.shieldPickup.x - 18,
      y: state.shieldPickup.y - 18,
      w: 36,
      h: 36
    })
  ) {
    state.shieldPickup.taken = true;
    state.power.shield = 1;
    spawnBurst(state.shieldPickup.x, state.shieldPickup.y, "#38bdf8", 18);
    addFloatText(state.shieldPickup.x, state.shieldPickup.y - 12, "🛡️ Shield!", "#7dd3fc");
    showFeedback("🛡️ ได้รับโล่ป้องกัน 1 ครั้ง!");
    playSound("shield");
  }

  // Particles, Afterimages & Floating Texts
  state.bursts.forEach((b) => {
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.vy += 320 * dt;
    b.life -= dt * 1.9;
  });
  state.bursts = state.bursts.filter((b) => b.life > 0);

  state.afterimages.forEach((a) => {
    a.life -= dt * 2.2;
  });
  state.afterimages = state.afterimages.filter((a) => a.life > 0);

  state.floatTexts.forEach((f) => {
    f.y += f.vy * dt;
    f.life -= dt * 1.15;
  });
  state.floatTexts = state.floatTexts.filter((f) => f.life > 0);

  // Camera follow
  const maxCam = Math.max(0, currentLevel.finish + 120 - W);
  const targetCam = Math.max(0, Math.min(maxCam, player.x - 280));
  state.camera.x += (targetCam - state.camera.x) * Math.min(1, dt * 6);

  // Portal check (requires all Bio-Orbs + Boss defeated if on Level 4)
  const remaining = state.bioOrbs.filter((o) => !o.taken).length;
  const bossAlive = Boolean(state.boss && state.boss.alive);
  if (remaining === 0 && !bossAlive && !state.portalAnnounced) {
    state.portalAnnounced = true;
    showFeedback("✨ Portal เปิดแล้ว! มุ่งหน้าไปทางขวาเพื่อผ่านด่าน →");
    playSound("portal");
  }

  if (player.x + player.w > currentLevel.finish - 24 && player.y + player.h >= currentLevel.finishY - 120) {
    if (remaining === 0 && !bossAlive) {
      finish();
    } else if (state.portalHintCooldown <= 0) {
      state.portalHintCooldown = 2.0;
      showFeedback(
        bossAlive
          ? "👑 เหยียบหัวปราบบอสเชื้อโรคยักษ์ก่อนเข้า Portal!"
          : `${getTheme().orbEmoji} เก็บ ${getTheme().orbName} คำถามให้ครบก่อน! (เหลือ ${remaining} ลูก)`
      );
    }
  }

  player.inv = Math.max(0, player.inv - dt);
}

function updateQuizTimerBar() {
  if (state.mode !== "question" || state.questionAnswered) return;
  const speedLimit = (CHARACTERS[state.character] && CHARACTERS[state.character].speedBonusSec) || 15;
  const elapsed = (performance.now() - state.quizStartMs) / 1000;
  const remain = Math.max(0, speedLimit - elapsed);
  const pct = (remain / speedLimit) * 100;
  const bar = document.getElementById("speedBonusBar");
  const timeEl = document.getElementById("speedBonusTime");
  const labelEl = document.getElementById("speedBonusLabel");
  if (bar) bar.style.width = `${pct}%`;
  if (timeEl) timeEl.textContent = remain > 0 ? `${remain.toFixed(1)}s` : "0.0s";
  if (labelEl) {
    labelEl.textContent =
      remain > 0
        ? `⚡ ตอบไวภายใน ${speedLimit} วิ รับโบนัส +25 คะแนน`
        : "⏱️ หมดเวลาโบนัสตอบไว (ยังตอบได้ตามปกติ ไม่หักคะแนน)";
  }
  if (remain > 0) {
    state.quizTimerRaf = requestAnimationFrame(updateQuizTimerBar);
  }
}

function collectBioOrb(orb) {
  orb.taken = true;
  spawnBurst(orb.x, orb.y, "#2dd4bf", 18);

  const rawQ = QUESTION_BANK[orb.questionIndex];
  const correctEntry = { text: rawQ[rawQ[6] + 2], isCorrect: true };
  const wrongEntries = [0, 1, 2, 3]
    .filter((idx) => idx !== rawQ[6])
    .map((idx) => ({ text: rawQ[idx + 2], isCorrect: false }));
  for (let i = wrongEntries.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [wrongEntries[i], wrongEntries[j]] = [wrongEntries[j], wrongEntries[i]];
  }
  if (!state.answerSlotPlan || state.answerSlotPlan.length < TOTAL_RUN_QUESTIONS) {
    state.answerSlotPlan = buildBalancedAnswerSlots(TOTAL_RUN_QUESTIONS);
  }
  const targetSlot =
    state.answerSlotPlan[state.answered] !== undefined
      ? state.answerSlotPlan[state.answered]
      : Math.floor(Math.random() * 4);
  const choiceEntries = [];
  let wIdx = 0;
  for (let s = 0; s < 4; s++) {
    choiceEntries.push(s === targetSlot ? correctEntry : wrongEntries[wIdx++]);
  }

  state.question = {
    topic: rawQ[0],
    prompt: rawQ[1],
    choices: choiceEntries.map((c) => c.text),
    correctIndex: choiceEntries.findIndex((c) => c.isCorrect),
    explanation: rawQ[7]
  };
  state.questionAnswered = false;
  state.mode = "question";
  stopMovement();
  playSound("collect");

  document.getElementById("questionTopic").textContent = state.question.topic;
  document.getElementById("questionCount").textContent =
    `คำถาม ${state.answered + 1} / ${TOTAL_RUN_QUESTIONS}`;

  const streakBadge = document.getElementById("questionStreakBadge");
  if (state.streak >= 2) {
    streakBadge.textContent = `🔥 Streak ${state.streak}`;
    streakBadge.classList.remove("hidden");
  } else {
    streakBadge.classList.add("hidden");
  }

  document.getElementById("questionText").textContent = state.question.prompt;

  // Show SVG Anatomical Diagram if available for this topic
  const diagBox = document.getElementById("questionDiagram");
  const diag = typeof DIAGRAM_BANK !== "undefined" ? DIAGRAM_BANK[state.question.topic] : null;
  if (diagBox) {
    if (diag) {
      diagBox.innerHTML = `<p class="mb-1 text-center text-[11px] font-bold text-slate-500">🔎 ${esc(diag.title)}</p>${diag.svg}`;
      diagBox.classList.remove("hidden");
    } else {
      diagBox.innerHTML = "";
      diagBox.classList.add("hidden");
    }
  }

  const answersEl = document.getElementById("answers");
  answersEl.replaceChildren();

  ["A", "B", "C", "D"].forEach((label, i) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "answer";
    btn.innerHTML = `<strong style="color:#087e8b;margin-right:9px">${label}.</strong>${esc(state.question.choices[i])}`;
    btn.onclick = () => answer(i);
    answersEl.appendChild(btn);
  });

  document.getElementById("feedback").classList.add("hidden");
  document.getElementById("continueQuestionBtn").classList.add("hidden");
  document.getElementById("questionModal").classList.remove("hidden");

  state.quizStartMs = performance.now();
  stopQuizTimer();
  state.quizTimerRaf = requestAnimationFrame(updateQuizTimerBar);
}

function answer(choice) {
  if (state.questionAnswered || !state.question) return;
  state.questionAnswered = true;
  stopQuizTimer();

  const elapsedSec = (performance.now() - state.quizStartMs) / 1000;
  const q = state.question;
  const isCorrect = choice === q.correctIndex;
  const buttons = [...document.querySelectorAll(".answer")];

  buttons.forEach((b, i) => {
    b.disabled = true;
    if (i === q.correctIndex) b.classList.add("correct");
    if (i === choice && !isCorrect) b.classList.add("wrong");
  });

  state.answered++;
  state.topicStats[q.topic] ||= { correct: 0, total: 0 };
  state.topicStats[q.topic].total++;

  const feedbackEl = document.getElementById("feedback");
  feedbackEl.classList.remove("hidden");

  if (isCorrect) {
    state.correct++;
    state.topicStats[q.topic].correct++;
    state.streak++;
    state.maxStreak = Math.max(state.maxStreak, state.streak);
    GameFeatures.unlockCodexByTopic(q.topic, state.muted);
    if (state.streak >= 5) {
      GameFeatures.unlockAchievement("streak_master", state.muted);
    }
    const charDef = CHARACTERS[state.character] || CHARACTERS.explorer;
    const speedLimit = charDef.speedBonusSec || 15;
    const basePts = Math.round(100 * (charDef.scoreBonusMul || 1));
    const streakBonus = state.streak >= 3 ? 30 : 0;
    const speedBonus = elapsedSec <= speedLimit ? 25 : 0;
    const totalGain = basePts + streakBonus + speedBonus;
    state.score += totalGain;

    const tags = [];
    if (charDef.scoreBonusMul && charDef.scoreBonusMul > 1) {
      tags.push(`⭐ สกิล +${Math.round((charDef.scoreBonusMul - 1) * 100)}%`);
    }
    if (speedBonus) tags.push("⚡ ตอบไว +25");
    if (streakBonus) tags.push(`🔥 Streak ${state.streak} +30`);

    feedbackEl.className = "mt-3.5 rounded-xl bg-green-100 p-3.5 text-left text-green-900";
    feedbackEl.innerHTML =
      `<strong>✓ ถูกต้อง! +${totalGain} คะแนน${tags.length ? ` (${tags.join(" • ")})` : ""}</strong>` +
      `<p class="mt-1 text-sm">${esc(q.explanation)}</p>`;
    playSound("correct");
  } else {
    state.wrong++;
    state.streak = 0;
    state.wrongList.push({
      topic: q.topic,
      prompt: q.prompt,
      correctText: q.choices[q.correctIndex],
      explanation: q.explanation
    });
    const isPractice = state.gameMode === "practice";
    if (!isPractice) {
      state.hearts = Math.max(0, Math.round((state.hearts - 0.2) * 10) / 10);
    }
    state.review.add(q.topic);
    feedbackEl.className = "mt-3.5 rounded-xl bg-red-100 p-3.5 text-left text-red-900";
    feedbackEl.innerHTML =
      `<strong>✕ ยังไม่ถูกต้อง${isPractice ? " (โหมดฝึกซ้อม: ไม่เสียหัวใจ)" : " · พลังชีวิต -0.2 ❤️"}</strong>` +
      `<p class="mt-1 text-sm">${esc(q.explanation)}</p>`;
    playSound("wrong");
    if (state.hearts <= 0) {
      gameOver();
      return;
    }
  }

  document.getElementById("continueQuestionBtn").classList.remove("hidden");
}

function continueQuestion() {
  document.activeElement?.blur?.();
  document.getElementById("questionModal").classList.add("hidden");
  if (state.hearts <= 0) {
    gameOver();
    return;
  }
  state.mode = "playing";
  loopStart();
}

function damage(kind = "trap") {
  if (state.mode !== "playing" || state.isRespawning) return;

  // Falling off the map MUST ALWAYS respawn the player even if currently invulnerable!
  if (kind === "fall") {
    if (player.inv <= 0 && state.gameMode !== "practice") {
      state.hearts = Math.max(0, Math.round((state.hearts - 0.3) * 10) / 10);
      if (state.hearts <= 0) {
        gameOver();
        return;
      }
    }
    respawnPlayer("fall");
    state.camera.x = Math.max(0, player.x - 280);
    return;
  }

  if (player.inv > 0) return;

  if (state.power.shield > 0) {
    state.power.shield = 0;
    player.inv = 1.6;
    player.vy = -260;
    spawnBurst(player.x + player.w / 2, player.y + player.h / 2, "#38bdf8", 20);
    addFloatText(player.x + player.w / 2, player.y - 12, "🛡️ โล่กันไว้ได้!", "#7dd3fc");
    showFeedback("🛡️ โล่ชีวภาพป้องกันการโจมตีไว้ได้!");
    playSound("shield");
    return;
  }

  if (state.gameMode !== "practice") {
    state.hearts = Math.max(0, Math.round((state.hearts - 0.3) * 10) / 10);
  }
  if (state.hearts <= 0) {
    gameOver();
    return;
  }

  // Knockback & brief invulnerability instead of harsh full teleport
  player.inv = 1.8;
  player.vy = -310;
  player.vx = -player.dir * 220;
  state.shake = 0.32;
  spawnBurst(player.x + player.w / 2, player.y + player.h / 2, "#ef5b5b", 14);
  addFloatText(player.x + player.w / 2, player.y - 12, "-0.3 ❤️", "#fda4af");
  showFeedback(kind === "enemy" ? "🦠 โดนเชื้อโรค! เหยียบจากด้านบนเพื่อกำจัด" : "⚠️ โดนกับดัก! -0.3 ❤️");
  playSound("wrong");
}

function finish() {
  state.mode = "transition";
  spawnBurst(currentLevel.finish, currentLevel.finishY - 68, "#c084fc", 28);
  playSound("portal");
  setTimeout(() => {
    if (state.level >= MAX_LEVELS - 1) {
      results();
      return;
    }
    state.level = Math.min(state.level + 1, MAX_LEVELS - 1);
    showLevelIntro();
  }, 550);
}

function gameOver() {
  if (state.mode === "over") return;
  state.mode = "over";
  stopMovement();
  stopQuizTimer();
  SoundFX.stopBGM();
  playSound("gameover");
  if (raf) {
    cancelAnimationFrame(raf);
    raf = null;
  }
  document.getElementById("questionModal").classList.add("hidden");
  document.getElementById("pauseModal").classList.add("hidden");
  document.getElementById("gameOverStats").innerHTML =
    `<strong>${esc(state.playerName)}</strong> (${esc(state.classroom)})<br>` +
    `คะแนน <strong>${state.score}</strong> • ตอบแล้ว ${state.answered}/${TOTAL_RUN_QUESTIONS} ข้อ (ถูก ${state.correct} • ผิด ${state.wrong})<br>` +
    `⚡ ATP: ${state.atpCollected} • 🦠 กำจัดเชื้อโรค: ${state.defeatedEnemies}`;
  GameFeatures.renderTopicAnalytics("gameOverAnalytics", state.topicStats);
  show("gameOverScreen");
  saveRound(false);
}

function sortLeaderboard(data) {
  return [...data]
    .filter(Boolean)
    .sort(
      (a, b) =>
        (Number(b.score) || 0) - (Number(a.score) || 0) ||
        (Number(b.accuracy_percent) || 0) - (Number(a.accuracy_percent) || 0) ||
        (Number(b.max_streak) || 0) - (Number(a.max_streak) || 0)
    );
}

function renderMiniLeaderboard(target, status = "") {
  const rows = sortLeaderboard(leaderboardData).slice(0, 10);
  const el = document.getElementById(target);
  if (!el) return;

  el.innerHTML =
    `<div class="bg-teal-600 px-4 py-3 font-extrabold text-white">ตารางอันดับลีก • Top 10</div>` +
    (status
      ? `<p class="border-b border-teal-100 bg-teal-50 px-4 py-2 text-sm font-semibold text-teal-800">${esc(status)}</p>`
      : "") +
    (rows.length
      ? rows
          .map(
            (r, i) =>
              `<div class="rank-row ${r.round_id === roundId ? "bg-yellow-100" : ""}">` +
              `<span class="rank-medal">${i + 1}</span>` +
              `<div><p class="font-extrabold">${esc(r.player_name || "นักผจญภัย")}` +
              `${r.round_id === roundId ? ' <span style="color:#ef5b5b">(รอบนี้)</span>' : ""}</p>` +
              `<p class="text-xs text-slate-500">${r.passed ? "ผ่าน" : "ยังไม่ผ่าน"} • ${Number(r.accuracy_percent) || 0}% • 🔥 ${Number(r.max_streak) || 0}</p></div>` +
              `<strong class="text-teal-700">${Number(r.score) || 0}</strong></div>`
          )
          .join("")
      : '<p class="p-6 text-center text-slate-500">ยังไม่มีอันดับ</p>');
}

async function saveRound(passed) {
  if (savedRoundId === roundId) return;
  savedRoundId = roundId;

  const accuracy = state.answered ? Math.round((state.correct / state.answered) * 100) : 0;
  const review = state.review.size ? [...state.review].join(" • ") : "ทำได้ดีมาก!";
  const record = {
    round_id: roundId || `round-${Date.now()}`,
    player_name: (state.playerName || "นักผจญภัย").trim() || "นักผจญภัย",
    score: Number(state.score) || 0,
    total_questions: TOTAL_RUN_QUESTIONS,
    correct_answers: Number(state.correct) || 0,
    wrong_answers: Number(state.wrong) || 0,
    accuracy_percent: accuracy,
    max_streak: Number(state.maxStreak) || 0,
    checkpoints: Number(state.level) || 0,
    passed: Boolean(passed),
    play_date: new Date().toISOString(),
    learning_result: passed ? "ผ่าน" : "ไม่ผ่าน",
    review_topics: review,
    classroom: state.classroom || "ทั่วไป",
    student_no: state.studentNo || "",
    game_mode: state.gameMode || "challenge",
    clear_time_sec: Math.round(state.runTimeSec * 10) / 10
  };

  roundId = record.round_id;
  const target = passed ? "resultLeaderboard" : "gameOverLeaderboard";
  const statusEl = document.getElementById(passed ? "saveStatus" : "gameOverSaveStatus");

  statusEl.textContent = "กำลังบันทึกคะแนนลง Google Sheet…";
  renderMiniLeaderboard(target, statusEl.textContent);

  const result = await LeaderboardStorage.save(record);
  leaderboardData = result.data;

  if (result.synced) {
    statusEl.textContent = "✓ บันทึกคะแนนลง Google Sheet เรียบร้อยแล้ว";
  } else if (result.configured) {
    statusEl.textContent = "⚠️ เชื่อมต่อ Google Sheet ไม่สำเร็จ (บันทึกไว้ในเครื่องแล้ว)";
  } else {
    statusEl.textContent = "✓ บันทึกอันดับลงเครื่องแล้ว";
  }

  renderMiniLeaderboard(target, statusEl.textContent);
  renderLeaderboard();
}

// ====================================================
// RENDERING: 4 ANATOMICAL BIOMES (3-LAYER PARALLAX)
// ====================================================
function drawBiomeBackground(now) {
  const l = currentLevel;
  const t = state.worldTime;
  const cam = state.camera.x;
  const th = getTheme();
  ctx.save();

  if (th.id !== "anatomy") {
    // Theme-specific 3-layer parallax 2D gameplay background for each subject!
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, l.sky[0]);
    sky.addColorStop(1, l.sky[1]);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // Layer 1 (Far): Subtle coordinate grid or planetary horizon glow
    ctx.save();
    ctx.strokeStyle = "rgba(255,255,255,0.14)";
    ctx.lineWidth = 1;
    const gridOff = -(cam * 0.12) % 60;
    for (let x = gridOff; x < W; x += 60) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    ctx.restore();

    // Layer 2 (Mid): Subject-authentic silhouettes & waves
    ctx.save();
    if (th.id === "trigonometry") {
      // Glowing sine/cosine curves & unit-circle rings
      for (let k = 0; k < 2; k++) {
        ctx.strokeStyle = k === 0 ? "rgba(255,255,255,0.38)" : "rgba(253,224,71,0.3)";
        ctx.lineWidth = 3;
        ctx.beginPath();
        for (let x = 0; x <= W; x += 18) {
          const y = H * (0.42 + k * 0.16) + Math.sin((x + cam * 0.25) * 0.015 + t * 1.4 + k * 1.5) * 44;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      for (let i = 0; i < 6; i++) {
        const cx = ((i * 260 - cam * 0.18) % (W + 260) + (W + 260)) % (W + 260) - 80;
        ctx.strokeStyle = "rgba(255,255,255,0.22)";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(cx, 150 + (i % 2) * 70, 44, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else if (th.id === "logic") {
      // Glowing circuit traces & truth-table tiles
      for (let i = 0; i < 7; i++) {
        const bx = ((i * 210 - cam * 0.2) % (W + 210) + (W + 210)) % (W + 210) - 60;
        const by = 110 + (i % 3) * 85;
        ctx.fillStyle = "rgba(255,255,255,0.14)";
        ctx.strokeStyle = "rgba(255,255,255,0.28)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(bx, by, 76, 46, 12);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "rgba(255,255,255,0.65)";
        ctx.font = '800 18px "Space Grotesk", sans-serif';
        ctx.textAlign = "center";
        ctx.fillText(["p → q", "p ∧ q", "p ∨ q", "¬p", "T ↔ T", "∀x", "∃x"][i % 7], bx + 38, by + 29);
      }
    } else if (th.id === "cell") {
      // Translucent cell membranes & floating organelles
      for (let i = 0; i < 8; i++) {
        const cx = ((i * 190 - cam * 0.22) % (W + 200) + (W + 200)) % (W + 200) - 60;
        const cy = 120 + (i % 3) * 95 + Math.sin(t + i) * 10;
        ctx.fillStyle = "rgba(255,255,255,0.15)";
        ctx.strokeStyle = "rgba(255,255,255,0.34)";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(cx, cy, 34 + (i % 3) * 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "rgba(16, 185, 129, 0.28)";
        ctx.beginPath();
        ctx.arc(cx + 6, cy - 4, 12, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (th.id === "earth") {
      // Layered mountain strata, ringed planets & seismic waves
      for (let i = 0; i < 5; i++) {
        const px = ((i * 290 - cam * 0.14) % (W + 290) + (W + 290)) % (W + 290) - 80;
        const py = 120 + (i % 2) * 65;
        ctx.fillStyle = "rgba(255, 255, 255, 0.2)";
        ctx.beginPath();
        ctx.arc(px, py, 26 + (i % 3) * 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgba(253, 224, 71, 0.35)";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.ellipse(px, py, 48, 12, -0.2, 0, Math.PI * 2);
        ctx.stroke();
      }
      // Rolling geological strata silhouettes
      ctx.fillStyle = "rgba(15, 23, 42, 0.16)";
      ctx.beginPath();
      ctx.moveTo(0, H);
      for (let x = 0; x <= W; x += 40) {
        const y = H - 120 - Math.sin((x + cam * 0.28) * 0.008) * 55;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fill();
    } else if (th.id === "foodlabel") {
      // Bright supermarket awnings & floating nutrition cards
      for (let i = 0; i < 6; i++) {
        const ax = ((i * 240 - cam * 0.2) % (W + 240) + (W + 240)) % (W + 240) - 60;
        const ay = 105 + (i % 2) * 85 + Math.sin(t * 1.2 + i) * 8;
        ctx.fillStyle = "rgba(255,255,255,0.22)";
        ctx.strokeStyle = "rgba(255,255,255,0.4)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(ax, ay, 82, 50, 14);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "rgba(15,23,42,0.55)";
        ctx.font = '800 13px "Prompt", sans-serif';
        ctx.textAlign = "center";
        ctx.fillText(["kcal", "Sugar", "Sodium", "%DV", "BBF", "EXP"][i % 6], ax + 41, ay + 30);
      }
    } else if (th.id === "auxverb") {
      // Grammar Library floating verb cards (BE / DO / HAVE / CAN / WILL / MUST)
      for (let i = 0; i < 6; i++) {
        const vx = ((i * 230 - cam * 0.2) % (W + 230) + (W + 230)) % (W + 230) - 60;
        const vy = 105 + (i % 3) * 78 + Math.sin(t * 1.1 + i) * 9;
        ctx.fillStyle = "rgba(255,255,255,0.2)";
        ctx.strokeStyle = "rgba(255,255,255,0.42)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(vx, vy, 86, 48, 12);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "rgba(15,23,42,0.65)";
        ctx.font = '800 14px "Space Grotesk", sans-serif';
        ctx.textAlign = "center";
        ctx.fillText(["BE + V-ing", "DO + V1", "HAVE + V3", "CAN + V1", "WILL", "MUST"][i % 6], vx + 43, vy + 29);
      }
    } else if (th.id === "politics") {
      // Civic plaza classical parliament domes, marble columns & floating democratic principle cards
      for (let i = 0; i < 6; i++) {
        const px = ((i * 235 - cam * 0.16) % (W + 235) + (W + 235)) % (W + 235) - 90;
        ctx.fillStyle = "rgba(255,255,255,0.16)";
        ctx.beginPath();
        ctx.arc(px + 48, H - 140, 42, Math.PI, 0);
        ctx.fill();
        ctx.fillRect(px + 4, H - 140, 88, 140);
        ctx.fillStyle = "rgba(255,255,255,0.28)";
        for (let col = 0; col < 4; col++) {
          ctx.fillRect(px + 14 + col * 20, H - 132, 8, 132);
        }
      }
      for (let i = 0; i < 6; i++) {
        const cx = ((i * 230 - cam * 0.22) % (W + 230) + (W + 230)) % (W + 230) - 60;
        const cy = 98 + (i % 3) * 74 + Math.sin(t * 1.05 + i) * 8;
        ctx.fillStyle = "rgba(255,255,255,0.2)";
        ctx.strokeStyle = "rgba(255,223,115,0.52)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(cx, cy, 98, 44, 12);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "rgba(18,49,91,0.72)";
        ctx.font = '800 13px "Prompt", sans-serif';
        ctx.textAlign = "center";
        ctx.fillText(["ประชาธิปไตย", "รัฐธรรมนูญ", "นิติธรรม", "เลือกตั้ง", "ถ่วงดุล", "สิทธิพลเมือง"][i % 6], cx + 49, cy + 27);
      }
    }
    ctx.restore();

    // Layer 3 (Near): Floating thematic symbols
    const syms = th.symbols || [th.orbEmoji, th.coinEmoji];
    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (let i = 0; i < 12; i++) {
      const fx = ((i * 175 - cam * 0.35 + t * 14) % (W + 120) + (W + 120)) % (W + 120) - 60;
      const fy = 80 + ((i * 73) % (H - 180)) + Math.sin(t * 1.4 + i) * 12;
      ctx.globalAlpha = 0.26;
      ctx.font = "22px serif";
      ctx.fillText(syms[i % syms.length], fx, fy);
    }
    ctx.restore();
    ctx.restore();
    return;
  }

  if (l.biome === "bone") {
    // --- LEVEL 1: BONE BRIDGE (Skeletal Cathedral & Sunlit Cavern) ---
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, "#38bdf8");
    sky.addColorStop(0.55, "#e0f2fe");
    sky.addColorStop(1, "#fef3c7");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // Sun & diagonal cathedral god-rays
    ctx.globalAlpha = 0.32;
    ctx.fillStyle = "#fffbeb";
    ctx.beginPath();
    ctx.arc(140, 78, 48, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.14;
    for (let i = 0; i < 4; i++) {
      const rx = 70 + i * 240 - ((cam * 0.05) % 240);
      ctx.beginPath();
      ctx.moveTo(rx, 0);
      ctx.lineTo(rx + 65, 0);
      ctx.lineTo(rx + 185, H);
      ctx.lineTo(rx + 95, H);
      ctx.closePath();
      ctx.fill();
    }

    // Layer 1 (Far 0.12x): Giant Ribcage Cathedral Arches
    ctx.globalAlpha = 0.36;
    ctx.strokeStyle = "#f8fafc";
    ctx.lineWidth = 22;
    for (let i = -1; i < 6; i++) {
      const x = i * 250 - ((cam * 0.12) % 250);
      ctx.beginPath();
      ctx.arc(x + 125, 470, 145, Math.PI * 1.04, Math.PI * 1.96);
      ctx.stroke();
    }

    // Layer 2 (Mid 0.26x): Bone Pillars & Vertebral Columns
    ctx.globalAlpha = 0.42;
    for (let i = -1; i < 7; i++) {
      const px = i * 210 - ((cam * 0.26) % 210);
      const topY = 250 + (i % 3) * 35;
      ctx.fillStyle = "#e2e8f0";
      ctx.beginPath();
      ctx.roundRect(px + 22, topY, 26, H - topY, 10);
      ctx.fill();
      // Epiphysis bone joint knobs at top
      ctx.fillStyle = "#f8fafc";
      ctx.beginPath();
      ctx.arc(px + 23, topY + 6, 13, 0, Math.PI * 2);
      ctx.arc(px + 47, topY + 6, 13, 0, Math.PI * 2);
      ctx.fill();
    }

    // Layer 3 (Near): Calcium crystal sparkles & marrow mist
    state.bgMotes.forEach((m) => {
      const mx = (m.x - cam * 0.18 + W * 10) % W;
      const my = (m.y - t * m.speed * 0.55 + H * 10) % H;
      ctx.globalAlpha = 0.55;
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(mx, my, m.r * 0.45, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (l.biome === "muscle") {
    // --- LEVEL 2: MUSCLE RUSH (Striated Fiber Canyon & Tendon Cables) ---
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, "#7f1d1d");
    sky.addColorStop(0.5, "#e11d48");
    sky.addColorStop(1, "#fdba74");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // Layer 1 (Far 0.14x): Sweeping Striated Muscle-Fiber Bundles
    for (let band = 0; band < 5; band++) {
      ctx.globalAlpha = 0.22 + band * 0.04;
      ctx.strokeStyle = band % 2 ? "#9f1239" : "#fb7185";
      ctx.lineWidth = 34;
      ctx.beginPath();
      const baseY = 95 + band * 95;
      for (let x = -40; x <= W + 40; x += 50) {
        const wy = baseY + Math.sin((x + cam * 0.14) * 0.011 + band + t * 1.1) * 24;
        if (x === -40) ctx.moveTo(x, wy);
        else ctx.lineTo(x, wy);
      }
      ctx.stroke();

      // Z-disc cross-striations on muscle bundles
      ctx.globalAlpha = 0.14;
      ctx.strokeStyle = "#fff1f2";
      ctx.lineWidth = 3;
      for (let sx = -20; sx <= W + 20; sx += 44) {
        const x = sx - ((cam * 0.14) % 44);
        const wy = baseY + Math.sin((x + cam * 0.14) * 0.011 + band + t * 1.1) * 24;
        ctx.beginPath();
        ctx.moveTo(x, wy - 14);
        ctx.lineTo(x, wy + 14);
        ctx.stroke();
      }
    }

    // Layer 2 (Mid 0.28x): Silvery-White Tendon Cables stretching diagonally
    ctx.globalAlpha = 0.28;
    ctx.strokeStyle = "#fef3c7";
    ctx.lineWidth = 9;
    for (let i = -1; i < 5; i++) {
      const tx = i * 320 - ((cam * 0.28) % 320);
      ctx.beginPath();
      ctx.moveTo(tx, 0);
      ctx.quadraticCurveTo(tx + 90, H * 0.45, tx + 210, H);
      ctx.stroke();
    }

    // Layer 3 (Near): Kinetic ATP Heat Sparks
    state.bgMotes.forEach((m) => {
      const mx = (m.x - cam * 0.24 + W * 10) % W;
      const my = (m.y - t * m.speed * 0.9 + H * 10) % H;
      ctx.globalAlpha = 0.6;
      ctx.fillStyle = "#fef08a";
      ctx.beginPath();
      ctx.arc(mx, my, m.r * 0.42, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (l.biome === "breath") {
    // --- LEVEL 3: BREATH VALLEY (Bronchial Trees & Breathing Alveoli) ---
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, "#0284c7");
    sky.addColorStop(0.55, "#67e8f9");
    sky.addColorStop(1, "#ecfeff");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // Layer 1 (Far 0.12x): Branching Bronchial Tree Silhouettes
    ctx.globalAlpha = 0.2;
    ctx.strokeStyle = "#0f766e";
    ctx.lineCap = "round";
    for (let i = -1; i < 5; i++) {
      const bx = i * 290 - ((cam * 0.12) % 290) + 120;
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(bx, H);
      ctx.lineTo(bx, 290);
      ctx.stroke();
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(bx, 310);
      ctx.lineTo(bx - 58, 225);
      ctx.moveTo(bx, 300);
      ctx.lineTo(bx + 62, 215);
      ctx.stroke();
    }

    // Layer 2 (Mid 0.24x): Breathing Grape-like Alveoli Clusters
    const breathScale = 1 + Math.sin(t * 1.4) * 0.08;
    for (let i = -1; i < 6; i++) {
      const cx = i * 240 - ((cam * 0.24) % 240) + 90;
      const cy = 370 + (i % 2) * 38;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(breathScale, breathScale);
      [
        [0, 0, 32],
        [-28, 12, 24],
        [28, 14, 26],
        [-14, -24, 22],
        [18, -22, 24]
      ].forEach(([ax, ay, ar]) => {
        ctx.globalAlpha = 0.24;
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(ax, ay, ar, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 0.35;
        ctx.strokeStyle = "#e0f2fe";
        ctx.lineWidth = 2;
        ctx.stroke();
      });
      ctx.restore();
    }

    // Layer 3 (Near): Rising Glossy O2 Bubbles & Wind Ribbons
    state.bgMotes.forEach((m) => {
      const mx = (m.x - cam * 0.18 + Math.sin(t * 1.4 + m.phase) * 16 + W * 10) % W;
      const my = (m.y - t * m.speed * 1.05 + H * 10) % H;
      const r = m.r * 1.75;
      ctx.globalAlpha = 0.26;
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(mx, my, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 0.5;
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(mx - r * 0.3, my - r * 0.3, r * 0.22, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.globalAlpha = 0.24;
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 5;
    for (let i = 0; i < 3; i++) {
      const y = 115 + i * 115;
      const shift = Math.sin(t * 1.2 + i) * 16;
      ctx.beginPath();
      ctx.moveTo(-20, y + shift);
      ctx.bezierCurveTo(260, y - 40, 620, y + 40, W + 20, y - shift);
      ctx.stroke();
    }
  } else if (l.biome === "neural") {
    // --- LEVEL 4: NEURAL NEXUS (Synaptic Web & Electric Axon Impulses) ---
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, "#0f172a");
    sky.addColorStop(0.5, "#1e1b4b");
    sky.addColorStop(1, "#0e7490");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // Layer 1 (Far 0.14x): Interconnected Synaptic Network Web
    const nodes = [];
    for (let i = 0; i < 12; i++) {
      const nx = ((i * 190 - cam * 0.14) % (W + 240) + (W + 240)) % (W + 240) - 120;
      const ny = 90 + ((i * 97) % 330) + Math.sin(t * 1.2 + i) * 14;
      nodes.push({ x: nx, y: ny });
    }
    ctx.strokeStyle = "rgba(99, 102, 241, 0.35)";
    ctx.lineWidth = 2;
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const dist = Math.hypot(nodes[i].x - nodes[j].x, nodes[i].y - nodes[j].y);
        if (dist < 240) {
          ctx.beginPath();
          ctx.moveTo(nodes[i].x, nodes[i].y);
          ctx.lineTo(nodes[j].x, nodes[j].y);
          ctx.stroke();
        }
      }
    }
    nodes.forEach((n, idx) => {
      const pulse = 5 + Math.sin(t * 3 + idx) * 2;
      ctx.fillStyle = "rgba(34, 211, 238, 0.25)";
      ctx.beginPath();
      ctx.arc(n.x, n.y, pulse + 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#67e8f9";
      ctx.beginPath();
      ctx.arc(n.x, n.y, pulse, 0, Math.PI * 2);
      ctx.fill();
    });

    // Layer 2 (Mid 0.28x): Glowing Myelin Axon Conduits with traveling impulses
    for (let lane = 0; lane < 3; lane++) {
      const ly = 160 + lane * 130;
      ctx.strokeStyle = "rgba(129, 140, 248, 0.25)";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(0, ly);
      ctx.lineTo(W, ly);
      ctx.stroke();
      const sparkX = ((t * (180 + lane * 45) + lane * 270 - cam * 0.28) % (W + 120) + (W + 120)) % (W + 120) - 60;
      ctx.fillStyle = "#fef08a";
      ctx.beginPath();
      ctx.arc(sparkX, ly, 6, 0, Math.PI * 2);
      ctx.fill();
    }

    // Layer 3 (Near): Electric Neurotransmitter Sparks
    state.bgMotes.forEach((m) => {
      const mx = (m.x - cam * 0.22 + W * 10) % W;
      const my = (m.y + Math.sin(t * 2.4 + m.phase) * 16 + H * 10) % H;
      ctx.globalAlpha = 0.65;
      ctx.fillStyle = "#22d3ee";
      ctx.beginPath();
      ctx.arc(mx, my, m.r * 0.35, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (l.biome === "blood") {
    // --- LEVEL 4: BLOOD CITADEL (Arterial Tunnel & Beating Heart) ---
    const beat = Math.pow(Math.max(0, Math.sin(t * 3.2)), 6);
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, "#24030d");
    sky.addColorStop(0.5, "#6b0b24");
    sky.addColorStop(1, "#9f1239");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // Subtle Lub-Dub Heartbeat Radial Glow + Distant Heart Silhouette
    const heartGlow = ctx.createRadialGradient(W * 0.5, H * 0.42, 20, W * 0.5, H * 0.42, 300 + beat * 55);
    heartGlow.addColorStop(0, `rgba(251, 113, 133, ${0.22 + beat * 0.16})`);
    heartGlow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = heartGlow;
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.translate(W * 0.52, H * 0.44);
    const hs = 1 + beat * 0.08;
    ctx.scale(hs, hs);
    ctx.globalAlpha = 0.14 + beat * 0.07;
    ctx.fillStyle = "#fb7185";
    ctx.beginPath();
    ctx.moveTo(0, 46);
    ctx.bezierCurveTo(-78, -6, -72, -74, -26, -74);
    ctx.bezierCurveTo(-6, -74, 0, -52, 0, -44);
    ctx.bezierCurveTo(0, -52, 6, -74, 26, -74);
    ctx.bezierCurveTo(72, -74, 78, -6, 0, 46);
    ctx.fill();
    ctx.restore();

    // Layer 1 (Far 0.16x): Curving Arterial Vessel Ceiling & Floor Ridges
    ctx.globalAlpha = 0.32;
    ctx.fillStyle = "#4c0519";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    for (let x = 0; x <= W; x += 60) {
      ctx.lineTo(x, 42 + Math.sin((x + cam * 0.16) * 0.012) * 18);
    }
    ctx.lineTo(W, 0);
    ctx.closePath();
    ctx.fill();

    // Layer 2 (Mid 0.28x): Flowing Red Blood Cells & White Blood Cells
    state.bgMotes.forEach((m, idx) => {
      const mx = (m.x - cam * 0.28 - t * m.speed * 1.4 + W * 20) % W;
      const my = m.y + Math.sin(t * 1.5 + m.phase) * 12;
      ctx.save();
      ctx.translate(mx, my);
      if (idx % 6 === 0) {
        // Glowing White Blood Cell (Leukocyte)
        ctx.globalAlpha = 0.34;
        ctx.fillStyle = "#e0f2fe";
        ctx.beginPath();
        ctx.arc(0, 0, m.r * 1.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#93c5fd";
        ctx.beginPath();
        ctx.arc(-2, -1, m.r * 0.65, 0, Math.PI * 2);
        ctx.arc(3, 2, m.r * 0.5, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Biconcave Red Blood Cell (Erythrocyte)
        ctx.rotate(Math.sin(t + m.phase) * 0.38);
        ctx.globalAlpha = 0.42;
        ctx.fillStyle = "#fb7185";
        ctx.beginPath();
        ctx.ellipse(0, 0, m.r * 2.1, m.r * 1.25, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#881337";
        ctx.beginPath();
        ctx.ellipse(0, 0, m.r * 0.9, m.r * 0.45, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    });
  }

  ctx.restore();
}

function drawPlatform(p) {
  const l = currentLevel;
  ctx.save();

  // Drop shadow
  ctx.fillStyle = "rgba(15, 23, 42, 0.22)";
  ctx.beginPath();
  ctx.roundRect(p.x + 4, p.y + 6, p.w, p.h, 10);
  ctx.fill();

  // Platform body
  ctx.fillStyle = l.platBody;
  ctx.beginPath();
  ctx.roundRect(p.x, p.y, p.w, p.h, 10);
  ctx.fill();

  // Top highlight cap
  ctx.fillStyle = l.platTop;
  ctx.beginPath();
  ctx.roundRect(p.x, p.y, p.w, 11, [10, 10, 3, 3]);
  ctx.fill();

  // Biome-specific platform accent
  if (l.biome === "bone") {
    ctx.fillStyle = "#f8fafc";
    ctx.beginPath();
    ctx.arc(p.x + 8, p.y + p.h / 2, 7, 0, Math.PI * 2);
    ctx.arc(p.x + p.w - 8, p.y + p.h / 2, 7, 0, Math.PI * 2);
    ctx.fill();
  } else if (p.moveX || p.moveY) {
    // Moving platform chevron indicator
    ctx.fillStyle = "rgba(255,255,255,0.65)";
    ctx.font = "bold 11px DM Sans";
    ctx.textAlign = "center";
    ctx.fillText(p.moveX ? "◀ ▶" : "▲ ▼", p.x + p.w / 2, p.y + 23);
  }

  ctx.strokeStyle = l.platBorder;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(p.x, p.y, p.w, p.h, 10);
  ctx.stroke();

  ctx.restore();
}

function drawPlayer(now) {
  const p = player;

  // Dash afterimages
  state.afterimages.forEach((a) => {
    ctx.save();
    ctx.globalAlpha = a.life * 0.55;
    ctx.translate(a.x + p.w / 2, a.y);
    ctx.scale(a.dir, 1);
    ctx.fillStyle = "#38bdf8";
    ctx.beginPath();
    ctx.roundRect(-14, 24, 28, 26, 8);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, 16, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  ctx.save();
  ctx.translate(p.x + p.w / 2, p.y + p.h);
  ctx.scale(p.dir * p.scaleX, p.scaleY);
  ctx.translate(0, -p.h);
  ctx.globalAlpha = p.inv > 0 && Math.floor(p.inv * 14) % 2 ? 0.42 : 1;

  drawCharacterSprite(ctx, state.character, state.hat, {
    now,
    walkPhase: p.walkPhase,
    speedX: p.vx,
    shielded: state.power.shield > 0
  });

  // Double-jump sparkles
  if (p.jumpCount === 2 && !p.onGround) {
    ctx.globalAlpha = 0.85;
    ctx.fillStyle = "#fde047";
    ctx.font = "17px serif";
    ctx.textAlign = "center";
    ctx.fillText("✦", -22, 56);
    ctx.fillText("✦", 22, 56);
  }

  ctx.restore();
}

function drawHUD(now) {
  const collected = state.bioOrbs.filter((o) => o.taken).length;
  const charDef = CHARACTERS[state.character];
  const dashReady = player.dashCooldown <= 0;
  const dashRatio = dashReady ? 1 : 1 - player.dashCooldown / charDef.dashCooldown;

  // Sleek dark-glass HUD bar
  ctx.save();
  ctx.fillStyle = "rgba(15, 32, 52, 0.78)";
  ctx.beginPath();
  ctx.roundRect(14, 12, 575, 46, 15);
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 255, 255, 0.2)";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Hearts visual + number
  ctx.font = 'bold 14px "Prompt", "Kanit", sans-serif';
  ctx.fillStyle = "#fda4af";
  ctx.fillText(`❤️ ${state.hearts.toFixed(1)}`, 26, 40);

  // Score
  ctx.fillStyle = "#fde047";
  ctx.fillText(`⭐ ${state.score}`, 102, 40);

  // Level Bio-Orbs
  ctx.fillStyle = "#5eead4";
  ctx.fillText(`${getTheme().orbEmoji} ${collected}/${state.bioOrbs.length}`, 196, 40);

  // Streak
  ctx.fillStyle = state.streak >= 3 ? "#fb923c" : "#e2e8f0";
  ctx.fillText(`🔥 ${state.streak}`, 272, 40);

  // Dash cooldown pill
  ctx.fillStyle = "rgba(255,255,255,0.14)";
  ctx.beginPath();
  ctx.roundRect(334, 24, 92, 22, 11);
  ctx.fill();
  ctx.fillStyle = dashReady ? "#38bdf8" : "#64748b";
  ctx.beginPath();
  ctx.roundRect(334, 24, 92 * Math.max(0, Math.min(1, dashRatio)), 22, 11);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.font = 'bold 11px "Prompt", "Kanit", sans-serif';
  ctx.textAlign = "center";
  ctx.fillText(dashReady ? "⚡ DASH พร้อม" : "⚡ กำลังชาร์จ", 380, 39);

  // Shield indicator
  ctx.textAlign = "left";
  ctx.font = 'bold 13px "Prompt", "Kanit", sans-serif';
  ctx.fillStyle = state.power.shield > 0 ? "#7dd3fc" : "rgba(255,255,255,0.35)";
  ctx.fillText(state.power.shield > 0 ? "🛡️ มีโล่" : "🛡️ ไม่มีโล่", 438, 40);

  // Total Q counter
  ctx.fillStyle = "#cbd5e1";
  ctx.fillText(`(${state.answered}/${TOTAL_RUN_QUESTIONS})`, 520, 40);

  // Mini Progress Bar on right side of HUD
  const pct = Math.min(1, Math.max(0, player.x / currentLevel.finish));
  ctx.fillStyle = "rgba(15, 32, 52, 0.55)";
  ctx.beginPath();
  ctx.roundRect(606, 26, 232, 14, 7);
  ctx.fill();
  ctx.fillStyle = "#2dd4bf";
  ctx.beginPath();
  ctx.roundRect(606, 26, Math.max(12, 232 * pct), 14, 7);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(606 + 232 * pct, 33, 6, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();

  const statusEl = document.getElementById("worldStatus");
  if (statusEl) {
    const modeTag =
      state.gameMode === "practice"
        ? "📘 ฝึกซ้อม"
        : state.gameMode === "speedrun"
          ? `⏱️ ${state.runTimeSec.toFixed(1)}s`
          : `🌐 ${state.renderMode.toUpperCase()}`;
    statusEl.textContent = `${currentLevel.name} • ${Math.round(pct * 100)}% • ${modeTag}`;
  }

  // Boss HP Bar when Boss is alive on Level 4
  if (state.boss && state.boss.alive) {
    ctx.save();
    ctx.fillStyle = "rgba(15, 23, 42, 0.84)";
    ctx.beginPath();
    ctx.roundRect(W / 2 - 150, 68, 300, 32, 12);
    ctx.fill();
    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = "#e11d48";
    ctx.beginPath();
    ctx.roundRect(W / 2 - 138, 84, 276 * (state.boss.hp / state.boss.maxHp), 10, 5);
    ctx.fill();
    ctx.fillStyle = "#fef08a";
    ctx.font = 'bold 11px "Prompt", sans-serif';
    ctx.textAlign = "center";
    ctx.fillText(`👑 BOSS เชื้อโรคยักษ์ (HP ${state.boss.hp}/${state.boss.maxHp}) — เหยียบหัวเพื่อโจมตี!`, W / 2, 81);
    ctx.restore();
  }
}

function draw(now) {
  if (!currentLevel) return;

  ctx.setTransform(canvasDpr, 0, 0, canvasDpr, 0, 0);

  if (state.renderMode === "3d" && Renderer3D.isAvailable()) {
    Renderer3D.render(now, state, player, currentLevel);
    ctx.clearRect(0, 0, W, H);
    // Draw floating world texts projected on 2D overlay + crisp HUD
    ctx.save();
    ctx.translate(-state.camera.x, 0);
    state.floatTexts.forEach((f) => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, f.life);
      ctx.font = '800 15px "Prompt", "Kanit", sans-serif';
      ctx.textAlign = "center";
      ctx.strokeStyle = "rgba(15, 23, 42, 0.9)";
      ctx.lineWidth = 4;
      ctx.strokeText(f.text, f.x, f.y);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
      ctx.restore();
    });
    ctx.restore();
    drawHUD(now);
    return;
  }

  ctx.save();
  if (state.shake > 0 && !prefersReducedMotion) {
    const mag = state.shake * 11;
    ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
  }

  drawBiomeBackground(now);

  // World Space
  ctx.save();
  ctx.translate(-state.camera.x, 0);

  // Platforms
  currentLevel.platforms.forEach(drawPlatform);

  // Tendon Bounce Springs
  state.springs.forEach((s) => {
    const h = s.h * (1 - s.compress * 0.45);
    const y = s.y + (s.h - h);
    ctx.save();
    ctx.fillStyle = "#f59e0b";
    ctx.beginPath();
    ctx.roundRect(s.x, y, s.w, h, 6);
    ctx.fill();
    ctx.fillStyle = "#fef08a";
    ctx.fillRect(s.x + 4, y + 2, s.w - 8, 4);
    ctx.restore();
  });

  // Checkpoints
  state.checkpoints.forEach((cp) => {
    ctx.save();
    ctx.strokeStyle = cp.active ? "#10b981" : "#64748b";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cp.x, cp.y + 54);
    ctx.lineTo(cp.x, cp.y - 8);
    ctx.stroke();

    ctx.fillStyle = cp.active ? "#34d399" : "#94a3b8";
    ctx.beginPath();
    ctx.moveTo(cp.x, cp.y - 8);
    ctx.lineTo(cp.x + 32, cp.y + 3);
    ctx.lineTo(cp.x, cp.y + 14);
    ctx.fill();

    if (cp.active) {
      ctx.globalAlpha = 0.25 + 0.15 * Math.sin(now / 180);
      ctx.fillStyle = "#34d399";
      ctx.beginPath();
      ctx.arc(cp.x, cp.y + 22, 24, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  });

  // Small Theme Orbs (+15)
  const th = getTheme();
  state.atps.forEach((a) => {
    if (a.taken) return;
    const bob = Math.sin(now / 220 + a.phase) * 4;
    ctx.save();
    ctx.translate(a.x, a.y + bob);
    ctx.fillStyle = th.coinColor + "48";
    ctx.beginPath();
    ctx.arc(0, 0, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = th.coinColor;
    ctx.beginPath();
    ctx.arc(0, 0, 9.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 12px serif";
    ctx.textAlign = "center";
    ctx.fillText(th.coinEmoji, 0, 4.5);
    ctx.restore();
  });

  // Bonus Theme Crystals (+40)
  state.bonusCrystals.forEach((b) => {
    if (b.taken) return;
    const bob = Math.sin(now / 200 + b.phase) * 5;
    ctx.save();
    ctx.translate(b.x, b.y + bob);
    ctx.globalAlpha = 0.28 + 0.16 * Math.sin(now / 150 + b.phase);
    ctx.fillStyle = th.bonusColor;
    ctx.beginPath();
    ctx.arc(0, 0, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.font = "24px serif";
    ctx.textAlign = "center";
    ctx.fillText(th.bonusEmoji, 0, 8);
    ctx.fillStyle = "#6ee7b7";
    ctx.font = 'bold 10px "Prompt", sans-serif';
    ctx.fillText("+40", 0, -14);
    ctx.restore();
  });

  // Penalty Theme Hazard Orbs (-25)
  state.toxinOrbs.forEach((tx) => {
    if (tx.taken) return;
    const bob = Math.sin(now / 240 + tx.phase) * 3.5;
    ctx.save();
    ctx.translate(tx.x, tx.y + bob);
    ctx.globalAlpha = 0.26 + 0.18 * Math.sin(now / 140 + tx.phase);
    ctx.fillStyle = th.hazardColor;
    ctx.beginPath();
    ctx.arc(0, 0, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = "#fca5a5";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 14, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#450a0a";
    ctx.beginPath();
    ctx.arc(0, 0, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = "18px serif";
    ctx.textAlign = "center";
    ctx.fillText(th.hazardEmoji, 0, 6);
    ctx.fillStyle = "#fca5a5";
    ctx.font = 'bold 10px "Prompt", sans-serif';
    ctx.fillText("-25", 0, -16);
    ctx.restore();
  });

  // Question Orbs (Quiz Triggers)
  state.bioOrbs.forEach((orb, idx) => {
    if (orb.taken) return;
    const bob = Math.sin(now / 250 + idx) * 5;
    ctx.save();
    ctx.translate(orb.x, orb.y + bob);

    // Outer pulsing halo
    ctx.globalAlpha = 0.25 + 0.15 * Math.sin(now / 180 + idx);
    ctx.fillStyle = th.orbColor;
    ctx.beginPath();
    ctx.arc(0, 0, 26, 0, Math.PI * 2);
    ctx.fill();

    // Inner glowing orb
    ctx.globalAlpha = 1;
    const orbGrad = ctx.createRadialGradient(-4, -4, 3, 0, 0, 18);
    orbGrad.addColorStop(0, "#ffffff");
    orbGrad.addColorStop(0.45, th.orbColor);
    orbGrad.addColorStop(1, th.orbDark || "#0f766e");
    ctx.fillStyle = orbGrad;
    ctx.beginPath();
    ctx.arc(0, 0, 18, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.fillStyle = "#0f293c";
    ctx.font = "bold 18px DM Sans";
    ctx.textAlign = "center";
    ctx.fillText("?", 0, 6);
    ctx.restore();
  });

  // Traps (Spikes)
  state.traps.forEach((t) => {
    ctx.save();
    ctx.fillStyle = "#e11d48";
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(t.x + i * 10, t.y);
      ctx.lineTo(t.x + 5 + i * 10, t.y - t.h);
      ctx.lineTo(t.x + 10 + i * 10, t.y);
      ctx.fill();
    }
    ctx.restore();
  });

  // Patrolling Microbe Enemies
  state.enemies.forEach((e) => {
    if (!e.alive) return;
    const bob = Math.sin(e.bobPhase) * 2.5;
    ctx.save();
    ctx.translate(e.x + e.w / 2, e.y + e.h / 2 + bob);

    // Spiky virus rim
    ctx.strokeStyle = "#7e22ce";
    ctx.lineWidth = 3;
    for (let i = 0; i < 8; i++) {
      const a = (Math.PI * 2 * i) / 8 + state.worldTime * 1.4;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 11, Math.sin(a) * 11);
      ctx.lineTo(Math.cos(a) * 18, Math.sin(a) * 18);
      ctx.stroke();
    }

    // Body
    ctx.fillStyle = "#9333ea";
    ctx.beginPath();
    ctx.arc(0, 0, 13, 0, Math.PI * 2);
    ctx.fill();

    // Angry eyes
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(-4.5, -2, 3.2, 0, Math.PI * 2);
    ctx.arc(4.5, -2, 3.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.arc(-4.5 + e.dir, -2, 1.5, 0, Math.PI * 2);
    ctx.arc(4.5 + e.dir, -2, 1.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  });

  // Mini-Boss rendering in 2D mode
  if (state.boss && state.boss.alive) {
    const b = state.boss;
    const bob = Math.sin(now / 160) * 4;
    ctx.save();
    ctx.translate(b.x + b.w / 2, b.y + b.h / 2 + bob);
    ctx.globalAlpha = b.hurtTimer > 0 && Math.floor(now / 70) % 2 ? 0.5 : 1;
    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = 5;
    for (let i = 0; i < 10; i++) {
      const a = (Math.PI * 2 * i) / 10 + state.worldTime * 1.5;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 28, Math.sin(a) * 28);
      ctx.lineTo(Math.cos(a) * 44, Math.sin(a) * 44);
      ctx.stroke();
    }
    ctx.fillStyle = "#be123c";
    ctx.beginPath();
    ctx.arc(0, 0, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fef08a";
    ctx.beginPath();
    ctx.arc(-11, -5, 6.5, 0, Math.PI * 2);
    ctx.arc(11, -5, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.arc(-11 + b.dir * 2, -5, 3, 0, Math.PI * 2);
    ctx.arc(11 + b.dir * 2, -5, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = "28px serif";
    ctx.textAlign = "center";
    ctx.fillText("👑", 0, -34);
    ctx.restore();
  }

  // Heart Pickup
  if (state.heartPickup && !state.heartPickup.taken) {
    const bob = Math.sin(now / 190) * 4;
    ctx.save();
    ctx.font = "28px serif";
    ctx.textAlign = "center";
    ctx.fillText("❤️", state.heartPickup.x, state.heartPickup.y + bob);
    ctx.restore();
  }

  // Shield Pickup
  if (state.shieldPickup && !state.shieldPickup.taken) {
    const bob = Math.sin(now / 210 + 1) * 5;
    ctx.save();
    ctx.globalAlpha = 0.28 + 0.14 * Math.sin(now / 180);
    ctx.fillStyle = "#38bdf8";
    ctx.beginPath();
    ctx.arc(state.shieldPickup.x, state.shieldPickup.y - 10 + bob, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.font = "28px serif";
    ctx.textAlign = "center";
    ctx.fillText("🛡️", state.shieldPickup.x, state.shieldPickup.y + bob);
    ctx.restore();
  }

  // Finish Portal
  const portalX = currentLevel.finish;
  const portalY = currentLevel.finishY - 68;
  const portalReady = state.bioOrbs.every((o) => o.taken);
  ctx.save();
  if (portalReady) {
    ctx.globalAlpha = 0.35 + 0.2 * Math.sin(now / 150);
    ctx.fillStyle = "#a855f7";
    ctx.beginPath();
    ctx.ellipse(portalX, portalY, 36, 74, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.strokeStyle = portalReady ? "#c084fc" : "#64748b";
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.ellipse(portalX, portalY, 26, 66, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.font = 'bold 13px "Prompt", "Kanit", sans-serif';
  ctx.textAlign = "center";
  ctx.fillStyle = portalReady ? "#fef08a" : "#ffffff";
  ctx.fillText(portalReady ? "✨ เข้า Portal ผ่านด่าน!" : "🔒 เก็บ Bio-Orb ให้ครบ", portalX, portalY - 78);
  ctx.restore();

  // Burst particles
  state.bursts.forEach((b) => {
    ctx.save();
    ctx.globalAlpha = Math.max(0, b.life);
    ctx.fillStyle = b.color;
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  drawPlayer(now);

  // Floating World Texts
  state.floatTexts.forEach((f) => {
    ctx.save();
    ctx.globalAlpha = Math.max(0, f.life);
    ctx.font = '800 15px "Prompt", "Kanit", sans-serif';
    ctx.textAlign = "center";
    ctx.strokeStyle = "rgba(15, 23, 42, 0.85)";
    ctx.lineWidth = 4;
    ctx.strokeText(f.text, f.x, f.y);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y);
    ctx.restore();
  });

  ctx.restore();

  drawHUD(now);
  ctx.restore();
}

function results() {
  state.mode = "result";
  SoundFX.stopBGM();
  playSound("victory");

  GameFeatures.unlockAchievement("first_win", state.muted);
  if (state.correct >= TOTAL_RUN_QUESTIONS && state.wrong === 0) {
    GameFeatures.unlockAchievement("perfect_brain", state.muted);
  }
  if (state.hearts >= state.maxHealth && state.gameMode !== "practice") {
    GameFeatures.unlockAchievement("untouchable", state.muted);
  }
  if (state.gameMode === "speedrun" && state.runTimeSec <= 180) {
    GameFeatures.unlockAchievement("speedrunner", state.muted);
  }

  show("resultScreen");

  const accuracy = state.answered ? Math.round((state.correct / state.answered) * 100) : 0;
  const review = state.review.size
    ? [...state.review].join(" • ")
    : "ทำได้ดีมาก! คุณตอบถูกครบทุกหัวข้อเลย 🎉";

  document.getElementById("reviewTopics").textContent = review;
  document.getElementById("resultStats").innerHTML = [
    ["คะแนนรวม", state.score],
    ["ความแม่นยำ", accuracy + "%"],
    ["เวลาที่ใช้", `${state.runTimeSec.toFixed(1)}s`],
    ["Streak สูงสุด", "🔥 " + state.maxStreak]
  ]
    .map(
      (x) =>
        `<div class="rounded-xl bg-teal-50 p-4"><p class="text-xs font-bold text-teal-700">${x[0]}</p><p class="mt-1 text-xl font-extrabold text-slate-900">${x[1]}</p></div>`
    )
    .join("");

  GameFeatures.renderTopicAnalytics("resultAnalytics", state.topicStats);
  saveRound(true);
}

function renderLeaderboard() {
  const list = document.getElementById("leaderboardList");
  const empty = document.getElementById("leaderboardEmpty");
  const rows = sortLeaderboard(leaderboardData).slice(0, 10);

  list.replaceChildren();
  empty.classList.toggle("hidden", rows.length > 0);

  if (!rows.length) {
    empty.textContent = "ยังไม่มีผลการแข่งขัน เริ่มเป็นคนแรกบนตารางอันดับเลย!";
    return;
  }

  rows.forEach((r, i) => {
    const el = document.createElement("div");
    el.className = "rank-row";
    el.innerHTML =
      `<span class="rank-medal">${i + 1}</span>` +
      `<div><p class="font-extrabold">${esc(r.player_name || "นักผจญภัย")}</p>` +
      `<p class="text-xs text-slate-500">ความแม่นยำ ${r.accuracy_percent || 0}% • 🔥 ${r.max_streak || 0}</p></div>` +
      `<strong class="text-teal-700">${r.score || 0}</strong>`;
    list.appendChild(el);
  });
}

async function openLeaderboard() {
  leaderboardData = LeaderboardStorage.load();
  document.getElementById("clearConfirmBox").classList.add("hidden");
  renderLeaderboard();
  show("leaderboardScreen");

  const remote = await LeaderboardStorage.fetchRemote();
  if (remote.isOk) {
    leaderboardData = remote.data;
    renderLeaderboard();
  }
}

function applySavedProfile() {
  const saved = LeaderboardStorage.loadProfile();
  if (saved) {
    if (saved.playerName) document.getElementById("playerName").value = saved.playerName;
    if (saved.classroom) {
      state.classroom = saved.classroom;
      const sel = document.getElementById("classroomSelect");
      if (sel) sel.value = saved.classroom;
    }
    if (saved.studentNo) {
      state.studentNo = saved.studentNo;
      const sno = document.getElementById("studentNo");
      if (sno) sno.value = saved.studentNo;
    }
    if (saved.renderMode) state.renderMode = saved.renderMode;
    if (saved.character && CHARACTERS[saved.character]) {
      state.character = saved.character;
      document.querySelectorAll("[data-character]").forEach((btn) => {
        const on = btn.dataset.character === state.character;
        btn.classList.toggle("selected", on);
        btn.setAttribute("aria-pressed", on);
      });
    }
    if (saved.hat) {
      state.hat = saved.hat;
    }
  }
  renderHatChoices(true);
  updatePreview();
}

// Event Listeners
document.querySelectorAll("[data-character]").forEach((btn) => {
  btn.onclick = () => {
    state.character = btn.dataset.character;
    document.querySelectorAll("[data-character]").forEach((x) => {
      const on = x === btn;
      x.classList.toggle("selected", on);
      x.setAttribute("aria-pressed", on);
    });
    renderHatChoices(false);
    updatePreview();
  };
});

document.getElementById("playerName").addEventListener("input", updatePreview);

document.getElementById("startForm").onsubmit = (e) => {
  e.preventDefault();
  const name = document.getElementById("playerName").value.trim();
  if (!name) {
    document.getElementById("nameError").textContent = "กรุณากรอกชื่อผู้เล่นก่อนเริ่มการผจญภัย";
    return;
  }
  state.playerName = name;
  state.classroom = document.getElementById("classroomSelect")?.value || "ทั่วไป";
  state.studentNo = document.getElementById("studentNo")?.value.trim() || "";
  LeaderboardStorage.saveProfile({
    playerName: state.playerName,
    classroom: state.classroom,
    studentNo: state.studentNo,
    renderMode: state.renderMode,
    character: state.character,
    hat: state.hat
  });
  roundId = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  savedRoundId = "";
  document.getElementById("nameError").textContent = "";
  resetGame();
  showLevelIntro();
};

document.getElementById("startLevelBtn").onclick = initLevel;
document.getElementById("continueQuestionBtn").onclick = continueQuestion;
document.getElementById("tryAgainBtn").onclick = resetGame;
document.getElementById("playAgainBtn").onclick = resetGame;
document.getElementById("openLeaderboardBtn").onclick = openLeaderboard;
document.getElementById("resultLeaderboardBtn").onclick = openLeaderboard;
document.getElementById("backHomeBtn").onclick = () => {
  show("startScreen");
  startPreviewLoop();
};

document.getElementById("exportCsvBtn").onclick = () => {
  const rows = sortLeaderboard(LeaderboardStorage.load());
  if (!rows.length) return;
  LeaderboardStorage.exportCSV(rows);
};

document.getElementById("clearLeaderboardBtn").onclick = () => {
  if (!leaderboardData.length) return;
  document.getElementById("clearConfirmBox").classList.remove("hidden");
};

document.getElementById("cancelClearBtn").onclick = () => {
  document.getElementById("clearConfirmBox").classList.add("hidden");
};

document.getElementById("confirmClearBtn").onclick = () => {
  const result = LeaderboardStorage.clear();
  leaderboardData = result.data;
  document.getElementById("clearConfirmBox").classList.add("hidden");
  renderLeaderboard();
};

document.getElementById("pauseBtn").onclick = () => {
  if (state.mode === "playing") {
    stopMovement();
    state.mode = "paused";
    document.getElementById("pauseModal").classList.remove("hidden");
  }
};

document.getElementById("resumeBtn").onclick = () => {
  document.getElementById("pauseModal").classList.add("hidden");
  state.mode = "playing";
  loopStart();
};

document.getElementById("restartBtn").onclick = resetGame;

document.getElementById("soundBtn").onclick = () => {
  state.muted = !state.muted;
  document.getElementById("soundBtn").textContent = state.muted ? "🔇" : "🔊";
};

document.getElementById("touchToggleBtn").onclick = toggleTouchControls;
document.getElementById("fullscreenBtn").onclick = toggleFullscreen;

window.addEventListener("pointerdown", (e) => {
  if (e.pointerType === "touch" && !document.body.classList.contains("hide-touch")) {
    document.body.classList.add("show-touch");
  }
});

window.addEventListener("resize", resizeCanvasHiDPI);
window.addEventListener("orientationchange", () => {
  setTimeout(resizeCanvasHiDPI, 120);
});

// Touch controls
["left", "right"].forEach((dir) => {
  const el = document.getElementById(dir + "Btn");
  el.addEventListener(
    "pointerdown",
    (e) => {
      e.preventDefault();
      el.setPointerCapture?.(e.pointerId);
      touch[dir] = true;
    },
    { passive: false }
  );
  ["pointerup", "pointercancel", "pointerleave", "lostpointercapture"].forEach((ev) => {
    el.addEventListener(ev, (e) => {
      touch[dir] = false;
      if (ev !== "lostpointercapture" && el.hasPointerCapture?.(e.pointerId)) {
        el.releasePointerCapture(e.pointerId);
      }
    });
  });
});

document.getElementById("jumpBtn").onpointerdown = (e) => {
  e.preventDefault();
  jump();
};

document.getElementById("dashBtn").onpointerdown = (e) => {
  e.preventDefault();
  dash();
};

// Keyboard controls (uses physical e.code so A/W/S/D works on BOTH Thai & English keyboards!)
window.addEventListener("keydown", (e) => {
  const tag = document.activeElement?.tagName;
  const typingInField = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
  const code = e.code;

  if (state.mode === "intro" && !typingInField && (code === "Enter" || code === "Space")) {
    e.preventDefault();
    initLevel();
    return;
  }

  if (state.mode === "question") {
    const codeMap = {
      Digit1: 0,
      Digit2: 1,
      Digit3: 2,
      Digit4: 3,
      Numpad1: 0,
      Numpad2: 1,
      Numpad3: 2,
      Numpad4: 3,
      KeyA: 0,
      KeyB: 1,
      KeyC: 2,
      KeyD: 3
    };
    if (!state.questionAnswered && code in codeMap) {
      e.preventDefault();
      answer(codeMap[code]);
    } else if (state.questionAnswered && (code === "Enter" || code === "Space")) {
      e.preventDefault();
      continueQuestion();
    }
    return;
  }

  if (typingInField) return;

  if (code === "ArrowLeft" || code === "KeyA") {
    if (state.mode === "playing") e.preventDefault();
    keys.left = true;
  }
  if (code === "ArrowRight" || code === "KeyD") {
    if (state.mode === "playing") e.preventDefault();
    keys.right = true;
  }
  if (code === "Space" || code === "ArrowUp" || code === "KeyW") {
    if (state.mode === "playing") {
      e.preventDefault();
      if (!e.repeat) jump();
    }
  }
  if (code === "ArrowDown" || code === "KeyS") {
    if (state.mode === "playing" && player && !player.onGround && player.vy < 460) {
      e.preventDefault();
      player.vy = 460;
    }
  }
  if ((code === "ShiftLeft" || code === "ShiftRight") && state.mode === "playing" && !e.repeat) {
    e.preventDefault();
    dash();
  }
  if (code === "Escape" && state.mode === "playing") {
    document.getElementById("pauseBtn").click();
  }
});

window.addEventListener("keyup", (e) => {
  const code = e.code;
  if (code === "ArrowLeft" || code === "KeyA") keys.left = false;
  if (code === "ArrowRight" || code === "KeyD") keys.right = false;
});

window.addEventListener("blur", stopMovement);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) stopMovement();
});

document.querySelectorAll("[data-mode]").forEach((btn) => {
  btn.onclick = () => {
    state.gameMode = btn.dataset.mode;
    document.querySelectorAll("[data-mode]").forEach((x) => x.classList.toggle("selected", x === btn));
  };
});

document.querySelectorAll("[data-render]").forEach((btn) => {
  btn.onclick = () => setRenderMode(btn.dataset.render);
});

document.getElementById("renderToggleBtn").onclick = () => {
  setRenderMode(state.renderMode === "3d" ? "2d" : "3d");
  showFeedback(state.renderMode === "3d" ? "🌐 สลับเป็นโหมด 3D สมจริง!" : "🎨 สลับเป็นโหมด 2D สมจริง!");
};

document.getElementById("bgmBtn").onclick = () => {
  state.bgmMuted = !state.bgmMuted;
  SoundFX.setBGMMuted(state.bgmMuted);
  document.getElementById("bgmBtn").textContent = state.bgmMuted ? "🔇" : "🎵";
};

// Modals: Guide, Codex, Achievements, Wrong Review, Teacher Dashboard
["openGuideBtn", "pauseGuideBtn"].forEach((id) => {
  const el = document.getElementById(id);
  if (el) {
    el.onclick = () => document.getElementById("guideModal").classList.remove("hidden");
  }
});
document.getElementById("closeGuideBtn").onclick = () =>
  document.getElementById("guideModal").classList.add("hidden");

document.getElementById("openCodexBtn").onclick = () => {
  GameFeatures.renderCodexModal();
  document.getElementById("codexModal").classList.remove("hidden");
};
document.getElementById("closeCodexBtn").onclick = () =>
  document.getElementById("codexModal").classList.add("hidden");

document.getElementById("openAchievementsBtn").onclick = () => {
  GameFeatures.renderAchievementsModal();
  document.getElementById("achievementsModal").classList.remove("hidden");
};
document.getElementById("closeAchievementsBtn").onclick = () =>
  document.getElementById("achievementsModal").classList.add("hidden");

["resultWrongBtn", "gameOverWrongBtn"].forEach((id) => {
  const el = document.getElementById(id);
  if (el) {
    el.onclick = () => {
      GameFeatures.renderWrongReviewModal(state.wrongList);
      document.getElementById("wrongReviewModal").classList.remove("hidden");
    };
  }
});
document.getElementById("closeWrongReviewBtn").onclick = () =>
  document.getElementById("wrongReviewModal").classList.add("hidden");

document.getElementById("openTeacherBtn").onclick = () => {
  document.getElementById("teacherModal").classList.remove("hidden");
  GameFeatures.loadTeacherDashboard();
};
document.getElementById("closeTeacherBtn").onclick = () =>
  document.getElementById("teacherModal").classList.add("hidden");
document.getElementById("teacherRefreshBtn").onclick = () => GameFeatures.loadTeacherDashboard();
document.getElementById("teacherClassFilter").onchange = () =>
  GameFeatures.renderTeacherDashboardView();

// Initialize + Load extra teacher questions from Google Sheets "Questions" tab
resizeCanvasHiDPI();
detectTouchCapability();
leaderboardData = LeaderboardStorage.load();
renderLeaderboard();
applySavedProfile();
setRenderMode(state.renderMode);
updatePreview();
LeaderboardStorage.fetchRemoteQuestions().then((extraQs) => {
  if (extraQs && extraQs.length) {
    const existing = new Set(QUESTION_BANK.map((q) => q[1]));
    extraQs.forEach((q) => {
      if (!existing.has(q[1])) {
        QUESTION_BANK.push(q);
        existing.add(q[1]);
      }
    });
  }
});
