// เทพนิกะ: Trigonometry Quest 3.0 — 50 Verified Trigonometry Questions, 5 Levels, SVG Diagrams, Codex & Achievements

const GAME_THEME = {
  "id": "trigonometry",
  "startColors": [
    "#172554",
    "#312e81",
    "#1e3a8a",
    "#451a03"
  ],
  "symbols": [
    "📐",
    "sin",
    "cos",
    "tan",
    "π",
    "θ",
    "⭕"
  ],
  "orbEmoji": "📐",
  "orbName": "Trig-Orb",
  "orbColor": "#fbbf24",
  "orbDark": "#b45309",
  "orbHex": 16638023,
  "orbEmissive": 14251782,
  "orbBadgeBg": "rgba(180, 83, 9, 0.92)",
  "coinEmoji": "⭐",
  "coinLabel": "มุมทอง",
  "coinColor": "#facc15",
  "coinHex": 16436245,
  "bonusEmoji": "💎",
  "bonusLabel": "เรเดียน",
  "bonusColor": "#38bdf8",
  "bonusHex": 3718648,
  "bonusBadgeBg": "rgba(2, 132, 199, 0.92)",
  "hazardEmoji": "🌀",
  "hazardLabel": "มุมเพี้ยน",
  "hazardColor": "#f43f5e",
  "hazardHex": 16007006,
  "hazardBadgeBg": "rgba(159, 18, 57, 0.92)",
  "enemyLabel": "มอนสเตอร์มุม"
};

const QUESTIONS_PER_LEVEL = 5;
const TOTAL_RUN_QUESTIONS = 25;

// Format: [topic, question, choiceA, choiceB, choiceC, choiceD, correctIndex(0-3), explanation]
const QUESTION_BANK = [
  // === มุมพิเศษ (10 ข้อ) ===
  ["มุมพิเศษ", "sin 30° มีค่าเท่าไร?", "1/2", "√2/2", "√3/2", "1", 0, "sin 30° = 1/2"],
  ["มุมพิเศษ", "cos 60° มีค่าเท่าไร?", "√3/2", "1/2", "√2/2", "0", 1, "cos 60° = 1/2"],
  ["มุมพิเศษ", "tan 45° มีค่าเท่าไร?", "0", "√3", "1", "1/√3", 2, "tan 45° = sin 45° / cos 45° = 1"],
  ["มุมพิเศษ", "sin 0° มีค่าเท่าไร?", "0", "1", "-1", "1/2", 0, "บนวงกลมหนึ่งหน่วย จุดที่ 0° มีพิกัด y เท่ากับ 0"],
  ["มุมพิเศษ", "cos 90° มีค่าเท่าไร?", "1", "0", "-1", "√2/2", 1, "บนวงกลมหนึ่งหน่วย จุดที่ 90° มีพิกัด x เท่ากับ 0"],
  ["มุมพิเศษ", "tan 60° มีค่าเท่าไร?", "1/√3", "1", "√3", "2", 2, "tan 60° = sin 60° / cos 60° = √3"],
  ["มุมพิเศษ", "tan 30° มีค่าเท่าไร?", "√3", "1/√3", "1", "1/2", 1, "tan 30° = 1/√3 หรือ √3/3"],
  ["มุมพิเศษ", "sin 60° มีค่าเท่าไร?", "1/2", "√2/2", "√3/2", "1", 2, "sin 60° = √3/2"],
  ["มุมพิเศษ", "cos 30° มีค่าเท่าไร?", "1/2", "√2/2", "√3/2", "0", 2, "cos 30° = √3/2"],
  ["มุมพิเศษ", "cos 45° + sin 45° มีค่าเท่าไร?", "1", "√2", "2", "√3", 1, "√2/2 + √2/2 = √2"],

  // === สามเหลี่ยมมุมฉาก (9 ข้อ) ===
  ["สามเหลี่ยมมุมฉาก", "ในสามเหลี่ยมมุมฉาก sin θ คือข้อใด?", "ชิด / ฉาก", "ข้าม / ฉาก", "ฉาก / ชิด", "ชิด / ข้าม", 1, "sin θ = ด้านตรงข้ามมุม θ ÷ ด้านตรงข้ามมุมฉาก"],
  ["สามเหลี่ยมมุมฉาก", "ในสามเหลี่ยมมุมฉาก cos θ คือข้อใด?", "ชิด / ฉาก", "ข้าม / ฉาก", "ข้าม / ชิด", "ฉาก / ข้าม", 0, "cos θ = ด้านประชิดมุม θ ÷ ด้านตรงข้ามมุมฉาก"],
  ["สามเหลี่ยมมุมฉาก", "ในสามเหลี่ยมมุมฉาก tan θ คือข้อใด?", "ข้าม / ชิด", "ชิด / ข้าม", "ข้าม / ฉาก", "ชิด / ฉาก", 0, "tan θ = ด้านตรงข้ามมุม θ ÷ ด้านประชิดมุม θ"],
  ["สามเหลี่ยมมุมฉาก", "ถ้า sin θ = 3/5 และ θ เป็นมุมแหลม แล้ว cos θ เท่ากับเท่าไร?", "3/5", "4/5", "5/4", "2/5", 1, "จากสามเหลี่ยม 3-4-5 เมื่อข้าม = 3 ฉาก = 5 จะได้ ชิด = 4 ดังนั้น cos θ = 4/5"],
  ["สามเหลี่ยมมุมฉาก", "ถ้า tan θ = 4/3 และด้านประชิดยาว 6 ด้านตรงข้ามยาวเท่าไร?", "4", "6", "8", "10", 2, "ข้าม/6 = 4/3 ดังนั้น ข้าม = 6 × 4/3 = 8"],
  ["สามเหลี่ยมมุมฉาก", "ถ้า cos θ = 5/13 และ θ เป็นมุมแหลม แล้ว sin θ เท่ากับเท่าไร?", "5/12", "12/13", "13/12", "8/13", 1, "จากสามเหลี่ยม 5-12-13 จะได้ด้านตรงข้าม = 12 ดังนั้น sin θ = 12/13"],
  ["สามเหลี่ยมมุมฉาก", "cosec θ เป็นส่วนกลับของฟังก์ชันใด?", "cos θ", "sin θ", "tan θ", "cot θ", 1, "cosec θ = 1 / sin θ"],
  ["สามเหลี่ยมมุมฉาก", "sec θ เป็นส่วนกลับของฟังก์ชันใด?", "sin θ", "cos θ", "tan θ", "cosec θ", 1, "sec θ = 1 / cos θ"],
  ["สามเหลี่ยมมุมฉาก", "ถ้า sin θ = 1/2 แล้ว cosec θ มีค่าเท่าไร?", "1/2", "√2", "2", "4", 2, "cosec θ = 1 / (1/2) = 2"],

  // === เรเดียน (8 ข้อ) ===
  ["เรเดียน", "มุม 180° เท่ากับกี่เรเดียน?", "π/2", "π", "2π", "3π/2", 1, "180° = π เรเดียน"],
  ["เรเดียน", "π/4 เรเดียนเท่ากับกี่องศา?", "30°", "45°", "60°", "90°", 1, "180° / 4 = 45°"],
  ["เรเดียน", "มุม 270° เท่ากับกี่เรเดียน?", "π", "3π/2", "2π", "π/2", 1, "270° × π/180° = 3π/2"],
  ["เรเดียน", "มุม 90° เท่ากับกี่เรเดียน?", "π/6", "π/4", "π/3", "π/2", 3, "90° × π/180° = π/2"],
  ["เรเดียน", "π/3 เรเดียนเท่ากับกี่องศา?", "30°", "45°", "60°", "120°", 2, "180° / 3 = 60°"],
  ["เรเดียน", "π/6 เรเดียนเท่ากับกี่องศา?", "15°", "30°", "45°", "60°", 1, "180° / 6 = 30°"],
  ["เรเดียน", "มุม 360° เท่ากับกี่เรเดียน?", "π", "3π/2", "2π", "4π", 2, "360° = 2π เรเดียน"],
  ["เรเดียน", "2π/3 เรเดียนเท่ากับกี่องศา?", "60°", "90°", "120°", "150°", 2, "2 × 180° / 3 = 120°"],

  // === วงกลมหนึ่งหน่วย (8 ข้อ) ===
  ["วงกลมหนึ่งหน่วย", "ถ้า cos θ = √3/2 และ θ เป็นมุมแหลม θ เท่ากับเท่าไร?", "30°", "45°", "60°", "90°", 0, "cos 30° = √3/2"],
  ["วงกลมหนึ่งหน่วย", "ถ้า sin θ = √2/2 และ θ เป็นมุมแหลม θ เท่ากับเท่าไร?", "30°", "45°", "60°", "90°", 1, "sin 45° = √2/2"],
  ["วงกลมหนึ่งหน่วย", "ในจตุภาคที่ 2 (Quadrant II) ค่าของ sin θ และ cos θ มีเครื่องหมายอย่างไร?", "sin +, cos +", "sin +, cos -", "sin -, cos +", "sin -, cos -", 1, "จตุภาคที่ 2 พิกัด x < 0 (cos -) และ y > 0 (sin +)"],
  ["วงกลมหนึ่งหน่วย", "cos 180° มีค่าเท่าไร?", "1", "0", "-1", "1/2", 2, "ที่มุม 180° จุดปลายอยู่พิกัด (-1, 0) ดังนั้น cos 180° = -1"],
  ["วงกลมหนึ่งหน่วย", "sin 270° มีค่าเท่าไร?", "1", "0", "-1", "-1/2", 2, "ที่มุม 270° จุดปลายอยู่พิกัด (0, -1) ดังนั้น sin 270° = -1"],
  ["วงกลมหนึ่งหน่วย", "sin 150° มีค่าเท่าไร?", "1/2", "-1/2", "√3/2", "-√3/2", 0, "sin 150° = sin(180° - 30°) = sin 30° = 1/2"],
  ["วงกลมหนึ่งหน่วย", "cos 120° มีค่าเท่าไร?", "1/2", "-1/2", "√3/2", "-√3/2", 1, "cos 120° = -cos 60° = -1/2"],
  ["วงกลมหนึ่งหน่วย", "ในจตุภาคที่ 3 (Quadrant III) ฟังก์ชันใดมีค่าเป็นบวก?", "sin θ และ cosec θ", "cos θ และ sec θ", "tan θ และ cot θ", "ทุกฟังก์ชันเป็นบวก", 2, "จตุภาคที่ 3 ทั้ง sin และ cos เป็นลบ ทำให้ tan = sin/cos เป็นบวก"],

  // === เอกลักษณ์ตรีโกณมิติ (8 ข้อ) ===
  ["เอกลักษณ์", "sin²θ + cos²θ มีค่าเท่าไรเสมอ?", "0", "1", "sin θ", "2", 1, "เอกลักษณ์ตรีโกณมิติพื้นฐานคือ sin²θ + cos²θ = 1"],
  ["เอกลักษณ์", "1 + tan²θ เท่ากับข้อใด?", "sin²θ", "cos²θ", "sec²θ", "cosec²θ", 2, "เมื่อหาร sin²θ + cos²θ = 1 ด้วย cos²θ จะได้ tan²θ + 1 = sec²θ"],
  ["เอกลักษณ์", "1 + cot²θ เท่ากับข้อใด?", "sec²θ", "cosec²θ", "tan²θ", "1", 1, "เมื่อหาร sin²θ + cos²θ = 1 ด้วย sin²θ จะได้ 1 + cot²θ = cosec²θ"],
  ["เอกลักษณ์", "sin(90° - θ) มีค่าเท่ากับข้อใด?", "sin θ", "cos θ", "tan θ", "-cos θ", 1, "โคฟังก์ชันของ sin คือ cos ดังนั้น sin(90° - θ) = cos θ"],
  ["เอกลักษณ์", "tan θ × cot θ มีค่าเท่าไร (เมื่อหาค่าได้)?", "0", "1", "sin θ", "2", 1, "cot θ = 1 / tan θ ดังนั้นผลคูณเท่ากับ 1"],
  ["เอกลักษณ์", "sin 2θ มีสูตรตรงกับข้อใด?", "2 sin θ cos θ", "cos²θ - sin²θ", "sin θ + cos θ", "2 sin²θ", 0, "สูตรมุมสองเท่าคือ sin 2θ = 2 sin θ cos θ"],
  ["เอกลักษณ์", "2 sin 30° cos 30° มีค่าเท่ากับข้อใด?", "sin 30°", "sin 60°", "cos 60°", "tan 30°", 1, "จาก sin 2θ = 2 sin θ cos θ จะได้ 2 sin 30° cos 30° = sin 60°"],
  ["เอกลักษณ์", "1 - sin²θ เท่ากับข้อใด?", "cos²θ", "tan²θ", "sec²θ", "sin²θ", 0, "ย้ายข้างจาก sin²θ + cos²θ = 1 จะได้ cos²θ = 1 - sin²θ"],

  // === โจทย์ประยุกต์ (7 ข้อ) ===
  ["โจทย์ประยุกต์", "เสาสูง 10 ม. ทำมุมเงย 45° กับจุดสังเกต ระยะห่างจากฐานเสาเท่าไร?", "5 ม.", "10 ม.", "10√2 ม.", "20 ม.", 1, "tan 45° = 10 / ระยะ = 1 ดังนั้น ระยะห่าง = 10 เมตร"],
  ["โจทย์ประยุกต์", "บันไดยาว 10 ม. พาดกำแพงทำมุม 30° กับพื้น ความสูงที่แตะกำแพงคือเท่าไร?", "5 ม.", "5√3 ม.", "10 ม.", "10√3 ม.", 0, "ความสูง = 10 × sin 30° = 10 × 1/2 = 5 เมตร"],
  ["โจทย์ประยุกต์", "บันไดยาว 12 ม. พาดกำแพงทำมุม 60° กับพื้น โคนบันไดห่างกำแพงกี่เมตร?", "6 ม.", "6√3 ม.", "12 ม.", "4 ม.", 0, "ระยะห่าง = 12 × cos 60° = 12 × 1/2 = 6 เมตร"],
  ["โจทย์ประยุกต์", "เงาต้นไม้ยาว 8 ม. เมื่อมุมเงยดวงอาทิตย์เป็น 45° ต้นไม้สูงกี่เมตร?", "4 ม.", "8 ม.", "8√2 ม.", "16 ม.", 1, "tan 45° = สูง / 8 = 1 ดังนั้นต้นไม้สูง 8 เมตร"],
  ["โจทย์ประยุกต์", "จุดสังเกตอยู่ห่างฐานตึก 20 ม. มองยอดตึกเป็นมุมเงย 60° ตึกสูงกี่เมตร?", "10 ม.", "20 ม.", "20√3 ม.", "40 ม.", 2, "ความสูง = 20 × tan 60° = 20√3 เมตร"],
  ["โจทย์ประยุกต์", "เชือกว่าวยาว 40 ม. ตึงทำมุม 30° กับพื้น ว่าวลอยสูงจากพื้นกี่เมตร?", "10 ม.", "20 ม.", "20√3 ม.", "40 ม.", 1, "ความสูง = 40 × sin 30° = 40 × 1/2 = 20 เมตร"],
  ["โจทย์ประยุกต์", "ค่าของ sin²30° + cos²30° + tan 45° เท่ากับเท่าไร?", "1", "2", "3/2", "√3", 1, "sin²30° + cos²30° = 1 และ tan 45° = 1 รวมเป็น 1 + 1 = 2"]
];

const CHARACTERS = {
  "explorer": {
    "name": "นักไต่สามเหลี่ยม",
    "roleTag": "TRIG CLIMBER",
    "mark": "📐",
    "color": "#059669",
    "accent": "#34d399",
    "glow": "#10b981",
    "defaultHat": "🤠",
    "hats": [
      {
        "emoji": "🤠",
        "label": "หมวกนักสำรวจ"
      },
      {
        "emoji": "🧢",
        "label": "หมวกแก๊ป"
      },
      {
        "emoji": "🕶️",
        "label": "แว่นกันแดด"
      },
      {
        "emoji": "🐶",
        "label": "น้องหมา"
      },
      {
        "emoji": "🎓",
        "label": "หมวกบัณฑิต"
      },
      {
        "emoji": "👑",
        "label": "มงกุฎแชมป์"
      }
    ],
    "perkTitle": "พลังกระโดด",
    "perkDesc": "กระโดดสูงขึ้น +7% พิชิตทุกแท่นสูง",
    "speedMul": 1,
    "jumpMul": 1.07,
    "dashCooldown": 1.4,
    "startShield": 0
  },
  "scientist": {
    "name": "ปราชญ์วงกลม",
    "roleTag": "UNIT CIRCLE SAGE",
    "mark": "⭕",
    "color": "#0284c7",
    "accent": "#38bdf8",
    "glow": "#22d3ee",
    "defaultHat": "🥽",
    "hats": [
      {
        "emoji": "🥽",
        "label": "แว่นนิรภัยแล็บ"
      },
      {
        "emoji": "🎓",
        "label": "หมวกบัณฑิต"
      },
      {
        "emoji": "👓",
        "label": "แว่นนักวิจัย"
      },
      {
        "emoji": "🐱",
        "label": "น้องแมว"
      },
      {
        "emoji": "🎧",
        "label": "หูฟังโฟกัส"
      },
      {
        "emoji": "👑",
        "label": "มงกุฎแชมป์"
      }
    ],
    "perkTitle": "สมาธิเหนือเวลา",
    "perkDesc": "ขยายเวลาโบนัสตอบไวจาก 10 วิ เป็น 14 วินาที",
    "speedMul": 1,
    "jumpMul": 1,
    "dashCooldown": 1.4,
    "startShield": 0,
    "speedBonusSec": 14
  },
  "hero": {
    "name": "อัศวินไซน์คอส",
    "roleTag": "SINE STRIKER",
    "mark": "⚡",
    "color": "#2563eb",
    "accent": "#facc15",
    "glow": "#60a5fa",
    "defaultHat": "⛑️",
    "hats": [
      {
        "emoji": "⛑️",
        "label": "หมวกเกราะอัศวิน"
      },
      {
        "emoji": "👑",
        "label": "มงกุฎผู้พิทักษ์"
      },
      {
        "emoji": "🕶️",
        "label": "แว่นฮีโร่"
      },
      {
        "emoji": "🐯",
        "label": "น้องเสือ"
      },
      {
        "emoji": "🧢",
        "label": "หมวกสายฟ้า"
      },
      {
        "emoji": "🎧",
        "label": "หูฟังคอมมานโด"
      }
    ],
    "perkTitle": "พุ่งพริบตา",
    "perkDesc": "Dash คูลดาวน์ไวขึ้น 35% เคลื่อนไหวดุจสายฟ้า",
    "speedMul": 1.02,
    "jumpMul": 1,
    "dashCooldown": 0.9,
    "startShield": 0
  },
  "wizard": {
    "name": "จอมเวทเรเดียน",
    "roleTag": "RADIAN WIZARD",
    "mark": "🌀",
    "color": "#6d28d9",
    "accent": "#fbbf24",
    "glow": "#c084fc",
    "defaultHat": "🎩",
    "hats": [
      {
        "emoji": "🎩",
        "label": "หมวกปราชญ์"
      },
      {
        "emoji": "🎓",
        "label": "หมวกบัณฑิต"
      },
      {
        "emoji": "👑",
        "label": "มงกุฎปราชญ์"
      },
      {
        "emoji": "🐰",
        "label": "น้องกระต่าย"
      },
      {
        "emoji": "👓",
        "label": "แว่นเวทมนตร์"
      },
      {
        "emoji": "🎧",
        "label": "หูฟังสมาธิ"
      }
    ],
    "perkTitle": "ปัญญาเฉียบคม",
    "perkDesc": "ตอบคำถามถูกรับคะแนนพื้นฐาน +15% (+115 คะแนน)",
    "speedMul": 1,
    "jumpMul": 1,
    "dashCooldown": 1.4,
    "startShield": 0,
    "scoreBonusMul": 1.15
  }
};

// 5 Hand-Crafted Trigonometry Levels
const LEVELS = [
  {
    id: 1,
    biome: "bone",
    systemName: "สามเหลี่ยมมุมฉาก",
    preferredTopics: ["สามเหลี่ยมมุมฉาก", "มุมพิเศษ"],
    name: "📐 ด่าน 1: หุบเขาสามเหลี่ยม",
    difficulty: "ความยาก ★☆☆☆☆",
    fact: "เริ่มต้นพิชิต sin, cos, tan และมุมพิเศษ! เก็บ Bio-Orb คำถาม 5 ลูก + คริสตัล 💎 (+40) และหลบสารพิษ ☠️ (-25)",
    sky: ["#7dd3fc", "#fef9c3"],
    bgAccent: "#cbd5e1",
    platTop: "#f8fafc",
    platBody: "#cbd5e1",
    platBorder: "#94a3b8",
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
    systemName: "วงกลมหนึ่งหน่วย",
    preferredTopics: ["วงกลมหนึ่งหน่วย", "มุมพิเศษ"],
    name: "⭕ ด่าน 2: วิหารวงกลม 1 หน่วย",
    difficulty: "ความยาก ★★☆☆☆",
    fact: "เจาะลึกจตุภาคทั้ง 4 และค่ามุม 0°–360°! ใช้สปริงเด้งสูงเก็บคริสตัล 💎 และเหยียบศัตรูเพื่อรับ +50",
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
    systemName: "หน่วยเรเดียน",
    preferredTopics: ["เรเดียน", "วงกลมหนึ่งหน่วย"],
    name: "🌀 ด่าน 3: สะพานเรเดียนลอยฟ้า",
    difficulty: "ความยาก ★★★☆☆",
    fact: "แปลงองศา ↔ เรเดียนให้ไวเหนือสายลม! ใช้ Dash (Shift) และ Double Jump ข้ามแท่นลอยเคลื่อนที่",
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
    systemName: "เอกลักษณ์ตรีโกณมิติ",
    preferredTopics: ["เอกลักษณ์", "สามเหลี่ยมมุมฉาก"],
    name: "🏛️ ด่าน 4: ปราสาทเอกลักษณ์",
    difficulty: "ความยาก ★★★★☆",
    fact: "พิชิตเอกลักษณ์ sin²θ + cos²θ = 1 และสูตรมุมสองเท่า! ฝ่าแท่นเรืองแสงและศัตรูสุดท้าทาย",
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
    systemName: "โจทย์ประยุกต์ + บอส",
    preferredTopics: ["โจทย์ประยุกต์", "เอกลักษณ์", "มุมพิเศษ"],
    name: "👑 ด่าน 5: ลานบอส Lord Tangent",
    difficulty: "ความยาก ★★★★★",
    fact: "ด่านสุดท้าย! แก้โจทย์ประยุกต์ตรีโกณมิติและกระโดดเหยียบหัวปราบบอส Lord Tangent (3 HP) เพื่อคว้าตำแหน่งเทพนิกะ!",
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

// SVG Mathematical Diagrams shown in Quiz Modal
const DIAGRAM_BANK = {
  "สามเหลี่ยมมุมฉาก": {
    title: "แผนภาพสามเหลี่ยมมุมฉาก (sin = ข้าม/ฉาก, cos = ชิด/ฉาก, tan = ข้าม/ชิด)",
    svg: `<svg viewBox="0 0 320 135" class="w-full max-h-36 mx-auto" xmlns="http://www.w3.org/2000/svg">
      <rect width="320" height="135" rx="14" fill="#f0f9ff"/>
      <polygon points="75,108 245,108 245,28" fill="#bae6fd" stroke="#0284c7" stroke-width="3"/>
      <rect x="231" y="94" width="14" height="14" fill="none" stroke="#0284c7" stroke-width="2"/>
      <path d="M105,108 A30,30 0 0,0 100,96" fill="none" stroke="#e11d48" stroke-width="2.5"/>
      <text x="115" y="102" font-size="13" font-weight="800" fill="#e11d48">θ</text>
      <text x="150" y="60" font-size="11" font-weight="800" fill="#0369a1" text-anchor="middle">ฉาก (Hypotenuse)</text>
      <text x="255" y="72" font-size="11" font-weight="800" fill="#0f766e">ข้าม</text>
      <text x="160" y="125" font-size="11" font-weight="800" fill="#1e3a8a" text-anchor="middle">ชิด (Adjacent)</text>
    </svg>`
  },
  "วงกลมหนึ่งหน่วย": {
    title: "วงกลมหนึ่งหน่วย & จตุภาคทั้ง 4 (x = cos θ, y = sin θ)",
    svg: `<svg viewBox="0 0 320 140" class="w-full max-h-36 mx-auto" xmlns="http://www.w3.org/2000/svg">
      <rect width="320" height="140" rx="14" fill="#fffbeb"/>
      <line x1="60" y1="70" x2="260" y2="70" stroke="#94a3b8" stroke-width="2"/>
      <line x1="160" y1="14" x2="160" y2="126" stroke="#94a3b8" stroke-width="2"/>
      <circle cx="160" cy="70" r="46" fill="rgba(251,191,36,0.18)" stroke="#d97706" stroke-width="2.5"/>
      <text x="214" y="74" font-size="10" font-weight="800" fill="#0f172a">0° (1,0)</text>
      <text x="160" y="12" font-size="10" font-weight="800" fill="#0f172a" text-anchor="middle">90° (0,1)</text>
      <text x="72" y="74" font-size="10" font-weight="800" fill="#0f172a">180° (-1,0)</text>
      <text x="160" y="135" font-size="10" font-weight="800" fill="#0f172a" text-anchor="middle">270° (0,-1)</text>
      <text x="184" y="54" font-size="10" font-weight="800" fill="#059669">Q1 (+,+)</text>
      <text x="122" y="54" font-size="10" font-weight="800" fill="#0284c7">Q2 (-,+)</text>
      <text x="122" y="92" font-size="10" font-weight="800" fill="#7c3aed">Q3 (-,-)</text>
      <text x="184" y="92" font-size="10" font-weight="800" fill="#e11d48">Q4 (+,-)</text>
    </svg>`
  },
  "เรเดียน": {
    title: "การแปลงองศา ↔ เรเดียน (π เรเดียน = 180°)",
    svg: `<svg viewBox="0 0 320 130" class="w-full max-h-36 mx-auto" xmlns="http://www.w3.org/2000/svg">
      <rect width="320" height="130" rx="14" fill="#ecfeff"/>
      <circle cx="160" cy="65" r="44" fill="#cffafe" stroke="#0891b2" stroke-width="2.5"/>
      <line x1="110" y1="65" x2="210" y2="65" stroke="#0e7490" stroke-width="1.5" stroke-dasharray="3 3"/>
      <line x1="160" y1="15" x2="160" y2="115" stroke="#0e7490" stroke-width="1.5" stroke-dasharray="3 3"/>
      <text x="218" y="69" font-size="11" font-weight="800" fill="#0e7490">0 / 2π</text>
      <text x="160" y="14" font-size="11" font-weight="800" fill="#0e7490" text-anchor="middle">π/2 (90°)</text>
      <text x="90" y="69" font-size="11" font-weight="800" fill="#0e7490">π (180°)</text>
      <text x="160" y="126" font-size="11" font-weight="800" fill="#0e7490" text-anchor="middle">3π/2 (270°)</text>
    </svg>`
  },
  "โจทย์ประยุกต์": {
    title: "แผนภาพมุมเงย (Elevation Angle): tan θ = สูง / ระยะห่าง",
    svg: `<svg viewBox="0 0 320 135" class="w-full max-h-36 mx-auto" xmlns="http://www.w3.org/2000/svg">
      <rect width="320" height="135" rx="14" fill="#fff1f2"/>
      <line x1="50" y1="108" x2="270" y2="108" stroke="#64748b" stroke-width="3"/>
      <rect x="225" y="26" width="22" height="82" rx="3" fill="#fb7185" stroke="#be123c" stroke-width="2"/>
      <line x1="80" y1="108" x2="225" y2="26" stroke="#0284c7" stroke-width="2.5" stroke-dasharray="5 4"/>
      <text x="116" y="102" font-size="12" font-weight="800" fill="#be123c">มุมเงย θ</text>
      <text x="262" y="72" font-size="11" font-weight="800" fill="#be123c">สูง h</text>
      <text x="155" y="124" font-size="11" font-weight="800" fill="#334155" text-anchor="middle">ระยะห่าง d</text>
    </svg>`
  }
};

// Unlockable Trigonometry Study Codex (8 Cards)
const CODEX_CARDS = [
  { id: "มุมพิเศษ", icon: "⭐", title: "ตารางมุมพิเศษ 0°–90°", summary: "sin 30°=1/2, sin 45°=√2/2, sin 60°=√3/2 • cos เรียงกลับด้านจาก sin • tan 30°=1/√3, tan 45°=1, tan 60°=√3" },
  { id: "สามเหลี่ยมมุมฉาก", icon: "📐", title: "อัตราส่วนสามเหลี่ยมมุมฉาก", summary: "sin = ข้าม/ฉาก, cos = ชิด/ฉาก, tan = ข้าม/ชิด • ส่วนกลับ: cosec = 1/sin, sec = 1/cos, cot = 1/tan" },
  { id: "เรเดียน", icon: "🌀", title: "องศา ↔ เรเดียน", summary: "π = 180°, π/2 = 90°, π/3 = 60°, π/4 = 45°, π/6 = 30°, 3π/2 = 270°, 2π = 360°" },
  { id: "วงกลมหนึ่งหน่วย", icon: "⭕", title: "วงกลมหนึ่งหน่วย & จตุภาค", summary: "จุดปลาย (cos θ, sin θ) • Q1 บวกหมด • Q2 sin+ • Q3 tan+ • Q4 cos+ (จำง่าย: All-Sin-Tan-Cos)" },
  { id: "เอกลักษณ์", icon: "🏛️", title: "เอกลักษณ์ตรีโกณมิติ", summary: "sin²θ + cos²θ = 1 • 1 + tan²θ = sec²θ • 1 + cot²θ = cosec²θ • sin 2θ = 2 sin θ cos θ" },
  { id: "โจทย์ประยุกต์", icon: "🏗️", title: "โจทย์มุมเงย & บันได", summary: "หาความสูงจากระยะห่างใช้ tan θ = สูง/ระยะ • หาความสูงจากความยาวบันไดใช้ sin θ = สูง/ยาว" },
  { id: "พีทาโกรัส", icon: "🔺", title: "ชุดเลขสามเหลี่ยมยอดฮิต", summary: "ชุดเลขที่ออกสอบบ่อย: (3, 4, 5), (5, 12, 13), (8, 15, 17), (7, 24, 25)" },
  { id: "โคฟังก์ชัน", icon: "🔄", title: "โคฟังก์ชัน (มุมประกอบ 90°)", summary: "sin(90°−θ) = cos θ, cos(90°−θ) = sin θ, tan(90°−θ) = cot θ" }
];

// Achievements
const ACHIEVEMENTS = [
  { id: "first_win", icon: "🏆", title: "เทพนิกะผู้พิชิต", desc: "ผ่านครบทั้ง 5 ด่านตรีโกณมิติสำเร็จ" },
  { id: "perfect_brain", icon: "🧠", title: "สมองคำนวณ 100%", desc: "ตอบโจทย์ถูกต้องครบ 100% (25/25)" },
  { id: "untouchable", icon: "🛡️", title: "ไร้รอยขีดข่วน", desc: "จบเกมโดยพลังชีวิตเต็ม 3.0 หัวใจ" },
  { id: "boss_slayer", icon: "👑", title: "ผู้ปราบ Lord Tangent", desc: "เอาชนะบอสยักษ์ท้ายด่าน 5 ได้สำเร็จ" },
  { id: "pathogen_hunter", icon: "⚡", title: "นักล่าตัวป่วนสมการ", desc: "เหยียบกำจัดศัตรูครบ 5 ตัวในรอบเดียว" },
  { id: "streak_master", icon: "🔥", title: "คอมโบตรีโกณ", desc: "ตอบโจทย์ถูกติดต่อกัน 5 ข้อขึ้นไป" },
  { id: "speedrunner", icon: "⏱️", title: "ความเร็วแสง π", desc: "จบโหมด Speedrun ภายในเวลา 3 นาที" },
  { id: "codex_scholar", icon: "📚", title: "ปราชญ์ตรีโกณมิติ", desc: "ปลดล็อกการ์ดความรู้ Codex ครบทุกใบ" }
];
