import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

function damp(current, target, lambda, dt) {
  return THREE.MathUtils.lerp(current, target, 1 - Math.exp(-lambda * dt));
}

export function createCarGarageRig() {
  const group = new THREE.Group();
  group.name = 'AXON_Garage_Turntable';

  // =========================================================================
  // Garage Turntable Platform & Hydraulic Inspection Pads
  // =========================================================================
  const turntablePivot = new THREE.Group();
  group.add(turntablePivot);

  const daisMat = new THREE.MeshPhysicalMaterial({
    color: 0x0b0b0e,
    roughness: 0.25,
    metalness: 0.85,
    clearcoat: 0.7
  });

  const rimGlowMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xffffff,
    emissiveIntensity: 1.5,
    roughness: 0.1
  });

  const daisMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(2.75, 2.9, 0.12, 64),
    daisMat
  );
  daisMesh.position.y = -0.06;
  turntablePivot.add(daisMesh);

  const outerRing = new THREE.Mesh(
    new THREE.TorusGeometry(2.74, 0.015, 12, 96),
    rimGlowMat
  );
  outerRing.rotation.x = Math.PI / 2;
  outerRing.position.y = 0.005;
  turntablePivot.add(outerRing);

  // Turntable Degree Tick Marks
  for (let i = 0; i < 24; i++) {
    const angle = (i / 24) * Math.PI * 2;
    const tick = new THREE.Mesh(
      new THREE.BoxGeometry(0.02, 0.006, i % 6 === 0 ? 0.22 : 0.1),
      rimGlowMat
    );
    tick.position.set(Math.sin(angle) * 2.52, 0.004, Math.cos(angle) * 2.52);
    tick.rotation.y = angle;
    turntablePivot.add(tick);
  }

  // Hydraulic Lift Columns
  const liftPads = [];
  const padMat = new THREE.MeshPhysicalMaterial({
    color: 0x55555e,
    roughness: 0.2,
    metalness: 0.9
  });

  [
    [-0.72, -1.05],
    [0.72, -1.05],
    [-0.72, 1.05],
    [0.72, 1.05]
  ].forEach(([px, pz]) => {
    const pad = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.095, 0.45, 16),
      padMat
    );
    pad.position.set(px, -0.22, pz);
    turntablePivot.add(pad);
    liftPads.push(pad);
  });

  // =========================================================================
  // Vehicle Container & Dynamic Materials
  // =========================================================================
  const carRoot = new THREE.Group();
  turntablePivot.add(carRoot);

  const chassisBodyMat = new THREE.MeshPhysicalMaterial({
    color: 0x121216,
    roughness: 0.16,
    metalness: 0.85,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
    transparent: false,
    opacity: 1.0
  });

  const carbonTrimMat = new THREE.MeshPhysicalMaterial({
    color: 0x1d1d22,
    roughness: 0.42,
    metalness: 0.55,
    clearcoat: 0.4
  });

  const canopyGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0x09090d,
    roughness: 0.04,
    metalness: 0.12,
    transmission: 0.55,
    transparent: true,
    opacity: 0.82,
    clearcoat: 1.0
  });

  const alloyMat = new THREE.MeshPhysicalMaterial({
    color: 0xd6d6de,
    roughness: 0.18,
    metalness: 0.95
  });

  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x09090a,
    roughness: 0.85,
    metalness: 0.08
  });

  const ledMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xffffff,
    emissiveIntensity: 2.2,
    roughness: 0.1
  });

  const coreMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xffffff,
    emissiveIntensity: 1.9,
    roughness: 0.15
  });

  let wheelSpinners = [];
  let coreMeshRef = null;
  let currentCarMeta = null;

  const animState = {
    turntableActive: true,
    wheelsActive: true,
    liftActive: false,
    xrayActive: false,
    liftHeight: 0,
    xrayBlend: 0
  };

  function clearCarMeshes() {
    while (carRoot.children.length > 0) {
      const child = carRoot.children[0];
      carRoot.remove(child);
    }
    wheelSpinners = [];
    coreMeshRef = null;
  }

  function buildWing(style, W, L, H, rideY) {
    const wingGroup = new THREE.Group();
    const rearZ = -L * 0.45;
    const deckY = rideY + H * 0.58;

    if (style === 'lip') {
      const lip = new THREE.Mesh(
        new RoundedBoxGeometry(W * 0.84, 0.05, 0.18, 2, 0.015),
        carbonTrimMat
      );
      lip.position.set(0, deckY + 0.04, rearZ + 0.04);
      lip.rotation.x = -0.22;
      wingGroup.add(lip);
      return wingGroup;
    }

    if (style === 'twin-fin') {
      [-1, 1].forEach((side) => {
        const fin = new THREE.Mesh(
          new RoundedBoxGeometry(0.035, 0.34, 0.58, 2, 0.01),
          carbonTrimMat
        );
        fin.position.set(side * (W * 0.28), deckY + 0.14, rearZ + 0.16);
        fin.rotation.x = -0.15;
        wingGroup.add(fin);
      });
      return wingGroup;
    }

    const wingHeight = style === 'gt-swan' ? 0.36 : style === 'box' ? 0.28 : 0.24;
    const wingSpan = style === 'gt-swan' ? W * 0.98 : W * 0.9;

    const blade = new THREE.Mesh(
      new RoundedBoxGeometry(wingSpan, 0.04, 0.28, 3, 0.012),
      carbonTrimMat
    );
    blade.position.set(0, deckY + wingHeight, rearZ);
    blade.rotation.x = -0.14;
    wingGroup.add(blade);

    [-1, 1].forEach((side) => {
      const pylon = new THREE.Mesh(
        new RoundedBoxGeometry(0.03, wingHeight + 0.06, 0.12, 2, 0.008),
        alloyMat
      );
      pylon.position.set(side * (W * 0.22), deckY + wingHeight * 0.5, rearZ + 0.03);
      pylon.rotation.x = style.includes('swan') ? 0.24 : -0.1;
      wingGroup.add(pylon);

      const endplate = new THREE.Mesh(
        new RoundedBoxGeometry(0.025, 0.18, 0.34, 2, 0.008),
        chassisBodyMat
      );
      endplate.position.set(side * (wingSpan * 0.5), deckY + wingHeight - 0.01, rearZ);
      wingGroup.add(endplate);
    });

    return wingGroup;
  }

  function buildWheel(radius, width, spokes) {
    const wheelGroup = new THREE.Group();

    const tire = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius, width, 32),
      tireMat
    );
    tire.rotation.z = Math.PI / 2;
    wheelGroup.add(tire);

    const rimRadius = radius * 0.72;
    const barrel = new THREE.Mesh(
      new THREE.CylinderGeometry(rimRadius, rimRadius, width * 0.88, 28),
      alloyMat
    );
    barrel.rotation.z = Math.PI / 2;
    wheelGroup.add(barrel);

    // Brake Rotor Disc
    const rotor = new THREE.Mesh(
      new THREE.CylinderGeometry(rimRadius * 0.78, rimRadius * 0.78, width * 0.25, 24),
      carbonTrimMat
    );
    rotor.rotation.z = Math.PI / 2;
    wheelGroup.add(rotor);

    // Procedural Alloy Spokes
    for (let i = 0; i < spokes; i++) {
      const angle = (i / spokes) * Math.PI * 2;
      const spoke = new THREE.Mesh(
        new THREE.BoxGeometry(0.03, rimRadius * 1.85, 0.028),
        alloyMat
      );
      spoke.position.x = width * 0.45;
      spoke.rotation.x = angle;
      wheelGroup.add(spoke);
    }

    // Center-Lock Nut
    const centerLock = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.055, width * 0.96, 12),
      ledMat
    );
    centerLock.rotation.z = Math.PI / 2;
    wheelGroup.add(centerLock);

    return wheelGroup;
  }

  function loadCar(carData) {
    clearCarMeshes();
    currentCarMeta = carData;

    const p = carData.procedural3D || {};
    const L = (p.length || 4.6) * 0.84;
    const W = (p.width || 1.96) * 0.84;
    const H = (p.height || 1.12) * 0.84;
    const rideY = p.rideHeight || 0.15;
    const wheelRadius = p.bodyStyle === 'hypercar' ? 0.31 : 0.32;
    const wheelWidth = 0.24;

    // 1. Carbon Underfloor Splitter & Diffuser
    const floor = new THREE.Mesh(
      new RoundedBoxGeometry(W * 0.98, 0.06, L * 1.02, 3, 0.02),
      carbonTrimMat
    );
    floor.position.set(0, rideY + 0.03, 0);
    carRoot.add(floor);

    // Front Splitter Highlight Strip
    const splitterLip = new THREE.Mesh(
      new RoundedBoxGeometry(W * 0.92, 0.015, 0.08, 2, 0.006),
      ledMat
    );
    splitterLip.position.set(0, rideY + 0.025, L * 0.51);
    carRoot.add(splitterLip);

    // Rear Diffuser Strakes
    for (let i = -2; i <= 2; i++) {
      const strake = new THREE.Mesh(
        new THREE.BoxGeometry(0.025, 0.12, 0.24),
        carbonTrimMat
      );
      strake.position.set(i * (W * 0.16), rideY + 0.07, -L * 0.48);
      carRoot.add(strake);
    }

    // 2. Main Sculpted Lower Tub
    const mainBody = new THREE.Mesh(
      new RoundedBoxGeometry(W * 0.95, H * 0.44, L * 0.92, 4, 0.09),
      chassisBodyMat
    );
    mainBody.position.set(0, rideY + H * 0.28, 0);
    carRoot.add(mainBody);

    // Sculpted Front Hood Slope
    const hood = new THREE.Mesh(
      new RoundedBoxGeometry(W * 0.82, H * 0.22, L * 0.38, 4, 0.07),
      chassisBodyMat
    );
    hood.position.set(0, rideY + H * 0.39, L * 0.25);
    hood.rotation.x = 0.14;
    carRoot.add(hood);

    // Front & Rear Fender Haunches
    [-1, 1].forEach((side) => {
      const frontFender = new THREE.Mesh(
        new RoundedBoxGeometry(W * 0.24, H * 0.34, L * 0.34, 4, 0.08),
        chassisBodyMat
      );
      frontFender.position.set(side * W * 0.38, rideY + H * 0.35, L * 0.28);
      carRoot.add(frontFender);

      const rearHaunch = new THREE.Mesh(
        new RoundedBoxGeometry(W * 0.26, H * 0.4, L * 0.38, 4, 0.09),
        chassisBodyMat
      );
      rearHaunch.position.set(side * W * 0.37, rideY + H * 0.4, -L * 0.26);
      carRoot.add(rearHaunch);
    });

    // 3. Teardrop Glass Canopy
    const cabinOffsetZ = p.bodyStyle === 'jdm' || p.bodyStyle === 'classic' ? -L * 0.04 : L * 0.04;
    const canopy = new THREE.Mesh(
      new RoundedBoxGeometry(W * 0.64, H * 0.46, L * 0.48, 5, 0.18),
      canopyGlassMat
    );
    canopy.position.set(0, rideY + H * 0.66, cabinOffsetZ);
    carRoot.add(canopy);

    // Roof Spine / Snorkel Intake (for Track & Hypercars)
    if (p.bodyStyle === 'hypercar' || p.bodyStyle === 'track') {
      const roofScoop = new THREE.Mesh(
        new RoundedBoxGeometry(0.16, 0.1, L * 0.28, 3, 0.03),
        carbonTrimMat
      );
      roofScoop.position.set(0, rideY + H * 0.88, -L * 0.12);
      carRoot.add(roofScoop);
    }

    // 4. Optical LED Headlights & Full-Width Rear Light Blade
    [-1, 1].forEach((side) => {
      const headlamp = new THREE.Mesh(
        new RoundedBoxGeometry(W * 0.2, 0.025, 0.1, 2, 0.01),
        ledMat
      );
      headlamp.position.set(side * W * 0.33, rideY + H * 0.36, L * 0.47);
      headlamp.rotation.y = side * -0.22;
      carRoot.add(headlamp);
    });

    const tailBar = new THREE.Mesh(
      new RoundedBoxGeometry(W * 0.84, 0.024, 0.04, 2, 0.01),
      ledMat
    );
    tailBar.position.set(0, rideY + H * 0.46, -L * 0.47);
    carRoot.add(tailBar);

    // 5. Rear Aero Wing
    const wing = buildWing(p.wing || 'swan', W, L, H, rideY);
    carRoot.add(wing);

    // 6. Exposed Internal Powertrain Core (Visible on X-Ray Mode)
    const engineGroup = new THREE.Group();
    const engineZ = p.bodyStyle === 'jdm' ? L * 0.24 : -L * 0.2;
    engineGroup.position.set(0, rideY + H * 0.34, engineZ);
    carRoot.add(engineGroup);

    const coreGlow = new THREE.Mesh(
      new RoundedBoxGeometry(W * 0.34, H * 0.24, L * 0.22, 3, 0.05),
      coreMat
    );
    engineGroup.add(coreGlow);
    coreMeshRef = coreGlow;

    for (let c = -2; c <= 2; c++) {
      const bank = new THREE.Mesh(
        new THREE.CylinderGeometry(0.042, 0.042, 0.22, 12),
        alloyMat
      );
      bank.position.set(c * 0.08, 0.06, 0);
      bank.rotation.x = 0.25;
      engineGroup.add(bank);
    }

    // 7. 4 Animated Wheels
    const axleFrontZ = L * 0.31;
    const axleRearZ = -L * 0.31;
    const trackX = W * 0.47;

    [
      { x: -trackX, z: axleFrontZ, flip: false },
      { x: trackX, z: axleFrontZ, flip: true },
      { x: -trackX, z: axleRearZ, flip: false },
      { x: trackX, z: axleRearZ, flip: true }
    ].forEach(({ x, z, flip }) => {
      const wheelPivot = new THREE.Group();
      wheelPivot.position.set(x, wheelRadius, z);
      const wheel = buildWheel(wheelRadius, wheelWidth, p.wheelSpokes || 7);
      if (flip) wheel.rotation.y = Math.PI;
      wheelPivot.add(wheel);
      carRoot.add(wheelPivot);
      wheelSpinners.push({ wheel, flip });
    });

    coreMat.emissiveIntensity = (p.coreGlow || 1.0) * 1.6;
  }

  function setControls({ turntable, wheels, lift, xray }) {
    if (typeof turntable === 'boolean') animState.turntableActive = turntable;
    if (typeof wheels === 'boolean') animState.wheelsActive = wheels;
    if (typeof lift === 'boolean') animState.liftActive = lift;
    if (typeof xray === 'boolean') animState.xrayActive = xray;
  }

  function getHotspotCamera(hotspot) {
    switch (hotspot) {
      case 'engine':
        return { pos: [2.2, 1.55, -2.5], target: [0, 0.55, -0.5] };
      case 'aero':
        return { pos: [-2.4, 1.45, -2.7], target: [0, 0.72, -1.3] };
      case 'wheels':
        return { pos: [2.35, 0.65, 1.55], target: [0.65, 0.35, 1.0] };
      case 'overview':
      default:
        return { pos: [3.65, 1.72, 3.85], target: [0, 0.55, 0] };
    }
  }

  function update(dt, elapsed) {
    if (animState.turntableActive) {
      turntablePivot.rotation.y += dt * 0.34;
    }

    if (animState.wheelsActive) {
      wheelSpinners.forEach(({ wheel, flip }) => {
        wheel.rotation.x += dt * (flip ? -5.5 : 5.5);
      });
    }

    // Hydraulic Inspection Lift Animation
    const targetLift = animState.liftActive ? 0.42 : 0;
    animState.liftHeight = damp(animState.liftHeight, targetLift, 5.5, dt);
    carRoot.position.y = animState.liftHeight;
    liftPads.forEach((pad) => {
      pad.position.y = -0.22 + animState.liftHeight * 0.95;
    });

    // X-Ray Core Mode (Shell turns translucent, engine core pulses brightly)
    const targetXray = animState.xrayActive ? 1 : 0;
    animState.xrayBlend = damp(animState.xrayBlend, targetXray, 6.0, dt);
    chassisBodyMat.transparent = animState.xrayBlend > 0.04;
    chassisBodyMat.opacity = THREE.MathUtils.lerp(1.0, 0.24, animState.xrayBlend);
    chassisBodyMat.depthWrite = animState.xrayBlend < 0.2;

    if (coreMeshRef) {
      const baseCore = (currentCarMeta?.procedural3D?.coreGlow || 1.0) * 1.4;
      coreMat.emissiveIntensity = baseCore + animState.xrayBlend * 2.4 + Math.sin(elapsed * 4.5) * 0.35;
    }
  }

  return {
    group,
    loadCar,
    setControls,
    getHotspotCamera,
    update
  };
}
