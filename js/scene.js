import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createAnimeConcierge } from './anime-entity.js';
import { createCarGarageRig } from './car-rig.js';

function damp(current, target, lambda, dt) {
  return THREE.MathUtils.lerp(current, target, 1 - Math.exp(-lambda * dt));
}

function createFloorShadowTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createRadialGradient(
    size / 2, size / 2, 10,
    size / 2, size / 2, size / 2
  );
  grad.addColorStop(0, 'rgba(255, 255, 255, 0.16)');
  grad.addColorStop(0.42, 'rgba(255, 255, 255, 0.05)');
  grad.addColorStop(0.75, 'rgba(0, 0, 0, 0.25)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function buildStudioEnvironment(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const studioScene = new THREE.Scene();
  studioScene.background = new THREE.Color(0x050505);

  const softboxMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const rimPanelMat = new THREE.MeshBasicMaterial({ color: 0xc8c8d4 });

  const overhead = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), softboxMat);
  overhead.position.set(0, 7, 0);
  overhead.rotation.x = Math.PI / 2;
  studioScene.add(overhead);

  const leftPanel = new THREE.Mesh(new THREE.PlaneGeometry(8, 10), rimPanelMat);
  leftPanel.position.set(-8, 2, -2);
  leftPanel.lookAt(0, 0, 0);
  studioScene.add(leftPanel);

  const rightPanel = new THREE.Mesh(new THREE.PlaneGeometry(8, 10), softboxMat);
  rightPanel.position.set(8, 3, 2);
  rightPanel.lookAt(0, 0, 0);
  studioScene.add(rightPanel);

  const envRT = pmrem.fromScene(studioScene, 0.04);
  pmrem.dispose();
  return envRT.texture;
}

export function initAxonScene({ canvas, stageEl, onEntityHoverChange, onStateLabelChange }) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance'
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  const scene = new THREE.Scene();
  scene.environment = buildStudioEnvironment(renderer);

  const camera = new THREE.PerspectiveCamera(
    42,
    window.innerWidth / window.innerHeight,
    0.1,
    100
  );
  camera.position.set(0, 1.35, 4.6);

  // OrbitControls (Active during 3D Garage Inspection)
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.enablePan = false;
  controls.minDistance = 2.2;
  controls.maxDistance = 8.5;
  controls.maxPolarAngle = Math.PI * 0.49;
  controls.minPolarAngle = 0.25;
  controls.enabled = false;

  // =========================================================================
  // Studio Key / Fill / Rim Lighting
  // =========================================================================
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.28);
  scene.add(ambientLight);

  const keyLight = new THREE.DirectionalLight(0xffffff, 2.3);
  keyLight.position.set(4, 6, 5);
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0xd8d8e8, 0.85);
  fillLight.position.set(-5, 3, 4);
  scene.add(fillLight);

  const rimLight = new THREE.DirectionalLight(0xffffff, 2.0);
  rimLight.position.set(-2, 4, -5);
  scene.add(rimLight);

  // Alpha-Faded Studio Floor Disc
  const floorShadow = new THREE.Mesh(
    new THREE.CircleGeometry(3.2, 48),
    new THREE.MeshBasicMaterial({
      map: createFloorShadowTexture(),
      transparent: true,
      depthWrite: false
    })
  );
  floorShadow.rotation.x = -Math.PI / 2;
  floorShadow.position.y = -0.01;
  scene.add(floorShadow);

  // =========================================================================
  // 3D Subjects: AXON-01 Anime Concierge + Procedural Garage Car Rig
  // =========================================================================
  const animeEntity = createAnimeConcierge();
  const carRig = createCarGarageRig();

  scene.add(animeEntity.group);
  scene.add(carRig.group);

  carRig.group.visible = false;

  // =========================================================================
  // Stage & Interaction State
  // =========================================================================
  const state = {
    mode: 'concierge', // 'concierge' | 'garage-hero' | 'inspector'
    section: 'hero',
    isInspectorOpen: false,
    pointerNdc: new THREE.Vector2(0, 0),
    tiltOffset: new THREE.Vector2(0, 0),
    lastPointerMoveAt: performance.now(),
    isAsleep: false,
    isHovered: false,
    camTargetPos: new THREE.Vector3(0, 1.35, 4.6),
    camLookAt: new THREE.Vector3(0, 1.15, 0),
    camCurrentLookAt: new THREE.Vector3(0, 1.15, 0),
    orbitGlideActive: false,
    rafId: null,
    isPaused: false
  };

  const raycaster = new THREE.Raycaster();
  const clock = new THREE.Clock();

  function getResponsiveSubjectX() {
    if (state.mode === 'inspector') return 0;
    if (window.innerWidth < 1024) return 0;
    if (state.section === 'hero') return 1.18;
    if (state.section === 'telemetry') return 1.48;
    return 1.55;
  }

  function updateCameraFraming() {
    if (state.isInspectorOpen) return;

    if (state.mode === 'garage-hero') {
      const xOffset = window.innerWidth < 1024 ? 0 : 1.05;
      carRig.group.position.set(xOffset, 0.18, 0);
      carRig.group.scale.setScalar(window.innerWidth < 1024 ? 0.65 : 0.78);
      floorShadow.position.set(xOffset, 0.16, 0);
      state.camTargetPos.set(0.15, 1.55, 5.1);
      state.camLookAt.set(xOffset * 0.45, 0.55, 0);
      return;
    }

    const xOffset = getResponsiveSubjectX();
    animeEntity.group.position.set(xOffset, 0.05, 0);
    floorShadow.position.set(xOffset, 0.04, 0);

    if (state.section === 'hero') {
      state.camTargetPos.set(0, 1.38, 4.4);
      state.camLookAt.set(xOffset * 0.52, 1.18, 0);
    } else if (state.section === 'telemetry') {
      state.camTargetPos.set(-0.4, 1.48, 4.9);
      state.camLookAt.set(xOffset * 0.65, 1.12, 0);
    } else {
      state.camTargetPos.set(-0.6, 1.6, 5.4);
      state.camLookAt.set(xOffset * 0.75, 1.05, 0);
    }
  }

  function setHeroMode(mode) {
    if (state.isInspectorOpen) return;
    state.mode = mode; // 'concierge' or 'garage-hero'
    animeEntity.group.visible = mode === 'concierge';
    carRig.group.visible = mode === 'garage-hero';
    updateCameraFraming();
  }

  function openCarInspector(carData) {
    state.isInspectorOpen = true;
    state.mode = 'inspector';
    animeEntity.group.visible = false;
    carRig.group.visible = true;
    carRig.group.position.set(0, 0, 0);
    carRig.group.scale.setScalar(1.0);
    floorShadow.position.set(0, -0.02, 0);

    carRig.loadCar(carData);

    stageEl.classList.add('interactive-active');
    controls.enabled = true;
    focusHotspot('overview');
  }

  function closeCarInspector(restoreMode = 'concierge') {
    state.isInspectorOpen = false;
    controls.enabled = false;
    stageEl.classList.remove('interactive-active');
    setHeroMode(restoreMode);
  }

  function focusHotspot(hotspotName) {
    const { pos, target } = carRig.getHotspotCamera(hotspotName);
    state.camTargetPos.set(pos[0], pos[1], pos[2]);
    state.camLookAt.set(target[0], target[1], target[2]);
    state.orbitGlideActive = true;
  }

  function setSection(sectionName) {
    if (state.section !== sectionName) {
      state.section = sectionName;
      if (!state.isInspectorOpen) {
        animeEntity.triggerNod();
        updateCameraFraming();
      }
    }
  }

  // =========================================================================
  // Pointer, Touch-Drag, Tilt & Raycast Reactions
  // =========================================================================
  function wakeEntity() {
    state.lastPointerMoveAt = performance.now();
    if (state.isAsleep) {
      state.isAsleep = false;
      animeEntity.setAsleep(false);
      onStateLabelChange?.('CONCIERGE: ONLINE');
    }
  }

  function updatePointer(clientX, clientY) {
    state.pointerNdc.x = (clientX / window.innerWidth) * 2 - 1;
    state.pointerNdc.y = -(clientY / window.innerHeight) * 2 + 1;
    wakeEntity();
  }

  window.addEventListener('pointermove', (e) => {
    updatePointer(e.clientX, e.clientY);
  }, { passive: true });

  window.addEventListener('touchmove', (e) => {
    if (e.touches && e.touches[0]) {
      updatePointer(e.touches[0].clientX, e.touches[0].clientY);
    }
  }, { passive: true });

  window.addEventListener('deviceorientation', (e) => {
    if (typeof e.gamma === 'number' && typeof e.beta === 'number') {
      state.tiltOffset.x = THREE.MathUtils.clamp(e.gamma / 45, -1, 1);
      state.tiltOffset.y = THREE.MathUtils.clamp((e.beta - 35) / 45, -1, 1);
    }
  }, { passive: true });

  function raycastConcierge(clientX, clientY) {
    if (state.mode !== 'concierge' || state.isInspectorOpen) return false;
    const ndc = new THREE.Vector2(
      (clientX / window.innerWidth) * 2 - 1,
      -(clientY / window.innerHeight) * 2 + 1
    );
    raycaster.setFromCamera(ndc, camera);
    const hits = raycaster.intersectObjects(animeEntity.hitMeshes, false);
    return hits.length > 0;
  }

  window.addEventListener('click', (e) => {
    if (e.target.closest('button, a, input, .inspector-header, .inspector-footer-grid, .tour-hud')) return;
    if (raycastConcierge(e.clientX, e.clientY)) {
      wakeEntity();
      animeEntity.triggerWave();
      onStateLabelChange?.('CONCIERGE: GREETING');
    }
  });

  window.addEventListener('dblclick', (e) => {
    if (e.target.closest('button, a, input, .inspector-header, .inspector-footer-grid, .tour-hud')) return;
    if (raycastConcierge(e.clientX, e.clientY)) {
      wakeEntity();
      animeEntity.triggerSpinFlare();
      onStateLabelChange?.('CONCIERGE: REACTOR FLARE');
    }
  });

  // Cancel automatic hotspot glide if user manually grabs OrbitControls
  controls.addEventListener('start', () => {
    state.orbitGlideActive = false;
  });

  // Resize Handling
  function handleResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    updateCameraFraming();
  }
  window.addEventListener('resize', handleResize);

  // bfcache Safe Lifecycle
  window.addEventListener('pagehide', () => {
    state.isPaused = true;
    if (state.rafId) {
      cancelAnimationFrame(state.rafId);
      state.rafId = null;
    }
  });

  window.addEventListener('pageshow', (e) => {
    if (e.persisted || state.isPaused) {
      state.isPaused = false;
      clock.getDelta();
      handleResize();
      startLoop();
    }
  });

  // =========================================================================
  // Main Render Loop
  // =========================================================================
  function animate() {
    if (state.isPaused) return;
    state.rafId = requestAnimationFrame(animate);

    const dt = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.elapsedTime;
    const idleSeconds = (performance.now() - state.lastPointerMoveAt) / 1000;

    // 11-Second Standby Sleep Mode
    if (!state.isInspectorOpen && state.mode === 'concierge') {
      if (idleSeconds > 11 && !state.isAsleep) {
        state.isAsleep = true;
        animeEntity.setAsleep(true);
        onStateLabelChange?.('CONCIERGE: STANDBY SLEEP');
      }

      // Raycast Hover Detection
      raycaster.setFromCamera(state.pointerNdc, camera);
      const hoveredNow = raycaster.intersectObjects(animeEntity.hitMeshes, false).length > 0;
      if (hoveredNow !== state.isHovered) {
        state.isHovered = hoveredNow;
        animeEntity.setHovered(hoveredNow);
        onEntityHoverChange?.(hoveredNow);
      }
    } else if (state.isHovered) {
      state.isHovered = false;
      animeEntity.setHovered(false);
      onEntityHoverChange?.(false);
    }

    // Update Active 3D Entities
    if (animeEntity.group.visible) {
      animeEntity.update(dt, elapsed, state.pointerNdc, idleSeconds, state.tiltOffset);
    }

    if (carRig.group.visible) {
      carRig.update(dt, elapsed);
    }

    // Camera Glide vs OrbitControls
    if (state.isInspectorOpen) {
      if (state.orbitGlideActive) {
        camera.position.lerp(state.camTargetPos, 1 - Math.exp(-6 * dt));
        controls.target.lerp(state.camLookAt, 1 - Math.exp(-6 * dt));
        if (camera.position.distanceTo(state.camTargetPos) < 0.04) {
          state.orbitGlideActive = false;
        }
      }
      controls.update();
    } else {
      camera.position.lerp(state.camTargetPos, 1 - Math.exp(-4.5 * dt));
      state.camCurrentLookAt.lerp(state.camLookAt, 1 - Math.exp(-5.0 * dt));
      camera.lookAt(state.camCurrentLookAt);
    }

    renderer.render(scene, camera);
  }

  function startLoop() {
    if (!state.rafId) {
      clock.start();
      animate();
    }
  }

  // Initial Hero Emergence & Greeting
  updateCameraFraming();
  animeEntity.triggerEntrance();
  onStateLabelChange?.('CONCIERGE: ONLINE');
  startLoop();

  return {
    animeEntity,
    carRig,
    setHeroMode,
    setSection,
    openCarInspector,
    closeCarInspector,
    focusHotspot,
    setButtonTilt: (active) => animeEntity.setButtonTilt(active),
    setCarControls: (opts) => carRig.setControls(opts),
    loadHeroCar: (carData) => carRig.loadCar(carData)
  };
}
