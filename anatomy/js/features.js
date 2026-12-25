// Anatomy Adventure 3.0 Features: Codex, Achievements, Weak-Topic Analytics, Wrong-Answer Tutor & Teacher Dashboard

const GameFeatures = (() => {
  function esc(val) {
    const d = document.createElement("div");
    d.textContent = val;
    return d.innerHTML;
  }

  // === ACHIEVEMENT TOAST & CABINET ===
  function showAchievementToast(badge) {
    const el = document.getElementById("achievementToast");
    if (!el || !badge) return;
    el.innerHTML = `<span class="text-2xl">${badge.icon}</span><div><p class="text-[11px] font-bold uppercase tracking-wider text-amber-300">ปลดล็อกเหรียญตราใหม่!</p><p class="text-sm font-extrabold text-white">${esc(badge.title)}</p></div>`;
    el.classList.add("show");
    clearTimeout(showAchievementToast.timer);
    showAchievementToast.timer = setTimeout(() => el.classList.remove("show"), 3200);
  }

  function unlockAchievement(id, muted = false) {
    const badge = ACHIEVEMENTS.find((a) => a.id === id);
    if (!badge) return;
    const res = LeaderboardStorage.unlockAchievement(id);
    if (res.isNew) {
      showAchievementToast(badge);
      SoundFX.play("achievement", muted);
    }
  }

  function renderAchievementsModal() {
    const unlocked = new Set(LeaderboardStorage.loadAchievements());
    const grid = document.getElementById("achievementsGrid");
    const countEl = document.getElementById("achievementsCount");
    if (!grid) return;
    if (countEl) countEl.textContent = `${unlocked.size} / ${ACHIEVEMENTS.length} เหรียญ`;
    grid.innerHTML = ACHIEVEMENTS.map((a) => {
      const ok = unlocked.has(a.id);
      return `<div class="rounded-2xl border-2 p-4 text-left transition ${
        ok ? "border-amber-300 bg-amber-50" : "border-slate-200 bg-slate-50 opacity-60"
      }">
        <div class="flex items-center gap-3">
          <span class="text-3xl">${ok ? a.icon : "🔒"}</span>
          <div>
            <p class="text-sm font-extrabold text-slate-900">${esc(a.title)}</p>
            <p class="text-xs text-slate-600">${esc(a.desc)}</p>
          </div>
        </div>
      </div>`;
    }).join("");
  }

  // === ANATOMY CODEX ===
  function unlockCodexByTopic(topic, muted = false) {
    const mapTopic = (t) => {
      if (["ฮอร์โมน", "ภาวะธำรงดุล", "ผิวหนัง", "ขับถ่าย"].includes(t)) return "ขับถ่าย";
      if (["ภูมิคุ้มกัน", "เลือด", "ความสัมพันธ์"].includes(t)) return "เลือด";
      return t;
    };
    const key = mapTopic(topic);
    const exists = CODEX_CARDS.some((c) => c.id === key);
    if (!exists) return;
    const res = LeaderboardStorage.unlockCodex(key);
    if (res.list.length >= CODEX_CARDS.length) {
      unlockAchievement("codex_scholar", muted);
    }
  }

  function renderCodexModal() {
    const unlocked = new Set(LeaderboardStorage.loadCodex());
    const grid = document.getElementById("codexGrid");
    const countEl = document.getElementById("codexCount");
    if (!grid) return;
    if (countEl) countEl.textContent = `ปลดล็อกแล้ว ${unlocked.size} / ${CODEX_CARDS.length} บทเรียน`;
    grid.innerHTML = CODEX_CARDS.map((card) => {
      const ok = unlocked.has(card.id);
      const diag = DIAGRAM_BANK[card.id];
      return `<div class="rounded-2xl border-2 p-4 text-left ${
        ok ? "border-teal-200 bg-white" : "border-slate-200 bg-slate-100/80"
      }">
        <div class="flex items-center justify-between">
          <span class="text-base font-extrabold text-slate-900">${card.icon} ${esc(card.title)}</span>
          <span class="rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
            ok ? "bg-teal-100 text-teal-800" : "bg-slate-200 text-slate-500"
          }">${ok ? "ปลดล็อกแล้ว" : "ยังไม่ปลดล็อก"}</span>
        </div>
        ${
          ok
            ? `<p class="mt-2 text-xs leading-relaxed text-slate-600">${esc(card.summary)}</p>${
                diag ? `<div class="mt-2">${diag.svg}</div>` : ""
              }`
            : `<p class="mt-2 text-xs text-slate-400">ตอบคำถามหมวด "${esc(card.id)}" ในเกมให้ถูกต้องเพื่อปลดล็อกสรุปความรู้</p>`
        }
      </div>`;
    }).join("");
  }

  // === WEAK-TOPIC ANALYTICS & WRONG-ANSWER TUTOR ===
  function renderTopicAnalytics(containerId, topicStats) {
    const el = document.getElementById(containerId);
    if (!el) return;
    const entries = Object.entries(topicStats || {});
    if (!entries.length) {
      el.innerHTML = '<p class="text-xs text-slate-500">ยังไม่มีสถิติการตอบคำถามในรอบนี้</p>';
      return;
    }
    el.innerHTML = entries
      .sort((a, b) => a[1].correct / a[1].total - b[1].correct / b[1].total)
      .map(([topic, stat]) => {
        const pct = Math.round((stat.correct / stat.total) * 100);
        const barColor = pct >= 80 ? "bg-emerald-500" : pct >= 50 ? "bg-amber-400" : "bg-rose-500";
        return `<div class="mb-2.5">
          <div class="flex justify-between text-xs font-bold text-slate-700">
            <span>${esc(topic)}</span>
            <span>${stat.correct}/${stat.total} (${pct}%)</span>
          </div>
          <div class="mt-1 h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
            <div class="h-full rounded-full ${barColor}" style="width:${pct}%"></div>
          </div>
        </div>`;
      })
      .join("");
  }

  function renderWrongReviewModal(wrongQuestions) {
    const list = document.getElementById("wrongReviewList");
    if (!list) return;
    if (!wrongQuestions || !wrongQuestions.length) {
      list.innerHTML =
        '<p class="rounded-2xl bg-emerald-50 p-6 text-center font-bold text-emerald-800">🎉 ยอดเยี่ยม! รอบนี้คุณไม่มีข้อที่ตอบผิดเลย</p>';
      return;
    }
    list.innerHTML = wrongQuestions
      .map(
        (item, i) => `<div class="rounded-2xl border-2 border-rose-100 bg-white p-4 text-left">
          <span class="rounded-full bg-teal-100 px-2.5 py-0.5 text-xs font-bold text-teal-800">${esc(item.topic)}</span>
          <p class="mt-2 font-extrabold text-slate-900">${i + 1}. ${esc(item.prompt)}</p>
          <p class="mt-1 text-sm font-bold text-emerald-700">✓ คำตอบที่ถูกต้อง: ${esc(item.correctText)}</p>
          <p class="mt-1 text-xs leading-relaxed text-slate-600">${esc(item.explanation)}</p>
        </div>`
      )
      .join("");
  }

  // === TEACHER DASHBOARD ===
  let dashboardRows = [];

  async function loadTeacherDashboard() {
    const statusEl = document.getElementById("teacherDashStatus");
    if (statusEl) statusEl.textContent = "กำลังโหลดข้อมูลล่าสุดจาก Google Sheets…";
    const remote = await LeaderboardStorage.fetchRemote();
    dashboardRows = remote.data || [];
    if (statusEl) {
      statusEl.textContent = remote.isOk
        ? `✓ ซิงก์ข้อมูลจาก Google Sheets แล้ว (${dashboardRows.length} รายการ)`
        : `แสดงข้อมูลแคชในเครื่อง (${dashboardRows.length} รายการ)`;
    }
    populateClassFilter();
    renderTeacherDashboardView();
  }

  function populateClassFilter() {
    const sel = document.getElementById("teacherClassFilter");
    if (!sel) return;
    const prev = sel.value || "ALL";
    const classes = [...new Set(dashboardRows.map((r) => r.classroom).filter(Boolean))].sort();
    sel.innerHTML =
      `<option value="ALL">ทุกห้องเรียน (${dashboardRows.length})</option>` +
      classes.map((c) => `<option value="${esc(c)}">${esc(c)}</option>`).join("");
    sel.value = classes.includes(prev) ? prev : "ALL";
  }

  function renderTeacherDashboardView() {
    const sel = document.getElementById("teacherClassFilter");
    const chosen = sel ? sel.value : "ALL";
    const rows =
      chosen === "ALL" ? dashboardRows : dashboardRows.filter((r) => r.classroom === chosen);

    const kpiEl = document.getElementById("teacherKpis");
    const weakEl = document.getElementById("teacherWeakTopics");
    const tableEl = document.getElementById("teacherTableBody");

    const count = rows.length;
    const avgScore = count ? Math.round(rows.reduce((s, r) => s + (Number(r.score) || 0), 0) / count) : 0;
    const maxScore = count ? Math.max(...rows.map((r) => Number(r.score) || 0)) : 0;
    const passRate = count ? Math.round((rows.filter((r) => r.passed).length / count) * 100) : 0;

    if (kpiEl) {
      kpiEl.innerHTML = [
        ["ผู้เข้าแข่งขัน", `${count} คน`],
        ["คะแนนเฉลี่ย", avgScore],
        ["คะแนนสูงสุด", maxScore],
        ["อัตราผ่านเกณฑ์", `${passRate}%`]
      ]
        .map(
          ([label, val]) =>
            `<div class="rounded-2xl bg-teal-50 p-3.5 text-left"><p class="text-xs font-bold text-teal-700">${label}</p><p class="mt-1 text-xl font-extrabold text-slate-900">${val}</p></div>`
        )
        .join("");
    }

    // Aggregate most missed topics across class
    if (weakEl) {
      const freq = {};
      rows.forEach((r) => {
        const raw = String(r.review_topics || "");
        if (!raw || raw.includes("ทำได้ดีมาก")) return;
        raw.split("•").forEach((part) => {
          const t = part.trim();
          if (t) freq[t] = (freq[t] || 0) + 1;
        });
      });
      const topWeak = Object.entries(freq)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 6);
      weakEl.innerHTML = topWeak.length
        ? topWeak
            .map(
              ([t, n]) =>
                `<span class="inline-flex items-center gap-1.5 rounded-full bg-rose-100 px-3 py-1 text-xs font-bold text-rose-800">${esc(t)} <strong class="rounded-full bg-white px-1.5">${n}</strong></span>`
            )
            .join(" ")
        : '<span class="text-xs text-slate-500">ยังไม่มีข้อมูลหัวข้อที่ตอบผิด</span>';
    }

    if (tableEl) {
      const sorted = [...rows].sort((a, b) => (Number(b.score) || 0) - (Number(a.score) || 0));
      tableEl.innerHTML = sorted.length
        ? sorted
            .slice(0, 50)
            .map(
              (r, i) => `<tr class="border-b border-slate-100 text-xs">
                <td class="px-3 py-2 font-bold">${i + 1}</td>
                <td class="px-3 py-2 font-bold text-slate-800">${esc(r.player_name || "-")}</td>
                <td class="px-3 py-2">${esc(r.classroom || "-")}</td>
                <td class="px-3 py-2">${esc(r.game_mode || "challenge")}</td>
                <td class="px-3 py-2 font-extrabold text-teal-700">${Number(r.score) || 0}</td>
                <td class="px-3 py-2">${Number(r.accuracy_percent) || 0}%</td>
                <td class="px-3 py-2">${r.passed ? "✅ ผ่าน" : "❌ ไม่ผ่าน"}</td>
              </tr>`
            )
            .join("")
        : '<tr><td colspan="7" class="p-6 text-center text-slate-400">ยังไม่มีข้อมูลคะแนน</td></tr>';
    }
  }

  return {
    unlockAchievement,
    renderAchievementsModal,
    unlockCodexByTopic,
    renderCodexModal,
    renderTopicAnalytics,
    renderWrongReviewModal,
    loadTeacherDashboard,
    renderTeacherDashboardView
  };
})();
