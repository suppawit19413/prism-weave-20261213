/* ==========================================================================
   Prism Weave — Bilingual Localization (Thai & English)
   ========================================================================== */

(function (global) {
  const STORAGE_KEY = "prism_weave_lang";

  const DICT = {
    en: {
      appTitle: "Prism Weave",
      targetsLabel: "Crystals",
      movesLabel: "Moves",
      starsLabel: "Stars",
      parLabel: "Par",
      levelsBtn: "Levels",
      guideBtn: "Guide",
      soundBtn: "Toggle Sound",
      endlessMode: "Endless Mode",
      campaignMode: "Campaign",
      opticsTray: "Optics Tray",
      tapToPlace: "Tap tile to place",
      tapToRotate: "Tap placed optic to rotate",
      rotateBtn: "Rotate",
      removeBtn: "Remove",
      undoBtn: "Undo",
      hintBtn: "Hint",
      resetBtn: "Reset",
      rotateTip: "Rotate selected piece (R)",
      removeTip: "Remove selected piece (Del)",
      undoTip: "Undo last move (Z)",
      hintTip: "Show one optimal placement (H)",
      resetTip: "Clear all placed pieces",
      colorMixTitle: "Light Mixing (RGB)",
      victoryTitle: "Spectrum Harmonized!",
      victorySub: "All crystals are resonating at full brilliance.",
      replayBtn: "Replay",
      nextLevelBtn: "Next Level",
      nextEndlessBtn: "Next Endless Puzzle",
      selectLevelTitle: "Select Level",
      generateEndlessBtn: "Generate Endless Puzzle",
      guideTitle: "How to Play Prism Weave",
      guideIntro:
        "Guide glowing laser beams from emitters into every target crystal so each crystal receives its exact target color.",
      guideOpticsHeading: "Optical Pieces",
      guideMirrorDesc: "Reflects incoming beams 90° (/ or \\). Tap again to rotate.",
      guideSplitterDesc:
        "Splits a beam into two (straight + 90° reflection) and also merges intersecting beams!",
      guideFilterDesc:
        "Allows only its matching RGB channel to pass through (e.g., turns White light into pure Red, Green, or Blue).",
      guideMixHeading: "Additive Color Mixing",
      guideControlsHeading: "Controls",
      controlsTouchLabel: "Touch / Mouse:",
      controlsTouchDesc:
        "Tap an empty tile to place the selected optic, tap a placed optic to rotate it, drag to move, or right-click to remove.",
      controlsKeyLabel: "Keyboard:",
      controlsKeyDesc:
        "Arrow keys / WASD to move cursor, Space / Enter to place or rotate, R to rotate, Backspace / Delete to remove, Z to undo, H for hint.",
      gotItBtn: "Got It — Let's Play",

      toolMirror: "Mirror",
      toolSplitter: "Splitter",
      toolFilter: "Color Filter",
      toolFilterR: "Red Filter",
      toolFilterG: "Green Filter",
      toolFilterB: "Blue Filter",

      colorRed: "Red",
      colorGreen: "Green",
      colorBlue: "Blue",
      colorYellow: "Yellow",
      colorMagenta: "Magenta",
      colorCyan: "Cyan",
      colorWhite: "White",

      levelBadge: (n, total) => `Level ${n} / ${total}`,
      endlessBadge: (n) => `Endless #${n}`,
      endlessTitle: (n) => `Procedural Prism #${n}`,
      endlessTip: "A freshly generated solvable puzzle. Mix & route beams to every crystal!",

      toastNoTool: "No pieces of this type remaining.",
      toastLockedTile: "Cannot place on an emitter, crystal, or wall.",
      toastHintShown: "Hint highlighted! Place or rotate the glowing tile.",
      toastNoHint: "All hinted optics are already in place!",
      toastReset: "Board cleared.",
      toastUndo: "Undid last move.",
      toastWrongColor: "A crystal is receiving the wrong color mix!",
      toastSoundOn: "Audio enabled",
      toastSoundOff: "Audio muted"
    },
    th: {
      appTitle: "Prism Weave • ถักทอแสงปริซึม",
      targetsLabel: "คริสตัล",
      movesLabel: "ครั้ง",
      starsLabel: "ดาว",
      parLabel: "เป้าหมาย",
      levelsBtn: "เลือกด่าน",
      guideBtn: "วิธีเล่น",
      soundBtn: "เปิด/ปิดเสียง",
      endlessMode: "โหมดไร้ขีดจำกัด",
      campaignMode: "โหมดด่านหลัก",
      opticsTray: "อุปกรณ์แสง",
      tapToPlace: "แตะช่องว่างเพื่อวาง",
      tapToRotate: "แตะอุปกรณ์ที่วางเพื่อหมุน",
      rotateBtn: "หมุน",
      removeBtn: "ลบออก",
      undoBtn: "ย้อนกลับ",
      hintBtn: "คำใบ้",
      resetBtn: "เริ่มใหม่",
      rotateTip: "หมุนอุปกรณ์ที่เลือก (R)",
      removeTip: "ลบอุปกรณ์ที่เลือก (Del)",
      undoTip: "ย้อนกลับ 1 ขั้น (Z)",
      hintTip: "แสดงตำแหน่งที่ถูกต้อง 1 จุด (H)",
      resetTip: "ล้างอุปกรณ์ทั้งหมดบนกระดาน",
      colorMixTitle: "การผสมแสงสี (RGB)",
      victoryTitle: "ประสานแสงสำเร็จ!",
      victorySub: "คริสตัลทุกดวงเปล่งประกายด้วยสีที่ถูกต้องแล้ว",
      replayBtn: "เล่นซ้ำ",
      nextLevelBtn: "ด่านถัดไป",
      nextEndlessBtn: "สุ่มด่านถัดไป",
      selectLevelTitle: "เลือกด่านภารกิจ",
      generateEndlessBtn: "สร้างปริศนาโหมดไร้ขีดจำกัด",
      guideTitle: "วิธีเล่น Prism Weave",
      guideIntro:
        "นำทางลำแสงเลเซอร์จากตัวปล่อยแสงไปยังคริสตัลเป้าหมายทุกดวง โดยให้แต่ละดวงได้รับสีตรงตามที่กำหนด",
      guideOpticsHeading: "อุปกรณ์ควบคุมแสง",
      guideMirrorDesc: "สะท้อนลำแสง 90° (/ หรือ \\) แตะซ้ำที่กระจกเพื่อหมุนมุมสะท้อน",
      guideSplitterDesc:
        "แยกลำแสงออกเป็น 2 ทาง (ตรงไป + สะท้อน 90°) และใช้รวมลำแสงที่ตัดกันได้ด้วย!",
      guideFilterDesc:
        "กรองให้ผ่านเฉพาะแสงสีแดง เขียว หรือน้ำเงิน (เช่น แยกแสงสีขาวให้เหลือเฉพาะสีแดง)",
      guideMixHeading: "หลักการผสมแสงสีแบบบวก",
      guideControlsHeading: "การควบคุม",
      controlsTouchLabel: "สัมผัส / เมาส์:",
      controlsTouchDesc:
        "แตะช่องว่างเพื่อวางอุปกรณ์ แตะอุปกรณ์ที่วางไว้เพื่อหมุน ลากเพื่อย้ายตำแหน่ง หรือคลิกขวาเพื่อลบออก",
      controlsKeyLabel: "คีย์บอร์ด:",
      controlsKeyDesc:
        "ลูกศร / WASD เลื่อนเคอร์เซอร์, Space / Enter วางหรือหมุน, R หมุน, Backspace / Delete ลบ, Z ย้อนกลับ, H คำใบ้",
      gotItBtn: "เข้าใจแล้ว — เริ่มเล่นเลย!",

      toolMirror: "กระจกสะท้อน",
      toolSplitter: "ตัวแยกแสง",
      toolFilter: "ฟิลเตอร์สี",
      toolFilterR: "ฟิลเตอร์แดง",
      toolFilterG: "ฟิลเตอร์เขียว",
      toolFilterB: "ฟิลเตอร์น้ำเงิน",

      colorRed: "แดง",
      colorGreen: "เขียว",
      colorBlue: "น้ำเงิน",
      colorYellow: "เหลือง",
      colorMagenta: "ม่วงแดง",
      colorCyan: "ฟ้าไซอัน",
      colorWhite: "ขาว",

      levelBadge: (n, total) => `ด่าน ${n} / ${total}`,
      endlessBadge: (n) => `สุ่มด่าน #${n}`,
      endlessTitle: (n) => `ปริศนาปริซึม #${n}`,
      endlessTip: "ปริศนาที่สุ่มสร้างใหม่พร้อมคำตอบ ผสมสีและนำทางแสงไปยังคริสตัลทุกดวง!",

      toastNoTool: "อุปกรณ์ชนิดนี้หมดแล้ว",
      toastLockedTile: "ไม่สามารถวางทับตัวปล่อยแสง คริสตัล หรือกำแพงได้",
      toastHintShown: "แสดงคำใบ้แล้ว! วางหรือหมุนอุปกรณ์ในช่องที่เรืองแสง",
      toastNoHint: "ตำแหน่งคำใบ้ทั้งหมดถูกวางเรียบร้อยแล้ว!",
      toastReset: "ล้างกระดานเรียบร้อย",
      toastUndo: "ย้อนกลับ 1 ขั้นแล้ว",
      toastWrongColor: "มีคริสตัลได้รับสีผสมไม่ตรงกับเป้าหมาย!",
      toastSoundOn: "เปิดเสียงเอฟเฟกต์",
      toastSoundOff: "ปิดเสียงแล้ว"
    }
  };

  let currentLang = "en";
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "th" || saved === "en") {
      currentLang = saved;
    } else if (navigator.language && navigator.language.toLowerCase().startsWith("th")) {
      currentLang = "th";
    }
  } catch (_) {
    // ignore storage errors
  }

  const listeners = new Set();

  function t(key, ...args) {
    const entry = DICT[currentLang]?.[key] ?? DICT.en[key] ?? key;
    return typeof entry === "function" ? entry(...args) : entry;
  }

  function applyDOM() {
    document.documentElement.lang = currentLang;
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (key) el.textContent = t(key);
    });
    document.querySelectorAll("[data-i18n-title]").forEach((el) => {
      const key = el.getAttribute("data-i18n-title");
      if (key) el.setAttribute("title", t(key));
    });

    const btnTH = document.getElementById("langTH");
    const btnEN = document.getElementById("langEN");
    if (btnTH && btnEN) {
      btnTH.classList.toggle("active", currentLang === "th");
      btnEN.classList.toggle("active", currentLang === "en");
    }
  }

  function setLang(lang) {
    if (lang !== "th" && lang !== "en") return;
    currentLang = lang;
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch (_) {
      // ignore
    }
    applyDOM();
    listeners.forEach((fn) => fn(lang));
  }

  function getLang() {
    return currentLang;
  }

  function onChange(fn) {
    listeners.add(fn);
  }

  global.I18N = { t, setLang, getLang, applyDOM, onChange };
})(window);
