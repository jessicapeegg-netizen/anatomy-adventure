// LocalStorage + Google Sheets Sync for ตัวกลมผจญภัย: Food Label Quest 3.0 (FoodLabelScores tab)

const LeaderboardStorage = (() => {
  const STORAGE_KEY = "foodlabel_quest_leaderboard_v1";
  const PROFILE_KEY = "foodlabel_quest_profile_v1";
  const CODEX_KEY = "foodlabel_quest_codex_v1";
  const ACHIEVEMENTS_KEY = "foodlabel_quest_achievements_v1";

  function getScriptUrl() {
    return typeof GAME_CONFIG !== "undefined" && GAME_CONFIG.GOOGLE_SCRIPT_URL
      ? GAME_CONFIG.GOOGLE_SCRIPT_URL.trim()
      : "";
  }

  function getSheetName() {
    return (typeof GAME_CONFIG !== "undefined" && GAME_CONFIG.SHEET_NAME) || "FoodLabelScores";
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.filter(Boolean) : [];
    } catch (e) {
      return [];
    }
  }

  function saveLocal(record) {
    try {
      const current = load().filter((r) => r && r.round_id !== record.round_id);
      const updated = [record, ...current].slice(0, 150);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return { isOk: true, data: updated };
    } catch (e) {
      return { isOk: false, data: load() };
    }
  }

  function mergeAndCache(remoteRows) {
    const localRows = load();
    const map = new Map();
    [...localRows, ...remoteRows].forEach((r) => {
      if (r && r.round_id) {
        map.set(String(r.round_id), r);
      }
    });
    const merged = Array.from(map.values()).slice(0, 250);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
    } catch (e) {}
    return merged;
  }

  async function fetchRemote() {
    const url = getScriptUrl();
    if (!url) return { isOk: false, remote: false, data: load() };
    try {
      const sep = url.includes("?") ? "&" : "?";
      const res = await fetch(`${url}${sep}sheet=${encodeURIComponent(getSheetName())}`, {
        method: "GET"
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      if (json && json.ok && Array.isArray(json.rows)) {
        const merged = mergeAndCache(json.rows);
        return { isOk: true, remote: true, data: merged };
      }
      return { isOk: false, remote: true, data: load() };
    } catch (e) {
      return { isOk: false, remote: true, data: load() };
    }
  }

  async function fetchRemoteQuestions() {
    const url = getScriptUrl();
    if (!url) return [];
    try {
      const sep = url.includes("?") ? "&" : "?";
      const qTab = (typeof GAME_CONFIG !== "undefined" && GAME_CONFIG.QUESTIONS_SHEET) || "FoodLabelQuestions";
      const res = await fetch(`${url}${sep}action=questions&qsheet=${encodeURIComponent(qTab)}`, {
        method: "GET"
      });
      if (!res.ok) return [];
      const json = await res.json();
      if (json && json.ok && Array.isArray(json.questions)) {
        return json.questions.filter((q) => Array.isArray(q) && q.length >= 8);
      }
      return [];
    } catch (e) {
      return [];
    }
  }

  async function save(record) {
    const tagged = { ...record, sheet: getSheetName() };
    const localResult = saveLocal(tagged);
    const url = getScriptUrl();
    if (!url) {
      return { isOk: localResult.isOk, synced: false, configured: false, data: localResult.data };
    }

    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(tagged)
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      const refreshed = await fetchRemote();
      return {
        isOk: Boolean(json && json.ok),
        synced: Boolean(json && json.ok),
        configured: true,
        data: refreshed.data
      };
    } catch (e) {
      return { isOk: localResult.isOk, synced: false, configured: true, data: localResult.data };
    }
  }

  function clear() {
    try {
      localStorage.removeItem(STORAGE_KEY);
      return { isOk: true, data: [] };
    } catch (e) {
      return { isOk: false, data: load() };
    }
  }

  function loadProfile() {
    try {
      const raw = localStorage.getItem(PROFILE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function saveProfile(profile) {
    try {
      localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
    } catch (e) {}
  }

  function loadCodex() {
    try {
      const raw = localStorage.getItem(CODEX_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function unlockCodex(id) {
    const current = new Set(loadCodex());
    const isNew = !current.has(id);
    current.add(id);
    try {
      localStorage.setItem(CODEX_KEY, JSON.stringify([...current]));
    } catch (e) {}
    return { isNew, list: [...current] };
  }

  function loadAchievements() {
    try {
      const raw = localStorage.getItem(ACHIEVEMENTS_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function unlockAchievement(id) {
    const current = new Set(loadAchievements());
    const isNew = !current.has(id);
    current.add(id);
    try {
      localStorage.setItem(ACHIEVEMENTS_KEY, JSON.stringify([...current]));
    } catch (e) {}
    return { isNew, list: [...current] };
  }

  function exportCSV(rows) {
    const headers = [
      "ลำดับ",
      "ชื่อผู้เล่น",
      "ห้องเรียน",
      "เลขที่",
      "โหมด",
      "คะแนน",
      "เวลา (วิ)",
      "ตอบถูก",
      "ตอบผิด",
      "ความแม่นยำ (%)",
      "Streak สูงสุด",
      "ผลการเล่น",
      "หัวข้อที่ควรทบทวน",
      "วันที่เล่น"
    ];

    const escapeCell = (val) => {
      const str = String(val ?? "");
      return /[",\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
    };

    const lines = [
      headers.map(escapeCell).join(","),
      ...rows.map((r, i) =>
        [
          i + 1,
          r.player_name || "นักผจญภัย",
          r.classroom || "-",
          r.student_no || "-",
          r.game_mode || "challenge",
          Number(r.score) || 0,
          Number(r.clear_time_sec) ? Number(r.clear_time_sec).toFixed(1) : "-",
          Number(r.correct_answers) || 0,
          Number(r.wrong_answers) || 0,
          Number(r.accuracy_percent) || 0,
          Number(r.max_streak) || 0,
          r.passed ? "ผ่าน" : "ไม่ผ่าน",
          r.review_topics || "",
          r.play_date || ""
        ]
          .map(escapeCell)
          .join(",")
      )
    ];

    const blob = new Blob(["\uFEFF" + lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `foodlabel-quest-scores-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  return {
    load,
    save,
    fetchRemote,
    fetchRemoteQuestions,
    clear,
    loadProfile,
    saveProfile,
    loadCodex,
    unlockCodex,
    loadAchievements,
    unlockAchievement,
    exportCSV
  };
})();
