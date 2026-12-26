(() => {
  'use strict';

  const PROFILE_KEY = 'oot_game_profile';
  const LEGACY_BEST_KEY = 'oot_climb_best_ft';
  const MAX_ARM_REACH = 1.95;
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

  const HOLD_TYPES = {
    Jug: { drain: 2.5, recover: 3.5, color: 0xD96B27, label: 'Jug' },
    Crimp: { drain: 10.5, recover: 0, color: 0xB83A24, label: 'Crimp' },
    Pinch: { drain: 8.5, recover: 0, color: 0xBF5617, label: 'Pinch' },
    Sloper: { drain: 12.5, recover: 0, color: 0xE8D2B5, label: 'Sloper' },
    Pocket: { drain: 7.5, recover: 0, color: 0x3A2218, label: 'Pocket' },
    Foothold: { drain: 1.5, recover: 1.2, color: 0xD6BA94, label: 'Foothold' }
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

    pauseOverlay: document.getElementById('climb-pause-overlay'),
    pauseResumeBtn: document.getElementById('pause-resume-btn'),
    pauseLockerBtn: document.getElementById('pause-locker-btn'),
    pauseRestartBtn: document.getElementById('pause-restart-btn'),
    pauseExitBtn: document.getElementById('pause-exit-btn')
  };

  if (!els.openBtn || !els.modal) return;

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
        const r = d[i];
        const g = d[i + 1];
        const b = d[i + 2];
        if (r > 212 && g > 195 && b > 170 && (r - b) < 55) {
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

  /* ---------------- 512x512 Procedural 3D Shirt Texture ---------------- */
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
      const cx = 256;
      const cy = 256;
      for (const ring of [
        { r: 230, c: PALETTE.orange },
        { r: 175, c: PALETTE.terracotta },
        { r: 120, c: PALETTE.yellow },
        { r: 75, c: PALETTE.orangeDark }
      ]) {
        ctx.beginPath();
        ctx.arc(cx, cy, ring.r, 0, Math.PI * 2);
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

    // Back-print logo centered on the back face (+Z UV region: center of texture)
    const lx = 256;
    const ly = 256;
    if (logo.kind === 'shark' && isolatedSharkCanvas) {
      ctx.drawImage(isolatedSharkCanvas, lx - 108, ly - 108, 216, 216);
    } else {
      ctx.save();
      ctx.fillStyle = logo.primary;
      ctx.strokeStyle = PALETTE.espresso;
      ctx.lineWidth = 8;
      if (logo.kind === 'compass') {
        ctx.beginPath();
        ctx.moveTo(lx, ly - 75);
        ctx.lineTo(lx + 34, ly);
        ctx.lineTo(lx, ly + 75);
        ctx.lineTo(lx - 34, ly);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (logo.kind === 'peaks') {
        ctx.beginPath();
        ctx.moveTo(lx - 80, ly + 55);
        ctx.lineTo(lx - 24, ly - 60);
        ctx.lineTo(lx + 14, ly + 10);
        ctx.lineTo(lx + 48, ly - 45);
        ctx.lineTo(lx + 80, ly + 55);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(lx, ly, 58, 0, Math.PI * 2);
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

  function createRockTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = PALETTE.canvas;
    ctx.fillRect(0, 0, 512, 512);

    for (let i = 0; i < 160; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(196, 129, 87, 0.14)' : 'rgba(58, 34, 24, 0.09)';
      ctx.fillRect(Math.random() * 512, Math.random() * 512, 16 + Math.random() * 44, 4 + Math.random() * 14);
    }
    ctx.strokeStyle = 'rgba(58, 34, 24, 0.15)';
    ctx.lineWidth = 2;
    for (let y = 32; y < 512; y += 64) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(170, y - 10, 340, y + 10, 512, y);
      ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  /* ---------------- 3D Sculpted Climber Rig ---------------- */
  function createClimberRig() {
    const group = new THREE.Group();

    const skinMat = new THREE.MeshStandardMaterial({ color: 0xD99B72, roughness: 0.7 });
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x26140D, roughness: 0.85 });
    const helmetMat = new THREE.MeshStandardMaterial({ color: 0xFAF0E1, roughness: 0.35 });
    const stripeMat = new THREE.MeshStandardMaterial({ color: 0xD96B27, roughness: 0.4 });
    const chalkMat = new THREE.MeshStandardMaterial({ color: 0xFAF0E1, roughness: 0.9 });

    const shirtMat = new THREE.MeshStandardMaterial({ map: createShirtTexture(), roughness: 0.8 });
    const sleeveMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(getEquippedItem('shirts').primary), roughness: 0.8 });
    const pantsMat = new THREE.MeshStandardMaterial({ color: getEquippedItem('pants').color, roughness: 0.85 });
    const harnessMat = new THREE.MeshStandardMaterial({ color: getEquippedItem('harnesses').primary, roughness: 0.6 });
    const shoeMat = new THREE.MeshStandardMaterial({ color: getEquippedItem('shoes').body, roughness: 0.75 });
    const shoeHeelMat = new THREE.MeshStandardMaterial({ color: getEquippedItem('shoes').heel, roughness: 0.5 });

    // Torso (3D fitted T-shirt box/cylinder rotated so back texture faces +Z camera)
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.72, 0.30), shirtMat);
    torso.castShadow = true;
    group.add(torso);

    // Harness waist belt & chalk bag
    const harnessBelt = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.14, 0.34), harnessMat);
    harnessBelt.position.set(0, -0.32, 0);
    harnessBelt.castShadow = true;
    group.add(harnessBelt);

    const chalkBag = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.07, 0.18, 12), new THREE.MeshStandardMaterial({ color: 0xE8D2B5, roughness: 0.9 }));
    chalkBag.position.set(0, -0.34, 0.21);
    chalkBag.castShadow = true;
    group.add(chalkBag);

    // Neck, Head, Sculpted Hair, Helmet
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.10, 0.14, 10), skinMat);
    neck.position.set(0, 0.42, 0);
    group.add(neck);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 14), skinMat);
    head.position.set(0, 0.58, 0);
    head.castShadow = true;
    group.add(head);

    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.19, 14, 12, 0, Math.PI * 2, 0.35, Math.PI * 0.65), hairMat);
    hair.position.set(0, 0.56, 0.02);
    group.add(hair);

    const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.20, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), helmetMat);
    helmet.position.set(0, 0.61, 0);
    helmet.castShadow = true;
    group.add(helmet);

    const helmetStripe = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.11, 0.36), stripeMat);
    helmetStripe.position.set(0, 0.75, 0);
    group.add(helmetStripe);

    // Limbs (Upper & Lower segments + Hand/Shoe)
    const makeArm = () => {
      const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.075, 1, 10), sleeveMat);
      const fore = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.055, 1, 10), skinMat);
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), chalkMat);
      upper.castShadow = fore.castShadow = hand.castShadow = true;
      return { upper, fore, hand };
    };

    const makeLeg = () => {
      const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.088, 1, 10), pantsMat);
      const calf = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.065, 1, 10), pantsMat);
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.10, 0.24), shoeMat);
      const heel = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.05, 0.08), shoeHeelMat);
      heel.position.set(0, -0.02, 0.09);
      foot.add(heel);
      thigh.castShadow = calf.castShadow = foot.castShadow = true;
      return { thigh, calf, foot };
    };

    const arms = { lh: makeArm(), rh: makeArm() };
    const legs = { lf: makeLeg(), rf: makeLeg() };

    const limbMeshes = new THREE.Group();
    for (const a of [arms.lh, arms.rh]) limbMeshes.add(a.upper, a.fore, a.hand);
    for (const l of [legs.lf, legs.rf]) limbMeshes.add(l.thigh, l.calf, l.foot);

    return {
      group,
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

    const joint = root.clone()
      .addScaledVector(dir, len1 * cosA)
      .addScaledVector(bendDir, len1 * sinA);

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

  /* ---------------- 3D Orbiting Gear Locker ---------------- */
  let locker3D = null;

  function initLockerPreview3D() {
    if (locker3D || typeof THREE === 'undefined') return;
    const canvas = els.lockerPreviewCanvas;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.shadowMap.enabled = true;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xF3E5D0);

    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 30);
    camera.position.set(0, 0.1, 3.6);

    scene.add(new THREE.HemisphereLight(0xFAF0E1, 0x8F2817, 0.85));
    const dir = new THREE.DirectionalLight(0xFFF3E0, 1.2);
    dir.position.set(2, 3, 4);
    scene.add(dir);

    const rig = createClimberRig();
    const container = new THREE.Group();
    container.add(rig.group);
    container.add(rig.limbMeshes);
    scene.add(container);

    // Pose climber in locker preview
    const lArm = solve3DIK(new THREE.Vector3(-0.28, 0.25, 0), new THREE.Vector3(-0.62, 0.65, 0.15), 0.52, 0.52, 0.9, -1);
    const rArm = solve3DIK(new THREE.Vector3(0.28, 0.25, 0), new THREE.Vector3(0.62, 0.55, 0.15), 0.52, 0.52, 0.9, 1);
    alignCylinder(rig.arms.lh.upper, new THREE.Vector3(-0.28, 0.25, 0), lArm.joint);
    alignCylinder(rig.arms.lh.fore, lArm.joint, lArm.end);
    rig.arms.lh.hand.position.copy(lArm.end);
    alignCylinder(rig.arms.rh.upper, new THREE.Vector3(0.28, 0.25, 0), rArm.joint);
    alignCylinder(rig.arms.rh.fore, rArm.joint, rArm.end);
    rig.arms.rh.hand.position.copy(rArm.end);

    const lLeg = solve3DIK(new THREE.Vector3(-0.16, -0.36, 0), new THREE.Vector3(-0.28, -1.15, 0.05), 0.52, 0.52, 0.9, -1);
    const rLeg = solve3DIK(new THREE.Vector3(0.16, -0.36, 0), new THREE.Vector3(0.28, -1.15, 0.05), 0.52, 0.52, 0.9, 1);
    alignCylinder(rig.legs.lf.thigh, new THREE.Vector3(-0.16, -0.36, 0), lLeg.joint);
    alignCylinder(rig.legs.lf.calf, lLeg.joint, lLeg.end);
    rig.legs.lf.foot.position.copy(lLeg.end);
    alignCylinder(rig.legs.rf.thigh, new THREE.Vector3(0.16, -0.36, 0), rLeg.joint);
    alignCylinder(rig.legs.rf.calf, rLeg.joint, rLeg.end);
    rig.legs.rf.foot.position.copy(rLeg.end);

    locker3D = { renderer, scene, camera, rig, container, rafId: null };
  }

  function renderLockerLoop() {
    if (!locker3D || game.stage !== 'locker' || els.modal.hidden) {
      if (locker3D && locker3D.rafId) {
        cancelAnimationFrame(locker3D.rafId);
        locker3D.rafId = null;
      }
      return;
    }
    const rect = els.lockerPreviewCanvas.getBoundingClientRect();
    const w = Math.max(160, Math.round(rect.width || 220));
    const h = Math.max(140, Math.round(rect.height || 195));
    locker3D.renderer.setSize(w, h, false);
    locker3D.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    locker3D.camera.aspect = w / h;
    locker3D.camera.updateProjectionMatrix();

    locker3D.container.rotation.y += 0.015;
    locker3D.renderer.render(locker3D.scene, locker3D.camera);
    locker3D.rafId = requestAnimationFrame(renderLockerLoop);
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
    lockerCategory: 'shirts',
    running: false,
    paused: false,
    rafId: null,
    lastFrameMs: 0,
    heightFt: 0,
    runPointsAwarded: false,
    stamina: 100,
    selectedLimb: 'auto',
    nuts: 5,
    cams: 5,
    draws: 8,
    maxGenY: 0,
    holds: [],
    cracks: [],
    placedGear: [],
    lastClippedY: 0,
    whipper: null,
    gameOver: false,
    limbs: {
      lh: new THREE.Vector3(-0.65, 2.2, 0.25),
      rh: new THREE.Vector3(0.65, 2.3, 0.25),
      lf: new THREE.Vector3(-0.45, 0.7, 0.2),
      rf: new THREE.Vector3(0.45, 0.7, 0.2)
    }
  };

  let world3D = null;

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

  function refreshActiveClimberTextures() {
    if (locker3D) applyEquippedToRig(locker3D.rig);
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

  /* ---------------- 3D Play World Initialization ---------------- */
  function initWorld3D() {
    if (!world3D) {
      const renderer = new THREE.WebGLRenderer({ canvas: els.climbCanvas, antialias: true });
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.06;
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.outputEncoding = THREE.sRGBEncoding;

      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0xE8D2B5);
      scene.fog = new THREE.FogExp2(0xE8D2B5, 0.018);

      const camera = new THREE.PerspectiveCamera(52, 1, 0.1, 140);

      scene.add(new THREE.HemisphereLight(0xFAF0E1, 0x8F2817, 0.78));
      const sun = new THREE.DirectionalLight(0xFFF3E0, 1.3);
      sun.position.set(5, 10, 8);
      sun.castShadow = true;
      sun.shadow.mapSize.set(1024, 1024);
      scene.add(sun);
      scene.add(sun.target);

      const rim = new THREE.DirectionalLight(0xD96B27, 0.55);
      rim.position.set(-6, 4, 5);
      scene.add(rim);

      // Valley floor & distant 3D mountain ridges
      const valley = new THREE.Mesh(
        new THREE.PlaneGeometry(120, 120),
        new THREE.MeshStandardMaterial({ color: 0xD6BA94, roughness: 0.95 })
      );
      valley.rotation.x = -Math.PI / 2;
      valley.receiveShadow = true;
      scene.add(valley);

      const ridgeMat = new THREE.MeshStandardMaterial({ color: 0xB88B64, roughness: 0.92 });
      for (const [rx, rz, rw, rh] of [[-14, -18, 10, 16], [15, -20, 11, 18], [-22, -8, 9, 14], [22, -10, 9, 15]]) {
        const ridge = new THREE.Mesh(new THREE.ConeGeometry(rw, rh, 6), ridgeMat);
        ridge.position.set(rx, rh * 0.45, rz);
        scene.add(ridge);
      }

      const rockMat = new THREE.MeshStandardMaterial({ map: createRockTexture(), roughness: 0.92 });
      const worldGroup = new THREE.Group();
      scene.add(worldGroup);

      const rig = createClimberRig();
      scene.add(rig.group);
      scene.add(rig.limbMeshes);

      // Chalk dust particle system
      const pCount = 48;
      const pPos = new Float32Array(pCount * 3);
      const pGeo = new THREE.BufferGeometry();
      pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
      const pMat = new THREE.PointsMaterial({ color: 0xFAF0E1, size: 0.14, transparent: true, opacity: 0.85 });
      const chalkPoints = new THREE.Points(pGeo, pMat);
      scene.add(chalkPoints);

      world3D = {
        renderer,
        scene,
        camera,
        sun,
        rockMat,
        worldGroup,
        rig,
        ropeMesh: null,
        chalkPoints,
        chalkData: Array.from({ length: pCount }, () => ({ life: 0, vx: 0, vy: 0, vz: 0 })),
        raycaster: new THREE.Raycaster()
      };
    }

    // Clear previous run meshes
    while (world3D.worldGroup.children.length > 0) {
      const child = world3D.worldGroup.children[0];
      world3D.worldGroup.remove(child);
    }
    if (world3D.ropeMesh) {
      world3D.scene.remove(world3D.ropeMesh);
      world3D.ropeMesh.geometry.dispose();
      world3D.ropeMesh = null;
    }
    applyEquippedToRig(world3D.rig);

    game.heightFt = 0;
    game.runPointsAwarded = false;
    game.stamina = 100;
    game.nuts = 5;
    game.cams = 5;
    game.draws = 8;
    game.maxGenY = 0;
    game.holds = [];
    game.cracks = [];
    game.placedGear = [];
    game.lastClippedY = 0;
    game.whipper = null;
    game.gameOver = false;
    game.paused = false;

    const startHolds = [
      { id: 'h-lf', x: -0.45, y: 0.7, type: 'Foothold' },
      { id: 'h-rf', x: 0.45, y: 0.7, type: 'Foothold' },
      { id: 'h-lh', x: -0.62, y: 2.15, type: 'Jug' },
      { id: 'h-rh', x: 0.62, y: 2.25, type: 'Jug' }
    ];
    for (const h of startHolds) addHold3D(h.id, h.x, h.y, h.type);

    game.limbs.lf.set(-0.45, 0.7, 0.22);
    game.limbs.rf.set(0.45, 0.7, 0.22);
    game.limbs.lh.set(-0.62, 2.15, 0.24);
    game.limbs.rh.set(0.62, 2.25, 0.24);

    generateCliff3DUpTo(26);
    els.gameOverOverlay.hidden = true;
    els.pauseOverlay.hidden = true;
    els.statusMsg.textContent = 'Tap 3D holds to climb! Move next to a crack to place Nuts/Cams.';
    updateHud();
    updateClimberPose3D();
    updateRope3D();
  }

  function addHold3D(id, x, y, type) {
    const info = HOLD_TYPES[type] || HOLD_TYPES.Jug;
    let geo;
    if (type === 'Jug') geo = new THREE.BoxGeometry(0.42, 0.22, 0.34);
    else if (type === 'Crimp') geo = new THREE.BoxGeometry(0.36, 0.09, 0.20);
    else if (type === 'Pinch') geo = new THREE.BoxGeometry(0.18, 0.38, 0.26);
    else if (type === 'Sloper') geo = new THREE.SphereGeometry(0.20, 12, 10);
    else if (type === 'Pocket') geo = new THREE.TorusGeometry(0.14, 0.06, 8, 14);
    else geo = new THREE.BoxGeometry(0.26, 0.12, 0.22);

    const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: info.color, roughness: 0.72 }));
    mesh.position.set(x, y, 0.14);
    mesh.castShadow = true;
    mesh.receiveShadow = true;

    const holdData = { id, x, y, type, mesh };
    mesh.userData.hold = holdData;
    world3D.worldGroup.add(mesh);
    game.holds.push(holdData);
  }

  function generateCliff3DUpTo(targetY) {
    const holdKeys = Object.keys(HOLD_TYPES);
    let y = game.maxGenY;

    while (y < targetY) {
      // Displaced 3D sandstone cliff chunk (height 8m)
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

      // Holds & Cracks in this 8m chunk
      for (let hy = Math.max(2.9, y + 0.8); hy < y + 8; hy += 0.95) {
        const count = 2 + Math.floor(Math.random() * 2);
        for (let i = 0; i < count; i++) {
          const hx = (Math.random() * 4.4) - 2.2;
          const jy = hy + (Math.random() * 0.36 - 0.18);
          const type = holdKeys[Math.floor(Math.random() * holdKeys.length)];
          addHold3D(`h-${game.holds.length}`, hx, jy, type);
        }

        if (Math.random() < 0.55) {
          const crackType = Math.random() < 0.5 ? 'Nut Crack' : 'Cam Crack';
          const cx = (Math.random() * 3.8) - 1.9;
          const crackMesh = new THREE.Mesh(
            new THREE.BoxGeometry(crackType === 'Cam Crack' ? 0.14 : 0.08, 0.85, 0.12),
            new THREE.MeshStandardMaterial({ color: 0x26140D, roughness: 0.95 })
          );
          crackMesh.position.set(cx, hy + 0.25, 0.04);

          const ringMesh = new THREE.Mesh(
            new THREE.RingGeometry(0.24, 0.30, 18),
            new THREE.MeshBasicMaterial({ color: 0xEAB308, side: THREE.DoubleSide, visible: false })
          );
          ringMesh.position.set(cx, hy + 0.25, 0.12);

          world3D.worldGroup.add(crackMesh, ringMesh);
          game.cracks.push({
            id: `c-${game.cracks.length}`,
            x: cx,
            y: hy + 0.25,
            type: crackType,
            ringMesh
          });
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

  function updateClimberPose3D() {
    if (!world3D) return;
    const rig = world3D.rig;
    const waist = getWaistPos3D();
    const activeY = game.whipper ? game.whipper.currentY : waist.y;
    const dy = activeY - waist.y;

    rig.group.position.set(waist.x, activeY, waist.z);

    const lhT = game.limbs.lh.clone().add(new THREE.Vector3(0, dy, 0));
    const rhT = game.limbs.rh.clone().add(new THREE.Vector3(0, dy, 0));
    const lfT = game.limbs.lf.clone().add(new THREE.Vector3(0, dy, 0));
    const rfT = game.limbs.rf.clone().add(new THREE.Vector3(0, dy, 0));

    const lSh = new THREE.Vector3(waist.x - 0.28, activeY + 0.25, waist.z);
    const rSh = new THREE.Vector3(waist.x + 0.28, activeY + 0.25, waist.z);
    const lHip = new THREE.Vector3(waist.x - 0.16, activeY - 0.36, waist.z);
    const rHip = new THREE.Vector3(waist.x + 0.16, activeY - 0.36, waist.z);

    const lArm = solve3DIK(lSh, lhT, 0.52, 0.52, 1, -1);
    const rArm = solve3DIK(rSh, rhT, 0.52, 0.52, 1, 1);
    alignCylinder(rig.arms.lh.upper, lSh, lArm.joint);
    alignCylinder(rig.arms.lh.fore, lArm.joint, lArm.end);
    rig.arms.lh.hand.position.copy(lArm.end);
    alignCylinder(rig.arms.rh.upper, rSh, rArm.joint);
    alignCylinder(rig.arms.rh.fore, rArm.joint, rArm.end);
    rig.arms.rh.hand.position.copy(rArm.end);

    const lLeg = solve3DIK(lHip, lfT, 0.55, 0.55, 1, -1);
    const rLeg = solve3DIK(rHip, rfT, 0.55, 0.55, 1, 1);
    alignCylinder(rig.legs.lf.thigh, lHip, lLeg.joint);
    alignCylinder(rig.legs.lf.calf, lLeg.joint, lLeg.end);
    rig.legs.lf.foot.position.copy(lLeg.end);
    alignCylinder(rig.legs.rf.thigh, rHip, rLeg.joint);
    alignCylinder(rig.legs.rf.calf, rLeg.joint, rLeg.end);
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
    for (const g of clipped) {
      pts.push(new THREE.Vector3(g.x, g.y - 0.22, 0.28));
    }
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

    // Highlight reachable cracks in 3D
    const waist = getWaistPos3D();
    for (const c of game.cracks) {
      const inReach = Math.hypot(c.x - waist.x, c.y - (waist.y + 0.3)) <= CRACK_REACH_RADIUS;
      const alreadyPro = game.placedGear.some((g) => g.crackId === c.id);
      c.ringMesh.material.visible = inReach && !alreadyPro;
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
    updateHeaderStats();

    const runoutFt = Math.max(0, Math.round((waist.y - game.lastClippedY) * 3.28));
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
    const waist = getWaistPos3D();
    const runout = Math.max(0, waist.y - game.lastClippedY);
    const fallTargetY = game.lastClippedY > 1.0 ? game.lastClippedY - runout : 0.4;

    game.whipper = {
      currentY: waist.y,
      targetY: Math.max(0.4, fallTargetY),
      velocity: 0,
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
      els.gameOverSummary.textContent = `Decked from ${game.heightFt} ft! Earned +${earned} Pts (Total: ${profile.points} Pts).`;
      els.gameOverOverlay.hidden = false;
      els.statusMsg.textContent = 'Decked! Climb again or visit the Gear Locker.';
      return;
    }

    const catchY = w.targetY;
    game.limbs.lf.set(-0.4, Math.max(0.5, catchY - 0.8), 0.22);
    game.limbs.rf.set(0.4, Math.max(0.5, catchY - 0.8), 0.22);
    game.limbs.lh.set(-0.55, catchY + 0.7, 0.24);
    game.limbs.rh.set(0.55, catchY + 0.7, 0.24);
    game.stamina = 65;
    els.statusMsg.textContent = 'Gear held! Caught the whipper on your last clipped piece.';
    updateClimberPose3D();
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

  function handleCanvasTap(clientX, clientY) {
    if (!world3D || game.gameOver || game.whipper || game.paused || game.stage !== 'play') return;

    const rect = els.climbCanvas.getBoundingClientRect();
    const ndc = new THREE.Vector2(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1
    );

    world3D.raycaster.setFromCamera(ndc, world3D.camera);
    const holdMeshes = game.holds.map((h) => h.mesh);
    const hits = world3D.raycaster.intersectObjects(holdMeshes, false);
    if (hits.length === 0) return;

    const bestHold = hits[0].object.userData.hold;
    if (!bestHold) return;

    const limbKey = pickLimbForHold(bestHold);
    const waist = getWaistPos3D();
    const isFoot = limbKey === 'lf' || limbKey === 'rf';
    const rootX = waist.x + (limbKey === 'lf' || limbKey === 'lh' ? -0.25 : 0.25);
    const rootY = isFoot ? waist.y - 0.35 : waist.y + 0.25;
    const maxLimbReach = isFoot ? MAX_LEG_REACH : MAX_ARM_REACH;

    if (Math.hypot(bestHold.x - rootX, bestHold.y - rootY) > maxLimbReach) {
      els.statusMsg.textContent = 'Too far to reach! Move your feet or opposite hand closer first.';
      return;
    }

    game.limbs[limbKey].set(bestHold.x, bestHold.y, 0.24);
    spawnChalkBurst3D(bestHold.x, bestHold.y, 0.28);

    const info = HOLD_TYPES[bestHold.type] || HOLD_TYPES.Jug;
    game.stamina = Math.max(0, Math.min(100, game.stamina - info.drain + info.recover));

    if (bestHold.y + 14 > game.maxGenY) {
      generateCliff3DUpTo(bestHold.y + 18);
    }

    els.statusMsg.textContent = `Moved ${limbKey.toUpperCase()} to ${info.label}.`;
    updateClimberPose3D();
    updateRope3D();
    updateHud();

    if (game.stamina <= 0) {
      triggerWhipper('Pumped out on the wall!');
    }
  }

  function placeProtection(gearKind) {
    if (!world3D || game.gameOver || game.whipper || game.paused) return;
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

    els.statusMsg.textContent = `Placed ${gearKind} in ${nearby.type}! Tap Clip Quickdraw.`;
    updateHud();
  }

  function clipQuickdraw() {
    if (!world3D || game.gameOver || game.whipper || game.paused || game.draws <= 0) return;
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

    const drawStyle = getEquippedItem('quickdraws');
    const dogbone = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, 0.22, 0.05),
      new THREE.MeshStandardMaterial({ color: drawStyle.dogbone, roughness: 0.7 })
    );
    dogbone.position.set(0, -0.14, 0.06);
    const biner = new THREE.Mesh(
      new THREE.TorusGeometry(0.06, 0.018, 8, 12),
      new THREE.MeshStandardMaterial({ color: drawStyle.biner, metalness: 0.6, roughness: 0.3 })
    );
    biner.position.set(0, -0.25, 0.08);
    unclipped.group.add(dogbone, biner);

    updateRope3D();
    els.statusMsg.textContent = `Clipped Quickdraw to ${unclipped.type}! Rope threaded.`;
    updateHud();
  }

  function shakeOutRest() {
    if (game.gameOver || game.whipper || game.paused) return;
    const waist = getWaistPos3D();
    spawnChalkBurst3D(waist.x, waist.y + 0.2, waist.z + 0.1);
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
      game.whipper.velocity += 0.025;
      game.whipper.currentY -= game.whipper.velocity;
      updateClimberPose3D();
      updateRope3D();
      if (game.whipper.currentY <= game.whipper.targetY) {
        game.whipper.currentY = game.whipper.targetY;
        finishWhipper();
      }
    }

    // Update chalk particles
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

    // Resize WebGLRenderer & smooth 3D camera tracking
    const rect = els.climbCanvas.getBoundingClientRect();
    const w = Math.max(240, Math.round(rect.width || 360));
    const h = Math.max(220, Math.round(rect.height || 420));
    world3D.renderer.setSize(w, h, false);
    world3D.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    world3D.camera.aspect = w / h;
    world3D.camera.updateProjectionMatrix();

    const waist = getWaistPos3D();
    const activeY = game.whipper ? game.whipper.currentY : waist.y;
    const targetCamX = waist.x * 0.4;
    const targetCamY = Math.max(1.8, activeY - 0.85);
    world3D.camera.position.x += (targetCamX - world3D.camera.position.x) * 0.1;
    world3D.camera.position.y += (targetCamY - world3D.camera.position.y) * 0.1;
    world3D.camera.position.z = 5.4;
    world3D.camera.lookAt(targetCamX, activeY + 0.9, 0);

    world3D.sun.position.set(5, activeY + 8, 8);
    world3D.sun.target.position.set(0, activeY, 0);

    world3D.renderer.render(world3D.scene, world3D.camera);
    game.rafId = requestAnimationFrame(stepLoop);
  }

  /* ---------------- Modal & Pause-Only Exit Wiring ---------------- */
  function startNewClimb() {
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
})();
