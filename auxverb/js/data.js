// Auxiliary Verb Quest 3.0 — 50 Verified English Auxiliary Verb Questions (incl. all 20 original questions), 5 Levels, SVG Diagrams, Codex & Achievements

const GAME_THEME = {
  id: "auxverb",
  startColors: ["#172554", "#1e3a8a", "#312e81", "#451a03"],
  symbols: ["✍️", "BE", "DO", "HAVE", "CAN", "WILL", "MUST", "📖"],
  orbEmoji: "✍️",
  orbName: "Verb-Orb",
  orbColor: "#60a5fa",
  orbDark: "#1d4ed8",
  orbHex: 0x93c5fd,
  orbEmissive: 0x2563eb,
  orbBadgeBg: "rgba(29, 78, 216, 0.92)",
  coinEmoji: "🔤",
  coinLabel: "คำศัพท์",
  coinColor: "#facc15",
  coinHex: 0xfacc15,
  bonusEmoji: "📖",
  bonusLabel: "คัมภีร์",
  bonusColor: "#34d399",
  bonusHex: 0x34d399,
  bonusBadgeBg: "rgba(5, 150, 105, 0.92)",
  hazardEmoji: "🚫",
  hazardLabel: "ไวยากรณ์ผิด",
  hazardColor: "#f43f5e",
  hazardHex: 0xe11d48,
  hazardBadgeBg: "rgba(159, 18, 57, 0.92)",
  enemyLabel: "มอนสเตอร์คำผิด"
};

const QUESTIONS_PER_LEVEL = 5;
const TOTAL_RUN_QUESTIONS = 25;

// Format: [topic, question, choiceA, choiceB, choiceC, choiceD, correctIndex(0-3), explanation]
const QUESTION_BANK = [
  // === 1. Verb to Be & Continuous (10 ข้อ) ===
  ["Verb to Be", "Which sentence uses an auxiliary verb correctly?", "She is reading a novel.", "She reading is a novel.", "She reads is a novel.", "She is read a novel.", 0, "ใช้ Verb to be (is) + V-ing เพื่อสร้างประโยค Present Continuous: She is reading a novel."],
  ["Verb to Be", "We ___ watching a movie when the lights went out.", "were", "was", "did", "have", 0, "ประธาน We ใช้กับ were ใน Past Continuous Tense (were + V-ing)"],
  ["Verb to Be", "Look! The children ___ playing football in the yard.", "are", "is", "do", "have", 0, "The children เป็นพหูพจน์ ใช้ are + V-ing (Present Continuous)"],
  ["Verb to Be", "I ___ listening to music right now.", "am", "is", "are", "do", 0, "ประธาน I ใช้กับ am + V-ing ในเหตุการณ์ที่กำลังเกิดขึ้น (right now)"],
  ["Verb to Be", "He ___ sleeping when I called him last night.", "was", "were", "did", "has", 0, "ประธาน He (เอกพจน์) ในอดีตที่กำลังเกิดขึ้น ใช้ was + V-ing"],
  ["Verb to Be", "___ she working at the hospital this week?", "Is", "Does", "Has", "Are", 0, "ประโยคคำถาม Present Continuous กับประธาน she ขึ้นต้นด้วย Is + she + V-ing"],
  ["Verb to Be", "They ___ not coming to the party tonight.", "are", "do", "have", "is", 0, "ประโยคปฏิเสธ Present Continuous กับประธาน They ใช้ are not (aren't) + V-ing"],
  ["Verb to Be", "What ___ you doing at 8 p.m. yesterday?", "were", "was", "did", "are", 0, "ถามเหตุการณ์ที่กำลังทำ ณ เวลานั้นในอดีต ใช้ were + you + V-ing"],
  ["Verb to Be", "It ___ raining heavily outside, so take an umbrella.", "is", "does", "has", "are", 0, "ประธาน It ใช้กับ is + V-ing (is raining)"],
  ["Verb to Be", "My parents ___ traveling in Chiang Mai at the moment.", "are", "is", "was", "do", 0, "My parents เป็นพหูพจน์ ใช้ are + V-ing (at the moment)"],

  // === 2. Verb to Do (10 ข้อ) ===
  ["Verb to Do", "Choose the correct question.", "Do he like football?", "Does he likes football?", "Does he like football?", "Is he like football?", 2, "ใช้ Does กับ he/she/it และตามด้วยกริยาช่อง 1 ไม่เติม s (like)"],
  ["Verb to Do", "___ you speak English?", "Are", "Do", "Have", "Is", 1, "ใช้ Do ขึ้นต้นคำถาม Present Simple กับประธาน I/you/we/they + V1"],
  ["Verb to Do", "My sister ___ not eat meat.", "do", "does", "is", "has", 1, "My sister เป็นเอกพจน์บุรุษที่ 3 ใช้ does not (doesn't) + V1"],
  ["Verb to Do", "___ not make too much noise, please.", "Do", "Does", "Are", "Have", 0, "ประโยคคำสั่งห้าม (Negative imperative) ใช้ Do not / Don't + V1 เสมอ"],
  ["Verb to Do", "___ they go to the beach last weekend?", "Did", "Do", "Were", "Have", 0, "คำถามอดีต (last weekend) ที่มีกริยาแท้ go ใช้ Did + S + V1"],
  ["Verb to Do", "He ___ not finish his report yesterday.", "did", "does", "was", "has", 0, "ปฏิเสธในอดีต (yesterday) ใช้ did not (didn't) + V1 (finish)"],
  ["Verb to Do", "Where ___ your best friend live?", "does", "do", "is", "has", 0, "your best friend เป็นเอกพจน์ ใช้ does + S + V1 (live)"],
  ["Verb to Do", "I really ___ appreciate your help!", "do", "am", "have", "does", 0, "ใช้ do/does/did หน้ากริยาช่อง 1 เพื่อเน้นย้ำความหมาย (Emphatic do): I really do appreciate..."],
  ["Verb to Do", "Why ___ she look so tired today?", "does", "is", "do", "has", 0, "look เป็นกริยาแท้ใน Present Simple ประธาน she จึงใช้ does"],
  ["Verb to Do", "We ___ not have enough time to finish the game.", "do", "are", "does", "were", 0, "ใน Present Simple ปฏิเสธกริยาแท้ have (มี) กับประธาน We ใช้ do not (don't) have"],

  // === 3. Verb to Have & Perfect (10 ข้อ) ===
  ["Verb to Have", "Which word completes the sentence: They ___ finished their homework.", "have", "has", "do", "are", 0, "ใช้ have + V3 กับประธาน I/you/we/they ใน Present Perfect"],
  ["Verb to Have", "___ they visited Japan before?", "Did", "Have", "Are", "Do", 1, "Present Perfect คำถามที่ถามประสบการณ์ (before) ใช้ Have + they + V3 (visited)"],
  ["Verb to Have", "Which negative sentence is correct?", "She hasn't finished yet.", "She hasn't finishes yet.", "She doesn't finished yet.", "She isn't finish yet.", 0, "Present Perfect ปฏิเสธใช้ hasn't + V3 (finished)"],
  ["Verb to Have", "The students ___ already left when the teacher arrived.", "had", "have", "do", "were", 0, "เหตุการณ์ที่เกิดและจบก่อนอีกเหตุการณ์ในอดีต ใช้ Past Perfect: had + V3 (left)"],
  ["Verb to Have", "By next June, I ___ here for five years.", "will have worked", "will work", "am working", "have worked", 0, "Future Perfect (By next June) ใช้ will have + V3 (will have worked)"],
  ["Verb to Have", "She ___ lived in Bangkok since 2019.", "has", "have", "is", "does", 0, "ประธาน She ใช้ has + V3 (lived) กับ since 2019 (Present Perfect)"],
  ["Verb to Have", "___ he ever tried Thai street food?", "Has", "Have", "Does", "Is", 0, "คำถาม Present Perfect ประธาน he ใช้ Has + he + ever + V3 (tried)"],
  ["Verb to Have", "We ___ been studying English for two hours.", "have", "has", "are", "were", 0, "Present Perfect Continuous กับประธาน We ใช้ have + been + V-ing"],
  ["Verb to Have", "I ___ never seen such a beautiful sunset before.", "have", "has", "am", "did", 0, "ประธาน I ใช้ have + never + V3 (seen)"],
  ["Verb to Have", "Before the movie started, we ___ bought popcorn.", "had", "have", "were", "did", 0, "ซื้อป๊อปคอร์นเสร็จก่อนหนังเริ่ม (อดีตก่อนอดีต) ใช้ Past Perfect: had + V3 (bought)"],

  // === 4. Modal Verbs (10 ข้อ) ===
  ["Modal Verbs", "Choose the best sentence.", "I am can swim.", "I can swimming.", "I can swim.", "I do can swim.", 2, "Modal verbs เช่น can ต้องตามด้วยกริยาช่อง 1 ไม่ผัน (base form) โดยไม่ต้องมี am หรือ do"],
  ["Modal Verbs", "He ___ be at home; his car is outside.", "might", "does", "has", "is doing", 0, "might แสดงความเป็นไปได้ (possibility) ตามด้วย base verb (be)"],
  ["Modal Verbs", "I ___ study tonight because there is a test tomorrow.", "must", "am", "do", "have been", 0, "must แสดงความจำเป็นหรือหน้าที่ที่ต้องทำ (strong necessity/obligation)"],
  ["Modal Verbs", "You ___ wear a helmet when riding a motorcycle.", "should", "are", "do", "have", 0, "should ใช้ให้คำแนะนำหรือสิ่งที่ควรทำ (advice/recommendation)"],
  ["Modal Verbs", "Which sentence shows future meaning?", "She will call you later.", "She has called you later.", "She does call you later.", "She was call you later.", 0, "will + V.inf ใช้บอกเหตุการณ์ที่จะเกิดขึ้นในอนาคต"],
  ["Modal Verbs", "If it rains, we ___ stay inside.", "will", "would", "are", "did", 0, "First Conditional (If + Present Simple, S + will + V1) ใช้ will ในประโยคหลัก"],
  ["Modal Verbs", "He ___ have forgotten the meeting; he never arrived.", "may", "does", "is", "has been", 0, "may have + V3 ใช้คาดเดาเหตุการณ์ที่อาจเกิดขึ้นไปแล้วในอดีต"],
  ["Modal Verbs", "___ I borrow your dictionary for a moment?", "Could", "Must", "Do", "Am", 0, "Could I ...? / May I ...? ใช้ขออนุญาตอย่างสุภาพ"],
  ["Modal Verbs", "Students ___ not use mobile phones during the exam.", "must", "are", "have", "were", 0, "must not (mustn't) แปลว่า ห้ามทำอย่างเด็ดขาด (prohibition)"],
  ["Modal Verbs", "When I was five, I ___ ride a bicycle.", "could", "can", "must", "will", 0, "could เป็นรูปอดีตของ can ใช้บอกความสามารถในอดีต (When I was five)"],

  // === 5. Passive Voice & Question Tags (10 ข้อ) ===
  ["Passive & Tags", "Which sentence is in the passive voice?", "The chef cooks dinner.", "Dinner is cooked by the chef.", "The chef is cooking dinner.", "The chef cooked dinner.", 1, "Passive Voice ใช้โครงสร้าง Verb to be + V3: Dinner is cooked by the chef."],
  ["Passive & Tags", "Which tag question is correct?", "You are ready, aren't you?", "You are ready, don't you?", "You are ready, isn't it?", "You are ready, are you?", 0, "ประโยคหน้าเป็นบอกเล่าที่ใช้ are ประโยคคำถามหางเสียงจึงใช้ปฏิเสธ aren't you?"],
  ["Passive & Tags", "This bridge ___ built in 1995.", "was", "is", "did", "has", 0, "Past Simple Passive (in 1995) ใช้ was/were + V3: This bridge was built."],
  ["Passive & Tags", "She can play the piano, ___ she?", "can't", "doesn't", "isn't", "hasn't", 0, "ประโยคหน้าใช้ can (บอกเล่า) Question tag จึงใช้ปฏิเสธ can't she?"],
  ["Passive & Tags", "They don't like spicy food, ___ they?", "do", "don't", "are", "have", 0, "ประโยคหน้าเป็นปฏิเสธ (don't) Question tag จึงต้องเป็นบอกเล่า do they?"],
  ["Passive & Tags", "English ___ spoken in many countries around the world.", "is", "does", "has", "are", 0, "Present Simple Passive กับประธานเอกพจน์ English ใช้ is + V3 (spoken)"],
  ["Passive & Tags", "He has finished the project, ___ he?", "hasn't", "doesn't", "isn't", "didn't", 0, "ประโยคหน้าใช้ has (Present Perfect บอกเล่า) Question tag ใช้ hasn't he?"],
  ["Passive & Tags", "The letter will ___ sent tomorrow morning.", "be", "is", "been", "being", 0, "Future Simple Passive ใช้โครงสร้าง will + be + V3 (will be sent)"],
  ["Passive & Tags", "You didn't see my keys, ___ you?", "did", "didn't", "do", "were", 0, "ประโยคหน้าเป็นปฏิเสธ didn't Question tag จึงเป็นบอกเล่า did you?"],
  ["Passive & Tags", "The cake ___ eaten before we arrived.", "was", "did", "has", "is", 0, "เหตุการณ์ถูกกระทำในอดีต (before we arrived) ใช้ Past Passive: was + V3 (eaten)"]
];

// Build 25 random non-repeating questions (5 per level) prioritized by each level's preferred topics
function buildRandomRunQuestions(extraQuestions = []) {
  const pool = [...QUESTION_BANK];
  if (Array.isArray(extraQuestions) && extraQuestions.length) {
    extraQuestions.forEach((q) => {
      if (Array.isArray(q) && q.length >= 8) pool.push(q);
    });
  }

  const shuffle = (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  const used = new Set();
  const picked = [];

  for (let lv = 0; lv < LEVELS.length; lv++) {
    const prefs = LEVELS[lv].preferredTopics || [];
    const primary = shuffle(pool.filter((q) => !used.has(q[1]) && prefs.includes(q[0])));
    const fallback = shuffle(pool.filter((q) => !used.has(q[1]) && !prefs.includes(q[0])));
    const combined = [...primary, ...fallback];

    for (let k = 0; k < QUESTIONS_PER_LEVEL && k < combined.length; k++) {
      const q = combined[k];
      used.add(q[1]);
      picked.push(q);
    }
  }
  return picked;
}

// 4 English Grammar Adventurer Classes (Unique subject names + unique perk mix: score, dash, timer, shield)
const CHARACTERS = {
  explorer: {
    name: "นักล่าไวยากรณ์",
    roleTag: "GRAMMAR SCOUT",
    mark: "✍️",
    color: "#059669",
    accent: "#34d399",
    glow: "#10b981",
    perkTitle: "ปัญญาเฉียบคม",
    perkDesc: "ตอบคำถามถูกรับคะแนนพื้นฐาน +15% (+115 คะแนน)",
    speedMul: 1.0,
    jumpMul: 1.0,
    dashCooldown: 1.4,
    startShield: 0,
    scoreBonusMul: 1.15,
    defaultHat: "🧢",
    hats: [
      { emoji: "🧢", label: "หมวกแก๊ป (ต้นฉบับ)" },
      { emoji: "🤠", label: "หมวกคาวบอย" },
      { emoji: "🕶️", label: "แว่นนักล่า" },
      { emoji: "🎓", label: "หมวกรับปริญญา" },
      { emoji: "🪖", label: "หมวกภาคสนาม" },
      { emoji: "👑", label: "มงกุฎแชมป์" }
    ]
  },
  scientist: {
    name: "ปราชญ์กริยาช่วย",
    roleTag: "AUXILIARY SAGE",
    mark: "📖",
    color: "#0284c7",
    accent: "#38bdf8",
    glow: "#22d3ee",
    perkTitle: "พุ่งพริบตา",
    perkDesc: "Dash คูลดาวน์ไวขึ้น 35% เคลื่อนไหวดุจสายฟ้า",
    speedMul: 1.02,
    jumpMul: 1.0,
    dashCooldown: 0.9,
    startShield: 0,
    defaultHat: "🎓",
    hats: [
      { emoji: "🎓", label: "หมวกรับปริญญา (ต้นฉบับ)" },
      { emoji: "👓", label: "แว่นปราชญ์" },
      { emoji: "🎩", label: "หมวกทรงสูง" },
      { emoji: "🎧", label: "หูฟังโฟกัส" },
      { emoji: "🧢", label: "หมวกแก๊ป" },
      { emoji: "👑", label: "มงกุฎแชมป์" }
    ]
  },
  hero: {
    name: "อัศวิน Modal Verb",
    roleTag: "MODAL KNIGHT",
    mark: "⚔️",
    color: "#2563eb",
    accent: "#facc15",
    glow: "#60a5fa",
    perkTitle: "สมาธิเหนือเวลา",
    perkDesc: "ขยายเวลาโบนัสตอบไวจาก 10 วิ เป็น 14 วินาที",
    speedMul: 1.0,
    jumpMul: 1.0,
    dashCooldown: 1.4,
    startShield: 0,
    speedBonusSec: 14,
    defaultHat: "🪖",
    hats: [
      { emoji: "🪖", label: "หมวกทหาร (ต้นฉบับ)" },
      { emoji: "⛑️", label: "หมวกเกราะอัศวิน" },
      { emoji: "👑", label: "มงกุฎผู้พิทักษ์" },
      { emoji: "🕶️", label: "แว่นฮีโร่" },
      { emoji: "🧢", label: "หมวกสายฟ้า" },
      { emoji: "🎧", label: "หูฟังคอมมานโด" }
    ]
  },
  wizard: {
    name: "จอมเวทประโยค",
    roleTag: "SYNTAX WIZARD",
    mark: "🪄",
    color: "#6d28d9",
    accent: "#fbbf24",
    glow: "#c084fc",
    perkTitle: "เกราะความรู้",
    perkDesc: "เริ่มทุกด่านพร้อมโล่ป้องกัน 🛡️ 1 ครั้ง",
    speedMul: 1.0,
    jumpMul: 1.0,
    dashCooldown: 1.4,
    startShield: 1,
    defaultHat: "🎩",
    hats: [
      { emoji: "🎩", label: "หมวกทรงสูง (ต้นฉบับ)" },
      { emoji: "👑", label: "มงกุฎจอมเวท" },
      { emoji: "🎓", label: "หมวกบัณฑิต" },
      { emoji: "🤠", label: "หมวกคาวบอย" },
      { emoji: "👓", label: "แว่นเวทมนตร์" },
      { emoji: "🧢", label: "หมวกแก๊ป" }
    ]
  }
};

// 5 Hand-Crafted Auxiliary Verb Levels
const LEVELS = [
  {
    id: 1,
    biome: "bone",
    systemName: "Verb to Be & Continuous",
    preferredTopics: ["Verb to Be"],
    name: "📘 ด่าน 1: หอสมุด Verb to Be",
    difficulty: "ความยาก ★☆☆☆☆",
    fact: "จำให้แม่น! am/is/are/was/were + V-ing ใช้ใน Continuous! เก็บ Verb-Orb 5 ลูก + คัมภีร์ 📖 (+40) และหลบไวยากรณ์ผิด 🚫 (-25)",
    sky: ["#7dd3fc", "#fef9c3"],
    bgAccent: "#2563eb",
    platTop: "#eff6ff",
    platBody: "#93c5fd",
    platBorder: "#2563eb",
    platforms: [
      { x: 0, y: 460, w: 270, h: 34 },
      { x: 330, y: 410, w: 185, h: 30 },
      { x: 580, y: 350, w: 175, h: 30 },
      { x: 820, y: 415, w: 170, h: 30 },
      { x: 1055, y: 345, w: 185, h: 30 },
      { x: 1305, y: 295, w: 165, h: 30 },
      { x: 1540, y: 385, w: 195, h: 30 },
      { x: 1805, y: 335, w: 175, h: 30 },
      { x: 2050, y: 460, w: 340, h: 34 }
    ],
    questionPlats: [1, 2, 4, 6, 7],
    checkpointPlats: [0, 5],
    springs: [{ plat: 3, ratio: 0.72 }],
    traps: [],
    enemies: [{ plat: 6, speed: 55 }],
    shieldPlat: 5,
    heartPlat: 3,
    bonusCrystals: [
      { plat: 2, ratio: 0.82, offsetY: -68 },
      { plat: 5, ratio: 0.5, offsetY: -72 }
    ],
    toxinOrbs: [
      { plat: 1, ratio: 0.78, offsetY: -26 },
      { plat: 4, ratio: 0.8, offsetY: -26 },
      { plat: 7, ratio: 0.78, offsetY: -26 }
    ],
    atpArcs: [
      { x: 295, y: 375, count: 3, dx: 24, dy: -10 },
      { x: 545, y: 320, count: 3, dx: 24, dy: -8 },
      { x: 1015, y: 315, count: 3, dx: 24, dy: -8 },
      { x: 1495, y: 270, count: 3, dx: 24, dy: 12 },
      { x: 1995, y: 335, count: 3, dx: 24, dy: 14 }
    ]
  },
  {
    id: 2,
    biome: "muscle",
    systemName: "Verb to Do (คำถาม & ปฏิเสธ)",
    preferredTopics: ["Verb to Do"],
    name: "❓ ด่าน 2: สะพาน Verb to Do",
    difficulty: "ความยาก ★★☆☆☆",
    fact: "หลัง Do / Does / Did ต้องตามด้วยกริยาช่อง 1 ไม่ผัน (V.inf) เสมอ! ใช้สปริงเด้งสูงเก็บคัมภีร์ 📖 และเหยียบศัตรูรับ +50",
    sky: ["#fda4af", "#fde68a"],
    bgAccent: "#be123c",
    platTop: "#fb7185",
    platBody: "#9f1239",
    platBorder: "#881337",
    platforms: [
      { x: 0, y: 460, w: 250, h: 34 },
      { x: 315, y: 410, w: 165, h: 30 },
      { x: 550, y: 300, w: 165, h: 30 },
      { x: 790, y: 390, w: 155, h: 30, moveY: 36, speed: 1.5, phase: 0 },
      { x: 1020, y: 340, w: 185, h: 30 },
      { x: 1280, y: 415, w: 170, h: 30 },
      { x: 1525, y: 275, w: 170, h: 30 },
      { x: 1775, y: 360, w: 165, h: 30, moveX: 42, speed: 1.4, phase: 1.2 },
      { x: 2045, y: 330, w: 175, h: 30 },
      { x: 2290, y: 460, w: 340, h: 34 }
    ],
    questionPlats: [1, 2, 4, 6, 8],
    checkpointPlats: [0, 5],
    springs: [
      { plat: 1, ratio: 0.78 },
      { plat: 5, ratio: 0.76 }
    ],
    traps: [{ plat: 4, ratio: 0.72 }],
    enemies: [
      { plat: 2, speed: 65 },
      { plat: 8, speed: 75 }
    ],
    shieldPlat: 3,
    heartPlat: 6,
    bonusCrystals: [
      { plat: 2, ratio: 0.18, offsetY: -76 },
      { plat: 7, ratio: 0.5, offsetY: -68 }
    ],
    toxinOrbs: [
      { plat: 3, ratio: 0.25, offsetY: -26 },
      { plat: 5, ratio: 0.35, offsetY: -26 },
      { plat: 8, ratio: 0.82, offsetY: -26 }
    ],
    atpArcs: [
      { x: 480, y: 265, count: 3, dx: 26, dy: -10 },
      { x: 960, y: 310, count: 3, dx: 24, dy: -6 },
      { x: 1455, y: 245, count: 3, dx: 26, dy: -12 },
      { x: 1965, y: 300, count: 3, dx: 24, dy: -6 }
    ]
  },
  {
    id: 3,
    biome: "breath",
    systemName: "Verb to Have & Perfect",
    preferredTopics: ["Verb to Have"],
    name: "✅ ด่าน 3: วิหาร Perfect (Have/Has/Had)",
    difficulty: "ความยาก ★★★☆☆",
    fact: "Have / Has / Had + V3 คือหัวใจของ Perfect Tense! ใช้ Dash (Shift) และ Double Jump ข้ามแท่นลอย",
    sky: ["#67e8f9", "#e0f2fe"],
    bgAccent: "#0284c7",
    platTop: "#e0f2fe",
    platBody: "#38bdf8",
    platBorder: "#0284c7",
    platforms: [
      { x: 0, y: 460, w: 235, h: 34 },
      { x: 305, y: 395, w: 155, h: 28 },
      { x: 540, y: 335, w: 150, h: 28, moveY: 42, speed: 1.7, phase: 0.5 },
      { x: 775, y: 285, w: 165, h: 28 },
      { x: 1025, y: 375, w: 155, h: 28, moveX: 48, speed: 1.6, phase: 0 },
      { x: 1295, y: 340, w: 185, h: 28 },
      { x: 1560, y: 410, w: 160, h: 28 },
      { x: 1795, y: 270, w: 160, h: 28 },
      { x: 2045, y: 340, w: 155, h: 28, moveY: 45, speed: 1.8, phase: 2.1 },
      { x: 2290, y: 315, w: 170, h: 28 },
      { x: 2540, y: 460, w: 340, h: 34 }
    ],
    questionPlats: [1, 3, 5, 7, 9],
    checkpointPlats: [0, 5],
    springs: [{ plat: 6, ratio: 0.72 }],
    traps: [
      { plat: 3, ratio: 0.74 },
      { plat: 9, ratio: 0.72 }
    ],
    enemies: [
      { plat: 5, speed: 80 },
      { plat: 7, speed: 75 }
    ],
    shieldPlat: 2,
    heartPlat: 6,
    bonusCrystals: [
      { plat: 4, ratio: 0.5, offsetY: -72 },
      { plat: 8, ratio: 0.5, offsetY: -72 }
    ],
    toxinOrbs: [
      { plat: 1, ratio: 0.8, offsetY: -26 },
      { plat: 6, ratio: 0.28, offsetY: -26 },
      { plat: 8, ratio: 0.75, offsetY: -26 }
    ],
    atpArcs: [
      { x: 475, y: 310, count: 3, dx: 24, dy: -10 },
      { x: 960, y: 275, count: 3, dx: 26, dy: 8 },
      { x: 1725, y: 235, count: 3, dx: 24, dy: -10 },
      { x: 2215, y: 285, count: 3, dx: 24, dy: -6 }
    ]
  },
  {
    id: 4,
    biome: "neural",
    systemName: "Modal Verbs",
    preferredTopics: ["Modal Verbs"],
    name: "⚡ ด่าน 4: หอคอย Modal Verbs",
    difficulty: "ความยาก ★★★★☆",
    fact: "พิชิต can / could / must / should / may / might / will + V.inf! ฝ่าแท่นเรืองแสงและมอนสเตอร์คำผิด",
    sky: ["#1e1b4b", "#0891b2"],
    bgAccent: "#818cf8",
    platTop: "#67e8f9",
    platBody: "#312e81",
    platBorder: "#22d3ee",
    platforms: [
      { x: 0, y: 460, w: 230, h: 34 },
      { x: 300, y: 395, w: 155, h: 28 },
      { x: 530, y: 325, w: 145, h: 28, moveY: 44, speed: 1.8, phase: 0.3 },
      { x: 760, y: 285, w: 165, h: 28 },
      { x: 1010, y: 385, w: 160, h: 28 },
      { x: 1255, y: 265, w: 160, h: 28 },
      { x: 1505, y: 345, w: 185, h: 28 },
      { x: 1775, y: 315, w: 150, h: 28, moveX: 46, speed: 1.75, phase: 1.4 },
      { x: 2045, y: 275, w: 165, h: 28 },
      { x: 2295, y: 350, w: 165, h: 28 },
      { x: 2545, y: 460, w: 340, h: 34 }
    ],
    questionPlats: [1, 3, 6, 8, 9],
    checkpointPlats: [0, 6],
    springs: [{ plat: 4, ratio: 0.74 }],
    traps: [
      { plat: 3, ratio: 0.75 },
      { plat: 9, ratio: 0.74 }
    ],
    enemies: [
      { plat: 5, speed: 80 },
      { plat: 8, speed: 82 }
    ],
    shieldPlat: 4,
    heartPlat: 6,
    bonusCrystals: [
      { plat: 2, ratio: 0.5, offsetY: -72 },
      { plat: 7, ratio: 0.5, offsetY: -72 }
    ],
    toxinOrbs: [
      { plat: 1, ratio: 0.8, offsetY: -26 },
      { plat: 6, ratio: 0.25, offsetY: -26 },
      { plat: 9, ratio: 0.25, offsetY: -26 }
    ],
    atpArcs: [
      { x: 465, y: 300, count: 3, dx: 24, dy: -8 },
      { x: 1185, y: 240, count: 3, dx: 26, dy: -10 },
      { x: 1705, y: 270, count: 3, dx: 24, dy: -6 },
      { x: 2220, y: 255, count: 3, dx: 24, dy: 8 }
    ]
  },
  {
    id: 5,
    biome: "blood",
    systemName: "Passive Voice & Question Tags + บอส",
    preferredTopics: ["Passive & Tags", "Modal Verbs"],
    name: "👑 ด่าน 5: ลานบอส Syntax Dragon",
    difficulty: "ความยาก ★★★★★",
    fact: "ด่านสุดท้าย! พิชิต Passive Voice (Be + V3) และ Question Tags แล้วกระโดดเหยียบหัวปราบบอส Syntax Dragon (3 HP)!",
    sky: ["#4c0519", "#be123c"],
    bgAccent: "#fb7185",
    platTop: "#fda4af",
    platBody: "#881337",
    platBorder: "#4c0519",
    platforms: [
      { x: 0, y: 460, w: 230, h: 34 },
      { x: 305, y: 400, w: 150, h: 28 },
      { x: 540, y: 335, w: 145, h: 28, moveX: 46, speed: 1.7, phase: 0 },
      { x: 805, y: 285, w: 165, h: 28 },
      { x: 1055, y: 395, w: 160, h: 28 },
      { x: 1295, y: 265, w: 165, h: 28 },
      { x: 1550, y: 350, w: 185, h: 28 },
      { x: 1825, y: 315, w: 145, h: 28, moveY: 48, speed: 1.9, phase: 1.1 },
      { x: 2065, y: 270, w: 165, h: 28 },
      { x: 2320, y: 355, w: 155, h: 28, moveX: 48, speed: 1.8, phase: 2.3 },
      { x: 2585, y: 320, w: 175, h: 28 },
      { x: 2840, y: 460, w: 350, h: 34 }
    ],
    questionPlats: [1, 3, 6, 8, 10],
    checkpointPlats: [0, 6],
    springs: [
      { plat: 4, ratio: 0.72 },
      { plat: 6, ratio: 0.82 }
    ],
    traps: [
      { plat: 3, ratio: 0.72 },
      { plat: 8, ratio: 0.72 }
    ],
    enemies: [
      { plat: 1, speed: 70 },
      { plat: 5, speed: 85 },
      { plat: 10, speed: 90 }
    ],
    shieldPlat: 4,
    heartPlat: 8,
    bonusCrystals: [
      { plat: 2, ratio: 0.5, offsetY: -74 },
      { plat: 5, ratio: 0.5, offsetY: -76 },
      { plat: 9, ratio: 0.5, offsetY: -72 }
    ],
    toxinOrbs: [
      { plat: 4, ratio: 0.25, offsetY: -26 },
      { plat: 7, ratio: 0.5, offsetY: -26 },
      { plat: 9, ratio: 0.75, offsetY: -26 }
    ],
    atpArcs: [
      { x: 470, y: 315, count: 3, dx: 24, dy: -8 },
      { x: 1220, y: 235, count: 3, dx: 26, dy: -10 },
      { x: 1755, y: 255, count: 3, dx: 24, dy: -8 },
      { x: 2500, y: 290, count: 3, dx: 24, dy: -6 }
    ]
  }
];

const MAX_LEVELS = LEVELS.length;

// SVG English Auxiliary Verb Diagrams
const DIAGRAM_BANK = {
  "Verb to Be": {
    title: "สรุปกริยาช่วยหลัก 3 ตระกูล (BE • DO • HAVE)",
    svg: `<svg viewBox="0 0 320 96" class="w-full max-h-24 mx-auto" xmlns="http://www.w3.org/2000/svg">
      <rect width="320" height="96" rx="14" fill="#eff6ff"/>
      <rect x="10" y="14" width="94" height="68" rx="10" fill="#dbeafe" stroke="#2563eb" stroke-width="1.5"/>
      <text x="57" y="40" font-size="12" font-weight="800" fill="#1d4ed8" text-anchor="middle">BE</text>
      <text x="57" y="58" font-size="9" font-weight="700" fill="#1e3a8a" text-anchor="middle">+ V-ing / V3</text>
      <rect x="113" y="14" width="94" height="68" rx="10" fill="#fef3c7" stroke="#d97706" stroke-width="1.5"/>
      <text x="160" y="40" font-size="12" font-weight="800" fill="#b45309" text-anchor="middle">DO / DOES</text>
      <text x="160" y="58" font-size="9" font-weight="700" fill="#78350f" text-anchor="middle">+ V.inf (V1)</text>
      <rect x="216" y="14" width="94" height="68" rx="10" fill="#dcfce7" stroke="#16a34a" stroke-width="1.5"/>
      <text x="263" y="40" font-size="12" font-weight="800" fill="#15803d" text-anchor="middle">HAVE / HAD</text>
      <text x="263" y="58" font-size="9" font-weight="700" fill="#14532d" text-anchor="middle">+ V3 (Perfect)</text>
    </svg>`
  },
  "Modal Verbs": {
    title: "โครงสร้าง Modal Verbs + กริยาไม่ผัน (Base Verb)",
    svg: `<svg viewBox="0 0 320 96" class="w-full max-h-24 mx-auto" xmlns="http://www.w3.org/2000/svg">
      <rect width="320" height="96" rx="14" fill="#f5f3ff"/>
      <rect x="14" y="14" width="292" height="32" rx="8" fill="#ede9fe" stroke="#7c3aed" stroke-width="1.5"/>
      <text x="160" y="34" font-size="11" font-weight="800" fill="#5b21b6" text-anchor="middle">can • could • must • should • may • might • will</text>
      <rect x="14" y="54" width="292" height="28" rx="8" fill="#fef3c7"/>
      <text x="160" y="72" font-size="10.5" font-weight="800" fill="#92400e" text-anchor="middle">ตามด้วย V.inf (ไม่เติม s / -ing / to) เสมอ! เช่น I can swim.</text>
    </svg>`
  },
  "Passive & Tags": {
    title: "สูตร Passive Voice & Question Tags",
    svg: `<svg viewBox="0 0 320 96" class="w-full max-h-24 mx-auto" xmlns="http://www.w3.org/2000/svg">
      <rect width="320" height="96" rx="14" fill="#fff1f2"/>
      <rect x="14" y="14" width="292" height="30" rx="8" fill="#ffe4e6" stroke="#e11d48" stroke-width="1.5"/>
      <text x="160" y="33" font-size="10.5" font-weight="800" fill="#9f1239" text-anchor="middle">Passive Voice: S + Verb to be + V3 (Dinner is cooked.)</text>
      <rect x="14" y="52" width="292" height="30" rx="8" fill="#e0f2fe" stroke="#0284c7" stroke-width="1.5"/>
      <text x="160" y="71" font-size="10.5" font-weight="800" fill="#0369a1" text-anchor="middle">Question Tag: บอกเล่า (+), ปฏิเสธ (-)?  เช่น You are ready, aren't you?</text>
    </svg>`
  }
};

// Unlockable Grammar Codex (8 Study Cards)
const CODEX_CARDS = [
  { id: "Verb to Be", icon: "📘", title: "Verb to Be (am/is/are/was/were)", summary: "ใช้คู่กับ V-ing ใน Continuous Tense (She is reading) และใช้คู่กับ V3 ใน Passive Voice (Dinner is cooked)" },
  { id: "Verb to Do", icon: "❓", title: "Verb to Do (Do/Does/Did)", summary: "ใช้สร้างคำถาม ปฏิเสธ และเน้นย้ำใน Simple Tense โดยกริยาแท้ที่ตามหลังต้องกลับเป็นรูปเดิม (V.inf) เสมอ" },
  { id: "Verb to Have", icon: "✅", title: "Verb to Have (Have/Has/Had)", summary: "ใช้คู่กับ V3 ใน Perfect Tense: Present Perfect (have/has + V3), Past Perfect (had + V3), Future Perfect (will have + V3)" },
  { id: "Modal Verbs", icon: "⚡", title: "Modal Verbs (can/must/should/might/will)", summary: "บอกความสามารถ ความจำเป็น คำแนะนำ ความเป็นไปได้ และอนาคต ตามด้วยกริยาช่อง 1 ไม่ผัน (Base verb) เสมอ" },
  { id: "Passive & Tags", icon: "👑", title: "Passive Voice & Question Tags", summary: "Passive = Be + V3 (ประธานถูกกระทำ) • Question Tags สลับขั้วบอกเล่า-ปฏิเสธโดยใช้กริยาช่วยตัวเดียวกับประโยคหน้า" },
  { id: "กฎกริยาหลัง Modal", icon: "📌", title: "ข้อห้ามสำคัญของ Modal Verbs", summary: "ห้ามใส่ to หรือ -ing หรือเติม s หลัง Modal เช่น ห้ามเขียน I can swimming หรือ He musts go ต้องเป็น I can swim / He must go" },
  { id: "รูปย่อปฏิเสธ (Contractions)", icon: "✂️", title: "รูปย่อกริยาช่วยปฏิเสธ", summary: "do not = don't • does not = doesn't • did not = didn't • have not = haven't • will not = won't • cannot = can't" },
  { id: "หลักจำ Question Tags", icon: "🔄", title: "ทริคทำ Question Tags ให้เต็ม 100%", summary: "หน้า (+) → หลัง (-) • หน้า (-) → หลัง (+) และต้องใช้สรรพนาม (he/she/they/you) ในส่วน tag เสมอ" }
];

// Achievements
const ACHIEVEMENTS = [
  { id: "first_win", icon: "🏆", title: "จ้าวแห่งกริยาช่วย", desc: "ผ่านครบทั้ง 5 ด่าน Auxiliary Verb Quest สำเร็จ" },
  { id: "perfect_brain", icon: "🧠", title: "ไวยากรณ์เป๊ะ 100%", desc: "ตอบโจทย์ Auxiliary Verbs ถูกต้องครบ 100% (25/25)" },
  { id: "untouchable", icon: "🛡️", title: "ไร้ที่ติทางไวยากรณ์", desc: "จบเกมโดยพลังชีวิตเต็มเปี่ยม" },
  { id: "boss_slayer", icon: "👑", title: "ผู้ปราบ Syntax Dragon", desc: "เอาชนะบอสมังกรไวยากรณ์ท้ายด่าน 5 ได้สำเร็จ" },
  { id: "pathogen_hunter", icon: "⚡", title: "นักปราบคำผิด", desc: "เหยียบกำจัดศัตรูครบ 5 ตัวในรอบเดียว" },
  { id: "streak_master", icon: "🔥", title: "คอมโบประโยคทอง", desc: "ตอบโจทย์ถูกติดต่อกัน 5 ข้อขึ้นไป" },
  { id: "speedrunner", icon: "⏱️", title: "แปลไวดุจสายฟ้า", desc: "จบโหมด Speedrun ภายในเวลา 3 นาที" },
  { id: "codex_scholar", icon: "📚", title: "คัมภีร์ไวยากรณ์ครบชุด", desc: "ปลดล็อกการ์ดความรู้ Grammar Codex ครบทุกใบ" }
];
