// Main Game Engine & UI Controller for Anatomy Adventure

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
  character: "explorer",
  hat: "🧢",
  level: 0,
  score: 0,
  hearts: 3,
  maxHealth: 3,
  answered: 0,
  correct: 0,
  wrong: 0,
  streak: 0,
  maxStreak: 0,
  review: new Set(),
  muted: false,
  mushrooms: [],
  traps: [],
  heartPickup: null,
  shieldPickup: null,
  camera: { x: 0 },
  checkpoint: { x: 48, y: 390 },
  checkpoints: [],
  activeCheckpoint: 0,
  fallDeathY: 650,
  isRespawning: false,
  respawnTimer: 0,
  trapCooldown: 0,
  portalHintCooldown: 0,
  portalAnnounced: false,
  power: { shield: 0, ring: 0 },
  worldTime: 0,
  particles: [],
  bursts: [],
  feedback: 0,
  shake: 0,
  question: null,
  questionAnswered: false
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

function spawnBurst(x, y, color = "#fff1a8", count = 12) {
  if (prefersReducedMotion) return;
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
    const speed = 60 + Math.random() * 140;
    state.bursts.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 40,
      size: 2.5 + Math.random() * 3.5,
      color,
      life: 1
    });
  }
}

function updatePreview() {
  const c = CHARACTERS[state.character];
  document.getElementById("previewHat").textContent = state.hat;
  document.getElementById("previewMark").textContent = c.mark;
  document.getElementById("previewBody").style.background = c.color;
  document.getElementById("previewName").textContent = c.name;
}

function resetGame() {
  stopMovement();
  document.getElementById("questionModal").classList.add("hidden");
  document.getElementById("pauseModal").classList.add("hidden");
  Object.assign(state, {
    mode: "menu",
    level: 0,
    score: 0,
    hearts: 3,
    maxHealth: 3,
    answered: 0,
    correct: 0,
    wrong: 0,
    streak: 0,
    maxStreak: 0,
    review: new Set(),
    mushrooms: [],
    traps: [],
    heartPickup: null,
    shieldPickup: null,
    camera: { x: 0 },
    checkpoint: { x: 48, y: 390 },
    checkpoints: [],
    activeCheckpoint: 0,
    fallDeathY: 650,
    isRespawning: false,
    respawnTimer: 0,
    trapCooldown: 0,
    portalHintCooldown: 0,
    portalAnnounced: false,
    power: { shield: 0, ring: 0 },
    worldTime: 0,
    particles: [],
    bursts: [],
    feedback: 0,
    shake: 0,
    question: null,
    questionAnswered: false
  });
  if (raf) {
    cancelAnimationFrame(raf);
    raf = null;
  }
  show("startScreen");
}

function showLevelIntro() {
  const l = LEVELS[state.level];
  document.getElementById("levelNumber").textContent = `LEVEL ${state.level + 1} / ${MAX_LEVELS}`;
  document.getElementById("levelTitle").textContent = l.name;
  document.getElementById("levelDifficulty").textContent = l.difficulty;
  document.getElementById("levelFact").textContent = l.fact;
  state.mode = "intro";
  show("levelScreen");
}

function initLevel() {
  stopMovement();
  const n = state.level;
  const l = LEVELS[n];
  const base = [
    [0, 470, 250],
    [330, 400, 150],
    [550, 340, 135],
    [765, 410, 135],
    [985, 340, 145],
    [1215, 410, 135],
    [1435, 350, 150],
    [1660, 470, 320]
  ];

  const plats = base.map((p, i) => ({
    x: i ? p[0] + Math.min(n * 18, 90) : p[0],
    y: i === 0 || i === 7 ? p[1] : Math.max(250, p[1] - l.height - (i % 2 ? n * 5 : 0)),
    w: Math.max(84, p[2] * l.width),
    h: 29
  }));

  for (let i = 1; i < plats.length; i++) {
    plats[i].x = plats[i - 1].x + plats[i - 1].w + l.gap;
  }

  currentLevel = {
    ...l,
    platforms: plats,
    finish: plats[7].x + plats[7].w - 55
  };

  state.mushrooms = plats.slice(1, 6).map((p, i) => ({
    x: p.x + Math.max(8, p.w * 0.28),
    y: p.y - 8,
    questionIndex: l.q[i],
    taken: false
  }));

  let hazardSlots = n >= 2 && n < MAX_LEVELS ? [4] : [];
  hazardSlots = hazardSlots.slice(0, 1).filter((i) => plats[i] && plats[i].w > 115);

  state.traps = hazardSlots.map((i, j) => {
    const p = plats[i];
    return {
      x: p.x + p.w * 0.72,
      y: p.y - 12,
      w: 24,
      h: 24,
      type: "spikes",
      active: true,
      phase: j * 2.4,
      warning: 2.4,
      speed: 0.18
    };
  });

  state.heartPickup =
    Math.random() < 0.45
      ? (() => {
          const candidates = plats
            .slice(1, 6)
            .filter(
              (p) =>
                p.w > 105 && !state.traps.some((t) => t.x > p.x - 70 && t.x < p.x + p.w + 70)
            );
          const p = candidates[Math.floor(Math.random() * candidates.length)];
          return p ? { x: p.x + p.w * 0.56, y: p.y - 42, taken: false } : null;
        })()
      : null;

  // Spawn a collectible Shield orb on Levels 2–4
  state.shieldPickup =
    n >= 1
      ? (() => {
          const p = plats[2];
          return p ? { x: p.x + p.w * 0.75, y: p.y - 44, taken: false } : null;
        })()
      : null;

  state.checkpoints = [0, 6].map((i, index) => {
    const p = plats[i];
    return {
      x: p.x + Math.min(24, p.w * 0.18),
      y: p.y - 54,
      active: index === 0,
      index
    };
  });

  state.activeCheckpoint = 0;
  state.checkpoint = { x: state.checkpoints[0].x, y: state.checkpoints[0].y };
  state.fallDeathY = 650;
  state.isRespawning = false;
  state.respawnTimer = 0;
  state.trapCooldown = 0;
  state.portalHintCooldown = 0;
  state.portalAnnounced = false;
  state.power = { shield: 0, ring: 0 };
  state.bursts = [];

  player = {
    x: 48,
    y: 390,
    w: 31,
    h: 53,
    vx: 0,
    vy: 0,
    dir: 1,
    jumpCount: 0,
    coyoteTimer: 0,
    jumpBuffer: 0,
    walkPhase: 0,
    scaleX: 1,
    scaleY: 1,
    inv: 0,
    onGround: false
  };

  state.camera = { x: 0 };
  state.checkpoint = { x: 48, y: 390 };
  state.mode = "playing";
  show("gameScreen");

  const frame = document.querySelector(".game-frame");
  frame.classList.remove("level-pulse");
  void frame.offsetWidth;
  frame.classList.add("level-pulse");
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
  showFeedback.timer = setTimeout(() => el.classList.remove("show"), 1300);
}

function respawnPlayer(kind = "fall", trap = null) {
  if (state.isRespawning || state.mode !== "playing") return;
  state.isRespawning = true;
  stopMovement();

  const platforms = currentLevel?.platforms || [];
  const start = platforms[0] || { x: 48, y: 443, w: 180 };
  const targetPlatform =
    platforms.find((p) => p.x <= state.checkpoint.x + player.w && p.x + p.w >= state.checkpoint.x) ||
    start;

  let target = {
    x: state.checkpoint?.x ?? start.x + 24,
    y: targetPlatform.y
  };

  if (kind === "trap" && trap) {
    const p = platforms.find(
      (platform) => trap.x >= platform.x - 8 && trap.x <= platform.x + platform.w + 8
    );
    if (p) {
      target = {
        x: Math.max(p.x + 18, Math.min(trap.x + trap.w + 22, p.x + p.w - player.w - 18)),
        y: p.y
      };
    }
  }

  target.x = Math.max(
    targetPlatform.x + 12,
    Math.min(target.x, targetPlatform.x + targetPlatform.w - player.w - 12)
  );

  if (!Number.isFinite(target.x) || !Number.isFinite(target.y)) {
    target = { x: start.x + 24, y: start.y };
  }

  player.x = target.x;
  player.y = target.y - player.h;
  player.vx = 0;
  player.vy = 0;
  player.jumpCount = 0;
  player.coyoteTimer = 0.11;
  player.jumpBuffer = 0;
  player.onGround = true;
  player.inv = 2.4;
  state.respawnTimer = 0.42;
  state.fallDeathY = 650;
  state.shake = 0.35;

  spawnBurst(player.x + player.w / 2, player.y + player.h / 2, "#f05d5e", 14);
  showFeedback(kind === "trap" ? "โดนกับดัก! -0.3 ❤️" : "ตกจากฉาก -0.3 ❤️");
  playSound("wrong");
}

function activateCheckpoint(cp) {
  if (cp.active) return;
  cp.active = true;
  state.activeCheckpoint = cp.index;
  state.checkpoint = { x: cp.x, y: cp.y };
  state.score += 25;
  state.power.ring = 1;
  spawnBurst(cp.x + 10, cp.y + 10, "#35d0b0", 16);
  showFeedback("🚩 Checkpoint! +25 คะแนน");
  playSound("collect");
}

function executeJump() {
  const isFirstJump = player.onGround || player.coyoteTimer > 0;
  if (isFirstJump) {
    player.vy = -475;
    player.jumpCount = 1;
    player.onGround = false;
    player.coyoteTimer = 0;
    player.jumpBuffer = 0;
    player.scaleX = 0.84;
    player.scaleY = 1.2;
    spawnBurst(player.x + player.w / 2, player.y + player.h, "#ffffff", 6);
    playSound("jump");
  } else if (player.jumpCount < 2) {
    player.vy = -425;
    player.jumpCount = 2;
    player.jumpBuffer = 0;
    player.scaleX = 0.86;
    player.scaleY = 1.18;
    spawnBurst(player.x + player.w / 2, player.y + player.h, "#ffe066", 10);
    playSound("doubleJump");
  }
}

function jump() {
  if (state.mode !== "playing" || !player) return;
  if (player.onGround || player.coyoteTimer > 0 || player.jumpCount < 2) {
    executeJump();
  } else {
    player.jumpBuffer = 0.12;
  }
}

function update(dt) {
  if (state.mode !== "playing" || state.hearts <= 0) return;

  if (state.isRespawning) {
    state.respawnTimer -= dt;
    if (state.respawnTimer <= 0) state.isRespawning = false;
    return;
  }

  state.worldTime += dt * (prefersReducedMotion ? 0.35 : 1);
  state.feedback = Math.max(0, state.feedback - dt);
  state.shake = Math.max(0, state.shake - dt * 1.8);
  state.portalHintCooldown = Math.max(0, state.portalHintCooldown - dt);

  // Ambient particles
  if (state.particles.length < 42 && !prefersReducedMotion) {
    for (let i = 0; i < 2; i++) {
      state.particles.push({
        x: player.x + Math.random() * 80 - 40,
        y: player.y + Math.random() * 35,
        vx: Math.random() * 20 - 10,
        vy: -18 - Math.random() * 24,
        life: 1
      });
    }
  }

  state.particles.forEach((p) => {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.life -= dt * 0.45;
  });
  state.particles = state.particles.filter((p) => p.life > 0);

  // Burst particles
  state.bursts.forEach((b) => {
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.vy += 320 * dt;
    b.life -= dt * 1.9;
  });
  state.bursts = state.bursts.filter((b) => b.life > 0);

  // Movement
  const left = keys.left || touch.left;
  const right = keys.right || touch.right;

  if (left === right) {
    player.vx *= Math.pow(0.001, dt);
    if (Math.abs(player.vx) < 8) player.vx = 0;
  } else if (left) {
    player.vx -= 1650 * dt;
    player.dir = -1;
  } else if (right) {
    player.vx += 1650 * dt;
    player.dir = 1;
  }

  player.vx = Math.max(-270, Math.min(270, player.vx));
  player.vy += 1280 * dt;
  player.x += player.vx * dt;
  player.y += player.vy * dt;

  const wasOnGround = player.onGround;
  player.onGround = false;

  currentLevel.platforms.forEach((p) => {
    const oldBottom = player.y - player.vy * dt + player.h;
    if (
      player.x + player.w >= p.x &&
      player.x <= p.x + p.w &&
      player.vy >= 0 &&
      player.y + player.h >= p.y &&
      oldBottom <= p.y + 12
    ) {
      player.y = p.y - player.h;
      player.vy = 0;
      player.onGround = true;
      player.jumpCount = 0;
      player.coyoteTimer = 0.11;
    }
  });

  // Landing squash animation
  if (!wasOnGround && player.onGround) {
    player.scaleX = 1.18;
    player.scaleY = 0.84;
  }

  if (!player.onGround) {
    player.coyoteTimer = Math.max(0, player.coyoteTimer - dt);
  }

  // Jump buffer execution
  if (player.jumpBuffer > 0) {
    player.jumpBuffer = Math.max(0, player.jumpBuffer - dt);
    if (player.onGround || player.coyoteTimer > 0) {
      executeJump();
    }
  }

  // Smooth squash-and-stretch recovery + walk cycle
  player.scaleX += (1 - player.scaleX) * Math.min(1, dt * 14);
  player.scaleY += (1 - player.scaleY) * Math.min(1, dt * 14);
  if (player.onGround && Math.abs(player.vx) > 20) {
    player.walkPhase += dt * 14;
  } else {
    player.walkPhase = 0;
  }

  // Checkpoints
  state.checkpoints.forEach((cp) => {
    if (
      !cp.active &&
      player.x + player.w > cp.x &&
      player.x < cp.x + 32 &&
      player.y + player.h > cp.y - 45 &&
      player.y < cp.y + 10
    ) {
      activateCheckpoint(cp);
    }
  });

  // Fall bounds
  if (player.y > state.fallDeathY || player.x < -80 || player.x > currentLevel.finish + 260) {
    damage("fall");
    return;
  }

  // Mushrooms (Quiz triggers)
  state.mushrooms.forEach((m) => {
    if (!m.taken && overlap(player, { x: m.x, y: m.y - 42, w: 38, h: 46 })) {
      collect(m);
    }
  });

  // Traps
  state.traps.forEach((t) => {
    if (
      t.active &&
      state.trapCooldown <= 0 &&
      overlap(player, { x: t.x, y: t.y - t.h, w: t.w, h: t.h })
    ) {
      state.trapCooldown = 1.4;
      damage("trap", t);
    }
  });

  if (state.trapCooldown > 0) state.trapCooldown -= dt;

  // Heart pickup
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
    state.power.ring = 1;
    spawnBurst(state.heartPickup.x, state.heartPickup.y, "#ff6b81", 14);
    showFeedback("❤️ +0.5 พลังชีวิต!");
    playSound("collect");
  }

  // Shield pickup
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
    spawnBurst(state.shieldPickup.x, state.shieldPickup.y, "#38bdf8", 16);
    showFeedback("🛡️ ได้รับโล่ป้องกัน 1 ครั้ง!");
    playSound("shield");
  }

  // Camera follow
  state.camera.x += (Math.max(0, player.x - 265) - state.camera.x) * Math.min(1, dt * 5);

  // Portal interaction
  const remainingMushrooms = state.mushrooms.filter((m) => !m.taken).length;
  if (remainingMushrooms === 0 && !state.portalAnnounced) {
    state.portalAnnounced = true;
    showFeedback("✨ Portal เปิดแล้ว! มุ่งหน้าไปทางขวา →");
    playSound("portal");
  }

  if (player.x + player.w > currentLevel.finish - 20) {
    if (remainingMushrooms === 0) {
      finish();
    } else if (state.portalHintCooldown <= 0) {
      state.portalHintCooldown = 2.0;
      showFeedback(`🍄 เก็บเห็ดให้ครบก่อน! (เหลือ ${remainingMushrooms} ดอก)`);
    }
  }

  player.inv = Math.max(0, player.inv - dt);
}

function collect(m) {
  m.taken = true;
  spawnBurst(m.x + 18, m.y - 16, "#ffc94f", 14);

  const rawQ = QUESTION_BANK[m.questionIndex];
  // Shuffle choices while tracking the correct answer index
  const choiceEntries = [0, 1, 2, 3].map((idx) => ({
    text: rawQ[idx + 2],
    isCorrect: idx === rawQ[6]
  }));
  for (let i = choiceEntries.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [choiceEntries[i], choiceEntries[j]] = [choiceEntries[j], choiceEntries[i]];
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
    `คำถาม ${state.answered + 1} / ${QUESTION_BANK.length}`;
  document.getElementById("questionText").textContent = state.question.prompt;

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
}

function answer(choice) {
  if (state.questionAnswered || !state.question) return;
  state.questionAnswered = true;

  const q = state.question;
  const isCorrect = choice === q.correctIndex;
  const buttons = [...document.querySelectorAll(".answer")];

  buttons.forEach((b, i) => {
    b.disabled = true;
    if (i === q.correctIndex) b.classList.add("correct");
    if (i === choice && !isCorrect) b.classList.add("wrong");
  });

  state.answered++;
  const feedbackEl = document.getElementById("feedback");
  feedbackEl.classList.remove("hidden");

  if (isCorrect) {
    state.correct++;
    state.streak++;
    state.maxStreak = Math.max(state.maxStreak, state.streak);
    const bonus = state.streak >= 3 ? 30 : 0;
    state.score += 100 + bonus;
    feedbackEl.className = "mt-5 rounded-xl bg-green-100 p-4 text-left text-green-900";
    feedbackEl.innerHTML =
      `<strong>✓ ถูกต้อง! +${100 + bonus} คะแนน${bonus ? " (🔥 Streak Bonus!)" : ""}</strong>` +
      `<p class="mt-1 text-sm">${esc(q.explanation)}</p>`;
    playSound("correct");
  } else {
    state.wrong++;
    state.streak = 0;
    state.hearts = Math.max(0, Math.round((state.hearts - 0.2) * 10) / 10);
    state.review.add(q.topic);
    feedbackEl.className = "mt-5 rounded-xl bg-red-100 p-4 text-left text-red-900";
    feedbackEl.innerHTML =
      `<strong>✕ ยังไม่ถูกต้อง · พลังชีวิต -0.2 ❤️</strong>` +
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
  document.getElementById("questionModal").classList.add("hidden");
  if (state.hearts <= 0) {
    gameOver();
    return;
  }
  state.mode = "playing";
  loopStart();
}

function damage(kind = "trap", trap = null) {
  if (player.inv > 0 || state.mode !== "playing" || state.isRespawning) return;
  if (state.power.shield > 0 && kind === "trap") {
    state.power.shield = 0;
    player.inv = 1.4;
    state.power.ring = 1;
    spawnBurst(player.x + player.w / 2, player.y + player.h / 2, "#38bdf8", 18);
    showFeedback("🛡️ โล่ป้องกันกับดักไว้ได้!");
    playSound("shield");
    return;
  }
  state.hearts = Math.max(0, Math.round((state.hearts - 0.3) * 10) / 10);
  if (state.hearts <= 0) {
    gameOver();
    return;
  }
  respawnPlayer(kind, trap);
}

function finish() {
  state.mode = "transition";
  spawnBurst(currentLevel.finish, 391, "#c084fc", 24);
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
  if (raf) {
    cancelAnimationFrame(raf);
    raf = null;
  }
  document.getElementById("questionModal").classList.add("hidden");
  document.getElementById("pauseModal").classList.add("hidden");
  document.getElementById("gameOverStats").innerHTML =
    `<strong>${esc(state.playerName)}</strong><br>` +
    `คะแนน ${state.score} คะแนน • ตอบแล้ว ${state.answered} ข้อ<br>` +
    `ถูก ${state.correct} ข้อ • ผิด ${state.wrong} ข้อ`;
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
    `<div class="bg-teal-600 px-4 py-3 font-extrabold text-white">ตารางอันดับ • Top 10</div>` +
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
              `${r.round_id === roundId ? ' <span style="color:#f05d5e">(รอบนี้)</span>' : ""}</p>` +
              `<p class="text-xs text-slate-500">${r.passed ? "ผ่าน" : "ยังไม่ผ่าน"} • ${Number(r.accuracy_percent) || 0}%</p></div>` +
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
    total_questions: QUESTION_BANK.length,
    correct_answers: Number(state.correct) || 0,
    wrong_answers: Number(state.wrong) || 0,
    accuracy_percent: accuracy,
    max_streak: Number(state.maxStreak) || 0,
    checkpoints: Number(state.level) || 0,
    passed: Boolean(passed),
    play_date: new Date().toISOString(),
    learning_result: passed ? "ผ่าน" : "ไม่ผ่าน",
    review_topics: review
  };

  roundId = record.round_id;
  const target = passed ? "resultLeaderboard" : "gameOverLeaderboard";
  const statusEl = document.getElementById(passed ? "saveStatus" : "gameOverSaveStatus");

  statusEl.textContent = "กำลังบันทึกคะแนน…";
  renderMiniLeaderboard(target, statusEl.textContent);

  const result = await LeaderboardStorage.save(record);
  leaderboardData = result.data;

  if (result.synced) {
    statusEl.textContent = "✓ บันทึกคะแนนลง Google Sheet แล้ว";
  } else if (result.configured) {
    statusEl.textContent = "⚠️ เชื่อมต่อ Google Sheet ไม่สำเร็จ (บันทึกไว้ในเครื่องแล้ว)";
  } else {
    statusEl.textContent = "✓ บันทึกอันดับลงเครื่องแล้ว";
  }

  renderMiniLeaderboard(target, statusEl.textContent);
  renderLeaderboard();
}

// Rendering
function draw(now) {
  if (!currentLevel) return;

  ctx.save();
  if (state.shake > 0 && !prefersReducedMotion) {
    const mag = state.shake * 10;
    ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
  }

  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, currentLevel.theme[0]);
  g.addColorStop(1, "#eaf9db");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  drawAtmosphere(now);

  // Parallax mountains
  ctx.fillStyle = currentLevel.theme[1];
  ctx.globalAlpha = 0.45;
  for (let i = -1; i < 7; i++) {
    const x = i * 230 - ((state.camera.x * 0.2) % 230);
    ctx.beginPath();
    ctx.moveTo(x, 420);
    ctx.lineTo(x + 110, 180);
    ctx.lineTo(x + 240, 420);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  drawForest(now);

  // World-space entities
  ctx.save();
  ctx.translate(-state.camera.x, 0);

  // Platforms
  currentLevel.platforms.forEach((p, i) => {
    ctx.fillStyle = "rgba(18, 42, 56, 0.16)";
    ctx.fillRect(p.x + 4, p.y + 6, p.w, p.h);

    ctx.fillStyle = "#915a39";
    ctx.fillRect(p.x, p.y, p.w, p.h);
    ctx.fillStyle = "#5ca64f";
    ctx.fillRect(p.x, p.y, p.w, 12);
    ctx.fillStyle = "#7bc96f";
    ctx.fillRect(p.x, p.y, p.w, 4);

    if (i > 0 && i < 7) {
      ctx.fillStyle = "rgba(255,235,110,.9)";
      ctx.beginPath();
      ctx.arc(p.x + p.w * 0.5, p.y - 24 + Math.sin(now / 380 + i) * 4, 6, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  // Checkpoints
  state.checkpoints.forEach((cp) => {
    ctx.strokeStyle = cp.active ? "#087e8b" : "#64748b";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cp.x, cp.y + 54);
    ctx.lineTo(cp.x, cp.y - 8);
    ctx.stroke();

    ctx.fillStyle = cp.active ? "#35d0b0" : "#94a3b8";
    ctx.beginPath();
    ctx.moveTo(cp.x, cp.y - 8);
    ctx.lineTo(cp.x + 30, cp.y + 2);
    ctx.lineTo(cp.x, cp.y + 12);
    ctx.fill();

    if (cp.active) {
      ctx.globalAlpha = 0.25 + 0.15 * Math.sin(now / 180);
      ctx.fillStyle = "#35d0b0";
      ctx.beginPath();
      ctx.arc(cp.x, cp.y + 24, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  });

  // Question mushrooms
  state.mushrooms.forEach((m) => {
    if (!m.taken) {
      const bob = Math.sin(now / 250 + m.x) * 4;
      ctx.save();
      ctx.globalAlpha = 0.22;
      ctx.fillStyle = "#ffe066";
      ctx.beginPath();
      ctx.arc(m.x + 19, m.y - 14 + bob, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.font = "38px serif";
      ctx.fillText("🍄", m.x, m.y + bob);
      ctx.restore();
    }
  });

  // Traps
  state.traps.forEach((t) => {
    const pulse = 0.72 + 0.24 * Math.sin(now / 260 + t.phase);
    ctx.save();
    ctx.globalAlpha = pulse;
    ctx.fillStyle = "#e34b5f";
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(t.x + i * 10, t.y);
      ctx.lineTo(t.x + 5 + i * 10, t.y - t.h);
      ctx.lineTo(t.x + 10 + i * 10, t.y);
      ctx.fill();
    }
    ctx.restore();
  });

  // Heart pickup
  if (state.heartPickup && !state.heartPickup.taken) {
    const bob = Math.sin(now / 190) * 4;
    ctx.save();
    ctx.globalAlpha = 0.8 + 0.2 * Math.sin(now / 160);
    ctx.font = "30px serif";
    ctx.fillText("❤️", state.heartPickup.x - 15, state.heartPickup.y + bob);
    ctx.restore();
  }

  // Shield pickup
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
  const portalReady = state.mushrooms.every((m) => m.taken);
  ctx.save();
  if (portalReady) {
    ctx.globalAlpha = 0.28 + 0.18 * Math.sin(now / 160);
    ctx.fillStyle = "#c084fc";
    ctx.beginPath();
    ctx.ellipse(portalX, 391, 34, 74, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.strokeStyle = portalReady ? "#9c45d8" : "#778c95";
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.ellipse(portalX, 391, 25, 66, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.font = 'bold 13px "DM Sans", "Noto Sans Thai", sans-serif';
  ctx.textAlign = "center";
  ctx.fillStyle = portalReady ? "#6b21a8" : "#475569";
  ctx.fillText(portalReady ? "✨ เข้า Portal!" : "🔒 เก็บเห็ดให้ครบ", portalX, 312);
  ctx.restore();

  // World burst particles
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
  ctx.restore();

  // HUD
  const levelMushroomsCollected = state.mushrooms.filter((m) => m.taken).length;
  const hudWidth = state.power.shield > 0 ? 520 : 480;
  ctx.fillStyle = "rgba(255,255,255,.84)";
  ctx.beginPath();
  ctx.roundRect(13, 13, hudWidth, 44, 14);
  ctx.fill();
  ctx.strokeStyle = "rgba(23,54,77,.12)";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.font = 'bold 15px "DM Sans", "Noto Sans Thai", sans-serif';
  ctx.fillStyle = "#17364d";
  ctx.fillText(
    `❤️ ${state.hearts.toFixed(1)}   ⭐ ${state.score}   🍄 ${levelMushroomsCollected}/${state.mushrooms.length} (รวม ${state.answered}/${QUESTION_BANK.length})   🔥 ${state.streak}${state.power.shield > 0 ? "   🛡️" : ""}`,
    24,
    40
  );

  // Level progress bar
  ctx.fillStyle = "rgba(255,255,255,.55)";
  ctx.beginPath();
  ctx.roundRect(548, 22, 290, 10, 5);
  ctx.fill();
  ctx.fillStyle = "#087e8b";
  ctx.beginPath();
  ctx.roundRect(548, 22, 290 * Math.min(1, Math.max(0, player.x / currentLevel.finish)), 10, 5);
  ctx.fill();

  ctx.restore();
}

function drawForest() {
  const t = state.worldTime;
  const phase = (Math.sin(t * 0.075 + state.level * 0.8) + 1) / 2;
  const night = Math.max(0, (phase - 0.62) / 0.38);
  const dawn = Math.max(0, 1 - Math.abs(phase - 0.5) * 5);
  const light = night > 0.45 ? "#8b7890" : dawn > 0.45 ? "#8f7550" : "#76503d";
  const leafA = night > 0.45 ? "#244f58" : dawn > 0.45 ? "#63734d" : "#39765c";
  const leafB = night > 0.45 ? "#356a68" : dawn > 0.45 ? "#829052" : "#5a9b63";
  const rim = night > 0.45 ? "#8fb8c0" : dawn > 0.45 ? "#f4c66d" : "#b9eee3";

  ctx.save();
  ctx.translate(-state.camera.x * 0.22, 0);

  for (let i = -1; i < 7; i++) {
    const x = i * 230 + Math.sin(i * 2.7) * 24;
    const y = 365 + (i % 3) * 13;
    const s = 0.78 + (i % 2) * 0.12;
    const sway = Math.sin(t * 0.9 + i) * 2;

    ctx.save();
    ctx.translate(x + sway, y);
    ctx.scale(s, s);

    ctx.fillStyle = "rgba(20,35,35,.18)";
    ctx.beginPath();
    ctx.ellipse(18, 105, 78, 13, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = light;
    ctx.beginPath();
    ctx.moveTo(3, 104);
    ctx.quadraticCurveTo(-8, 65, 12, 26);
    ctx.lineTo(28, 10);
    ctx.lineTo(40, 48);
    ctx.quadraticCurveTo(48, 75, 62, 105);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "rgba(52,31,28,.55)";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(24, 104);
    ctx.quadraticCurveTo(18, 72, 25, 39);
    ctx.moveTo(26, 62);
    ctx.quadraticCurveTo(-8, 32, -25, 20);
    ctx.moveTo(28, 55);
    ctx.quadraticCurveTo(54, 30, 67, 12);
    ctx.stroke();

    ctx.strokeStyle = "rgba(205,145,92,.35)";
    ctx.lineWidth = 2;
    for (let r = -1; r < 3; r++) {
      ctx.beginPath();
      ctx.moveTo(19 + r * 8, 98);
      ctx.quadraticCurveTo(16 + r * 10, 67, 25 + r * 5, 43);
      ctx.stroke();
    }

    [
      [0, 28, leafA, 33],
      [-22, 20, leafB, 25],
      [22, 11, leafA, 30],
      [48, 28, leafB, 27],
      [-38, 43, leafA, 22],
      [62, 45, leafA, 21],
      [5, -3, leafB, 24]
    ].forEach(([lx, ly, col, rad], j) => {
      const bob = Math.sin(t * 1.15 + i + j * 0.7) * 1.8;
      ctx.fillStyle = "rgba(12,35,35,.18)";
      ctx.beginPath();
      ctx.arc(lx + 3, ly + 5 + bob, rad + 3, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(lx, ly + bob, rad, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = rad > 25 ? rim : "rgba(255,255,255,.18)";
      ctx.beginPath();
      ctx.arc(lx - rad * 0.28, ly - rad * 0.3 + bob, rad * 0.24, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.restore();
  }
  ctx.restore();
}

function drawAtmosphere() {
  const t = state.worldTime;
  const phase = (Math.sin(t * 0.075 + state.level * 0.8) + 1) / 2;
  const night = Math.max(0, (phase - 0.62) / 0.38);
  const dawn = Math.max(0, 1 - Math.abs(phase - 0.5) * 5);

  const top = `rgb(${Math.round(120 - 70 * night + 80 * dawn)},${Math.round(215 - 120 * night + 25 * dawn)},${Math.round(250 - 55 * night)})`;
  const bottom = `rgb(${Math.round(230 - 80 * night + 25 * dawn)},${Math.round(250 - 105 * night)},${Math.round(205 + 25 * night)})`;

  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  ctx.save();
  ctx.globalAlpha = 0.28 + night * 0.35;
  ctx.fillStyle = night > 0.35 ? "#e8edff" : "#fff3ae";
  ctx.beginPath();
  ctx.arc(night > 0.35 ? 790 : 145, 82, night > 0.35 ? 25 : 34, 0, Math.PI * 2);
  ctx.fill();

  ctx.globalAlpha = 0.7;
  for (let i = 0; i < (night > 0.3 ? 30 : 16); i++) {
    let x = (i * 173 - t * (5 + (i % 4))) % W;
    if (x < 0) x += W;
    const y = 55 + ((i * 83) % 330) + Math.sin(t * 0.7 + i) * (prefersReducedMotion ? 2 : 12);
    ctx.fillStyle = night > 0.3 ? "#fff4c2" : i % 2 ? "#ffffff" : "#c8fff0";
    ctx.beginPath();
    ctx.arc(x, y, 1.5 + (i % 3), 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.globalAlpha = 0.16;
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 22;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 360 - 100, 0);
    ctx.lineTo(i * 360 + 90, 430);
    ctx.stroke();
  }

  ctx.globalAlpha = 0.18;
  ctx.strokeStyle = currentLevel.theme[1];
  ctx.lineWidth = 5;
  for (let layer = 0; layer < 3; layer++) {
    ctx.beginPath();
    ctx.moveTo(-20, 150 + layer * 95);
    ctx.bezierCurveTo(180, 45 + layer * 70, 560, 260 + layer * 25, 980, 120 + layer * 80);
    ctx.stroke();
  }

  ctx.globalAlpha = 1;
  state.particles.forEach((p) => {
    ctx.fillStyle = night > 0.3 ? "#b9d9ff" : "#fff1a8";
    ctx.globalAlpha = p.life * 0.7;
    ctx.beginPath();
    ctx.arc((p.x - state.camera.x * 0.35) % W, p.y, 2.5, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.restore();

  const label =
    night > 0.55
      ? "🌙 กลางคืน"
      : phase < 0.25
        ? "🌅 รุ่งอรุณ"
        : phase > 0.78
          ? "🌇 ยามเย็น"
          : "☀️ กลางวัน";

  const statusEl = document.getElementById("worldStatus");
  if (statusEl) {
    const pct = Math.min(100, Math.max(0, Math.round((player.x / currentLevel.finish) * 100)));
    statusEl.textContent = `${label} • ${BODY_SYSTEMS[state.level] || "ระบบร่างกาย"} • ${pct}%`;
  }
}

function drawPlayer(now) {
  const c = CHARACTERS[state.character];
  const p = player;
  const legSwing = Math.sin(p.walkPhase) * 5;

  ctx.save();
  // Anchor squash & stretch at player's feet
  ctx.translate(p.x + p.w / 2, p.y + p.h);
  ctx.scale(p.dir * p.scaleX, p.scaleY);
  ctx.translate(0, -p.h);
  ctx.globalAlpha = p.inv > 0 && Math.floor(p.inv * 14) % 2 ? 0.4 : 1;

  // Shield aura
  if (state.power.shield > 0) {
    ctx.save();
    ctx.strokeStyle = "#38bdf8";
    ctx.fillStyle = "rgba(56, 189, 248, 0.16)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 26, 33 + Math.sin(now / 180) * 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Body
  ctx.fillStyle = c.color;
  ctx.beginPath();
  ctx.roundRect(-14, 26, 28, 25, 7);
  ctx.fill();

  // Animated legs
  ctx.strokeStyle = "#274f80";
  ctx.lineWidth = 7;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-7, 48);
  ctx.lineTo(-8 - legSwing, 54);
  ctx.moveTo(7, 48);
  ctx.lineTo(9 + legSwing, 54);
  ctx.stroke();

  // Head
  ctx.fillStyle = "#ffc89d";
  ctx.beginPath();
  ctx.arc(0, 17, 15, 0, Math.PI * 2);
  ctx.fill();

  // Eyes (facing direction)
  ctx.fillStyle = "#17364d";
  ctx.beginPath();
  ctx.arc(5, 15, 2.2, 0, Math.PI * 2);
  ctx.arc(11, 15, 2.2, 0, Math.PI * 2);
  ctx.fill();

  // Hat & Mark
  ctx.font = "28px serif";
  ctx.textAlign = "center";
  ctx.fillText(state.hat, 0, 0);

  ctx.font = "15px serif";
  ctx.fillText(c.mark, 0, 43);

  // Double jump sparkles
  if (p.jumpCount === 2 && !p.onGround) {
    ctx.globalAlpha = 0.75;
    ctx.font = "18px serif";
    ctx.fillText("✦", -22, 58);
    ctx.fillText("✦", 22, 58);
  }

  ctx.restore();
}

function results() {
  state.mode = "result";
  show("resultScreen");

  const accuracy = state.answered ? Math.round((state.correct / state.answered) * 100) : 0;
  const review = state.review.size
    ? [...state.review].join(" • ")
    : "ทำได้ดีมาก! คุณตอบถูกทุกหัวข้อ";

  document.getElementById("reviewTopics").textContent = review;
  document.getElementById("resultStats").innerHTML = [
    ["คะแนน", state.score],
    ["ความถูกต้อง", accuracy + "%"],
    ["Streak สูงสุด", "🔥 " + state.maxStreak],
    ["พลังชีวิต", "❤️ " + state.hearts.toFixed(1)]
  ]
    .map(
      (x) =>
        `<div class="rounded-xl bg-teal-50 p-4"><p class="text-xs font-bold text-teal-700">${x[0]}</p><p class="mt-1 text-xl font-extrabold">${x[1]}</p></div>`
    )
    .join("");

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
  if (!saved) return;
  if (saved.playerName) {
    document.getElementById("playerName").value = saved.playerName;
  }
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
    document.querySelectorAll(".hat-choice").forEach((btn) => {
      btn.classList.toggle("selected", btn.dataset.hat === state.hat);
    });
  }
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
    updatePreview();
  };
});

document.querySelectorAll(".hat-choice").forEach((btn) => {
  btn.onclick = () => {
    state.hat = btn.dataset.hat;
    document.querySelectorAll(".hat-choice").forEach((x) => {
      x.classList.toggle("selected", x === btn);
    });
    updatePreview();
  };
});

document.getElementById("startForm").onsubmit = (e) => {
  e.preventDefault();
  const name = document.getElementById("playerName").value.trim();
  if (!name) {
    document.getElementById("nameError").textContent = "กรุณากรอกชื่อผู้เล่นก่อนเริ่มการผจญภัย";
    return;
  }
  state.playerName = name;
  LeaderboardStorage.saveProfile({
    playerName: state.playerName,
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
document.getElementById("backHomeBtn").onclick = () => show("startScreen");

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

// Keyboard controls (Gameplay + Quiz shortcuts)
window.addEventListener("keydown", (e) => {
  if (state.mode === "question") {
    const keyMap = { "1": 0, "2": 1, "3": 2, "4": 3, a: 0, b: 1, c: 2, d: 3 };
    const lower = e.key.toLowerCase();
    if (!state.questionAnswered && lower in keyMap) {
      e.preventDefault();
      answer(keyMap[lower]);
    } else if (state.questionAnswered && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      continueQuestion();
    }
    return;
  }

  if (["ArrowLeft", "a", "A"].includes(e.key)) keys.left = true;
  if (["ArrowRight", "d", "D"].includes(e.key)) keys.right = true;
  if ([" ", "ArrowUp", "w", "W"].includes(e.key)) {
    if (state.mode === "playing") {
      e.preventDefault();
      if (!e.repeat) jump();
    }
  }
  if (e.key === "Escape" && state.mode === "playing") {
    document.getElementById("pauseBtn").click();
  }
});

window.addEventListener("keyup", (e) => {
  if (["ArrowLeft", "a", "A"].includes(e.key)) keys.left = false;
  if (["ArrowRight", "d", "D"].includes(e.key)) keys.right = false;
});

window.addEventListener("blur", stopMovement);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) stopMovement();
});

// Initialize
leaderboardData = LeaderboardStorage.load();
renderLeaderboard();
applySavedProfile();
updatePreview();
