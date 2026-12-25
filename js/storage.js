// Leaderboard & Player Preferences persistence (LocalStorage + Google Sheets Web App)

const LeaderboardStorage = (() => {
  const STORAGE_KEY = "anatomy_adventure_leaderboard_v1";
  const PROFILE_KEY = "anatomy_adventure_profile_v1";

  function getScriptUrl() {
    return typeof GAME_CONFIG !== "undefined" && GAME_CONFIG.GOOGLE_SCRIPT_URL
      ? GAME_CONFIG.GOOGLE_SCRIPT_URL.trim()
      : "";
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
      const updated = [record, ...current].slice(0, 100);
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
    const merged = Array.from(map.values()).slice(0, 200);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
    } catch (e) {
      // Ignore storage errors
    }
    return merged;
  }

  async function fetchRemote() {
    const url = getScriptUrl();
    if (!url) {
      return { isOk: false, remote: false, data: load() };
    }
    try {
      const res = await fetch(url, { method: "GET" });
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

  async function save(record) {
    const localResult = saveLocal(record);
    const url = getScriptUrl();
    if (!url) {
      return {
        isOk: localResult.isOk,
        synced: false,
        configured: false,
        data: localResult.data
      };
    }

    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(record)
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
      return {
        isOk: localResult.isOk,
        synced: false,
        configured: true,
        data: localResult.data
      };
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
    } catch (e) {
      // Ignore storage quota errors
    }
  }

  function exportCSV(rows) {
    const headers = [
      "ลำดับ",
      "ชื่อผู้เล่น",
      "คะแนน",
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
          Number(r.score) || 0,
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

    const blob = new Blob(["\uFEFF" + lines.join("\n")], {
      type: "text/csv;charset=utf-8;"
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `anatomy-adventure-scores-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  return { load, save, fetchRemote, clear, loadProfile, saveProfile, exportCSV };
})();
