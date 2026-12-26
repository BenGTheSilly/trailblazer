(() => {
  'use strict';

  const FAVORITES_KEY = 'trailblazer_favorites';
  const TICKS_KEY = 'trailblazer_ticks';
  const CUSTOM_CRAGS_KEY = 'trailblazer_custom_crags';
  const CUSTOM_CLIMBS_KEY = 'trailblazer_custom_climbs';
  const OOT_SELECTED_PARISH_KEY = 'oot_selected_parish';
  const OOT_CUSTOM_PARISHES_KEY = 'oot_custom_parishes';
  const OOT_MEMORIZED_PRAYERS_KEY = 'oot_memorized_prayers';
  const OOT_HUB_COLLAPSED_KEY = 'oot_hub_collapsed';
  const PHOTO_DB_NAME = 'trailblazer_photos';
  const PHOTO_STORE_NAME = 'photos';
  const DATA_URL = './data/pa_crags.json';
  const ORDERED_REGIONS = [
    'Northwest PA',
    'Western PA',
    'Central PA',
    'South Central PA',
    'Eastern PA',
    'Lehigh Valley'
  ];

  const climbsCache = new Map();

  const state = {
    baseCrags: [],
    crags: [],
    customCrags: loadStoredJson(CUSTOM_CRAGS_KEY, []),
    customClimbs: loadStoredJson(CUSTOM_CLIMBS_KEY, {}),
    favorites: loadStoredSet(FAVORITES_KEY),
    ticks: loadStoredSet(TICKS_KEY),
    saintsCalendar: {},
    baseParishes: [],
    customParishes: loadStoredJson(OOT_CUSTOM_PARISHES_KEY, []),
    selectedParishId: localStorage.getItem(OOT_SELECTED_PARISH_KEY) || 'st-titus-titusville',
    parishSearch: '',
    prayers: [],
    prayerIndex: 0,
    prayerPracticeMode: false,
    memorizedPrayers: loadStoredSet(OOT_MEMORIZED_PRAYERS_KEY),
    hubCollapsed: localStorage.getItem(OOT_HUB_COLLAPSED_KEY) === 'true',
    discipline: 'All',
    region: 'all',
    search: '',
    favoritesOnly: false,
    activeCragId: null,
    activeRoute: null,
    topoLayer: 'opentopo',
    climbSearch: '',
    climbDiscipline: 'All',
    deferredPrompt: null,
    lastFocusedElement: null
  };

  let topoMap = null;
  let topoTileLayer = null;
  let topoMarkersLayer = null;

  const els = {
    searchInput: document.getElementById('search-input'),
    clearSearchBtn: document.getElementById('clear-search-btn'),
    regionSelect: document.getElementById('region-select'),
    regionTabs: document.getElementById('region-tabs'),
    favoritesFilterBtn: document.getElementById('favorites-filter-btn'),
    favoritesCount: document.getElementById('favorites-count'),
    tabButtons: Array.from(document.querySelectorAll('.tab-btn')),
    countAll: document.getElementById('count-all'),
    countTrad: document.getElementById('count-trad'),
    countSport: document.getElementById('count-sport'),
    countBouldering: document.getElementById('count-bouldering'),
    resultsSummary: document.getElementById('results-summary'),
    resetFiltersBtn: document.getElementById('reset-filters-btn'),
    statusState: document.getElementById('status-state'),
    cragGrid: document.getElementById('crag-grid'),
    offlineBadge: document.getElementById('offline-badge'),

    cragModal: document.getElementById('crag-modal'),
    closeCragModal: document.getElementById('close-crag-modal'),
    modalRegion: document.getElementById('modal-region'),
    modalCragName: document.getElementById('modal-crag-name'),
    deleteCustomCragBtn: document.getElementById('delete-custom-crag-btn'),
    modalFavBtn: document.getElementById('modal-fav-btn'),
    modalDisciplines: document.getElementById('modal-disciplines'),
    modalGrades: document.getElementById('modal-grades'),
    modalRoutes: document.getElementById('modal-routes'),
    modalRock: document.getElementById('modal-rock'),
    modalCoords: document.getElementById('modal-coords'),
    modalDescription: document.getElementById('modal-description'),
    churchHeading: document.getElementById('church-card-heading'),
    churchAddress: document.getElementById('modal-church-address'),
    churchDistance: document.getElementById('modal-church-distance'),
    churchTime: document.getElementById('modal-church-time'),
    churchDirections: document.getElementById('modal-church-directions'),
    openChurchMaps: document.getElementById('open-church-maps'),
    openCragMaps: document.getElementById('open-crag-maps'),
    climbsSummaryPill: document.getElementById('climbs-summary-pill'),
    addRouteBtn: document.getElementById('add-route-btn'),
    climbSearchInput: document.getElementById('climb-search-input'),
    climbDisciplineButtons: Array.from(document.querySelectorAll('.mini-tab-btn')),
    climbsContainer: document.getElementById('climbs-container'),

    routeModal: document.getElementById('route-modal'),
    routeBackBtn: document.getElementById('route-back-btn'),
    closeRouteModal: document.getElementById('close-route-modal'),
    routeSubareaLabel: document.getElementById('route-subarea-label'),
    routeModalName: document.getElementById('route-modal-name'),
    deleteCustomRouteBtn: document.getElementById('delete-custom-route-btn'),
    routeModalTick: document.getElementById('route-modal-tick'),
    routeModalBadges: document.getElementById('route-modal-badges'),
    routeNotesBox: document.getElementById('route-notes-box'),
    routePrecisionBadge: document.getElementById('route-precision-badge'),
    routeCoordsText: document.getElementById('route-coords-text'),
    copyGpsBtn: document.getElementById('copy-gps-btn'),
    routeOpenMaps: document.getElementById('route-open-maps'),
    routeOpenCaltopo: document.getElementById('route-open-caltopo'),
    whereCrag: document.getElementById('where-crag'),
    whereRegion: document.getElementById('where-region'),
    whereWall: document.getElementById('where-wall'),
    whereGps: document.getElementById('where-gps'),
    whereChurchSummary: document.getElementById('where-church-summary'),
    whereDirections: document.getElementById('where-directions'),
    topoLayerButtons: Array.from(document.querySelectorAll('[data-topo-layer]')),
    routeTopoMap: document.getElementById('route-topo-map'),
    topoOfflineNotice: document.getElementById('topo-offline-notice'),
    cragPhotosWrap: document.getElementById('crag-photos-wrap'),
    cragPhotosGrid: document.getElementById('crag-photos-grid'),
    fieldPhotoInput: document.getElementById('field-photo-input'),
    fieldPhotosGrid: document.getElementById('field-photos-grid'),
    fieldPhotosEmpty: document.getElementById('field-photos-empty'),
    findPhotosGoogle: document.getElementById('find-photos-google'),
    findPhotosMp: document.getElementById('find-photos-mp'),

    photoLightbox: document.getElementById('photo-lightbox'),
    closeLightbox: document.getElementById('close-lightbox'),
    lightboxImg: document.getElementById('lightbox-img'),
    lightboxCaption: document.getElementById('lightbox-caption'),

    installHelpBtn: document.getElementById('install-help-btn'),
    installModal: document.getElementById('install-modal'),
    closeInstallModal: document.getElementById('close-install-modal'),
    nativeInstallWrap: document.getElementById('native-install-wrap'),
    nativeInstallBtn: document.getElementById('native-install-btn'),
    qrModeButtons: Array.from(document.querySelectorAll('[data-qr-mode]')),
    qrSvgWrap: document.getElementById('qr-svg-wrap'),
    qrUrlText: document.getElementById('qr-url-text'),
    exportCustomBtn: document.getElementById('export-custom-btn'),
    importCustomInput: document.getElementById('import-custom-input'),
    importStatusMsg: document.getElementById('import-status-msg'),

    addCragBtn: document.getElementById('add-crag-btn'),
    addCragModal: document.getElementById('add-crag-modal'),
    closeAddCragModal: document.getElementById('close-add-crag-modal'),
    cancelAddCragBtn: document.getElementById('cancel-add-crag-btn'),
    addCragForm: document.getElementById('add-crag-form'),
    cragNameInput: document.getElementById('crag-name-input'),
    cragRegionInput: document.getElementById('crag-region-input'),
    cragRockInput: document.getElementById('crag-rock-input'),
    cragGradesInput: document.getElementById('crag-grades-input'),
    cragDescInput: document.getElementById('crag-desc-input'),
    cragUseGpsBtn: document.getElementById('crag-use-gps-btn'),
    cragLatInput: document.getElementById('crag-lat-input'),
    cragLngInput: document.getElementById('crag-lng-input'),
    cragChurchNameInput: document.getElementById('crag-church-name-input'),
    cragChurchAddrInput: document.getElementById('crag-church-addr-input'),
    cragChurchDistInput: document.getElementById('crag-church-dist-input'),
    cragChurchTimeInput: document.getElementById('crag-church-time-input'),
    cragChurchDirInput: document.getElementById('crag-church-dir-input'),
    cragPhotosInput: document.getElementById('crag-photos-input'),

    addRouteModal: document.getElementById('add-route-modal'),
    closeAddRouteModal: document.getElementById('close-add-route-modal'),
    cancelAddRouteBtn: document.getElementById('cancel-add-route-btn'),
    addRouteCragLabel: document.getElementById('add-route-crag-label'),
    addRouteForm: document.getElementById('add-route-form'),
    routeSubareaSelect: document.getElementById('route-subarea-select'),
    newSubareaFields: document.getElementById('new-subarea-fields'),
    newSubareaNameInput: document.getElementById('new-subarea-name-input'),
    newSubareaTypeInput: document.getElementById('new-subarea-type-input'),
    routeNameInput: document.getElementById('route-name-input'),
    routeDisciplineInput: document.getElementById('route-discipline-input'),
    routeGradeInput: document.getElementById('route-grade-input'),
    routePitchesInput: document.getElementById('route-pitches-input'),
    routeUseGpsBtn: document.getElementById('route-use-gps-btn'),
    routeLatInput: document.getElementById('route-lat-input'),
    routeLngInput: document.getElementById('route-lng-input'),
    routeNotesInput: document.getElementById('route-notes-input'),
    routePhotosInput: document.getElementById('route-photos-input'),

    hubToggleBtn: document.getElementById('hub-toggle-btn'),
    hubBody: document.getElementById('hub-body'),
    saintDatePill: document.getElementById('saint-date-pill'),
    saintName: document.getElementById('saint-name'),
    saintRank: document.getElementById('saint-rank'),
    saintPatronage: document.getElementById('saint-patronage'),
    saintQuote: document.getElementById('saint-quote'),
    parishSearchInput: document.getElementById('parish-search-input'),
    parishSelect: document.getElementById('parish-select'),
    parishScheduleBody: document.getElementById('parish-schedule-body'),
    addParishBtn: document.getElementById('add-parish-btn'),
    holydayWeekPill: document.getElementById('holyday-week-pill'),
    holydaysList: document.getElementById('holydays-list'),
    prayerCategoryPill: document.getElementById('prayer-category-pill'),
    prayerTitle: document.getElementById('prayer-title'),
    prayerText: document.getElementById('prayer-text'),
    prayerPracticeBtn: document.getElementById('prayer-practice-btn'),
    prayerMemorizedCheckbox: document.getElementById('prayer-memorized-checkbox'),
    nextPrayerBtn: document.getElementById('next-prayer-btn'),

    customParishModal: document.getElementById('custom-parish-modal'),
    closeCustomParishModal: document.getElementById('close-custom-parish-modal'),
    cancelCustomParishBtn: document.getElementById('cancel-custom-parish-btn'),
    customParishForm: document.getElementById('custom-parish-form'),
    parishNameInput: document.getElementById('parish-name-input'),
    parishCityInput: document.getElementById('parish-city-input'),
    parishDioceseInput: document.getElementById('parish-diocese-input'),
    parishAddressInput: document.getElementById('parish-address-input'),
    parishVigilInput: document.getElementById('parish-vigil-input'),
    parishSundayInput: document.getElementById('parish-sunday-input'),
    parishWeekdayInput: document.getElementById('parish-weekday-input'),
    parishConfessionInput: document.getElementById('parish-confession-input')
  };

  function loadStoredJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveStoredJson(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage quota or private-mode errors.
    }
  }

  function loadStoredSet(key) {
    try {
      const raw = localStorage.getItem(key);
      const parsed = raw ? JSON.parse(raw) : [];
      return new Set(Array.isArray(parsed) ? parsed : []);
    } catch {
      return new Set();
    }
  }

  function saveStoredSet(key, set) {
    try {
      localStorage.setItem(key, JSON.stringify([...set]));
    } catch {
      // Ignore storage quota or private-mode errors.
    }
  }

  function buildMapsUrl(coords, fallbackQuery) {
    if (coords && Number.isFinite(coords.lat) && Number.isFinite(coords.lng)) {
      return `https://www.google.com/maps/search/?api=1&query=${coords.lat},${coords.lng}`;
    }
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fallbackQuery || '')}`;
  }

  function formatCoords(coords) {
    if (!coords || !Number.isFinite(coords.lat) || !Number.isFinite(coords.lng)) {
      return 'N/A';
    }
    return `${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)}`;
  }

  function formatRouteCount(crag) {
    if (crag.routeCountNote && String(crag.routeCountNote).trim()) {
      return String(crag.routeCountNote).trim();
    }
    if (Number.isFinite(crag.routeCount) && crag.routeCount > 0) {
      return `${crag.routeCount} routes`;
    }
    return 'Varies';
  }

  function getOrderedRegions() {
    const present = new Set(state.crags.map((c) => c.region).filter(Boolean));
    const ordered = ORDERED_REGIONS.filter((r) => present.has(r) || r === 'Northwest PA');
    const extras = [...present].filter((r) => !ORDERED_REGIONS.includes(r)).sort();
    return [...ordered, ...extras];
  }

  function createDisciplineBadge(discipline) {
    const span = document.createElement('span');
    span.className = `discipline-badge discipline-badge--${discipline.toLowerCase()}`;
    span.textContent = discipline;
    return span;
  }

  function createStarSvg(size) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('width', String(size));
    svg.setAttribute('height', String(size));
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');

    const poly = document.createElementNS(ns, 'polygon');
    poly.setAttribute('points', '12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2');
    svg.appendChild(poly);
    return svg;
  }

  function matchesSearchAndFav(crag) {
    if (state.favoritesOnly && !state.favorites.has(crag.id)) {
      return false;
    }

    if (state.search) {
      const q = state.search.toLowerCase();
      const church = crag.closestCatholicChurch || {};
      const haystack = [
        crag.name,
        crag.rockType,
        crag.region,
        church.name,
        church.address
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      if (!haystack.includes(q)) {
        return false;
      }
    }

    return true;
  }

  function matchesBaseFilters(crag) {
    if (!matchesSearchAndFav(crag)) {
      return false;
    }

    if (state.region !== 'all' && crag.region !== state.region) {
      return false;
    }

    return true;
  }

  function getFilteredCrags() {
    const base = state.crags.filter(matchesBaseFilters);

    const counts = {
      All: base.length,
      Trad: 0,
      Sport: 0,
      Bouldering: 0
    };

    for (const crag of base) {
      const disciplines = Array.isArray(crag.disciplines) ? crag.disciplines : [];
      if (disciplines.includes('Trad')) counts.Trad += 1;
      if (disciplines.includes('Sport')) counts.Sport += 1;
      if (disciplines.includes('Bouldering')) counts.Bouldering += 1;
    }

    const visible = state.discipline === 'All'
      ? base
      : base.filter((crag) => Array.isArray(crag.disciplines) && crag.disciplines.includes(state.discipline));

    const regionBase = state.crags.filter((crag) => {
      if (!matchesSearchAndFav(crag)) return false;
      if (state.discipline !== 'All') {
        return Array.isArray(crag.disciplines) && crag.disciplines.includes(state.discipline);
      }
      return true;
    });

    const regionCounts = { all: regionBase.length };
    for (const crag of regionBase) {
      if (crag.region) {
        regionCounts[crag.region] = (regionCounts[crag.region] || 0) + 1;
      }
    }

    return { visible, counts, regionCounts };
  }

  function populateRegions() {
    const regions = getOrderedRegions();
    els.regionSelect.innerHTML = '';

    const defaultOpt = document.createElement('option');
    defaultOpt.value = 'all';
    defaultOpt.textContent = 'All Regions';
    els.regionSelect.appendChild(defaultOpt);

    for (const region of regions) {
      const opt = document.createElement('option');
      opt.value = region;
      opt.textContent = region;
      els.regionSelect.appendChild(opt);
    }
  }

  function renderRegionTabs(regionCounts) {
    const regions = getOrderedRegions();
    els.regionTabs.innerHTML = '';

    const items = [
      { value: 'all', label: 'All Regions', count: regionCounts.all || 0 },
      ...regions.map((r) => ({ value: r, label: r, count: regionCounts[r] || 0 }))
    ];

    for (const item of items) {
      const btn = document.createElement('button');
      btn.type = 'button';
      const isActive = state.region === item.value;
      btn.className = `region-tab-btn${isActive ? ' is-active' : ''}`;
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', String(isActive));
      btn.dataset.region = item.value;

      const labelSpan = document.createElement('span');
      labelSpan.textContent = item.label;

      const countSpan = document.createElement('span');
      countSpan.className = 'region-tab-count';
      countSpan.textContent = String(item.count);

      btn.appendChild(labelSpan);
      btn.appendChild(countSpan);

      btn.addEventListener('click', () => {
        state.region = item.value;
        els.regionSelect.value = item.value;
        render();
      });

      els.regionTabs.appendChild(btn);
    }
  }

  function toggleFavorite(cragId) {
    if (!cragId) return;
    if (state.favorites.has(cragId)) {
      state.favorites.delete(cragId);
    } else {
      state.favorites.add(cragId);
    }
    saveStoredSet(FAVORITES_KEY, state.favorites);
    render();

    if (state.activeCragId === cragId) {
      syncModalFavoriteButton(cragId);
    }
  }

  function syncModalFavoriteButton(cragId) {
    const isFav = state.favorites.has(cragId);
    els.modalFavBtn.classList.toggle('is-favorited', isFav);
    els.modalFavBtn.setAttribute('aria-pressed', String(isFav));
    els.modalFavBtn.setAttribute('aria-label', isFav ? 'Remove from favorites' : 'Save to favorites');
  }

  function renderStatus(title, message, showRetry) {
    els.statusState.innerHTML = '';
    els.statusState.hidden = false;

    const h2 = document.createElement('h2');
    h2.textContent = title;
    const p = document.createElement('p');
    p.textContent = message;

    els.statusState.appendChild(h2);
    els.statusState.appendChild(p);

    if (showRetry) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn btn-primary';
      btn.textContent = 'Retry Loading Crags';
      btn.addEventListener('click', fetchCrags);
      els.statusState.appendChild(btn);
    }
  }

  function render() {
    els.favoritesCount.textContent = String(state.favorites.size);
    els.favoritesFilterBtn.classList.toggle('is-active', state.favoritesOnly);
    els.favoritesFilterBtn.setAttribute('aria-pressed', String(state.favoritesOnly));
    els.clearSearchBtn.hidden = state.search.length === 0;

    const { visible, counts, regionCounts } = getFilteredCrags();

    els.countAll.textContent = String(counts.All);
    els.countTrad.textContent = String(counts.Trad);
    els.countSport.textContent = String(counts.Sport);
    els.countBouldering.textContent = String(counts.Bouldering);

    renderRegionTabs(regionCounts);

    const hasActiveFilter =
      state.discipline !== 'All' ||
      state.region !== 'all' ||
      state.search.length > 0 ||
      state.favoritesOnly;

    els.resetFiltersBtn.hidden = !hasActiveFilter;

    if (state.crags.length > 0) {
      const totalRoutes = visible.reduce(
        (sum, crag) => sum + (Number.isFinite(crag.routeCount) ? crag.routeCount : 0),
        0
      );
      els.resultsSummary.textContent =
        `Showing ${visible.length} of ${state.crags.length} PA crags \u2022 ${totalRoutes.toLocaleString()} routes & problems`;
    }

    els.cragGrid.innerHTML = '';

    if (state.crags.length === 0) {
      return;
    }

    if (visible.length === 0) {
      renderStatus(
        'No matching crags',
        'Try clearing your search or switching discipline and region filters.',
        false
      );
      return;
    }

    els.statusState.hidden = true;

    const fragment = document.createDocumentFragment();

    for (const crag of visible) {
      const isFav = state.favorites.has(crag.id);
      const church = crag.closestCatholicChurch || {};

      const card = document.createElement('article');
      card.className = 'crag-card';
      card.tabIndex = 0;
      card.setAttribute('role', 'button');
      card.setAttribute('aria-label', `View details for ${crag.name}`);

      const top = document.createElement('div');
      top.className = 'card-top';

      const titleGroup = document.createElement('div');
      titleGroup.className = 'card-title-group';

      const regionPill = document.createElement('div');
      regionPill.className = 'region-pill';
      regionPill.textContent = crag.region || 'Pennsylvania';

      const title = document.createElement('h2');
      title.className = 'card-title';
      title.textContent = crag.name;

      titleGroup.appendChild(regionPill);
      titleGroup.appendChild(title);

      const favBtn = document.createElement('button');
      favBtn.type = 'button';
      favBtn.className = `fav-btn${isFav ? ' is-favorited' : ''}`;
      favBtn.setAttribute('aria-pressed', String(isFav));
      favBtn.setAttribute('aria-label', isFav ? `Remove ${crag.name} from favorites` : `Save ${crag.name} to favorites`);
      favBtn.appendChild(createStarSvg(19));
      favBtn.addEventListener('click', (event) => {
        event.stopPropagation();
        toggleFavorite(crag.id);
      });

      top.appendChild(titleGroup);
      top.appendChild(favBtn);
      card.appendChild(top);

      const badges = document.createElement('div');
      badges.className = 'badge-row';
      for (const disc of crag.disciplines || []) {
        badges.appendChild(createDisciplineBadge(disc));
      }
      const routePill = document.createElement('span');
      routePill.className = 'route-count-pill';
      routePill.textContent = formatRouteCount(crag);
      badges.appendChild(routePill);
      card.appendChild(badges);

      const meta = document.createElement('div');
      meta.className = 'card-meta';
      const gradeSpan = document.createElement('span');
      gradeSpan.textContent = `Grades: ${crag.gradeRange || 'Varies'}`;
      const rockSpan = document.createElement('span');
      rockSpan.textContent = `Rock: ${crag.rockType || 'Mixed'}`;
      meta.appendChild(gradeSpan);
      meta.appendChild(rockSpan);
      card.appendChild(meta);

      const desc = document.createElement('p');
      desc.className = 'card-description';
      desc.textContent = crag.description || '';
      card.appendChild(desc);

      const churchStrip = document.createElement('div');
      churchStrip.className = 'card-church-strip';

      const churchLabel = document.createElement('span');
      churchLabel.className = 'card-church-label';
      churchLabel.textContent = 'Closest Catholic Church Baseline';

      const churchName = document.createElement('span');
      churchName.className = 'card-church-name';
      churchName.textContent = church.name || 'Parish info unavailable';

      const churchMeta = document.createElement('div');
      churchMeta.className = 'card-church-meta';
      const distText = document.createElement('span');
      const miles = church.distanceMiles != null ? `${church.distanceMiles} mi` : '';
      const mins = church.driveTimeMinutes != null ? `~${church.driveTimeMinutes} min` : '';
      distText.textContent = [miles, mins].filter(Boolean).join(' \u2022 ');

      const cta = document.createElement('span');
      cta.className = 'card-cta';
      cta.textContent = 'Directions & Maps \u2192';

      churchMeta.appendChild(distText);
      churchMeta.appendChild(cta);

      churchStrip.appendChild(churchLabel);
      churchStrip.appendChild(churchName);
      churchStrip.appendChild(churchMeta);
      card.appendChild(churchStrip);

      card.addEventListener('click', () => openCragModal(crag.id));
      card.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          openCragModal(crag.id);
        }
      });

      fragment.appendChild(card);
    }

    els.cragGrid.appendChild(fragment);
  }

  function makeClimbTickKey(cragId, subAreaName, climb) {
    return `${cragId}::${subAreaName || ''}::${climb.name || ''}::${climb.grade || ''}`;
  }

  function toggleClimbTick(tickKey) {
    if (state.ticks.has(tickKey)) {
      state.ticks.delete(tickKey);
    } else {
      state.ticks.add(tickKey);
    }
    saveStoredSet(TICKS_KEY, state.ticks);
  }

  function renderClimbsStatus(message) {
    els.climbsContainer.innerHTML = '';
    const p = document.createElement('p');
    p.className = 'climbs-status';
    p.textContent = message;
    els.climbsContainer.appendChild(p);
  }

  function getMergedClimbsData(cragId, baseData) {
    const baseSubAreas = baseData && Array.isArray(baseData.subAreas)
      ? baseData.subAreas.map((sa) => ({ ...sa, climbs: Array.isArray(sa.climbs) ? [...sa.climbs] : [] }))
      : [];

    const customEntry = state.customClimbs[cragId];
    if (!customEntry || !Array.isArray(customEntry.subAreas)) {
      return { cragId, subAreas: baseSubAreas };
    }

    for (const csa of customEntry.subAreas) {
      const existing = baseSubAreas.find(
        (sa) => sa.name && csa.name && sa.name.toLowerCase() === csa.name.toLowerCase()
      );
      const customClimbs = Array.isArray(csa.climbs) ? csa.climbs : [];
      if (existing) {
        existing.climbs.push(...customClimbs);
      } else {
        baseSubAreas.push({
          name: csa.name || 'Custom Wall',
          type: csa.type || 'Cliff / Wall',
          coords: csa.coords || undefined,
          climbs: [...customClimbs]
        });
      }
    }

    return { cragId, subAreas: baseSubAreas };
  }

  function rebuildMergedCrags() {
    const combined = [...state.baseCrags, ...state.customCrags];
    state.crags = combined.map((crag) => {
      const customEntry = state.customClimbs[crag.id];
      if (!customEntry || !Array.isArray(customEntry.subAreas)) {
        return crag;
      }
      let extraCount = 0;
      const extraDisciplines = new Set(Array.isArray(crag.disciplines) ? crag.disciplines : []);
      for (const sa of customEntry.subAreas) {
        const climbs = Array.isArray(sa.climbs) ? sa.climbs : [];
        extraCount += climbs.length;
        for (const c of climbs) {
          if (c.discipline) extraDisciplines.add(c.discipline);
        }
      }
      if (extraCount === 0) return crag;
      const baseCount = Number.isFinite(crag.routeCount) ? crag.routeCount : 0;
      const total = baseCount + extraCount;
      return {
        ...crag,
        disciplines: [...extraDisciplines],
        routeCount: total,
        routeCountNote: `${total} routes/problems`
      };
    });
  }

  function renderCragClimbs(cragId) {
    const crag = state.crags.find((c) => c.id === cragId);
    const data = getMergedClimbsData(cragId, climbsCache.get(cragId));
    if (!data || !Array.isArray(data.subAreas) || data.subAreas.length === 0) {
      els.climbsSummaryPill.hidden = true;
      renderClimbsStatus('Detailed wall & route guide is not yet available for this crag.');
      return;
    }

    const q = state.climbSearch.toLowerCase();
    const discFilter = state.climbDiscipline;

    let totalClimbs = 0;
    let totalTicked = 0;
    const filteredSubAreas = [];

    for (const subArea of data.subAreas) {
      const allClimbs = Array.isArray(subArea.climbs) ? subArea.climbs : [];
      const subAreaNameMatches = q && (subArea.name || '').toLowerCase().includes(q);

      const matchingClimbs = [];
      for (const climb of allClimbs) {
        totalClimbs += 1;
        const tickKey = makeClimbTickKey(cragId, subArea.name, climb);
        if (state.ticks.has(tickKey)) {
          totalTicked += 1;
        }

        if (discFilter !== 'All' && climb.discipline !== discFilter) {
          continue;
        }

        if (q && !subAreaNameMatches) {
          const climbText = `${climb.name || ''} ${climb.grade || ''}`.toLowerCase();
          if (!climbText.includes(q)) {
            continue;
          }
        }

        matchingClimbs.push(climb);
      }

      if (matchingClimbs.length > 0) {
        filteredSubAreas.push({
          name: subArea.name,
          type: subArea.type,
          climbs: matchingClimbs
        });
      }
    }

    els.climbsSummaryPill.textContent = `${totalClimbs} climbs \u2022 ${totalTicked} ticked`;
    els.climbsSummaryPill.hidden = false;

    if (filteredSubAreas.length === 0) {
      renderClimbsStatus('No walls or climbs match your current filter.');
      return;
    }

    els.climbsContainer.innerHTML = '';
    const fragment = document.createDocumentFragment();

    filteredSubAreas.forEach((subArea, index) => {
      const details = document.createElement('details');
      details.className = 'subarea-accordion';
      if (index === 0 || q.length > 0 || discFilter !== 'All') {
        details.open = true;
      }

      const summary = document.createElement('summary');
      summary.className = 'subarea-summary';

      const left = document.createElement('div');
      left.className = 'subarea-summary-left';

      const chevron = document.createElement('span');
      chevron.className = 'subarea-chevron';
      chevron.textContent = '\u25B6';
      chevron.setAttribute('aria-hidden', 'true');

      const nameSpan = document.createElement('span');
      nameSpan.textContent = subArea.name || 'Sub-area';

      left.appendChild(chevron);
      left.appendChild(nameSpan);

      if (subArea.type) {
        const typeBadge = document.createElement('span');
        typeBadge.className = 'subarea-type-badge';
        typeBadge.textContent = subArea.type;
        left.appendChild(typeBadge);
      }

      const areaCoords = (subArea.coords && Number.isFinite(subArea.coords.lat) && Number.isFinite(subArea.coords.lng))
        ? subArea.coords
        : (crag ? crag.cragCoords : null);
      if (areaCoords && Number.isFinite(areaCoords.lat) && Number.isFinite(areaCoords.lng)) {
        const gpsSpan = document.createElement('span');
        gpsSpan.className = 'subarea-gps';
        gpsSpan.textContent = formatCoords(areaCoords);
        left.appendChild(gpsSpan);
      }

      const countSpan = document.createElement('span');
      countSpan.className = 'subarea-count';
      countSpan.textContent = `${subArea.climbs.length} ${subArea.climbs.length === 1 ? 'climb' : 'climbs'}`;

      summary.appendChild(left);
      summary.appendChild(countSpan);
      details.appendChild(summary);

      const ul = document.createElement('ul');
      ul.className = 'climb-list';

      for (const climb of subArea.climbs) {
        const tickKey = makeClimbTickKey(cragId, subArea.name, climb);
        const isTicked = state.ticks.has(tickKey);

        const li = document.createElement('li');
        li.className = `climb-row${isTicked ? ' is-ticked' : ''}`;
        li.tabIndex = 0;
        li.setAttribute('role', 'button');
        li.setAttribute('aria-label', `Open route details and topo map for ${climb.name}`);

        const label = document.createElement('label');
        label.className = 'climb-tick-label';
        label.addEventListener('click', (event) => {
          event.stopPropagation();
        });

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.className = 'climb-tick-checkbox';
        checkbox.checked = isTicked;
        checkbox.setAttribute('aria-label', `Mark ${climb.name} as ticked/sent`);
        checkbox.addEventListener('click', (event) => {
          event.stopPropagation();
        });
        checkbox.addEventListener('change', () => {
          toggleClimbTick(tickKey);
          li.classList.toggle('is-ticked', checkbox.checked);
          const tickedNow = Array.from(els.climbsContainer.querySelectorAll('.climb-tick-checkbox:checked')).length;
          if (!q && discFilter === 'All') {
            els.climbsSummaryPill.textContent = `${totalClimbs} climbs \u2022 ${tickedNow} ticked`;
          } else {
            renderCragClimbs(cragId);
          }
        });

        li.addEventListener('click', () => openRouteModal(cragId, subArea, climb));
        li.addEventListener('keydown', (event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            openRouteModal(cragId, subArea, climb);
          }
        });

        const climbName = document.createElement('span');
        climbName.className = 'climb-name';
        climbName.textContent = climb.name || 'Unnamed climb';

        label.appendChild(checkbox);
        label.appendChild(climbName);

        const pills = document.createElement('div');
        pills.className = 'climb-meta-pills';

        if (climb.grade) {
          const gradePill = document.createElement('span');
          gradePill.className = 'grade-pill';
          gradePill.textContent = climb.grade;
          pills.appendChild(gradePill);
        }

        if (climb.discipline) {
          pills.appendChild(createDisciplineBadge(climb.discipline));
        }

        if (Number.isFinite(climb.pitches) && climb.pitches > 1) {
          const pitchesPill = document.createElement('span');
          pitchesPill.className = 'pitches-pill';
          pitchesPill.textContent = `${climb.pitches}p`;
          pills.appendChild(pitchesPill);
        }

        const topoPill = document.createElement('span');
        topoPill.className = 'topo-gps-pill';
        topoPill.textContent = 'Topo / GPS';
        pills.appendChild(topoPill);

        li.appendChild(label);
        li.appendChild(pills);
        ul.appendChild(li);
      }

      details.appendChild(ul);
      fragment.appendChild(details);
    });

    els.climbsContainer.appendChild(fragment);
  }

  async function loadCragClimbs(cragId) {
    if (climbsCache.has(cragId)) {
      renderCragClimbs(cragId);
      return;
    }

    els.climbsSummaryPill.hidden = true;
    renderClimbsStatus('Loading walls, boulders, and routes...');

    try {
      const response = await fetch(`./data/climbs/${encodeURIComponent(cragId)}.json`);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const data = await response.json();
      climbsCache.set(cragId, data);
    } catch {
      climbsCache.set(cragId, null);
    }

    if (state.activeCragId === cragId) {
      renderCragClimbs(cragId);
    }
  }

  function openCragModal(cragId) {
    const crag = state.crags.find((c) => c.id === cragId);
    if (!crag) return;

    state.activeCragId = crag.id;
    state.climbSearch = '';
    state.climbDiscipline = 'All';
    els.climbSearchInput.value = '';
    for (const btn of els.climbDisciplineButtons) {
      const active = btn.dataset.climbDiscipline === 'All';
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    }
    state.lastFocusedElement = document.activeElement;

    const church = crag.closestCatholicChurch || {};

    els.modalRegion.textContent = crag.region || 'Pennsylvania';
    els.modalCragName.textContent = crag.name;
    els.deleteCustomCragBtn.hidden = !crag.isCustom;
    syncModalFavoriteButton(crag.id);

    els.modalDisciplines.innerHTML = '';
    for (const disc of crag.disciplines || []) {
      els.modalDisciplines.appendChild(createDisciplineBadge(disc));
    }

    els.modalGrades.textContent = crag.gradeRange || 'Varies';
    els.modalRoutes.textContent = formatRouteCount(crag);
    els.modalRock.textContent = crag.rockType || 'Mixed';
    els.modalCoords.textContent = formatCoords(crag.cragCoords);
    els.modalDescription.textContent = crag.description || '';

    els.churchHeading.textContent = church.name || 'Catholic Church Baseline';
    els.churchAddress.textContent = church.address || 'Address unavailable';

    const miles = church.distanceMiles != null ? `${church.distanceMiles} miles from crag` : 'Distance N/A';
    const mins = church.driveTimeMinutes != null ? `~${church.driveTimeMinutes} min drive` : 'Drive time N/A';
    els.churchDistance.textContent = miles;
    els.churchTime.textContent = mins;
    els.churchDirections.textContent = church.baselineDirections || 'Baseline directions unavailable.';

    els.openChurchMaps.href = buildMapsUrl(church.churchCoords, `${church.name || ''} ${church.address || ''}`);
    els.openCragMaps.href = buildMapsUrl(crag.cragCoords, `${crag.name}, Pennsylvania`);

    loadCragClimbs(crag.id);

    els.cragModal.hidden = false;
    document.body.style.overflow = 'hidden';
    els.closeCragModal.focus();
  }

  function closeModal(modalEl) {
    if (!modalEl || modalEl.hidden) return;
    modalEl.hidden = true;
    if (modalEl === els.cragModal) {
      state.activeCragId = null;
    }
    if (modalEl === els.routeModal) {
      state.activeRoute = null;
    }
    const climbGameEl = document.getElementById('climb-game-modal');
    if (
      els.cragModal.hidden &&
      els.installModal.hidden &&
      els.routeModal.hidden &&
      els.photoLightbox.hidden &&
      els.addCragModal.hidden &&
      els.addRouteModal.hidden &&
      els.customParishModal.hidden &&
      (!climbGameEl || climbGameEl.hidden)
    ) {
      document.body.style.overflow = '';
    }
    if (modalEl === els.cragModal && state.lastFocusedElement && typeof state.lastFocusedElement.focus === 'function') {
      state.lastFocusedElement.focus();
    }
  }

  /* IndexedDB for Offline Field Photos */
  function openPhotoDb() {
    return new Promise((resolve, reject) => {
      if (!('indexedDB' in window)) {
        reject(new Error('IndexedDB unavailable'));
        return;
      }
      const req = indexedDB.open(PHOTO_DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(PHOTO_STORE_NAME)) {
          const store = db.createObjectStore(PHOTO_STORE_NAME, { keyPath: 'id', autoIncrement: true });
          store.createIndex('routeKey', 'routeKey', { unique: false });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function saveFieldPhoto(routeKey, file) {
    const db = await openPhotoDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(PHOTO_STORE_NAME, 'readwrite');
      const store = tx.objectStore(PHOTO_STORE_NAME);
      store.add({
        routeKey,
        name: file.name || 'Field Photo',
        createdAt: Date.now(),
        blob: file
      });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  async function getFieldPhotos(routeKey) {
    const db = await openPhotoDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(PHOTO_STORE_NAME, 'readonly');
      const index = tx.objectStore(PHOTO_STORE_NAME).index('routeKey');
      const req = index.getAll(routeKey);
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
  }

  async function deleteFieldPhoto(id) {
    const db = await openPhotoDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(PHOTO_STORE_NAME, 'readwrite');
      tx.objectStore(PHOTO_STORE_NAME).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  function openLightbox(src, caption) {
    els.lightboxImg.src = src;
    els.lightboxImg.alt = caption || 'Rock photo';
    els.lightboxCaption.textContent = caption || '';
    els.photoLightbox.hidden = false;
    els.closeLightbox.focus();
  }

  function renderCragPhotos(crag) {
    const photos = Array.isArray(crag.photos) ? crag.photos : [];
    els.cragPhotosGrid.innerHTML = '';
    if (photos.length === 0) {
      els.cragPhotosWrap.hidden = true;
      return;
    }
    els.cragPhotosWrap.hidden = false;
    for (const photo of photos) {
      if (!photo || !photo.url) continue;
      const card = document.createElement('div');
      card.className = 'photo-card';

      const img = document.createElement('img');
      img.className = 'photo-thumb';
      img.src = photo.url;
      img.alt = photo.caption || crag.name;
      img.loading = 'lazy';
      img.addEventListener('click', () => {
        const cap = [photo.caption, photo.credit].filter(Boolean).join(' \u2014 ');
        openLightbox(photo.url, cap);
      });

      const cap = document.createElement('div');
      cap.className = 'photo-caption';
      cap.textContent = photo.caption || photo.credit || 'Verified photo';

      card.appendChild(img);
      card.appendChild(cap);
      els.cragPhotosGrid.appendChild(card);
    }
  }

  async function renderFieldPhotos(routeKey, cragId) {
    els.fieldPhotosGrid.innerHTML = '';
    try {
      const routePhotos = await getFieldPhotos(routeKey);
      const cragPhotos = cragId ? await getFieldPhotos(`crag:${cragId}`) : [];
      const photos = [...routePhotos, ...cragPhotos];
      els.fieldPhotosEmpty.hidden = photos.length > 0;
      for (const item of photos) {
        const url = URL.createObjectURL(item.blob);
        const card = document.createElement('div');
        card.className = 'photo-card';

        const img = document.createElement('img');
        img.className = 'photo-thumb';
        img.src = url;
        img.alt = item.name || 'Field photo';
        img.addEventListener('click', () => openLightbox(url, item.name || 'My Field Photo'));

        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'photo-delete-btn';
        delBtn.setAttribute('aria-label', 'Delete field photo');
        delBtn.textContent = '\u00D7';
        delBtn.addEventListener('click', async () => {
          await deleteFieldPhoto(item.id);
          renderFieldPhotos(routeKey, cragId);
        });

        const cap = document.createElement('div');
        cap.className = 'photo-caption';
        cap.textContent = item.name || 'Field Photo';

        card.appendChild(img);
        card.appendChild(delBtn);
        card.appendChild(cap);
        els.fieldPhotosGrid.appendChild(card);
      }
    } catch {
      els.fieldPhotosEmpty.hidden = false;
    }
  }

  function getTopoTileConfig(layerKey) {
    if (layerKey === 'usgs') {
      return {
        url: 'https://basemap.nationalmap.gov/arcgis/rest/services/USGSTopo/MapServer/tile/{z}/{y}/{x}',
        attribution: 'USGS The National Map'
      };
    }
    if (layerKey === 'osm') {
      return {
        url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
        attribution: '&copy; OpenStreetMap contributors'
      };
    }
    return {
      url: 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',
      attribution: '&copy; OpenTopoMap (CC-BY-SA)'
    };
  }

  function setTopoLayer(layerKey) {
    state.topoLayer = layerKey;
    for (const btn of els.topoLayerButtons) {
      btn.classList.toggle('is-active', btn.dataset.topoLayer === layerKey);
    }
    if (!topoMap || typeof L === 'undefined') return;

    if (topoTileLayer) {
      topoMap.removeLayer(topoTileLayer);
    }
    const cfg = getTopoTileConfig(layerKey);
    topoTileLayer = L.tileLayer(cfg.url, { maxZoom: 17, attribution: cfg.attribution });
    topoTileLayer.on('tileerror', () => {
      els.topoOfflineNotice.hidden = false;
    });
    topoTileLayer.addTo(topoMap);
  }

  function computeDistanceAndBearing(fromCoords, toCoords) {
    if (!fromCoords || !toCoords || !Number.isFinite(fromCoords.lat) || !Number.isFinite(toCoords.lat)) {
      return null;
    }
    const toRad = (deg) => (deg * Math.PI) / 180;
    const toDeg = (rad) => (rad * 180) / Math.PI;
    const R = 3958.8; // Earth radius in miles
    const dLat = toRad(toCoords.lat - fromCoords.lat);
    const dLng = toRad(toCoords.lng - fromCoords.lng);
    const lat1 = toRad(fromCoords.lat);
    const lat2 = toRad(toCoords.lat);

    const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
    const miles = 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    const y = Math.sin(dLng) * Math.cos(lat2);
    const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLng);
    const bearingDeg = (toDeg(Math.atan2(y, x)) + 360) % 360;
    const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    const cardinal = dirs[Math.round(bearingDeg / 45) % 8];

    return { miles: miles.toFixed(1), bearingDeg: Math.round(bearingDeg), cardinal };
  }

  function renderRouteTopoMap(routeCoords, churchCoords, routeLabel, churchLabel) {
    const bearingInfo = computeDistanceAndBearing(churchCoords, routeCoords);
    const offlineBase = 'Topo map tiles require an internet connection.';
    const bearingText = bearingInfo
      ? ` Straight-line from church: ${bearingInfo.miles} mi ${bearingInfo.cardinal} (${bearingInfo.bearingDeg}\u00B0).`
      : '';
    els.topoOfflineNotice.textContent = `${offlineBase}${bearingText} Saved GPS coordinates and church directions remain available.`;
    els.topoOfflineNotice.hidden = navigator.onLine;

    if (typeof L === 'undefined' || !routeCoords || !Number.isFinite(routeCoords.lat) || !Number.isFinite(routeCoords.lng)) {
      els.topoOfflineNotice.hidden = false;
      return;
    }

    if (!topoMap) {
      topoMap = L.map(els.routeTopoMap, { zoomControl: true });
      topoMarkersLayer = L.layerGroup().addTo(topoMap);
    } else {
      topoMarkersLayer.clearLayers();
    }

    setTopoLayer(state.topoLayer);

    const routeLatLng = [routeCoords.lat, routeCoords.lng];
    const routeMarker = L.circleMarker(routeLatLng, {
      radius: 9,
      color: '#3A2218',
      weight: 2,
      fillColor: '#B83A24',
      fillOpacity: 0.95
    }).bindPopup(`<strong>${routeLabel}</strong>`);
    routeMarker.addTo(topoMarkersLayer);

    let bounds = null;
    if (churchCoords && Number.isFinite(churchCoords.lat) && Number.isFinite(churchCoords.lng)) {
      const churchLatLng = [churchCoords.lat, churchCoords.lng];
      const churchMarker = L.circleMarker(churchLatLng, {
        radius: 8,
        color: '#3A2218',
        weight: 2,
        fillColor: '#D96B27',
        fillOpacity: 0.95
      }).bindPopup(`<strong>${churchLabel}</strong>`);
      churchMarker.addTo(topoMarkersLayer);

      L.polyline([churchLatLng, routeLatLng], {
        color: '#8F2817',
        weight: 2.5,
        dashArray: '6, 6',
        opacity: 0.85
      }).addTo(topoMarkersLayer);

      bounds = L.latLngBounds([routeLatLng, churchLatLng]).pad(0.25);
    }

    const applyMapView = () => {
      if (!topoMap) return;
      topoMap.invalidateSize();
      if (bounds) {
        topoMap.fitBounds(bounds);
      } else {
        topoMap.setView(routeLatLng, 15);
      }
    };

    applyMapView();
    routeMarker.openPopup();

    setTimeout(() => {
      applyMapView();
      routeMarker.openPopup();
    }, 180);
  }

  function openRouteModal(cragId, subArea, climb) {
    const crag = state.crags.find((c) => c.id === cragId);
    if (!crag) return;

    const tickKey = makeClimbTickKey(cragId, subArea.name, climb);
    state.activeRoute = { cragId, subArea, climb, tickKey };

    const hasClimbCoords = climb && climb.coords && Number.isFinite(climb.coords.lat) && Number.isFinite(climb.coords.lng);
    const hasWallCoords = subArea && subArea.coords && Number.isFinite(subArea.coords.lat) && Number.isFinite(subArea.coords.lng);
    const coords = hasClimbCoords ? climb.coords : (hasWallCoords ? subArea.coords : crag.cragCoords);
    const precisionText = hasClimbCoords ? 'Route GPS' : (hasWallCoords ? 'Wall/Boulder GPS' : 'Crag GPS');

    els.routeSubareaLabel.textContent = `${crag.name} \u2022 ${subArea.name || 'Main Area'}`;
    els.routeModalName.textContent = climb.name || 'Route Details';
    els.deleteCustomRouteBtn.hidden = !climb.isCustom;
    els.routeModalTick.checked = state.ticks.has(tickKey);

    els.routeModalBadges.innerHTML = '';
    if (climb.grade) {
      const gp = document.createElement('span');
      gp.className = 'grade-pill';
      gp.textContent = climb.grade;
      els.routeModalBadges.appendChild(gp);
    }
    if (climb.discipline) {
      els.routeModalBadges.appendChild(createDisciplineBadge(climb.discipline));
    }
    if (Number.isFinite(climb.pitches) && climb.pitches > 1) {
      const pp = document.createElement('span');
      pp.className = 'pitches-pill';
      pp.textContent = `${climb.pitches} pitches`;
      els.routeModalBadges.appendChild(pp);
    }

    if (climb.notes && String(climb.notes).trim()) {
      els.routeNotesBox.textContent = climb.notes;
      els.routeNotesBox.hidden = false;
    } else {
      els.routeNotesBox.hidden = true;
    }

    els.routePrecisionBadge.textContent = precisionText;
    els.routePrecisionBadge.classList.toggle('precision-badge--wall', Boolean(hasClimbCoords || hasWallCoords));
    els.routeCoordsText.textContent = formatCoords(coords);
    els.copyGpsBtn.textContent = 'Copy GPS';

    els.routeOpenMaps.href = buildMapsUrl(coords, `${climb.name} ${crag.name} PA`);
    if (coords && Number.isFinite(coords.lat) && Number.isFinite(coords.lng)) {
      els.routeOpenCaltopo.href = `https://caltopo.com/map.html#ll=${coords.lat},${coords.lng}&z=16&b=t`;
      els.routeOpenCaltopo.hidden = false;
    } else {
      els.routeOpenCaltopo.hidden = true;
    }

    const queryText = `${climb.name || ''} ${crag.name || ''} PA climbing`.trim();
    els.findPhotosGoogle.href = `https://www.google.com/search?tbm=isch&q=${encodeURIComponent(queryText)}`;
    els.findPhotosMp.href = `https://www.mountainproject.com/search?q=${encodeURIComponent(queryText)}`;

    const church = crag.closestCatholicChurch || {};
    els.whereCrag.textContent = crag.name || 'N/A';
    els.whereRegion.textContent = crag.region || 'Pennsylvania';
    els.whereWall.textContent = subArea.name || 'Main Area';
    els.whereGps.textContent = `${formatCoords(coords)} (${hasClimbCoords ? 'Route' : (hasWallCoords ? 'Wall' : 'Crag')})`;
    const milesTxt = church.distanceMiles != null ? `${church.distanceMiles} mi` : '';
    const minTxt = church.driveTimeMinutes != null ? `~${church.driveTimeMinutes} min` : '';
    const distPart = [milesTxt, minTxt].filter(Boolean).join(' \u2022 ');
    els.whereChurchSummary.textContent = `From ${church.name || 'Catholic Church Baseline'}${distPart ? ` (${distPart})` : ''}`;
    els.whereDirections.textContent = church.baselineDirections || 'Baseline directions unavailable.';

    renderCragPhotos(crag);
    renderFieldPhotos(tickKey, crag.id);

    els.routeModal.hidden = false;
    document.body.style.overflow = 'hidden';

    renderRouteTopoMap(coords, church.churchCoords, `${climb.name} (${subArea.name || crag.name})`, church.name || 'Catholic Church Baseline');

    els.routeBackBtn.focus();
  }

  /* Pure-JS QR Code Generator (Byte mode, EC Level M, Versions 1-4) */
  function createQrSvg(text) {
    const bytes = new TextEncoder().encode(text);
    const versions = [
      { ver: 1, size: 21, data: 16, ec: 10, blocks: 1, align: [] },
      { ver: 2, size: 25, data: 28, ec: 16, blocks: 1, align: [6, 18] },
      { ver: 3, size: 29, data: 44, ec: 26, blocks: 1, align: [6, 22] },
      { ver: 4, size: 33, data: 64, ec: 18, blocks: 2, align: [6, 26] }
    ];

    const spec = versions.find((v) => bytes.length + 2 <= v.data) || versions[versions.length - 1];
    const maxBytes = Math.min(bytes.length, spec.data - 2);

    const bits = [];
    const pushBits = (val, len) => {
      for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1);
    };
    pushBits(0b0100, 4);
    pushBits(maxBytes, 8);
    for (let i = 0; i < maxBytes; i++) pushBits(bytes[i], 8);
    pushBits(0, Math.min(4, spec.data * 8 - bits.length));
    while (bits.length % 8 !== 0) bits.push(0);

    const dataBytes = [];
    for (let i = 0; i < bits.length; i += 8) {
      let b = 0;
      for (let j = 0; j < 8; j++) b = (b << 1) | bits[i + j];
      dataBytes.push(b);
    }
    const padBytes = [0xec, 0x11];
    for (let i = 0; dataBytes.length < spec.data; i++) {
      dataBytes.push(padBytes[i % 2]);
    }

    const gfExp = new Uint8Array(512);
    const gfLog = new Uint8Array(256);
    let x = 1;
    for (let i = 0; i < 255; i++) {
      gfExp[i] = x;
      gfLog[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11d;
    }
    for (let i = 255; i < 512; i++) gfExp[i] = gfExp[i - 255];
    const gfMul = (a, b) => (a === 0 || b === 0 ? 0 : gfExp[gfLog[a] + gfLog[b]]);

    const rsGen = (degree) => {
      let poly = [1];
      for (let i = 0; i < degree; i++) {
        const next = new Array(poly.length + 1).fill(0);
        const factor = gfExp[i];
        for (let j = 0; j < poly.length; j++) {
          next[j] ^= poly[j];
          next[j + 1] ^= gfMul(poly[j], factor);
        }
        poly = next;
      }
      return poly;
    };

    const rsEncode = (msg, ecLen) => {
      const gen = rsGen(ecLen);
      const res = msg.concat(new Array(ecLen).fill(0));
      for (let i = 0; i < msg.length; i++) {
        const coef = res[i];
        if (coef !== 0) {
          for (let j = 0; j < gen.length; j++) {
            res[i + j] ^= gfMul(gen[j], coef);
          }
        }
      }
      return res.slice(msg.length);
    };

    const blockSize = spec.data / spec.blocks;
    const dataBlocks = [];
    const ecBlocks = [];
    for (let b = 0; b < spec.blocks; b++) {
      const slice = dataBytes.slice(b * blockSize, (b + 1) * blockSize);
      dataBlocks.push(slice);
      ecBlocks.push(rsEncode(slice, spec.ec));
    }

    const codewords = [];
    for (let i = 0; i < blockSize; i++) {
      for (let b = 0; b < spec.blocks; b++) codewords.push(dataBlocks[b][i]);
    }
    for (let i = 0; i < spec.ec; i++) {
      for (let b = 0; b < spec.blocks; b++) codewords.push(ecBlocks[b][i]);
    }

    const n = spec.size;
    const grid = Array.from({ length: n }, () => new Int8Array(n).fill(-1));
    const isFunc = Array.from({ length: n }, () => new Uint8Array(n));

    const setMod = (r, c, val, func) => {
      if (r < 0 || r >= n || c < 0 || c >= n) return;
      grid[r][c] = val;
      if (func) isFunc[r][c] = 1;
    };

    const drawFinder = (r0, c0) => {
      for (let dr = -1; dr <= 7; dr++) {
        for (let dc = -1; dc <= 7; dc++) {
          const r = r0 + dr;
          const c = c0 + dc;
          if (r < 0 || r >= n || c < 0 || c >= n) continue;
          const on =
            dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6 &&
            (dr === 0 || dr === 6 || dc === 0 || dc === 6 || (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4));
          setMod(r, c, on ? 1 : 0, true);
        }
      }
    };

    drawFinder(0, 0);
    drawFinder(0, n - 7);
    drawFinder(n - 7, 0);

    for (let i = 8; i < n - 8; i++) {
      setMod(6, i, i % 2 === 0 ? 1 : 0, true);
      setMod(i, 6, i % 2 === 0 ? 1 : 0, true);
    }

    if (spec.align.length > 0) {
      const pos = spec.align[1];
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          const on = Math.abs(dr) === 2 || Math.abs(dc) === 2 || (dr === 0 && dc === 0);
          setMod(pos + dr, pos + dc, on ? 1 : 0, true);
        }
      }
    }

    setMod(n - 8, 8, 1, true);
    for (let i = 0; i < 9; i++) {
      if (i !== 6) {
        isFunc[8][i] = 1;
        isFunc[i][8] = 1;
      }
    }
    for (let i = 0; i < 8; i++) {
      isFunc[8][n - 1 - i] = 1;
      isFunc[n - 1 - i][8] = 1;
    }

    const dataBits = [];
    for (const cw of codewords) {
      for (let i = 7; i >= 0; i--) dataBits.push((cw >> i) & 1);
    }

    let bitIdx = 0;
    let up = true;
    for (let col = n - 1; col >= 1; col -= 2) {
      if (col === 6) col--;
      for (let i = 0; i < n; i++) {
        const r = up ? n - 1 - i : i;
        for (let dc = 0; dc < 2; dc++) {
          const c = col - dc;
          if (!isFunc[r][c]) {
            grid[r][c] = bitIdx < dataBits.length ? dataBits[bitIdx++] : 0;
          }
        }
      }
      up = !up;
    }

    // Apply mask 0 ((r + c) % 2 === 0) and write format info for EC-M (00) + mask 0 (000) -> 0x5412
    const maskFn = (r, c) => (r + c) % 2 === 0;
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (!isFunc[r][c] && maskFn(r, c)) {
          grid[r][c] ^= 1;
        }
      }
    }

    const fmt = 0x5412;
    const fmtCoords1 = [
      [8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8],
      [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8]
    ];
    const fmtCoords2 = [
      [n - 1, 8], [n - 2, 8], [n - 3, 8], [n - 4, 8], [n - 5, 8], [n - 6, 8], [n - 7, 8],
      [8, n - 8], [8, n - 7], [8, n - 6], [8, n - 5], [8, n - 4], [8, n - 3], [8, n - 2], [8, n - 1]
    ];
    for (let i = 0; i < 15; i++) {
      const bit = (fmt >> i) & 1;
      grid[fmtCoords1[i][0]][fmtCoords1[i][1]] = bit;
      grid[fmtCoords2[i][0]][fmtCoords2[i][1]] = bit;
    }

    const quiet = 2;
    const total = n + quiet * 2;
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', `0 0 ${total} ${total}`);
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', `QR code for ${text}`);

    const bg = document.createElementNS(ns, 'rect');
    bg.setAttribute('width', String(total));
    bg.setAttribute('height', String(total));
    bg.setAttribute('fill', '#FAF0E1');
    svg.appendChild(bg);

    let d = '';
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (grid[r][c] === 1) {
          d += `M${c + quiet},${r + quiet}h1v1h-1z`;
        }
      }
    }
    const path = document.createElementNS(ns, 'path');
    path.setAttribute('d', d);
    path.setAttribute('fill', '#3A2218');
    svg.appendChild(path);

    return svg;
  }

  function renderQrCode(mode) {
    const url = mode === 'wifi'
      ? 'http://192.168.1.170:8765'
      : 'https://bengthesilly.github.io/trailblazer/';

    for (const btn of els.qrModeButtons) {
      const active = btn.dataset.qrMode === mode;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    }

    els.qrSvgWrap.innerHTML = '';
    els.qrSvgWrap.appendChild(createQrSvg(url));
    els.qrUrlText.textContent = url;
  }

  function openInstallModal() {
    state.lastFocusedElement = document.activeElement;
    els.nativeInstallWrap.hidden = !state.deferredPrompt;
    renderQrCode('https');
    els.installModal.hidden = false;
    document.body.style.overflow = 'hidden';
    els.closeInstallModal.focus();
  }

  function resetFilters() {
    state.discipline = 'All';
    state.region = 'all';
    state.search = '';
    state.favoritesOnly = false;

    els.searchInput.value = '';
    els.regionSelect.value = 'all';
    for (const btn of els.tabButtons) {
      const active = btn.dataset.discipline === 'All';
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    }

    render();
  }

  async function fetchCrags() {
    els.resultsSummary.textContent = 'Loading Pennsylvania crags...';
    els.statusState.hidden = true;

    try {
      const response = await fetch(DATA_URL, { cache: 'no-cache' });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const data = await response.json();
      if (!Array.isArray(data)) {
        throw new Error('Invalid crags JSON format');
      }

      state.baseCrags = data;
      rebuildMergedCrags();
      populateRegions();
      render();
    } catch (err) {
      els.resultsSummary.textContent = 'Unable to load crag data';
      renderStatus(
        'Could not load crags',
        `Failed to fetch ${DATA_URL} (${err.message}). If you are offline, open TrailBlazer once while connected to cache all crag data.`,
        true
      );
    }
  }

  function updateOfflineStatus() {
    els.offlineBadge.hidden = navigator.onLine;
  }

  function updateStandaloneInstallButton() {
    const isInstalledApp =
      Boolean(window.navigator.standalone) ||
      Boolean(window.matchMedia && window.matchMedia('(display-mode: standalone)').matches);
    if (els.installHelpBtn) {
      els.installHelpBtn.hidden = isInstalledApp;
    }
  }

  function fillCurrentGps(latInput, lngInput, btn) {
    if (!('geolocation' in navigator)) {
      btn.textContent = 'GPS Unavailable';
      return;
    }
    const prevText = btn.textContent;
    btn.textContent = 'Locating...';
    btn.disabled = true;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        latInput.value = pos.coords.latitude.toFixed(5);
        lngInput.value = pos.coords.longitude.toFixed(5);
        btn.textContent = prevText;
        btn.disabled = false;
      },
      () => {
        btn.textContent = 'Location Denied';
        btn.disabled = false;
        setTimeout(() => { btn.textContent = prevText; }, 1800);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  function openAddCragModal() {
    state.lastFocusedElement = document.activeElement;
    els.addCragForm.reset();
    els.addCragModal.hidden = false;
    document.body.style.overflow = 'hidden';
    els.cragNameInput.focus();
  }

  function openAddRouteModal() {
    if (!state.activeCragId) return;
    const crag = state.crags.find((c) => c.id === state.activeCragId);
    if (!crag) return;

    els.addRouteForm.reset();
    els.addRouteCragLabel.textContent = `${crag.name} (${crag.region})`;

    const merged = getMergedClimbsData(crag.id, climbsCache.get(crag.id));
    els.routeSubareaSelect.innerHTML = '';

    for (const sa of merged.subAreas) {
      const opt = document.createElement('option');
      opt.value = sa.name;
      opt.textContent = `${sa.name}${sa.type ? ` (${sa.type})` : ''}`;
      els.routeSubareaSelect.appendChild(opt);
    }

    const newOpt = document.createElement('option');
    newOpt.value = '__new__';
    newOpt.textContent = 'Create New Wall / Boulder...';
    els.routeSubareaSelect.appendChild(newOpt);

    const syncSubareaDefaults = () => {
      const val = els.routeSubareaSelect.value;
      const isNew = val === '__new__';
      els.newSubareaFields.hidden = !isNew;
      els.newSubareaNameInput.required = isNew;

      const selectedSa = merged.subAreas.find((s) => s.name === val);
      const coords = (selectedSa && selectedSa.coords) || crag.cragCoords;
      if (coords && Number.isFinite(coords.lat) && Number.isFinite(coords.lng)) {
        els.routeLatInput.value = String(coords.lat);
        els.routeLngInput.value = String(coords.lng);
      } else {
        els.routeLatInput.value = '';
        els.routeLngInput.value = '';
      }
    };

    els.routeSubareaSelect.onchange = syncSubareaDefaults;
    if (merged.subAreas.length === 0) {
      els.routeSubareaSelect.value = '__new__';
    }
    syncSubareaDefaults();

    els.addRouteModal.hidden = false;
    document.body.style.overflow = 'hidden';
    els.routeNameInput.focus();
  }

  /* Catholic Companion Hub */
  function syncHubCollapse() {
    els.hubBody.hidden = state.hubCollapsed;
    els.hubToggleBtn.textContent = state.hubCollapsed ? 'Expand' : 'Collapse';
    els.hubToggleBtn.setAttribute('aria-expanded', String(!state.hubCollapsed));
  }

  function renderSaintOfTheDay() {
    const now = new Date();
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const dd = String(now.getDate()).padStart(2, '0');
    const key = `${mm}-${dd}`;
    els.saintDatePill.textContent = now.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });

    const entry = state.saintsCalendar && state.saintsCalendar[key];
    if (!entry) {
      els.saintName.textContent = 'Daily Liturgical Memorial';
      els.saintRank.hidden = true;
      els.saintPatronage.textContent = '';
      els.saintQuote.textContent = 'Pray for us, all holy saints of God.';
      return;
    }

    els.saintName.textContent = entry.name || 'Saint of the Day';
    if (entry.rank) {
      els.saintRank.textContent = entry.rank;
      els.saintRank.hidden = false;
    } else {
      els.saintRank.hidden = true;
    }
    els.saintPatronage.textContent = entry.patronage ? `Patron of: ${entry.patronage}` : '';
    els.saintQuote.textContent = entry.quote ? `"${entry.quote}"` : '';
  }

  function getAllParishes() {
    return [...state.baseParishes, ...state.customParishes];
  }

  function renderParishSelectAndSchedule() {
    const all = getAllParishes();
    const q = state.parishSearch.toLowerCase();
    const filtered = q
      ? all.filter((p) =>
          [p.name, p.city, p.diocese, p.address].filter(Boolean).join(' ').toLowerCase().includes(q)
        )
      : all;

    els.parishSelect.innerHTML = '';
    if (filtered.length === 0) {
      const opt = document.createElement('option');
      opt.value = '';
      opt.textContent = 'No matching parishes';
      els.parishSelect.appendChild(opt);
      els.parishScheduleBody.innerHTML = '<p class="hub-muted">No parishes match your search.</p>';
      return;
    }

    for (const p of filtered) {
      const opt = document.createElement('option');
      opt.value = p.id;
      opt.textContent = `${p.name} — ${p.city || 'PA'}`;
      els.parishSelect.appendChild(opt);
    }

    let selected = filtered.find((p) => p.id === state.selectedParishId);
    if (!selected) {
      selected = filtered[0];
    }
    els.parishSelect.value = selected.id;

    els.parishScheduleBody.innerHTML = '';
    const meta = document.createElement('p');
    meta.className = 'parish-meta-line';
    meta.textContent = [selected.address, selected.diocese].filter(Boolean).join(' \u2022 ');
    els.parishScheduleBody.appendChild(meta);

    const ms = selected.massSchedule || {};
    const grid = document.createElement('div');
    grid.className = 'mass-grid';

    const addRow = (label, val) => {
      if (!val) return;
      const row = document.createElement('div');
      row.className = 'mass-row';
      const lSpan = document.createElement('span');
      lSpan.className = 'mass-label';
      lSpan.textContent = label;
      const vSpan = document.createElement('span');
      vSpan.className = 'mass-val';
      vSpan.textContent = val;
      row.appendChild(lSpan);
      row.appendChild(vSpan);
      grid.appendChild(row);
    };

    const vigil = Array.isArray(ms.saturdayVigil) ? ms.saturdayVigil.join(', ') : '';
    const sunday = Array.isArray(ms.sunday) ? ms.sunday.join(', ') : '';
    const confession = Array.isArray(ms.confession) ? ms.confession.join(', ') : '';

    let weekdayText = '';
    if (ms.weekday && typeof ms.weekday === 'object') {
      if (typeof ms.weekday === 'string') {
        weekdayText = ms.weekday;
      } else {
        const parts = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
          .filter((d) => Array.isArray(ms.weekday[d]) && ms.weekday[d].length > 0)
          .map((d) => `${d}: ${ms.weekday[d].join(', ')}`);
        weekdayText = parts.join(' | ');
      }
    }

    addRow('Saturday Vigil', vigil || 'Check parish bulletin');
    addRow('Sunday Mass', sunday || 'Check parish bulletin');
    addRow('Weekday (Mon–Sat)', weekdayText || 'Check parish bulletin');
    addRow('Confession', confession || 'Check parish bulletin');

    els.parishScheduleBody.appendChild(grid);
  }

  function getGregorianEaster(year) {
    const a = year % 19;
    const b = Math.floor(year / 100);
    const c = year % 100;
    const d = Math.floor(b / 4);
    const e = b % 4;
    const f = Math.floor((b + 8) / 25);
    const g = Math.floor((b - f + 1) / 3);
    const h = (19 * a + b - d - g + 15) % 30;
    const i = Math.floor(c / 4);
    const k = c % 4;
    const l = (32 + 2 * e + 2 * i - h - k) % 7;
    const m = Math.floor((a + 11 * h + 22 * l) / 451);
    const month = Math.floor((h + l - 7 * m + 114) / 31);
    const day = ((h + l - 7 * m + 114) % 31) + 1;
    return new Date(year, month - 1, day);
  }

  function renderHolyDaysThisWeek() {
    const now = new Date();
    const startOfWeek = new Date(now.getFullYear(), now.getMonth(), now.getDate() - now.getDay());
    const endOfWeek = new Date(startOfWeek.getFullYear(), startOfWeek.getMonth(), startOfWeek.getDate() + 6);

    const fmtShort = (d) => d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    els.holydayWeekPill.textContent = `${fmtShort(startOfWeek)} – ${fmtShort(endOfWeek)}`;

    const fixedHolyDays = {
      '01-01': 'Solemnity of Mary, Mother of God',
      '08-15': 'Assumption of the Blessed Virgin Mary',
      '11-01': "All Saints' Day",
      '12-08': 'Immaculate Conception of the Blessed Virgin Mary',
      '12-25': 'Nativity of the Lord (Christmas)'
    };

    const found = [];
    for (let offset = 0; offset < 7; offset++) {
      const d = new Date(startOfWeek.getFullYear(), startOfWeek.getMonth(), startOfWeek.getDate() + offset);
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      const dd = String(d.getDate()).padStart(2, '0');
      const mmdd = `${mm}-${dd}`;

      if (fixedHolyDays[mmdd]) {
        found.push({
          title: fixedHolyDays[mmdd],
          date: d.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' }),
          obligation: true
        });
      }

      const easter = getGregorianEaster(d.getFullYear());
      const ascension = new Date(easter.getFullYear(), easter.getMonth(), easter.getDate() + 39);
      if (
        d.getFullYear() === ascension.getFullYear() &&
        d.getMonth() === ascension.getMonth() &&
        d.getDate() === ascension.getDate()
      ) {
        found.push({
          title: 'Ascension of the Lord (Ascension Thursday)',
          date: d.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' }),
          obligation: true
        });
      }
    }

    els.holydaysList.innerHTML = '';

    const sundayItem = document.createElement('div');
    sundayItem.className = 'holyday-item holyday-item--obligation';
    const sunTitle = document.createElement('div');
    sunTitle.className = 'holyday-title';
    sunTitle.textContent = "Sunday Mass Obligation (Lord's Day)";
    const sunDate = document.createElement('div');
    sunDate.className = 'holyday-date';
    sunDate.textContent = `${startOfWeek.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })} • Every Sunday`;
    sundayItem.appendChild(sunTitle);
    sundayItem.appendChild(sunDate);
    els.holydaysList.appendChild(sundayItem);

    if (found.length === 0) {
      const none = document.createElement('div');
      none.className = 'holyday-item';
      none.textContent = 'No additional weekday US Holy Days of Obligation fall in this Sunday–Saturday week.';
      els.holydaysList.appendChild(none);
    } else {
      for (const hd of found) {
        const item = document.createElement('div');
        item.className = 'holyday-item holyday-item--obligation';
        const t = document.createElement('div');
        t.className = 'holyday-title';
        t.textContent = hd.title;
        const dt = document.createElement('div');
        dt.className = 'holyday-date';
        dt.textContent = `${hd.date} • Holy Day of Obligation`;
        item.appendChild(t);
        item.appendChild(dt);
        els.holydaysList.appendChild(item);
      }
    }
  }

  function getIsoWeekNumber(date) {
    const tmp = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
    const dayNum = tmp.getUTCDay() || 7;
    tmp.setUTCDate(tmp.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(tmp.getUTCFullYear(), 0, 1));
    return Math.ceil((((tmp - yearStart) / 86400000) + 1) / 7);
  }

  function maskPrayerWords(text) {
    let idx = 0;
    return text.replace(/[A-Za-z']+/g, (word) => {
      idx += 1;
      if (word.length > 2 && idx % 2 === 0) {
        return '_'.repeat(Math.min(word.length, 7));
      }
      return word;
    });
  }

  function renderWeeklyPrayer() {
    if (!Array.isArray(state.prayers) || state.prayers.length === 0) {
      els.prayerTitle.textContent = 'Prayer unavailable offline';
      els.prayerText.textContent = '';
      return;
    }

    const prayer = state.prayers[state.prayerIndex % state.prayers.length];
    els.prayerCategoryPill.textContent = prayer.category || 'Prayer';
    els.prayerTitle.textContent = prayer.title || 'Catholic Prayer';
    els.prayerText.textContent = state.prayerPracticeMode
      ? maskPrayerWords(prayer.text || '')
      : (prayer.text || '');

    els.prayerPracticeBtn.classList.toggle('is-active', state.prayerPracticeMode);
    els.prayerPracticeBtn.setAttribute('aria-pressed', String(state.prayerPracticeMode));
    els.prayerMemorizedCheckbox.checked = state.memorizedPrayers.has(prayer.id);
  }

  async function loadCatholicHubData() {
    renderHolyDaysThisWeek();

    const [saintsRes, parishesRes, prayersRes] = await Promise.allSettled([
      fetch('./data/saints_calendar.json').then((r) => (r.ok ? r.json() : {})),
      fetch('./data/parishes.json').then((r) => (r.ok ? r.json() : [])),
      fetch('./data/catholic_prayers.json').then((r) => (r.ok ? r.json() : []))
    ]);

    if (saintsRes.status === 'fulfilled' && saintsRes.value && typeof saintsRes.value === 'object') {
      state.saintsCalendar = saintsRes.value;
    }
    renderSaintOfTheDay();

    if (parishesRes.status === 'fulfilled' && Array.isArray(parishesRes.value)) {
      state.baseParishes = parishesRes.value;
    }
    renderParishSelectAndSchedule();

    if (prayersRes.status === 'fulfilled' && Array.isArray(prayersRes.value)) {
      state.prayers = prayersRes.value;
      if (state.prayers.length > 0) {
        state.prayerIndex = getIsoWeekNumber(new Date()) % state.prayers.length;
      }
    }
    renderWeeklyPrayer();
  }

  function bindEvents() {
    els.searchInput.addEventListener('input', (event) => {
      state.search = event.target.value.trim();
      render();
    });

    els.clearSearchBtn.addEventListener('click', () => {
      state.search = '';
      els.searchInput.value = '';
      els.searchInput.focus();
      render();
    });

    els.regionSelect.addEventListener('change', (event) => {
      state.region = event.target.value;
      render();
    });

    els.favoritesFilterBtn.addEventListener('click', () => {
      state.favoritesOnly = !state.favoritesOnly;
      render();
    });

    for (const btn of els.tabButtons) {
      btn.addEventListener('click', () => {
        state.discipline = btn.dataset.discipline || 'All';
        for (const tab of els.tabButtons) {
          const active = tab === btn;
          tab.classList.toggle('is-active', active);
          tab.setAttribute('aria-selected', String(active));
        }
        render();
      });
    }

    els.resetFiltersBtn.addEventListener('click', resetFilters);

    els.modalFavBtn.addEventListener('click', () => {
      if (state.activeCragId) {
        toggleFavorite(state.activeCragId);
      }
    });

    els.climbSearchInput.addEventListener('input', (event) => {
      state.climbSearch = event.target.value.trim();
      if (state.activeCragId) {
        renderCragClimbs(state.activeCragId);
      }
    });

    for (const btn of els.climbDisciplineButtons) {
      btn.addEventListener('click', () => {
        state.climbDiscipline = btn.dataset.climbDiscipline || 'All';
        for (const tab of els.climbDisciplineButtons) {
          const active = tab === btn;
          tab.classList.toggle('is-active', active);
          tab.setAttribute('aria-selected', String(active));
        }
        if (state.activeCragId) {
          renderCragClimbs(state.activeCragId);
        }
      });
    }

    els.closeCragModal.addEventListener('click', () => closeModal(els.cragModal));
    els.cragModal.addEventListener('click', (event) => {
      if (event.target === els.cragModal) closeModal(els.cragModal);
    });

    els.routeBackBtn.addEventListener('click', () => closeModal(els.routeModal));
    els.closeRouteModal.addEventListener('click', () => closeModal(els.routeModal));
    els.routeModal.addEventListener('click', (event) => {
      if (event.target === els.routeModal) closeModal(els.routeModal);
    });

    els.routeModalTick.addEventListener('change', () => {
      if (!state.activeRoute) return;
      toggleClimbTick(state.activeRoute.tickKey);
      renderCragClimbs(state.activeRoute.cragId);
    });

    els.copyGpsBtn.addEventListener('click', async () => {
      const text = els.routeCoordsText.textContent;
      if (!text || text === 'N/A') return;
      try {
        await navigator.clipboard.writeText(text);
        els.copyGpsBtn.textContent = 'Copied!';
        setTimeout(() => {
          els.copyGpsBtn.textContent = 'Copy GPS';
        }, 1500);
      } catch {
        els.copyGpsBtn.textContent = text;
      }
    });

    for (const btn of els.topoLayerButtons) {
      btn.addEventListener('click', () => {
        setTopoLayer(btn.dataset.topoLayer || 'opentopo');
      });
    }

    els.fieldPhotoInput.addEventListener('change', async (event) => {
      const file = event.target.files && event.target.files[0];
      if (!file || !state.activeRoute) return;
      await saveFieldPhoto(state.activeRoute.tickKey, file);
      event.target.value = '';
      renderFieldPhotos(state.activeRoute.tickKey, state.activeRoute.cragId);
    });

    els.addCragBtn.addEventListener('click', openAddCragModal);
    els.closeAddCragModal.addEventListener('click', () => closeModal(els.addCragModal));
    els.cancelAddCragBtn.addEventListener('click', () => closeModal(els.addCragModal));
    els.addCragModal.addEventListener('click', (event) => {
      if (event.target === els.addCragModal) closeModal(els.addCragModal);
    });
    els.cragUseGpsBtn.addEventListener('click', () => {
      fillCurrentGps(els.cragLatInput, els.cragLngInput, els.cragUseGpsBtn);
    });

    els.addCragForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      const name = els.cragNameInput.value.trim();
      if (!name) return;

      const checkedDiscs = Array.from(els.addCragForm.querySelectorAll('input[name="crag-discipline"]:checked')).map((el) => el.value);
      const disciplines = checkedDiscs.length > 0 ? checkedDiscs : ['Bouldering'];

      const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'crag';
      const id = `custom-${slug}-${Date.now()}`;

      const lat = parseFloat(els.cragLatInput.value);
      const lng = parseFloat(els.cragLngInput.value);
      const cragCoords = Number.isFinite(lat) && Number.isFinite(lng) ? { lat, lng } : null;

      const distVal = parseFloat(els.cragChurchDistInput.value);
      const timeVal = parseInt(els.cragChurchTimeInput.value, 10);

      const newCrag = {
        id,
        name,
        region: els.cragRegionInput.value,
        disciplines,
        gradeRange: els.cragGradesInput.value.trim() || 'Varies',
        rockType: els.cragRockInput.value.trim() || 'Mixed',
        routeCount: 0,
        routeCountNote: 'Custom crag',
        cragCoords,
        description: els.cragDescInput.value.trim() || 'User-added custom Pennsylvania climbing area.',
        closestCatholicChurch: {
          name: els.cragChurchNameInput.value.trim() || 'Local Catholic Parish',
          address: els.cragChurchAddrInput.value.trim() || 'Pennsylvania',
          distanceMiles: Number.isFinite(distVal) ? distVal : null,
          driveTimeMinutes: Number.isFinite(timeVal) ? timeVal : null,
          churchCoords: null,
          baselineDirections: els.cragChurchDirInput.value.trim() || 'User-added crag.'
        },
        isCustom: true
      };

      const files = Array.from(els.cragPhotosInput.files || []);
      for (const file of files) {
        await saveFieldPhoto(`crag:${id}`, file);
      }

      state.customCrags.push(newCrag);
      saveStoredJson(CUSTOM_CRAGS_KEY, state.customCrags);
      rebuildMergedCrags();
      populateRegions();
      render();
      closeModal(els.addCragModal);
    });

    els.deleteCustomCragBtn.addEventListener('click', () => {
      if (!state.activeCragId) return;
      state.customCrags = state.customCrags.filter((c) => c.id !== state.activeCragId);
      delete state.customClimbs[state.activeCragId];
      saveStoredJson(CUSTOM_CRAGS_KEY, state.customCrags);
      saveStoredJson(CUSTOM_CLIMBS_KEY, state.customClimbs);
      rebuildMergedCrags();
      populateRegions();
      render();
      closeModal(els.cragModal);
    });

    els.addRouteBtn.addEventListener('click', openAddRouteModal);
    els.closeAddRouteModal.addEventListener('click', () => closeModal(els.addRouteModal));
    els.cancelAddRouteBtn.addEventListener('click', () => closeModal(els.addRouteModal));
    els.addRouteModal.addEventListener('click', (event) => {
      if (event.target === els.addRouteModal) closeModal(els.addRouteModal);
    });
    els.routeUseGpsBtn.addEventListener('click', () => {
      fillCurrentGps(els.routeLatInput, els.routeLngInput, els.routeUseGpsBtn);
    });

    els.addRouteForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (!state.activeCragId) return;
      const cragId = state.activeCragId;

      const isNewSub = els.routeSubareaSelect.value === '__new__';
      const subAreaName = isNewSub
        ? (els.newSubareaNameInput.value.trim() || 'Main Wall')
        : els.routeSubareaSelect.value;
      const subAreaType = isNewSub ? els.newSubareaTypeInput.value : 'Cliff / Wall';

      const routeName = els.routeNameInput.value.trim();
      const grade = els.routeGradeInput.value.trim();
      if (!routeName || !grade) return;

      const lat = parseFloat(els.routeLatInput.value);
      const lng = parseFloat(els.routeLngInput.value);
      const coords = Number.isFinite(lat) && Number.isFinite(lng) ? { lat, lng } : undefined;

      const newClimb = {
        customId: `route-${Date.now()}`,
        name: routeName,
        grade,
        discipline: els.routeDisciplineInput.value,
        pitches: Math.max(1, parseInt(els.routePitchesInput.value, 10) || 1),
        coords,
        notes: els.routeNotesInput.value.trim() || '',
        isCustom: true
      };

      if (!state.customClimbs[cragId]) {
        state.customClimbs[cragId] = { subAreas: [] };
      }
      let targetSa = state.customClimbs[cragId].subAreas.find(
        (s) => s.name.toLowerCase() === subAreaName.toLowerCase()
      );
      if (!targetSa) {
        targetSa = { name: subAreaName, type: subAreaType, coords, climbs: [] };
        state.customClimbs[cragId].subAreas.push(targetSa);
      }
      targetSa.climbs.push(newClimb);

      const tickKey = makeClimbTickKey(cragId, subAreaName, newClimb);
      const files = Array.from(els.routePhotosInput.files || []);
      for (const file of files) {
        await saveFieldPhoto(tickKey, file);
      }

      saveStoredJson(CUSTOM_CLIMBS_KEY, state.customClimbs);
      rebuildMergedCrags();
      render();
      renderCragClimbs(cragId);
      closeModal(els.addRouteModal);
    });

    els.deleteCustomRouteBtn.addEventListener('click', () => {
      if (!state.activeRoute || !state.activeRoute.climb.isCustom) return;
      const { cragId, subArea, climb } = state.activeRoute;
      const entry = state.customClimbs[cragId];
      if (entry && Array.isArray(entry.subAreas)) {
        for (const sa of entry.subAreas) {
          if (sa.name === subArea.name && Array.isArray(sa.climbs)) {
            sa.climbs = sa.climbs.filter((c) => c.customId !== climb.customId);
          }
        }
        entry.subAreas = entry.subAreas.filter((sa) => sa.climbs && sa.climbs.length > 0);
        if (entry.subAreas.length === 0) {
          delete state.customClimbs[cragId];
        }
        saveStoredJson(CUSTOM_CLIMBS_KEY, state.customClimbs);
      }
      rebuildMergedCrags();
      render();
      renderCragClimbs(cragId);
      closeModal(els.routeModal);
    });

    els.exportCustomBtn.addEventListener('click', () => {
      const payload = {
        app: 'TrailBlazer',
        version: 1,
        exportedAt: new Date().toISOString(),
        customCrags: state.customCrags,
        customClimbs: state.customClimbs
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'trailblazer-custom-data.json';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    });

    els.importCustomInput.addEventListener('change', async (event) => {
      const file = event.target.files && event.target.files[0];
      if (!file) return;
      try {
        const text = await file.text();
        const parsed = JSON.parse(text);
        let addedCrags = 0;
        let addedRoutes = 0;

        if (Array.isArray(parsed.customCrags)) {
          const existingIds = new Set(state.customCrags.map((c) => c.id));
          for (const crag of parsed.customCrags) {
            if (crag && crag.id && !existingIds.has(crag.id)) {
              state.customCrags.push({ ...crag, isCustom: true });
              existingIds.add(crag.id);
              addedCrags += 1;
            }
          }
          saveStoredJson(CUSTOM_CRAGS_KEY, state.customCrags);
        }

        if (parsed.customClimbs && typeof parsed.customClimbs === 'object') {
          for (const [cid, entry] of Object.entries(parsed.customClimbs)) {
            if (!entry || !Array.isArray(entry.subAreas)) continue;
            if (!state.customClimbs[cid]) {
              state.customClimbs[cid] = { subAreas: [] };
            }
            for (const sa of entry.subAreas) {
              if (!sa || !Array.isArray(sa.climbs)) continue;
              let target = state.customClimbs[cid].subAreas.find((s) => s.name === sa.name);
              if (!target) {
                target = { name: sa.name, type: sa.type || 'Cliff / Wall', coords: sa.coords, climbs: [] };
                state.customClimbs[cid].subAreas.push(target);
              }
              const existingRouteIds = new Set(target.climbs.map((c) => c.customId).filter(Boolean));
              for (const c of sa.climbs) {
                if (!c.customId || !existingRouteIds.has(c.customId)) {
                  target.climbs.push({ ...c, isCustom: true });
                  addedRoutes += 1;
                }
              }
            }
          }
          saveStoredJson(CUSTOM_CLIMBS_KEY, state.customClimbs);
        }

        rebuildMergedCrags();
        populateRegions();
        render();
        els.importStatusMsg.textContent = `Imported ${addedCrags} crags and ${addedRoutes} routes.`;
        els.importStatusMsg.hidden = false;
      } catch {
        els.importStatusMsg.textContent = 'Invalid JSON file.';
        els.importStatusMsg.hidden = false;
      }
      event.target.value = '';
    });

    els.hubToggleBtn.addEventListener('click', () => {
      state.hubCollapsed = !state.hubCollapsed;
      try {
        localStorage.setItem(OOT_HUB_COLLAPSED_KEY, String(state.hubCollapsed));
      } catch {
        // ignore
      }
      syncHubCollapse();
    });

    els.parishSearchInput.addEventListener('input', (event) => {
      state.parishSearch = event.target.value.trim();
      renderParishSelectAndSchedule();
    });

    els.parishSelect.addEventListener('change', (event) => {
      state.selectedParishId = event.target.value;
      try {
        localStorage.setItem(OOT_SELECTED_PARISH_KEY, state.selectedParishId);
      } catch {
        // ignore
      }
      renderParishSelectAndSchedule();
    });

    els.addParishBtn.addEventListener('click', () => {
      els.customParishForm.reset();
      els.customParishModal.hidden = false;
      document.body.style.overflow = 'hidden';
      els.parishNameInput.focus();
    });

    els.closeCustomParishModal.addEventListener('click', () => closeModal(els.customParishModal));
    els.cancelCustomParishBtn.addEventListener('click', () => closeModal(els.customParishModal));
    els.customParishModal.addEventListener('click', (event) => {
      if (event.target === els.customParishModal) closeModal(els.customParishModal);
    });

    els.customParishForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const name = els.parishNameInput.value.trim();
      const city = els.parishCityInput.value.trim();
      if (!name || !city) return;

      const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'parish';
      const id = `custom-parish-${slug}-${Date.now()}`;
      const splitList = (val) => val.split(',').map((s) => s.trim()).filter(Boolean);

      const newParish = {
        id,
        name,
        city,
        diocese: els.parishDioceseInput.value.trim() || 'Pennsylvania',
        address: els.parishAddressInput.value.trim() || city,
        massSchedule: {
          saturdayVigil: splitList(els.parishVigilInput.value),
          sunday: splitList(els.parishSundayInput.value),
          weekday: els.parishWeekdayInput.value.trim() || '',
          confession: splitList(els.parishConfessionInput.value)
        },
        isCustom: true
      };

      state.customParishes.push(newParish);
      saveStoredJson(OOT_CUSTOM_PARISHES_KEY, state.customParishes);
      state.selectedParishId = id;
      state.parishSearch = '';
      els.parishSearchInput.value = '';
      try {
        localStorage.setItem(OOT_SELECTED_PARISH_KEY, id);
      } catch {
        // ignore
      }
      renderParishSelectAndSchedule();
      closeModal(els.customParishModal);
    });

    els.prayerPracticeBtn.addEventListener('click', () => {
      state.prayerPracticeMode = !state.prayerPracticeMode;
      renderWeeklyPrayer();
    });

    els.nextPrayerBtn.addEventListener('click', () => {
      if (state.prayers.length === 0) return;
      state.prayerIndex = (state.prayerIndex + 1) % state.prayers.length;
      state.prayerPracticeMode = false;
      renderWeeklyPrayer();
    });

    els.prayerMemorizedCheckbox.addEventListener('change', () => {
      if (state.prayers.length === 0) return;
      const prayer = state.prayers[state.prayerIndex % state.prayers.length];
      if (!prayer) return;
      if (els.prayerMemorizedCheckbox.checked) {
        state.memorizedPrayers.add(prayer.id);
      } else {
        state.memorizedPrayers.delete(prayer.id);
      }
      saveStoredSet(OOT_MEMORIZED_PRAYERS_KEY, state.memorizedPrayers);
    });

    els.closeLightbox.addEventListener('click', () => closeModal(els.photoLightbox));
    els.photoLightbox.addEventListener('click', (event) => {
      if (event.target === els.photoLightbox) closeModal(els.photoLightbox);
    });

    els.installHelpBtn.addEventListener('click', openInstallModal);
    els.closeInstallModal.addEventListener('click', () => closeModal(els.installModal));
    els.installModal.addEventListener('click', (event) => {
      if (event.target === els.installModal) closeModal(els.installModal);
    });

    for (const btn of els.qrModeButtons) {
      btn.addEventListener('click', () => {
        renderQrCode(btn.dataset.qrMode || 'https');
      });
    }

    els.nativeInstallBtn.addEventListener('click', async () => {
      if (!state.deferredPrompt) return;
      state.deferredPrompt.prompt();
      await state.deferredPrompt.userChoice;
      state.deferredPrompt = null;
      els.nativeInstallWrap.hidden = true;
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        if (!els.photoLightbox.hidden) {
          closeModal(els.photoLightbox);
        } else if (!els.addRouteModal.hidden) {
          closeModal(els.addRouteModal);
        } else if (!els.routeModal.hidden) {
          closeModal(els.routeModal);
        } else if (!els.addCragModal.hidden) {
          closeModal(els.addCragModal);
        } else if (!els.customParishModal.hidden) {
          closeModal(els.customParishModal);
        } else if (!els.cragModal.hidden) {
          closeModal(els.cragModal);
        } else if (!els.installModal.hidden) {
          closeModal(els.installModal);
        }
      }
    });

    window.addEventListener('beforeinstallprompt', (event) => {
      event.preventDefault();
      state.deferredPrompt = event;
      if (!els.installModal.hidden) {
        els.nativeInstallWrap.hidden = false;
      }
    });

    window.addEventListener('online', updateOfflineStatus);
    window.addEventListener('offline', updateOfflineStatus);

    if (window.matchMedia) {
      const standaloneMq = window.matchMedia('(display-mode: standalone)');
      if (standaloneMq.addEventListener) {
        standaloneMq.addEventListener('change', updateStandaloneInstallButton);
      } else if (standaloneMq.addListener) {
        standaloneMq.addListener(updateStandaloneInstallButton);
      }
    }
  }

  function registerServiceWorker() {
    if ('serviceWorker' in navigator) {
      let refreshing = false;
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (!refreshing) {
          refreshing = true;
          window.location.reload();
        }
      });

      window.addEventListener('load', () => {
        navigator.serviceWorker
          .register('./sw.js')
          .then((reg) => {
            if (reg && typeof reg.update === 'function') {
              reg.update().catch(() => {});
            }
          })
          .catch(() => {
            // Service worker registration may fail on non-HTTPS non-localhost origins.
          });
      });
    }
  }

  updateOfflineStatus();
  updateStandaloneInstallButton();
  syncHubCollapse();
  bindEvents();
  registerServiceWorker();
  loadCatholicHubData();
  fetchCrags();
})();
