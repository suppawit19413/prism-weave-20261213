/* ==========================================================================
   Prism Weave — Optical Ray-Tracing Solver & 60fps Canvas Renderer
   ========================================================================== */

(function (global) {
  const DX = [0, 1, 0, -1];
  const DY = [-1, 0, 1, 0];
  const REFLECT_SLASH = [1, 0, 3, 2]; // '/'
  const REFLECT_BACK = [3, 2, 1, 0]; // '\'

  const COLOR_MAP = {
    1: { hex: "#ff3b5c", glow: "rgba(255, 59, 92, 0.85)", core: "#ffd4dc" },
    2: { hex: "#22e58b", glow: "rgba(34, 229, 139, 0.85)", core: "#d6ffeb" },
    4: { hex: "#38b6ff", glow: "rgba(56, 182, 255, 0.85)", core: "#d9f2ff" },
    3: { hex: "#ffd93d", glow: "rgba(255, 217, 61, 0.85)", core: "#fff7d1" },
    5: { hex: "#f055ff", glow: "rgba(240, 85, 255, 0.85)", core: "#fcd9ff" },
    6: { hex: "#2bf0ff", glow: "rgba(43, 240, 255, 0.85)", core: "#d9fdff" },
    7: { hex: "#f8fcff", glow: "rgba(235, 246, 255, 0.92)", core: "#ffffff" }
  };

  function getFilterMask(type) {
    if (type === "filterR") return 1;
    if (type === "filterG") return 2;
    if (type === "filterB") return 4;
    return 7;
  }

  /**
   * Fixed-point RGB optical beam simulator.
   * Returns segments for drawing, target reception state, and solved boolean.
   */
  function simulate(level, placedPieces) {
    const { cols, rows, emitters, targets, walls } = level;

    const wallSet = new Set(walls.map((w) => `${w.x},${w.y}`));
    const emitterMap = new Map(emitters.map((e) => [`${e.x},${e.y}`, e]));
    const targetMap = new Map(targets.map((t, idx) => [`${t.x},${t.y}`, { ...t, idx, received: 0 }]));
    const pieceMap = new Map(placedPieces.map((p) => [`${p.x},${p.y}`, p]));

    // Track outgoing beam bitmask from cell (x, y) in direction dir: outMask[y][x][dir]
    const outMask = Array.from({ length: rows }, () =>
      Array.from({ length: cols }, () => [0, 0, 0, 0])
    );
    // Track incoming beam bitmask arriving at cell (x, y) traveling in direction dir
    const inMask = Array.from({ length: rows }, () =>
      Array.from({ length: cols }, () => [0, 0, 0, 0])
    );

    const queue = [];

    function enqueueOut(x, y, dir, color) {
      if (!color) return;
      const prev = outMask[y][x][dir];
      const next = prev | color;
      if (next !== prev) {
        outMask[y][x][dir] = next;
        queue.push({ x, y, dir, color: next });
      }
    }

    for (const em of emitters) {
      enqueueOut(em.x, em.y, em.dir, em.color);
    }

    let steps = 0;
    const MAX_STEPS = cols * rows * 16;

    while (queue.length > 0 && steps < MAX_STEPS) {
      steps++;
      const ray = queue.shift();
      const nx = ray.x + DX[ray.dir];
      const ny = ray.y + DY[ray.dir];

      if (nx < 0 || nx >= cols || ny < 0 || ny >= rows) continue;

      const k = `${nx},${ny}`;
      inMask[ny][nx][ray.dir] |= ray.color;

      if (wallSet.has(k) || emitterMap.has(k)) {
        continue;
      }

      if (targetMap.has(k)) {
        targetMap.get(k).received |= ray.color;
        continue;
      }

      const piece = pieceMap.get(k);
      if (!piece) {
        enqueueOut(nx, ny, ray.dir, ray.color);
      } else if (piece.type === "mirror") {
        const newDir = piece.rot === 0 ? REFLECT_SLASH[ray.dir] : REFLECT_BACK[ray.dir];
        enqueueOut(nx, ny, newDir, ray.color);
      } else if (piece.type === "splitter") {
        const reflDir = piece.rot === 0 ? REFLECT_SLASH[ray.dir] : REFLECT_BACK[ray.dir];
        enqueueOut(nx, ny, ray.dir, ray.color);
        enqueueOut(nx, ny, reflDir, ray.color);
      } else if (piece.type.startsWith("filter")) {
        const filtered = ray.color & getFilterMask(piece.type);
        if (filtered > 0) {
          enqueueOut(nx, ny, ray.dir, filtered);
        }
      }
    }

    // Build half-cell beam segments for ultra-clean additive rendering
    const segments = [];
    const cellColor = Array.from({ length: rows }, () => Array(cols).fill(0));

    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        for (let dir = 0; dir < 4; dir++) {
          const outC = outMask[y][x][dir];
          if (outC > 0) {
            cellColor[y][x] |= outC;
            segments.push({
              x1: x + 0.5,
              y1: y + 0.5,
              x2: x + 0.5 + DX[dir] * 0.5,
              y2: y + 0.5 + DY[dir] * 0.5,
              color: outC,
              dir
            });
          }
          const inC = inMask[y][x][dir];
          if (inC > 0) {
            cellColor[y][x] |= inC;
            segments.push({
              x1: x + 0.5 - DX[dir] * 0.5,
              y1: y + 0.5 - DY[dir] * 0.5,
              x2: x + 0.5,
              y2: y + 0.5,
              color: inC,
              dir
            });
          }
        }
      }
    }

    const targetStates = targets.map((t) => {
      const state = targetMap.get(`${t.x},${t.y}`);
      const received = state ? state.received : 0;
      const lit = received === t.color;
      const wrong = received > 0 && received !== t.color;
      return { ...t, received, lit, wrong };
    });

    const litCount = targetStates.filter((t) => t.lit).length;
    const wrongCount = targetStates.filter((t) => t.wrong).length;
    const allSolved = targets.length > 0 && litCount === targets.length;

    return {
      segments,
      cellColor,
      targetStates,
      litCount,
      wrongCount,
      allSolved
    };
  }

  /**
   * Canvas 2D Renderer with DPR scaling, additive glow, animated photons,
   * crystal resonance rings, hover/cursor highlights, and hint overlay.
   */
  class BoardRenderer {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.tileSize = 64;
      this.offsetX = 0;
      this.offsetY = 0;
      this.dpr = 1;
      this.time = 0;
    }

    resize(cols, rows, containerWidth, containerHeight) {
      const pad = 8;
      const availW = Math.max(180, containerWidth - pad * 2);
      const availH = Math.max(180, containerHeight - pad * 2);
      const tile = Math.floor(Math.min(availW / cols, availH / rows));
      this.tileSize = Math.max(28, tile);

      const boardW = this.tileSize * cols;
      const boardH = this.tileSize * rows;

      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.round(boardW * this.dpr);
      this.canvas.height = Math.round(boardH * this.dpr);
      this.canvas.style.width = `${boardW}px`;
      this.canvas.style.height = `${boardH}px`;
      this.offsetX = 0;
      this.offsetY = 0;
    }

    screenToCell(clientX, clientY, cols, rows) {
      const rect = this.canvas.getBoundingClientRect();
      const x = Math.floor(((clientX - rect.left) / rect.width) * cols);
      const y = Math.floor(((clientY - rect.top) / rect.height) * rows);
      if (x < 0 || x >= cols || y < 0 || y >= rows) return null;
      return { x, y };
    }

    render(state, nowMs) {
      this.time = nowMs * 0.001;
      const { level, placed, sim, selectedCell, hoverCell, hintCell, selectedTool, dragging } = state;
      if (!level || !sim) return;

      const ctx = this.ctx;
      const ts = this.tileSize;
      const { cols, rows } = level;

      ctx.save();
      ctx.scale(this.dpr, this.dpr);

      // Background board plate
      const w = cols * ts;
      const h = rows * ts;
      ctx.fillStyle = "#080d1d";
      ctx.fillRect(0, 0, w, h);

      // Subtle tile grid
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const px = x * ts;
          const py = y * ts;
          ctx.fillStyle = (x + y) % 2 === 0 ? "rgba(20, 31, 60, 0.55)" : "rgba(15, 24, 48, 0.45)";
          ctx.fillRect(px + 1.5, py + 1.5, ts - 3, ts - 3);

          ctx.strokeStyle = "rgba(110, 150, 230, 0.11)";
          ctx.lineWidth = 1;
          ctx.strokeRect(px + 1.5, py + 1.5, ts - 3, ts - 3);
        }
      }

      // Hint pulse highlight
      if (hintCell) {
        const pulse = 0.55 + 0.45 * Math.sin(this.time * 5.2);
        const px = hintCell.x * ts;
        const py = hintCell.y * ts;
        ctx.save();
        ctx.fillStyle = `rgba(255, 217, 61, ${0.12 + 0.14 * pulse})`;
        ctx.fillRect(px + 2, py + 2, ts - 4, ts - 4);
        ctx.strokeStyle = `rgba(255, 217, 61, ${0.55 + 0.4 * pulse})`;
        ctx.lineWidth = 2.5;
        ctx.strokeRect(px + 3, py + 3, ts - 6, ts - 6);
        // Ghost outline of hinted optic
        ctx.globalAlpha = 0.55;
        this.drawOptic(ctx, hintCell.x, hintCell.y, hintCell.type, hintCell.rot, ts, true);
        ctx.restore();
      }

      // Hover / Selected cursor highlight
      const activeCell = hoverCell || selectedCell;
      if (activeCell) {
        const px = activeCell.x * ts;
        const py = activeCell.y * ts;
        ctx.strokeStyle = "rgba(56, 182, 255, 0.72)";
        ctx.lineWidth = 2;
        ctx.strokeRect(px + 2.5, py + 2.5, ts - 5, ts - 5);

        // Ghost preview when hovering empty tile with available tool
        const occupied =
          level.walls.some((b) => b.x === activeCell.x && b.y === activeCell.y) ||
          level.emitters.some((b) => b.x === activeCell.x && b.y === activeCell.y) ||
          level.targets.some((b) => b.x === activeCell.x && b.y === activeCell.y) ||
          placed.some((b) => b.x === activeCell.x && b.y === activeCell.y);

        if (!occupied && selectedTool && state.remaining[selectedTool] > 0 && !dragging) {
          ctx.save();
          ctx.globalAlpha = 0.35;
          this.drawOptic(ctx, activeCell.x, activeCell.y, selectedTool, 0, ts, true);
          ctx.restore();
        }
      }

      // Draw Laser Beams (Additive Glow Pass)
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.lineCap = "round";

      for (const seg of sim.segments) {
        const c = COLOR_MAP[seg.color] || COLOR_MAP[7];
        const x1 = seg.x1 * ts;
        const y1 = seg.y1 * ts;
        const x2 = seg.x2 * ts;
        const y2 = seg.y2 * ts;

        // Outer halo
        ctx.strokeStyle = c.glow;
        ctx.shadowColor = c.hex;
        ctx.shadowBlur = ts * 0.32;
        ctx.lineWidth = Math.max(5, ts * 0.16);
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();

        // Mid beam
        ctx.shadowBlur = ts * 0.12;
        ctx.strokeStyle = c.hex;
        ctx.lineWidth = Math.max(2.6, ts * 0.08);
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();

        // Crisp white-hot core
        ctx.shadowBlur = 0;
        ctx.strokeStyle = c.core;
        ctx.lineWidth = Math.max(1.2, ts * 0.032);
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();

        // Animated traveling photon dot
        const phase = (this.time * 2.4 + (seg.x1 + seg.y1) * 0.35) % 1;
        const px = x1 + (x2 - x1) * phase;
        const py = y1 + (y2 - y1) * phase;
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(px, py, Math.max(1.8, ts * 0.042), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Draw Walls
      for (const wall of level.walls) {
        this.drawWall(ctx, wall.x, wall.y, ts);
      }

      // Draw Emitters
      for (const em of level.emitters) {
        this.drawEmitter(ctx, em, ts);
      }

      // Draw Target Crystals
      for (const tgt of sim.targetStates) {
        this.drawTarget(ctx, tgt, ts);
      }

      // Draw Placed Optics
      for (const p of placed) {
        const isDragged = dragging && dragging.piece === p;
        if (isDragged) continue;
        const isSelected = selectedCell && selectedCell.x === p.x && selectedCell.y === p.y;
        this.drawOptic(ctx, p.x, p.y, p.type, p.rot, ts, false, isSelected);
      }

      // Draw Dragged Piece under pointer
      if (dragging && dragging.pointerX != null) {
        ctx.save();
        ctx.globalAlpha = 0.85;
        const gx = dragging.pointerX / ts - 0.5;
        const gy = dragging.pointerY / ts - 0.5;
        this.drawOptic(ctx, gx, gy, dragging.piece.type, dragging.piece.rot, ts, false, true);
        ctx.restore();
      }

      ctx.restore();
    }

    drawWall(ctx, gx, gy, ts) {
      const pad = ts * 0.1;
      const x = gx * ts + pad;
      const y = gy * ts + pad;
      const s = ts - pad * 2;
      const r = Math.max(4, ts * 0.12);

      const grad = ctx.createLinearGradient(x, y, x + s, y + s);
      grad.addColorStop(0, "#243052");
      grad.addColorStop(1, "#12182b");

      ctx.save();
      ctx.fillStyle = grad;
      this.roundRect(ctx, x, y, s, s, r);
      ctx.fill();

      ctx.strokeStyle = "rgba(130, 160, 220, 0.28)";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Subtle inner diagonal hatch
      ctx.strokeStyle = "rgba(255, 255, 255, 0.06)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(x + s * 0.25, y + s * 0.75);
      ctx.lineTo(x + s * 0.75, y + s * 0.25);
      ctx.stroke();
      ctx.restore();
    }

    drawEmitter(ctx, em, ts) {
      const cx = (em.x + 0.5) * ts;
      const cy = (em.y + 0.5) * ts;
      const col = COLOR_MAP[em.color] || COLOR_MAP[7];
      const rad = ts * 0.34;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate((em.dir - 1) * (Math.PI / 2));

      // Metallic housing
      ctx.fillStyle = "#182342";
      ctx.strokeStyle = "rgba(160, 195, 255, 0.45)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, rad, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Nozzle pointing East in local coords
      ctx.fillStyle = "#263660";
      ctx.fillRect(rad * 0.35, -rad * 0.35, rad * 0.78, rad * 0.7);
      ctx.strokeRect(rad * 0.35, -rad * 0.35, rad * 0.78, rad * 0.7);

      // Glowing core
      ctx.shadowColor = col.hex;
      ctx.shadowBlur = ts * 0.28;
      ctx.fillStyle = col.hex;
      ctx.beginPath();
      ctx.arc(0, 0, rad * 0.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(0, 0, rad * 0.22, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    drawTarget(ctx, tgt, ts) {
      const cx = (tgt.x + 0.5) * ts;
      const cy = (tgt.y + 0.5) * ts;
      const col = COLOR_MAP[tgt.color] || COLOR_MAP[7];
      const rad = ts * 0.34;
      const pulse = 0.5 + 0.5 * Math.sin(this.time * (tgt.lit ? 5 : 2.2));

      ctx.save();
      ctx.translate(cx, cy);

      // Outer resonance ring when lit
      if (tgt.lit) {
        ctx.strokeStyle = col.hex;
        ctx.shadowColor = col.hex;
        ctx.shadowBlur = ts * 0.35;
        ctx.lineWidth = 2.5;
        ctx.globalAlpha = 0.55 + 0.4 * pulse;
        ctx.beginPath();
        ctx.arc(0, 0, rad * (1.15 + 0.1 * pulse), 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 1;
      } else if (tgt.wrong) {
        // Warning dashed ring when receiving wrong color mix
        ctx.strokeStyle = "#ff8a3d";
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.arc(0, 0, rad * 1.18, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Diamond / Octagon Crystal
      ctx.beginPath();
      const sides = 6;
      for (let i = 0; i < sides; i++) {
        const angle = (Math.PI / 3) * i - Math.PI / 6;
        const rx = Math.cos(angle) * rad;
        const ry = Math.sin(angle) * rad;
        if (i === 0) ctx.moveTo(rx, ry);
        else ctx.lineTo(rx, ry);
      }
      ctx.closePath();

      ctx.fillStyle = tgt.lit ? col.hex : "rgba(14, 22, 44, 0.88)";
      ctx.shadowColor = col.hex;
      ctx.shadowBlur = tgt.lit ? ts * 0.35 : ts * 0.14;
      ctx.fill();

      ctx.strokeStyle = col.hex;
      ctx.lineWidth = tgt.lit ? 2.5 : 2.2;
      ctx.stroke();

      // Inner crystal facet
      ctx.shadowBlur = 0;
      ctx.beginPath();
      for (let i = 0; i < sides; i++) {
        const angle = (Math.PI / 3) * i - Math.PI / 6;
        const rx = Math.cos(angle) * rad * 0.45;
        const ry = Math.sin(angle) * rad * 0.45;
        if (i === 0) ctx.moveTo(rx, ry);
        else ctx.lineTo(rx, ry);
      }
      ctx.closePath();
      ctx.fillStyle = tgt.lit ? "#ffffff" : col.glow;
      ctx.fill();

      ctx.restore();
    }

    drawOptic(ctx, gx, gy, type, rot, ts, isGhost = false, isSelected = false) {
      const cx = (gx + 0.5) * ts;
      const cy = (gy + 0.5) * ts;
      const len = ts * 0.36;

      ctx.save();
      ctx.translate(cx, cy);

      if (isSelected && !isGhost) {
        ctx.fillStyle = "rgba(56, 182, 255, 0.14)";
        ctx.beginPath();
        ctx.arc(0, 0, ts * 0.42, 0, Math.PI * 2);
        ctx.fill();
      }

      if (type === "mirror") {
        // '/' is -45deg, '\' is +45deg
        ctx.rotate(rot === 0 ? -Math.PI / 4 : Math.PI / 4);

        // Backing plate
        ctx.strokeStyle = "#314674";
        ctx.lineWidth = Math.max(6, ts * 0.13);
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(-len, 0);
        ctx.lineTo(len, 0);
        ctx.stroke();

        // Reflective silver-cyan face
        ctx.strokeStyle = "#c8eeff";
        ctx.shadowColor = "#38b6ff";
        ctx.shadowBlur = isGhost ? 0 : 10;
        ctx.lineWidth = Math.max(2.6, ts * 0.055);
        ctx.beginPath();
        ctx.moveTo(-len * 0.9, 0);
        ctx.lineTo(len * 0.9, 0);
        ctx.stroke();
      } else if (type === "splitter") {
        // Semi-transparent prism cube with diagonal semi-silvered plane
        const box = ts * 0.28;
        ctx.fillStyle = "rgba(130, 195, 255, 0.14)";
        ctx.strokeStyle = "rgba(160, 215, 255, 0.65)";
        ctx.lineWidth = 1.6;
        ctx.fillRect(-box, -box, box * 2, box * 2);
        ctx.strokeRect(-box, -box, box * 2, box * 2);

        ctx.rotate(rot === 0 ? -Math.PI / 4 : Math.PI / 4);
        ctx.strokeStyle = "#f095ff";
        ctx.shadowColor = "#f055ff";
        ctx.shadowBlur = isGhost ? 0 : 10;
        ctx.lineWidth = Math.max(2.5, ts * 0.055);
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.moveTo(-len * 0.95, 0);
        ctx.lineTo(len * 0.95, 0);
        ctx.stroke();
        ctx.setLineDash([]);
      } else if (type.startsWith("filter")) {
        const mask = getFilterMask(type);
        const col = COLOR_MAP[mask];
        const rad = ts * 0.28;

        ctx.fillStyle = col.glow;
        ctx.globalAlpha *= 0.35;
        ctx.beginPath();
        ctx.arc(0, 0, rad, 0, Math.PI * 2);
        ctx.fill();

        ctx.globalAlpha = isGhost ? 0.5 : 1;
        ctx.strokeStyle = col.hex;
        ctx.shadowColor = col.hex;
        ctx.shadowBlur = isGhost ? 0 : 12;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, rad, 0, Math.PI * 2);
        ctx.stroke();

        // Channel letter (R / G / B) for colorblind accessibility!
        ctx.shadowBlur = 0;
        ctx.fillStyle = "#ffffff";
        ctx.font = `700 ${Math.max(10, Math.round(ts * 0.24))}px system-ui, sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(type.slice(-1), 0, 1);
      }

      ctx.restore();
    }

    roundRect(ctx, x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
    }
  }

  global.OpticalEngine = { simulate, BoardRenderer, COLOR_MAP };
})(window);
