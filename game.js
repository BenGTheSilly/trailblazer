(() => {
  'use strict';

  const PROFILE_KEY = 'oot_game_profile';
  const LEGACY_BEST_KEY = 'oot_climb_best_ft';
  const MAX_ARM_REACH = 1.95;
  const MAX_DYNO_REACH = 2.85;
  const MAX_LEG_REACH = 2.15;
  const CRACK_REACH_RADIUS = 2.35;

  const PALETTE = {
    canvas: '#F3E5D0',
    surface: '#E8D2B5',
    elevated: '#FAF0E1',
    espresso: '#3A2218',
    hairDark: '#26140D',
    skin: '#D99B72',
    orange: '#D96B27',
    orangeDark: '#BF5617',
    terracotta: '#B83A24',
    terracottaDark: '#8F2817',
    yellow: '#EAB308',
    pantsShade: '#D6BA94'
  };

  const BIOMES = [
    { minFt: 0, name: 'Appalachian Sandstone', sky: 0xE8D2B5, rock: 0xF3E5D0, sun: 0xFFF3E0, stars: false },
    { minFt: 100, name: 'Seneca Quartzite', sky: 0xF3E5D0, rock: 0xFAF0E1, sun: 0xFFFFFF, stars: false },
    { minFt: 200, name: 'Canyon Diabase', sky: 0xD99B72, rock: 0xD6BA94, sun: 0xFFD9B3, stars: false },
    { minFt: 300, name: 'Alpine Granite', sky: 0x4A2B20, rock: 0xC9B49C, sun: 0xFFB88C, stars: true }
  ];

  const HOLD_TYPES = {
    Jug: { drain: 2.3, recover: 3.6, color: 0xD96B27, label: 'Jug' },
    Crimp: { drain: 10.0, recover: 0, color: 0xB83A24, label: 'Crimp' },
    Pinch: { drain: 8.0, recover: 0, color: 0xBF5617, label: 'Pinch' },
    Sloper: { drain: 11.8, recover: 0, color: 0xE8D2B5, label: 'Sloper' },
    Pocket: { drain: 7.2, recover: 0, color: 0x3A2218, label: 'Pocket' },
    Foothold: { drain: 1.3, recover: 1.4, color: 0xD6BA94, label: 'Foothold' }
  };

  const GEAR_CATALOG = {
    body: [
      { id: 'body-male', name: 'Male Athletic', brand: 'Climber Build', cost: 0, kind: 'male', swatch: PALETTE.orange },
      { id: 'body-female', name: 'Female Athletic', brand: 'Climber Build', cost: 0, kind: 'female', swatch: PALETTE.terracotta }
    ],
    skin: [
      { id: 'skin-fair', name: 'Fair', brand: 'Skin Tone', cost: 0, color: 0xF5D0B5, swatch: '#F5D0B5' },
      { id: 'skin-light', name: 'Warm Light', brand: 'Skin Tone', cost: 0, color: 0xE8B896, swatch: '#E8B896' },
      { id: 'skin-tan', name: 'Sun-Kissed Tan', brand: 'Skin Tone', cost: 0, color: 0xD99B72, swatch: '#D99B72' },
      { id: 'skin-olive', name: 'Olive', brand: 'Skin Tone', cost: 0, color: 0xC48157, swatch: '#C48157' },
      { id: 'skin-brown', name: 'Rich Brown', brand: 'Skin Tone', cost: 0, color: 0x9A5B3A, swatch: '#9A5B3A' },
      { id: 'skin-deep', name: 'Deep Espresso', brand: 'Skin Tone', cost: 0, color: 0x6B3B24, swatch: '#6B3B24' }
    ],
    hair: [
      { id: 'hair-crew', name: 'Short Crew', brand: 'Trailblazer Cuts', cost: 0, style: 'crew', color: 0x26140D, swatch: '#26140D' },
      { id: 'hair-flow', name: 'Messy Flow', brand: 'Trailblazer Cuts', cost: 0, style: 'flow', color: 0x3A2218, swatch: '#3A2218' },
      { id: 'hair-ponytail', name: 'High Ponytail', brand: 'Trailblazer Cuts', cost: 0, style: 'ponytail', color: 0x26140D, swatch: '#26140D' },
      { id: 'hair-braids', name: 'Double Braids', brand: 'Crag Style', cost: 45, style: 'braids', color: 0x4A2B18, swatch: '#4A2B18' },
      { id: 'hair-curly', name: 'Curly Top', brand: 'Crag Style', cost: 65, style: 'curly', color: 0x26140D, swatch: '#26140D' },
      { id: 'hair-auburn-flow', name: 'Auburn Flow', brand: 'Summit Salon', cost: 80, style: 'flow', color: 0x8F2817, swatch: '#8F2817' },
      { id: 'hair-golden-pony', name: 'Golden Ponytail', brand: 'Summit Salon', cost: 90, style: 'ponytail', color: 0xD4A138, swatch: '#D4A138' }
    ],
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
      { id: 'harness-terracotta', name: 'Canyon Trad', brand: 'Black Diamond-Style', cost: 0, primary: 0xB83A24, swatch: PALETTE.terracotta },
      { id: 'harness-orange', name: 'Momentum Crag', brand: 'Petzl-Style', cost: 60, primary: 0xD96B27, swatch: PALETTE.orange },
      { id: 'harness-gold', name: 'Big Wall Pro', brand: 'Metolius-Style', cost: 100, primary: 0x8F2817, swatch: PALETTE.terracottaDark },
      { id: 'harness-tan', name: 'Alpine Light', brand: 'Arc-Style', cost: 140, primary: 0xD6BA94, swatch: PALETTE.pantsShade }
    ],
    quickdraws: [
      { id: 'draw-classic', name: 'Classic Tan Dogbone', brand: 'Camp-Style', cost: 0, dogbone: 0xE8D2B5, biner: 0xEAB308, swatch: PALETTE.surface },
      { id: 'draw-wire', name: 'Alpine Wiregate', brand: 'DMM-Style', cost: 55, dogbone: 0xD96B27, biner: 0xFAF0E1, swatch: PALETTE.orange },
      { id: 'draw-pro', name: 'HotForge Trad', brand: 'BD-Style', cost: 95, dogbone: 0xB83A24, biner: 0xEAB308, swatch: PALETTE.terracotta },
      { id: 'draw-stealth', name: 'Espresso Orbit', brand: 'WildCountry-Style', cost: 135, dogbone: 0x3A2218, biner: 0xD96B27, swatch: PALETTE.espresso }
    ],
    shoes: [
      { id: 'shoe-espresso', name: 'TradTC Pro', brand: 'La Sportiva-Style', cost: 0, body: 0x3A2218, heel: 0xD96B27, swatch: PALETTE.espresso },
      { id: 'shoe-terracotta', name: 'Anasazi Heritage', brand: 'FiveTen-Style', cost: 65, body: 0xB83A24, heel: 0xEAB308, swatch: PALETTE.terracotta },
      { id: 'shoe-orange', name: 'Instinct Crag', brand: 'Scarpa-Style', cost: 110, body: 0xBF5617, heel: 0xFAF0E1, swatch: PALETTE.orangeDark },
      { id: 'shoe-tan', name: 'Moccasym Slip', brand: 'Butora-Style', cost: 145, body: 0x8F2817, heel: 0xE8D2B5, swatch: PALETTE.terracottaDark }
    ],
    pants: [
      { id: 'pants-tan', name: 'Sandstone Khaki', brand: 'PrAna-Style', cost: 0, color: 0xE8D2B5, swatch: PALETTE.surface },
      { id: 'pants-espresso', name: 'Diabase Stretch', brand: 'Patagonia-Style', cost: 55, color: 0x3A2218, swatch: PALETTE.espresso },
      { id: 'pants-rust', name: 'Red Rock Canvas', brand: 'Carhartt-Style', cost: 90, color: 0x8F2817, swatch: PALETTE.terracottaDark },
      { id: 'pants-ochre', name: 'Canyon Bouldering', brand: 'E9-Style', cost: 130, color: 0xBF5617, swatch: PALETTE.orangeDark }
    ],
    ropes: [
      { id: 'rope-orange', name: '9.5mm Crag Dry', brand: 'Mammut-Style', cost: 0, color: 0xD96B27, swatch: PALETTE.orange },
      { id: 'rope-terracotta', name: '9.8mm Redline', brand: 'Sterling-Style', cost: 60, color: 0xB83A24, swatch: PALETTE.terracotta },
      { id: 'rope-gold', name: '9.2mm Volta', brand: 'Beal-Style', cost: 105, color: 0xEAB308, swatch: PALETTE.yellow },
      { id: 'rope-bi', name: '10.0mm Trad Bi-Color', brand: 'Edelrid-Style', cost: 150, color: 0xBF5617, swatch: PALETTE.orangeDark }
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
    titleBgCanvas: document.getElementById('title-bg-canvas'),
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
    biomePill: document.getElementById('game-biome-pill'),
    balancePill: document.getElementById('game-balance-pill'),
    comboPill: document.getElementById('game-combo-pill'),
    runoutPill: document.getElementById('game-runout-pill'),
    gearPill: document.getElementById('game-gear-pill'),
    statusMsg: document.getElementById('game-status-msg'),
    climbCanvas: document.getElementById('climb-canvas'),
    callout: document.getElementById('game-callout'),
    gameOverOverlay: document.getElementById('climb-gameover-overlay'),
    gameOverBreakdown: document.getElementById('game-over-breakdown'),
    gameOverSummary: document.getElementById('game-over-summary'),
    retryBtn: document.getElementById('game-retry-btn'),
    gameOverLockerBtn: document.getElementById('game-over-locker-btn'),

    limbBtns: Array.from(document.querySelectorAll('[data-limb]')),
    twistLeftBtn: document.getElementById('twist-left-btn'),
    twistRightBtn: document.getElementById('twist-right-btn'),
    placeNutBtn: document.getElementById('place-nut-btn'),
    placeCamBtn: document.getElementById('place-cam-btn'),
    clipDrawBtn: document.getElementById('clip-draw-btn'),
    shakeOutBtn: document.getElementById('shake-out-btn'),

    pauseOverlay: document.getElementById('climb-pause-overlay'),
    pauseResumeBtn: document.getElementById('pause-resume-btn'),
    pauseSoundBtn: document.getElementById('pause-sound-btn'),
    pauseLockerBtn: document.getElementById('pause-locker-btn'),
    pauseRestartBtn: document.getElementById('pause-restart-btn'),
    pauseExitBtn: document.getElementById('pause-exit-btn')
  };

  if (!els.openBtn || !els.modal) return;

  function vibrate(ms) {
    try {
      if (navigator.vibrate) navigator.vibrate(ms);
    } catch {
      // ignore
    }
  }

  let calloutTimer = null;
  function showCallout(text) {
    if (!els.callout) return;
    els.callout.textContent = text;
    els.callout.hidden = false;
    clearTimeout(calloutTimer);
    calloutTimer = setTimeout(() => {
      els.callout.hidden = true;
    }, 1500);
  }

  /* ---------------- Synthesized Web Audio SFX & Wind Ambience ---------------- */
  const sfx = { enabled: true, ctx: null, windGain: null };

  function ensureAudio() {
    if (!sfx.enabled) return null;
    try {
      if (!sfx.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        sfx.ctx = new AC();
        const bufSize = sfx.ctx.sampleRate * 2;
        const buf = sfx.ctx.createBuffer(1, bufSize, sfx.ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;
        const src = sfx.ctx.createBufferSource();
        src.buffer = buf;
        src.loop = true;
        const filter = sfx.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 320;
        const gain = sfx.ctx.createGain();
        gain.gain.value = 0.024;
        src.connect(filter);
        filter.connect(gain);
        gain.connect(sfx.ctx.destination);
        src.start();
        sfx.windGain = gain;
      }
      if (sfx.ctx.state === 'suspended') sfx.ctx.resume().catch(() => {});
      return sfx.ctx;
    } catch {
      return null;
    }
  }

  function playTone(freq, duration, type, volume, endFreq) {
    const ctx = ensureAudio();
    if (!ctx || !sfx.enabled) return;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, ctx.currentTime + duration);
    g.gain.setValueAtTime(volume, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  }

  function playGrabSfx() { playTone(135, 0.08, 'triangle', 0.12, 70); }
  function playGearSfx() { playTone(920, 0.11, 'triangle', 0.11, 640); }
  function playBinerClinkSfx() {
    playTone(1950, 0.09, 'sine', 0.1, 2400);
    setTimeout(() => playTone(2600, 0.08, 'sine', 0.08, 2200), 35);
  }
  function playDynoSfx() { playTone(180, 0.22, 'sawtooth', 0.08, 420); }
  function playPitchSentSfx() {
    playTone(523, 0.12, 'triangle', 0.1);
    setTimeout(() => playTone(659, 0.14, 'triangle', 0.1), 100);
    setTimeout(() => playTone(784, 0.2, 'triangle', 0.12), 210);
  }
  function playHeartbeatSfx() {
    playTone(58, 0.11, 'sine', 0.11, 42);
    setTimeout(() => playTone(52, 0.14, 'sine', 0.08, 38), 140);
  }
  function playSmearSkitterSfx() {
    const ctx = ensureAudio();
    if (!ctx || !sfx.enabled) return;
    const bufSize = Math.floor(ctx.sampleRate * 0.16);
    const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / bufSize);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(950, ctx.currentTime);
    bp.frequency.exponentialRampToValueAtTime(2200, ctx.currentTime + 0.15);
    const g = ctx.createGain();
    g.gain.value = 0.11;
    src.connect(bp);
    bp.connect(g);
    g.connect(ctx.destination);
    src.start();
  }
  function playChalkSfx() {
    const ctx = ensureAudio();
    if (!ctx || !sfx.enabled) return;
    const bufSize = Math.floor(ctx.sampleRate * 0.14);
    const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / bufSize);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1800;
    const g = ctx.createGain();
    g.gain.value = 0.08;
    src.connect(bp);
    bp.connect(g);
    g.connect(ctx.destination);
    src.start();
  }

  /* ---------------- Shark Face Rock Isolation ---------------- */
  let isolatedSharkCanvas = null;
  const sharkImg = new Image();
  sharkImg.onload = () => {
    try {
      const size = 192;
      const off = document.createElement('canvas');
      off.width = size;
      off.height = size;
      const octx = off.getContext('2d');
      octx.drawImage(sharkImg, 0, 0, size, size);
      const imgData = octx.getImageData(0, 0, size, size);
      const d = imgData.data;
      for (let i = 0; i < d.length; i += 4) {
        if (d[i] > 212 && d[i + 1] > 195 && d[i + 2] > 170 && (d[i] - d[i + 2]) < 55) {
          d[i + 3] = 0;
        }
      }
      octx.putImageData(imgData, 0, 0);
      isolatedSharkCanvas = off;
      refreshActiveClimberTextures();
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
        'body-male', 'body-female',
        'skin-fair', 'skin-light', 'skin-tan', 'skin-olive', 'skin-brown', 'skin-deep',
        'hair-crew', 'hair-flow', 'hair-ponytail',
        'shirt-tiedye', 'logo-shark', 'harness-terracotta',
        'draw-classic', 'shoe-espresso', 'pants-tan', 'rope-orange'
      ],
      equipped: {
        body: 'body-male',
        skin: 'skin-tan',
        hair: 'hair-flow',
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
      if (Number.isFinite(legacyBest) && legacyBest > defaults.bestFt) defaults.bestFt = legacyBest;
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

  /* ---------------- Catmull-Rom 32-Segment Anatomical Lofting ---------------- */
  function catmullRomValue(p0, p1, p2, p3, t) {
    const t2 = t * t;
    const t3 = t2 * t;
    return 0.5 * (
      (2 * p1) +
      (-p0 + p2) * t +
      (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 +
      (-p0 + 3 * p1 - 3 * p2 + p3) * t3
    );
  }

  function interpolateRingsCatmullRom(rings, subSteps) {
    if (rings.length < 3) return rings;
    const out = [];
    for (let i = 0; i < rings.length - 1; i++) {
      const r0 = rings[Math.max(0, i - 1)];
      const r1 = rings[i];
      const r2 = rings[i + 1];
      const r3 = rings[Math.min(rings.length - 1, i + 2)];
      for (let s = 0; s < subSteps; s++) {
        const t = s / subSteps;
        out.push({
          y: catmullRomValue(r0.y, r1.y, r2.y, r3.y, t),
          rx: Math.max(0.01, catmullRomValue(r0.rx, r1.rx, r2.rx, r3.rx, t)),
          rz: Math.max(0.01, catmullRomValue(r0.rz, r1.rz, r2.rz, r3.rz, t)),
          ox: catmullRomValue(r0.ox || 0, r1.ox || 0, r2.ox || 0, r3.ox || 0, t),
          oz: catmullRomValue(r0.oz || 0, r1.oz || 0, r2.oz || 0, r3.oz || 0, t),
          pinchBack: Math.max(0, catmullRomValue(r0.pinchBack || 0, r1.pinchBack || 0, r2.pinchBack || 0, r3.pinchBack || 0, t))
        });
      }
    }
    out.push(rings[rings.length - 1]);
    return out;
  }

  function createLoftedMesh(rawRings, radialSegs, material) {
    const segs = radialSegs || 32;
    const rings = interpolateRingsCatmullRom(rawRings, 3);
    const positions = [];
    const uvs = [];
    const indices = [];

    for (let i = 0; i < rings.length; i++) {
      const ring = rings[i];
      const y = ring.y;
      const rx = ring.rx;
      const rz = ring.rz;
      const ox = ring.ox || 0;
      const oz = ring.oz || 0;
      const pinchBack = ring.pinchBack || 0;
      const v = i / (rings.length - 1);

      for (let j = 0; j <= segs; j++) {
        const u = j / segs;
        const theta = u * Math.PI * 2;
        const cosT = Math.cos(theta);
        const sinT = Math.sin(theta);

        let zMod = sinT * rz;
        if (pinchBack > 0 && sinT > 0.35 && Math.abs(cosT) < 0.35) {
          zMod -= pinchBack * (1 - Math.abs(cosT) / 0.35);
        }

        positions.push(ox + cosT * rx, y, oz + zMod);
        uvs.push(u, v);
      }
    }

    const rowStride = segs + 1;
    for (let i = 0; i < rings.length - 1; i++) {
      for (let j = 0; j < segs; j++) {
        const a = i * rowStride + j;
        const b = (i + 1) * rowStride + j;
        const c = (i + 1) * rowStride + (j + 1);
        const d = i * rowStride + (j + 1);
        indices.push(a, b, d);
        indices.push(b, c, d);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();

    const mesh = new THREE.Mesh(geo, material);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }

  /* ---------------- 512x512 Procedural Maps (Shirt, Cloth Bump, Rock Bump/Roughness) ---------------- */
  function createClothBumpMap() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = 'rgba(220, 220, 220, 0.25)';
    ctx.lineWidth = 3;
    for (let y = 16; y < 512; y += 22) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(160, y - 14, 340, y + 14, 512, y);
      ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }

  function createShirtTexture() {
    const shirt = getEquippedItem('shirts');
    const logo = getEquippedItem('logos');
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = shirt.primary;
    ctx.fillRect(0, 0, 512, 512);

    if (shirt.style === 'tiedye') {
      ctx.fillStyle = PALETTE.canvas;
      ctx.fillRect(0, 0, 512, 512);
      for (const ring of [
        { r: 240, c: PALETTE.orange },
        { r: 180, c: PALETTE.terracotta },
        { r: 124, c: PALETTE.yellow },
        { r: 78, c: PALETTE.orangeDark }
      ]) {
        ctx.beginPath();
        ctx.arc(128, 256, ring.r, 0, Math.PI * 2);
        ctx.fillStyle = ring.c;
        ctx.fill();
      }
    } else if (shirt.style === 'stripe') {
      ctx.fillStyle = shirt.secondary;
      ctx.fillRect(0, 210, 512, 92);
    } else if (shirt.style === 'raglan') {
      ctx.fillStyle = shirt.secondary;
      ctx.fillRect(0, 0, 512, 90);
    }

    // In createLoftedMesh, sinT = +1 (back +Z) is at u = 0.25 -> x = 128
    const lx = 128;
    const ly = 270;
    if (logo.kind === 'shark' && isolatedSharkCanvas) {
      ctx.drawImage(isolatedSharkCanvas, lx - 92, ly - 92, 184, 184);
    } else {
      ctx.save();
      ctx.fillStyle = logo.primary;
      ctx.strokeStyle = PALETTE.espresso;
      ctx.lineWidth = 7;
      if (logo.kind === 'compass') {
        ctx.beginPath();
        ctx.moveTo(lx, ly - 64);
        ctx.lineTo(lx + 28, ly);
        ctx.lineTo(lx, ly + 64);
        ctx.lineTo(lx - 28, ly);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (logo.kind === 'peaks') {
        ctx.beginPath();
        ctx.moveTo(lx - 68, ly + 46);
        ctx.lineTo(lx - 20, ly - 52);
        ctx.lineTo(lx + 12, ly + 8);
        ctx.lineTo(lx + 40, ly - 38);
        ctx.lineTo(lx + 68, ly + 46);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(lx, ly, 48, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.encoding = THREE.sRGBEncoding;
    tex.needsUpdate = true;
    return tex;
  }

  function createRockMaps() {
    const diffC = document.createElement('canvas');
    const bumpC = document.createElement('canvas');
    diffC.width = bumpC.width = 512;
    diffC.height = bumpC.height = 512;

    const dctx = diffC.getContext('2d');
    const bctx = bumpC.getContext('2d');

    dctx.fillStyle = PALETTE.canvas;
    dctx.fillRect(0, 0, 512, 512);
    bctx.fillStyle = '#808080';
    bctx.fillRect(0, 0, 512, 512);

    for (let i = 0; i < 220; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      const w = 14 + Math.random() * 48;
      const h = 4 + Math.random() * 14;
      dctx.fillStyle = i % 2 === 0 ? 'rgba(196, 129, 87, 0.16)' : 'rgba(58, 34, 24, 0.10)';
      dctx.fillRect(x, y, w, h);
      bctx.fillStyle = i % 2 === 0 ? 'rgba(210, 210, 210, 0.3)' : 'rgba(40, 40, 40, 0.3)';
      bctx.fillRect(x, y, w, h);
    }

    dctx.strokeStyle = 'rgba(58, 34, 24, 0.18)';
    bctx.strokeStyle = 'rgba(30, 30, 30, 0.45)';
    dctx.lineWidth = bctx.lineWidth = 2.5;
    for (let y = 32; y < 512; y += 64) {
      for (const c of [dctx, bctx]) {
        c.beginPath();
        c.moveTo(0, y);
        c.bezierCurveTo(170, y - 10, 340, y + 10, 512, y);
        c.stroke();
      }
    }

    const map = new THREE.CanvasTexture(diffC);
    const bumpMap = new THREE.CanvasTexture(bumpC);
    map.wrapS = map.wrapT = bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
    map.encoding = THREE.sRGBEncoding;
    return { map, bumpMap };
  }

  /* ---------------- Asymmetric Anatomical 3D Climber Rig ---------------- */
  function buildClimberRig() {
    const group = new THREE.Group();
    const clothBump = createClothBumpMap();
    const bodyKind = getEquippedItem('body').kind;
    const isFemale = bodyKind === 'female';
    const skinCfg = getEquippedItem('skin');
    const hairCfg = getEquippedItem('hair');

    const skinMat = new THREE.MeshStandardMaterial({ color: skinCfg.color, roughness: 0.62 });
    const hairMat = new THREE.MeshStandardMaterial({ color: hairCfg.color, roughness: 0.85 });
    const helmetMat = new THREE.MeshStandardMaterial({ color: 0xFAF0E1, roughness: 0.35 });
    const stripeMat = new THREE.MeshStandardMaterial({ color: 0xD96B27, roughness: 0.4 });
    const chalkMat = new THREE.MeshStandardMaterial({ color: 0xFAF0E1, roughness: 0.9 });

    const shirtMat = new THREE.MeshStandardMaterial({ map: createShirtTexture(), bumpMap: clothBump, bumpScale: 0.015, roughness: 0.8 });
    const sleeveMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(getEquippedItem('shirts').primary), bumpMap: clothBump, bumpScale: 0.012, roughness: 0.8 });
    const pantsMat = new THREE.MeshStandardMaterial({ color: getEquippedItem('pants').color, bumpMap: clothBump, bumpScale: 0.016, roughness: 0.84 });
    const harnessMat = new THREE.MeshStandardMaterial({ color: getEquippedItem('harnesses').primary, roughness: 0.58 });
    const shoeMat = new THREE.MeshStandardMaterial({ color: getEquippedItem('shoes').body, roughness: 0.7 });
    const shoeHeelMat = new THREE.MeshStandardMaterial({ color: getEquippedItem('shoes').heel, roughness: 0.48 });

    // 1. Athletic V-Taper (Male) or Contoured Waist/Hip (Female) Lathe/Lofted Torso
    const torso = createLoftedMesh(
      isFemale
        ? [
            { y: -0.36, rx: 0.21, rz: 0.145, pinchBack: 0.012 },
            { y: -0.20, rx: 0.155, rz: 0.11, pinchBack: 0.024 },
            { y: -0.02, rx: 0.185, rz: 0.135, pinchBack: 0.026 },
            { y: 0.18, rx: 0.225, rz: 0.145, pinchBack: 0.022 },
            { y: 0.32, rx: 0.21, rz: 0.13, pinchBack: 0.016 },
            { y: 0.37, rx: 0.098, rz: 0.088, pinchBack: 0.0 }
          ]
        : [
            { y: -0.36, rx: 0.20, rz: 0.13, pinchBack: 0.01 },
            { y: -0.22, rx: 0.19, rz: 0.12, pinchBack: 0.025 },
            { y: -0.02, rx: 0.23, rz: 0.145, pinchBack: 0.03 },
            { y: 0.18, rx: 0.28, rz: 0.16, pinchBack: 0.028 },
            { y: 0.32, rx: 0.26, rz: 0.145, pinchBack: 0.02 },
            { y: 0.37, rx: 0.11, rz: 0.095, pinchBack: 0.0 }
          ],
      32,
      shirtMat
    );
    group.add(torso);

    const collar = new THREE.Mesh(new THREE.TorusGeometry(isFemale ? 0.098 : 0.11, 0.02, 8, 16), sleeveMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.set(0, 0.365, 0);
    group.add(collar);

    const shOff = isFemale ? 0.22 : 0.27;
    for (const sx of [-shOff, shOff]) {
      const deltoid = new THREE.Mesh(new THREE.SphereGeometry(isFemale ? 0.09 : 0.108, 12, 10), sleeveMat);
      deltoid.position.set(sx, 0.25, 0);
      deltoid.castShadow = true;
      group.add(deltoid);
    }

    // 2. Contoured Pro Harness: Waistbelt, Dual Leg Loops, Belay Loop, Chalk Bag & 4 Rear Gear Loops with 3D Cams/Nuts
    const waistBelt = new THREE.Mesh(new THREE.TorusGeometry(0.205, 0.045, 10, 22), harnessMat);
    waistBelt.rotation.x = Math.PI / 2;
    waistBelt.scale.set(1.06, 0.72, 1);
    waistBelt.position.set(0, -0.30, 0);
    group.add(waistBelt);

    const belayLoop = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.015, 8, 14), harnessMat);
    belayLoop.position.set(0, -0.33, -0.15);
    group.add(belayLoop);

    for (const lx of [-0.14, 0.14]) {
      const legLoop = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.028, 8, 16), harnessMat);
      legLoop.rotation.x = Math.PI / 2;
      legLoop.position.set(lx, -0.46, 0);
      group.add(legLoop);
    }

    // 4 Rear Gear Loops with Miniature 3D Cams & Nuts
    for (const [gx, gz, isCam, col] of [
      [-0.20, 0.08, true, 0xD96B27],
      [-0.12, 0.14, false, 0xB83A24],
      [0.12, 0.14, false, 0xEAB308],
      [0.20, 0.08, true, 0xBF5617]
    ]) {
      const loop = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.009, 6, 12), harnessMat);
      loop.position.set(gx, -0.33, gz);
      group.add(loop);

      const piece = new THREE.Mesh(
        isCam ? new THREE.CylinderGeometry(0.028, 0.028, 0.03, 8) : new THREE.ConeGeometry(0.024, 0.05, 4),
        new THREE.MeshStandardMaterial({ color: col, metalness: 0.45, roughness: 0.35 })
      );
      piece.position.set(gx, -0.39, gz + 0.01);
      group.add(piece);
    }

    const chalkBag = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.065, 0.17, 12), new THREE.MeshStandardMaterial({ color: 0xE8D2B5, roughness: 0.9 }));
    chalkBag.position.set(0, -0.33, 0.19);
    group.add(chalkBag);

    // 3. Sculpted Head, Jawline, Nose, Ears, Layered Hair Locks & Vented Helmet
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 0.42, 0);
    group.add(headGroup);

    const neck = createLoftedMesh([
      { y: -0.05, rx: 0.095, rz: 0.09 },
      { y: 0.08, rx: 0.078, rz: 0.078 }
    ], 12, skinMat);
    headGroup.add(neck);

    const skull = createLoftedMesh(
      isFemale
        ? [
            { y: 0.06, rx: 0.088, rz: 0.098 },
            { y: 0.14, rx: 0.142, rz: 0.155 },
            { y: 0.24, rx: 0.158, rz: 0.168 },
            { y: 0.32, rx: 0.124, rz: 0.135 }
          ]
        : [
            { y: 0.06, rx: 0.10, rz: 0.11 },
            { y: 0.14, rx: 0.155, rz: 0.165 },
            { y: 0.24, rx: 0.168, rz: 0.175 },
            { y: 0.32, rx: 0.13, rz: 0.14 }
          ],
      16,
      skinMat
    );
    headGroup.add(skull);

    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.06, 6), skinMat);
    nose.rotation.x = -Math.PI / 2;
    nose.position.set(0, 0.18, -0.17);
    headGroup.add(nose);

    for (const ex of [-0.165, 0.165]) {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), skinMat);
      ear.position.set(ex, 0.18, 0.01);
      headGroup.add(ear);
    }

    // 5 Distinct 3D Sculpted Hairstyles
    const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.182, 16, 12, 0, Math.PI * 2, 0.25, Math.PI * 0.72), hairMat);
    hairCap.position.set(0, 0.18, 0.02);
    headGroup.add(hairCap);

    if (hairCfg.style === 'flow') {
      for (const [hx, hy, hz, r] of [[0, 0.05, 0.12, 0.065], [-0.09, 0.07, 0.09, 0.05], [0.09, 0.07, 0.09, 0.05]]) {
        const lock = new THREE.Mesh(new THREE.ConeGeometry(r, 0.14, 7), hairMat);
        lock.rotation.x = Math.PI;
        lock.position.set(hx, hy, hz);
        headGroup.add(lock);
      }
    } else if (hairCfg.style === 'ponytail') {
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.014, 6, 12), stripeMat);
      band.position.set(0, 0.15, 0.18);
      headGroup.add(band);
      const tail = createLoftedMesh([
        { y: -0.22, rx: 0.025, rz: 0.025 },
        { y: -0.06, rx: 0.058, rz: 0.058 },
        { y: 0.08, rx: 0.04, rz: 0.04 }
      ], 12, hairMat);
      tail.position.set(0, 0.04, 0.22);
      tail.rotation.x = 0.25;
      headGroup.add(tail);
    } else if (hairCfg.style === 'braids') {
      for (const bx of [-0.11, 0.11]) {
        for (let seg = 0; seg < 4; seg++) {
          const bead = new THREE.Mesh(new THREE.SphereGeometry(0.036 - seg * 0.005, 8, 8), hairMat);
          bead.position.set(bx, 0.10 - seg * 0.055, 0.14 + seg * 0.015);
          headGroup.add(bead);
        }
      }
    } else if (hairCfg.style === 'curly') {
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2;
        const puff = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), hairMat);
        puff.position.set(Math.cos(ang) * 0.13, 0.14 + (i % 2) * 0.04, Math.sin(ang) * 0.13);
        headGroup.add(puff);
      }
    }

    const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.20, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.54), helmetMat);
    helmet.position.set(0, 0.22, 0);
    helmet.castShadow = true;
    headGroup.add(helmet);

    const helmetStripe = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.10, 0.36), stripeMat);
    helmetStripe.position.set(0, 0.35, 0);
    headGroup.add(helmetStripe);

    const rearDial = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.03, 10), stripeMat);
    rearDial.rotation.x = Math.PI / 2;
    rearDial.position.set(0, 0.19, 0.19);
    headGroup.add(rearDial);

    // 4. Lofted Arms, 5-Fingered Hands, Contoured Pants & Asymmetric Climbing Shoes
    const makeFiveFingerHand = () => {
      const hg = new THREE.Group();
      const palm = new THREE.Mesh(new THREE.SphereGeometry(0.058, 10, 10), chalkMat);
      palm.scale.set(1.1, 0.9, 0.65);
      hg.add(palm);

      const thumb = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.018, 0.068, 6), chalkMat);
      thumb.position.set(-0.052, 0.02, -0.02);
      thumb.rotation.z = 0.65;
      hg.add(thumb);

      for (let f = 0; f < 4; f++) {
        const finger = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.015, 0.072, 6), chalkMat);
        finger.position.set((f - 1.5) * 0.026, 0.062, -0.022);
        finger.rotation.x = 0.48;
        finger.rotation.z = (f - 1.5) * -0.08;
        hg.add(finger);
      }
      return hg;
    };

    const makeArm = () => {
      const upper = createLoftedMesh([
        { y: -0.5, rx: 0.066, rz: 0.066 },
        { y: 0.0, rx: 0.084, rz: 0.080 },
        { y: 0.5, rx: 0.078, rz: 0.078 }
      ], 10, sleeveMat);
      const fore = createLoftedMesh([
        { y: -0.5, rx: 0.048, rz: 0.048 },
        { y: 0.15, rx: 0.066, rz: 0.064 },
        { y: 0.5, rx: 0.062, rz: 0.062 }
      ], 10, skinMat);
      const elbow = new THREE.Mesh(new THREE.SphereGeometry(0.066, 8, 8), skinMat);
      const hand = makeFiveFingerHand();
      return { upper, fore, elbow, hand };
    };

    const makeShoeGroup = () => {
      const sg = new THREE.Group();
      const body = createLoftedMesh([
        { y: -0.14, rx: 0.045, rz: 0.035 },
        { y: -0.02, rx: 0.068, rz: 0.052 },
        { y: 0.10, rx: 0.062, rz: 0.048 },
        { y: 0.15, rx: 0.025, rz: 0.022 }
      ], 12, shoeMat);
      body.rotation.x = Math.PI / 2;
      sg.add(body);

      const rand = new THREE.Mesh(new THREE.TorusGeometry(0.062, 0.015, 6, 12), shoeHeelMat);
      rand.rotation.x = Math.PI / 2;
      rand.position.set(0, -0.01, 0.06);
      sg.add(rand);

      const strap = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.064, 0.028, 10), shoeHeelMat);
      strap.position.set(0, 0.02, -0.01);
      sg.add(strap);
      return sg;
    };

    const makeLeg = () => {
      const thigh = createLoftedMesh([
        { y: -0.5, rx: 0.082, rz: 0.082 },
        { y: 0.05, rx: 0.108, rz: 0.105 },
        { y: 0.5, rx: 0.115, rz: 0.110 }
      ], 12, pantsMat);
      const calf = createLoftedMesh([
        { y: -0.5, rx: 0.062, rz: 0.062 },
        { y: 0.1, rx: 0.088, rz: 0.085 },
        { y: 0.5, rx: 0.082, rz: 0.082 }
      ], 12, pantsMat);
      const knee = new THREE.Mesh(new THREE.SphereGeometry(0.086, 10, 10), pantsMat);
      const foot = makeShoeGroup();
      return { thigh, calf, knee, foot };
    };

    const arms = { lh: makeArm(), rh: makeArm() };
    const legs = { lf: makeLeg(), rf: makeLeg() };

    const limbMeshes = new THREE.Group();
    for (const a of [arms.lh, arms.rh]) limbMeshes.add(a.upper, a.fore, a.elbow, a.hand);
    for (const l of [legs.lf, legs.rf]) limbMeshes.add(l.thigh, l.calf, l.knee, l.foot);

    return {
      group,
      headGroup,
      limbMeshes,
      torso,
      shirtMat,
      sleeveMat,
      pantsMat,
      harnessMat,
      shoeMat,
      shoeHeelMat,
      arms,
      legs
    };
  }

  function applyEquippedToRig(rig) {
    if (!rig) return;
    if (rig.shirtMat.map) rig.shirtMat.map.dispose();
    rig.shirtMat.map = createShirtTexture();
    rig.shirtMat.needsUpdate = true;
    rig.sleeveMat.color.set(getEquippedItem('shirts').primary);
    rig.pantsMat.color.setHex(getEquippedItem('pants').color);
    rig.harnessMat.color.setHex(getEquippedItem('harnesses').primary);
    rig.shoeMat.color.setHex(getEquippedItem('shoes').body);
    rig.shoeHeelMat.color.setHex(getEquippedItem('shoes').heel);
  }

  function poseLockerRig(rig) {
    const lArm = solve3DIK(new THREE.Vector3(-0.28, 0.25, 0), new THREE.Vector3(-0.62, 0.65, 0.15), 0.52, 0.52, 0.9, -1);
    const rArm = solve3DIK(new THREE.Vector3(0.28, 0.25, 0), new THREE.Vector3(0.62, 0.55, 0.15), 0.52, 0.52, 0.9, 1);
    alignCylinder(rig.arms.lh.upper, new THREE.Vector3(-0.28, 0.25, 0), lArm.joint);
    alignCylinder(rig.arms.lh.fore, lArm.joint, lArm.end);
    rig.arms.lh.elbow.position.copy(lArm.joint);
    rig.arms.lh.hand.position.copy(lArm.end);
    alignCylinder(rig.arms.rh.upper, new THREE.Vector3(0.28, 0.25, 0), rArm.joint);
    alignCylinder(rig.arms.rh.fore, rArm.joint, rArm.end);
    rig.arms.rh.elbow.position.copy(rArm.joint);
    rig.arms.rh.hand.position.copy(rArm.end);

    const lLeg = solve3DIK(new THREE.Vector3(-0.16, -0.36, 0), new THREE.Vector3(-0.28, -1.15, 0.05), 0.52, 0.52, 0.9, -1);
    const rLeg = solve3DIK(new THREE.Vector3(0.16, -0.36, 0), new THREE.Vector3(0.28, -1.15, 0.05), 0.52, 0.52, 0.9, 1);
    alignCylinder(rig.legs.lf.thigh, new THREE.Vector3(-0.16, -0.36, 0), lLeg.joint);
    alignCylinder(rig.legs.lf.calf, lLeg.joint, lLeg.end);
    rig.legs.lf.knee.position.copy(lLeg.joint);
    rig.legs.lf.foot.position.copy(lLeg.end);
    alignCylinder(rig.legs.rf.thigh, new THREE.Vector3(0.16, -0.36, 0), rLeg.joint);
    alignCylinder(rig.legs.rf.calf, rLeg.joint, rLeg.end);
    rig.legs.rf.knee.position.copy(rLeg.joint);
    rig.legs.rf.foot.position.copy(rLeg.end);
  }

  function rebuildLockerRig() {
    if (!locker3D) return;
    locker3D.container.remove(locker3D.rig.group);
    locker3D.container.remove(locker3D.rig.limbMeshes);
    const rig = buildClimberRig();
    poseLockerRig(rig);
    locker3D.container.add(rig.group);
    locker3D.container.add(rig.limbMeshes);
    locker3D.rig = rig;
  }

  /* ---------------- 3D 2-Bone IK & Limb Alignment ---------------- */
  function solve3DIK(root, target, len1, len2, bendOutZ, sideSign) {
    const dir = new THREE.Vector3().subVectors(target, root);
    const rawDist = dir.length() || 0.001;
    const maxR = (len1 + len2) * 0.97;
    const minR = Math.abs(len1 - len2) + 0.05;
    const dist = Math.max(minR, Math.min(maxR, rawDist));

    dir.normalize();
    const clampedTarget = root.clone().addScaledVector(dir, dist);
    const cosA = Math.max(-1, Math.min(1, (len1 * len1 + dist * dist - len2 * len2) / (2 * len1 * dist)));
    const sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));

    const bendAxis = new THREE.Vector3(sideSign * 0.4, 0.15, bendOutZ).normalize();
    const ortho = new THREE.Vector3().crossVectors(dir, bendAxis);
    if (ortho.lengthSq() < 0.001) ortho.set(0, 0, bendOutZ);
    ortho.normalize();
    const bendDir = new THREE.Vector3().crossVectors(ortho, dir).normalize();
    if (bendDir.z < 0 && bendOutZ > 0) bendDir.negate();

    const joint = root.clone().addScaledVector(dir, len1 * cosA).addScaledVector(bendDir, len1 * sinA);
    return { joint, end: clampedTarget };
  }

  const UP_VEC = new THREE.Vector3(0, 1, 0);
  function alignCylinder(mesh, p1, p2) {
    const diff = new THREE.Vector3().subVectors(p2, p1);
    const len = diff.length() || 0.001;
    mesh.position.copy(p1).addScaledVector(diff, 0.5);
    mesh.scale.set(1, len, 1);
    mesh.quaternion.setFromUnitVectors(UP_VEC, diff.normalize());
  }

  /* ---------------- Single Active WebGL Context Management ---------------- */
  let title3D = null;
  let locker3D = null;
  let world3D = null;

  function disposeRendererState(stateObj) {
    if (!stateObj) return;
    if (stateObj.rafId) {
      cancelAnimationFrame(stateObj.rafId);
      stateObj.rafId = null;
    }
    if (stateObj.renderer) {
      try {
        stateObj.renderer.dispose();
      } catch {
        // ignore disposal errors
      }
    }
  }

  function replaceCanvasElement(canvas) {
    if (!canvas || !canvas.parentNode) return canvas;
    const fresh = canvas.cloneNode(false);
    canvas.parentNode.replaceChild(fresh, canvas);
    return fresh;
  }

  function bindClimbCanvasEvents(canvas) {
    if (!canvas || canvas.dataset.eventsBound) return;
    canvas.dataset.eventsBound = '1';
    canvas.addEventListener('pointerdown', (event) => handleCanvasPointerDown(event.clientX, event.clientY));
    canvas.addEventListener('pointermove', (event) => handleCanvasPointerMove(event.clientX, event.clientY));
    canvas.addEventListener('pointerup', (event) => handleCanvasPointerUp(event.clientX, event.clientY));
    canvas.addEventListener('pointercancel', () => handleCanvasPointerUp(null, null));
  }

  function disposeTitle3D() {
    if (!title3D) return;
    disposeRendererState(title3D);
    title3D = null;
    els.titleBgCanvas = replaceCanvasElement(els.titleBgCanvas);
  }

  function disposeLocker3D() {
    if (!locker3D) return;
    disposeRendererState(locker3D);
    locker3D = null;
    els.lockerPreviewCanvas = replaceCanvasElement(els.lockerPreviewCanvas);
  }

  function disposeWorld3D() {
    if (!world3D) return;
    if (world3D.ropeMesh) {
      world3D.ropeMesh.geometry.dispose();
      world3D.ropeMesh = null;
    }
    disposeRendererState(world3D);
    world3D = null;
    els.climbCanvas = replaceCanvasElement(els.climbCanvas);
    bindClimbCanvasEvents(els.climbCanvas);
  }

  function attachContextLostGuard(canvas, onLost) {
    if (!canvas || canvas.dataset.ctxGuardAttached) return;
    canvas.dataset.ctxGuardAttached = '1';
    canvas.addEventListener('webglcontextlost', (event) => {
      event.preventDefault();
      onLost();
    });
  }

  /* ---------------- Cinematic 3D Orbiting Title Screen ---------------- */
  function renderTitleBgLoop() {
    if (!title3D || game.stage !== 'title' || els.modal.hidden) {
      if (title3D && title3D.rafId) {
        cancelAnimationFrame(title3D.rafId);
        title3D.rafId = null;
      }
      return;
    }
    try {
      const rect = els.titleBgCanvas.getBoundingClientRect();
      const w = Math.max(200, Math.round(rect.width || 360));
      const h = Math.max(200, Math.round(rect.height || 480));
      if (w !== title3D.lastW || h !== title3D.lastH) {
        title3D.lastW = w;
        title3D.lastH = h;
        title3D.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        title3D.renderer.setSize(w, h, false);
        title3D.camera.aspect = w / h;
        title3D.camera.updateProjectionMatrix();
      }

      title3D.angle += 0.006;
      title3D.camera.position.set(Math.sin(title3D.angle) * 4.5, 2.2, Math.cos(title3D.angle) * 4.5);
      title3D.camera.lookAt(0, 1.5, 0);
      title3D.renderer.render(title3D.scene, title3D.camera);
      title3D.rafId = requestAnimationFrame(renderTitleBgLoop);
    } catch {
      disposeTitle3D();
    }
  }

  function startTitleBg3D() {
    if (typeof THREE === 'undefined' || !els.titleBgCanvas) return;
    try {
      if (!title3D) {
        attachContextLostGuard(els.titleBgCanvas, disposeTitle3D);
        const renderer = new THREE.WebGLRenderer({ canvas: els.titleBgCanvas, antialias: true });
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.outputEncoding = THREE.sRGBEncoding;

        const scene = new THREE.Scene();
        scene.background = new THREE.Color(0xE8D2B5);
        scene.fog = new THREE.FogExp2(0xE8D2B5, 0.04);

        const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 60);
        scene.add(new THREE.HemisphereLight(0xFAF0E1, 0x8F2817, 0.9));
        const sun = new THREE.DirectionalLight(0xFFF3E0, 1.2);
        sun.position.set(4, 7, 5);
        scene.add(sun);

        const cliff = new THREE.Mesh(
          new THREE.ConeGeometry(2.4, 7.5, 7),
          new THREE.MeshStandardMaterial({ color: 0xD6BA94, roughness: 0.9 })
        );
        cliff.position.set(0, 3.0, 0);
        scene.add(cliff);

        const pineMat = new THREE.MeshStandardMaterial({ color: 0x3A2218, roughness: 0.9 });
        for (const [px, pz] of [[-4, -3], [4.5, -2], [-3.2, 3.5], [3.8, 3.2]]) {
          const tree = new THREE.Mesh(new THREE.ConeGeometry(0.7, 2.4, 6), pineMat);
          tree.position.set(px, 1.2, pz);
          scene.add(tree);
        }

        title3D = { renderer, scene, camera, angle: 0, lastW: 0, lastH: 0, rafId: null };
      }
      if (!title3D.rafId) {
        title3D.rafId = requestAnimationFrame(renderTitleBgLoop);
      }
    } catch {
      disposeTitle3D();
    }
  }

  /* ---------------- 3D Orbiting Gear Locker ---------------- */
  function initLockerPreview3D() {
    if (locker3D || typeof THREE === 'undefined') return;
    try {
      const canvas = els.lockerPreviewCanvas;
      attachContextLostGuard(canvas, disposeLocker3D);
      const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.outputEncoding = THREE.sRGBEncoding;
      renderer.shadowMap.enabled = true;

      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0xF3E5D0);

      const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 30);
      camera.position.set(0, 0.12, 3.5);

      scene.add(new THREE.HemisphereLight(0xFAF0E1, 0x8F2817, 0.85));
      const dir = new THREE.DirectionalLight(0xFFF3E0, 1.25);
      dir.position.set(2, 3, 4);
      scene.add(dir);

      const rig = buildClimberRig();
      poseLockerRig(rig);
      const container = new THREE.Group();
      container.add(rig.group);
      container.add(rig.limbMeshes);
      scene.add(container);

      locker3D = { renderer, scene, camera, rig, container, lastW: 0, lastH: 0, rafId: null };
    } catch {
      disposeLocker3D();
    }
  }

  function renderLockerLoop() {
    if (!locker3D || game.stage !== 'locker' || els.modal.hidden) {
      if (locker3D && locker3D.rafId) {
        cancelAnimationFrame(locker3D.rafId);
        locker3D.rafId = null;
      }
      return;
    }
    try {
      const rect = els.lockerPreviewCanvas.getBoundingClientRect();
      const w = Math.max(160, Math.round(rect.width || 220));
      const h = Math.max(140, Math.round(rect.height || 195));
      if (w !== locker3D.lastW || h !== locker3D.lastH) {
        locker3D.lastW = w;
        locker3D.lastH = h;
        locker3D.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        locker3D.renderer.setSize(w, h, false);
        locker3D.camera.aspect = w / h;
        locker3D.camera.updateProjectionMatrix();
      }

      locker3D.container.rotation.y += 0.015;
      locker3D.renderer.render(locker3D.scene, locker3D.camera);
      locker3D.rafId = requestAnimationFrame(renderLockerLoop);
    } catch {
      disposeLocker3D();
    }
  }

  function renderLockerPreview() {
    initLockerPreview3D();
    if (!locker3D) return;
    applyEquippedToRig(locker3D.rig);
    if (!locker3D.rafId && game.stage === 'locker') {
      locker3D.rafId = requestAnimationFrame(renderLockerLoop);
    }
  }

  /* ---------------- Game State & Profile UI ---------------- */
  const game = {
    stage: 'title',
    lockerCategory: 'body',
    running: false,
    paused: false,
    rafId: null,
    lastFrameMs: 0,
    heightFt: 0,
    nextPitchFt: 100,
    pitchesSent: 0,
    flowCombo: 1,
    lastMoveMs: 0,
    bonusPoints: 0,
    runPointsAwarded: false,
    stamina: 100,
    selectedLimb: 'auto',
    nuts: 5,
    cams: 5,
    draws: 8,
    maxGenY: 0,
    holds: [],
    cracks: [],
    cliffMeshes: [],
    placedGear: [],
    clouds: [],
    hawks: [],
    lastClippedY: 0,
    whipper: null,
    dynoAnim: null,
    dynoHoldCharging: null,
    dragReach: { active: false, startX: 0, startY: 0, limbKey: null, previewTarget: null, moved: false },
    hipTwist: 0,
    footSmear: { lf: false, rf: false },
    heartbeatTimer: 0,
    fovPunch: 0,
    gameOver: false,
    weightShiftX: 0,
    barnDoorRoll: 0,
    balanceState: 'Solid',
    lookTarget: new THREE.Vector3(0, 2.5, 0),
    limbs: {
      lh: new THREE.Vector3(-0.65, 2.2, 0.25),
      rh: new THREE.Vector3(0.65, 2.3, 0.25),
      lf: new THREE.Vector3(-0.45, 0.7, 0.22),
      rf: new THREE.Vector3(0.45, 0.7, 0.22)
    },
    limbRender: {
      lh: new THREE.Vector3(-0.65, 2.2, 0.25),
      rh: new THREE.Vector3(0.65, 2.3, 0.25),
      lf: new THREE.Vector3(-0.45, 0.7, 0.22),
      rf: new THREE.Vector3(0.45, 0.7, 0.22)
    },
    limbAnims: {}
  };

  function showStage(stageName) {
    game.stage = stageName;
    els.titleStage.hidden = stageName !== 'title';
    els.lockerStage.hidden = stageName !== 'locker';
    els.playStage.hidden = stageName !== 'play';
    els.pauseBtn.hidden = stageName !== 'play';

    if (stageName === 'title') {
      game.running = false;
      disposeLocker3D();
      disposeWorld3D();
      startTitleBg3D();
    } else if (stageName === 'locker') {
      game.running = false;
      disposeTitle3D();
      disposeWorld3D();
      renderLockerItems();
      renderLockerPreview();
    } else if (stageName === 'play') {
      disposeTitle3D();
      disposeLocker3D();
    }
    updateHeaderStats();
  }

  function updateHeaderStats() {
    els.heightFt.textContent = `${game.heightFt} ft`;
    els.bestFt.textContent = `${profile.bestFt} ft`;
    els.pointsPill.textContent = `${profile.points} Pts`;
    els.titleBestFt.textContent = `${profile.bestFt} ft`;
    els.titlePoints.textContent = `${profile.points} Pts`;
  }

  function refreshActiveClimberTextures() {
    if (locker3D) {
      if (game.lockerCategory === 'body' || game.lockerCategory === 'skin' || game.lockerCategory === 'hair') {
        rebuildLockerRig();
      } else {
        applyEquippedToRig(locker3D.rig);
      }
    }
    if (world3D) applyEquippedToRig(world3D.rig);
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
      swatch.style.backgroundColor = item.swatch || item.primary || PALETTE.orange;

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
          refreshActiveClimberTextures();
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
          refreshActiveClimberTextures();
        });
      }

      card.appendChild(swatchRow);
      card.appendChild(brand);
      card.appendChild(btn);
      els.lockerItemsGrid.appendChild(card);
    }
  }

  /* ---------------- 3D Play World Initialization (Normal/Bump Rock + Living Canyon) ---------------- */
  function initWorld3D() {
    try {
      if (!world3D) {
        attachContextLostGuard(els.climbCanvas, () => {
          game.running = false;
          disposeWorld3D();
          els.statusMsg.textContent = '3D WebGL context lost. Tap Pause -> Restart to reload.';
        });
        const renderer = new THREE.WebGLRenderer({ canvas: els.climbCanvas, antialias: true });
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.06;
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        renderer.outputEncoding = THREE.sRGBEncoding;

        const scene = new THREE.Scene();
        scene.background = new THREE.Color(0xE8D2B5);
        scene.fog = new THREE.FogExp2(0xE8D2B5, 0.016);

        // Canyon-sky PMREMGenerator environment map for PBR reflections
        try {
          const pmrem = new THREE.PMREMGenerator(renderer);
          const envScene = new THREE.Scene();
          envScene.background = new THREE.Color(0xF3E5D0);
          envScene.add(new THREE.HemisphereLight(0xFAF0E1, 0xB83A24, 1.2));
          scene.environment = pmrem.fromScene(envScene, 0.04).texture;
          pmrem.dispose();
        } catch {
          // ignore if PMREM unsupported
        }

        const camera = new THREE.PerspectiveCamera(52, 1, 0.1, 160);

        scene.add(new THREE.HemisphereLight(0xFAF0E1, 0x8F2817, 0.78));
        const sun = new THREE.DirectionalLight(0xFFF3E0, 1.32);
        sun.position.set(5, 10, 8);
        sun.castShadow = true;
        sun.shadow.mapSize.set(1024, 1024);
        scene.add(sun);
        scene.add(sun.target);

        const rim = new THREE.DirectionalLight(0xD96B27, 0.55);
        rim.position.set(-6, 4, 5);
        scene.add(rim);

        const valley = new THREE.Mesh(
          new THREE.PlaneGeometry(140, 140),
          new THREE.MeshStandardMaterial({ color: 0xD6BA94, roughness: 0.95 })
        );
        valley.rotation.x = -Math.PI / 2;
        valley.receiveShadow = true;
        scene.add(valley);

        const pineMat = new THREE.MeshStandardMaterial({ color: 0x3A2218, roughness: 0.9 });
        for (const [tx, tz, s] of [[-5.5, 2.5, 1.1], [-7.2, -3.0, 1.4], [5.8, 2.0, 1.2], [7.5, -2.5, 1.5], [-9, 5, 1.0], [9, 4.5, 1.2]]) {
          const tree = new THREE.Mesh(new THREE.ConeGeometry(0.65 * s, 2.4 * s, 7), pineMat);
          tree.position.set(tx, 1.2 * s, tz);
          tree.castShadow = true;
          scene.add(tree);
        }

        const ridgeMat = new THREE.MeshStandardMaterial({ color: 0xB88B64, roughness: 0.92 });
        for (const [rx, rz, rw, rh] of [[-14, -18, 10, 16], [15, -20, 11, 18], [-22, -8, 9, 14], [22, -10, 9, 15]]) {
          const ridge = new THREE.Mesh(new THREE.ConeGeometry(rw, rh, 6), ridgeMat);
          ridge.position.set(rx, rh * 0.45, rz);
          scene.add(ridge);
        }

        const cloudMat = new THREE.MeshStandardMaterial({ color: 0xFAF0E1, roughness: 1, transparent: true, opacity: 0.72 });
        for (let i = 0; i < 6; i++) {
          const cloud = new THREE.Mesh(new THREE.SphereGeometry(1.4 + Math.random(), 8, 6), cloudMat);
          cloud.scale.set(2.2, 0.45, 1.1);
          cloud.position.set((Math.random() - 0.5) * 24, 12 + i * 11, -10 - Math.random() * 10);
          scene.add(cloud);
          game.clouds.push(cloud);
        }

        const hawkMat = new THREE.MeshStandardMaterial({ color: 0x3A2218, roughness: 0.8 });
        for (let i = 0; i < 3; i++) {
          const hawk = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.7, 3), hawkMat);
          hawk.rotation.z = Math.PI / 2;
          hawk.position.set(-8 + i * 7, 14 + i * 12, 4 + i * 2);
          scene.add(hawk);
          game.hawks.push({ mesh: hawk, phase: i * 2.1, baseY: 14 + i * 12 });
        }

        const starGeo = new THREE.BufferGeometry();
        const starPts = [];
        for (let i = 0; i < 120; i++) {
          starPts.push((Math.random() - 0.5) * 80, 30 + Math.random() * 80, -30 - Math.random() * 20);
        }
        starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPts, 3));
        const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xFAF0E1, size: 0.35, transparent: true, opacity: 0 }));
        scene.add(stars);

        const rockMaps = createRockMaps();
        const rockMat = new THREE.MeshStandardMaterial({
          map: rockMaps.map,
          bumpMap: rockMaps.bumpMap,
          bumpScale: 0.08,
          roughness: 0.88
        });

        const worldGroup = new THREE.Group();
        scene.add(worldGroup);

        const rig = buildClimberRig();
        scene.add(rig.group);
        scene.add(rig.limbMeshes);

        const pCount = 52;
        const pPos = new Float32Array(pCount * 3);
        const pGeo = new THREE.BufferGeometry();
        pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
        const pMat = new THREE.PointsMaterial({ color: 0xFAF0E1, size: 0.14, transparent: true, opacity: 0.88 });
        const chalkPoints = new THREE.Points(pGeo, pMat);
        scene.add(chalkPoints);

        world3D = {
          renderer,
          scene,
          camera,
          sun,
          stars,
          rockMat,
          worldGroup,
          rig,
          ropeMesh: null,
          chalkPoints,
          chalkData: Array.from({ length: pCount }, () => ({ life: 0, vx: 0, vy: 0, vz: 0 })),
          raycaster: new THREE.Raycaster(),
          lastW: 0,
          lastH: 0,
          lastFov: 52
        };
      }
    } catch {
      disposeWorld3D();
      els.statusMsg.textContent = 'WebGL 3D failed to initialize on this device.';
      return;
    }

    while (world3D.worldGroup.children.length > 0) {
      world3D.worldGroup.remove(world3D.worldGroup.children[0]);
    }
    if (world3D.ropeMesh) {
      world3D.scene.remove(world3D.ropeMesh);
      world3D.ropeMesh.geometry.dispose();
      world3D.ropeMesh = null;
    }
    applyEquippedToRig(world3D.rig);

    game.heightFt = 0;
    game.nextPitchFt = 100;
    game.pitchesSent = 0;
    game.flowCombo = 1;
    game.lastMoveMs = 0;
    game.bonusPoints = 0;
    game.runPointsAwarded = false;
    game.stamina = 100;
    game.nuts = 5;
    game.cams = 5;
    game.draws = 8;
    game.maxGenY = 0;
    game.holds = [];
    game.cracks = [];
    game.cliffMeshes = [];
    game.placedGear = [];
    game.lastClippedY = 0;
    game.whipper = null;
    game.dynoAnim = null;
    game.dynoHoldCharging = null;
    game.dragReach = { active: false, startX: 0, startY: 0, limbKey: null, previewTarget: null, moved: false };
    game.hipTwist = 0;
    game.footSmear = { lf: false, rf: false };
    game.heartbeatTimer = 0;
    game.fovPunch = 0;
    game.gameOver = false;
    game.paused = false;
    game.weightShiftX = 0;
    game.barnDoorRoll = 0;
    game.balanceState = 'Solid';
    game.limbAnims = {};
    syncTwistButtons();

    const startHolds = [
      { id: 'h-lf', x: -0.45, y: 0.7, type: 'Foothold' },
      { id: 'h-rf', x: 0.45, y: 0.7, type: 'Foothold' },
      { id: 'h-lh', x: -0.62, y: 2.15, type: 'Jug' },
      { id: 'h-rh', x: 0.62, y: 2.25, type: 'Jug' }
    ];
    for (const h of startHolds) addOrganicHold3D(h.id, h.x, h.y, h.type);

    game.limbs.lf.set(-0.45, 0.7, 0.22);
    game.limbs.rf.set(0.45, 0.7, 0.22);
    game.limbs.lh.set(-0.62, 2.15, 0.24);
    game.limbs.rh.set(0.62, 2.25, 0.24);
    for (const k of ['lh', 'rh', 'lf', 'rf']) game.limbRender[k].copy(game.limbs[k]);

    generateCliff3DUpTo(26);
    els.gameOverOverlay.hidden = true;
    els.pauseOverlay.hidden = true;
    els.statusMsg.textContent = 'Tap holds or glowing 3D cracks directly! Hold Dyno rings to charge.';
    updateHud();
    updateClimberPose3D(performance.now() / 1000);
    updateRope3D();
  }

  function addOrganicHold3D(id, x, y, type) {
    const info = HOLD_TYPES[type] || HOLD_TYPES.Jug;
    const geo = new THREE.IcosahedronGeometry(0.18, 1);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i);
      const vy = pos.getY(i);
      const vz = pos.getZ(i);
      const n = 1 + 0.22 * Math.sin(vx * 9 + x) * Math.cos(vy * 7 + y);
      pos.setXYZ(i, vx * n, vy * n, vz * n);
    }
    geo.computeVertexNormals();

    if (type === 'Jug') geo.scale(1.25, 0.72, 1.05);
    else if (type === 'Crimp') geo.scale(1.15, 0.34, 0.65);
    else if (type === 'Pinch') geo.scale(0.55, 1.15, 0.85);
    else if (type === 'Sloper') geo.scale(1.1, 0.85, 0.9);
    else if (type === 'Pocket') geo.scale(0.85, 0.75, 0.5);
    else geo.scale(0.8, 0.45, 0.65);

    const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: info.color, roughness: 0.72 }));
    mesh.position.set(x, y, 0.14);
    mesh.castShadow = true;
    mesh.receiveShadow = true;

    const chalk = new THREE.Mesh(
      new THREE.SphereGeometry(0.06, 6, 6),
      new THREE.MeshBasicMaterial({ color: 0xFAF0E1, transparent: true, opacity: 0.65 })
    );
    chalk.scale.set(1.4, 0.4, 0.8);
    chalk.position.set(0, 0.08, 0.05);
    mesh.add(chalk);

    const dynoRing = new THREE.Mesh(
      new THREE.RingGeometry(0.22, 0.27, 16),
      new THREE.MeshBasicMaterial({ color: 0xEAB308, side: THREE.DoubleSide, visible: false })
    );
    dynoRing.position.set(0, 0, 0.12);
    mesh.add(dynoRing);

    const holdData = { id, x, y, type, mesh, dynoRing };
    mesh.userData.hold = holdData;
    world3D.worldGroup.add(mesh);
    game.holds.push(holdData);
  }

  function generateCliff3DUpTo(targetY) {
    const holdKeys = Object.keys(HOLD_TYPES);
    let y = game.maxGenY;

    while (y < targetY) {
      const geo = new THREE.PlaneGeometry(7.2, 8.2, 10, 10);
      const pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const vx = pos.getX(i);
        const vy = pos.getY(i);
        const disp = (Math.sin(vx * 1.4 + (y + vy) * 0.6) + Math.cos(vx * 2.1 - (y + vy) * 0.4)) * 0.16;
        pos.setZ(i, disp);
      }
      geo.computeVertexNormals();
      const cliff = new THREE.Mesh(geo, world3D.rockMat);
      cliff.position.set(0, y + 4, -0.12);
      cliff.receiveShadow = true;
      world3D.worldGroup.add(cliff);
      game.cliffMeshes.push(cliff);

      for (let hy = Math.max(2.9, y + 0.8); hy < y + 8; hy += 0.95) {
        const count = 2 + Math.floor(Math.random() * 2);
        for (let i = 0; i < count; i++) {
          const hx = (Math.random() * 4.4) - 2.2;
          const jy = hy + (Math.random() * 0.36 - 0.18);
          const type = holdKeys[Math.floor(Math.random() * holdKeys.length)];
          addOrganicHold3D(`h-${game.holds.length}`, hx, jy, type);
        }

        if (Math.random() < 0.55) {
          const crackType = Math.random() < 0.5 ? 'Nut Crack' : 'Cam Crack';
          const cx = (Math.random() * 3.8) - 1.9;
          const crackMesh = new THREE.Mesh(
            new THREE.CylinderGeometry(crackType === 'Cam Crack' ? 0.09 : 0.055, 0.04, 0.85, 6),
            new THREE.MeshStandardMaterial({ color: 0x26140D, roughness: 0.95 })
          );
          crackMesh.position.set(cx, hy + 0.25, 0.04);

          const ringMesh = new THREE.Mesh(
            new THREE.RingGeometry(0.24, 0.31, 18),
            new THREE.MeshBasicMaterial({ color: 0xEAB308, side: THREE.DoubleSide, visible: false })
          );
          ringMesh.position.set(cx, hy + 0.25, 0.13);

          const crackData = { id: `c-${game.cracks.length}`, x: cx, y: hy + 0.25, type: crackType, mesh: crackMesh, ringMesh };
          crackMesh.userData.crack = crackData;
          ringMesh.userData.crack = crackData;

          world3D.worldGroup.add(crackMesh, ringMesh);
          game.cracks.push(crackData);
        }
      }

      y += 8;
    }
    game.maxGenY = y;
  }

  function getWaistPos3D() {
    const x = (game.limbs.lh.x + game.limbs.rh.x + game.limbs.lf.x + game.limbs.rf.x) / 4;
    const y = ((game.limbs.lf.y + game.limbs.rf.y) / 2 + (game.limbs.lh.y + game.limbs.rh.y) / 2) / 2;
    return new THREE.Vector3(x, y, 0.56);
  }

  function syncTwistButtons() {
    if (els.twistLeftBtn) {
      els.twistLeftBtn.classList.toggle('is-active', game.hipTwist === -1);
      els.twistLeftBtn.setAttribute('aria-pressed', String(game.hipTwist === -1));
    }
    if (els.twistRightBtn) {
      els.twistRightBtn.classList.toggle('is-active', game.hipTwist === 1);
      els.twistRightBtn.setAttribute('aria-pressed', String(game.hipTwist === 1));
    }
  }

  function setHipTwist(dir) {
    game.hipTwist = game.hipTwist === dir ? 0 : dir;
    syncTwistButtons();
    if (game.hipTwist !== 0) {
      showCallout(game.hipTwist === -1 ? 'HIP TWIST L (+30% REACH)' : 'HIP TWIST R (+30% REACH)');
      vibrate(14);
    }
  }

  function getMaxArmReachForSide(limbKey) {
    if ((limbKey === 'lh' && game.hipTwist === -1) || (limbKey === 'rh' && game.hipTwist === 1)) {
      return MAX_ARM_REACH * 1.3;
    }
    return MAX_ARM_REACH;
  }

  function updateClimberPose3D(timeSec) {
    if (!world3D) return;
    const rig = world3D.rig;
    const waist = getWaistPos3D();
    const activeY = game.whipper ? game.whipper.currentY : waist.y;
    const dy = activeY - waist.y;

    const handCenterX = (game.limbs.lh.x + game.limbs.rh.x) / 2;
    const footCenterX = (game.limbs.lf.x + game.limbs.rf.x) / 2;
    const comOffset = handCenterX - footCenterX;
    const targetRoll = Math.max(-0.30, Math.min(0.30, comOffset * 0.30));
    game.barnDoorRoll += (targetRoll - game.barnDoorRoll) * 0.15;

    if (Math.abs(comOffset) > 0.72) game.balanceState = 'Barn-Door!';
    else if (Math.abs(comOffset) > 0.38) game.balanceState = 'Shifting';
    else game.balanceState = 'Solid';
    if (els.balancePill) els.balancePill.textContent = `Balance: ${game.balanceState}`;

    const crouchZ = game.dynoAnim ? Math.sin(game.dynoAnim.t * Math.PI) * 0.26 : 0;
    const twistZOffset = game.hipTwist !== 0 ? -0.06 : 0;
    rig.group.position.set(waist.x + game.weightShiftX * 0.12, activeY, waist.z + crouchZ + twistZOffset);
    rig.group.rotation.z = -game.barnDoorRoll;
    rig.group.rotation.y += ((game.hipTwist * 0.46) - rig.group.rotation.y) * 0.16;

    // Visual Fatigue Cue 1: Breathing chest expansion (faster when pumped)
    const tNow = timeSec || 0;
    const breathFreq = game.stamina < 45 ? 5.8 : 2.6;
    const breathAmp = game.stamina < 45 ? 0.045 : 0.018;
    const breathScale = 1 + Math.sin(tNow * breathFreq) * breathAmp;
    rig.torso.scale.set(breathScale, 1, breathScale);

    const lookDy = Math.max(-0.3, Math.min(0.55, game.lookTarget.y - (activeY + 0.5)));
    rig.headGroup.rotation.x = lookDy * 0.55;

    // Drag-to-Reach preview OR animated limb position
    const getLimbTarget = (k) => {
      if (game.dragReach.active && game.dragReach.limbKey === k && game.dragReach.previewTarget) {
        return game.dragReach.previewTarget.clone().add(new THREE.Vector3(0, dy, 0));
      }
      return game.limbRender[k].clone().add(new THREE.Vector3(0, dy, 0));
    };

    const lhT = getLimbTarget('lh');
    const rhT = getLimbTarget('rh');
    const lfT = getLimbTarget('lf');
    const rfT = getLimbTarget('rf');

    // Active Flagging: counterweight free leg during lateral reach
    if (Math.abs(comOffset) > 0.45 && !game.whipper) {
      if (comOffset > 0.45) {
        lfT.x -= 0.28;
        lfT.z += 0.16;
      } else {
        rfT.x += 0.28;
        rfT.z += 0.16;
      }
    }

    // Visual Fatigue Cue 2: Subtle "Elvis leg" tremble on loaded calves when stamina < 45
    if (game.stamina < 45 && !game.whipper && !game.gameOver) {
      const tremble = Math.sin(tNow * 34) * 0.022 * (1 - game.stamina / 45);
      lfT.x += tremble;
      rfT.x -= tremble * 0.8;
    }

    const twistShX = game.hipTwist * 0.08;
    const lSh = new THREE.Vector3(waist.x - 0.28 + twistShX, activeY + 0.25, waist.z + crouchZ - (game.hipTwist === -1 ? 0.08 : 0));
    const rSh = new THREE.Vector3(waist.x + 0.28 + twistShX, activeY + 0.25, waist.z + crouchZ - (game.hipTwist === 1 ? 0.08 : 0));
    const lHip = new THREE.Vector3(waist.x - 0.16, activeY - 0.36, waist.z + crouchZ);
    const rHip = new THREE.Vector3(waist.x + 0.16, activeY - 0.36, waist.z + crouchZ);

    const lArm = solve3DIK(lSh, lhT, 0.52, 0.52, 1, -1);
    const rArm = solve3DIK(rSh, rhT, 0.52, 0.52, 1, 1);
    alignCylinder(rig.arms.lh.upper, lSh, lArm.joint);
    alignCylinder(rig.arms.lh.fore, lArm.joint, lArm.end);
    rig.arms.lh.elbow.position.copy(lArm.joint);
    rig.arms.lh.hand.position.copy(lArm.end);
    alignCylinder(rig.arms.rh.upper, rSh, rArm.joint);
    alignCylinder(rig.arms.rh.fore, rArm.joint, rArm.end);
    rig.arms.rh.elbow.position.copy(rArm.joint);
    rig.arms.rh.hand.position.copy(rArm.end);

    const lLeg = solve3DIK(lHip, lfT, 0.55, 0.55, 1, -1);
    const rLeg = solve3DIK(rHip, rfT, 0.55, 0.55, 1, 1);
    alignCylinder(rig.legs.lf.thigh, lHip, lLeg.joint);
    alignCylinder(rig.legs.lf.calf, lLeg.joint, lLeg.end);
    rig.legs.lf.knee.position.copy(lLeg.joint);
    rig.legs.lf.foot.position.copy(lLeg.end);
    alignCylinder(rig.legs.rf.thigh, rHip, rLeg.joint);
    alignCylinder(rig.legs.rf.calf, rLeg.joint, rLeg.end);
    rig.legs.rf.knee.position.copy(rLeg.joint);
    rig.legs.rf.foot.position.copy(rLeg.end);
  }

  function updateRope3D() {
    if (!world3D) return;
    if (world3D.ropeMesh) {
      world3D.scene.remove(world3D.ropeMesh);
      world3D.ropeMesh.geometry.dispose();
      world3D.ropeMesh = null;
    }

    const waist = getWaistPos3D();
    const activeY = game.whipper ? game.whipper.currentY : waist.y;
    const pts = [new THREE.Vector3(waist.x, activeY - 0.25, waist.z + 0.1)];

    const clipped = game.placedGear.filter((g) => g.clipped).sort((a, b) => b.y - a.y);
    for (const g of clipped) pts.push(new THREE.Vector3(g.x, g.y - 0.22, 0.28));
    pts.push(new THREE.Vector3(0, 0.1, 0.6));

    const curve = new THREE.CatmullRomCurve3(pts);
    const ropeItem = getEquippedItem('ropes');
    world3D.ropeMesh = new THREE.Mesh(
      new THREE.TubeGeometry(curve, Math.max(12, pts.length * 8), 0.035, 8, false),
      new THREE.MeshStandardMaterial({ color: ropeItem.color, roughness: 0.6 })
    );
    world3D.ropeMesh.castShadow = true;
    world3D.scene.add(world3D.ropeMesh);
  }

  function spawnChalkBurst3D(x, y, z) {
    if (!world3D) return;
    const pos = world3D.chalkPoints.geometry.attributes.position;
    let spawned = 0;
    for (let i = 0; i < world3D.chalkData.length && spawned < 14; i++) {
      if (world3D.chalkData[i].life <= 0) {
        world3D.chalkData[i] = {
          life: 1.0,
          vx: (Math.random() - 0.5) * 0.04,
          vy: (Math.random() - 0.2) * 0.03,
          vz: Math.random() * 0.03
        };
        pos.setXYZ(i, x, y, z);
        spawned += 1;
      }
    }
    pos.needsUpdate = true;
  }

  function findNearbyCrack(crackType) {
    const waist = getWaistPos3D();
    return game.cracks.find(
      (c) =>
        c.type === crackType &&
        Math.hypot(c.x - waist.x, c.y - (waist.y + 0.3)) <= CRACK_REACH_RADIUS &&
        !game.placedGear.some((g) => g.crackId === c.id)
    );
  }

  function findNearbyUnclippedGear() {
    const waist = getWaistPos3D();
    return game.placedGear.find(
      (g) => !g.clipped && Math.hypot(g.x - waist.x, g.y - (waist.y + 0.3)) <= CRACK_REACH_RADIUS + 0.35
    );
  }

  function updateBiomeLighting() {
    if (!world3D) return;
    let activeBiome = BIOMES[0];
    for (const b of BIOMES) {
      if (game.heightFt >= b.minFt) activeBiome = b;
    }
    els.biomePill.textContent = activeBiome.name;
    world3D.scene.background.setHex(activeBiome.sky);
    world3D.scene.fog.color.setHex(activeBiome.sky);
    world3D.rockMat.color.setHex(activeBiome.rock);
    world3D.sun.color.setHex(activeBiome.sun);
    world3D.stars.material.opacity = activeBiome.stars ? 0.85 : 0;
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

    const waist = getWaistPos3D();
    for (const c of game.cracks) {
      const inReach = Math.hypot(c.x - waist.x, c.y - (waist.y + 0.3)) <= CRACK_REACH_RADIUS;
      const alreadyPro = game.placedGear.some((g) => g.crackId === c.id);
      c.ringMesh.material.visible = inReach && !alreadyPro;
    }

    for (const h of game.holds) {
      const d = Math.hypot(h.x - waist.x, h.y - (waist.y + 0.25));
      h.dynoRing.material.visible = h.y > waist.y + 0.5 && d > MAX_ARM_REACH && d <= MAX_DYNO_REACH;
    }
  }

  function updateHud() {
    const waist = getWaistPos3D();
    const currentFt = Math.max(0, Math.round((waist.y - 1.4) * 3.28));
    if (currentFt > game.heightFt) game.heightFt = currentFt;
    if (game.heightFt > profile.bestFt) {
      profile.bestFt = game.heightFt;
      saveProfile();
    }

    // Belay Ledge Pitch Checkpoints every 100 ft
    if (game.heightFt >= game.nextPitchFt) {
      game.nextPitchFt += 100;
      game.pitchesSent += 1;
      game.bonusPoints += 25;
      game.stamina = Math.min(100, game.stamina + 35);
      playPitchSentSfx();
      vibrate([30, 40, 50]);
      showCallout('PITCH SENT! +25 Pts');
    }

    updateHeaderStats();
    updateBiomeLighting();

    els.comboPill.textContent = `Flow x${game.flowCombo}`;
    const runoutFt = Math.max(0, Math.round((waist.y - game.lastClippedY) * 3.28));
    els.runoutPill.textContent = `Runout: ${runoutFt} ft`;
    els.gearPill.textContent = `Nuts: ${game.nuts} | Cams: ${game.cams} | Draws: ${game.draws}`;

    const pct = Math.max(0, Math.min(100, Math.round(game.stamina)));
    els.staminaFill.style.width = `${pct}%`;
    els.staminaFill.classList.toggle('is-low', pct <= 30);

    updateGearButtons();
  }

  function awardRunPoints() {
    if (game.runPointsAwarded) return { total: 0, heightPts: 0, bonusPts: 0 };
    game.runPointsAwarded = true;
    const heightPts = Math.max(5, Math.round(game.heightFt * 0.8));
    const total = heightPts + game.bonusPoints;
    profile.points += total;
    saveProfile();
    updateHeaderStats();
    return { total, heightPts, bonusPts: game.bonusPoints };
  }

  function triggerWhipper(reason) {
    if (game.whipper || game.gameOver) return;
    vibrate([60, 40, 90]);
    const waist = getWaistPos3D();
    const runout = Math.max(0, waist.y - game.lastClippedY);
    const fallTargetY = game.lastClippedY > 1.0 ? game.lastClippedY - runout : 0.4;

    game.whipper = {
      currentY: waist.y,
      targetY: Math.max(0.4, fallTargetY),
      velocity: 0,
      bounced: false,
      reason
    };
    els.statusMsg.textContent = `WHIPPER! ${reason}`;
  }

  function finishWhipper() {
    const w = game.whipper;
    game.whipper = null;

    if (w.targetY <= 0.8 || game.lastClippedY <= 1.0) {
      game.gameOver = true;
      const earned = awardRunPoints();
      els.gameOverBreakdown.innerHTML = `
        <div class="breakdown-stat">Height<strong>${game.heightFt} ft</strong></div>
        <div class="breakdown-stat">Pitches Sent<strong>${game.pitchesSent}</strong></div>
        <div class="breakdown-stat">Climb Reward<strong>+${earned.heightPts} Pts</strong></div>
        <div class="breakdown-stat">Pitch &amp; Pro Bonus<strong>+${earned.bonusPts} Pts</strong></div>
      `;
      els.gameOverSummary.textContent = `Total Earned: +${earned.total} Pts (Balance: ${profile.points} Pts)`;
      els.gameOverOverlay.hidden = false;
      els.statusMsg.textContent = 'Decked! Climb again or visit the Gear Locker.';
      return;
    }

    const catchY = w.targetY;
    game.limbs.lf.set(-0.4, Math.max(0.5, catchY - 0.8), 0.22);
    game.limbs.rf.set(0.4, Math.max(0.5, catchY - 0.8), 0.22);
    game.limbs.lh.set(-0.55, catchY + 0.7, 0.24);
    game.limbs.rh.set(0.55, catchY + 0.7, 0.24);
    for (const k of ['lh', 'rh', 'lf', 'rf']) game.limbRender[k].copy(game.limbs[k]);
    game.stamina = 65;
    game.flowCombo = 1;
    playBinerClinkSfx();
    els.statusMsg.textContent = 'Gear held! Caught the whipper on your last clipped piece.';
    updateClimberPose3D(performance.now() / 1000);
    updateRope3D();
    updateHud();
  }

  function pickLimbForHold(hold) {
    if (game.selectedLimb !== 'auto') return game.selectedLimb;
    const waist = getWaistPos3D();
    if (hold.type === 'Foothold' || hold.y < waist.y - 0.15) {
      const dL = Math.hypot(hold.x - game.limbs.lf.x, hold.y - game.limbs.lf.y);
      const dR = Math.hypot(hold.x - game.limbs.rf.x, hold.y - game.limbs.rf.y);
      return dL <= dR ? 'lf' : 'rf';
    }
    const dL = Math.hypot(hold.x - game.limbs.lh.x, hold.y - game.limbs.lh.y);
    const dR = Math.hypot(hold.x - game.limbs.rh.x, hold.y - game.limbs.rh.y);
    return dL <= dR ? 'lh' : 'rh';
  }

  function executeHoldMove(bestHold) {
    const limbKey = pickLimbForHold(bestHold);
    const waist = getWaistPos3D();
    const isFoot = limbKey === 'lf' || limbKey === 'rf';
    const rootX = waist.x + (limbKey === 'lf' || limbKey === 'lh' ? -0.25 : 0.25);
    const rootY = isFoot ? waist.y - 0.35 : waist.y + 0.25;
    const dist = Math.hypot(bestHold.x - rootX, bestHold.y - rootY);
    const maxLimbReach = isFoot ? MAX_LEG_REACH : getMaxArmReachForSide(limbKey);

    const isDyno = !isFoot && dist > maxLimbReach && dist <= MAX_DYNO_REACH;
    if (dist > maxLimbReach && !isDyno) {
      els.statusMsg.textContent = 'Too far! Try Hip Twist (+30% reach), move feet up, or target a Dyno hold.';
      return;
    }

    if (isFoot) game.footSmear[limbKey] = false;

    const now = performance.now();
    if (game.lastMoveMs && now - game.lastMoveMs < 2400) {
      game.flowCombo = Math.min(5, game.flowCombo + 1);
    } else {
      game.flowCombo = 1;
    }
    game.lastMoveMs = now;

    const targetVec = new THREE.Vector3(bestHold.x, bestHold.y, 0.24);
    game.limbAnims[limbKey] = {
      start: game.limbRender[limbKey].clone(),
      end: targetVec.clone(),
      t: 0,
      arcZ: isDyno ? 0.45 : 0.24
    };
    game.limbs[limbKey].copy(targetVec);
    game.lookTarget.set(bestHold.x, bestHold.y, 0.2);
    game.weightShiftX = bestHold.x < waist.x ? -1 : 1;

    if (isDyno) {
      game.dynoAnim = { t: 0 };
      game.fovPunch = 10;
      playDynoSfx();
      vibrate([20, 20, 40]);
      game.limbs.lf.y += 0.45;
      game.limbs.rf.y += 0.45;
      game.limbRender.lf.y += 0.45;
      game.limbRender.rf.y += 0.45;
      game.stamina = Math.max(0, game.stamina - 15);
      game.bonusPoints += 5 * game.flowCombo;
      showCallout(`DYNO STICK! +${5 * game.flowCombo} Pts`);
      els.statusMsg.textContent = `DYNO! Launched ${limbKey.toUpperCase()} to ${bestHold.type}!`;
    } else {
      playGrabSfx();
      vibrate(12);
      const info = HOLD_TYPES[bestHold.type] || HOLD_TYPES.Jug;
      const footLowPenalty = !isFoot && (waist.y - Math.max(game.limbs.lf.y, game.limbs.rf.y) > 1.2) ? 4 : 0;
      const barnDoorPenalty = game.balanceState === 'Barn-Door!' ? 3.5 : 0;
      const twistRelief = (!isFoot && game.hipTwist !== 0) ? 0.8 : 1.0;
      game.stamina = Math.max(0, Math.min(100, game.stamina - (info.drain + footLowPenalty + barnDoorPenalty) * twistRelief + info.recover));
      els.statusMsg.textContent = `Moved ${limbKey.toUpperCase()} to ${info.label}${footLowPenalty ? ' (step feet up!)' : ''}.`;
    }

    spawnChalkBurst3D(bestHold.x, bestHold.y, 0.28);
    if (bestHold.y + 14 > game.maxGenY) generateCliff3DUpTo(bestHold.y + 18);

    // Smart auto-step: step trailing foot up when hands climb high above feet
    if (game.selectedLimb === 'auto' && !isFoot) {
      const updatedWaist = getWaistPos3D();
      if (updatedWaist.y - Math.max(game.limbs.lf.y, game.limbs.rf.y) > 1.0) {
        const trailingFoot = game.limbs.lf.y <= game.limbs.rf.y ? 'lf' : 'rf';
        const stepFootHold = game.holds.find(
          (h) =>
            h.y < updatedWaist.y - 0.15 &&
            h.y > game.limbs[trailingFoot].y + 0.2 &&
            Math.hypot(h.x - updatedWaist.x, h.y - (updatedWaist.y - 0.35)) <= MAX_LEG_REACH
        );
        if (stepFootHold) {
          const fTarget = new THREE.Vector3(stepFootHold.x, stepFootHold.y, 0.22);
          game.limbAnims[trailingFoot] = {
            start: game.limbRender[trailingFoot].clone(),
            end: fTarget.clone(),
            t: 0,
            arcZ: 0.2
          };
          game.limbs[trailingFoot].copy(fTarget);
          game.footSmear[trailingFoot] = false;
        }
      }
    }

    updateRope3D();
    updateHud();

    if (game.stamina <= 0) triggerWhipper(isDyno ? 'Missed the Dyno catch!' : 'Pumped out on the wall!');
  }

  function placeAndClipDirectCrack(crack) {
    const waist = getWaistPos3D();
    if (Math.hypot(crack.x - waist.x, crack.y - (waist.y + 0.3)) > CRACK_REACH_RADIUS) {
      els.statusMsg.textContent = 'Move closer to tap and protect this crack!';
      return;
    }
    if (game.placedGear.some((g) => g.crackId === crack.id)) return;

    const gearKind = crack.type === 'Nut Crack' ? 'Nut' : 'Cam';
    if (gearKind === 'Nut' && game.nuts <= 0) { els.statusMsg.textContent = 'No Nuts left!'; return; }
    if (gearKind === 'Cam' && game.cams <= 0) { els.statusMsg.textContent = 'No Cams left!'; return; }

    placeProtection(gearKind, crack);
    if (game.draws > 0) clipQuickdraw();
    game.bonusPoints += 8;
    showCallout('CLEAN PRO! +8 Pts');
    vibrate([15, 25]);
  }

  function placeSmearOnRock(point) {
    const waist = getWaistPos3D();
    if (point.y > waist.y - 0.1) {
      els.statusMsg.textContent = 'Tap bare rock near or below your waist to place a Smear!';
      return;
    }
    const limbKey = (game.selectedLimb === 'lf' || game.selectedLimb === 'rf')
      ? game.selectedLimb
      : (point.x < waist.x ? 'lf' : 'rf');

    const rootX = waist.x + (limbKey === 'lf' ? -0.25 : 0.25);
    const rootY = waist.y - 0.35;
    if (Math.hypot(point.x - rootX, point.y - rootY) > MAX_LEG_REACH) {
      els.statusMsg.textContent = 'Too far to smear there!';
      return;
    }

    const targetVec = new THREE.Vector3(point.x, point.y, 0.22);
    game.limbAnims[limbKey] = {
      start: game.limbRender[limbKey].clone(),
      end: targetVec.clone(),
      t: 0,
      arcZ: 0.18
    };
    game.limbs[limbKey].copy(targetVec);
    game.footSmear[limbKey] = true;
    playGrabSfx();
    vibrate(10);
    showCallout('SMEAR!');
    els.statusMsg.textContent = `Smeared ${limbKey.toUpperCase()} on raw rock! Keep hips stacked.`;
    updateRope3D();
    updateHud();
  }

  function getNdcFromClient(clientX, clientY) {
    const rect = els.climbCanvas.getBoundingClientRect();
    return new THREE.Vector2(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1
    );
  }

  function findNearestReachableHold(point, maxRadius) {
    let best = null;
    let bestD = maxRadius;
    const waist = getWaistPos3D();
    for (const h of game.holds) {
      const d = Math.hypot(h.x - point.x, h.y - point.y);
      if (d <= bestD) {
        const reachD = Math.hypot(h.x - waist.x, h.y - waist.y);
        if (reachD <= MAX_DYNO_REACH) {
          bestD = d;
          best = h;
        }
      }
    }
    return best;
  }

  function handleCanvasPointerDown(clientX, clientY) {
    ensureAudio();
    if (!world3D || game.gameOver || game.whipper || game.paused || game.stage !== 'play') return;

    game.dragReach = { active: true, startX: clientX, startY: clientY, limbKey: null, previewTarget: null, moved: false };

    const ndc = getNdcFromClient(clientX, clientY);
    world3D.raycaster.setFromCamera(ndc, world3D.camera);
    const targets = [
      ...game.holds.map((h) => h.mesh),
      ...game.cracks.map((c) => c.mesh),
      ...game.cracks.map((c) => c.ringMesh)
    ];
    const hits = world3D.raycaster.intersectObjects(targets, false);
    if (hits.length > 0) {
      const obj = hits[0].object;
      if (obj.userData.crack) {
        game.dragReach.active = false;
        placeAndClipDirectCrack(obj.userData.crack);
        return;
      }
      const bestHold = obj.userData.hold;
      if (bestHold) {
        game.dragReach.active = false;
        const waist = getWaistPos3D();
        const dist = Math.hypot(bestHold.x - waist.x, bestHold.y - (waist.y + 0.25));
        if (bestHold.y > waist.y + 0.5 && dist > MAX_ARM_REACH && dist <= MAX_DYNO_REACH) {
          game.dynoHoldCharging = { hold: bestHold, startMs: performance.now() };
          els.statusMsg.textContent = 'Charging Dyno... release to launch!';
        } else {
          executeHoldMove(bestHold);
        }
        return;
      }
    }

    // Magnetic touch snap (0.55 world units) or prepare Drag-to-Reach / Raw Rock Smear
    const rockHits = world3D.raycaster.intersectObjects(game.cliffMeshes, false);
    if (rockHits.length > 0) {
      const pt = rockHits[0].point;
      const snappedHold = findNearestReachableHold(pt, 0.55);
      if (snappedHold) {
        game.dragReach.active = false;
        executeHoldMove(snappedHold);
        return;
      }
      const waist = getWaistPos3D();
      game.dragReach.limbKey = pt.y < waist.y - 0.1
        ? (pt.x < waist.x ? 'lf' : 'rf')
        : (pt.x < waist.x ? 'lh' : 'rh');
      game.dragReach.previewTarget = new THREE.Vector3(pt.x, pt.y, 0.26);
    }
  }

  function handleCanvasPointerMove(clientX, clientY) {
    if (!game.dragReach.active || !world3D || game.paused || game.gameOver) return;
    if (Math.hypot(clientX - game.dragReach.startX, clientY - game.dragReach.startY) > 10) {
      game.dragReach.moved = true;
    }
    const ndc = getNdcFromClient(clientX, clientY);
    world3D.raycaster.setFromCamera(ndc, world3D.camera);
    const rockHits = world3D.raycaster.intersectObjects(game.cliffMeshes, false);
    if (rockHits.length > 0) {
      const pt = rockHits[0].point;
      game.dragReach.previewTarget = new THREE.Vector3(pt.x, pt.y, 0.26);
    }
  }

  function handleCanvasPointerUp(clientX, clientY) {
    if (game.dynoHoldCharging) {
      const hold = game.dynoHoldCharging.hold;
      game.dynoHoldCharging = null;
      executeHoldMove(hold);
      return;
    }

    if (!game.dragReach.active) return;
    const dx = (clientX || game.dragReach.startX) - game.dragReach.startX;
    const wasMoved = game.dragReach.moved;
    game.dragReach.active = false;
    game.dragReach.previewTarget = null;

    // Horizontal swipe triggers Hip Twist
    if (wasMoved && Math.abs(dx) > 54) {
      setHipTwist(dx < 0 ? -1 : 1);
      return;
    }

    // Release on/near hold or bare rock for Smear
    if (world3D && clientX != null && clientY != null) {
      const ndc = getNdcFromClient(clientX, clientY);
      world3D.raycaster.setFromCamera(ndc, world3D.camera);
      const holdHits = world3D.raycaster.intersectObjects(game.holds.map((h) => h.mesh), false);
      if (holdHits.length > 0 && holdHits[0].object.userData.hold) {
        executeHoldMove(holdHits[0].object.userData.hold);
        return;
      }
      const rockHits = world3D.raycaster.intersectObjects(game.cliffMeshes, false);
      if (rockHits.length > 0) {
        const snappedHold = findNearestReachableHold(rockHits[0].point, 0.55);
        if (snappedHold) {
          executeHoldMove(snappedHold);
          return;
        }
        placeSmearOnRock(rockHits[0].point);
      }
    }
  }

  function placeProtection(gearKind, explicitCrack) {
    ensureAudio();
    if (!world3D || game.gameOver || game.whipper || game.paused) return;
    if (gearKind === 'Nut' && game.nuts <= 0) return;
    if (gearKind === 'Cam' && game.cams <= 0) return;

    const targetCrackType = gearKind === 'Nut' ? 'Nut Crack' : 'Cam Crack';
    const nearby = explicitCrack || findNearbyCrack(targetCrackType);
    if (!nearby) {
      els.statusMsg.textContent = `Move next to an open ${targetCrackType} first!`;
      updateHud();
      return;
    }

    if (gearKind === 'Nut') game.nuts -= 1;
    else game.cams -= 1;

    const gearGroup = new THREE.Group();
    gearGroup.position.set(nearby.x, nearby.y, 0.12);

    if (gearKind === 'Nut') {
      const wedge = new THREE.Mesh(
        new THREE.ConeGeometry(0.11, 0.2, 4),
        new THREE.MeshStandardMaterial({ color: 0xB83A24, metalness: 0.4, roughness: 0.4 })
      );
      wedge.rotation.z = Math.PI;
      gearGroup.add(wedge);
    } else {
      const camMat = new THREE.MeshStandardMaterial({ color: 0xD96B27, metalness: 0.45, roughness: 0.35 });
      for (const lx of [-0.07, 0.07]) {
        const lobe = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.06, 10), camMat);
        lobe.rotation.z = Math.PI / 2;
        lobe.position.set(lx, 0, 0);
        gearGroup.add(lobe);
      }
    }
    world3D.worldGroup.add(gearGroup);

    game.placedGear.push({
      id: `g-${Date.now()}-${game.placedGear.length}`,
      crackId: nearby.id,
      type: gearKind,
      x: nearby.x,
      y: nearby.y,
      clipped: false,
      group: gearGroup
    });

    playGearSfx();
    els.statusMsg.textContent = `Placed ${gearKind} in ${nearby.type}! Tap Clip Quickdraw.`;
    updateHud();
  }

  function clipQuickdraw() {
    ensureAudio();
    if (!world3D || game.gameOver || game.whipper || game.paused || game.draws <= 0) return;
    const unclipped = findNearbyUnclippedGear();
    if (!unclipped) {
      els.statusMsg.textContent = 'Move next to a placed Nut or Cam to clip a Quickdraw.';
      updateHud();
      return;
    }

    game.draws -= 1;
    unclipped.clipped = true;
    if (unclipped.y > game.lastClippedY) game.lastClippedY = unclipped.y;

    const drawStyle = getEquippedItem('quickdraws');
    const dogbone = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025, 0.025, 0.22, 8),
      new THREE.MeshStandardMaterial({ color: drawStyle.dogbone, roughness: 0.7 })
    );
    dogbone.position.set(0, -0.14, 0.06);
    const biner = new THREE.Mesh(
      new THREE.TorusGeometry(0.06, 0.018, 8, 12),
      new THREE.MeshStandardMaterial({ color: drawStyle.biner, metalness: 0.6, roughness: 0.3 })
    );
    biner.position.set(0, -0.25, 0.08);
    unclipped.group.add(dogbone, biner);

    playBinerClinkSfx();
    updateRope3D();
    els.statusMsg.textContent = `Clipped Quickdraw to ${unclipped.type}! Rope threaded.`;
    updateHud();
  }

  function shakeOutRest() {
    ensureAudio();
    if (game.gameOver || game.whipper || game.paused) return;
    const waist = getWaistPos3D();
    spawnChalkBurst3D(waist.x, waist.y + 0.2, waist.z + 0.1);
    playChalkSfx();
    game.stamina = Math.min(100, game.stamina + 28);
    els.statusMsg.textContent = 'Shook out & chalked up! (+28 stamina)';
    updateHud();
  }

  function stepLoop(nowMs) {
    if (!game.running || !world3D) return;
    if (game.paused) {
      game.lastFrameMs = nowMs;
      game.rafId = requestAnimationFrame(stepLoop);
      return;
    }

    const dt = game.lastFrameMs ? Math.min(0.1, (nowMs - game.lastFrameMs) / 1000) : 0.016;
    game.lastFrameMs = nowMs;

    // Living Canyon Vista animation (clouds & soaring hawks)
    for (const cloud of game.clouds) {
      cloud.position.x += dt * 0.35;
      if (cloud.position.x > 16) cloud.position.x = -16;
    }
    for (const h of game.hawks) {
      h.phase += dt * 0.45;
      h.mesh.position.x = Math.sin(h.phase) * 9;
      h.mesh.position.y = h.baseY + Math.sin(h.phase * 2) * 0.6;
    }

    for (const k of ['lh', 'rh', 'lf', 'rf']) {
      const anim = game.limbAnims[k];
      if (anim) {
        anim.t = Math.min(1, anim.t + dt * 5.2);
        game.limbRender[k].lerpVectors(anim.start, anim.end, anim.t);
        game.limbRender[k].z += Math.sin(anim.t * Math.PI) * anim.arcZ;
        if (anim.t >= 1) delete game.limbAnims[k];
      }
    }

    if (game.dynoAnim) {
      game.dynoAnim.t = Math.min(1, game.dynoAnim.t + dt * 3.8);
      if (game.dynoAnim.t >= 1) game.dynoAnim = null;
    }

    if (game.fovPunch > 0) game.fovPunch = Math.max(0, game.fovPunch - dt * 24);

    if (!game.gameOver && !game.whipper) {
      const drainMult = game.balanceState === 'Barn-Door!' ? 1.55 : 1.0;
      game.stamina = Math.max(0, game.stamina - dt * 1.3 * drainMult);
      const pct = Math.max(0, Math.min(100, Math.round(game.stamina)));
      els.staminaFill.style.width = `${pct}%`;
      els.staminaFill.classList.toggle('is-low', pct <= 30);

      // Subtle heartbeat SFX when pumped (< 35%)
      if (game.stamina < 35) {
        game.heartbeatTimer += dt;
        if (game.heartbeatTimer >= 0.85) {
          game.heartbeatTimer = 0;
          playHeartbeatSfx();
        }
      }

      // Smear slip check if leaning too far laterally off a smeared foot
      const waist = getWaistPos3D();
      for (const fk of ['lf', 'rf']) {
        if (game.footSmear[fk] && Math.abs(waist.x - game.limbs[fk].x) > 0.92) {
          game.footSmear[fk] = false;
          game.limbs[fk].y -= 0.35;
          game.limbRender[fk].y -= 0.35;
          game.stamina = Math.max(0, game.stamina - 8);
          playSmearSkitterSfx();
          els.statusMsg.textContent = `${fk.toUpperCase()} smear slipped! Keep hips over feet.`;
        }
      }

      if (game.stamina <= 0) triggerWhipper('Pumped out on the wall!');
    }

    // Slow-mo whipper camera with elastic rope bounce
    if (game.whipper) {
      game.whipper.velocity += 0.014;
      game.whipper.currentY -= game.whipper.velocity;
      updateRope3D();
      if (game.whipper.currentY <= game.whipper.targetY) {
        if (!game.whipper.bounced && game.lastClippedY > 1.0) {
          game.whipper.bounced = true;
          game.whipper.velocity = -0.14;
        } else {
          game.whipper.currentY = game.whipper.targetY;
          finishWhipper();
        }
      }
    }

    updateClimberPose3D(nowMs / 1000);

    const pos = world3D.chalkPoints.geometry.attributes.position;
    for (let i = 0; i < world3D.chalkData.length; i++) {
      const p = world3D.chalkData[i];
      if (p.life > 0) {
        p.life -= 0.03;
        pos.setXYZ(i, pos.getX(i) + p.vx, pos.getY(i) + p.vy, pos.getZ(i) + p.vz);
        if (p.life <= 0) pos.setXYZ(i, 0, -999, 0);
      }
    }
    pos.needsUpdate = true;

    try {
      const rect = els.climbCanvas.getBoundingClientRect();
      const w = Math.max(240, Math.round(rect.width || 360));
      const h = Math.max(220, Math.round(rect.height || 420));
      const desiredFov = 52 + game.fovPunch + (game.dynoHoldCharging ? 4 : 0);

      if (w !== world3D.lastW || h !== world3D.lastH) {
        world3D.lastW = w;
        world3D.lastH = h;
        world3D.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        world3D.renderer.setSize(w, h, false);
        world3D.camera.aspect = w / h;
        world3D.camera.fov = desiredFov;
        world3D.lastFov = desiredFov;
        world3D.camera.updateProjectionMatrix();
      } else if (Math.abs(desiredFov - world3D.lastFov) > 0.05) {
        world3D.camera.fov = desiredFov;
        world3D.lastFov = desiredFov;
        world3D.camera.updateProjectionMatrix();
      }

      const waist = getWaistPos3D();
      const activeY = game.whipper ? game.whipper.currentY : waist.y;
      const targetCamX = waist.x * 0.4;
      const targetCamY = Math.max(0.7, activeY - 1.25);
      world3D.camera.position.x += (targetCamX - world3D.camera.position.x) * 0.1;
      world3D.camera.position.y += (targetCamY - world3D.camera.position.y) * 0.1;
      world3D.camera.position.z = game.whipper ? 6.4 : 5.4;
      world3D.camera.lookAt(targetCamX, activeY + 0.15, 0);

      world3D.sun.position.set(5, activeY + 8, 8);
      world3D.sun.target.position.set(0, activeY, 0);

      world3D.renderer.render(world3D.scene, world3D.camera);
      game.rafId = requestAnimationFrame(stepLoop);
    } catch {
      game.running = false;
      els.statusMsg.textContent = '3D render error. Tap Pause -> Restart.';
    }
  }

  /* ---------------- Modal & Pause-Only Exit Wiring ---------------- */
  function startNewClimb() {
    ensureAudio();
    if (typeof THREE === 'undefined') {
      els.statusMsg.textContent = '3D engine loading... please retry.';
      return;
    }
    showStage('play');
    initWorld3D();
    game.running = true;
    game.lastFrameMs = 0;
    game.rafId = requestAnimationFrame(stepLoop);
  }

  function openGameModal() {
    els.modal.hidden = false;
    document.body.style.overflow = 'hidden';
    showStage('title');
  }

  function exitGameModal() {
    game.running = false;
    game.paused = false;
    if (game.rafId) {
      cancelAnimationFrame(game.rafId);
      game.rafId = null;
    }
    disposeTitle3D();
    disposeLocker3D();
    disposeWorld3D();
    if (sfx.windGain && sfx.ctx) sfx.windGain.gain.setValueAtTime(0, sfx.ctx.currentTime);
    els.pauseOverlay.hidden = true;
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
      for (const t of els.lockerCatTabs) t.classList.toggle('is-active', t === tab);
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
    if (sfx.windGain && sfx.ctx) sfx.windGain.gain.setValueAtTime(sfx.enabled ? 0.024 : 0, sfx.ctx.currentTime);
  });

  els.pauseSoundBtn.addEventListener('click', () => {
    sfx.enabled = !sfx.enabled;
    els.pauseSoundBtn.textContent = sfx.enabled ? 'Sound: On' : 'Sound: Off';
    if (sfx.windGain && sfx.ctx) sfx.windGain.gain.setValueAtTime(sfx.enabled ? 0.024 : 0, sfx.ctx.currentTime);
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
  els.retryBtn.addEventListener('click', startNewClimb);
  els.gameOverLockerBtn.addEventListener('click', () => showStage('locker'));

  for (const btn of els.limbBtns) {
    btn.addEventListener('click', () => {
      game.selectedLimb = btn.dataset.limb || 'auto';
      for (const b of els.limbBtns) b.classList.toggle('is-active', b === btn);
    });
  }

  els.twistLeftBtn.addEventListener('click', () => setHipTwist(-1));
  els.twistRightBtn.addEventListener('click', () => setHipTwist(1));

  els.placeNutBtn.addEventListener('click', () => placeProtection('Nut'));
  els.placeCamBtn.addEventListener('click', () => placeProtection('Cam'));
  els.clipDrawBtn.addEventListener('click', clipQuickdraw);
  els.shakeOutBtn.addEventListener('click', shakeOutRest);

  bindClimbCanvasEvents(els.climbCanvas);
})();
