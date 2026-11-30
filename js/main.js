import { initAxonScene } from './scene.js';

const TOUR_STORAGE_KEY = 'axon_garage_tour_seen_v1';

const appState = {
  cars: [],
  filteredCars: [],
  companionApp: null,
  activeCategory: 'All',
  searchQuery: '',
  os: 'windows',
  unitSystem: 'metric', // 'metric' | 'imperial'
  heroMode: 'concierge', // 'concierge' | 'garage-hero'
  currentInspectIndex: 0,
  sceneApi: null
};

// =========================================================================
// 1. Automatic OS Detection & Platform Switcher
// =========================================================================
function detectUserOS() {
  const ua = (navigator.userAgent || '').toLowerCase();
  const platform = (navigator.platform || '').toLowerCase();
  if (ua.includes('mac') || platform.includes('mac')) return 'macos';
  if (ua.includes('linux') && !ua.includes('android')) return 'linux';
  return 'windows';
}

function setActiveOS(osKey) {
  appState.os = osKey;
  const labelMap = { windows: 'WINDOWS', macos: 'MACOS', linux: 'LINUX' };
  const osMetric = document.getElementById('metric-os');
  if (osMetric) osMetric.textContent = labelMap[osKey] || 'WINDOWS';

  document.querySelectorAll('.os-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.os === osKey);
  });

  if (document.getElementById('inspector-modal')?.classList.contains('is-open')) {
    const activeCar = appState.filteredCars[appState.currentInspectIndex] || appState.cars[0];
    if (activeCar) updateInspectorDownloadButton(activeCar);
  }
}

// =========================================================================
// 2. Smooth Dual-Element Custom Desktop Cursor
// =========================================================================
function initCustomCursor() {
  if (!window.matchMedia('(pointer: fine)').matches) return;

  const dot = document.getElementById('cursor-dot');
  const ring = document.getElementById('cursor-ring');
  if (!dot || !ring) return;

  let mouseX = -100;
  let mouseY = -100;
  let ringX = -100;
  let ringY = -100;
  let cursorEnabled = false;

  window.addEventListener('pointermove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    if (!cursorEnabled) {
      cursorEnabled = true;
      ringX = mouseX;
      ringY = mouseY;
      document.body.classList.add('custom-cursor-ready');
    }
    dot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
  }, { passive: true });

  document.addEventListener('mouseover', (e) => {
    const interactive = e.target.closest('a, button, input, .car-card');
    ring.classList.toggle('is-hover', Boolean(interactive));
  });

  function tickCursor() {
    ringX += (mouseX - ringX) * 0.16;
    ringY += (mouseY - ringY) * 0.16;
    ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
    requestAnimationFrame(tickCursor);
  }
  requestAnimationFrame(tickCursor);
}

// =========================================================================
// 3. Scroll Reveal & Section Camera Observers
// =========================================================================
function initObservers() {
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-revealed');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });

  document.querySelectorAll('.reveal-item').forEach((el) => revealObserver.observe(el));

  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting && appState.sceneApi) {
        const sec = entry.target.dataset.cameraSection;
        if (sec) appState.sceneApi.setSection(sec);
      }
    });
  }, { threshold: 0.45 });

  document.querySelectorAll('.section-observe').forEach((sec) => sectionObserver.observe(sec));
}

// =========================================================================
// 4. Headless JSON Garage Loader, Search & Dynamic Filtering
// =========================================================================
function formatSpeed(metrics) {
  return appState.unitSystem === 'imperial'
    ? `${metrics.topSpeedMph} MPH`
    : `${metrics.topSpeedKmh} KM/H`;
}

function formatPower(metrics) {
  return appState.unitSystem === 'imperial'
    ? `${metrics.powerHp} HP`
    : `${metrics.powerKw} KW`;
}

function renderCategories() {
  const container = document.getElementById('category-filters');
  if (!container) return;

  const categories = ['All', ...new Set(appState.cars.map((c) => c.category))];
  const metricCategories = document.getElementById('metric-categories');
  if (metricCategories) metricCategories.textContent = String(categories.length - 1).padStart(2, '0');

  container.innerHTML = '';
  categories.forEach((cat) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `filter-tab action-btn${cat === appState.activeCategory ? ' active' : ''}`;
    btn.textContent = cat;
    btn.addEventListener('click', () => {
      appState.activeCategory = cat;
      renderCategories();
      applyFiltersAndRender();
    });
    container.appendChild(btn);
  });
}

function applyFiltersAndRender() {
  const q = appState.searchQuery.trim().toLowerCase();

  appState.filteredCars = appState.cars.filter((car) => {
    const catMatch = appState.activeCategory === 'All' || car.category === appState.activeCategory;
    if (!catMatch) return false;
    if (!q) return true;

    const haystack = [
      car.name,
      car.maker,
      car.year,
      car.category,
      car.chassisCode,
      car.drivetrain,
      car.summary,
      ...(car.tags || [])
    ].join(' ').toLowerCase();

    return haystack.includes(q);
  });

  renderCarGrid();
}

function renderCarGrid() {
  const grid = document.getElementById('cars-grid');
  const countBadge = document.getElementById('results-count');
  if (!grid) return;

  if (countBadge) {
    countBadge.textContent = `SHOWING ${appState.filteredCars.length} OF ${appState.cars.length} GARAGE VEHICLES`;
  }

  grid.innerHTML = '';

  if (appState.filteredCars.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'telemetry-card';
    empty.style.gridColumn = '1 / -1';
    empty.innerHTML = `
      <span class="telemetry-label">NO MATCHES FOUND</span>
      <p class="section-lead">Try clearing your search filter or switching vehicle categories.</p>
    `;
    grid.appendChild(empty);
    return;
  }

  appState.filteredCars.forEach((car, index) => {
    const card = document.createElement('article');
    card.className = 'car-card';

    card.innerHTML = `
      <div>
        <div class="car-card-top">
          <span class="badge-mono">${car.category}</span>
          <span class="car-maker">${car.year} · ${car.chassisCode}</span>
        </div>

        <div class="car-silhouette-bar" style="margin-top: 0.9rem;">
          <span>${car.maker.toUpperCase()}</span>
          <span>${(car.procedural3D?.bodyStyle || 'prototype').toUpperCase()} // ${(car.procedural3D?.wing || 'aero').toUpperCase()}</span>
        </div>

        <h3 class="car-title" style="margin-top: 1rem;">${car.name}</h3>
        <p class="car-maker" style="margin-bottom: 0.65rem;">${car.drivetrain}</p>
        <p class="car-summary">${car.summary}</p>
      </div>

      <div>
        <div class="car-specs-mini">
          <div class="mini-stat">
            <span>Output</span>
            <strong>${formatPower(car.metrics)}</strong>
          </div>
          <div class="mini-stat">
            <span>Top Speed</span>
            <strong>${formatSpeed(car.metrics)}</strong>
          </div>
          <div class="mini-stat">
            <span>0–100</span>
            <strong>${car.metrics.zeroToHundred}</strong>
          </div>
        </div>

        <div class="car-card-actions" style="margin-top: 1rem;">
          <button type="button" class="btn-primary action-btn inspect-trigger">
            Inspect 3D ↗
          </button>
          <a href="${car.repoUrl}" target="_blank" rel="noopener noreferrer" class="btn-outline action-btn">
            Repo
          </a>
        </div>
      </div>
    `;

    card.querySelector('.inspect-trigger').addEventListener('click', () => {
      openInspectorByIndex(index);
    });

    grid.appendChild(card);
  });

  bindButtonHoverTilts();
}

// =========================================================================
// 5. Interactive 3D Car Inspector Modal Controls
// =========================================================================
function updateInspectorDownloadButton(car) {
  const dlBtn = document.getElementById('inspector-download-btn');
  if (!dlBtn) return;

  const artifact = appState.companionApp?.artifacts?.[appState.os] || `${car.id}-spec.json`;
  dlBtn.textContent = `Get Spec (${appState.os.toUpperCase()})`;
  dlBtn.title = `Target artifact: ${artifact}`;

  dlBtn.onclick = (e) => {
    e.preventDefault();
    const dossier = {
      generatedBy: 'AXON Monochrome Garage',
      targetPlatformPackage: artifact,
      unitSystem: appState.unitSystem,
      vehicle: car
    };
    const blob = new Blob([JSON.stringify(dossier, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${car.id}-telemetry-dossier.json`;
    a.click();
    URL.revokeObjectURL(url);
  };
}

function populateInspectorUI(car) {
  document.getElementById('inspector-category').textContent = car.category;
  document.getElementById('inspector-car-name').textContent = `${car.maker} ${car.name}`;
  document.getElementById('inspector-year-chassis').textContent = `${car.year} // ${car.chassisCode} // ${car.drivetrain}`;

  const pills = document.getElementById('inspector-spec-pills');
  pills.innerHTML = `
    <div class="spec-pill"><span>OUTPUT</span><strong>${formatPower(car.metrics)}</strong></div>
    <div class="spec-pill"><span>TOP SPEED</span><strong>${formatSpeed(car.metrics)}</strong></div>
    <div class="spec-pill"><span>0–100 KM/H</span><strong>${car.metrics.zeroToHundred}</strong></div>
    <div class="spec-pill"><span>DRY MASS</span><strong>${car.metrics.weightKg} KG</strong></div>
  `;

  const repoBtn = document.getElementById('inspector-repo-btn');
  repoBtn.href = car.repoUrl || '#';

  updateInspectorDownloadButton(car);

  // Reset hotspot to overview
  setActiveHotspot('overview', car);
}

function setActiveHotspot(hotspotName, car) {
  document.querySelectorAll('.hotspot-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.hotspot === hotspotName);
  });

  const readout = document.getElementById('hotspot-readout');
  if (readout && car?.hotspots) {
    readout.textContent = car.hotspots[hotspotName] || car.summary;
  }

  appState.sceneApi?.focusHotspot(hotspotName);
}

function openInspectorByIndex(index) {
  const list = appState.filteredCars.length ? appState.filteredCars : appState.cars;
  if (!list.length) return;

  appState.currentInspectIndex = (index + list.length) % list.length;
  const car = list[appState.currentInspectIndex];

  const modal = document.getElementById('inspector-modal');
  modal.classList.add('is-open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.classList.add('inspector-open');

  appState.sceneApi?.openCarInspector(car);
  populateInspectorUI(car);
}

function closeInspector() {
  const modal = document.getElementById('inspector-modal');
  modal.classList.remove('is-open');
  modal.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('inspector-open');

  appState.sceneApi?.closeCarInspector(appState.heroMode);
}

function bindInspectorControls() {
  document.getElementById('btn-close-inspector')?.addEventListener('click', closeInspector);

  document.getElementById('btn-prev-car')?.addEventListener('click', () => {
    openInspectorByIndex(appState.currentInspectIndex - 1);
  });

  document.getElementById('btn-next-car')?.addEventListener('click', () => {
    openInspectorByIndex(appState.currentInspectIndex + 1);
  });

  document.querySelectorAll('.hotspot-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const list = appState.filteredCars.length ? appState.filteredCars : appState.cars;
      const car = list[appState.currentInspectIndex];
      setActiveHotspot(btn.dataset.hotspot, car);
    });
  });

  const bindToggle = (id, key) => {
    const btn = document.getElementById(id);
    btn?.addEventListener('click', () => {
      btn.classList.toggle('active');
      appState.sceneApi?.setCarControls({ [key]: btn.classList.contains('active') });
    });
  };

  bindToggle('toggle-turntable', 'turntable');
  bindToggle('toggle-wheels', 'wheels');
  bindToggle('toggle-lift', 'lift');
  bindToggle('toggle-xray', 'xray');

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && document.body.classList.contains('inspector-open')) {
      closeInspector();
    }
  });
}

// =========================================================================
// 6. First-Visit Guided Tour HUD (localStorage + Replay Trigger)
// =========================================================================
function initGuidedTour() {
  const hud = document.getElementById('tour-hud');
  const textEl = document.getElementById('tour-step-text');
  const counterEl = document.getElementById('tour-step-counter');
  const nextBtn = document.getElementById('btn-tour-next');
  if (!hud || !textEl || !counterEl || !nextBtn) return;

  const steps = [
    'Welcome to <strong>AXON</strong>. I am <strong>AXON-01</strong>—move your pointer to guide my eyes, click me to wave, or double-click for a 360° reactor flare.',
    'Toggle <strong>MODE: AXON-01</strong> in the header anytime to preview a live spinning 3D supercar right inside the hero studio.',
    'Scroll to the <strong>Vehicle Vault</strong> below and click <strong>Inspect 3D</strong> on any car to launch the interactive 360° turntable bay.'
  ];

  let stepIdx = 0;

  function renderStep() {
    textEl.innerHTML = steps[stepIdx];
    counterEl.textContent = `0${stepIdx + 1} / 0${steps.length}`;
    nextBtn.textContent = stepIdx === steps.length - 1 ? 'Finish ✓' : 'Next →';
  }

  function openTour() {
    stepIdx = 0;
    renderStep();
    hud.classList.add('is-visible');
    hud.setAttribute('aria-hidden', 'false');
  }

  function closeTour() {
    hud.classList.remove('is-visible');
    hud.setAttribute('aria-hidden', 'true');
    try {
      localStorage.setItem(TOUR_STORAGE_KEY, 'true');
    } catch (_) {}
  }

  nextBtn.addEventListener('click', () => {
    if (stepIdx < steps.length - 1) {
      stepIdx += 1;
      renderStep();
    } else {
      closeTour();
    }
  });

  document.getElementById('btn-skip-tour')?.addEventListener('click', closeTour);
  document.getElementById('btn-tour-skip')?.addEventListener('click', closeTour);
  document.getElementById('btn-replay-tour')?.addEventListener('click', openTour);
  document.getElementById('btn-footer-tour')?.addEventListener('click', openTour);

  let alreadySeen = false;
  try {
    alreadySeen = localStorage.getItem(TOUR_STORAGE_KEY) === 'true';
  } catch (_) {}

  if (!alreadySeen) {
    setTimeout(openTour, 1300);
  }
}

// =========================================================================
// 7. Curious Head Tilt on Primary Action Buttons
// =========================================================================
function bindButtonHoverTilts() {
  document.querySelectorAll('.action-btn').forEach((btn) => {
    if (btn.dataset.tiltBound) return;
    btn.dataset.tiltBound = 'true';
    btn.addEventListener('pointerenter', () => appState.sceneApi?.setButtonTilt(true));
    btn.addEventListener('pointerleave', () => appState.sceneApi?.setButtonTilt(false));
  });
}

// =========================================================================
// 8. Bootstrap Everything (0ms UI + Lazy Idle 3D Canvas)
// =========================================================================
async function loadGarageData() {
  try {
    const res = await fetch('./data/cars.json', { cache: 'no-cache' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    appState.cars = data.cars || [];
    appState.companionApp = data.companionApp || null;

    const totalMetric = document.getElementById('metric-total-cars');
    if (totalMetric) totalMetric.textContent = String(appState.cars.length).padStart(2, '0');

    renderCategories();
    applyFiltersAndRender();

    if (appState.sceneApi && appState.cars[0]) {
      appState.sceneApi.loadHeroCar(appState.cars[0]);
    }
  } catch (err) {
    console.error('Failed to load garage manifest:', err);
    const countBadge = document.getElementById('results-count');
    if (countBadge) countBadge.textContent = 'FAILED TO LOAD DATA/CARS.JSON';
  }
}

function bootstrap3DStage() {
  const canvas = document.getElementById('axon-canvas');
  const stageEl = document.getElementById('canvas-stage');
  const cursorRing = document.getElementById('cursor-ring');
  const stateBadge = document.getElementById('entity-state-badge');

  if (!canvas || !stageEl) return;

  appState.sceneApi = initAxonScene({
    canvas,
    stageEl,
    onEntityHoverChange: (hovered) => {
      cursorRing?.classList.toggle('is-entity-hover', hovered);
    },
    onStateLabelChange: (label) => {
      if (stateBadge) stateBadge.textContent = label;
    }
  });

  if (appState.cars[0]) {
    appState.sceneApi.loadHeroCar(appState.cars[0]);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  initCustomCursor();
  initObservers();
  bindInspectorControls();
  initGuidedTour();
  bindButtonHoverTilts();

  // OS Detection & Switcher
  setActiveOS(detectUserOS());
  document.querySelectorAll('.os-btn').forEach((btn) => {
    btn.addEventListener('click', () => setActiveOS(btn.dataset.os));
  });

  // Metric / Imperial Switcher
  document.getElementById('btn-unit-toggle')?.addEventListener('click', () => {
    appState.unitSystem = appState.unitSystem === 'metric' ? 'imperial' : 'metric';
    const label = document.getElementById('unit-label');
    if (label) label.textContent = appState.unitSystem === 'metric' ? 'METRIC (KM/H)' : 'IMPERIAL (MPH)';
    applyFiltersAndRender();
    if (document.body.classList.contains('inspector-open')) {
      const list = appState.filteredCars.length ? appState.filteredCars : appState.cars;
      if (list[appState.currentInspectIndex]) populateInspectorUI(list[appState.currentInspectIndex]);
    }
  });

  // Search Input
  document.getElementById('vault-search')?.addEventListener('input', (e) => {
    appState.searchQuery = e.target.value;
    applyFiltersAndRender();
  });

  // Toggle Hero Stage Mode (AXON-01 Anime Concierge vs 3D Garage Car)
  document.getElementById('btn-stage-mode')?.addEventListener('click', () => {
    appState.heroMode = appState.heroMode === 'concierge' ? 'garage-hero' : 'concierge';
    const label = document.getElementById('stage-mode-label');
    if (label) label.textContent = appState.heroMode === 'concierge' ? 'MODE: AXON-01' : 'MODE: 3D GARAGE';
    if (appState.cars[0]) appState.sceneApi?.loadHeroCar(appState.cars[0]);
    appState.sceneApi?.setHeroMode(appState.heroMode);
  });

  // Inspect Featured 3D Button
  document.getElementById('btn-inspect-featured')?.addEventListener('click', () => {
    openInspectorByIndex(0);
  });

  loadGarageData();

  // Lazy 3D Canvas Bootstrap via requestIdleCallback (0ms text paint first!)
  if ('requestIdleCallback' in window) {
    requestIdleCallback(() => bootstrap3DStage(), { timeout: 600 });
  } else {
    setTimeout(bootstrap3DStage, 50);
  }
});
