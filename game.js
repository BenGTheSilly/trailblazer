(() => {
  'use strict';

  const BEST_HEIGHT_KEY = 'oot_climb_best_ft';
  const PALETTE = {
    canvas: '#F3E5D0',
    surface: '#E8D2B5',
    elevated: '#FAF0E1',
    espresso: '#3A2218',
    orange: '#D96B27',
    orangeDark: '#BF5617',
    terracotta: '#B83A24',
    terracottaDark: '#8F2817',
    yellow: '#EAB308',
    pantsShade: '#D6BA94'
  };

  const HOLD_TYPES = {
    Jug: { drain: 3, recover: 3, color: PALETTE.orange, label: 'Jug' },
    Crimp: { drain: 11, recover: 0, color: PALETTE.terracotta, label: 'Crimp' },
    Pinch: { drain: 9, recover: 0, color: PALETTE.orangeDark, label: 'Pinch' },
    Sloper: { drain: 13, recover: 0, color: PALETTE.surface, label: 'Sloper' },
    Pocket: { drain: 8, recover: 0, color: PALETTE.espresso, label: 'Pocket' },
    Foothold: { drain: 2, recover: 1, color: PALETTE.pantsShade, label: 'Foothold' }
  };

  const els = {
    openBtn: document.getElementById('open-climb-game-btn'),
    modal: document.getElementById('climb-game-modal'),
    closeBtn: document.getElementById('close-climb-game-modal'),
    heightFt: document.getElementById('game-height-ft'),
    bestFt: document.getElementById('game-best-ft'),

    knotStage: document.getElementById('game-knot-stage'),
    knotCanvas: document.getElementById('knot-canvas'),
    knotStepBtns: Array.from(document.querySelectorAll('.knot-step-btn')),
    startClimbBtn: document.getElementById('start-climb-btn'),

    climbStage: document.getElementById('game-climb-stage'),
    staminaFill: document.getElementById('game-stamina-fill'),
    runoutPill: document.getElementById('game-runout-pill'),
    gearPill: document.getElementById('game-gear-pill'),
    statusMsg: document.getElementById('game-status-msg'),
    climbCanvas: document.getElementById('climb-canvas'),
    gameOverOverlay: document.getElementById('game-over-overlay'),
    gameOverSummary: document.getElementById('game-over-summary'),
    retryBtn: document.getElementById('game-retry-btn'),

    limbBtns: Array.from(document.querySelectorAll('[data-limb]')),
    placeNutBtn: document.getElementById('place-nut-btn'),
    placeCamBtn: document.getElementById('place-cam-btn'),
    clipDrawBtn: document.getElementById('clip-draw-btn'),
    shakeOutBtn: document.getElementById('shake-out-btn')
  };

  if (!els.openBtn || !els.modal) return;

  const sharkLogo = new Image();
  sharkLogo.src = './assets/shark-face-boulder.png?v=5';

  const game = {
    knotStep: 0,
    running: false,
    rafId: null,
    bestFt: loadBestHeight(),
    heightFt: 0,
    stamina: 100,
    selectedLimb: 'auto',
    nuts: 5,
    cams: 5,
    draws: 8,
    cameraY: 0,
    maxGenY: 0,
    holds: [],
    cracks: [],
    placedGear: [],
    lastClippedY: 0,
    whipper: null,
    gameOver: false,
    limbs: {
      lh: { x: 155, y: 120, holdId: null },
      rh: { x: 205, y: 125, holdId: null },
      lf: { x: 162, y: 45, holdId: null },
      rf: { x: 198, y: 45, holdId: null }
    },
    width: 360,
    height: 330
  };

  function loadBestHeight() {
    try {
      const v = parseInt(localStorage.getItem(BEST_HEIGHT_KEY) || '0', 10);
      return Number.isFinite(v) ? v : 0;
    } catch {
      return 0;
    }
  }

  function saveBestHeight(ft) {
    try {
      localStorage.setItem(BEST_HEIGHT_KEY, String(ft));
    } catch {
      // ignore
    }
  }

  /* ---------------- Stage 1: Figure-8 Follow-Through Knot ---------------- */
  function resetKnotStage() {
    game.knotStep = 0;
    game.running = false;
    if (game.rafId) {
      cancelAnimationFrame(game.rafId);
      game.rafId = null;
    }
    els.knotStage.hidden = false;
    els.climbStage.hidden = true;
    els.startClimbBtn.disabled = true;

    for (const btn of els.knotStepBtns) {
      const step = parseInt(btn.dataset.knotStep, 10);
      btn.classList.remove('is-done');
      btn.disabled = step !== 1;
    }

    drawKnotCanvas();
  }

  function drawKnotCanvas() {
    const canvas = els.knotCanvas;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = PALETTE.canvas;
    ctx.fillRect(0, 0, w, h);

    // Draw Terracotta Harness tie-in points (left side)
    ctx.save();
    ctx.strokeStyle = PALETTE.terracotta;
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(45, 55);
    ctx.quadraticCurveTo(92, 100, 45, 145);
    ctx.stroke();

    ctx.strokeStyle = PALETTE.espresso;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Belay loop
    ctx.strokeStyle = PALETTE.terracottaDark;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(74, 86);
    ctx.lineTo(74, 114);
    ctx.stroke();

    ctx.fillStyle = PALETTE.espresso;
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText('HARNESS', 18, 175);
    ctx.restore();

    const step = game.knotStep;

    // Step 1+: Figure-8 bight in burnt orange
    if (step >= 1) {
      ctx.save();
      ctx.strokeStyle = PALETTE.espresso;
      ctx.lineWidth = 12;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      const drawFig8 = (offset) => {
        ctx.beginPath();
        ctx.moveTo(335, 130 + offset);
        ctx.bezierCurveTo(280, 130 + offset, 240, 62 + offset, 195, 68 + offset);
        ctx.bezierCurveTo(155, 73 + offset, 160, 130 + offset, 200, 128 + offset);
        ctx.bezierCurveTo(240, 125 + offset, 238, 65 + offset, 180, 72 + offset);
        ctx.stroke();
      };

      drawFig8(0);
      ctx.strokeStyle = PALETTE.orange;
      ctx.lineWidth = 8;
      drawFig8(0);
      ctx.restore();
    }

    // Step 2+: Thread through harness tie-in loop
    if (step >= 2) {
      ctx.save();
      ctx.strokeStyle = PALETTE.espresso;
      ctx.lineWidth = 12;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(180, 72);
      ctx.bezierCurveTo(120, 65, 62, 85, 68, 102);
      ctx.bezierCurveTo(72, 118, 125, 122, 175, 116);
      ctx.stroke();

      ctx.strokeStyle = PALETTE.orange;
      ctx.lineWidth = 8;
      ctx.stroke();
      ctx.restore();
    }

    // Step 3+: Follow-through retrace
    if (step >= 3) {
      ctx.save();
      ctx.strokeStyle = PALETTE.espresso;
      ctx.lineWidth = 11;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(175, 116);
      ctx.bezierCurveTo(215, 112, 230, 82, 198, 80);
      ctx.bezierCurveTo(170, 80, 174, 140, 222, 140);
      ctx.bezierCurveTo(268, 140, 295, 146, 326, 152);
      ctx.stroke();

      ctx.strokeStyle = PALETTE.orangeDark;
      ctx.lineWidth = 7;
      ctx.stroke();
      ctx.restore();
    }

    // Step 4: Dress & Check Knot (sparing yellow safety highlight)
    if (step >= 4) {
      ctx.save();
      ctx.strokeStyle = PALETTE.yellow;
      ctx.lineWidth = 3;
      ctx.setLineDash([5, 4]);
      ctx.strokeRect(148, 54, 112, 102);
      ctx.setLineDash([]);

      ctx.fillStyle = PALETTE.terracottaDark;
      ctx.font = 'bold 12px sans-serif';
      ctx.fillText('DRESSED & CHECKED (5 PAIRS + TAIL)', 115, 30);
      ctx.restore();
    } else {
      ctx.fillStyle = PALETTE.espresso;
      ctx.font = 'bold 12px sans-serif';
      const prompts = [
        'Step 1: Form Figure-8 Bight',
        'Step 2: Thread through Harness Tie-In',
        'Step 3: Follow-Through Retrace',
        'Step 4: Dress & Check Knot'
      ];
      ctx.fillText(prompts[step] || '', 115, 30);
    }
  }

  /* ---------------- Stage 2: Procedural Cliff & Trad Climb ---------------- */
  function initClimbWorld() {
    const rect = els.climbCanvas.getBoundingClientRect();
    game.width = Math.max(300, Math.round(rect.width || 360));
    game.height = 330;

    game.heightFt = 0;
    game.stamina = 100;
    game.nuts = 5;
    game.cams = 5;
    game.draws = 8;
    game.cameraY = 0;
    game.maxGenY = 0;
    game.holds = [];
    game.cracks = [];
    game.placedGear = [];
    game.lastClippedY = 0;
    game.whipper = null;
    game.gameOver = false;

    const midX = game.width / 2;

    // Starting stance holds
    const startHolds = [
      { id: 'h-start-lf', x: midX - 24, y: 42, type: 'Foothold' },
      { id: 'h-start-rf', x: midX + 24, y: 42, type: 'Foothold' },
      { id: 'h-start-lh', x: midX - 30, y: 120, type: 'Jug' },
      { id: 'h-start-rh', x: midX + 30, y: 126, type: 'Jug' }
    ];
    game.holds.push(...startHolds);

    game.limbs = {
      lf: { x: startHolds[0].x, y: startHolds[0].y, holdId: startHolds[0].id },
      rf: { x: startHolds[1].x, y: startHolds[1].y, holdId: startHolds[1].id },
      lh: { x: startHolds[2].x, y: startHolds[2].y, holdId: startHolds[2].id },
      rh: { x: startHolds[3].x, y: startHolds[3].y, holdId: startHolds[3].id }
    };

    generateCliffUpTo(900);
    els.gameOverOverlay.hidden = true;
    els.statusMsg.textContent = 'Tap any reachable hold to climb! Place Nuts/Cams in cracks & clip Quickdraws.';
    updateHud();
  }

  function generateCliffUpTo(targetY) {
    const padX = 44;
    const usableW = Math.max(180, game.width - padX * 2);
    const holdKeys = Object.keys(HOLD_TYPES);

    let y = Math.max(155, game.maxGenY + 42);
    while (y <= targetY) {
      const count = 2 + Math.floor(Math.random() * 2);
      for (let i = 0; i < count; i++) {
        const x = padX + Math.random() * usableW;
        const jitterY = y + (Math.random() * 24 - 12);
        const type = holdKeys[Math.floor(Math.random() * holdKeys.length)];
        game.holds.push({
          id: `h-${Math.round(jitterY)}-${Math.round(x)}-${game.holds.length}`,
          x,
          y: jitterY,
          type
        });
      }

      // Procedural Nut or Cam crack every ~95px
      if (Math.random() < 0.58) {
        const crackType = Math.random() < 0.5 ? 'Nut Crack' : 'Cam Crack';
        const cx = padX + 20 + Math.random() * (usableW - 40);
        game.cracks.push({
          id: `c-${Math.round(y)}-${game.cracks.length}`,
          x: cx,
          y: y + 10,
          type: crackType,
          len: 36 + Math.random() * 18
        });
      }

      y += 46;
    }
    game.maxGenY = y;
  }

  function getWaistPos() {
    const avgFootY = (game.limbs.lf.y + game.limbs.rf.y) / 2;
    const avgHandY = (game.limbs.lh.y + game.limbs.rh.y) / 2;
    const x = (game.limbs.lh.x + game.limbs.rh.x + game.limbs.lf.x + game.limbs.rf.x) / 4;
    const y = (avgFootY + avgHandY) / 2;
    return { x, y };
  }

  function updateHud() {
    const waist = getWaistPos();
    const currentFt = Math.max(0, Math.round((waist.y - 80) / 14));
    if (currentFt > game.heightFt) {
      game.heightFt = currentFt;
    }
    if (game.heightFt > game.bestFt) {
      game.bestFt = game.heightFt;
      saveBestHeight(game.bestFt);
    }

    els.heightFt.textContent = `${game.heightFt} ft`;
    els.bestFt.textContent = `${game.bestFt} ft`;

    const runoutFt = Math.max(0, Math.round((waist.y - game.lastClippedY) / 14));
    els.runoutPill.textContent = `Runout: ${runoutFt} ft`;
    els.gearPill.textContent = `Nuts: ${game.nuts} | Cams: ${game.cams} | Draws: ${game.draws}`;

    const pct = Math.max(0, Math.min(100, Math.round(game.stamina)));
    els.staminaFill.style.width = `${pct}%`;
    els.staminaFill.classList.toggle('is-low', pct <= 30);
  }

  function triggerWhipper(reason) {
    if (game.whipper || game.gameOver) return;
    const waist = getWaistPos();
    const runout = Math.max(0, waist.y - game.lastClippedY);
    const fallTargetY = game.lastClippedY > 20 ? game.lastClippedY - runout : 0;

    game.whipper = {
      startY: waist.y,
      currentY: waist.y,
      targetY: Math.max(0, fallTargetY),
      velocity: 0,
      reason
    };
    els.statusMsg.textContent = `WHIPPER! ${reason}`;
  }

  function finishWhipper() {
    const w = game.whipper;
    game.whipper = null;

    if (w.targetY <= 25 || game.lastClippedY <= 20) {
      game.gameOver = true;
      els.gameOverSummary.textContent = `You decked from ${game.heightFt} ft! Best height: ${game.bestFt} ft.`;
      els.gameOverOverlay.hidden = false;
      els.statusMsg.textContent = 'Decked! Re-tie your Figure-8 knot to climb again.';
      return;
    }

    // Caught on gear! Reposition climber near catch height
    const catchY = w.targetY;
    const midX = game.width / 2;
    game.limbs.lf = { x: midX - 20, y: Math.max(20, catchY - 35), holdId: null };
    game.limbs.rf = { x: midX + 20, y: Math.max(20, catchY - 35), holdId: null };
    game.limbs.lh = { x: midX - 26, y: catchY + 35, holdId: null };
    game.limbs.rh = { x: midX + 26, y: catchY + 35, holdId: null };
    game.stamina = 65;
    els.statusMsg.textContent = 'Gear held! Caught the whipper on your last clipped piece.';
    updateHud();
  }

  function pickLimbForHold(hold) {
    if (game.selectedLimb !== 'auto') return game.selectedLimb;
    const waist = getWaistPos();
    if (hold.type === 'Foothold' || hold.y < waist.y - 8) {
      const dL = Math.hypot(hold.x - game.limbs.lf.x, hold.y - game.limbs.lf.y);
      const dR = Math.hypot(hold.x - game.limbs.rf.x, hold.y - game.limbs.rf.y);
      return dL <= dR ? 'lf' : 'rf';
    }
    const dL = Math.hypot(hold.x - game.limbs.lh.x, hold.y - game.limbs.lh.y);
    const dR = Math.hypot(hold.x - game.limbs.rh.x, hold.y - game.limbs.rh.y);
    return dL <= dR ? 'lh' : 'rh';
  }

  function handleCanvasTap(clientX, clientY) {
    if (game.gameOver || game.whipper) return;

    const rect = els.climbCanvas.getBoundingClientRect();
    const sx = clientX - rect.left;
    const sy = clientY - rect.top;
    const worldY = game.cameraY + (game.height - sy);

    let bestHold = null;
    let bestDist = 28;
    for (const h of game.holds) {
      const d = Math.hypot(h.x - sx, h.y - worldY);
      if (d < bestDist) {
        bestDist = d;
        bestHold = h;
      }
    }

    if (!bestHold) return;

    const limbKey = pickLimbForHold(bestHold);
    const waist = getWaistPos();
    const reach = Math.hypot(bestHold.x - waist.x, bestHold.y - waist.y);
    if (reach > 125) {
      els.statusMsg.textContent = 'Hold out of reach! Move feet or other hand up first.';
      return;
    }

    game.limbs[limbKey] = { x: bestHold.x, y: bestHold.y, holdId: bestHold.id };

    const info = HOLD_TYPES[bestHold.type] || HOLD_TYPES.Jug;
    game.stamina = Math.max(0, Math.min(100, game.stamina - info.drain + info.recover));

    const newWaist = getWaistPos();
    if (newWaist.y + 450 > game.maxGenY) {
      generateCliffUpTo(newWaist.y + 600);
    }

    els.statusMsg.textContent = `Moved ${limbKey.toUpperCase()} to ${info.label}.`;
    updateHud();

    if (game.stamina <= 0) {
      triggerWhipper('Pumped out on the wall!');
    }
  }

  function placeProtection(gearKind) {
    if (game.gameOver || game.whipper) return;
    if (gearKind === 'Nut' && game.nuts <= 0) {
      els.statusMsg.textContent = 'Out of Nuts!';
      return;
    }
    if (gearKind === 'Cam' && game.cams <= 0) {
      els.statusMsg.textContent = 'Out of Cams!';
      return;
    }

    const waist = getWaistPos();
    const targetCrackType = gearKind === 'Nut' ? 'Nut Crack' : 'Cam Crack';

    const nearby = game.cracks.find(
      (c) =>
        c.type === targetCrackType &&
        Math.hypot(c.x - waist.x, c.y - (waist.y + 30)) < 115 &&
        !game.placedGear.some((g) => g.crackId === c.id)
    );

    if (!nearby) {
      els.statusMsg.textContent = `No open ${targetCrackType} within reach!`;
      return;
    }

    if (gearKind === 'Nut') game.nuts -= 1;
    else game.cams -= 1;

    game.placedGear.push({
      id: `g-${Date.now()}-${game.placedGear.length}`,
      crackId: nearby.id,
      type: gearKind,
      x: nearby.x,
      y: nearby.y,
      clipped: false
    });

    els.statusMsg.textContent = `Placed ${gearKind} in ${nearby.type}! Now clip a Quickdraw.`;
    updateHud();
  }

  function clipQuickdraw() {
    if (game.gameOver || game.whipper) return;
    if (game.draws <= 0) {
      els.statusMsg.textContent = 'Out of Quickdraws!';
      return;
    }

    const waist = getWaistPos();
    const unclipped = game.placedGear.find(
      (g) => !g.clipped && Math.hypot(g.x - waist.x, g.y - (waist.y + 20)) < 120
    );

    if (!unclipped) {
      els.statusMsg.textContent = 'Place a Nut or Cam nearby before clipping a Quickdraw.';
      return;
    }

    game.draws -= 1;
    unclipped.clipped = true;
    if (unclipped.y > game.lastClippedY) {
      game.lastClippedY = unclipped.y;
    }
    els.statusMsg.textContent = `Clipped Quickdraw to ${unclipped.type}! Rope secured.`;
    updateHud();
  }

  function shakeOutRest() {
    if (game.gameOver || game.whipper) return;
    game.stamina = Math.min(100, game.stamina + 28);
    els.statusMsg.textContent = 'Shook out & chalked up! (+28 stamina)';
    updateHud();
  }

  /* ---------------- Rendering ---------------- */
  function drawTieDyeShirt(ctx, cx, cy, shoulderW, torsoH) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx - shoulderW / 2, cy - torsoH / 2);
    ctx.lineTo(cx + shoulderW / 2, cy - torsoH / 2);
    ctx.lineTo(cx + shoulderW * 0.4, cy + torsoH / 2);
    ctx.lineTo(cx - shoulderW * 0.4, cy + torsoH / 2);
    ctx.closePath();
    ctx.clip();

    // Base tan
    ctx.fillStyle = PALETTE.canvas;
    ctx.fillRect(cx - shoulderW, cy - torsoH, shoulderW * 2, torsoH * 2);

    // Tie-dye swirl rings in burnt orange, terracotta red, and sparing yellow
    const rings = [
      { r: 22, color: PALETTE.orange },
      { r: 16, color: PALETTE.terracotta },
      { r: 11, color: PALETTE.yellow },
      { r: 6, color: PALETTE.orangeDark }
    ];
    for (const ring of rings) {
      ctx.beginPath();
      ctx.arc(cx, cy + 2, ring.r, 0, Math.PI * 2);
      ctx.fillStyle = ring.color;
      ctx.fill();
    }

    // Shark Face boulder logo printed on the back of the shirt
    if (sharkLogo.complete && sharkLogo.naturalWidth > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy + 2, 11, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(sharkLogo, cx - 11, cy - 9, 22, 22);
      ctx.restore();

      ctx.strokeStyle = PALETTE.espresso;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(cx, cy + 2, 11, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();

    // Shirt outline
    ctx.strokeStyle = PALETTE.espresso;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - shoulderW / 2, cy - torsoH / 2);
    ctx.lineTo(cx + shoulderW / 2, cy - torsoH / 2);
    ctx.lineTo(cx + shoulderW * 0.4, cy + torsoH / 2);
    ctx.lineTo(cx - shoulderW * 0.4, cy + torsoH / 2);
    ctx.closePath();
    ctx.stroke();
  }

  function renderClimbFrame() {
    const canvas = els.climbCanvas;
    const dpr = window.devicePixelRatio || 1;
    const targetW = Math.round(game.width * dpr);
    const targetH = Math.round(game.height * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Update camera smoothly toward waist
    const waist = getWaistPos();
    const activeWaistY = game.whipper ? game.whipper.currentY : waist.y;
    const desiredCamY = Math.max(0, activeWaistY - game.height * 0.42);
    game.cameraY += (desiredCamY - game.cameraY) * 0.16;

    const toScreenY = (wy) => game.height - (wy - game.cameraY);

    // Rock face background
    ctx.fillStyle = PALETTE.canvas;
    ctx.fillRect(0, 0, game.width, game.height);

    // Subtle rock strata lines
    ctx.strokeStyle = 'rgba(58, 34, 24, 0.1)';
    ctx.lineWidth = 1.5;
    const firstStrata = Math.floor(game.cameraY / 60) * 60;
    for (let sy = firstStrata; sy < game.cameraY + game.height + 60; sy += 60) {
      const py = toScreenY(sy);
      ctx.beginPath();
      ctx.moveTo(0, py);
      ctx.bezierCurveTo(game.width * 0.35, py - 8, game.width * 0.65, py + 8, game.width, py);
      ctx.stroke();
    }

    // Ground / Deck line
    if (game.cameraY < 40) {
      const groundY = toScreenY(0);
      ctx.fillStyle = PALETTE.surface;
      ctx.fillRect(0, groundY, game.width, game.height - groundY);
      ctx.strokeStyle = PALETTE.espresso;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, groundY);
      ctx.lineTo(game.width, groundY);
      ctx.stroke();
    }

    // Cracks
    for (const c of game.cracks) {
      const cy = toScreenY(c.y);
      if (cy < -40 || cy > game.height + 40) continue;
      ctx.save();
      ctx.strokeStyle = PALETTE.espresso;
      ctx.lineWidth = c.type === 'Cam Crack' ? 6 : 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(c.x, cy - c.len / 2);
      if (c.type === 'Nut Crack') {
        ctx.lineTo(c.x - 2, cy);
        ctx.lineTo(c.x + 1, cy + c.len / 2);
      } else {
        ctx.lineTo(c.x + 2, cy + c.len / 2);
      }
      ctx.stroke();
      ctx.restore();
    }

    // Holds
    for (const h of game.holds) {
      const hy = toScreenY(h.y);
      if (hy < -20 || hy > game.height + 20) continue;
      const info = HOLD_TYPES[h.type] || HOLD_TYPES.Jug;
      ctx.save();
      ctx.fillStyle = info.color;
      ctx.strokeStyle = PALETTE.espresso;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      if (h.type === 'Jug') {
        ctx.roundRect(h.x - 11, hy - 6, 22, 12, 5);
      } else if (h.type === 'Crimp') {
        ctx.rect(h.x - 9, hy - 2.5, 18, 5);
      } else if (h.type === 'Pinch') {
        ctx.roundRect(h.x - 5, hy - 9, 10, 18, 3);
      } else if (h.type === 'Sloper') {
        ctx.arc(h.x, hy, 9, Math.PI, 0);
        ctx.closePath();
      } else if (h.type === 'Pocket') {
        ctx.ellipse(h.x, hy, 7, 5, 0, 0, Math.PI * 2);
      } else {
        ctx.rect(h.x - 6, hy - 3, 12, 6);
      }
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Placed Gear & Quickdraws
    const clippedPoints = [];
    for (const g of game.placedGear) {
      const gy = toScreenY(g.y);
      if (g.clipped) clippedPoints.push({ x: g.x, y: gy + 12 });
      if (gy < -30 || gy > game.height + 30) continue;

      ctx.save();
      if (g.type === 'Nut') {
        ctx.fillStyle = PALETTE.terracotta;
        ctx.strokeStyle = PALETTE.espresso;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(g.x - 5, gy - 4);
        ctx.lineTo(g.x + 5, gy - 4);
        ctx.lineTo(g.x + 2, gy + 5);
        ctx.lineTo(g.x - 2, gy + 5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.fillStyle = PALETTE.orange;
        ctx.strokeStyle = PALETTE.espresso;
        ctx.lineWidth = 1.5;
        ctx.fillRect(g.x - 6, gy - 4, 12, 8);
        ctx.strokeRect(g.x - 6, gy - 4, 12, 8);
      }

      if (g.clipped) {
        ctx.strokeStyle = PALETTE.surface;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(g.x, gy + 4);
        ctx.lineTo(g.x, gy + 12);
        ctx.stroke();

        ctx.fillStyle = PALETTE.yellow;
        ctx.beginPath();
        ctx.arc(g.x, gy + 13, 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = PALETTE.espresso;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      ctx.restore();
    }

    // Climber (3rd-Person Back View)
    const climberOffsetY = game.whipper ? game.whipper.currentY - waist.y : 0;
    const cx = waist.x;
    const cy = toScreenY(waist.y + climberOffsetY);

    const lh = { x: game.limbs.lh.x, y: toScreenY(game.limbs.lh.y + climberOffsetY) };
    const rh = { x: game.limbs.rh.x, y: toScreenY(game.limbs.rh.y + climberOffsetY) };
    const lf = { x: game.limbs.lf.x, y: toScreenY(game.limbs.lf.y + climberOffsetY) };
    const rf = { x: game.limbs.rf.x, y: toScreenY(game.limbs.rf.y + climberOffsetY) };

    // Dynamic burnt-orange rope from harness through clipped quickdraws to ground
    ctx.save();
    ctx.strokeStyle = PALETTE.orange;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(cx, cy + 12);
    for (let i = clippedPoints.length - 1; i >= 0; i--) {
      ctx.lineTo(clippedPoints[i].x, clippedPoints[i].y);
    }
    ctx.lineTo(cx, toScreenY(0));
    ctx.stroke();
    ctx.restore();

    // Tan Pants (legs)
    ctx.save();
    ctx.strokeStyle = PALETTE.espresso;
    ctx.lineWidth = 12;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 8, cy + 14);
    ctx.lineTo(lf.x, lf.y);
    ctx.moveTo(cx + 8, cy + 14);
    ctx.lineTo(rf.x, rf.y);
    ctx.stroke();

    ctx.strokeStyle = PALETTE.surface;
    ctx.lineWidth = 8.5;
    ctx.stroke();

    // Climbing shoes
    for (const foot of [lf, rf]) {
      ctx.fillStyle = PALETTE.espresso;
      ctx.beginPath();
      ctx.ellipse(foot.x, foot.y, 6, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PALETTE.orange;
      ctx.fillRect(foot.x - 2, foot.y + 1, 4, 2);
    }
    ctx.restore();

    // Arms
    ctx.save();
    ctx.strokeStyle = PALETTE.espresso;
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 12, cy - 12);
    ctx.lineTo(lh.x, lh.y);
    ctx.moveTo(cx + 12, cy - 12);
    ctx.lineTo(rh.x, rh.y);
    ctx.stroke();

    ctx.strokeStyle = PALETTE.pantsShade;
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.restore();

    // Tie-Dye Shirt + Shark Face Back Print
    drawTieDyeShirt(ctx, cx, cy - 2, 28, 30);

    // Terracotta Harness + Chalk Bag
    ctx.fillStyle = PALETTE.terracotta;
    ctx.strokeStyle = PALETTE.espresso;
    ctx.lineWidth = 1.5;
    ctx.fillRect(cx - 13, cy + 10, 26, 6);
    ctx.strokeRect(cx - 13, cy + 10, 26, 6);

    ctx.fillStyle = PALETTE.surface;
    ctx.fillRect(cx - 4, cy + 12, 8, 9);
    ctx.strokeRect(cx - 4, cy + 12, 8, 9);

    // Head (back of head)
    ctx.fillStyle = PALETTE.espresso;
    ctx.beginPath();
    ctx.arc(cx, cy - 24, 9, 0, Math.PI * 2);
    ctx.fill();
  }

  function stepLoop() {
    if (!game.running) return;

    if (game.whipper) {
      game.whipper.velocity += 0.9;
      game.whipper.currentY -= game.whipper.velocity;
      if (game.whipper.currentY <= game.whipper.targetY) {
        game.whipper.currentY = game.whipper.targetY;
        finishWhipper();
      }
    }

    renderClimbFrame();
    game.rafId = requestAnimationFrame(stepLoop);
  }

  /* ---------------- Modal & Event Wiring ---------------- */
  function openGameModal() {
    els.bestFt.textContent = `${game.bestFt} ft`;
    els.heightFt.textContent = '0 ft';
    resetKnotStage();
    els.modal.hidden = false;
    document.body.style.overflow = 'hidden';
    els.closeBtn.focus();
  }

  function closeGameModal() {
    game.running = false;
    if (game.rafId) {
      cancelAnimationFrame(game.rafId);
      game.rafId = null;
    }
    els.modal.hidden = true;
    document.body.style.overflow = '';
  }

  els.openBtn.addEventListener('click', openGameModal);
  els.closeBtn.addEventListener('click', closeGameModal);
  els.modal.addEventListener('click', (event) => {
    if (event.target === els.modal) closeGameModal();
  });

  for (const btn of els.knotStepBtns) {
    btn.addEventListener('click', () => {
      const stepNum = parseInt(btn.dataset.knotStep, 10);
      if (stepNum !== game.knotStep + 1) return;
      game.knotStep = stepNum;
      btn.classList.add('is-done');
      btn.disabled = true;

      const nextBtn = els.knotStepBtns.find((b) => parseInt(b.dataset.knotStep, 10) === stepNum + 1);
      if (nextBtn) {
        nextBtn.disabled = false;
      } else {
        els.startClimbBtn.disabled = false;
      }
      drawKnotCanvas();
    });
  }

  els.startClimbBtn.addEventListener('click', () => {
    els.knotStage.hidden = true;
    els.climbStage.hidden = false;
    initClimbWorld();
    game.running = true;
    stepLoop();
  });

  els.retryBtn.addEventListener('click', () => {
    resetKnotStage();
  });

  for (const btn of els.limbBtns) {
    btn.addEventListener('click', () => {
      game.selectedLimb = btn.dataset.limb || 'auto';
      for (const b of els.limbBtns) {
        b.classList.toggle('is-active', b === btn);
      }
    });
  }

  els.placeNutBtn.addEventListener('click', () => placeProtection('Nut'));
  els.placeCamBtn.addEventListener('click', () => placeProtection('Cam'));
  els.clipDrawBtn.addEventListener('click', clipQuickdraw);
  els.shakeOutBtn.addEventListener('click', shakeOutRest);

  els.climbCanvas.addEventListener('pointerdown', (event) => {
    handleCanvasTap(event.clientX, event.clientY);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !els.modal.hidden) {
      closeGameModal();
    }
  });
})();
