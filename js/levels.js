/* ==========================================================================
   Prism Weave — 12 Hand-Crafted Levels + Verified Endless Puzzle Generator
   Colors (RGB Bitmask):
     1 = Red, 2 = Green, 4 = Blue,
     3 = Yellow (R+G), 5 = Magenta (R+B), 6 = Cyan (G+B), 7 = White (R+G+B)
   Directions:
     0 = North (0,-1), 1 = East (1,0), 2 = South (0,1), 3 = West (-1,0)
   Orientations:
     0 = '/' (N<->E, S<->W), 1 = '\' (N<->W, S<->E)
   ========================================================================== */

(function (global) {
  const LEVELS = [
    {
      id: 1,
      cols: 6,
      rows: 6,
      par: 1,
      title: { en: "First Reflection", th: "แสงสะท้อนแรก" },
      tip: {
        en: "Select a Mirror and place it at the beam's corner to bounce light into the crystal.",
        th: "เลือกกระจกสะท้อนแล้ววางที่มุมตัดของลำแสง เพื่อสะท้อนแสงเข้าสู่คริสตัล"
      },
      emitters: [{ x: 0, y: 2, dir: 1, color: 4 }],
      targets: [{ x: 4, y: 5, color: 4 }],
      walls: [
        { x: 2, y: 4 },
        { x: 3, y: 4 }
      ],
      inventory: { mirror: 1 },
      solution: [{ x: 4, y: 2, type: "mirror", rot: 1 }]
    },
    {
      id: 2,
      cols: 6,
      rows: 6,
      par: 2,
      title: { en: "Around the Pillar", th: "อ้อมเสาหินทมิฬ" },
      tip: {
        en: "Use two mirrors to route the crimson beam around the obsidian barrier.",
        th: "ใช้กระจก 2 บานนำทางลำแสงสีแดงอ้อมกำแพงหินทมิฬไปยังคริสตัล"
      },
      emitters: [{ x: 0, y: 1, dir: 1, color: 1 }],
      targets: [{ x: 5, y: 4, color: 1 }],
      walls: [
        { x: 3, y: 1 },
        { x: 3, y: 2 },
        { x: 3, y: 3 }
      ],
      inventory: { mirror: 2 },
      solution: [
        { x: 2, y: 1, type: "mirror", rot: 1 },
        { x: 2, y: 4, type: "mirror", rot: 1 }
      ]
    },
    {
      id: 3,
      cols: 6,
      rows: 6,
      par: 1,
      title: { en: "Twin Crystals", th: "คริสตัลคู่แฝด" },
      tip: {
        en: "A Beam Splitter lets light pass straight through AND reflects it 90° simultaneously!",
        th: "ตัวแยกแสงช่วยให้ลำแสงทะลุตรงไปและสะท้อน 90° พร้อมกันในครั้งเดียว!"
      },
      emitters: [{ x: 0, y: 3, dir: 1, color: 2 }],
      targets: [
        { x: 5, y: 3, color: 2 },
        { x: 3, y: 0, color: 2 }
      ],
      walls: [{ x: 1, y: 1 }],
      inventory: { splitter: 1 },
      solution: [{ x: 3, y: 3, type: "splitter", rot: 0 }]
    },
    {
      id: 4,
      cols: 7,
      rows: 7,
      par: 3,
      title: { en: "Pure Spectrum", th: "แยกสีบริสุทธิ์" },
      tip: {
        en: "White light contains R+G+B. Use Red and Blue filters to feed each crystal its pure color!",
        th: "แสงสีขาวมีครบทั้งแดง เขียว น้ำเงิน ใช้ฟิลเตอร์แดงและน้ำเงินกรองสีให้ตรงกับคริสตัลแต่ละดวง!"
      },
      emitters: [{ x: 0, y: 3, dir: 1, color: 7 }],
      targets: [
        { x: 6, y: 3, color: 1 },
        { x: 3, y: 0, color: 4 }
      ],
      walls: [
        { x: 1, y: 1 },
        { x: 5, y: 5 }
      ],
      inventory: { splitter: 1, filterR: 1, filterB: 1 },
      solution: [
        { x: 3, y: 3, type: "splitter", rot: 0 },
        { x: 5, y: 3, type: "filterR", rot: 0 },
        { x: 3, y: 1, type: "filterB", rot: 0 }
      ]
    },
    {
      id: 5,
      cols: 7,
      rows: 7,
      par: 2,
      title: { en: "Magenta Alchemy", th: "เล่นแร่แปรแสงม่วงแดง" },
      tip: {
        en: "Red + Blue = Magenta! Guide both beams into the same crystal to mix them.",
        th: "แดง + น้ำเงิน = ม่วงแดง! นำลำแสงทั้งสองเข้าสู่คริสตัลดวงเดียวกันเพื่อผสมสี"
      },
      emitters: [
        { x: 0, y: 1, dir: 1, color: 1 },
        { x: 6, y: 5, dir: 3, color: 4 }
      ],
      targets: [{ x: 3, y: 3, color: 5 }],
      walls: [
        { x: 2, y: 3 },
        { x: 4, y: 3 }
      ],
      inventory: { mirror: 2 },
      solution: [
        { x: 3, y: 1, type: "mirror", rot: 1 },
        { x: 3, y: 5, type: "mirror", rot: 1 }
      ]
    },
    {
      id: 6,
      cols: 7,
      rows: 7,
      par: 1,
      title: { en: "Solar Fusion", th: "หลอมรวมแสงสุริยะ" },
      tip: {
        en: "Red + Green = Yellow! Place a Splitter at the intersection to fuse both beams into twin Yellow rays.",
        th: "แดง + เขียว = เหลือง! วางตัวแยกแสงตรงจุดตัดเพื่อหลอมรวมลำแสงทั้งสองให้เป็นแสงสีเหลืองคู่"
      },
      emitters: [
        { x: 0, y: 2, dir: 1, color: 1 },
        { x: 3, y: 6, dir: 0, color: 2 }
      ],
      targets: [
        { x: 6, y: 2, color: 3 },
        { x: 3, y: 0, color: 3 }
      ],
      walls: [
        { x: 1, y: 4 },
        { x: 5, y: 4 }
      ],
      inventory: { splitter: 1 },
      solution: [{ x: 3, y: 2, type: "splitter", rot: 0 }]
    },
    {
      id: 7,
      cols: 7,
      rows: 7,
      par: 4,
      title: { en: "Oceanic Cyan", th: "มหาสมุทรสีไซอัน" },
      tip: {
        en: "Split White light, filter Green and Blue separately, then merge them into Cyan!",
        th: "แยกแสงขาว กรองเป็นสีเขียวและน้ำเงิน แล้วนำมาบรรจบกันเพื่อสร้างสีฟ้าไซอัน!"
      },
      emitters: [{ x: 0, y: 5, dir: 1, color: 7 }],
      targets: [{ x: 5, y: 1, color: 6 }],
      walls: [
        { x: 3, y: 3 },
        { x: 2, y: 2 }
      ],
      inventory: { splitter: 1, mirror: 2, filterG: 1, filterB: 1 },
      solution: [
        { x: 1, y: 5, type: "splitter", rot: 0 },
        { x: 1, y: 3, type: "filterG", rot: 0 },
        { x: 1, y: 1, type: "mirror", rot: 0 },
        { x: 3, y: 5, type: "filterB", rot: 0 },
        { x: 5, y: 5, type: "mirror", rot: 0 }
      ]
    },
    {
      id: 8,
      cols: 7,
      rows: 7,
      par: 4,
      title: { en: "Prism Convergence", th: "จุดบรรจบแสงขาว" },
      tip: {
        en: "Combine Red, Green, and Blue into one White crystal at the heart of the chamber.",
        th: "รวมแสงสีแดง เขียว และน้ำเงินเข้าสู่คริสตัลสีขาวที่ใจกลางห้อง!"
      },
      emitters: [
        { x: 0, y: 1, dir: 1, color: 1 },
        { x: 6, y: 1, dir: 3, color: 2 },
        { x: 3, y: 6, dir: 0, color: 4 }
      ],
      targets: [{ x: 3, y: 3, color: 7 }],
      walls: [
        { x: 1, y: 3 },
        { x: 5, y: 3 },
        { x: 3, y: 1 }
      ],
      inventory: { mirror: 4 },
      solution: [
        { x: 2, y: 1, type: "mirror", rot: 1 },
        { x: 2, y: 3, type: "mirror", rot: 1 },
        { x: 4, y: 1, type: "mirror", rot: 0 },
        { x: 4, y: 3, type: "mirror", rot: 0 }
      ]
    },
    {
      id: 9,
      cols: 7,
      rows: 7,
      par: 4,
      title: { en: "Hall of Mirrors", th: "โถงกระจกเขาวงกต" },
      tip: {
        en: "Thread a single emerald beam through the walls and split it to feed both crystals.",
        th: "นำลำแสงมรกตลัดเลาะผ่านกำแพงแล้วแยกแสงส่งให้คริสตัลทั้งสองดวง"
      },
      emitters: [{ x: 0, y: 0, dir: 1, color: 2 }],
      targets: [
        { x: 6, y: 3, color: 2 },
        { x: 0, y: 6, color: 2 }
      ],
      walls: [
        { x: 3, y: 0 },
        { x: 3, y: 1 },
        { x: 3, y: 2 },
        { x: 3, y: 4 },
        { x: 3, y: 5 }
      ],
      inventory: { mirror: 3, splitter: 1 },
      solution: [
        { x: 2, y: 0, type: "mirror", rot: 1 },
        { x: 2, y: 3, type: "mirror", rot: 1 },
        { x: 4, y: 3, type: "splitter", rot: 1 },
        { x: 4, y: 6, type: "mirror", rot: 0 }
      ]
    },
    {
      id: 10,
      cols: 8,
      rows: 8,
      par: 2,
      title: { en: "Chromatic Crossfire", th: "ลำแสงตัดข้ามมิติ" },
      tip: {
        en: "Split the Blue beam upward to merge with Red, creating twin Magenta fusions while keeping Blue flowing!",
        th: "แยกลำแสงสีน้ำเงินขึ้นไปผสานกับสีแดง เพื่อสร้างแสงสีม่วงแดงคู่พร้อมคงแสงน้ำเงินไว้!"
      },
      emitters: [
        { x: 0, y: 2, dir: 1, color: 1 },
        { x: 0, y: 5, dir: 1, color: 4 }
      ],
      targets: [
        { x: 7, y: 2, color: 5 },
        { x: 7, y: 5, color: 4 },
        { x: 4, y: 0, color: 5 }
      ],
      walls: [
        { x: 2, y: 3 },
        { x: 2, y: 4 }
      ],
      inventory: { splitter: 2 },
      solution: [
        { x: 4, y: 2, type: "splitter", rot: 0 },
        { x: 4, y: 5, type: "splitter", rot: 0 }
      ]
    },
    {
      id: 11,
      cols: 8,
      rows: 8,
      par: 6,
      title: { en: "Tri-Prism Vault", th: "คลังปริซึมสามสี" },
      tip: {
        en: "Split one White laser into three distinct channels: Red, Green, and Blue!",
        th: "แยกลำแสงสีขาวเพียงหนึ่งเดียวออกเป็น 3 ช่องสีบริสุทธิ์: แดง เขียว และน้ำเงิน!"
      },
      emitters: [{ x: 0, y: 6, dir: 1, color: 7 }],
      targets: [
        { x: 2, y: 0, color: 1 },
        { x: 4, y: 0, color: 2 },
        { x: 6, y: 0, color: 4 }
      ],
      walls: [
        { x: 1, y: 3 },
        { x: 3, y: 3 },
        { x: 5, y: 3 },
        { x: 7, y: 3 }
      ],
      inventory: { splitter: 2, mirror: 1, filterR: 1, filterG: 1, filterB: 1 },
      solution: [
        { x: 2, y: 6, type: "splitter", rot: 0 },
        { x: 2, y: 2, type: "filterR", rot: 0 },
        { x: 4, y: 6, type: "splitter", rot: 0 },
        { x: 4, y: 2, type: "filterG", rot: 0 },
        { x: 6, y: 6, type: "mirror", rot: 0 },
        { x: 6, y: 2, type: "filterB", rot: 0 }
      ]
    },
    {
      id: 12,
      cols: 8,
      rows: 8,
      par: 6,
      title: { en: "Grand Spectrum", th: "มหาสเปกตรัมแห่งแสง" },
      tip: {
        en: "Final mastery: weave Yellow, Cyan, and Magenta simultaneously from RGB emitters!",
        th: "บททดสอบสุดท้าย: ถักทอแสงสีเหลือง ไซอัน และม่วงแดงพร้อมกันจากแหล่งกำเนิด RGB!"
      },
      emitters: [
        { x: 0, y: 2, dir: 1, color: 1 },
        { x: 0, y: 5, dir: 1, color: 2 },
        { x: 3, y: 7, dir: 0, color: 4 }
      ],
      targets: [
        { x: 7, y: 2, color: 3 },
        { x: 3, y: 0, color: 5 },
        { x: 6, y: 5, color: 6 }
      ],
      walls: [
        { x: 1, y: 0 },
        { x: 1, y: 7 },
        { x: 5, y: 0 },
        { x: 7, y: 7 }
      ],
      inventory: { splitter: 3, mirror: 1 },
      solution: [
        { x: 3, y: 2, type: "splitter", rot: 0 },
        { x: 6, y: 2, type: "splitter", rot: 1 },
        { x: 3, y: 5, type: "splitter", rot: 0 },
        { x: 5, y: 5, type: "mirror", rot: 0 }
      ]
    }
  ];

  // Wait: let's double-check Level 12!
  // Emitters: Red (0,2)->E, Green (0,5)->E, Blue (3,7)->N.
  // If we want:
  // - Target Yellow (3 = R+G) at (7,2)
  // - Target Magenta (5 = R+B) at (3,0)
  // - Target Cyan (6 = G+B) at (7,5)
  // Let's trace!
  // 1. Blue from (3,7)->N goes straight up column 3:
  //    - Hits splitter '/' at (3,5): continues North (col 3) AND reflects East along row 5!
  //      Wait: Green from (0,5)->E also hits splitter '/' at (3,5): continues East along row 5 AND reflects North!
  //      Whoa! Then North on col 3 would have Green+Blue (Cyan), hitting (3,2) where Red is -> White!
  // Good catch! Let's make Level 12 cleanly separable so every target gets its EXACT secondary color:
  // Emitters:
  // - Red at (0,1)->E
  // - Green at (0,6)->E
  // - Blue at (7,4)->W
  // Let's trace:
  // - Red goes East on row 1:
  //   - Splitter '\' at (2,1): continues East on row 1 -> hits Target Yellow (7,1) [gets Red]
  //                            reflects South on col 2 -> hits Target Magenta (2,7) [gets Red]
  // - Green goes East on row 6:
  //   - Splitter '/' at (5,6): continues East on row 6 -> hits mirror '/' at (6,6) -> North -> hits Target Cyan (6,4)? Wait:
  //     Even cleaner:
  //     Green at (0,6)->E:
  //     - Splitter '/' at (5,6): reflects North on col 5 -> Mirror '\' at (5,1)? No, Mirror '/' at (5,1) reflects East -> merges into row 1 -> hits Target Yellow (7,1) [Red + Green = Yellow!]
  //     - Continues East on row 6 -> hits Target Cyan (7,6) [gets Green!]
  // - Blue at (7,3)->W:
  //   - Wait, Blue needs to reach Target Magenta (2,7) AND Target Cyan (7,6)!
  //   - Blue at (2,0)->S? Let's trace:
  //     Put Blue emitter at (4,0)->S:
  //     - Splitter '\' at (4,4): continues South to (4,7) -> wait, Mirror '/' at (4,7) reflects West to (2,7) [Target Magenta gets Blue + Red = Magenta!]
  //       AND reflects East on row 4 -> Mirror '\' at (7,4) reflects South to (7,6) [Target Cyan gets Blue + Green = Cyan!]
  // Let's verify NO unintended crossings!
  // - Row 1: Red from (0,1)->E to (7,1). At (2,1) splitter '\' sends Red South on col 2 to (2,7).
  //   At (5,1) Green comes North on col 5, hits mirror '/'? Wait: if (5,1) has a mirror '/', it blocks Red coming from (2,1)->E!
  //   Instead, put a SPLITTER '/' at (5,1)! Then Red passes straight through East to (7,1), AND Green coming North reflects East to (7,1)! Wait: Red also reflects North to (5,0) (off-board, harmless!).
  // - Col 4: Blue from (4,0)->S crosses Row 1 cleanly (no piece at (4,1)!), hits Splitter '\' at (4,4):
  //   - Continues South to (4,7), hits Mirror '/' at (4,7) -> reflects West to (2,7) Target Magenta! (Crosses nothing!)
  //   - Reflects East on Row 4 to (7,4), hits Mirror '\' at (7,4) -> reflects South to (7,6) Target Cyan! (Crosses col 5 at (5,4) cleanly!)
  // - Row 6: Green from (0,6)->E crosses col 2 at (2,6) cleanly (Red goes South there, no piece!), hits Splitter '/' at (5,6):
  //   - Continues East to (7,6) Target Cyan! (Green + Blue = Cyan!)
  //   - Reflects North on col 5 to (5,1), hits Splitter '/' at (5,1) -> reflects East to (7,1) Target Yellow! (Red + Green = Yellow!)
  // OH! That is an absolute masterpiece of a final level! Zero interference, every beam crosses cleanly, and all 3 secondary colors (Yellow, Magenta, Cyan) light up simultaneously!

  LEVELS[11] = {
    id: 12,
    cols: 8,
    rows: 8,
    par: 6,
    title: { en: "Grand Spectrum", th: "มหาสเปกตรัมแห่งแสง" },
    tip: {
      en: "Final mastery: weave Yellow, Magenta, and Cyan simultaneously from RGB emitters!",
      th: "บททดสอบสุดท้าย: ถักทอแสงสีเหลือง ม่วงแดง และไซอันพร้อมกันจากแหล่งกำเนิด RGB!"
    },
    emitters: [
      { x: 0, y: 1, dir: 1, color: 1 },
      { x: 0, y: 6, dir: 1, color: 2 },
      { x: 4, y: 0, dir: 2, color: 4 }
    ],
    targets: [
      { x: 7, y: 1, color: 3 },
      { x: 2, y: 7, color: 5 },
      { x: 7, y: 6, color: 6 }
    ],
    walls: [
      { x: 1, y: 3 },
      { x: 6, y: 3 }
    ],
    inventory: { splitter: 4, mirror: 2 },
    solution: [
      { x: 2, y: 1, type: "splitter", rot: 1 },
      { x: 5, y: 1, type: "splitter", rot: 0 },
      { x: 5, y: 6, type: "splitter", rot: 0 },
      { x: 4, y: 4, type: "splitter", rot: 1 },
      { x: 4, y: 7, type: "mirror", rot: 0 },
      { x: 7, y: 4, type: "mirror", rot: 1 }
    ]
  };

  // Level 6 par check: only 1 splitter needed! Let's update par to 1.
  LEVELS[5].par = 1;
  // Level 7 par check: 5 pieces in solution, update par to 5.
  LEVELS[6].par = 5;
  // Level 10 par check: 2 pieces in solution, update par to 2.
  LEVELS[9].par = 2;

  /**
   * Verified Procedural Endless Level Generator
   * Builds a guaranteed-solvable puzzle by constructing a valid optical path
   * with mirrors, splitters, and optional filters, simulating the beams,
   * and placing targets on illuminated cells.
   */
  function generateEndlessLevel(seedNum, simulateFn) {
    const cols = 7;
    const rows = 7;
    let s = (seedNum * 2654435761 + 1013904223) >>> 0;
    const rand = () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
    const randInt = (min, max) => min + Math.floor(rand() * (max - min + 1));

    for (let attempt = 0; attempt < 60; attempt++) {
      const occupied = new Set();
      const key = (x, y) => `${x},${y}`;

      const emitters = [];
      const emitterCount = rand() < 0.55 ? 1 : 2;
      const baseColors = emitterCount === 1 ? [7, 1, 2, 4] : [1, 2, 4];

      for (let i = 0; i < emitterCount; i++) {
        const edge = randInt(0, 3);
        let x = 0,
          y = 0,
          dir = 1;
        if (edge === 0) {
          x = randInt(1, cols - 2);
          y = 0;
          dir = 2;
        } else if (edge === 1) {
          x = cols - 1;
          y = randInt(1, rows - 2);
          dir = 3;
        } else if (edge === 2) {
          x = randInt(1, cols - 2);
          y = rows - 1;
          dir = 0;
        } else {
          x = 0;
          y = randInt(1, rows - 2);
          dir = 1;
        }
        if (occupied.has(key(x, y))) continue;
        occupied.add(key(x, y));
        const color =
          emitterCount === 1
            ? baseColors[randInt(0, baseColors.length - 1)]
            : [1, 2, 4][(i + randInt(0, 2)) % 3];
        emitters.push({ x, y, dir, color });
      }
      if (emitters.length === 0) continue;

      // Place 3 to 5 solution optics in interior cells
      const solution = [];
      const pieceCount = randInt(3, 5);
      const types =
        emitters.some((e) => e.color === 7)
          ? ["mirror", "splitter", "filterR", "filterG", "filterB"]
          : ["mirror", "mirror", "splitter"];

      for (let i = 0; i < pieceCount * 4 && solution.length < pieceCount; i++) {
        const x = randInt(1, cols - 2);
        const y = randInt(1, rows - 2);
        if (occupied.has(key(x, y))) continue;
        occupied.add(key(x, y));
        const type = types[randInt(0, types.length - 1)];
        const rot = type.startsWith("filter") ? 0 : randInt(0, 1);
        solution.push({ x, y, type, rot });
      }

      // Place 2 to 4 decorative/blocking walls away from pieces
      const walls = [];
      for (let i = 0; i < 10 && walls.length < 3; i++) {
        const x = randInt(1, cols - 2);
        const y = randInt(1, rows - 2);
        if (occupied.has(key(x, y))) continue;
        occupied.add(key(x, y));
        walls.push({ x, y });
      }

      // Simulate with solution pieces to find illuminated empty cells for targets
      const tempLevel = { cols, rows, emitters, targets: [], walls };
      const simWithSol = simulateFn(tempLevel, solution);

      // Find empty cells lit by beams (prefer cells with higher distance or mixed colors)
      const candidates = [];
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          if (occupied.has(key(x, y))) continue;
          const color = simWithSol.cellColor[y][x];
          if (color > 0) {
            candidates.push({ x, y, color });
          }
        }
      }

      if (candidates.length < 2) continue;

      // Shuffle candidates and pick 2-3 targets
      for (let i = candidates.length - 1; i > 0; i--) {
        const j = Math.floor(rand() * (i + 1));
        [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
      }

      const targetCount = Math.min(candidates.length, rand() < 0.5 ? 2 : 3);
      const targets = candidates.slice(0, targetCount);

      // Re-verify: 1) solved with solution, 2) NOT solved with empty board!
      const finalLevel = {
        id: 1000 + seedNum,
        endlessNum: seedNum,
        cols,
        rows,
        par: solution.length,
        emitters,
        targets,
        walls,
        inventory: {},
        solution
      };

      // Prune unused solution pieces so inventory is clean
      const verifyFull = simulateFn(finalLevel, solution);
      if (!verifyFull.allSolved) continue;

      const verifyEmpty = simulateFn(finalLevel, []);
      if (verifyEmpty.allSolved) continue;

      // Count inventory from solution
      const inv = {};
      for (const p of solution) {
        inv[p.type] = (inv[p.type] || 0) + 1;
      }
      finalLevel.inventory = inv;
      return finalLevel;
    }

    // Fallback to a guaranteed level clone if random attempts didn't converge
    const fallback = JSON.parse(JSON.stringify(LEVELS[seedNum % LEVELS.length]));
    fallback.endlessNum = seedNum;
    return fallback;
  }

  global.LEVEL_DATA = { LEVELS, generateEndlessLevel };
})(window);
