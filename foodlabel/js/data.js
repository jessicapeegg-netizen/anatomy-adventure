// ตัวกลมผจญภัย: Food Label Quest 3.0 — 50 Verified English Food Label Questions (incl. all 20 original questions), 5 Levels, SVG Diagrams, Codex & Achievements

const GAME_THEME = {
  "id": "foodlabel",
  "startColors": [
    "#134e4a",
    "#0f766e",
    "#7c2d12",
    "#881337"
  ],
  "symbols": [
    "🏷️",
    "🥗",
    "🍎",
    "🥛",
    "%DV",
    "kcal"
  ],
  "orbEmoji": "🏷️",
  "orbName": "Label-Orb",
  "orbColor": "#fb7185",
  "orbDark": "#be123c",
  "orbHex": 16622767,
  "orbEmissive": 14753096,
  "orbBadgeBg": "rgba(190, 18, 60, 0.92)",
  "coinEmoji": "🍎",
  "coinLabel": "วิตามิน",
  "coinColor": "#facc15",
  "coinHex": 16436245,
  "bonusEmoji": "🥗",
  "bonusLabel": "โภชนาการดี",
  "bonusColor": "#4ade80",
  "bonusHex": 4906624,
  "bonusBadgeBg": "rgba(21, 128, 61, 0.92)",
  "hazardEmoji": "🍬",
  "hazardLabel": "น้ำตาลเกิน",
  "hazardColor": "#f43f5e",
  "hazardHex": 16007006,
  "hazardBadgeBg": "rgba(159, 18, 57, 0.92)",
  "enemyLabel": "ไขมันทรานส์"
};

const QUESTIONS_PER_LEVEL = 5;
const TOTAL_RUN_QUESTIONS = 25;

// Format: [topic, question, choiceA, choiceB, choiceC, choiceD, correctIndex(0-3), explanation]
const QUESTION_BANK = [
  // === 1. คำศัพท์ฉลากพื้นฐาน (10 ข้อ) ===
  ["คำศัพท์ฉลากพื้นฐาน", "บนฉลากเขียนว่า “Product Name: Orange Juice” หมายถึงอะไร?", "ชื่อสินค้า", "วันหมดอายุ", "ปริมาณน้ำตาล", "วิธีเก็บรักษา", 0, "Product Name คือชื่อของผลิตภัณฑ์ เช่น Orange Juice คือ น้ำส้ม"],
  ["คำศัพท์ฉลากพื้นฐาน", "คำว่า “Ingredients” บนฉลากหมายถึงอะไร?", "ส่วนประกอบ", "ปริมาณบรรจุ", "คำเตือน", "ราคา", 0, "Ingredients หมายถึงรายการส่วนประกอบที่ใช้ผลิตอาหารหรือเครื่องดื่ม"],
  ["คำศัพท์ฉลากพื้นฐาน", "“Serving Size: 1 bottle” หมายความว่าอย่างไร?", "1 หน่วยบริโภคเท่ากับ 1 ขวด", "มี 1 ขวดต่อกล่อง", "ดื่มได้ 1 วัน", "มีน้ำตาล 1 กรัม", 0, "Serving Size บอกปริมาณอาหารที่ถือเป็นหนึ่งหน่วยบริโภค"],
  ["คำศัพท์ฉลากพื้นฐาน", "“Net Weight 250 g” หมายถึงอะไร?", "น้ำหนักสุทธิ 250 กรัม", "น้ำหนักรวมกล่อง 250 กรัม", "มี 250 หน่วยบริโภค", "มีโซเดียม 250 กรัม", 0, "Net Weight คือปริมาณหรือน้ำหนักของเนื้อสินค้า ไม่รวมน้ำหนักบรรจุภัณฑ์"],
  ["คำศัพท์ฉลากพื้นฐาน", "คำว่า “Nutrition Facts” บนด้านหลังซองขนมหมายถึงอะไร?", "ข้อมูลโภชนาการ", "ชื่อโรงงานผู้ผลิต", "ราคาขายปลีก", "วิธีทิ้งขยะ", 0, "Nutrition Facts คือตารางข้อมูลโภชนาการที่บอกพลังงานและสารอาหารต่าง ๆ"],
  ["คำศัพท์ฉลากพื้นฐาน", "“Product of Thailand” บนฉลากอาหารมีความหมายว่าอย่างไร?", "ผลิตในประเทศไทย", "ห้ามนำเข้าประเทศไทย", "ขายเฉพาะในกรุงเทพฯ", "วันหมดอายุในไทย", 0, "Product of ... ใช้ระบุประเทศผู้ผลิตสินค้าชิ้นนั้น"],
  ["คำศัพท์ฉลากพื้นฐาน", "“Net Volume: 500 ml” มักพบบนสินค้าประเภทใดและหมายถึงอะไร?", "เครื่องดื่ม/ของเหลว ปริมาตรสุทธิ 500 มิลลิลิตร", "อาหารแห้ง หนัก 500 กิโลกรัม", "มีพลังงาน 500 แคลอรี", "เก็บได้นาน 500 วัน", 0, "Net Volume คือปริมาตรสุทธิของของเหลว ใช้หน่วย ml (มิลลิลิตร) หรือ L (ลิตร)"],
  ["คำศัพท์ฉลากพื้นฐาน", "“Manufactured by ...” บนฉลากหมายถึงข้อมูลส่วนใด?", "ผลิตโดย (ชื่อบริษัท/โรงงานผู้ผลิต)", "ส่วนผสมหลัก", "วิธีการอุ่นร้อน", "คำเตือนการแพ้อาหาร", 0, "Manufactured by ระบุชื่อผู้ผลิต ส่วน Distributed by ระบุผู้จัดจำหน่าย"],
  ["คำศัพท์ฉลากพื้นฐาน", "ในรายการ “Ingredients” ส่วนผสมที่เขียนไว้เป็นอันดับแรกสุดมักหมายถึงอะไร?", "ส่วนผสมที่มีปริมาณมากที่สุดในสินค้า", "ส่วนผสมที่มีน้อยที่สุด", "ส่วนผสมที่แพงที่สุด", "สารกันบูดเสมอ", 0, "โดยทั่วไป Ingredients จะเรียงลำดับปริมาณจากมากที่สุดไปน้อยที่สุด"],
  ["คำศัพท์ฉลากพื้นฐาน", "คำว่า “Directions for use” หรือ “How to prepare” หมายถึงอะไร?", "วิธีใช้หรือวิธีปรุงก่อนรับประทาน", "ปริมาณน้ำตาลทั้งหมด", "ประเทศที่ผลิต", "ราคาโปรโมชัน", 0, "Directions for use แนะนำขั้นตอนการชง อุ่น หรือเตรียมอาหารก่อนรับประทาน"],

  // === 2. ข้อมูลโภชนาการและสารอาหาร (10 ข้อ) ===
  ["ข้อมูลโภชนาการ", "คำว่า “Calories” บนฉลากเกี่ยวข้องกับอะไร?", "พลังงานที่ได้รับ", "ปริมาณเกลือ", "วันผลิต", "ชนิดบรรจุภัณฑ์", 0, "Calories (หรือ Energy / kcal) คือหน่วยบอกพลังงานที่ร่างกายได้รับจากอาหาร"],
  ["ข้อมูลโภชนาการ", "“Sugar” หมายถึงสารอาหารชนิดใด?", "น้ำตาล", "โซเดียม", "ไขมัน", "โปรตีน", 0, "Sugar แปลว่าน้ำตาล ควรสังเกตปริมาณเพื่อเลือกบริโภคอย่างเหมาะสม"],
  ["ข้อมูลโภชนาการ", "Nutrition Facts: Sodium 320 mg ข้อมูลนี้หมายถึงอะไร?", "มีโซเดียม 320 มิลลิกรัม", "มีเกลือ 320 กรัม", "มีพลังงาน 320 แคลอรี", "หนัก 320 มิลลิกรัม", 0, "Sodium คือโซเดียม (พบมากในเกลือและเครื่องปรุงรส) และ mg คือมิลลิกรัม"],
  ["ข้อมูลโภชนาการ", "“Low fat” ใช้สื่อความหมายใด?", "มีไขมันต่ำ", "ไม่มีน้ำตาล", "มีโปรตีนสูง", "มีโซเดียมต่ำ", 0, "Low fat หมายถึงมีปริมาณไขมันต่ำ ไม่ได้หมายความว่าไม่มีไขมันเลย (Fat free)"],
  ["ข้อมูลโภชนาการ", "ฉลากน้ำผลไม้ระบุ “No added sugar” หมายถึงอะไร?", "ไม่ได้เติมน้ำตาลเพิ่ม", "ไม่มีน้ำตาลตามธรรมชาติเลย", "ไม่มีแคลอรี", "ไม่มีรสหวาน", 0, "No added sugar คือไม่ได้เติมน้ำตาลเพิ่ม แต่ผลไม้อาจมีน้ำตาลธรรมชาติ (Fructose) อยู่ได้"],
  ["ข้อมูลโภชนาการ", "ถ้าต้องการเปรียบเทียบน้ำตาลระหว่างเครื่องดื่ม 2 ชนิด ควรดูข้อมูลใดเป็นหลัก?", "Sugar ต่อ serving (โดยเทียบขนาด serving ให้เท่ากัน)", "สีของฉลาก", "ชื่อแบรนด์", "ขนาดตัวอักษร", 0, "ควรเปรียบเทียบ Sugar ต่อ serving และตรวจสอบว่าขนาด serving หรือปริมาณทั้งขวดเท่ากันหรือไม่"],
  ["ข้อมูลโภชนาการ", "คำว่า “Dietary Fiber” ในตาราง Nutrition Facts หมายถึงอะไร?", "ใยอาหาร", "ไขมันอิ่มตัว", "คอเลสเตอรอล", "น้ำตาลเทียม", 0, "Dietary Fiber คือใยอาหาร ซึ่งช่วยเรื่องระบบขับถ่ายและการควบคุมน้ำตาลในเลือด"],
  ["ข้อมูลโภชนาการ", "“Saturated Fat” และ “Trans Fat” หมายถึงสารอาหารกลุ่มใด?", "ไขมันอิ่มตัว และ ไขมันทรานส์", "โปรตีน และ วิตามิน", "แคลเซียม และ ธาตุเหล็ก", "คาร์โบไฮเดรต และ น้ำ", 0, "Saturated Fat (ไขมันอิ่มตัว) และ Trans Fat (ไขมันทรานส์) ควรจำกัดการบริโภคเพื่อสุขภาพหัวใจ"],
  ["ข้อมูลโภชนาการ", "“% Daily Value (%DV)” บนตารางโภชนาการบอกข้อมูลอะไร?", "ร้อยละของปริมาณสารอาหารที่แนะนำต่อวัน", "ส่วนลดราคาสินค้าเป็นเปอร์เซ็นต์", "เปอร์เซ็นต์กำไรของร้านค้า", "จำนวนวันที่เก็บได้", 0, "% Daily Value บอกว่าอาหาร 1 หน่วยบริโภคให้สารอาหารคิดเป็นกี่เปอร์เซ็นต์ของที่ควรได้รับใน 1 วัน"],
  ["ข้อมูลโภชนาการ", "คำว่า “Cholesterol 0 mg” และ “High in Protein” สื่อความหมายใด?", "ไม่มีคอเลสเตอรอล และ มีโปรตีนสูง", "มีคอเลสเตอรอลสูง และ ไม่มีโปรตีน", "ไม่มีโซเดียม และ ไขมันสูง", "มีน้ำตาลสูง และ แคลอรีต่ำ", 0, "Cholesterol 0 mg = ไม่มีคอเลสเตอรอล ส่วน High in Protein = อุดมด้วยโปรตีน"],

  // === 3. สารก่อภูมิแพ้และคำเตือน (10 ข้อ) ===
  ["สารก่อภูมิแพ้และคำเตือน", "ฉลากระบุ “Contains: Milk, Soy” ผู้แพ้อาหารควรเข้าใจว่าอย่างไร?", "มีนมและถั่วเหลือง", "ไม่มีนมและถั่วเหลือง", "มีน้ำตาลจากนมเท่านั้น", "ผลิตในฟาร์มนม", 0, "Contains ใช้แจ้งสารก่อภูมิแพ้หรือส่วนประกอบที่มีอยู่ในสินค้าโดยตรง"],
  ["สารก่อภูมิแพ้และคำเตือน", "ข้อใดเป็นคำแปลที่ถูกต้องของ “May contain peanuts”?", "อาจมีถั่วลิสงปนอยู่", "มีแต่ถั่วลิสง", "ไม่มีถั่วลิสงแน่นอน", "ทำจากเนยถั่วเท่านั้น", 0, "May contain เป็นคำเตือนว่าอาจมีสารก่อภูมิแพ้นั้นปนเปื้อนจากสายการผลิตเดียวกัน"],
  ["สารก่อภูมิแพ้และคำเตือน", "ข้อความใดช่วยผู้ที่แพ้นมตัดสินใจเลือกขนมได้ปลอดภัยที่สุด?", "Allergen information: Contains milk", "Rich in calcium", "Creamy taste", "Best served cold", 0, "Allergen information และข้อความ Contains milk เป็นข้อมูลสำคัญโดยตรงสำหรับผู้แพ้นม"],
  ["สารก่อภูมิแพ้และคำเตือน", "คำว่า “Gluten-Free” บนฉลากขนมปังหรือธัญพืชหมายถึงอะไร?", "ปราศจากกลูเตน (เหมาะสำหรับผู้แพ้กลูเตน/แป้งสาลี)", "แถมกลูเตนฟรี", "มีแป้งสาลีเข้มข้น", "ไม่มีน้ำตาล", 0, "คำต่อท้าย -Free แปลว่า ปราศจาก เช่น Gluten-Free = ไม่มีกลูเตน, Sugar-Free = ไม่มีน้ำตาล"],
  ["สารก่อภูมิแพ้และคำเตือน", "“Contains: Wheat, Eggs, Tree Nuts” เตือนเรื่องสารก่อภูมิแพ้ใดบ้าง?", "ข้าวสาลี ไข่ และถั่วเปลือกแข็ง", "น้ำผึ้ง เกลือ และพริกไทย", "ปลา กุ้ง และหอย", "นม ถั่วเหลือง และงา", 0, "Wheat = ข้าวสาลี, Eggs = ไข่, Tree Nuts = ถั่วเปลือกแข็ง เช่น อัลมอนด์ วอลนัต เม็ดมะม่วงหิมพานต์"],
  ["สารก่อภูมิแพ้และคำเตือน", "“Contains: Shellfish” ผู้ที่แพ้อาหารประเภทใดควรหลีกเลี่ยง?", "สัตว์น้ำมีเปลือก (เช่น กุ้ง ปู หอย)", "ผลไม้รสเปรี้ยว", "ผลิตภัณฑ์จากนมวัว", "ถั่วลิสง", 0, "Shellfish หมายถึงสัตว์น้ำมีเปลือก เช่น กุ้ง (Shrimp), ปู (Crab), หอย (Clams/Oysters)"],
  ["สารก่อภูมิแพ้และคำเตือน", "“No Preservatives” บนฉลากอาหารหมายถึงอะไร?", "ไม่ใส่วัตถุกันเสีย", "ไม่ใส่สีผสมอาหาร", "ไม่มีรสชาติ", "ไม่ผ่านการปรุงสุก", 0, "Preservatives แปลว่า สารกันบูด/วัตถุกันเสีย ดังนั้น No Preservatives = ไม่ใส่วัตถุกันเสีย"],
  ["สารก่อภูมิแพ้และคำเตือน", "“No Artificial Colors or Flavors” หมายความว่าอย่างไร?", "ไม่เจือสีสังเคราะห์และไม่แต่งกลิ่นสังเคราะห์", "ไม่มีบรรจุภัณฑ์พลาสติก", "ไม่มีไขมันอิ่มตัว", "ห้ามแช่เย็น", 0, "Artificial Colors = สีสังเคราะห์, Artificial Flavors = กลิ่นสังเคราะห์"],
  ["สารก่อภูมิแพ้และคำเตือน", "คำเตือน “Warning: Choking hazard — not suitable for children under 3 years” หมายถึงอะไร?", "ระวังติดคอ ไม่เหมาะสำหรับเด็กอายุต่ำกว่า 3 ปี", "ห้ามกินตอนกลางคืน", "ต้องกินกับน้ำร้อนเท่านั้น", "เหมาะสำหรับทารกแรกเกิด", 0, "Choking hazard คืออันตรายจากการสำลักหรือติดคอ มักพบในเยลลี ลูกอม หรือขนมชิ้นเล็ก"],
  ["สารก่อภูมิแพ้และคำเตือน", "“Dairy-Free” และ “Suitable for Vegetarians” มีความหมายว่าอย่างไร?", "ปราศจากผลิตภัณฑ์นม และ เหมาะสำหรับผู้ทานมังสวิรัติ", "มีนมสดแท้ และ มีเนื้อสัตว์", "ไม่มีเกลือ และ ไม่มีพริก", "แช่แข็งได้ และ อุ่นไมโครเวฟได้", 0, "Dairy = ผลิตภัณฑ์จากนม (นม เนย ชีส), Vegetarians = ผู้รับประทานมังสวิรัติ"],

  // === 4. วันหมดอายุและการเก็บรักษา (10 ข้อ) ===
  ["วันหมดอายุและการเก็บรักษา", "ถ้าฉลากระบุ “Keep refrigerated” ควรทำอย่างไร?", "เก็บในตู้เย็น", "เก็บกลางแดด", "แช่ช่องแข็งเสมอ", "เปิดฝาทิ้งไว้", 0, "Keep refrigerated หมายถึงควรเก็บรักษาไว้ในตู้เย็น"],
  ["วันหมดอายุและการเก็บรักษา", "“Best before 20/10/2026” ให้ข้อมูลใด?", "ควรบริโภคก่อนวันที่ 20 ต.ค. 2026", "ผลิตวันที่ 20 ต.ค. 2026", "ห้ามขายวันที่ 20 ต.ค. 2026", "เปิดใช้ได้ 20 วัน", 0, "Best before (BBF) คือวันที่แนะนำให้บริโภคก่อน เพื่อรสชาติและคุณภาพที่ดีที่สุด"],
  ["วันหมดอายุและการเก็บรักษา", "“Consume within 3 days after opening” หมายถึงอะไร?", "เปิดแล้วควรบริโภคภายใน 3 วัน", "เก็บได้นาน 3 ปี", "เปิดได้วันละ 3 ครั้ง", "ผลิตทุก 3 วัน", 0, "หลังเปิดบรรจุภัณฑ์แล้ว ควรรับประทานให้หมดภายในระยะเวลาที่ระบุ (3 วัน)"],
  ["วันหมดอายุและการเก็บรักษา", "“Expiration Date” ต่างจาก “Best before” อย่างเหมาะสมที่สุดข้อใด?", "Expiration Date คือวันหมดอายุ ส่วน Best before เน้นคุณภาพดีที่สุดก่อนวันนั้น", "ทั้งสองหมายถึงวันผลิต", "Best before ห้ามบริโภคหลังวันนั้นเสมอ", "Expiration Date คือวันเปิดสินค้า", 0, "Expiration Date (EXP / Use by) คือวันหมดอายุเพื่อความปลอดภัย ส่วน Best before เน้นคุณภาพที่ดีที่สุด"],
  ["วันหมดอายุและการเก็บรักษา", "ตัวย่อ “MFG: 01/05/2026” และ “EXP: 01/05/2027” หมายถึงอะไรตามลำดับ?", "วันผลิต และ วันหมดอายุ", "วันหมดอายุ และ วันลดราคา", "น้ำหนัก และ ปริมาตร", "รหัสสินค้า และ เบอร์โทร", 0, "MFG (Manufacturing Date) = วันผลิต, EXP (Expiration Date) = วันหมดอายุ"],
  ["วันหมดอายุและการเก็บรักษา", "“Store in a cool, dry place away from direct sunlight” ควรเก็บอาหารนี้อย่างไร?", "เก็บในที่แห้งและเย็น หลีกเลี่ยงแสงแดดโดยตรง", "วางตากแดดริมหน้าต่าง", "แช่ในน้ำแข็งตลอดเวลา", "วางไว้ในห้องน้ำที่ชื้น", 0, "Cool, dry place = ที่เย็นและแห้ง, away from direct sunlight = พ้นจากแสงแดดโดยตรง"],
  ["วันหมดอายุและการเก็บรักษา", "“Keep frozen at -18°C. Do not refreeze after thawing.” มีข้อควรระวังอะไร?", "เก็บในช่องแช่แข็ง และห้ามนำไปแช่แข็งซ้ำหลังละลายแล้ว", "เก็บนอกตู้เย็นได้เลย", "ต้มให้เดือดแล้วแช่แข็งใหม่ได้เสมอ", "ห้ามแช่เย็นเด็ดขาด", 0, "Keep frozen = แช่แข็ง, Do not refreeze after thawing = ห้ามแช่แข็งซ้ำหลังละลายเพื่อป้องกันแบคทีเรีย"],
  ["วันหมดอายุและการเก็บรักษา", "“Shake well before use” บนขวดน้ำผลไม้หรือนมถั่วเหลืองหมายถึงอะไร?", "เขย่าขวดให้เข้ากันก่อนดื่ม", "ห้ามเขย่าขวดเด็ดขาด", "ต้องอุ่นในไมโครเวฟก่อนดื่ม", "ต้องเติมน้ำเปล่าก่อนดื่ม", 0, "Shake well before use แปลว่า เขย่าให้ดีก่อนใช้/ดื่ม เพื่อไม่ให้ตะกอนนอนก้น"],
  ["วันหมดอายุและการเก็บรักษา", "“Do not consume if seal is broken” เตือนผู้บริโภคเรื่องใด?", "ห้ามบริโภคหากผนึกฝาหรือซีลบรรจุภัณฑ์ฉีกขาด/ชำรุด", "ต้องแกะซีลทิ้งก่อนซื้อ", "กินได้เฉพาะเมื่อซีลขาด", "ห้ามเปิดฝาด้วยมือ", 0, "Seal is broken หมายถึงซีลป้องกันการแกะชำรุด ซึ่งอาจทำให้อาหารปนเปื้อนหรือเสื่อมคุณภาพ"],
  ["วันหมดอายุและการเก็บรักษา", "“Best served chilled” บนกระป๋องเครื่องดื่มหมายความว่าอย่างไร?", "อร่อยที่สุดเมื่อดื่มแบบแช่เย็น", "ต้องต้มให้ร้อนก่อนดื่ม", "ห้ามแช่เย็น", "เหมาะสำหรับทำอาหารเท่านั้น", 0, "Chilled แปลว่า แช่เย็น ดังนั้น Best served chilled คือแนะนำให้ดื่มแบบเย็นจะอร่อยที่สุด"],

  // === 5. การคำนวณหน่วยบริโภค (10 ข้อ) ===
  ["การคำนวณหน่วยบริโภค", "ถ้า 1 serving มี 120 calories และในถุงมี 2 servings จะได้รับพลังงานรวมเท่าไรเมื่อกินหมด?", "240 calories", "120 calories", "60 calories", "122 calories", 0, "กินหมดทั้งถุง (2 servings) จึงคูณ 120 × 2 = 240 calories"],
  ["การคำนวณหน่วยบริโภค", "ฉลากระบุ Serving Size 30 g, Servings Per Container 3, Sugar 8 g per serving หากกินหมดซองได้รับน้ำตาลกี่กรัม?", "24 g", "8 g", "11 g", "90 g", 0, "มี 3 หน่วยบริโภค หน่วยละ 8 g ดังนั้น 3 × 8 = 24 g"],
  ["การคำนวณหน่วยบริโภค", "ฉลากระบุ Sodium 480 mg ต่อ serving และมี 2 servings ต่อกล่อง หากบริโภคทั้งกล่อง จะได้รับ sodium เท่าไร?", "960 mg", "480 mg", "240 mg", "482 mg", 0, "ทั้งกล่องมี 2 servings จึงได้รับโซเดียม 480 × 2 = 960 mg"],
  ["การคำนวณหน่วยบริโภค", "ขนมซองหนึ่งมี 4 servings per container และให้พลังงาน 150 kcal ต่อ serving ถ้ากินหมดซองจะได้รับพลังงานกี่ kcal?", "600 kcal", "150 kcal", "300 kcal", "450 kcal", 0, "150 kcal × 4 servings = 600 kcal"],
  ["การคำนวณหน่วยบริโภค", "นมกล่องหนึ่งมี Serving Size 200 ml และ Net Volume 600 ml แสดงว่ากล่องนี้มีทั้งหมดกี่ servings?", "3 servings", "2 servings", "4 servings", "6 servings", 0, "จำนวน servings = 600 ml ÷ 200 ml = 3 servings"],
  ["การคำนวณหน่วยบริโภค", "ซีเรียล 1 serving (40 g) มี Protein 5 g หากกิน 80 g จะได้รับ Protein กี่กรัม?", "10 g", "5 g", "2.5 g", "20 g", 0, "กิน 80 g = 2 servings ดังนั้นได้รับโปรตีน 5 × 2 = 10 g"],
  ["การคำนวณหน่วยบริโภค", "เครื่องดื่มขวดหนึ่งมี 2 servings โดย 1 serving มี Sugar 12 g (คิดเป็น 3 ช้อนชา) ถ้าดื่มหมดขวดจะได้รับน้ำตาลกี่กรัม?", "24 g", "12 g", "6 g", "36 g", 0, "12 g × 2 servings = 24 g (หรือประมาณ 6 ช้อนชา)"],
  ["การคำนวณหน่วยบริโภค", "ขนม A มี Fat 6 g ต่อ serving (มี 2 servings/ซอง) ส่วนขนม B มี Fat 10 g ต่อซอง (1 serving) กินหมดซองใดได้ไขมันน้อยกว่า?", "ขนม B (10 g น้อยกว่า ขนม A ที่ได้ 12 g)", "ขนม A (6 g)", "เท่ากันทั้งคู่", "บอกไม่ได้", 0, "ขนม A ทั้งซองมีไขมัน 6 × 2 = 12 g ส่วนขนม B ทั้งซองมี 10 g ดังนั้นขนม B ไขมันน้อยกว่า"],
  ["การคำนวณหน่วยบริโภค", "บะหมี่กึ่งสำเร็จรูป 1 ซอง (1 serving) มี Sodium 1,200 mg คิดเป็นกี่เปอร์เซ็นต์ของขีดจำกัดต่อวัน (2,000 mg)?", "60%", "12%", "30%", "80%", 0, "(1,200 ÷ 2,000) × 100 = 60% ของโซเดียมที่แนะนำต่อวัน"],
  ["การคำนวณหน่วยบริโภค", "โยเกิร์ต 1 ถ้วย (1 serving) ให้ Calcium 20% DV หากรับประทานวันละ 2 ถ้วยจะได้ Calcium กี่ % DV?", "40% DV", "20% DV", "10% DV", "22% DV", 0, "20% DV × 2 ถ้วย = 40% DV"]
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

// 4 Food Label & Nutrition Adventurer Classes (Unique subject names + unique perk mix: timer, jump, crystal, heart)
const CHARACTERS = {
  explorer: {
    name: "นักสืบฉลากอาหาร",
    roleTag: "LABEL DETECTIVE",
    mark: "🔍",
    color: "#059669",
    accent: "#34d399",
    glow: "#10b981",
    perkTitle: "สมาธิเหนือเวลา",
    perkDesc: "ขยายเวลาโบนัสตอบไวจาก 10 วิ เป็น 14 วินาที",
    speedMul: 1.0,
    jumpMul: 1.0,
    dashCooldown: 1.4,
    startShield: 0,
    speedBonusSec: 14,
    defaultHat: "🧢",
    hats: [
      { emoji: "🧢", label: "หมวกแก๊ป (ต้นฉบับ)" },
      { emoji: "🤠", label: "หมวกคาวบอย" },
      { emoji: "🕶️", label: "แว่นนักสืบ" },
      { emoji: "🎓", label: "หมวกรับปริญญา" },
      { emoji: "🪖", label: "หมวกภาคสนาม" },
      { emoji: "👑", label: "มงกุฎแชมป์" }
    ]
  },
  scientist: {
    name: "นักโภชนาการ",
    roleTag: "NUTRITIONIST",
    mark: "🥗",
    color: "#0284c7",
    accent: "#38bdf8",
    glow: "#22d3ee",
    perkTitle: "พลังกระโดด",
    perkDesc: "กระโดดสูงขึ้น +7% พิชิตทุกแท่นสูง",
    speedMul: 1.0,
    jumpMul: 1.07,
    dashCooldown: 1.4,
    startShield: 0,
    defaultHat: "🎓",
    hats: [
      { emoji: "🎓", label: "หมวกรับปริญญา (ต้นฉบับ)" },
      { emoji: "👓", label: "แว่นนักโภชนาการ" },
      { emoji: "🥽", label: "แว่นแล็บอาหาร" },
      { emoji: "🎩", label: "หมวกทรงสูง" },
      { emoji: "🎧", label: "หูฟังโฟกัส" },
      { emoji: "👑", label: "มงกุฎแชมป์" }
    ]
  },
  hero: {
    name: "ผู้พิทักษ์สุขภาพ",
    roleTag: "HEALTH GUARDIAN",
    mark: "🛡️",
    color: "#2563eb",
    accent: "#facc15",
    glow: "#60a5fa",
    perkTitle: "นักล่าคริสตัล",
    perkDesc: "เก็บคริสตัล (+60) และพลังงาน (+23) ได้คะแนนเพิ่ม +50%",
    speedMul: 1.0,
    jumpMul: 1.0,
    dashCooldown: 1.4,
    startShield: 0,
    crystalBonus: 1.5,
    defaultHat: "🪖",
    hats: [
      { emoji: "🪖", label: "หมวกทหาร (ต้นฉบับ)" },
      { emoji: "⛑️", label: "หมวกเกราะผู้พิทักษ์" },
      { emoji: "👑", label: "มงกุฎสุขภาพ" },
      { emoji: "🕶️", label: "แว่นฮีโร่" },
      { emoji: "🧢", label: "หมวกแก๊ป" },
      { emoji: "🎧", label: "หูฟังคอมมานโด" }
    ]
  },
  wizard: {
    name: "เชฟจอมเวท",
    roleTag: "MASTER CHEF",
    mark: "👨‍🍳",
    color: "#6d28d9",
    accent: "#fbbf24",
    glow: "#c084fc",
    perkTitle: "พลังชีวิตล้นเปี่ยม",
    perkDesc: "เริ่มเกมด้วยพลังชีวิตพิเศษ 3.5 หัวใจ (+0.5 ❤️)",
    speedMul: 1.0,
    jumpMul: 1.0,
    dashCooldown: 1.4,
    startShield: 0,
    extraHeart: 0.5,
    defaultHat: "🎩",
    hats: [
      { emoji: "🎩", label: "หมวกทรงสูง (ต้นฉบับ)" },
      { emoji: "👑", label: "มงกุฎเชฟ" },
      { emoji: "🎓", label: "หมวกบัณฑิต" },
      { emoji: "🤠", label: "หมวกคาวบอย" },
      { emoji: "👓", label: "แว่นเชฟ" },
      { emoji: "🧢", label: "หมวกแก๊ป" }
    ]
  }
};

// 5 Hand-Crafted Food Label Quest Levels
const LEVELS = [
  {
    id: 1,
    biome: "bone",
    systemName: "คำศัพท์ฉลากพื้นฐาน",
    preferredTopics: ["คำศัพท์ฉลากพื้นฐาน", "ข้อมูลโภชนาการ"],
    name: "🏷️ ด่าน 1: ตลาดคำศัพท์ฉลากอาหาร",
    difficulty: "ความยาก ★☆☆☆☆",
    fact: "รู้จักคำศัพท์พื้นฐาน Product Name, Ingredients, Serving Size, Net Weight! เก็บ Label-Orb 5 ลูก + คริสตัล 💎 (+40) และหลบสารพิษ ☠️ (-25)",
    sky: ["#7dd3fc", "#fef9c3"],
    bgAccent: "#0284c7",
    platTop: "#f8fafc",
    platBody: "#cbd5e1",
    platBorder: "#64748b",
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
    systemName: "ข้อมูลโภชนาการ",
    preferredTopics: ["ข้อมูลโภชนาการ"],
    name: "🥗 ด่าน 2: หอคอย Nutrition Facts",
    difficulty: "ความยาก ★★☆☆☆",
    fact: "เจาะลึก Calories, Sugar, Sodium, Low fat และ % Daily Value! ใช้สปริงเด้งสูงเก็บคริสตัล 💎 และเหยียบศัตรูรับ +50",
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
    systemName: "สารก่อภูมิแพ้และคำเตือน",
    preferredTopics: ["สารก่อภูมิแพ้และคำเตือน"],
    name: "⚠️ ด่าน 3: เขตปลอดภัย Allergen Zone",
    difficulty: "ความยาก ★★★☆☆",
    fact: "แยก Contains vs May contain, Gluten-Free, Dairy-Free และคำเตือนสำคัญ! ใช้ Dash (Shift) และ Double Jump ข้ามแท่นลอย",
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
    systemName: "วันหมดอายุและการเก็บรักษา",
    preferredTopics: ["วันหมดอายุและการเก็บรักษา"],
    name: "📅 ด่าน 4: คลังความสด & วันหมดอายุ",
    difficulty: "ความยาก ★★★★☆",
    fact: "แยก Best Before (BBF) กับ Expiration Date (EXP) และอ่านคำแนะนำ Keep refrigerated / Cool dry place ให้แม่น!",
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
    systemName: "การคำนวณหน่วยบริโภค + บอส",
    preferredTopics: ["การคำนวณหน่วยบริโภค", "ข้อมูลโภชนาการ"],
    name: "👑 ด่าน 5: ลานคำนวณ Serving & บอส Sugar Monster",
    difficulty: "ความยาก ★★★★★",
    fact: "ด่านสุดท้าย! คำนวณ Calories / Sugar / Sodium ทั้งซองจาก Servings Per Container แล้วกระโดดเหยียบหัวปราบบอส Sugar Monster (3 HP)!",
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

// SVG Food Label Diagrams (Nutrition Facts, Best Before vs EXP, Allergen Warning)
const DIAGRAM_BANK = {
  "ข้อมูลโภชนาการ": {
    title: "ตัวอย่างตาราง Nutrition Facts ที่ควรอ่านทุกครั้ง",
    svg: `<svg viewBox="0 0 320 112" class="w-full max-h-32 mx-auto" xmlns="http://www.w3.org/2000/svg">
      <rect width="320" height="112" rx="12" fill="#ffffff" stroke="#0f172a" stroke-width="2"/>
      <rect x="0" y="0" width="320" height="24" rx="10" fill="#0f172a"/>
      <text x="160" y="16" font-size="12" font-weight="800" fill="#fff" text-anchor="middle">NUTRITION FACTS (ข้อมูลโภชนาการ)</text>
      <text x="16" y="42" font-size="10" font-weight="700" fill="#0369a1">Serving Size: 1 pack (30 g)  |  Servings Per Container: 2</text>
      <line x1="12" y1="49" x2="308" y2="49" stroke="#cbd5e1" stroke-width="1.5"/>
      <text x="16" y="66" font-size="11" font-weight="800" fill="#0f172a">Calories: 150 kcal</text>
      <text x="180" y="66" font-size="10" font-weight="800" fill="#e11d48">Total = 150 × 2 = 300</text>
      <text x="16" y="84" font-size="10" font-weight="700" fill="#334155">Sugar: 8 g   •   Sodium: 240 mg   •   Protein: 4 g</text>
      <text x="16" y="101" font-size="9.5" font-weight="700" fill="#059669">%DV = ร้อยละของปริมาณที่แนะนำต่อวัน</text>
    </svg>`
  },
  "สารก่อภูมิแพ้และคำเตือน": {
    title: "ป้ายเตือนสารก่อภูมิแพ้ (Contains vs May Contain)",
    svg: `<svg viewBox="0 0 320 96" class="w-full max-h-24 mx-auto" xmlns="http://www.w3.org/2000/svg">
      <rect width="320" height="96" rx="14" fill="#fff1f2"/>
      <rect x="12" y="12" width="296" height="32" rx="8" fill="#ffe4e6" stroke="#e11d48" stroke-width="1.5"/>
      <text x="160" y="32" font-size="11" font-weight="800" fill="#9f1239" text-anchor="middle">Contains: Milk, Soy = มีส่วนผสมนี้โดยตรง!</text>
      <rect x="12" y="52" width="296" height="32" rx="8" fill="#fef3c7" stroke="#d97706" stroke-width="1.5"/>
      <text x="160" y="72" font-size="11" font-weight="800" fill="#92400e" text-anchor="middle">May contain peanuts = อาจปนเปื้อนจากสายการผลิต</text>
    </svg>`
  },
  "วันหมดอายุและการเก็บรักษา": {
    title: "ความต่างของ MFG • BBF (Best Before) • EXP (Expiration)",
    svg: `<svg viewBox="0 0 320 96" class="w-full max-h-24 mx-auto" xmlns="http://www.w3.org/2000/svg">
      <rect width="320" height="96" rx="14" fill="#f0fdf4"/>
      <rect x="10" y="14" width="94" height="68" rx="10" fill="#dbeafe"/>
      <text x="57" y="42" font-size="11" font-weight="800" fill="#1d4ed8" text-anchor="middle">MFG</text>
      <text x="57" y="60" font-size="9.5" font-weight="700" fill="#1e3a8a" text-anchor="middle">วันผลิต</text>
      <rect x="113" y="14" width="94" height="68" rx="10" fill="#fef3c7"/>
      <text x="160" y="42" font-size="11" font-weight="800" fill="#b45309" text-anchor="middle">Best Before</text>
      <text x="160" y="60" font-size="9" font-weight="700" fill="#78350f" text-anchor="middle">ควรบริโภคก่อน</text>
      <rect x="216" y="14" width="94" height="68" rx="10" fill="#ffe4e6"/>
      <text x="263" y="42" font-size="11" font-weight="800" fill="#be123c" text-anchor="middle">EXP</text>
      <text x="263" y="60" font-size="9.5" font-weight="700" fill="#881337" text-anchor="middle">วันหมดอายุ</text>
    </svg>`
  }
};

// Unlockable Food Label Codex (8 Study Cards)
const CODEX_CARDS = [
  { id: "คำศัพท์ฉลากพื้นฐาน", icon: "🏷️", title: "คำศัพท์ฉลากพื้นฐาน", summary: "Product Name (ชื่อสินค้า) • Ingredients (ส่วนประกอบ เรียงจากมากไปน้อย) • Net Weight/Volume (น้ำหนัก/ปริมาตรสุทธิ)" },
  { id: "ข้อมูลโภชนาการ", icon: "🥗", title: "Nutrition Facts & %DV", summary: "Calories (พลังงาน) • Sugar (น้ำตาล) • Sodium (โซเดียม mg) • Dietary Fiber (ใยอาหาร) • %DV (ร้อยละที่แนะนำต่อวัน)" },
  { id: "สารก่อภูมิแพ้และคำเตือน", icon: "⚠️", title: "Allergen Information", summary: "Contains = มีสารนี้โดยตรง • May contain = อาจปนเปื้อน • -Free (Gluten-Free / Dairy-Free) = ปราศจากสารนั้น" },
  { id: "วันหมดอายุและการเก็บรักษา", icon: "📅", title: "MFG • BBF • EXP & Storage", summary: "MFG = วันผลิต • Best Before = คุณภาพดีที่สุดก่อนวันนี้ • EXP = วันหมดอายุ • Keep refrigerated = แช่เย็น" },
  { id: "การคำนวณหน่วยบริโภค", icon: "🧮", title: "สูตรคำนวณทั้งซอง (Serving Math)", summary: "ปริมาณสารอาหารทั้งหมดในซอง = ค่าต่อ 1 Serving × จำนวน Servings Per Container" },
  { id: "ตัวย่อฉลากอาหาร", icon: "🔤", title: "ตัวย่อภาษาอังกฤษที่พบบ่อย", summary: "g (กรัม) • mg (มิลลิกรัม) • ml (มิลลิลิตร) • kcal (กิโลแคลอรี) • MFG (วันผลิต) • BBF (ควรบริโภคก่อน) • EXP (หมดอายุ)" },
  { id: "คำกล่าวอ้างโภชนาการ", icon: "💚", title: "Low Fat vs No Added Sugar", summary: "Low fat = ไขมันต่ำ (ยังมีบ้าง) • No added sugar = ไม่เติมน้ำตาลเพิ่ม (อาจมีน้ำตาลธรรมชาติจากผลไม้)" },
  { id: "สูตรคำนวณทั้งซอง", icon: "🛒", title: "ทริคเลือกซื้ออาหารอย่างฉลาด", summary: "เทียบน้ำตาล/โซเดียมโดยดูขนาด Serving ให้เท่ากัน และสังเกตว่า 1 ซองมีกี่ Serving เสมอ!" }
];

// Achievements
const ACHIEVEMENTS = [
  { id: "first_win", icon: "🏆", title: "เซียนอ่านฉลากอาหาร", desc: "ผ่านครบทั้ง 5 ด่าน ตัวกลมผจญภัยสำเร็จ" },
  { id: "perfect_brain", icon: "🧠", title: "โภชนาการเป๊ะ 100%", desc: "ตอบโจทย์ฉลากอาหารภาษาอังกฤษถูกต้อง 100% (25/25)" },
  { id: "untouchable", icon: "🛡️", title: "สุขภาพแข็งแรงเต็มร้อย", desc: "จบเกมโดยพลังชีวิตเต็มเปี่ยม" },
  { id: "boss_slayer", icon: "👑", title: "ผู้ปราบ Sugar Monster", desc: "เอาชนะบอสน้ำตาลยักษ์ท้ายด่าน 5 ได้สำเร็จ" },
  { id: "pathogen_hunter", icon: "⚡", title: "นักปราบไขมันทรานส์", desc: "เหยียบกำจัดศัตรูครบ 5 ตัวในรอบเดียว" },
  { id: "streak_master", icon: "🔥", title: "คอมโบอ่านฉลากไว", desc: "ตอบโจทย์ถูกติดต่อกัน 5 ข้อขึ้นไป" },
  { id: "speedrunner", icon: "⏱️", title: "ช้อปไวสายฟ้าแลบ", desc: "จบโหมด Speedrun ภายในเวลา 3 นาที" },
  { id: "codex_scholar", icon: "📚", title: "คลังคำศัพท์ฉลากครบชุด", desc: "ปลดล็อกการ์ดความรู้ Food Label Codex ครบทุกใบ" }
];
