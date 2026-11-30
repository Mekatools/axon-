import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function damp(current, target, lambda, dt) {
  return THREE.MathUtils.lerp(current, target, 1 - Math.exp(-lambda * dt));
}

export function createAnimeConcierge() {
  const group = new THREE.Group();
  group.name = 'AXON_01_Concierge';

  const root = new THREE.Group();
  group.add(root);

  const hitMeshes = [];
  const registerHit = (mesh) => {
    hitMeshes.push(mesh);
    return mesh;
  };

  // =========================================================================
  // Luxury Monochrome Physical Materials
  // =========================================================================
  const porcelainMat = new THREE.MeshPhysicalMaterial({
    color: 0xf4f4f6,
    roughness: 0.24,
    metalness: 0.08,
    clearcoat: 0.65,
    clearcoatRoughness: 0.18
  });

  const obsidianArmorMat = new THREE.MeshPhysicalMaterial({
    color: 0x111114,
    roughness: 0.22,
    metalness: 0.78,
    clearcoat: 0.9,
    clearcoatRoughness: 0.12
  });

  const matteSuitMat = new THREE.MeshPhysicalMaterial({
    color: 0x1a1a1f,
    roughness: 0.55,
    metalness: 0.25,
    clearcoat: 0.15
  });

  const hairMat = new THREE.MeshPhysicalMaterial({
    color: 0x0d0d10,
    roughness: 0.18,
    metalness: 0.45,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08
  });

  const silverTrimMat = new THREE.MeshPhysicalMaterial({
    color: 0xd8d8df,
    roughness: 0.15,
    metalness: 0.95
  });

  const opticalGlowMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xffffff,
    emissiveIntensity: 1.85,
    roughness: 0.1,
    metalness: 0.1
  });

  const reactorGlowMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xffffff,
    emissiveIntensity: 1.6,
    roughness: 0.1,
    metalness: 0.0
  });

  const eyeIrisMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xffffff,
    emissiveIntensity: 1.75,
    roughness: 0.05
  });

  const darkEyeMat = new THREE.MeshStandardMaterial({
    color: 0x060608,
    roughness: 0.12,
    metalness: 0.3
  });

  const visorGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0x111116,
    roughness: 0.06,
    metalness: 0.1,
    transmission: 0.6,
    transparent: true,
    opacity: 0.72,
    clearcoat: 1.0
  });

  // =========================================================================
  // Hierarchical Pivot Tree
  // =========================================================================
  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  const torsoPivot = new THREE.Group();
  torsoPivot.position.set(0, 1.02, 0);
  bodyPivot.add(torsoPivot);

  // Lower Bodysuit & Slender Waist
  const waistMesh = registerHit(new THREE.Mesh(
    new THREE.CylinderGeometry(0.145, 0.175, 0.26, 24),
    matteSuitMat
  ));
  waistMesh.position.y = 0.08;
  torsoPivot.add(waistMesh);

  // Upper Bodice Porcelain Armor
  const chestMesh = registerHit(new THREE.Mesh(
    new THREE.CapsuleGeometry(0.185, 0.16, 12, 24),
    porcelainMat
  ));
  chestMesh.scale.set(1.06, 1.0, 0.82);
  chestMesh.position.y = 0.29;
  torsoPivot.add(chestMesh);

  // Sleek Obsidian Collar & Shoulder Harness
  const collarMesh = new THREE.Mesh(
    new THREE.TorusGeometry(0.135, 0.022, 12, 32),
    obsidianArmorMat
  );
  collarMesh.rotation.x = Math.PI * 0.45;
  collarMesh.position.set(0, 0.44, 0.01);
  torsoPivot.add(collarMesh);

  // Chest Reactor Core (Flares on Double-Click)
  const reactorHousing = new THREE.Mesh(
    new THREE.TorusGeometry(0.062, 0.014, 14, 32),
    silverTrimMat
  );
  reactorHousing.position.set(0, 0.31, 0.155);
  torsoPivot.add(reactorHousing);

  const reactorCore = new THREE.Mesh(
    new THREE.SphereGeometry(0.044, 20, 20),
    reactorGlowMat
  );
  reactorCore.scale.set(1, 1, 0.45);
  reactorCore.position.set(0, 0.31, 0.155);
  torsoPivot.add(reactorCore);

  // Cyber Aero-Skirt / Peplum
  const skirtGroup = new THREE.Group();
  skirtGroup.position.set(0, -0.02, 0);
  torsoPivot.add(skirtGroup);

  const skirtBase = registerHit(new THREE.Mesh(
    new THREE.CylinderGeometry(0.185, 0.34, 0.28, 28, 1, true),
    obsidianArmorMat
  ));
  skirtBase.material = obsidianArmorMat.clone();
  skirtBase.material.side = THREE.DoubleSide;
  skirtBase.position.y = -0.08;
  skirtGroup.add(skirtBase);

  const skirtHemRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.34, 0.008, 10, 40),
    opticalGlowMat
  );
  skirtHemRing.rotation.x = Math.PI / 2;
  skirtHemRing.position.y = -0.22;
  skirtGroup.add(skirtHemRing);

  // Side Hip Aero-Fins
  [-1, 1].forEach((side) => {
    const fin = new THREE.Mesh(
      new RoundedBoxGeometry(0.04, 0.24, 0.16, 3, 0.015),
      porcelainMat
    );
    fin.position.set(side * 0.23, -0.06, -0.02);
    fin.rotation.z = side * -0.26;
    skirtGroup.add(fin);
  });

  // =========================================================================
  // Articulated Legs & Cyber Boots
  // =========================================================================
  function buildLeg(side) {
    const legPivot = new THREE.Group();
    legPivot.position.set(side * 0.115, 0.94, 0);
    bodyPivot.add(legPivot);

    const thigh = registerHit(new THREE.Mesh(
      new THREE.CapsuleGeometry(0.068, 0.34, 10, 18),
      matteSuitMat
    ));
    thigh.position.y = -0.22;
    legPivot.add(thigh);

    const boot = registerHit(new THREE.Mesh(
      new THREE.CapsuleGeometry(0.064, 0.38, 10, 18),
      obsidianArmorMat
    ));
    boot.position.y = -0.62;
    legPivot.add(boot);

    const kneeRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.068, 0.009, 10, 24),
      opticalGlowMat
    );
    kneeRing.rotation.x = Math.PI / 2;
    kneeRing.position.y = -0.43;
    legPivot.add(kneeRing);

    const sole = new THREE.Mesh(
      new RoundedBoxGeometry(0.11, 0.07, 0.21, 3, 0.025),
      porcelainMat
    );
    sole.position.set(0, -0.87, 0.045);
    legPivot.add(sole);

    return legPivot;
  }

  const leftLegPivot = buildLeg(-1);
  const rightLegPivot = buildLeg(1);

  // =========================================================================
  // Articulated Arms (Right arm waves on entrance & click)
  // =========================================================================
  function buildArm(side) {
    const shoulderPivot = new THREE.Group();
    shoulderPivot.position.set(side * 0.255, 0.39, 0);
    torsoPivot.add(shoulderPivot);

    const pauldron = new THREE.Mesh(
      new THREE.SphereGeometry(0.076, 18, 18),
      porcelainMat
    );
    pauldron.scale.set(1.05, 0.85, 0.95);
    shoulderPivot.add(pauldron);

    const upperArm = registerHit(new THREE.Mesh(
      new THREE.CapsuleGeometry(0.044, 0.22, 8, 16),
      matteSuitMat
    ));
    upperArm.position.y = -0.15;
    shoulderPivot.add(upperArm);

    const elbowPivot = new THREE.Group();
    elbowPivot.position.set(0, -0.29, 0);
    shoulderPivot.add(elbowPivot);

    const forearm = registerHit(new THREE.Mesh(
      new THREE.CapsuleGeometry(0.042, 0.22, 8, 16),
      porcelainMat
    ));
    forearm.position.y = -0.14;
    elbowPivot.add(forearm);

    const cuffGlow = new THREE.Mesh(
      new THREE.TorusGeometry(0.046, 0.006, 8, 20),
      opticalGlowMat
    );
    cuffGlow.rotation.x = Math.PI / 2;
    cuffGlow.position.y = -0.24;
    elbowPivot.add(cuffGlow);

    const hand = new THREE.Mesh(
      new THREE.SphereGeometry(0.044, 14, 14),
      obsidianArmorMat
    );
    hand.scale.set(0.85, 1.15, 0.72);
    hand.position.y = -0.31;
    elbowPivot.add(hand);

    return { shoulderPivot, elbowPivot };
  }

  const leftArm = buildArm(-1);
  const rightArm = buildArm(1);

  // Default relaxed arm posture
  leftArm.shoulderPivot.rotation.z = 0.16;
  rightArm.shoulderPivot.rotation.z = -0.16;
  leftArm.elbowPivot.rotation.x = -0.18;
  rightArm.elbowPivot.rotation.x = -0.18;

  // =========================================================================
  // Neck, Head, Expressive Anime Eyes & Sculpted Cyber Hair
  // =========================================================================
  const neck = new THREE.Mesh(
    new THREE.CylinderGeometry(0.052, 0.062, 0.13, 18),
    porcelainMat
  );
  neck.position.set(0, 0.49, 0);
  torsoPivot.add(neck);

  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.56, 0.01);
  torsoPivot.add(headPivot);

  // Anime Face Sphere (slightly tapered chin silhouette)
  const headBase = registerHit(new THREE.Mesh(
    new THREE.SphereGeometry(0.225, 32, 32),
    porcelainMat
  ));
  headBase.scale.set(0.96, 1.03, 0.93);
  headBase.position.y = 0.17;
  headPivot.add(headBase);

  // Subtle Anime Blush / Cheek Cheek-Marks (Monochrome Silver)
  [-1, 1].forEach((side) => {
    const cheekMark = new THREE.Mesh(
      new RoundedBoxGeometry(0.036, 0.008, 0.008, 2, 0.003),
      silverTrimMat
    );
    cheekMark.position.set(side * 0.105, 0.115, 0.186);
    cheekMark.rotation.y = side * 0.42;
    headPivot.add(cheekMark);
  });

  // Eye Tracking Pivot (Tier 1 Fastest Smoothing)
  const eyeTrackingPivot = new THREE.Group();
  eyeTrackingPivot.position.set(0, 0.175, 0.188);
  headPivot.add(eyeTrackingPivot);

  const eyes = [];
  function buildAnimeEye(side) {
    const eyeGroup = new THREE.Group();
    eyeGroup.position.set(side * 0.076, 0, 0);
    eyeGroup.rotation.y = side * 0.24;
    eyeTrackingPivot.add(eyeGroup);

    // Dark Eye Backing
    const sclera = new THREE.Mesh(
      new THREE.SphereGeometry(0.043, 20, 20),
      darkEyeMat
    );
    sclera.scale.set(0.95, 1.24, 0.35);
    eyeGroup.add(sclera);

    // Luminous Glowing Iris
    const iris = new THREE.Mesh(
      new THREE.SphereGeometry(0.03, 18, 18),
      eyeIrisMat
    );
    iris.scale.set(0.92, 1.18, 0.36);
    iris.position.set(0, -0.003, 0.008);
    eyeGroup.add(iris);

    // Inner Pupil
    const pupil = new THREE.Mesh(
      new THREE.SphereGeometry(0.015, 14, 14),
      darkEyeMat
    );
    pupil.scale.set(0.9, 1.15, 0.4);
    pupil.position.set(0, -0.003, 0.014);
    eyeGroup.add(pupil);

    // Signature Anime Sparkle Catchlights
    const catchLightMain = new THREE.Mesh(
      new THREE.SphereGeometry(0.009, 10, 10),
      new THREE.MeshBasicMaterial({ color: 0xffffff })
    );
    catchLightMain.position.set(-0.011, 0.016, 0.019);
    eyeGroup.add(catchLightMain);

    const catchLightMini = new THREE.Mesh(
      new THREE.SphereGeometry(0.0045, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xffffff })
    );
    catchLightMini.position.set(0.012, -0.014, 0.019);
    eyeGroup.add(catchLightMini);

    // Stylized Upper Eyelash Frame
    const lash = new THREE.Mesh(
      new THREE.TorusGeometry(0.044, 0.006, 8, 20, Math.PI * 0.92),
      hairMat
    );
    lash.rotation.z = Math.PI * 0.04;
    lash.scale.set(1.0, 1.22, 0.6);
    lash.position.set(0, 0.004, 0.006);
    eyeGroup.add(lash);

    // Animated Eyelid Shutter (Blinking + Standby Sleep)
    const eyelid = new THREE.Mesh(
      new RoundedBoxGeometry(0.095, 0.06, 0.03, 3, 0.01),
      porcelainMat
    );
    eyelid.position.set(0, 0.068, 0.012);
    eyeGroup.add(eyelid);

    eyes.push({ eyeGroup, iris, eyelid });
  }

  buildAnimeEye(-1);
  buildAnimeEye(1);

  // =========================================================================
  // Sculpted Cyber-Anime Hair Crown, Bangs, Hime Locks & Twin-Tails
  // =========================================================================
  const hairCrown = registerHit(new THREE.Mesh(
    new THREE.SphereGeometry(0.244, 28, 28, 0, Math.PI * 2, 0, Math.PI * 0.62),
    hairMat
  ));
  hairCrown.position.set(0, 0.195, -0.012);
  hairCrown.rotation.x = -0.18;
  headPivot.add(hairCrown);

  // Back Hair Dome
  const backHair = new THREE.Mesh(
    new THREE.SphereGeometry(0.242, 24, 24, 0, Math.PI * 2, Math.PI * 0.25, Math.PI * 0.55),
    hairMat
  );
  backHair.position.set(0, 0.18, -0.028);
  backHair.rotation.x = 0.95;
  headPivot.add(backHair);

  // Swept Anime Bangs Framing Forehead (leaving eyes clear!)
  const bangAngles = [-0.46, -0.23, 0.0, 0.23, 0.46];
  bangAngles.forEach((ang, idx) => {
    const bang = new THREE.Mesh(
      new THREE.ConeGeometry(0.052, 0.18 + (idx % 2) * 0.025, 12),
      hairMat
    );
    bang.position.set(Math.sin(ang) * 0.19, 0.295, Math.cos(ang) * 0.195);
    bang.rotation.x = Math.PI - 0.34;
    bang.rotation.z = -ang * 0.45;
    bang.scale.set(1.0, 1.0, 0.45);
    headPivot.add(bang);
  });

  // Side Cheek Locks ("Hime" framing strands)
  [-1, 1].forEach((side) => {
    const cheekLock = new THREE.Mesh(
      new THREE.ConeGeometry(0.044, 0.34, 12),
      hairMat
    );
    cheekLock.position.set(side * 0.21, 0.09, 0.07);
    cheekLock.rotation.x = Math.PI + 0.08;
    cheekLock.rotation.z = side * 0.14;
    cheekLock.scale.set(0.85, 1.0, 0.55);
    headPivot.add(cheekLock);
  });

  // Cyber Headset Band & Glowing Cat-Ear Telemetry Fins
  const headsetBand = new THREE.Mesh(
    new THREE.TorusGeometry(0.246, 0.013, 10, 32, Math.PI),
    silverTrimMat
  );
  headsetBand.position.set(0, 0.2, 0.0);
  headPivot.add(headsetBand);

  [-1, 1].forEach((side) => {
    const earPod = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.055, 0.04, 18),
      obsidianArmorMat
    );
    earPod.rotation.z = Math.PI / 2;
    earPod.position.set(side * 0.242, 0.19, 0.0);
    headPivot.add(earPod);

    const earGlow = new THREE.Mesh(
      new THREE.TorusGeometry(0.036, 0.005, 8, 20),
      opticalGlowMat
    );
    earGlow.rotation.y = Math.PI / 2;
    earGlow.position.set(side * 0.264, 0.19, 0.0);
    headPivot.add(earGlow);

    // Sleek Geometric Telemetry Ear Fin
    const fin = new THREE.Mesh(
      new THREE.ConeGeometry(0.048, 0.14, 4),
      obsidianArmorMat
    );
    fin.position.set(side * 0.16, 0.43, 0.01);
    fin.rotation.z = side * -0.26;
    fin.rotation.y = Math.PI / 4;
    fin.scale.set(0.7, 1.0, 0.45);
    headPivot.add(fin);

    const finLed = new THREE.Mesh(
      new RoundedBoxGeometry(0.012, 0.07, 0.012, 2, 0.004),
      opticalGlowMat
    );
    finLed.position.set(side * 0.16, 0.42, 0.028);
    finLed.rotation.z = side * -0.26;
    headPivot.add(finLed);
  });

  // Flowing Twin-Tails (Articulated Pivots)
  const twinTails = [];
  [-1, 1].forEach((side) => {
    const tailPivot = new THREE.Group();
    tailPivot.position.set(side * 0.225, 0.28, -0.09);
    headPivot.add(tailPivot);

    const hairRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.042, 0.01, 10, 24),
      opticalGlowMat
    );
    hairRing.rotation.y = side * 0.6;
    tailPivot.add(hairRing);

    const upperTail = registerHit(new THREE.Mesh(
      new THREE.CapsuleGeometry(0.052, 0.34, 10, 16),
      hairMat
    ));
    upperTail.position.set(side * 0.1, -0.2, -0.06);
    upperTail.rotation.z = side * 0.34;
    upperTail.rotation.x = 0.18;
    tailPivot.add(upperTail);

    const tailTip = new THREE.Mesh(
      new THREE.ConeGeometry(0.052, 0.36, 14),
      hairMat
    );
    tailTip.position.set(side * 0.19, -0.5, -0.11);
    tailTip.rotation.x = Math.PI + 0.15;
    tailTip.rotation.z = side * -0.18;
    tailPivot.add(tailTip);

    twinTails.push({ tailPivot, side });
  });

  // =========================================================================
  // Floating Halo Telemetry Ring Behind Shoulders
  // =========================================================================
  const haloPivot = new THREE.Group();
  haloPivot.position.set(0, 1.62, -0.24);
  bodyPivot.add(haloPivot);

  const haloRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.42, 0.009, 12, 64),
    opticalGlowMat
  );
  haloPivot.add(haloRing);

  const haloOuter = new THREE.Mesh(
    new THREE.TorusGeometry(0.49, 0.004, 8, 64, Math.PI * 1.35),
    silverTrimMat
  );
  haloOuter.rotation.z = 0.8;
  haloPivot.add(haloOuter);

  // =========================================================================
  // Animation & Interaction State Machine
  // =========================================================================
  const state = {
    hovered: false,
    asleep: false,
    buttonTilt: false,
    entranceProgress: 0,
    entranceActive: true,
    waveTimer: -1,
    spinTimer: -1,
    nodTimer: -1,
    blinkTimer: 2.5,
    isBlinking: false,
    blinkPhase: 0,
    glanceTimer: 3.0,
    glanceTarget: new THREE.Vector2(0, 0),
    eyeLook: new THREE.Vector2(0, 0),
    headLook: new THREE.Vector2(0, 0),
    bodyLean: new THREE.Vector2(0, 0),
    sleepBlend: 0,
    hoverBlend: 0
  };

  function triggerEntrance() {
    state.entranceActive = true;
    state.entranceProgress = 0;
    state.waveTimer = 0.45;
  }

  function triggerWave() {
    state.waveTimer = 0;
  }

  function triggerSpinFlare() {
    state.spinTimer = 0;
  }

  function triggerNod() {
    state.nodTimer = 0;
  }

  function setHovered(val) {
    state.hovered = val;
  }

  function setButtonTilt(val) {
    state.buttonTilt = val;
  }

  function setAsleep(val) {
    if (state.asleep && !val) {
      // Wake-up blink immediately upon waking
      state.isBlinking = true;
      state.blinkPhase = 0;
    }
    state.asleep = val;
  }

  function update(dt, elapsed, pointerNdc, pointerIdleSeconds, tiltOffset) {
    // 1. Entrance Emergence from Dark Shadow
    if (state.entranceActive) {
      state.entranceProgress = Math.min(1, state.entranceProgress + dt * 0.72);
      const e = smoothstep(0, 1, state.entranceProgress);
      root.position.z = THREE.MathUtils.lerp(-3.4, 0, e);
      root.scale.setScalar(THREE.MathUtils.lerp(0.84, 1.0, e));
      if (state.entranceProgress >= 1) {
        state.entranceActive = false;
      }
    }

    // 2. Sleep & Hover Blends
    state.sleepBlend = damp(state.sleepBlend, state.asleep ? 1 : 0, 4.5, dt);
    state.hoverBlend = damp(state.hoverBlend, state.hovered ? 1 : 0, 8.0, dt);

    // Dim optical glows calmly in standby sleep
    const baseGlow = THREE.MathUtils.lerp(1.75, 0.35, state.sleepBlend);
    opticalGlowMat.emissiveIntensity = baseGlow + state.hoverBlend * 0.65;
    eyeIrisMat.emissiveIntensity = THREE.MathUtils.lerp(1.75, 0.45, state.sleepBlend) + state.hoverBlend * 0.55;

    // 3. Pointer + Idle Glance + Device Tilt Target
    let targetX = pointerNdc.x + (tiltOffset?.x || 0) * 0.35;
    let targetY = pointerNdc.y + (tiltOffset?.y || 0) * 0.25;

    if (pointerIdleSeconds > 2.2 && !state.asleep) {
      state.glanceTimer -= dt;
      if (state.glanceTimer <= 0) {
        state.glanceTimer = 2.4 + Math.random() * 2.5;
        state.glanceTarget.set(
          (Math.random() - 0.5) * 0.45,
          (Math.random() - 0.5) * 0.22
        );
      }
      targetX += state.glanceTarget.x;
      targetY += state.glanceTarget.y;
    }

    if (state.asleep) {
      targetX = 0;
      targetY = -0.35;
    }

    // Multi-tier smoothing (Eyes fastest -> Head -> Torso)
    state.eyeLook.x = damp(state.eyeLook.x, targetX, 16, dt);
    state.eyeLook.y = damp(state.eyeLook.y, targetY, 16, dt);
    state.headLook.x = damp(state.headLook.x, targetX, 7.5, dt);
    state.headLook.y = damp(state.headLook.y, targetY, 7.5, dt);
    state.bodyLean.x = damp(state.bodyLean.x, targetX, 3.5, dt);
    state.bodyLean.y = damp(state.bodyLean.y, targetY, 3.5, dt);

    eyeTrackingPivot.position.x = THREE.MathUtils.clamp(state.eyeLook.x * 0.022, -0.024, 0.024);
    eyeTrackingPivot.position.y = 0.175 + THREE.MathUtils.clamp(state.eyeLook.y * 0.015, -0.016, 0.016);

    // Nod offset
    let nodPitch = 0;
    if (state.nodTimer >= 0) {
      state.nodTimer += dt;
      const nDur = 0.65;
      if (state.nodTimer < nDur) {
        nodPitch = Math.sin((state.nodTimer / nDur) * Math.PI * 2) * 0.16;
      } else {
        state.nodTimer = -1;
      }
    }

    const buttonTiltZ = state.buttonTilt ? 0.14 : 0;
    headPivot.rotation.y = THREE.MathUtils.clamp(state.headLook.x * 0.42, -0.52, 0.52);
    headPivot.rotation.x = THREE.MathUtils.clamp(-state.headLook.y * 0.24, -0.3, 0.3) + nodPitch;
    headPivot.rotation.z = damp(headPivot.rotation.z, buttonTiltZ - state.headLook.x * 0.08, 7.0, dt);

    // 4. Organic Floating & Breathing
    const floatSpeed = state.asleep ? 0.9 : 1.75;
    const floatY = Math.sin(elapsed * floatSpeed) * 0.045;
    const breath = 1 + Math.sin(elapsed * 2.1) * 0.018;
    torsoPivot.scale.set(breath, 1, breath);
    torsoPivot.rotation.x = THREE.MathUtils.clamp(-state.bodyLean.y * 0.08, -0.1, 0.1);
    torsoPivot.rotation.y = THREE.MathUtils.clamp(state.bodyLean.x * 0.16, -0.22, 0.22);

    // Leg subtle hover sway
    leftLegPivot.rotation.x = Math.sin(elapsed * floatSpeed) * 0.05;
    rightLegPivot.rotation.x = -Math.sin(elapsed * floatSpeed) * 0.05;

    // Hair Twin-Tails Organic Sway
    twinTails.forEach(({ tailPivot, side }) => {
      tailPivot.rotation.z = Math.sin(elapsed * 1.9 + side) * 0.06 - headPivot.rotation.y * 0.25;
      tailPivot.rotation.x = Math.cos(elapsed * 1.5) * 0.05 + 0.05;
    });

    // Floating Halo Spin
    haloPivot.rotation.z += dt * (state.asleep ? 0.12 : 0.45);
    haloPivot.position.y = 1.62 + Math.sin(elapsed * 2.2) * 0.025;

    // 5. Periodic Blinking & Sleep Eyelids
    state.blinkTimer -= dt;
    if (state.blinkTimer <= 0 && !state.isBlinking) {
      state.isBlinking = true;
      state.blinkPhase = 0;
      state.blinkTimer = 2.6 + Math.random() * 3.4;
    }

    let blinkAmount = 0;
    if (state.isBlinking) {
      state.blinkPhase += dt * 7.5;
      blinkAmount = Math.sin(Math.min(1, state.blinkPhase) * Math.PI);
      if (state.blinkPhase >= 1) {
        state.isBlinking = false;
        blinkAmount = 0;
      }
    }

    const lidClosedFactor = Math.max(blinkAmount, state.sleepBlend * 0.58);
    eyes.forEach(({ eyeGroup, eyelid }) => {
      eyelid.position.y = THREE.MathUtils.lerp(0.068, 0.008, lidClosedFactor);
      const widen = 1 + state.hoverBlend * 0.14;
      eyeGroup.scale.set(widen, widen, 1);
    });

    // 6. Click Wave + Buoyant Hop (Smoothstep-eased)
    let hopY = 0;
    if (state.waveTimer >= 0) {
      state.waveTimer += dt;
      const dur = 1.35;
      if (state.waveTimer < dur) {
        const p = state.waveTimer / dur;
        const raise = p < 0.25 ? smoothstep(0, 0.25, p) : p > 0.75 ? 1 - smoothstep(0.75, 1, p) : 1;
        const waveOsc = Math.sin(p * Math.PI * 5) * 0.34 * raise;
        rightArm.shoulderPivot.rotation.z = THREE.MathUtils.lerp(-0.16, -2.25, raise) + waveOsc * 0.35;
        rightArm.elbowPivot.rotation.z = -0.35 * raise + waveOsc;
        hopY = Math.sin(Math.min(1, p * 2.1) * Math.PI) * 0.22;
      } else {
        state.waveTimer = -1;
        rightArm.shoulderPivot.rotation.z = -0.16;
        rightArm.elbowPivot.rotation.z = 0;
      }
    } else {
      rightArm.shoulderPivot.rotation.z = damp(rightArm.shoulderPivot.rotation.z, -0.16 - Math.sin(elapsed * 1.4) * 0.03, 6, dt);
      leftArm.shoulderPivot.rotation.z = damp(leftArm.shoulderPivot.rotation.z, 0.16 + Math.sin(elapsed * 1.4) * 0.03, 6, dt);
    }

    // 7. Double-Click 360° Spin + Chest Reactor Flare
    if (state.spinTimer >= 0) {
      state.spinTimer += dt;
      const sDur = 1.05;
      if (state.spinTimer < sDur) {
        const p = smoothstep(0, 1, state.spinTimer / sDur);
        bodyPivot.rotation.y = p * Math.PI * 2;
        const flare = Math.sin(p * Math.PI);
        reactorGlowMat.emissiveIntensity = 1.6 + flare * 5.2;
        reactorCore.scale.set(1 + flare * 0.35, 1 + flare * 0.35, 0.45 + flare * 0.35);
      } else {
        state.spinTimer = -1;
        bodyPivot.rotation.y = 0;
        reactorGlowMat.emissiveIntensity = 1.6;
        reactorCore.scale.set(1, 1, 0.45);
      }
    } else {
      reactorGlowMat.emissiveIntensity = THREE.MathUtils.lerp(1.6, 0.4, state.sleepBlend) + Math.sin(elapsed * 3) * 0.2;
    }

    bodyPivot.position.y = floatY + hopY;
  }

  return {
    group,
    hitMeshes,
    triggerEntrance,
    triggerWave,
    triggerSpinFlare,
    triggerNod,
    setHovered,
    setButtonTilt,
    setAsleep,
    update
  };
}
