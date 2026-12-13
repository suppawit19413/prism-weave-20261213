/* ==========================================================================
   Prism Weave — Main Interactive Controller, Input & State Management
   ========================================================================== */

(function () {
  const PROGRESS_KEY = "prism_weave_progress_v1";

  const TOOL_META = [
    {
      type: "mirror",
      i18n: "toolMirror",
      svg: `<svg viewBox="0 0 32 32" width="26" height="26"><line x1="7" y1="25" x2="25" y2="7" stroke="#314674" stroke-width="6" stroke-linecap="round"/><line x1="8" y1="24" x2="24" y2="8" stroke="#c8eeff" stroke-width="2.5" stroke-linecap="round"/></svg>`
    },
    {
      type: "splitter",
      i18n: "toolSplitter",
      svg: `<svg viewBox="0 0 32 32" width="26" height="26"><rect x="6" y="6" width="20" height="20" rx="2" fill="rgba(130,195,255,0.16)" stroke="#9bd4ff" stroke-width="1.8"/><line x1="8" y1="24" x2="24" y2="8" stroke="#f055ff" stroke-width="2.5" stroke-dasharray="3 2.5" stroke-linecap="round"/></svg>`
    },
    {
      type: "filterR",
      i18n: "toolFilterR",
      svg: `<svg viewBox="0 0 32 32" width="26" height="26"><circle cx="16" cy="16" r="10" fill="rgba(255,59,92,0.28)" stroke="#ff3b5c" stroke-width="2.6"/><text x="16" y="20" text-anchor="middle" fill="#fff" font-size="11" font-weight="700" font-family="system-ui">R</text></svg>`
    },
    {
      type: "filterG",
      i18n: "toolFilterG",
      svg: `<svg viewBox="0 0 32 32" width="26" height="26"><circle cx="16" cy="16" r="10" fill="rgba(34,229,139,0.28)" stroke="#22e58b" stroke-width="2.6"/><text x="16" y="20" text-anchor="middle" fill="#fff" font-size="11" font-weight="700" font-family="system-ui">G</text></svg>`
    },
    {
      type: "filterB",
      i18n: "toolFilterB",
      svg: `<svg viewBox="0 0 32 32" width="26" height="26"><circle cx="16" cy="16" r="10" fill="rgba(56,182,255,0.28)" stroke="#38b6ff" stroke-width="2.6"/><text x="16" y="20" text-anchor="middle" fill="#fff" font-size="11" font-weight="700" font-family="system-ui">B</text></svg>`
    }
  ];

  // DOM References
  const canvas = document.getElementById("gameCanvas");
  const boardFrame = document.getElementById("boardFrame");
  const toolTray = document.getElementById("toolTray");
  const levelBadge = document.getElementById("levelBadge");
  const levelTitle = document.getElementById("levelTitle");
  const levelTip = document.getElementById("levelTip");
  const targetsStat = document.getElementById("targetsStat");
  const movesStat = document.getElementById("movesStat");
  const totalStarsStat = document.getElementById("totalStarsStat");
  const selectedHint = document.getElementById("selectedHint");
  const statusToast = document.getElementById("statusToast");

  const btnLevels = document.getElementById("btnLevels");
  const btnHelp = document.getElementById("btnHelp");
  const btnSound = document.getElementById("btnSound");
  const soundOnIcon = document.getElementById("soundOnIcon");
  const soundOffIcon = document.getElementById("soundOffIcon");
  const btnEndless = document.getElementById("btnEndless");
  const endlessLabel = document.getElementById("endlessLabel");

  const btnRotate = document.getElementById("btnRotate");
  const btnRemove = document.getElementById("btnRemove");
  const btnUndo = document.getElementById("btnUndo");
  const btnHint = document.getElementById("btnHint");
  const btnReset = document.getElementById("btnReset");

  const victoryModal = document.getElementById("victoryModal");
  const victoryStars = document.getElementById("victoryStars");
  const victoryMoves = document.getElementById("victoryMoves");
  const victoryPar = document.getElementById("victoryPar");
  const btnReplay = document.getElementById("btnReplay");
  const btnNextLevel = document.getElementById("btnNextLevel");

  const levelsModal = document.getElementById("levelsModal");
  const levelsGrid = document.getElementById("levelsGrid");
  const closeLevels = document.getElementById("closeLevels");
  const btnLaunchEndless = document.getElementById("btnLaunchEndless");

  const helpModal = document.getElementById("helpModal");
  const closeHelp = document.getElementById("closeHelp");
  const btnStartPlaying = document.getElementById("btnStartPlaying");

  const renderer = new OpticalEngine.BoardRenderer(canvas);

  // Persistent progress: { stars: { [levelId]: 1..3 }, endlessCount: number }
  let progress = { stars: {}, endlessCount: 1 };
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        progress = {
          stars: parsed.stars || {},
          endlessCount: parsed.endlessCount || 1
        };
      }
    }
  } catch (_) {
    // ignore
  }

  function saveProgress() {
    try {
      localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
    } catch (_) {
      // ignore
    }
  }

  // Game State
  const state = {
    mode: "campaign", // "campaign" | "endless"
    levelIndex: 0,
    level: null,
    placed: [],
    undoStack: [],
    remaining: {},
    selectedTool: "mirror",
    selectedCell: null,
    hoverCell: null,
    hintCell: null,
    moves: 0,
    sim: null,
    prevLitCount: 0,
    solvedShown: false,
    dragging: null
  };

  let toastTimer = null;
  function showToast(msg) {
    statusToast.textContent = msg;
    statusToast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      statusToast.classList.remove("show");
    }, 2400);
  }

  function isLockedTile(x, y) {
    const lv = state.level;
    return (
      lv.walls.some((w) => w.x === x && w.y === y) ||
      lv.emitters.some((e) => e.x === x && e.y === y) ||
      lv.targets.some((t) => t.x === x && t.y === y)
    );
  }

  function getPieceAt(x, y) {
    return state.placed.find((p) => p.x === x && p.y === y) || null;
  }

  function recomputeRemaining() {
    const rem = {};
    for (const [k, v] of Object.entries(state.level.inventory)) {
      rem[k] = v;
    }
    for (const p of state.placed) {
      rem[p.type] = (rem[p.type] || 0) - 1;
    }
    state.remaining = rem;

    // Auto-select an available tool if current is depleted
    if (!state.remaining[state.selectedTool] || state.remaining[state.selectedTool] <= 0) {
      const nextAvail = Object.keys(state.remaining).find((k) => state.remaining[k] > 0);
      if (nextAvail) state.selectedTool = nextAvail;
    }
  }

  function pushUndo() {
    state.undoStack.push(JSON.parse(JSON.stringify(state.placed)));
    if (state.undoStack.length > 50) state.undoStack.shift();
  }

  function updateSimulation(playSoundEffects = true) {
    recomputeRemaining();
    state.sim = OpticalEngine.simulate(state.level, state.placed);

    const lit = state.sim.litCount;
    const total = state.level.targets.length;
    targetsStat.textContent = `${lit} / ${total}`;
    movesStat.textContent = String(state.moves);

    if (playSoundEffects && lit > state.prevLitCount && !state.sim.allSolved) {
      SoundFX.playTargetLit();
    }
    if (playSoundEffects && state.sim.wrongCount > 0 && lit < total) {
      showToast(I18N.t("toastWrongColor"));
    }
    state.prevLitCount = lit;

    renderToolTray();
    updateHintText();

    if (state.sim.allSolved && !state.solvedShown) {
      state.solvedShown = true;
      state.hintCell = null;
      setTimeout(() => onLevelVictory(), 320);
    }
  }

  function onLevelVictory() {
    SoundFX.playVictory();
    const par = Math.max(1, state.level.par || 1);
    const stars = state.moves <= par + 1 ? 3 : state.moves <= par + 4 ? 2 : 1;

    if (state.mode === "campaign") {
      const prev = progress.stars[state.level.id] || 0;
      if (stars > prev) {
        progress.stars[state.level.id] = stars;
        saveProgress();
      }
    }
    updateTotalStars();

    victoryStars.textContent = "★".repeat(stars) + "☆".repeat(3 - stars);
    victoryMoves.textContent = String(state.moves);
    victoryPar.textContent = String(par);
    btnNextLevel.textContent =
      state.mode === "endless" ? I18N.t("nextEndlessBtn") : I18N.t("nextLevelBtn");

    victoryModal.classList.remove("hidden");
  }

  function updateTotalStars() {
    const sum = Object.values(progress.stars).reduce((a, b) => a + b, 0);
    totalStarsStat.textContent = `★ ${sum}`;
  }

  function updateLevelHeader() {
    const lang = I18N.getLang();
    if (state.mode === "campaign") {
      levelBadge.textContent = I18N.t(
        "levelBadge",
        state.levelIndex + 1,
        LEVEL_DATA.LEVELS.length
      );
      levelTitle.textContent = state.level.title[lang] || state.level.title.en;
      levelTip.textContent = state.level.tip[lang] || state.level.tip.en;
      btnEndless.classList.remove("active");
      endlessLabel.textContent = I18N.t("endlessMode");
    } else {
      levelBadge.textContent = I18N.t("endlessBadge", state.level.endlessNum);
      levelTitle.textContent = I18N.t("endlessTitle", state.level.endlessNum);
      levelTip.textContent = I18N.t("endlessTip");
      btnEndless.classList.add("active");
      endlessLabel.textContent = I18N.t("campaignMode");
    }
  }

  function updateHintText() {
    if (state.selectedCell && getPieceAt(state.selectedCell.x, state.selectedCell.y)) {
      selectedHint.textContent = I18N.t("tapToRotate");
    } else {
      selectedHint.textContent = I18N.t("tapToPlace");
    }
  }

  function renderToolTray() {
    toolTray.innerHTML = "";
    const availableTypes = TOOL_META.filter((m) => (state.level.inventory[m.type] || 0) > 0);

    for (const meta of availableTypes) {
      const count = state.remaining[meta.type] || 0;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `tool-card${state.selectedTool === meta.type && count > 0 ? " selected" : ""}`;
      btn.disabled = count <= 0;
      btn.setAttribute("role", "radio");
      btn.setAttribute("aria-checked", String(state.selectedTool === meta.type));
      btn.innerHTML = `
        <span class="tool-count">${count}</span>
        <span class="tool-icon">${meta.svg}</span>
        <span class="tool-name">${I18N.t(meta.i18n)}</span>
      `;
      btn.addEventListener("click", () => {
        state.selectedTool = meta.type;
        SoundFX.playRotate();
        renderToolTray();
      });
      toolTray.appendChild(btn);
    }
  }

  function loadCampaignLevel(idx) {
    state.mode = "campaign";
    state.levelIndex = (idx + LEVEL_DATA.LEVELS.length) % LEVEL_DATA.LEVELS.length;
    state.level = LEVEL_DATA.LEVELS[state.levelIndex];
    resetLevelState();
  }

  function loadEndlessLevel(num) {
    state.mode = "endless";
    progress.endlessCount = num;
    saveProgress();
    state.level = LEVEL_DATA.generateEndlessLevel(num, OpticalEngine.simulate);
    resetLevelState();
  }

  function resetLevelState() {
    state.placed = [];
    state.undoStack = [];
    state.selectedCell = null;
    state.hintCell = null;
    state.moves = 0;
    state.prevLitCount = 0;
    state.solvedShown = false;
    state.dragging = null;
    victoryModal.classList.add("hidden");

    const firstTool = Object.keys(state.level.inventory)[0] || "mirror";
    state.selectedTool = firstTool;

    updateLevelHeader();
    handleResize();
    updateSimulation(false);
  }

  // Board Interaction Helpers
  function placeOrRotateAt(x, y) {
    if (isLockedTile(x, y)) {
      SoundFX.playError();
      showToast(I18N.t("toastLockedTile"));
      return;
    }

    const existing = getPieceAt(x, y);
    if (existing) {
      if (!existing.type.startsWith("filter")) {
        pushUndo();
        existing.rot = existing.rot === 0 ? 1 : 0;
        state.moves++;
        state.selectedCell = { x, y };
        SoundFX.playRotate();
        updateSimulation(true);
      } else {
        state.selectedCell = { x, y };
        updateHintText();
      }
      return;
    }

    const count = state.remaining[state.selectedTool] || 0;
    if (count <= 0) {
      SoundFX.playError();
      showToast(I18N.t("toastNoTool"));
      return;
    }

    pushUndo();
    state.placed.push({ x, y, type: state.selectedTool, rot: 0 });
    state.moves++;
    state.selectedCell = { x, y };
    if (state.hintCell && state.hintCell.x === x && state.hintCell.y === y) {
      state.hintCell = null;
    }
    SoundFX.playPlace();
    updateSimulation(true);
  }

  function removeAt(x, y) {
    const idx = state.placed.findIndex((p) => p.x === x && p.y === y);
    if (idx === -1) return;
    pushUndo();
    const [removed] = state.placed.splice(idx, 1);
    state.selectedTool = removed.type;
    state.moves++;
    SoundFX.playRemove();
    updateSimulation(true);
  }

  function rotateSelected() {
    if (!state.selectedCell) return;
    const p = getPieceAt(state.selectedCell.x, state.selectedCell.y);
    if (!p || p.type.startsWith("filter")) return;
    pushUndo();
    p.rot = p.rot === 0 ? 1 : 0;
    state.moves++;
    SoundFX.playRotate();
    updateSimulation(true);
  }

  function removeSelected() {
    if (!state.selectedCell) return;
    removeAt(state.selectedCell.x, state.selectedCell.y);
  }

  function doUndo() {
    if (state.undoStack.length === 0) return;
    state.placed = state.undoStack.pop();
    state.solvedShown = false;
    SoundFX.playRemove();
    showToast(I18N.t("toastUndo"));
    updateSimulation(false);
  }

  function showHint() {
    const sol = state.level.solution || [];
    const missing = sol.find((s) => {
      const p = getPieceAt(s.x, s.y);
      if (!p) return true;
      if (p.type !== s.type) return true;
      if (!s.type.startsWith("filter") && p.rot !== s.rot) return true;
      return false;
    });

    if (!missing) {
      showToast(I18N.t("toastNoHint"));
      return;
    }

    state.hintCell = { ...missing };
    if ((state.remaining[missing.type] || 0) > 0) {
      state.selectedTool = missing.type;
      renderToolTray();
    }
    SoundFX.playHint();
    showToast(I18N.t("toastHintShown"));
  }

  // Pointer (Mouse + Touch) Events with Drag-to-Move + Tap-to-Place/Rotate
  let pointerDownCell = null;
  let pointerStartPos = null;
  let hasDragged = false;

  canvas.addEventListener("pointerdown", (e) => {
    if (e.button === 2) return; // handled by contextmenu
    canvas.setPointerCapture(e.pointerId);
    const cell = renderer.screenToCell(e.clientX, e.clientY, state.level.cols, state.level.rows);
    if (!cell) return;

    pointerDownCell = cell;
    pointerStartPos = { x: e.clientX, y: e.clientY };
    hasDragged = false;
    state.hoverCell = cell;

    const existing = getPieceAt(cell.x, cell.y);
    if (existing) {
      const rect = canvas.getBoundingClientRect();
      state.dragging = {
        piece: existing,
        originX: existing.x,
        originY: existing.y,
        pointerX: e.clientX - rect.left,
        pointerY: e.clientY - rect.top,
        active: false
      };
    }
  });

  canvas.addEventListener("pointermove", (e) => {
    const cell = renderer.screenToCell(e.clientX, e.clientY, state.level.cols, state.level.rows);
    state.hoverCell = cell;

    if (state.dragging && pointerStartPos) {
      const dist = Math.hypot(e.clientX - pointerStartPos.x, e.clientY - pointerStartPos.y);
      if (dist > 10) {
        hasDragged = true;
        state.dragging.active = true;
      }
      if (state.dragging.active) {
        const rect = canvas.getBoundingClientRect();
        state.dragging.pointerX = e.clientX - rect.left;
        state.dragging.pointerY = e.clientY - rect.top;
      }
    }
  });

  canvas.addEventListener("pointerup", (e) => {
    if (e.button === 2) return;
    const cell = renderer.screenToCell(e.clientX, e.clientY, state.level.cols, state.level.rows);

    if (state.dragging && state.dragging.active) {
      const dragged = state.dragging.piece;
      state.dragging = null;
      if (cell && !isLockedTile(cell.x, cell.y) && !getPieceAt(cell.x, cell.y)) {
        pushUndo();
        dragged.x = cell.x;
        dragged.y = cell.y;
        state.selectedCell = { x: cell.x, y: cell.y };
        state.moves++;
        SoundFX.playPlace();
        updateSimulation(true);
      }
      pointerDownCell = null;
      return;
    }

    state.dragging = null;
    if (!hasDragged && cell && pointerDownCell && cell.x === pointerDownCell.x && cell.y === pointerDownCell.y) {
      placeOrRotateAt(cell.x, cell.y);
    }
    pointerDownCell = null;
  });

  canvas.addEventListener("pointerleave", () => {
    state.hoverCell = null;
  });

  canvas.addEventListener("contextmenu", (e) => {
    e.preventDefault();
    const cell = renderer.screenToCell(e.clientX, e.clientY, state.level.cols, state.level.rows);
    if (cell) removeAt(cell.x, cell.y);
  });

  // Keyboard Controls
  window.addEventListener("keydown", (e) => {
    if (
      !victoryModal.classList.contains("hidden") ||
      !levelsModal.classList.contains("hidden") ||
      !helpModal.classList.contains("hidden")
    ) {
      if (e.key === "Escape") {
        victoryModal.classList.add("hidden");
        levelsModal.classList.add("hidden");
        helpModal.classList.add("hidden");
      }
      return;
    }

    const { cols, rows } = state.level;
    if (!state.selectedCell) {
      state.selectedCell = { x: Math.floor(cols / 2), y: Math.floor(rows / 2) };
    }

    const k = e.key.toLowerCase();
    if (k === "arrowup" || k === "w") {
      e.preventDefault();
      state.selectedCell.y = (state.selectedCell.y - 1 + rows) % rows;
    } else if (k === "arrowdown" || k === "s") {
      e.preventDefault();
      state.selectedCell.y = (state.selectedCell.y + 1) % rows;
    } else if (k === "arrowleft" || k === "a") {
      e.preventDefault();
      state.selectedCell.x = (state.selectedCell.x - 1 + cols) % cols;
    } else if (k === "arrowright" || k === "d") {
      e.preventDefault();
      state.selectedCell.x = (state.selectedCell.x + 1) % cols;
    } else if (k === " " || k === "enter") {
      e.preventDefault();
      placeOrRotateAt(state.selectedCell.x, state.selectedCell.y);
    } else if (k === "r") {
      e.preventDefault();
      rotateSelected();
    } else if (k === "backspace" || k === "delete") {
      e.preventDefault();
      removeSelected();
    } else if (k === "z") {
      e.preventDefault();
      doUndo();
    } else if (k === "h") {
      e.preventDefault();
      showHint();
    }
    updateHintText();
  });

  // UI Button Listeners
  btnRotate.addEventListener("click", rotateSelected);
  btnRemove.addEventListener("click", removeSelected);
  btnUndo.addEventListener("click", doUndo);
  btnHint.addEventListener("click", showHint);
  btnReset.addEventListener("click", () => {
    if (state.placed.length === 0) return;
    pushUndo();
    state.placed = [];
    state.hintCell = null;
    state.solvedShown = false;
    SoundFX.playRemove();
    showToast(I18N.t("toastReset"));
    updateSimulation(false);
  });

  btnEndless.addEventListener("click", () => {
    if (state.mode === "campaign") {
      loadEndlessLevel(progress.endlessCount || 1);
    } else {
      loadCampaignLevel(state.levelIndex);
    }
  });

  btnReplay.addEventListener("click", () => resetLevelState());
  btnNextLevel.addEventListener("click", () => {
    if (state.mode === "endless") {
      loadEndlessLevel((progress.endlessCount || 1) + 1);
    } else {
      loadCampaignLevel(state.levelIndex + 1);
    }
  });

  // Levels Modal
  function populateLevelsGrid() {
    levelsGrid.innerHTML = "";
    const lang = I18N.getLang();
    LEVEL_DATA.LEVELS.forEach((lv, idx) => {
      const stars = progress.stars[lv.id] || 0;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `level-tile${state.mode === "campaign" && state.levelIndex === idx ? " current" : ""}`;
      btn.innerHTML = `
        <span class="level-tile-num">${lv.id}</span>
        <span class="level-tile-name">${lv.title[lang] || lv.title.en}</span>
        <span class="level-tile-stars">${"★".repeat(stars) + "☆".repeat(3 - stars)}</span>
      `;
      btn.addEventListener("click", () => {
        levelsModal.classList.add("hidden");
        loadCampaignLevel(idx);
      });
      levelsGrid.appendChild(btn);
    });
  }

  btnLevels.addEventListener("click", () => {
    populateLevelsGrid();
    levelsModal.classList.remove("hidden");
  });
  closeLevels.addEventListener("click", () => levelsModal.classList.add("hidden"));
  btnLaunchEndless.addEventListener("click", () => {
    levelsModal.classList.add("hidden");
    loadEndlessLevel((progress.endlessCount || 0) + 1);
  });

  // Help Modal
  btnHelp.addEventListener("click", () => helpModal.classList.remove("hidden"));
  closeHelp.addEventListener("click", () => helpModal.classList.add("hidden"));
  btnStartPlaying.addEventListener("click", () => helpModal.classList.add("hidden"));

  // Close modals on backdrop click
  [levelsModal, helpModal, victoryModal].forEach((modal) => {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) modal.classList.add("hidden");
    });
  });

  // Sound Toggle
  function updateSoundIcon() {
    const muted = SoundFX.isMuted();
    soundOnIcon.classList.toggle("hidden", muted);
    soundOffIcon.classList.toggle("hidden", !muted);
  }
  btnSound.addEventListener("click", () => {
    const muted = SoundFX.toggleMute();
    updateSoundIcon();
    showToast(I18N.t(muted ? "toastSoundOff" : "toastSoundOn"));
  });

  // Language Switcher
  document.getElementById("langTH").addEventListener("click", () => I18N.setLang("th"));
  document.getElementById("langEN").addEventListener("click", () => I18N.setLang("en"));
  I18N.onChange(() => {
    updateLevelHeader();
    renderToolTray();
    updateHintText();
    if (!levelsModal.classList.contains("hidden")) {
      populateLevelsGrid();
    }
  });

  // Responsive Resize Observer
  function handleResize() {
    if (!state.level) return;
    const rect = boardFrame.getBoundingClientRect();
    renderer.resize(state.level.cols, state.level.rows, rect.width, rect.height);
  }

  if (typeof ResizeObserver !== "undefined") {
    const ro = new ResizeObserver(() => handleResize());
    ro.observe(boardFrame);
  }
  window.addEventListener("resize", handleResize);

  // 60fps Animation Loop
  function loop(now) {
    renderer.render(
      {
        ...state,
        dragging: state.dragging && state.dragging.active ? state.dragging : null
      },
      now
    );
    requestAnimationFrame(loop);
  }

  // Initialize App
  I18N.applyDOM();
  updateSoundIcon();
  updateTotalStars();
  loadCampaignLevel(0);
  requestAnimationFrame(loop);
})();
