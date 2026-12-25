/**
 * Google Apps Script สำหรับ Anatomy Adventure - Scoreboard
 * วิธีติดตั้ง:
 * 1. เปิด Google Sheet: https://docs.google.com/spreadsheets/d/1oAty-9LEQlvARrvENZiWPfxRLde5Dn6UpRep3jy3Iho/edit
 * 2. เมนู ส่วนขยาย (Extensions) -> Apps Script
 * 3. ลบโค้ดเดิมออกแล้ววางโค้ดนี้ทั้งหมด -> กดบันทึก (Ctrl+S)
 * 4. กด ทำให้ใช้งานได้ (Deploy) -> การทำให้ใช้งานได้รายการใหม่ (New deployment)
 * 5. เลือกประเภท: เว็บแอป (Web app)
 *    - ดำเนินการในฐานะ (Execute as): ฉัน (Me)
 *    - ผู้ที่มีสิทธิ์เข้าถึง (Who has access): ทุกคน (Anyone)
 * 6. กด Deploy แล้วคัดลอก Web app URL มาใส่ในไฟล์ js/config.js ที่ช่อง GOOGLE_SCRIPT_URL
 */

const SHEET_NAME = "Scores";
const HEADERS = [
  "round_id",
  "player_name",
  "score",
  "total_questions",
  "correct_answers",
  "wrong_answers",
  "accuracy_percent",
  "max_streak",
  "checkpoints",
  "passed",
  "learning_result",
  "review_topics",
  "play_date"
];

function getSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
    sheet.appendRow(HEADERS);
  }
  return sheet;
}

function jsonResponse_(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(
    ContentService.MimeType.JSON
  );
}

function doGet() {
  try {
    const sheet = getSheet_();
    const values = sheet.getDataRange().getValues();
    if (values.length <= 1) {
      return jsonResponse_({ ok: true, rows: [] });
    }

    const headerRow = values[0];
    const rows = values.slice(1).map((row) => {
      const obj = {};
      headerRow.forEach((key, idx) => {
        obj[key] = row[idx];
      });
      obj.score = Number(obj.score) || 0;
      obj.total_questions = Number(obj.total_questions) || 20;
      obj.correct_answers = Number(obj.correct_answers) || 0;
      obj.wrong_answers = Number(obj.wrong_answers) || 0;
      obj.accuracy_percent = Number(obj.accuracy_percent) || 0;
      obj.max_streak = Number(obj.max_streak) || 0;
      obj.checkpoints = Number(obj.checkpoints) || 0;
      obj.passed = obj.passed === true || String(obj.passed).toLowerCase() === "true";
      return obj;
    });

    return jsonResponse_({ ok: true, rows });
  } catch (err) {
    return jsonResponse_({ ok: false, error: String(err) });
  }
}

function doPost(e) {
  try {
    const raw = (e && e.postData && e.postData.contents) || "{}";
    const data = JSON.parse(raw);
    const sheet = getSheet_();

    // Prevent duplicate round_id entries
    const roundId = String(data.round_id || `round-${Date.now()}`);
    const existingIds = sheet
      .getRange(1, 1, Math.max(1, sheet.getLastRow()), 1)
      .getValues()
      .flat()
      .map(String);

    if (!existingIds.includes(roundId)) {
      const row = [
        roundId,
        String(data.player_name || "นักผจญภัย").slice(0, 40),
        Number(data.score) || 0,
        Number(data.total_questions) || 20,
        Number(data.correct_answers) || 0,
        Number(data.wrong_answers) || 0,
        Number(data.accuracy_percent) || 0,
        Number(data.max_streak) || 0,
        Number(data.checkpoints) || 0,
        Boolean(data.passed),
        String(data.learning_result || (data.passed ? "ผ่าน" : "ไม่ผ่าน")),
        String(data.review_topics || ""),
        String(data.play_date || new Date().toISOString())
      ];
      sheet.appendRow(row);
    }

    return jsonResponse_({ ok: true, round_id: roundId });
  } catch (err) {
    return jsonResponse_({ ok: false, error: String(err) });
  }
}
