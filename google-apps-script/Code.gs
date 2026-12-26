/**
 * Google Apps Script สำหรับ Game Hub (Anatomy Adventure 3.0 + เทพนิกะ Trigonometry Quest 3.0)
 * รองรับหลายเกมในไฟล์ Google Sheet เดียวกันผ่านพารามิเตอร์ `sheet`:
 * - Anatomy Adventure: sheet = "Scores" (ค่าเริ่มต้น), questions = "Questions"
 * - เทพนิกะ Trigonometry: sheet = "TrigScores", questions = "TrigQuestions"
 */

const DEFAULT_SHEET = "Scores";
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
  "play_date",
  "classroom",
  "student_no",
  "game_mode",
  "clear_time_sec"
];

function getSheet_(name) {
  const safeName = ["Scores", "TrigScores", "LogicScores", "CellScores", "EarthScores"].includes(name) ? name : DEFAULT_SHEET;
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(safeName);
  if (!sheet) {
    sheet = ss.insertSheet(safeName);
    sheet.appendRow(HEADERS);
  }
  return sheet;
}

function jsonResponse_(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(
    ContentService.MimeType.JSON
  );
}

function doGet(e) {
  try {
    const params = (e && e.parameter) || {};
    const action = params.action || "scores";
    const sheetName = params.sheet || DEFAULT_SHEET;

    if (action === "questions") {
      const qTab =
        params.qsheet ||
        (sheetName === "TrigScores"
          ? "TrigQuestions"
          : sheetName === "LogicScores"
            ? "LogicQuestions"
            : sheetName === "CellScores"
              ? "CellQuestions"
              : sheetName === "EarthScores"
                ? "EarthQuestions"
                : "Questions");
      const ss = SpreadsheetApp.getActiveSpreadsheet();
      const qSheet = ss.getSheetByName(qTab);
      if (!qSheet) return jsonResponse_({ ok: true, questions: [] });
      const vals = qSheet.getDataRange().getValues();
      if (vals.length <= 1) return jsonResponse_({ ok: true, questions: [] });
      const questions = vals
        .slice(1)
        .filter((r) => r[0] && r[1] && r[2] && r[3] && r[4] && r[5])
        .map((r) => [
          String(r[0]).trim(),
          String(r[1]).trim(),
          String(r[2]).trim(),
          String(r[3]).trim(),
          String(r[4]).trim(),
          String(r[5]).trim(),
          Math.max(0, Math.min(3, Number(r[6]) || 0)),
          String(r[7] || "").trim()
        ]);
      return jsonResponse_({ ok: true, questions });
    }

    const sheet = getSheet_(sheetName);
    const values = sheet.getDataRange().getValues();
    if (values.length <= 1) return jsonResponse_({ ok: true, rows: [] });

    const headerRow = values[0];
    const rows = values.slice(1).map((row) => {
      const obj = {};
      headerRow.forEach((key, idx) => {
        obj[key] = row[idx];
      });
      obj.score = Number(obj.score) || 0;
      obj.total_questions = Number(obj.total_questions) || 25;
      obj.correct_answers = Number(obj.correct_answers) || 0;
      obj.wrong_answers = Number(obj.wrong_answers) || 0;
      obj.accuracy_percent = Number(obj.accuracy_percent) || 0;
      obj.max_streak = Number(obj.max_streak) || 0;
      obj.checkpoints = Number(obj.checkpoints) || 0;
      obj.clear_time_sec = Number(obj.clear_time_sec) || 0;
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
    const sheet = getSheet_(data.sheet || DEFAULT_SHEET);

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
        Number(data.total_questions) || 25,
        Number(data.correct_answers) || 0,
        Number(data.wrong_answers) || 0,
        Number(data.accuracy_percent) || 0,
        Number(data.max_streak) || 0,
        Number(data.checkpoints) || 0,
        Boolean(data.passed),
        String(data.learning_result || (data.passed ? "ผ่าน" : "ไม่ผ่าน")),
        String(data.review_topics || ""),
        String(data.play_date || new Date().toISOString()),
        String(data.classroom || ""),
        String(data.student_no || ""),
        String(data.game_mode || "challenge"),
        Number(data.clear_time_sec) || 0
      ];
      sheet.appendRow(row);
    }

    return jsonResponse_({ ok: true, round_id: roundId });
  } catch (err) {
    return jsonResponse_({ ok: false, error: String(err) });
  }
}
