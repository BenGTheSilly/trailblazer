(() => {
  'use strict';

  const PROFILE_KEY = 'oot_game_profile';
  const LEGACY_BEST_KEY = 'oot_climb_best_ft';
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
    rockFacetC: '#D1B38D',
    rockShadow: 'rgba(58, 34, 24, 0.2)'
  };

  const HOLD_TYPES = {
    Jug: { drain: 2.5, recover: 3.5, color: PALETTE.orange, label: 'Jug' },
    Crimp: { drain: 10.5, recover: 0, color: PALETTE.terracotta, label: 'Crimp' },
    Pinch: { drain: 8.5, recover: 0, color: PALETTE.orangeDark, label: 'Pinch' },
    Sloper: { drain: 12.5, recover: 0, color: PALETTE.surface, label: 'Sloper' },
    Pocket: { drain: 7.5, recover: 0, color: PALETTE.espresso, label: 'Pocket' },
    Foothold: { drain: 1.5, recover: 1.2, color: PALETTE.pantsShade, label: 'Foothold' }
  };

  const GEAR_CATALOG = {
    shirts: [
      { id: 'shirt-tiedye', name: 'Appalachian Tie-Dye', brand: 'Trailblazer Originals', cost: 0, primary: PALETTE.orange, secondary: PALETTE.terracotta, style: 'tiedye' },
      { id: 'shirt-sandstone', name: 'Sandstone Tee', brand: 'Seneca Threads', cost: 40, primary: PALETTE.elevated, secondary: PALETTE.surface, style: 'solid' },
      { id: 'shirt-crimson', name: 'Terracotta Ridge', brand: 'Stover Climbing Co.', cost: 75, primary: PALETTE.terracotta, secondary: PALETTE.terracottaDark, style: 'stripe' },
      { id: 'shirt-sunset', name: 'Burnt Canyon', brand: 'Ohiopyle Outfitters', cost: 110, primary: PALETTE.orange, secondary: PALETTE.yellow, style: 'raglan' },
      { id: 'shirt-espresso', name: 'Espresso Thermal', brand: 'Allegheny Alpine', cost: 150, primary: PALETTE.espresso, secondary: PALETTE.orange, style: 'solid' }
    ],
    logos: [
      { id: 'logo-shark', name: 'Shark Face Rock', brand: 'Order Of Trailblazers', cost: 0, primary: PALETTE.orange, kind: 'shark' },
      { id: 'logo-compass', name: 'Cairn Compass', brand: 'PA Backcountry', cost: 50, primary: PALETTE.yellow, kind: 'compass' },
      { id: 'logo-peaks', name: 'Twin Ridges', brand: 'Kinzua Crags', cost: 85, primary: PALETTE.terracotta, kind: 'peaks' },
      { id: 'logo-cam', name: '4-Lobe Emblem', brand: 'Trad Purist', cost: 120, primary: PALETTE.orangeDark, kind: 'cam' }
    ],
    harnesses: [
      { id: 'harness-terracotta', name: 'Canyon Trad', brand: 'Black Diamond-Style', cost: 0, primary: PALETTE.terracotta, secondary: PALETTE.espresso },
      { id: 'harness-orange', name: 'Momentum Crag', brand: 'Petzl-Style', cost: 60, primary: PALETTE.orange, secondary: PALETTE.espresso },
      { id: 'harness-gold', name: 'Big Wall Pro', brand: 'Metolius-Style', cost: 100, primary: PALETTE.terracottaDark, secondary: PALETTE.yellow },
      { id: 'harness-tan', name: 'Alpine Light', brand: 'Arc-Style', cost: 140, primary: PALETTE.pantsShade, secondary: PALETTE.terracotta }
    ],
    quickdraws: [
      { id: 'draw-classic', name: 'Classic Tan Dogbone', brand: 'Camp-Style', cost: 0, dogbone: PALETTE.surface, biner: PALETTE.yellow },
      { id: 'draw-wire', name: 'Alpine Wiregate', brand: 'DMM-Style', cost: 55, dogbone: PALETTE.orange, biner: PALETTE.elevated },
      { id: 'draw-pro', name: 'HotForge Trad', brand: 'BD-Style', cost: 95, dogbone: PALETTE.terracotta, biner: PALETTE.yellow },
      { id: 'draw-stealth', name: 'Espresso Orbit', brand: 'WildCountry-Style', cost: 135, dogbone: PALETTE.espresso, biner: PALETTE.orange }
    ],
    shoes: [
      { id: 'shoe-espresso', name: 'TradTC Pro', brand: 'La Sportiva-Style', cost: 0, body: PALETTE.espresso, heel: PALETTE.orange },
      { id: 'shoe-terracotta', name: 'Anasazi Heritage', brand: 'FiveTen-Style', cost: 65, body: PALETTE.terracotta, heel: PALETTE.yellow },
      { id: 'shoe-orange', name: 'Instinct Crag', brand: 'Scarpa-Style', cost: 110, body: PALETTE.orangeDark, heel: PALETTE.elevated },
      { id: 'shoe-tan', name: 'Moccasym Slip', brand: 'Butora-Style', cost: 145, body: PALETTE.terracottaDark, heel: PALETTE.surface }
    ],
    pants: [
      { id: 'pants-tan', name: 'Sandstone Khaki', brand: 'PrAna-Style', cost: 0, primary: PALETTE.surface, shade: PALETTE.pantsShade },
      { id: 'pants-espresso', name: 'Diabase Stretch', brand: 'Patagonia-Style', cost: 55, primary: PALETTE.espresso, shade: '#2A1810' },
      { id: 'pants-rust', name: 'Red Rock Canvas', brand: 'Carhartt-Style', cost: 90, primary: PALETTE.terracottaDark, shade: PALETTE.espresso },
      { id: 'pants-ochre', name: 'Canyon Bouldering', brand: 'E9-Style', cost: 130, primary: PALETTE.orangeDark, shade: PALETTE.terracottaDark }
    ],
    ropes: [
      { id: 'rope-orange', name: '9.5mm Crag Dry', brand: 'Mammut-Style', cost: 0, color: PALETTE.orange, pattern: 'solid' },
      { id: 'rope-terracotta', name: '9.8mm Redline', brand: 'Sterling-Style', cost: 60, color: PALETTE.terracotta, pattern: 'tracer' },
      { id: 'rope-gold', name: '9.2mm Volta', brand: 'Beal-Style', cost: 105, color: PALETTE.yellow, pattern: 'tracer' },
      { id: 'rope-bi', name: '10.0mm Trad Bi-Color', brand: 'Edelrid-Style', cost: 150, color: PALETTE.orangeDark, pattern: 'bicolor' }
    ]
  };

  const els = {
    openBtn: document.getElementById('open-climb-game-btn'),
    modal: document.getElementById('climb-game-modal'),
    pauseBtn: document.getElementById('climb-pause-btn'),
    heightFt: document.getElementById('game-height-ft'),
    bestFt: document.getElementById('game-best-ft'),
    pointsPill: document.getElementById('game-points-pill'),

    titleStage: document.getElementById('climb-title-stage'),
    titleBestFt: document.getElementById('title-best-ft'),
    titlePoints: document.getElementById('title-points'),
    titleStartBtn: document.getElementById('title-start-btn'),
    titleLockerBtn: document.getElementById('title-locker-btn'),

    lockerStage: document.getElementById('climb-locker-stage'),
    lockerPreviewCanvas: document.getElementById('locker-preview-canvas'),
    lockerBackBtn: document.getElementById('locker-back-btn'),
    lockerStartBtn: document.getElementById('locker-start-btn'),
    lockerCatTabs: Array.from(document.querySelectorAll('[data-gear-cat]')),
    lockerItemsGrid: document.getElementById('locker-items-grid'),

    playStage: document.getElementById('climb-play-stage'),
    staminaFill: document.getElementById('game-stamina-fill'),
    runoutPill: document.getElementById('game-runout-pill'),
    gearPill: document.getElementById('game-gear-pill'),
    statusMsg: document.getElementById('game-status-msg'),
    climbCanvas: document.getElementById('climb-canvas'),
    gameOverOverlay: document.getElementById('game-over-overlay'),
    gameOverSummary: document.getElementById('game-over-summary'),
    retryBtn: document.getElementById('game-retry-btn'),
    gameOverLockerBtn: document.getElementById('game-over-locker-btn'),

    limbBtns: Array.from(document.querySelectorAll('[data-limb]')),
    placeNutBtn: document.getElementById('place-nut-btn'),
    placeCamBtn: document.getElementById('place-cam-btn'),
    clipDrawBtn: document.getElementById('clip-draw-btn'),
    shakeOutBtn: document.getElementById('shake-out-btn'),

    rotateOverlay: document.getElementById('climb-rotate-overlay'),
    rotateExitBtn: document.getElementById('rotate-exit-btn'),

    pauseOverlay: document.getElementById('climb-pause-overlay'),
    pauseResumeBtn: document.getElementById('pause-resume-btn'),
    pauseLockerBtn: document.getElementById('pause-locker-btn'),
    pauseRestartBtn: document.getElementById('pause-restart-btn'),
    pauseExitBtn: document.getElementById('pause-exit-btn')
  };

  if (!els.openBtn || !els.modal) return;

  /* ---------------- Shark Face Rock Background Isolation ---------------- */
  let isolatedSharkCanvas = null;
  const sharkImg = new Image();
  sharkImg.onload = () => {
    try {
      const size = 128;
      const off = document.createElement('canvas');
      off.width = size;
      off.height = size;
      const octx = off.getContext('2d');
      octx.drawImage(sharkImg, 0, 0, size, size);
      const imgData = octx.getImageData(0, 0, size, size);
      const d = imgData.data;
      for (let i = 0; i < d.length; i += 4) {
        const r = d[i];
        const g = d[i + 1];
        const b = d[i + 2];
        // Key out warm tan #F3E5D0 / #FAF0E1 background pixels so only the Shark Face rock remains
        if (r > 212 && g > 195 && b > 170 && (r - b) < 55) {
          d[i + 3] = 0;
        }
      }
      octx.putImageData(imgData, 0, 0);
      isolatedSharkCanvas = off;
      renderLockerPreview();
    } catch {
      isolatedSharkCanvas = null;
    }
  };
  sharkImg.src = './assets/shark-face-boulder.png?v=5';

  /* ---------------- Profile & Gear Locker Persistence ---------------- */
  function loadProfile() {
    const defaults = {
      points: 0,
      bestFt: 0,
      unlocked: [
        'shirt-tiedye', 'logo-shark', 'harness-terracotta',
        'draw-classic', 'shoe-espresso', 'pants-tan', 'rope-orange'
      ],
      equipped: {
        shirts: 'shirt-tiedye',
        logos: 'logo-shark',
        harnesses: 'harness-terracotta',
        quickdraws: 'draw-classic',
        shoes: 'shoe-espresso',
        pants: 'pants-tan',
        ropes: 'rope-orange'
      }
    };

    try {
      const legacyBest = parseInt(localStorage.getItem(LEGACY_BEST_KEY) || '0', 10);
      if (Number.isFinite(legacyBest) && legacyBest > defaults.bestFt) {
        defaults.bestFt = legacyBest;
      }
      const raw = localStorage.getItem(PROFILE_KEY);
      if (!raw) return defaults;
      const parsed = JSON.parse(raw);
      return {
        points: Number.isFinite(parsed.points) ? parsed.points : defaults.points,
        bestFt: Math.max(defaults.bestFt, Number.isFinite(parsed.bestFt) ? parsed.bestFt : 0),
        unlocked: Array.isArray(parsed.unlocked) ? [...new Set([...defaults.unlocked, ...parsed.unlocked])] : defaults.unlocked,
        equipped: { ...defaults.equipped, ...(parsed.equipped || {}) }
      };
    } catch {
      return defaults;
    }
  }

  function saveProfile() {
    try {
      localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
      localStorage.setItem(LEGACY_BEST_KEY, String(profile.bestFt));
    } catch {
      // ignore
    }
  }

  const profile = loadProfile();

  function getEquippedItem(category) {
    const list = GEAR_CATALOG[category] || [];
    const id = profile.equipped[category];
    return list.find((item) => item.id === id) || list[0];
  }

  /* ---------------- Game State ---------------- */
  const game = {
    stage: 'title', // 'title' | 'locker' | 'play'
    lockerCategory: 'shirts',
    running: false,
    paused: false,
    autoPausedByPortrait: false,
    rafId: null,
    lastFrameMs: 0,
    heightFt: 0,
    runPointsAwarded: false,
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
    chalkParticles: [],
    placedGear: [],
    lastClippedY: 0,
    whipper: null,
    gameOver: false,
    limbs: {
      lh: { x: 240, y: 120, holdId: null },
      rh: { x: 290, y: 125, holdId: null },
      lf: { x: 248, y: 45, holdId: null },
      rf: { x: 282, y: 45, holdId: null }
    },
    width: 520,
    height: 300
  };

  function updateHeaderStats() {
    els.heightFt.textContent = `${game.heightFt} ft`;
    els.bestFt.textContent = `${profile.bestFt} ft`;
    els.pointsPill.textContent = `${profile.points} Pts`;
    els.titleBestFt.textContent = `${profile.bestFt} ft`;
    els.titlePoints.textContent = `${profile.points} Pts`;
  }

  function showStage(stageName) {
    game.stage = stageName;
    els.titleStage.hidden = stageName !== 'title';
    els.lockerStage.hidden = stageName !== 'locker';
    els.playStage.hidden = stageName !== 'play';
    els.pauseBtn.hidden = stageName !== 'play';

    if (stageName !== 'play') {
      game.running = false;
      if (game.rafId) {
        cancelAnimationFrame(game.rafId);
        game.rafId = null;
      }
    }

    if (stageName === 'locker') {
      renderLockerItems();
      renderLockerPreview();
    }
    updateHeaderStats();
  }

  /* ---------------- Orientation Gate (Landscape Required) ---------------- */
  function isPortrait() {
    return window.innerHeight > window.innerWidth;
  }

  function tryLockLandscape() {
    try {
      if (screen.orientation && typeof screen.orientation.lock === 'function') {
        screen.orientation.lock('landscape').catch(() => {});
      }
    } catch {
      // ignore unsupported orientation lock
    }
  }

  function checkOrientation() {
    if (els.modal.hidden) return;
    const portrait = isPortrait();
    els.rotateOverlay.hidden = !portrait;

    if (portrait) {
      if (game.stage === 'play' && game.running && !game.paused) {
        game.paused = true;
        game.autoPausedByPortrait = true;
      }
    } else {
      if (game.autoPausedByPortrait) {
        game.autoPausedByPortrait = false;
        if (els.pauseOverlay.hidden) {
          game.paused = false;
        }
      }
      if (game.stage === 'locker') {
        renderLockerPreview();
      }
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

    return {
      jointX: rx + Math.cos(baseAngle + offsetAngle) * len1,
      jointY: ry + Math.sin(baseAngle + offsetAngle) * len1,
      endX: clampedTx,
      endY: clampedTy
    };
  }

  /* ---------------- Shared Sculpted 3rd-Person Climber Renderer ---------------- */
  function drawShirtBackLogo(ctx, cx, cy, logoItem) {
    if (logoItem.kind === 'shark' && isolatedSharkCanvas) {
      ctx.drawImage(isolatedSharkCanvas, cx - 12, cy - 11, 24, 24);
      return;
    }

    ctx.save();
    ctx.strokeStyle = PALETTE.espresso;
    ctx.fillStyle = logoItem.primary;
    ctx.lineWidth = 1.4;
    if (logoItem.kind === 'compass') {
      ctx.beginPath();
      ctx.moveTo(cx, cy - 9);
      ctx.lineTo(cx + 4, cy);
      ctx.lineTo(cx, cy + 9);
      ctx.lineTo(cx - 4, cy);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (logoItem.kind === 'peaks') {
      ctx.beginPath();
      ctx.moveTo(cx - 10, cy + 6);
      ctx.lineTo(cx - 3, cy - 7);
      ctx.lineTo(cx + 2, cy + 1);
      ctx.lineTo(cx + 6, cy - 5);
      ctx.lineTo(cx + 10, cy + 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(cx, cy, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawFittedShirt(ctx, cx, cy, lShoulder, rShoulder, shirtItem, logoItem) {
    const sw = 30;
    const th = 32;

    // Fitted short sleeves
    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = PALETTE.espresso;
    ctx.lineWidth = 11.5;
    ctx.beginPath();
    ctx.moveTo(cx - 13, cy - 12);
    ctx.lineTo(cx - 13 + (lShoulder.jointX - (cx - 13)) * 0.42, cy - 12 + (lShoulder.jointY - (cy - 12)) * 0.42);
    ctx.moveTo(cx + 13, cy - 12);
    ctx.lineTo(cx + 13 + (rShoulder.jointX - (cx + 13)) * 0.42, cy - 12 + (rShoulder.jointY - (cy - 12)) * 0.42);
    ctx.stroke();

    ctx.strokeStyle = shirtItem.style === 'raglan' ? shirtItem.secondary : shirtItem.primary;
    ctx.lineWidth = 8.5;
    ctx.stroke();
    ctx.restore();

    // Fitted torso
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx - sw / 2, cy - th / 2);
    ctx.lineTo(cx + sw / 2, cy - th / 2);
    ctx.lineTo(cx + sw * 0.42, cy + th / 2);
    ctx.lineTo(cx - sw * 0.42, cy + th / 2);
    ctx.closePath();
    ctx.clip();

    ctx.fillStyle = shirtItem.primary;
    ctx.fillRect(cx - sw, cy - th, sw * 2, th * 2);

    if (shirtItem.style === 'tiedye') {
      ctx.fillStyle = PALETTE.canvas;
      ctx.fillRect(cx - sw, cy - th, sw * 2, th * 2);
      for (const ring of [
        { r: 22, c: PALETTE.orange },
        { r: 16, c: PALETTE.terracotta },
        { r: 11, c: PALETTE.yellow },
        { r: 6, c: PALETTE.orangeDark }
      ]) {
        ctx.beginPath();
        ctx.arc(cx, cy + 1, ring.r, 0, Math.PI * 2);
        ctx.fillStyle = ring.c;
        ctx.fill();
      }
    } else if (shirtItem.style === 'stripe') {
      ctx.fillStyle = shirtItem.secondary;
      ctx.fillRect(cx - sw, cy - 4, sw * 2, 8);
    }

    drawShirtBackLogo(ctx, cx, cy + 1, logoItem);
    ctx.restore();

    // Torso outline
    ctx.strokeStyle = PALETTE.espresso;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(cx - sw / 2, cy - th / 2);
    ctx.lineTo(cx + sw / 2, cy - th / 2);
    ctx.lineTo(cx + sw * 0.42, cy + th / 2);
    ctx.lineTo(cx - sw * 0.42, cy + th / 2);
    ctx.closePath();
    ctx.stroke();
  }

  function drawSculptedClimber(ctx, cx, cy, lhTarget, rhTarget, lfTarget, rfTarget) {
    const shirt = getEquippedItem('shirts');
    const logo = getEquippedItem('logos');
    const harness = getEquippedItem('harnesses');
    const drawStyle = getEquippedItem('quickdraws');
    const shoe = getEquippedItem('shoes');
    const pants = getEquippedItem('pants');

    const lLeg = solve2BoneIK(cx - 8, cy + 14, lfTarget.x, lfTarget.y, 26, 26, -1);
    const rLeg = solve2BoneIK(cx + 8, cy + 14, rfTarget.x, rfTarget.y, 26, 26, 1);

    for (const [hipX, leg] of [[cx - 8, lLeg], [cx + 8, rLeg]]) {
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = PALETTE.espresso;
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.moveTo(hipX, cy + 14);
      ctx.lineTo(leg.jointX, leg.jointY);
      ctx.lineTo(leg.endX, leg.endY);
      ctx.stroke();

      ctx.strokeStyle = pants.primary;
      ctx.lineWidth = 8.8;
      ctx.stroke();

      // Knee crease
      ctx.strokeStyle = pants.shade;
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.moveTo(leg.jointX - 3, leg.jointY);
      ctx.lineTo(leg.jointX + 3, leg.jointY);
      ctx.stroke();

      // Equipped climbing shoe
      ctx.fillStyle = shoe.body;
      ctx.beginPath();
      ctx.ellipse(leg.endX, leg.endY, 6.2, 4.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = shoe.heel;
      ctx.fillRect(leg.endX - 2.2, leg.endY + 1, 4.4, 2.2);
      ctx.restore();
    }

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

      // Chalked fingers/hand
      ctx.fillStyle = PALETTE.elevated;
      ctx.beginPath();
      ctx.arc(arm.endX, arm.endY, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = PALETTE.espresso;
      ctx.lineWidth = 1.1;
      ctx.stroke();
      ctx.restore();
    }

    drawFittedShirt(ctx, cx, cy - 1, lArm, rArm, shirt, logo);

    // Equipped Harness + Gear Loop Quickdraw + Chalk Bag
    ctx.fillStyle = harness.primary;
    ctx.strokeStyle = harness.secondary;
    ctx.lineWidth = 1.6;
    ctx.fillRect(cx - 13, cy + 11, 26, 6);
    ctx.strokeRect(cx - 13, cy + 11, 26, 6);

    // Hip quickdraw preview
    ctx.fillStyle = drawStyle.dogbone;
    ctx.fillRect(cx + 9, cy + 14, 3, 7);
    ctx.fillStyle = drawStyle.biner;
    ctx.beginPath();
    ctx.arc(cx + 10.5, cy + 22, 2.5, 0, Math.PI * 2);
    ctx.fill();

    // Chalk bag
    ctx.fillStyle = PALETTE.surface;
    ctx.strokeStyle = PALETTE.espresso;
    ctx.lineWidth = 1.3;
    ctx.fillRect(cx - 4.5, cy + 13, 9, 9);
    ctx.strokeRect(cx - 4.5, cy + 13, 9, 9);

    // Neck + Detailed Dark Hair + Helmet (Back View)
    ctx.fillStyle = PALETTE.skinShadow;
    ctx.fillRect(cx - 3.5, cy - 20, 7, 5);

    ctx.fillStyle = PALETTE.hairDark;
    ctx.beginPath();
    ctx.arc(cx, cy - 23, 9.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(cx - 6, cy - 20, 12, 5);

    // Helmet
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

  /* ---------------- 7-Category Pro Gear Locker ---------------- */
  function renderLockerPreview() {
    const canvas = els.lockerPreviewCanvas;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(180, Math.round(rect.width || 220));
    const h = Math.max(160, Math.round(rect.height || 220));
    const dpr = window.devicePixelRatio || 1;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }

    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    ctx.fillStyle = PALETTE.canvas;
    ctx.fillRect(0, 0, w, h);

    // Subtle rock backdrop
    ctx.fillStyle = PALETTE.rockFacetA;
    ctx.fillRect(14, 14, w - 28, h - 28);
    ctx.strokeStyle = PALETTE.espresso;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(14, 14, w - 28, h - 28);

    const cx = w / 2;
    const cy = h * 0.5;
    const rope = getEquippedItem('ropes');

    ctx.save();
    ctx.strokeStyle = rope.color;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(cx, cy + 14);
    ctx.quadraticCurveTo(cx - 12, cy + 48, cx - 4, h - 14);
    ctx.stroke();
    ctx.restore();

    drawSculptedClimber(
      ctx,
      cx,
      cy,
      { x: cx - 32, y: cy - 36 },
      { x: cx + 34, y: cy - 30 },
      { x: cx - 22, y: cy + 56 },
      { x: cx + 22, y: cy + 52 }
    );
  }

  function renderLockerItems() {
    const cat = game.lockerCategory;
    const items = GEAR_CATALOG[cat] || [];
    els.lockerItemsGrid.innerHTML = '';

    for (const item of items) {
      const unlocked = profile.unlocked.includes(item.id);
      const equipped = profile.equipped[cat] === item.id;

      const card = document.createElement('div');
      card.className = `gear-item-card${equipped ? ' is-equipped' : ''}`;

      const swatchRow = document.createElement('div');
      swatchRow.className = 'gear-swatch-row';

      const swatch = document.createElement('span');
      swatch.className = 'gear-swatch';
      swatch.style.backgroundColor = item.primary || item.dogbone || item.body || item.color || PALETTE.orange;

      const name = document.createElement('span');
      name.className = 'gear-item-name';
      name.textContent = item.name;

      swatchRow.appendChild(swatch);
      swatchRow.appendChild(name);

      const brand = document.createElement('span');
      brand.className = 'gear-item-brand';
      brand.textContent = item.brand;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `btn btn-sm ${equipped ? 'btn-secondary' : 'btn-primary'}`;

      if (equipped) {
        btn.textContent = 'Equipped';
        btn.disabled = true;
      } else if (unlocked) {
        btn.textContent = 'Equip';
        btn.addEventListener('click', () => {
          profile.equipped[cat] = item.id;
          saveProfile();
          renderLockerItems();
          renderLockerPreview();
        });
      } else {
        btn.textContent = `Unlock (${item.cost} Pts)`;
        btn.disabled = profile.points < item.cost;
        btn.addEventListener('click', () => {
          if (profile.points < item.cost) return;
          profile.points -= item.cost;
          profile.unlocked.push(item.id);
          profile.equipped[cat] = item.id;
          saveProfile();
          updateHeaderStats();
          renderLockerItems();
          renderLockerPreview();
        });
      }

      card.appendChild(swatchRow);
      card.appendChild(brand);
      card.appendChild(btn);
      els.lockerItemsGrid.appendChild(card);
    }
  }

  /* ---------------- Play Stage: Procedural Cliff & Trad Gear ---------------- */
  function initClimbWorld() {
    const rect = els.climbCanvas.getBoundingClientRect();
    game.width = Math.max(360, Math.round(rect.width || 520));
    game.height = Math.max(220, Math.round(rect.height || 300));

    game.heightFt = 0;
    game.runPointsAwarded = false;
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
    game.chalkParticles = [];
    game.placedGear = [];
    game.lastClippedY = 0;
    game.whipper = null;
    game.gameOver = false;
    game.paused = false;

    const midX = game.width / 2;
    const startHolds = [
      { id: 'h-start-lf', x: midX - 24, y: 42, type: 'Foothold', chalked: true },
      { id: 'h-start-rf', x: midX + 24, y: 42, type: 'Foothold', chalked: true },
      { id: 'h-start-lh', x: midX - 30, y: 120, type: 'Jug', chalked: true },
      { id: 'h-start-rh', x: midX + 30, y: 126, type: 'Jug', chalked: true }
    ];
    game.holds.push(...startHolds);

    game.limbs = {
      lf: { x: startHolds[0].x, y: startHolds[0].y, holdId: startHolds[0].id },
      rf: { x: startHolds[1].x, y: startHolds[1].y, holdId: startHolds[1].id },
      lh: { x: startHolds[2].x, y: startHolds[2].y, holdId: startHolds[2].id },
      rh: { x: startHolds[3].x, y: startHolds[3].y, holdId: startHolds[3].id }
    };

    generateCliffUpTo(1100);
    els.gameOverOverlay.hidden = true;
    els.pauseOverlay.hidden = true;
    els.statusMsg.textContent = 'Tap any reachable hold to climb. Move next to a crack to place Nuts/Cams!';
    updateHud();
  }

  function generateCliffUpTo(targetY) {
    const cliffLeft = game.width * 0.14;
    const cliffRight = game.width * 0.86;
    const usableW = Math.max(180, cliffRight - cliffLeft);
    const holdKeys = Object.keys(HOLD_TYPES);

    let y = Math.max(155, game.maxGenY + 42);
    while (y <= targetY) {
      const fx = cliffLeft + Math.random() * usableW;
      const fw = 65 + Math.random() * 85;
      const fh = 50 + Math.random() * 52;
      const shades = [PALETTE.rockFacetA, PALETTE.rockFacetB, PALETTE.rockFacetC];
      game.facets.push({
        pts: [
          { x: fx, y: y - fh * 0.4 },
          { x: fx + fw * 0.65, y: y - fh * 0.5 },
          { x: fx + fw, y: y + fh * 0.3 },
          { x: fx + fw * 0.3, y: y + fh * 0.55 },
          { x: fx - fw * 0.2, y: y + fh * 0.15 }
        ],
        shade: shades[Math.floor(Math.random() * shades.length)],
        overhang: Math.random() < 0.28
      });

      for (let s = 0; s < 5; s++) {
        game.speckles.push({
          x: cliffLeft + Math.random() * usableW,
          y: y + (Math.random() * 44 - 22),
          r: 1 + Math.random() * 1.6
        });
      }

      const count = 2 + Math.floor(Math.random() * 2);
      for (let i = 0; i < count; i++) {
        const x = cliffLeft + 24 + Math.random() * (usableW - 48);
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

      if (Math.random() < 0.62) {
        const crackType = Math.random() < 0.5 ? 'Nut Crack' : 'Cam Crack';
        const cx = cliffLeft + 34 + Math.random() * (usableW - 68);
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

  function spawnChalkDust(wx, wy, count) {
    for (let i = 0; i < count; i++) {
      game.chalkParticles.push({
        x: wx + (Math.random() * 12 - 6),
        y: wy + (Math.random() * 8 - 4),
        vx: Math.random() * 1.4 - 0.7,
        vy: Math.random() * 1.2 + 0.2,
        life: 1.0
      });
    }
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
    if (game.heightFt > profile.bestFt) {
      profile.bestFt = game.heightFt;
      saveProfile();
    }

    updateHeaderStats();

    const runoutFt = Math.max(0, Math.round((waist.y - game.lastClippedY) / 14));
    els.runoutPill.textContent = `Runout: ${runoutFt} ft`;
    els.gearPill.textContent = `Nuts: ${game.nuts} | Cams: ${game.cams} | Draws: ${game.draws}`;

    const pct = Math.max(0, Math.min(100, Math.round(game.stamina)));
    els.staminaFill.style.width = `${pct}%`;
    els.staminaFill.classList.toggle('is-low', pct <= 30);

    updateGearButtons();
  }

  function awardRunPoints() {
    if (game.runPointsAwarded) return 0;
    game.runPointsAwarded = true;
    const earned = Math.max(5, Math.round(game.heightFt * 0.8));
    profile.points += earned;
    saveProfile();
    updateHeaderStats();
    return earned;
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
      const earned = awardRunPoints();
      els.gameOverSummary.textContent = `Decked from ${game.heightFt} ft! Earned +${earned} Pts (Total: ${profile.points} Pts).`;
      els.gameOverOverlay.hidden = false;
      els.statusMsg.textContent = 'Decked! Climb again or visit the Gear Locker.';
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
    if (game.gameOver || game.whipper || game.paused || game.stage !== 'play') return;

    const rect = els.climbCanvas.getBoundingClientRect();
    const sx = clientX - rect.left;
    const sy = clientY - rect.top;
    const worldY = game.cameraY + (game.height - sy);

    let bestHold = null;
    let bestDist = 30;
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
    const rootX = waist.x + (limbKey === 'lf' || limbKey === 'lh' ? -12 : 12);
    const rootY = isFoot ? waist.y - 12 : waist.y + 18;
    const maxLimbReach = isFoot ? MAX_LEG_REACH : MAX_ARM_REACH;

    if (Math.hypot(bestHold.x - rootX, bestHold.y - rootY) > maxLimbReach + 18) {
      els.statusMsg.textContent = 'Too far to reach! Move your feet or opposite hand closer first.';
      return;
    }

    game.limbs[limbKey] = { x: bestHold.x, y: bestHold.y, holdId: bestHold.id };
    spawnChalkDust(bestHold.x, bestHold.y, 7);

    const info = HOLD_TYPES[bestHold.type] || HOLD_TYPES.Jug;
    game.stamina = Math.max(0, Math.min(100, game.stamina - info.drain + info.recover));

    const newWaist = getWaistPos();
    if (newWaist.y + 450 > game.maxGenY) {
      generateCliffUpTo(newWaist.y + 650);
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
    const waist = getWaistPos();
    spawnChalkDust(waist.x, waist.y + 14, 12);
    game.stamina = Math.min(100, game.stamina + 28);
    els.statusMsg.textContent = 'Shook out & chalked up! (+28 stamina)';
    updateHud();
  }

  /* ---------------- High-End Landscape Cliff & Gear Rendering ---------------- */
  function drawSkyAndParallax(ctx, w, h) {
    // Altitude sky lighting transition
    const altRatio = Math.min(1, game.heightFt / 300);
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, altRatio > 0.5 ? '#C47E5A' : '#E8D2B5');
    grad.addColorStop(1, '#F3E5D0');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle sunbeams
    ctx.save();
    ctx.fillStyle = 'rgba(250, 240, 225, 0.22)';
    ctx.beginPath();
    ctx.moveTo(w * 0.05, 0);
    ctx.lineTo(w * 0.22, 0);
    ctx.lineTo(w * 0.44, h);
    ctx.lineTo(w * 0.24, h);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Parallax Appalachian ridges on left & right flanks
    const parallaxOffset = (game.cameraY * 0.12) % 120;
    ctx.fillStyle = '#C69D76';
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(0, h * 0.42 + parallaxOffset * 0.2);
    ctx.lineTo(w * 0.16, h * 0.58 + parallaxOffset * 0.2);
    ctx.lineTo(w * 0.16, h);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(w, h);
    ctx.lineTo(w, h * 0.36 + parallaxOffset * 0.2);
    ctx.lineTo(w * 0.84, h * 0.56 + parallaxOffset * 0.2);
    ctx.lineTo(w * 0.84, h);
    ctx.closePath();
    ctx.fill();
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
    const desiredCamY = Math.max(0, activeWaistY - game.height * 0.44);
    game.cameraY += (desiredCamY - game.cameraY) * 0.16;

    const toScreenY = (wy) => game.height - (wy - game.cameraY);

    drawSkyAndParallax(ctx, game.width, game.height);

    // Wide Landscape Cliff Face (center 72% of viewport)
    const cliffL = game.width * 0.14;
    const cliffR = game.width * 0.86;
    ctx.fillStyle = PALETTE.canvas;
    ctx.fillRect(cliffL, 0, cliffR - cliffL, game.height);

    ctx.strokeStyle = PALETTE.espresso;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cliffL, 0);
    ctx.lineTo(cliffL, game.height);
    ctx.moveTo(cliffR, 0);
    ctx.lineTo(cliffR, game.height);
    ctx.stroke();

    // Multi-layered 3D-shaded rock facets & crevices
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
      ctx.strokeStyle = 'rgba(58, 34, 24, 0.15)';
      ctx.lineWidth = 1.1;
      ctx.stroke();
      ctx.restore();
    }

    // Mineral speckles
    ctx.fillStyle = 'rgba(58, 34, 24, 0.18)';
    for (const sp of game.speckles) {
      const sy = toScreenY(sp.y);
      if (sy < -10 || sy > game.height + 10) continue;
      ctx.fillRect(sp.x, sy, sp.r, sp.r);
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

    // Cracks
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
        ctx.fillStyle = 'rgba(250, 240, 225, 0.78)';
        ctx.beginPath();
        ctx.ellipse(h.x, hy - 1, 4, 1.8, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Detailed 4-Lobe Spring-Loaded Cams, Anodized Wired Nuts, and Equipped Quickdraws
    const drawStyle = getEquippedItem('quickdraws');
    const clippedPoints = [];
    for (const g of game.placedGear) {
      const gy = toScreenY(g.y);
      if (g.clipped) clippedPoints.push({ x: g.x, y: gy + 15 });
      if (gy < -30 || gy > game.height + 30) continue;

      ctx.save();
      if (g.type === 'Nut') {
        // Anodized wired Nut
        ctx.fillStyle = PALETTE.terracotta;
        ctx.strokeStyle = PALETTE.espresso;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(g.x - 5, gy - 5);
        ctx.lineTo(g.x + 5, gy - 5);
        ctx.lineTo(g.x + 2.5, gy + 4);
        ctx.lineTo(g.x - 2.5, gy + 4);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Wire loop
        ctx.beginPath();
        ctx.moveTo(g.x - 1.5, gy + 4);
        ctx.lineTo(g.x, gy + 9);
        ctx.lineTo(g.x + 1.5, gy + 4);
        ctx.stroke();
      } else {
        // 4-lobe spring-loaded Cam
        ctx.fillStyle = PALETTE.orange;
        ctx.strokeStyle = PALETTE.espresso;
        ctx.lineWidth = 1.2;
        for (const [lx, ly] of [[-4, -3], [4, -3], [-3, 2], [3, 2]]) {
          ctx.beginPath();
          ctx.arc(g.x + lx, gy + ly, 3.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        // Cam stem
        ctx.strokeStyle = PALETTE.espresso;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(g.x, gy);
        ctx.lineTo(g.x, gy + 8);
        ctx.stroke();
      }

      if (g.clipped) {
        ctx.strokeStyle = drawStyle.dogbone;
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(g.x, gy + 7);
        ctx.lineTo(g.x, gy + 15);
        ctx.stroke();

        ctx.fillStyle = drawStyle.biner;
        ctx.beginPath();
        ctx.arc(g.x, gy + 16, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = PALETTE.espresso;
        ctx.lineWidth = 1.1;
        ctx.stroke();
      }
      ctx.restore();
    }

    // Climber & Equipped Dynamic Rope
    const climberOffsetY = game.whipper ? game.whipper.currentY - waist.y : 0;
    const cx = waist.x;
    const cy = toScreenY(waist.y + climberOffsetY);
    const ropeItem = getEquippedItem('ropes');

    ctx.save();
    ctx.strokeStyle = ropeItem.color;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(cx, cy + 12);
    for (let i = clippedPoints.length - 1; i >= 0; i--) {
      ctx.lineTo(clippedPoints[i].x, clippedPoints[i].y);
    }
    ctx.lineTo(cx, toScreenY(0));
    ctx.stroke();
    ctx.restore();

    drawSculptedClimber(
      ctx,
      cx,
      cy,
      { x: game.limbs.lh.x, y: toScreenY(game.limbs.lh.y + climberOffsetY) },
      { x: game.limbs.rh.x, y: toScreenY(game.limbs.rh.y + climberOffsetY) },
      { x: game.limbs.lf.x, y: toScreenY(game.limbs.lf.y + climberOffsetY) },
      { x: game.limbs.rf.x, y: toScreenY(game.limbs.rf.y + climberOffsetY) }
    );

    // Chalk dust particles
    for (let i = game.chalkParticles.length - 1; i >= 0; i--) {
      const p = game.chalkParticles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.life -= 0.035;
      if (p.life <= 0) {
        game.chalkParticles.splice(i, 1);
        continue;
      }
      ctx.fillStyle = `rgba(250, 240, 225, ${p.life.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(p.x, toScreenY(p.y), 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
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

  /* ---------------- Modal & Stage Transitions ---------------- */
  function startNewClimb() {
    showStage('play');
    initClimbWorld();
    game.running = true;
    game.lastFrameMs = 0;
    game.rafId = requestAnimationFrame(stepLoop);
  }

  function openGameModal() {
    els.modal.hidden = false;
    document.body.style.overflow = 'hidden';
    showStage('title');
    tryLockLandscape();
    checkOrientation();
  }

  function exitGameModal() {
    game.running = false;
    game.paused = false;
    if (game.rafId) {
      cancelAnimationFrame(game.rafId);
      game.rafId = null;
    }
    els.pauseOverlay.hidden = true;
    els.rotateOverlay.hidden = true;
    els.modal.hidden = true;
    document.body.style.overflow = '';
  }

  els.openBtn.addEventListener('click', openGameModal);
  els.titleStartBtn.addEventListener('click', startNewClimb);
  els.titleLockerBtn.addEventListener('click', () => showStage('locker'));
  els.lockerBackBtn.addEventListener('click', () => showStage('title'));
  els.lockerStartBtn.addEventListener('click', startNewClimb);

  for (const tab of els.lockerCatTabs) {
    tab.addEventListener('click', () => {
      game.lockerCategory = tab.dataset.gearCat || 'shirts';
      for (const t of els.lockerCatTabs) {
        t.classList.toggle('is-active', t === tab);
      }
      renderLockerItems();
    });
  }

  els.pauseBtn.addEventListener('click', () => {
    game.paused = true;
    els.pauseOverlay.hidden = false;
    els.pauseResumeBtn.focus();
  });

  els.pauseResumeBtn.addEventListener('click', () => {
    game.paused = false;
    els.pauseOverlay.hidden = true;
  });

  els.pauseLockerBtn.addEventListener('click', () => {
    els.pauseOverlay.hidden = true;
    showStage('locker');
  });

  els.pauseRestartBtn.addEventListener('click', () => {
    els.pauseOverlay.hidden = true;
    startNewClimb();
  });

  els.pauseExitBtn.addEventListener('click', exitGameModal);
  els.rotateExitBtn.addEventListener('click', exitGameModal);

  els.retryBtn.addEventListener('click', startNewClimb);
  els.gameOverLockerBtn.addEventListener('click', () => showStage('locker'));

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

  window.addEventListener('resize', checkOrientation);
  window.addEventListener('orientationchange', checkOrientation);
})();
