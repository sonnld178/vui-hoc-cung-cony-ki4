(() => {
  const CFG = window.QUIZ_CONFIG;
  const params = new URLSearchParams(window.location.search);
  const sheetOverride = (params.get("sheet") || "").trim();
  const SHEET_ENDPOINT = sheetOverride || (CFG.SHEET_WEBAPP_URL || "").trim();

  const state = {
    currentScreen: 1,
    studentName: "",
    studentClass: "",
    q1Index: null,
    q2Index: null,
    q3Blank1: "",
    q3Blank2: "",
    startTimeMs: null,
    submissionId: null,
    lastPayload: null,
    soundEnabled: true,
    syncState: "idle", // idle | sending | ok | err | demo
  };

  // --- Lightweight Web Audio SFX ---
  let audioCtx = null;
  function playTone(freq, duration = 0.12, type = "sine", vol = 0.08, delay = 0) {
    if (!state.soundEnabled) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === "suspended") audioCtx.resume();
      const now = audioCtx.currentTime + delay;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + duration);
    } catch (_) {}
  }

  function sfxClick() {
    playTone(540, 0.08, "triangle", 0.07, 0);
  }

  function sfxNext() {
    playTone(523.25, 0.1, "sine", 0.07, 0);
    playTone(659.25, 0.12, "sine", 0.07, 0.07);
  }

  function sfxFanfare() {
    playTone(523.25, 0.14, "triangle", 0.09, 0);
    playTone(659.25, 0.14, "triangle", 0.09, 0.1);
    playTone(783.99, 0.14, "triangle", 0.09, 0.2);
    playTone(1046.5, 0.28, "triangle", 0.1, 0.3);
  }

  // --- Vietnamese Text Normalization ---
  function normalizeText(raw) {
    return String(raw || "")
      .trim()
      .toLowerCase()
      .replace(/đ/g, "d")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9\s]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  // --- Confetti Animation ---
  function launchConfetti() {
    const canvas = document.getElementById("confetti-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const colors = ["#ffd000", "#f14a9b", "#7bc8f6", "#27c272", "#ff6b1a", "#ffffff"];
    const pieces = Array.from({ length: 95 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * -canvas.height * 0.5,
      w: 7 + Math.random() * 6,
      h: 10 + Math.random() * 8,
      vy: 2.4 + Math.random() * 3.4,
      vx: -1.6 + Math.random() * 3.2,
      rot: Math.random() * Math.PI * 2,
      vrot: -0.08 + Math.random() * 0.16,
      color: colors[Math.floor(Math.random() * colors.length)],
    }));

    let frame = 0;
    function tick() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      pieces.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vrot;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      });
      frame++;
      if (frame < 160) {
        requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }
    requestAnimationFrame(tick);
  }

  // --- Screen Navigation ---
  const stepLabels = {
    1: "Bắt đầu",
    2: "Giới thiệu",
    3: "Chặng 1 / 3",
    4: "Chặng 2 / 3",
    5: "Chặng 3 / 3",
    6: "Về đích!",
    7: "Kết quả",
  };

  function showScreen(num) {
    state.currentScreen = num;
    document.querySelectorAll(".screen").forEach((el) => el.classList.remove("active"));
    const target = document.getElementById(`screen-${num}`);
    if (target) target.classList.add("active");
    document.getElementById("hud-step").textContent = stepLabels[num] || "";
    const hudStudent = document.getElementById("hud-student");
    if (state.studentName && num >= 2) {
      hudStudent.textContent = `${state.studentName} – ${state.studentClass}`;
      hudStudent.classList.remove("hidden");
    } else {
      hudStudent.classList.add("hidden");
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // --- Populate Quiz Content ---
  function renderOptionList(containerId, options, selectedIdx, onSelect) {
    const container = document.getElementById(containerId);
    container.innerHTML = "";
    options.forEach((label, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "option-btn" + (selectedIdx === idx ? " selected" : "");
      btn.setAttribute("role", "radio");
      btn.setAttribute("aria-checked", selectedIdx === idx ? "true" : "false");

      const textSpan = document.createElement("span");
      textSpan.textContent = label;

      const box = document.createElement("span");
      box.className = "option-box";
      box.textContent = selectedIdx === idx ? "✓" : "";

      btn.appendChild(textSpan);
      btn.appendChild(box);
      btn.addEventListener("click", () => {
        sfxClick();
        onSelect(idx);
        renderOptionList(containerId, options, idx, onSelect);
      });
      container.appendChild(btn);
    });
  }

  function initStaticTexts() {
    document.getElementById("welcome-speech-text").textContent = CFG.WELCOME.speech;

    const q1 = CFG.QUESTIONS.q1;
    document.getElementById("q1-heading").textContent = q1.heading;
    document.getElementById("q1-instruction").textContent = q1.instruction;
    document.getElementById("q1-prompt").textContent = q1.prompt;
    document.getElementById("q1-image").src = q1.image;
    document.getElementById("q1-image").alt = q1.imageAlt;
    renderOptionList("q1-options", q1.options, state.q1Index, (idx) => {
      state.q1Index = idx;
      document.getElementById("q1-warn").classList.add("hidden");
    });

    const q2 = CFG.QUESTIONS.q2;
    document.getElementById("q2-heading").textContent = q2.heading;
    document.getElementById("q2-instruction").textContent = q2.instruction;
    document.getElementById("q2-prompt").textContent = q2.prompt;
    document.getElementById("q2-image").src = q2.image;
    document.getElementById("q2-image").alt = q2.imageAlt;
    renderOptionList("q2-options", q2.options, state.q2Index, (idx) => {
      state.q2Index = idx;
      document.getElementById("q2-warn").classList.add("hidden");
    });

    const q3 = CFG.QUESTIONS.q3;
    document.getElementById("q3-heading").textContent = q3.heading;
    document.getElementById("q3-instruction").textContent = q3.instruction;
    document.getElementById("q3-before").textContent = q3.partBefore;
    document.getElementById("q3-middle").textContent = q3.partMiddle;
    document.getElementById("q3-after").textContent = q3.partAfter;

    document.getElementById("reunion-friend-text").textContent = CFG.REUNION.friendSpeech;
    document.getElementById("reunion-cony-text").textContent = CFG.REUNION.conySpeech;
    document.getElementById("closing-speech-text").textContent = CFG.CLOSING.speech;
  }

  // --- Scoring & Sheet Submission ---
  function evaluateSubmission() {
    const q1 = CFG.QUESTIONS.q1;
    const q2 = CFG.QUESTIONS.q2;
    const q3 = CFG.QUESTIONS.q3;

    const q1Correct = state.q1Index === q1.correctIndex;
    const q2Correct = state.q2Index === q2.correctIndex;

    const b1Norm = normalizeText(state.q3Blank1);
    const b2Norm = normalizeText(state.q3Blank2);
    const q3Blank1Correct = q3.blanks[0].accepted.includes(b1Norm);
    const q3Blank2Correct = q3.blanks[1].accepted.includes(b2Norm);

    const score =
      (q1Correct ? 1 : 0) +
      (q2Correct ? 1 : 0) +
      (q3Blank1Correct ? 1 : 0) +
      (q3Blank2Correct ? 1 : 0);

    const durationSec = state.startTimeMs
      ? Math.max(1, Math.round((Date.now() - state.startTimeMs) / 1000))
      : 0;

    return {
      q1Answer: q1.options[state.q1Index] || "",
      q1Correct,
      q2Answer: q2.options[state.q2Index] || "",
      q2Correct,
      q3Blank1: state.q3Blank1.trim(),
      q3Blank1Correct,
      q3Blank2: state.q3Blank2.trim(),
      q3Blank2Correct,
      score,
      maxScore: 4,
      durationSec,
    };
  }

  function updateSyncUI(kind, text) {
    state.syncState = kind;
    const cls = `sync-banner sync-${kind}`;
    ["sync-status-reunion", "sync-status-final"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        el.className = cls;
        el.textContent = text;
      }
    });
    const retryBtn = document.getElementById("btn-retry-sync");
    if (retryBtn) {
      retryBtn.classList.toggle("hidden", kind !== "err");
    }
  }

  async function postToSheet(payload) {
    if (!SHEET_ENDPOINT) {
      updateSyncUI(
        "demo",
        "Chế độ xem thử — kết quả chưa gửi vì chưa gắn link Google Sheet vào config.js."
      );
      return;
    }

    updateSyncUI("sending", "⏳ Đang lưu kết quả vào bảng điểm của cô...");
    try {
      await fetch(SHEET_ENDPOINT, {
        method: "POST",
        mode: "no-cors",
        headers: {
          "Content-Type": "text/plain;charset=utf-8",
        },
        body: JSON.stringify(payload),
      });
      updateSyncUI("ok", "✅ Đã lưu kết quả vào bảng điểm của cô!");
    } catch (_) {
      updateSyncUI(
        "err",
        "⚠️ Không gửi được kết quả do lỗi mạng. Em hãy bấm nút Gửi lại bên dưới nhé!"
      );
    }
  }

  function renderSummary(evalResult) {
    document.getElementById("result-student-info").textContent =
      `Học sinh: ${state.studentName} — Lớp: ${state.studentClass}`;
    document.getElementById("result-score").textContent = `${evalResult.score}/4`;

    const earned = evalResult.score >= CFG.CLOSING.minScoreForTitle;
    document.getElementById("result-badge").classList.toggle("hidden", !earned);
    document.getElementById("result-encourage").classList.toggle("hidden", earned);

    const q1 = CFG.QUESTIONS.q1;
    const q2 = CFG.QUESTIONS.q2;
    const q3 = CFG.QUESTIONS.q3;

    const items = [
      {
        title: "Câu 1: Nóc nhà Đông Dương",
        ok: evalResult.q1Correct,
        studentAns: evalResult.q1Answer,
        correctAns: q1.options[q1.correctIndex],
      },
      {
        title: "Câu 2: Kinh đô của Vua Hùng",
        ok: evalResult.q2Correct,
        studentAns: evalResult.q2Answer,
        correctAns: q2.options[q2.correctIndex],
      },
      {
        title: "Câu 3 (1): Nơi Bác Hồ ra đi tìm đường cứu nước (1911)",
        ok: evalResult.q3Blank1Correct,
        studentAns: evalResult.q3Blank1,
        correctAns: q3.blanks[0].canonical,
      },
      {
        title: "Câu 3 (2): Nơi quân giải phóng tiến vào ngày 30/4/1975",
        ok: evalResult.q3Blank2Correct,
        studentAns: evalResult.q3Blank2,
        correctAns: q3.blanks[1].canonical,
      },
    ];

    const list = document.getElementById("review-list");
    list.innerHTML = "";
    items.forEach((item) => {
      const div = document.createElement("div");
      div.className = "review-item" + (item.ok ? "" : " wrong");
      const qEl = document.createElement("p");
      qEl.className = "review-q";
      qEl.textContent = `${item.ok ? "✅" : "❌"} ${item.title}`;

      const aEl = document.createElement("p");
      aEl.className = "review-a";
      aEl.textContent = item.ok
        ? `Em trả lời: ${item.studentAns}`
        : `Em trả lời: ${item.studentAns}  •  Đáp án đúng: ${item.correctAns}`;

      div.appendChild(qEl);
      div.appendChild(aEl);
      list.appendChild(div);
    });
  }

  // --- Event Listeners ---
  document.getElementById("btn-sound").addEventListener("click", () => {
    state.soundEnabled = !state.soundEnabled;
    document.getElementById("sound-icon").textContent = state.soundEnabled ? "🔊" : "🔇";
    if (state.soundEnabled) sfxClick();
  });

  document.getElementById("student-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const nameVal = document.getElementById("input-name").value.trim();
    const classVal = document.getElementById("input-class").value.trim();
    const errEl = document.getElementById("form-error");

    if (!nameVal || !classVal) {
      errEl.textContent = "Em hãy nhập đầy đủ Họ và tên và Lớp để bắt đầu nhé!";
      errEl.classList.remove("hidden");
      return;
    }

    errEl.classList.add("hidden");
    state.studentName = nameVal;
    state.studentClass = classVal;
    state.startTimeMs = Date.now();
    sfxNext();
    showScreen(2);
  });

  document.getElementById("btn-start-quiz").addEventListener("click", () => {
    sfxNext();
    showScreen(3);
  });

  document.getElementById("btn-q1-next").addEventListener("click", () => {
    if (state.q1Index === null) {
      document.getElementById("q1-warn").classList.remove("hidden");
      return;
    }
    sfxNext();
    showScreen(4);
  });

  document.getElementById("btn-q2-next").addEventListener("click", () => {
    if (state.q2Index === null) {
      document.getElementById("q2-warn").classList.remove("hidden");
      return;
    }
    sfxNext();
    showScreen(5);
  });

  document.querySelectorAll("[data-back]").forEach((btn) => {
    btn.addEventListener("click", () => {
      sfxClick();
      const target = Number(btn.getAttribute("data-back"));
      showScreen(target);
    });
  });

  ["q3-blank-1", "q3-blank-2"].forEach((id) => {
    document.getElementById(id).addEventListener("input", () => {
      document.getElementById("q3-warn").classList.add("hidden");
    });
  });

  document.getElementById("btn-submit-quiz").addEventListener("click", () => {
    const b1 = document.getElementById("q3-blank-1").value.trim();
    const b2 = document.getElementById("q3-blank-2").value.trim();
    if (!b1 || !b2) {
      document.getElementById("q3-warn").classList.remove("hidden");
      return;
    }
    state.q3Blank1 = b1;
    state.q3Blank2 = b2;
    state.submissionId =
      "cony-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8);

    const evalResult = evaluateSubmission();
    const payload = {
      submissionId: state.submissionId,
      submittedAtClient: new Date().toISOString(),
      studentName: state.studentName,
      studentClass: state.studentClass,
      ...evalResult,
    };
    state.lastPayload = payload;

    renderSummary(evalResult);
    sfxFanfare();
    launchConfetti();
    showScreen(6);
    postToSheet(payload);
  });

  document.getElementById("btn-to-closing").addEventListener("click", () => {
    sfxNext();
    showScreen(7);
  });

  document.getElementById("btn-retry-sync").addEventListener("click", () => {
    if (state.lastPayload) {
      sfxClick();
      postToSheet(state.lastPayload);
    }
  });

  document.getElementById("btn-restart").addEventListener("click", () => {
    sfxClick();
    state.q1Index = null;
    state.q2Index = null;
    state.q3Blank1 = "";
    state.q3Blank2 = "";
    state.startTimeMs = Date.now();
    state.submissionId = null;
    state.lastPayload = null;
    document.getElementById("q3-blank-1").value = "";
    document.getElementById("q3-blank-2").value = "";
    initStaticTexts();
    showScreen(1);
  });

  // Initialize
  initStaticTexts();
  showScreen(1);
})();
