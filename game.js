(() => {
  'use strict';

  const BEST_HEIGHT_KEY = 'oot_climb_best_ft';
  const MAX_ARM_REACH = 76;
  const MAX_LEG_REACH = 84;
  const CRACK_REACH_RADIUS = 88;

  const PALETTE = {
    canvas: '#F3E5D0',
    surface: '#E8D2B5',
    elevated: '#FAF0E1',
    espresso: '#3A2218',
    hairDark: '#26140D',
    skin: '#D99B72',
    skinShadow: '#C48157',
    orange: '#D96B27',
    orangeDark: '#BF5617',
    terracotta: '#B83A24',
    terracottaDark: '#8F2817',
    yellow: '#EAB308',
    pantsShade: '#D6BA94',
    rockFacetA: '#EAD6BA',
    rockFacetB: '#DFC5A3',
    rockShadow: 'rgba(58, 34, 24, 0.16)'
  };

  const HOLD_TYPES = {
    Jug: { drain: 2.5, recover: 3.5, color: PALETTE.orange, label: 'Jug' },
    Crimp: { drain: 10.5, recover: 0, color: PALETTE.terracotta, label: 'Crimp' },
    Pinch: { drain: 8.5, recover: 0, color: PALETTE.orangeDark, label: 'Pinch' },
    Sloper: { drain: 12.5, recover: 0, color: PALETTE.surface, label: 'Sloper' },
    Pocket: { drain: 7.5, recover: 0, color: PALETTE.espresso, label: 'Pocket' },
    Foothold: { drain: 1.5, recover: 1.2, color: PALETTE.pantsShade, label: 'Foothold' }
  };

  const els = {
    openBtn: document.getElementById('open-climb-game-btn'),
    modal: document.getElementById('climb-game-modal'),
    pauseBtn: document.getElementById('climb-pause-btn'),
    pauseOverlay: document.getElementById('climb-pause-overlay'),
    pauseResumeBtn: document.getElementById('pause-resume-btn'),
    pauseRestartBtn: document.getElementById('pause-restart-btn'),
    pauseExitBtn: document.getElementById('pause-exit-btn'),
    heightFt: document.getElementById('game-height-ft'),
    bestFt: document.getElementById('game-best-ft'),

    knotStage: document.getElementById('game-knot-stage'),
    knotPrompt: document.getElementById('knot-stage-prompt'),
    knotPills: Array.from(document.querySelectorAll('[data-step-pill]')),
    knotCanvas: document.getElementById('knot-canvas'),
    knotResetBtn: document.getElementById('knot-reset-btn'),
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

  /* ---------------- Multi-Touch Knot Mini-Game State ---------------- */
  const knot = {
    step: 1,
    width: 360,
    height: 220,
    leftGrip: { x: 115, y: 115, r: 22 },
    rightGrip: { x: 265, y: 115, r: 22 },
    pointers: new Map(), // pointerId -> 'left' | 'right'
    harnessUpperHit: false,
    harnessLowerHit: false,
    cinchProgress: 0
  };

  /* ---------------- 3rd-Person Climb State ---------------- */
  const game = {
    running: false,
    paused: false,
    rafId: null,
    lastFrameMs: 0,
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
    facets: [],
    speckles: [],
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
    height: 360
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

  /* ---------------- 2-Bone Inverse Kinematics ---------------- */
  function solve2BoneIK(rx, ry, tx, ty, len1, len2, bendDir) {
    const dx = tx - rx;
    const dy = ty - ry;
    const rawDist = Math.hypot(dx, dy) || 0.001;
    const maxReach = (len1 + len2) * 0.98;
    const minReach = Math.abs(len1 - len2) + 2;
    const dist = Math.max(minReach, Math.min(maxReach, rawDist));

    const clampedTx = rx + (dx / rawDist) * dist;
    const clampedTy = ry + (dy / rawDist) * dist;

    const cosAngle = Math.max(-1, Math.min(1, (len1 * len1 + dist * dist - len2 * len2) / (2 * len1 * dist)));
    const baseAngle = Math.atan2(clampedTy - ry, clampedTx - rx);
    const offsetAngle = Math.acos(cosAngle) * (bendDir >= 0 ? 1 : -1);

    const jointX = rx + Math.cos(baseAngle + offsetAngle) * len1;
    const jointY = ry + Math.sin(baseAngle + offsetAngle) * len1;

    return { jointX, jointY, endX: clampedTx, endY: clampedTy };
  }

  /* ---------------- Stage 1: Two-Thumb Figure-8 Knot ---------------- */
  function syncKnotUi() {
    const prompts = {
      1: '<strong>Step 1/4 — Form Figure-8 Twist:</strong> Drag the <strong>Right Grip</strong> around the <strong>Left Grip</strong> into the yellow twist gate.',
      2: '<strong>Step 2/4 — Thread Harness:</strong> Drag the <strong>Right Tail</strong> through both the upper &amp; lower terracotta harness loops.',
      3: '<strong>Step 3/4 — Follow-Through Retrace:</strong> Trace the <strong>Right Tail</strong> back through the Figure-8 loop gate.',
      4: '<strong>Step 4/4 — Two-Thumb Pull Tight:</strong> Hold &amp; pull <strong>Left</strong> and <strong>Right</strong> grips apart simultaneously to cinch!',
      5: '<strong>Figure-8 Dressed &amp; Checked!</strong> Tap <strong>Start Climbing!</strong> below.'
    };
    els.knotPrompt.innerHTML = prompts[knot.step] || prompts[1];
    els.startClimbBtn.disabled = knot.step < 5;

    for (const pill of els.knotPills) {
      const s = parseInt(pill.dataset.stepPill, 10);
      pill.classList.toggle('is-done', s < knot.step);
      pill.classList.toggle('is-active', s === knot.step);
    }
  }

  function resetKnotStage() {
    game.running = false;
    game.paused = false;
    if (game.rafId) {
      cancelAnimationFrame(game.rafId);
      game.rafId = null;
    }

    const rect = els.knotCanvas.getBoundingClientRect();
    knot.width = Math.max(300, Math.round(rect.width || 360));
    knot.height = Math.max(180, Math.round(rect.height || 220));
    knot.step = 1;
    knot.pointers.clear();
    knot.harnessUpperHit = false;
    knot.harnessLowerHit = false;
    knot.cinchProgress = 0;

    const midY = knot.height * 0.54;
    knot.leftGrip = { x: knot.width * 0.36, y: midY, r: 22 };
    knot.rightGrip = { x: knot.width * 0.74, y: midY, r: 22 };

    els.knotStage.hidden = false;
    els.climbStage.hidden = true;
    els.pauseOverlay.hidden = true;

    syncKnotUi();
    drawKnotCanvas();
  }

  function getKnotTargets() {
    const w = knot.width;
    const h = knot.height;
    return {
      twistGate: { x: w * 0.38, y: h * 0.28, r: 24 },
      harnessUpper: { x: w * 0.16, y: h * 0.36, r: 22 },
      harnessLower: { x: w * 0.16, y: h * 0.68, r: 22 },
      retraceGate: { x: w * 0.54, y: h * 0.52, r: 24 }
    };
  }

  function evaluateKnotStep() {
    const t = getKnotTargets();
    const rg = knot.rightGrip;
    const lg = knot.leftGrip;

    if (knot.step === 1) {
      if (Math.hypot(rg.x - t.twistGate.x, rg.y - t.twistGate.y) < t.twistGate.r + 8) {
        knot.step = 2;
        syncKnotUi();
      }
    } else if (knot.step === 2) {
      if (Math.hypot(rg.x - t.harnessUpper.x, rg.y - t.harnessUpper.y) < t.harnessUpper.r + 8) {
        knot.harnessUpperHit = true;
      }
      if (Math.hypot(rg.x - t.harnessLower.x, rg.y - t.harnessLower.y) < t.harnessLower.r + 8) {
        knot.harnessLowerHit = true;
      }
      if (knot.harnessUpperHit && knot.harnessLowerHit) {
        knot.step = 3;
        syncKnotUi();
      }
    } else if (knot.step === 3) {
      if (Math.hypot(rg.x - t.retraceGate.x, rg.y - t.retraceGate.y) < t.retraceGate.r + 8) {
        knot.step = 4;
        syncKnotUi();
      }
    } else if (knot.step === 4) {
      const separation = rg.x - lg.x;
      const minCinch = knot.width * 0.56;
      knot.cinchProgress = Math.max(0, Math.min(1, (separation - knot.width * 0.28) / (minCinch - knot.width * 0.28)));
      if (separation >= minCinch && lg.x <= knot.width * 0.28 && rg.x >= knot.width * 0.72) {
        knot.step = 5;
        knot.cinchProgress = 1;
        syncKnotUi();
      }
    }
  }

  function drawKnotCanvas() {
    const canvas = els.knotCanvas;
    const dpr = window.devicePixelRatio || 1;
    const w = knot.width;
    const h = knot.height;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }

    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    ctx.fillStyle = PALETTE.canvas;
    ctx.fillRect(0, 0, w, h);

    // Subtle rock mat texture
    ctx.strokeStyle = 'rgba(58, 34, 24, 0.08)';
    ctx.lineWidth = 1;
    for (let y = 24; y < h; y += 28) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    const t = getKnotTargets();

    // Terracotta Harness Tie-In Loops (left)
    ctx.save();
    ctx.strokeStyle = PALETTE.espresso;
    ctx.lineWidth = 15;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(w * 0.07, h * 0.25);
    ctx.quadraticCurveTo(w * 0.23, h * 0.52, w * 0.07, h * 0.79);
    ctx.stroke();

    ctx.strokeStyle = PALETTE.terracotta;
    ctx.lineWidth = 10;
    ctx.stroke();

    // Upper & Lower tie-in targets
    if (knot.step === 2) {
      for (const [hit, pt] of [[knot.harnessUpperHit, t.harnessUpper], [knot.harnessLowerHit, t.harnessLower]]) {
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
        ctx.strokeStyle = hit ? PALETTE.terracotta : PALETTE.yellow;
        ctx.lineWidth = 3;
        ctx.setLineDash([5, 4]);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }
    ctx.restore();

    // Step target gates
    ctx.save();
    if (knot.step === 1) {
      ctx.beginPath();
      ctx.arc(t.twistGate.x, t.twistGate.y, t.twistGate.r, 0, Math.PI * 2);
      ctx.strokeStyle = PALETTE.yellow;
      ctx.lineWidth = 3;
      ctx.setLineDash([6, 4]);
      ctx.stroke();
      ctx.fillStyle = PALETTE.espresso;
      ctx.font = 'bold 11px sans-serif';
      ctx.fillText('TWIST GATE', t.twistGate.x - 32, t.twistGate.y - 28);
    } else if (knot.step === 3) {
      ctx.beginPath();
      ctx.arc(t.retraceGate.x, t.retraceGate.y, t.retraceGate.r, 0, Math.PI * 2);
      ctx.strokeStyle = PALETTE.yellow;
      ctx.lineWidth = 3;
      ctx.setLineDash([6, 4]);
      ctx.stroke();
      ctx.fillStyle = PALETTE.espresso;
      ctx.font = 'bold 11px sans-serif';
      ctx.fillText('RETRACE', t.retraceGate.x - 24, t.retraceGate.y - 28);
    } else if (knot.step === 4) {
      ctx.fillStyle = PALETTE.terracottaDark;
      ctx.font = 'bold 12px sans-serif';
      ctx.fillText('<< PULL LEFT', w * 0.08, h * 0.16);
      ctx.fillText('PULL RIGHT >>', w * 0.68, h * 0.16);
    }
    ctx.restore();

    // Live Spline Rope following Left & Right Grips
    const lg = knot.leftGrip;
    const rg = knot.rightGrip;

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const drawRopeSpline = () => {
      ctx.beginPath();
      ctx.moveTo(w * 0.94, h * 0.84);
      ctx.quadraticCurveTo(w * 0.72, h * 0.86, lg.x + 20, lg.y + 18);
      if (knot.step >= 2) {
        // Figure-8 loop formed
        ctx.bezierCurveTo(lg.x - 24, lg.y + 22, lg.x - 26, lg.y - 34, lg.x + 12, lg.y - 26);
        ctx.bezierCurveTo(lg.x + 36, lg.y - 18, lg.x + 18, lg.y + 24, lg.x, lg.y);
      } else {
        ctx.lineTo(lg.x, lg.y);
      }
      ctx.bezierCurveTo(
        (lg.x + rg.x) * 0.5,
        Math.min(lg.y, rg.y) - 34,
        (lg.x + rg.x) * 0.5,
        Math.max(lg.y, rg.y) + 26,
        rg.x,
        rg.y
      );
      ctx.stroke();
    };

    ctx.strokeStyle = PALETTE.espresso;
    ctx.lineWidth = 13;
    drawRopeSpline();

    ctx.strokeStyle = PALETTE.orange;
    ctx.lineWidth = 9;
    drawRopeSpline();
    ctx.restore();

    // Draw Left & Right Thumb Grips
    for (const [key, grip, label] of [
      ['left', lg, 'L'],
      ['right', rg, 'R']
    ]) {
      const held = Array.from(knot.pointers.values()).includes(key);
      ctx.save();
      ctx.beginPath();
      ctx.arc(grip.x, grip.y, grip.r, 0, Math.PI * 2);
      ctx.fillStyle = held ? PALETTE.yellow : PALETTE.elevated;
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = key === 'left' ? PALETTE.terracotta : PALETTE.orangeDark;
      ctx.stroke();

      ctx.fillStyle = PALETTE.espresso;
      ctx.font = 'bold 13px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, grip.x, grip.y);
      ctx.restore();
    }

    if (knot.step === 5) {
      ctx.save();
      ctx.fillStyle = PALETTE.terracottaDark;
      ctx.font = 'bold 13px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('KNOT CINCHED & READY', w / 2, 24);
      ctx.restore();
    }
  }

  function handleKnotPointerDown(event) {
    event.preventDefault();
    const rect = els.knotCanvas.getBoundingClientRect();
    const px = event.clientX - rect.left;
    const py = event.clientY - rect.top;

    const dL = Math.hypot(px - knot.leftGrip.x, py - knot.leftGrip.y);
    const dR = Math.hypot(px - knot.rightGrip.x, py - knot.rightGrip.y);

    let target = null;
    if (dL <= knot.leftGrip.r + 18 && dL <= dR) {
      target = 'left';
    } else if (dR <= knot.rightGrip.r + 18) {
      target = 'right';
    }

    if (target) {
      knot.pointers.set(event.pointerId, target);
      try {
        els.knotCanvas.setPointerCapture(event.pointerId);
      } catch {
        // ignore
      }
      drawKnotCanvas();
    }
  }

  function handleKnotPointerMove(event) {
    const target = knot.pointers.get(event.pointerId);
    if (!target) return;
    event.preventDefault();

    const rect = els.knotCanvas.getBoundingClientRect();
    const px = Math.max(24, Math.min(knot.width - 24, event.clientX - rect.left));
    const py = Math.max(24, Math.min(knot.height - 24, event.clientY - rect.top));

    if (target === 'left') {
      knot.leftGrip.x = px;
      knot.leftGrip.y = py;
    } else {
      knot.rightGrip.x = px;
      knot.rightGrip.y = py;
    }

    evaluateKnotStep();
    drawKnotCanvas();
  }

  function handleKnotPointerUp(event) {
    if (knot.pointers.has(event.pointerId)) {
      knot.pointers.delete(event.pointerId);
      drawKnotCanvas();
    }
  }

  /* ---------------- Stage 2: Procedural Rock & Trad Climb ---------------- */
  function initClimbWorld() {
    const rect = els.climbCanvas.getBoundingClientRect();
    game.width = Math.max(300, Math.round(rect.width || 360));
    game.height = Math.max(240, Math.round(rect.height || 360));

    game.heightFt = 0;
    game.stamina = 100;
    game.nuts = 5;
    game.cams = 5;
    game.draws = 8;
    game.cameraY = 0;
    game.maxGenY = 0;
    game.holds = [];
    game.cracks = [];
    game.facets = [];
    game.speckles = [];
    game.placedGear = [];
    game.lastClippedY = 0;
    game.whipper = null;
    game.gameOver = false;
    game.paused = false;

    const midX = game.width / 2;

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

    generateCliffUpTo(1000);
    els.gameOverOverlay.hidden = true;
    els.pauseOverlay.hidden = true;
    els.statusMsg.textContent = 'Tap any reachable hold to move. Move next to a crack to place Nuts/Cams!';
    updateHud();
  }

  function generateCliffUpTo(targetY) {
    const padX = 44;
    const usableW = Math.max(180, game.width - padX * 2);
    const holdKeys = Object.keys(HOLD_TYPES);

    let y = Math.max(155, game.maxGenY + 42);
    while (y <= targetY) {
      // Polygonal rock facets for textured sandstone/diabase wall
      const fx = Math.random() * game.width;
      const fw = 55 + Math.random() * 75;
      const fh = 48 + Math.random() * 52;
      game.facets.push({
        pts: [
          { x: fx, y: y - fh * 0.4 },
          { x: fx + fw * 0.65, y: y - fh * 0.5 },
          { x: fx + fw, y: y + fh * 0.3 },
          { x: fx + fw * 0.3, y: y + fh * 0.55 },
          { x: fx - fw * 0.2, y: y + fh * 0.15 }
        ],
        shade: Math.random() < 0.5 ? PALETTE.rockFacetA : PALETTE.rockFacetB,
        overhang: Math.random() < 0.3
      });

      for (let s = 0; s < 4; s++) {
        game.speckles.push({
          x: Math.random() * game.width,
          y: y + (Math.random() * 44 - 22),
          r: 1 + Math.random() * 1.6
        });
      }

      const count = 2 + Math.floor(Math.random() * 2);
      for (let i = 0; i < count; i++) {
        const x = padX + Math.random() * usableW;
        const jitterY = y + (Math.random() * 22 - 11);
        const type = holdKeys[Math.floor(Math.random() * holdKeys.length)];
        game.holds.push({
          id: `h-${Math.round(jitterY)}-${Math.round(x)}-${game.holds.length}`,
          x,
          y: jitterY,
          type,
          chalked: Math.random() < 0.72
        });
      }

      if (Math.random() < 0.6) {
        const crackType = Math.random() < 0.5 ? 'Nut Crack' : 'Cam Crack';
        const cx = padX + 22 + Math.random() * (usableW - 44);
        game.cracks.push({
          id: `c-${Math.round(y)}-${game.cracks.length}`,
          x: cx,
          y: y + 12,
          type: crackType,
          len: 38 + Math.random() * 18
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

  function findNearbyCrack(crackType) {
    const waist = getWaistPos();
    return game.cracks.find(
      (c) =>
        c.type === crackType &&
        Math.hypot(c.x - waist.x, c.y - (waist.y + 18)) <= CRACK_REACH_RADIUS &&
        !game.placedGear.some((g) => g.crackId === c.id)
    );
  }

  function findNearbyUnclippedGear() {
    const waist = getWaistPos();
    return game.placedGear.find(
      (g) => !g.clipped && Math.hypot(g.x - waist.x, g.y - (waist.y + 18)) <= CRACK_REACH_RADIUS + 12
    );
  }

  function updateGearButtons() {
    const nearNut = findNearbyCrack('Nut Crack');
    const nearCam = findNearbyCrack('Cam Crack');
    const nearUnclipped = findNearbyUnclippedGear();

    if (game.nuts <= 0) {
      els.placeNutBtn.disabled = true;
      els.placeNutBtn.textContent = 'No Nuts Left';
    } else if (!nearNut) {
      els.placeNutBtn.disabled = true;
      els.placeNutBtn.textContent = 'Move next to crack';
    } else {
      els.placeNutBtn.disabled = false;
      els.placeNutBtn.textContent = 'Place Nut';
    }

    if (game.cams <= 0) {
      els.placeCamBtn.disabled = true;
      els.placeCamBtn.textContent = 'No Cams Left';
    } else if (!nearCam) {
      els.placeCamBtn.disabled = true;
      els.placeCamBtn.textContent = 'Move next to crack';
    } else {
      els.placeCamBtn.disabled = false;
      els.placeCamBtn.textContent = 'Place Cam';
    }

    els.clipDrawBtn.disabled = game.draws <= 0 || !nearUnclipped;
  }

  function updateHud() {
    const waist = getWaistPos();
    const currentFt = Math.max(0, Math.round((waist.y - 80) / 14));
    if (currentFt > game.heightFt) game.heightFt = currentFt;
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

    updateGearButtons();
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
    if (game.gameOver || game.whipper || game.paused) return;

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
    const isFoot = limbKey === 'lf' || limbKey === 'rf';
    const rootX = waist.x + (limbKey.endsWith('l') || limbKey === 'lf' || limbKey === 'lh' ? (limbKey.startsWith('l') ? -12 : 12) : 0);
    const rootY = isFoot ? waist.y - 12 : waist.y + 18;
    const maxLimbReach = isFoot ? MAX_LEG_REACH : MAX_ARM_REACH;

    if (Math.hypot(bestHold.x - rootX, bestHold.y - rootY) > maxLimbReach + 18) {
      els.statusMsg.textContent = 'Too far to reach! Move your feet or opposite hand closer first.';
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
    if (game.gameOver || game.whipper || game.paused) return;
    if (gearKind === 'Nut' && game.nuts <= 0) return;
    if (gearKind === 'Cam' && game.cams <= 0) return;

    const targetCrackType = gearKind === 'Nut' ? 'Nut Crack' : 'Cam Crack';
    const nearby = findNearbyCrack(targetCrackType);
    if (!nearby) {
      els.statusMsg.textContent = `Move next to an open ${targetCrackType} first!`;
      updateHud();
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

    els.statusMsg.textContent = `Placed ${gearKind} in ${nearby.type}! Tap Clip Quickdraw to thread rope.`;
    updateHud();
  }

  function clipQuickdraw() {
    if (game.gameOver || game.whipper || game.paused || game.draws <= 0) return;
    const unclipped = findNearbyUnclippedGear();
    if (!unclipped) {
      els.statusMsg.textContent = 'Move next to a placed Nut or Cam to clip a Quickdraw.';
      updateHud();
      return;
    }

    game.draws -= 1;
    unclipped.clipped = true;
    if (unclipped.y > game.lastClippedY) {
      game.lastClippedY = unclipped.y;
    }
    els.statusMsg.textContent = `Clipped Quickdraw to ${unclipped.type}! Rope threaded.`;
    updateHud();
  }

  function shakeOutRest() {
    if (game.gameOver || game.whipper || game.paused) return;
    game.stamina = Math.min(100, game.stamina + 28);
    els.statusMsg.textContent = 'Shook out & chalked up! (+28 stamina)';
    updateHud();
  }

  /* ---------------- Detailed Rendering ---------------- */
  function drawTieDyeShirt(ctx, cx, cy, shoulderW, torsoH) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx - shoulderW / 2, cy - torsoH / 2);
    ctx.lineTo(cx + shoulderW / 2, cy - torsoH / 2);
    ctx.lineTo(cx + shoulderW * 0.42, cy + torsoH / 2);
    ctx.lineTo(cx - shoulderW * 0.42, cy + torsoH / 2);
    ctx.closePath();
    ctx.clip();

    ctx.fillStyle = PALETTE.canvas;
    ctx.fillRect(cx - shoulderW, cy - torsoH, shoulderW * 2, torsoH * 2);

    for (const ring of [
      { r: 23, color: PALETTE.orange },
      { r: 17, color: PALETTE.terracotta },
      { r: 11.5, color: PALETTE.yellow },
      { r: 6.5, color: PALETTE.orangeDark }
    ]) {
      ctx.beginPath();
      ctx.arc(cx, cy + 2, ring.r, 0, Math.PI * 2);
      ctx.fillStyle = ring.color;
      ctx.fill();
    }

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

    ctx.strokeStyle = PALETTE.espresso;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - shoulderW / 2, cy - torsoH / 2);
    ctx.lineTo(cx + shoulderW / 2, cy - torsoH / 2);
    ctx.lineTo(cx + shoulderW * 0.42, cy + torsoH / 2);
    ctx.lineTo(cx - shoulderW * 0.42, cy + torsoH / 2);
    ctx.closePath();
    ctx.stroke();
  }

  function renderClimbFrame() {
    const canvas = els.climbCanvas;
    const rect = canvas.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      game.width = Math.round(rect.width);
      game.height = Math.round(rect.height);
    }

    const dpr = window.devicePixelRatio || 1;
    const targetW = Math.round(game.width * dpr);
    const targetH = Math.round(game.height * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const waist = getWaistPos();
    const activeWaistY = game.whipper ? game.whipper.currentY : waist.y;
    const desiredCamY = Math.max(0, activeWaistY - game.height * 0.42);
    game.cameraY += (desiredCamY - game.cameraY) * 0.16;

    const toScreenY = (wy) => game.height - (wy - game.cameraY);

    // Base Sandstone/Diabase Rock Wall
    ctx.fillStyle = PALETTE.canvas;
    ctx.fillRect(0, 0, game.width, game.height);

    // Layered polygonal rock facets & shaded overhangs
    for (const f of game.facets) {
      const y0 = toScreenY(f.pts[0].y);
      if (y0 < -90 || y0 > game.height + 90) continue;
      ctx.save();
      ctx.beginPath();
      f.pts.forEach((pt, idx) => {
        const py = toScreenY(pt.y);
        if (idx === 0) ctx.moveTo(pt.x, py);
        else ctx.lineTo(pt.x, py);
      });
      ctx.closePath();
      ctx.fillStyle = f.shade;
      ctx.fill();
      if (f.overhang) {
        ctx.fillStyle = PALETTE.rockShadow;
        ctx.fill();
      }
      ctx.strokeStyle = 'rgba(58, 34, 24, 0.13)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();
    }

    // Mineral grain speckles
    ctx.fillStyle = 'rgba(58, 34, 24, 0.18)';
    for (const sp of game.speckles) {
      const sy = toScreenY(sp.y);
      if (sy < -10 || sy > game.height + 10) continue;
      ctx.fillRect(sp.x, sy, sp.r, sp.r);
    }

    // Horizontal bedding/strata lines
    ctx.strokeStyle = 'rgba(58, 34, 24, 0.14)';
    ctx.lineWidth = 1.4;
    const firstStrata = Math.floor(game.cameraY / 64) * 64;
    for (let sy = firstStrata; sy < game.cameraY + game.height + 64; sy += 64) {
      const py = toScreenY(sy);
      ctx.beginPath();
      ctx.moveTo(0, py);
      ctx.bezierCurveTo(game.width * 0.3, py - 9, game.width * 0.7, py + 9, game.width, py);
      ctx.stroke();
    }

    // Ground / Deck
    if (game.cameraY < 45) {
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

    // Procedural Cracks (with proximity ring when reachable)
    for (const c of game.cracks) {
      const cy = toScreenY(c.y);
      if (cy < -45 || cy > game.height + 45) continue;
      const inReach = Math.hypot(c.x - waist.x, c.y - (waist.y + 18)) <= CRACK_REACH_RADIUS;
      const alreadyPro = game.placedGear.some((g) => g.crackId === c.id);

      ctx.save();
      if (inReach && !alreadyPro) {
        ctx.beginPath();
        ctx.arc(c.x, cy, 18, 0, Math.PI * 2);
        ctx.strokeStyle = PALETTE.yellow;
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 3]);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      ctx.strokeStyle = PALETTE.espresso;
      ctx.lineWidth = c.type === 'Cam Crack' ? 6.5 : 3.2;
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

    // Holds with chalk marks
    for (const h of game.holds) {
      const hy = toScreenY(h.y);
      if (hy < -20 || hy > game.height + 20) continue;
      const info = HOLD_TYPES[h.type] || HOLD_TYPES.Jug;
      ctx.save();
      ctx.fillStyle = info.color;
      ctx.strokeStyle = PALETTE.espresso;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      if (h.type === 'Jug') ctx.roundRect(h.x - 11, hy - 6, 22, 12, 5);
      else if (h.type === 'Crimp') ctx.rect(h.x - 9, hy - 2.5, 18, 5);
      else if (h.type === 'Pinch') ctx.roundRect(h.x - 5, hy - 9, 10, 18, 3);
      else if (h.type === 'Sloper') {
        ctx.arc(h.x, hy, 9, Math.PI, 0);
        ctx.closePath();
      } else if (h.type === 'Pocket') ctx.ellipse(h.x, hy, 7, 5, 0, 0, Math.PI * 2);
      else ctx.rect(h.x - 6, hy - 3, 12, 6);
      ctx.fill();
      ctx.stroke();

      if (h.chalked) {
        ctx.fillStyle = 'rgba(250, 240, 225, 0.75)';
        ctx.beginPath();
        ctx.ellipse(h.x, hy - 1, 4, 1.8, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Placed Gear & Quickdraws
    const clippedPoints = [];
    for (const g of game.placedGear) {
      const gy = toScreenY(g.y);
      if (g.clipped) clippedPoints.push({ x: g.x, y: gy + 13 });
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
        ctx.lineTo(g.x, gy + 13);
        ctx.stroke();

        ctx.fillStyle = PALETTE.yellow;
        ctx.beginPath();
        ctx.arc(g.x, gy + 13, 3.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = PALETTE.espresso;
        ctx.lineWidth = 1.1;
        ctx.stroke();
      }
      ctx.restore();
    }

    // 3rd-Person Detailed Climber with 2-Bone IK
    const climberOffsetY = game.whipper ? game.whipper.currentY - waist.y : 0;
    const cx = waist.x;
    const cy = toScreenY(waist.y + climberOffsetY);

    const lhTarget = { x: game.limbs.lh.x, y: toScreenY(game.limbs.lh.y + climberOffsetY) };
    const rhTarget = { x: game.limbs.rh.x, y: toScreenY(game.limbs.rh.y + climberOffsetY) };
    const lfTarget = { x: game.limbs.lf.x, y: toScreenY(game.limbs.lf.y + climberOffsetY) };
    const rfTarget = { x: game.limbs.rf.x, y: toScreenY(game.limbs.rf.y + climberOffsetY) };

    // Burnt-orange dynamic rope threaded through every clipped quickdraw carabiner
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

    // 2-Bone IK Legs (Tan pants with knee creases & climbing shoes)
    const lLeg = solve2BoneIK(cx - 8, cy + 13, lfTarget.x, lfTarget.y, 26, 26, -1);
    const rLeg = solve2BoneIK(cx + 8, cy + 13, rfTarget.x, rfTarget.y, 26, 26, 1);

    for (const [hipX, leg] of [[cx - 8, lLeg], [cx + 8, rLeg]]) {
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = PALETTE.espresso;
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.moveTo(hipX, cy + 13);
      ctx.lineTo(leg.jointX, leg.jointY);
      ctx.lineTo(leg.endX, leg.endY);
      ctx.stroke();

      ctx.strokeStyle = PALETTE.surface;
      ctx.lineWidth = 8.5;
      ctx.stroke();

      // Knee crease
      ctx.strokeStyle = PALETTE.pantsShade;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(leg.jointX - 3, leg.jointY);
      ctx.lineTo(leg.jointX + 3, leg.jointY);
      ctx.stroke();

      // Climbing shoe
      ctx.fillStyle = PALETTE.espresso;
      ctx.beginPath();
      ctx.ellipse(leg.endX, leg.endY, 6, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PALETTE.orange;
      ctx.fillRect(leg.endX - 2, leg.endY + 1, 4, 2);
      ctx.restore();
    }

    // 2-Bone IK Arms (Warm skin tone + chalked hands/fingers)
    const lArm = solve2BoneIK(cx - 13, cy - 12, lhTarget.x, lhTarget.y, 24, 24, -1);
    const rArm = solve2BoneIK(cx + 13, cy - 12, rhTarget.x, rhTarget.y, 24, 24, 1);

    for (const [shX, arm] of [[cx - 13, lArm], [cx + 13, rArm]]) {
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = PALETTE.espresso;
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(shX, cy - 12);
      ctx.lineTo(arm.jointX, arm.jointY);
      ctx.lineTo(arm.endX, arm.endY);
      ctx.stroke();

      ctx.strokeStyle = PALETTE.skin;
      ctx.lineWidth = 6.2;
      ctx.stroke();

      // Chalked hand/fingers
      ctx.fillStyle = PALETTE.elevated;
      ctx.beginPath();
      ctx.arc(arm.endX, arm.endY, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = PALETTE.espresso;
      ctx.lineWidth = 1.1;
      ctx.stroke();
      ctx.restore();
    }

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

    // Neck + Detailed Dark Hair + Helmet (Back View)
    ctx.fillStyle = PALETTE.skinShadow;
    ctx.fillRect(cx - 3.5, cy - 20, 7, 5);

    ctx.fillStyle = PALETTE.hairDark;
    ctx.beginPath();
    ctx.arc(cx, cy - 23, 9.5, 0, Math.PI * 2);
    ctx.fill();
    // Hair locks at nape
    ctx.fillRect(cx - 6, cy - 20, 12, 5);

    // Climbing Helmet
    ctx.fillStyle = PALETTE.elevated;
    ctx.strokeStyle = PALETTE.espresso;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy - 26, 9.2, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = PALETTE.orange;
    ctx.fillRect(cx - 5, cy - 30, 10, 2.5);
  }

  function stepLoop(nowMs) {
    if (!game.running) return;
    if (game.paused) {
      game.lastFrameMs = nowMs;
      game.rafId = requestAnimationFrame(stepLoop);
      return;
    }

    const dt = game.lastFrameMs ? Math.min(0.1, (nowMs - game.lastFrameMs) / 1000) : 0.016;
    game.lastFrameMs = nowMs;

    if (!game.gameOver && !game.whipper) {
      // Subtle passive stamina drain while hanging on wall
      game.stamina = Math.max(0, game.stamina - dt * 1.4);
      const pct = Math.max(0, Math.min(100, Math.round(game.stamina)));
      els.staminaFill.style.width = `${pct}%`;
      els.staminaFill.classList.toggle('is-low', pct <= 30);
      if (game.stamina <= 0) {
        triggerWhipper('Pumped out on the wall!');
      }
    }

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

  /* ---------------- Modal & Pause-Only Exit Wiring ---------------- */
  function openGameModal() {
    els.bestFt.textContent = `${game.bestFt} ft`;
    els.heightFt.textContent = '0 ft';
    els.modal.hidden = false;
    document.body.style.overflow = 'hidden';
    resetKnotStage();
    els.pauseBtn.focus();
  }

  function exitGameModal() {
    game.running = false;
    game.paused = false;
    if (game.rafId) {
      cancelAnimationFrame(game.rafId);
      game.rafId = null;
    }
    els.pauseOverlay.hidden = true;
    els.modal.hidden = true;
    document.body.style.overflow = '';
  }

  els.openBtn.addEventListener('click', openGameModal);

  els.pauseBtn.addEventListener('click', () => {
    game.paused = true;
    els.pauseOverlay.hidden = false;
    els.pauseResumeBtn.focus();
  });

  els.pauseResumeBtn.addEventListener('click', () => {
    game.paused = false;
    els.pauseOverlay.hidden = true;
  });

  els.pauseRestartBtn.addEventListener('click', () => {
    els.pauseOverlay.hidden = true;
    resetKnotStage();
  });

  els.pauseExitBtn.addEventListener('click', exitGameModal);

  els.knotResetBtn.addEventListener('click', resetKnotStage);
  els.knotCanvas.addEventListener('pointerdown', handleKnotPointerDown);
  els.knotCanvas.addEventListener('pointermove', handleKnotPointerMove);
  els.knotCanvas.addEventListener('pointerup', handleKnotPointerUp);
  els.knotCanvas.addEventListener('pointercancel', handleKnotPointerUp);

  els.startClimbBtn.addEventListener('click', () => {
    if (knot.step < 5) return;
    els.knotStage.hidden = true;
    els.climbStage.hidden = false;
    initClimbWorld();
    game.running = true;
    game.lastFrameMs = 0;
    game.rafId = requestAnimationFrame(stepLoop);
  });

  els.retryBtn.addEventListener('click', resetKnotStage);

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
})();
