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
    color: 0xf4f4f7,
    roughness: 0.28,
    metalness: 0.05,
    clearcoat: 0.55,
    clearcoatRoughness: 0.2
  });

  const obsidianArmorMat = new THREE.MeshPhysicalMaterial({
    color: 0x101014,
    roughness: 0.22,
    metalness: 0.78,
    clearcoat: 0.85,
    clearcoatRoughness: 0.14
  });

  const matteSuitMat = new THREE.MeshPhysicalMaterial({
    color: 0x18181e,
    roughness: 0.58,
    metalness: 0.22,
    clearcoat: 0.12
  });

  const hairMat = new THREE.MeshPhysicalMaterial({
    color: 0x0b0b0f,
    roughness: 0.2,
    metalness: 0.35,
    clearcoat: 0.9,
    clearcoatRoughness: 0.12,
    side: THREE.DoubleSide
  });

  const silverTrimMat = new THREE.MeshPhysicalMaterial({
    color: 0xd9d9e2,
    roughness: 0.16,
    metalness: 0.92
  });

  const opticalGlowMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xffffff,
    emissiveIntensity: 1.75,
    roughness: 0.1
  });

  const reactorGlowMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xffffff,
    emissiveIntensity: 1.65,
    roughness: 0.1
  });

  const eyeIrisMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xffffff,
    emissiveIntensity: 1.6,
    roughness: 0.08
  });

  const darkEyeMat = new THREE.MeshStandardMaterial({
    color: 0x050507,
    roughness: 0.15,
    metalness: 0.2
  });

  // =========================================================================
  // Hierarchical Pivot Tree
  // =========================================================================
  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  const torsoPivot = new THREE.Group();
  torsoPivot.position.set(0, 1.0, 0);
  bodyPivot.add(torsoPivot);

  // Tapered Matte Waist (strictly recessed inside belt & bodice)
  const waistMesh = registerHit(new THREE.Mesh(
    new THREE.CylinderGeometry(0.115, 0.105, 0.22, 24),
    matteSuitMat
  ));
  waistMesh.position.y = 0.08;
  torsoPivot.add(waistMesh);

  // Silver Belt Ring Seam Cover (Prevents any overlap/Z-fighting)
  const beltRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.118, 0.015, 12, 32),
    silverTrimMat
  );
  beltRing.rotation.x = Math.PI / 2;
  beltRing.position.y = 0.01;
  torsoPivot.add(beltRing);

  // Sculpted Porcelain Upper Bodice
  const chestMesh = registerHit(new THREE.Mesh(
    new THREE.SphereGeometry(0.165, 28, 28),
    porcelainMat
  ));
  chestMesh.scale.set(1.06, 1.18, 0.8);
  chestMesh.position.set(0, 0.28, 0);
  torsoPivot.add(chestMesh);

  // Sleek Obsidian Collar Choker
  const collarMesh = new THREE.Mesh(
    new THREE.TorusGeometry(0.068, 0.014, 12, 28),
    obsidianArmorMat
  );
  collarMesh.rotation.x = Math.PI / 2;
  collarMesh.position.set(0, 0.48, 0);
  torsoPivot.add(collarMesh);

  // Chest Reactor Emblem (Flares on Double-Click)
  const reactorHousing = new THREE.Mesh(
    new THREE.TorusGeometry(0.046, 0.01, 14, 32),
    silverTrimMat
  );
  reactorHousing.position.set(0, 0.30, 0.132);
  torsoPivot.add(reactorHousing);

  const reactorCore = new THREE.Mesh(
    new THREE.SphereGeometry(0.032, 20, 20),
    reactorGlowMat
  );
  reactorCore.scale.set(1, 1, 0.45);
  reactorCore.position.set(0, 0.30, 0.134);
  torsoPivot.add(reactorCore);

  // Cyber Aero-Skirt (Cleanly below belt ring)
  const skirtGroup = new THREE.Group();
  skirtGroup.position.set(0, 0.0, 0);
  torsoPivot.add(skirtGroup);

  const skirtMat = obsidianArmorMat.clone();
  skirtMat.side = THREE.DoubleSide;

  const skirtBase = registerHit(new THREE.Mesh(
    new THREE.CylinderGeometry(0.122, 0.29, 0.26, 32, 1, true),
    skirtMat
  ));
  skirtBase.position.y = -0.13;
  skirtGroup.add(skirtBase);

  const skirtHemRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.29, 0.007, 10, 48),
    opticalGlowMat
  );
  skirtHemRing.rotation.x = Math.PI / 2;
  skirtHemRing.position.y = -0.26;
  skirtGroup.add(skirtHemRing);

  // =========================================================================
  // Articulated Slender Legs & Cyber Boots
  // =========================================================================
  function buildLeg(side) {
    const legPivot = new THREE.Group();
    legPivot.position.set(side * 0.095, 0.92, 0);
    legPivot.rotation.z = side * 0.025; // Natural subtle A-stance
    bodyPivot.add(legPivot);

    const thigh = registerHit(new THREE.Mesh(
      new THREE.CapsuleGeometry(0.056, 0.34, 10, 18),
      matteSuitMat
    ));
    thigh.position.y = -0.21;
    legPivot.add(thigh);

    const boot = registerHit(new THREE.Mesh(
      new THREE.CapsuleGeometry(0.052, 0.38, 10, 18),
      obsidianArmorMat
    ));
    boot.position.y = -0.60;
    legPivot.add(boot);

    const kneeRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.058, 0.007, 10, 24),
      opticalGlowMat
    );
    kneeRing.rotation.x = Math.PI / 2;
    kneeRing.position.y = -0.40;
    legPivot.add(kneeRing);

    const shoe = new THREE.Mesh(
      new RoundedBoxGeometry(0.092, 0.06, 0.18, 3, 0.025),
      porcelainMat
    );
    shoe.position.set(0, -0.84, 0.042);
    legPivot.add(shoe);

    return legPivot;
  }

  const leftLegPivot = buildLeg(-1);
  const rightLegPivot = buildLeg(1);

  // =========================================================================
  // Articulated Arms (Positive Z on +X side swings OUTWARD & UPWARD!)
  // =========================================================================
  function buildArm(side) {
    const shoulderPivot = new THREE.Group();
    shoulderPivot.position.set(side * 0.21, 0.38, 0);
    torsoPivot.add(shoulderPivot);

    const pauldron = new THREE.Mesh(
      new THREE.SphereGeometry(0.055, 18, 18),
      porcelainMat
    );
    pauldron.scale.set(1.05, 0.9, 0.95);
    shoulderPivot.add(pauldron);

    const upperArm = registerHit(new THREE.Mesh(
      new THREE.CapsuleGeometry(0.036, 0.21, 8, 16),
      matteSuitMat
    ));
    upperArm.position.y = -0.14;
    shoulderPivot.add(upperArm);

    const elbowPivot = new THREE.Group();
    elbowPivot.position.set(0, -0.27, 0);
    shoulderPivot.add(elbowPivot);

    const forearm = registerHit(new THREE.Mesh(
      new THREE.CapsuleGeometry(0.034, 0.20, 8, 16),
      porcelainMat
    ));
    forearm.position.y = -0.13;
    elbowPivot.add(forearm);

    const cuffGlow = new THREE.Mesh(
      new THREE.TorusGeometry(0.038, 0.005, 8, 20),
      opticalGlowMat
    );
    cuffGlow.rotation.x = Math.PI / 2;
    cuffGlow.position.y = -0.22;
    elbowPivot.add(cuffGlow);

    const hand = new THREE.Mesh(
      new THREE.SphereGeometry(0.036, 14, 14),
      obsidianArmorMat
    );
    hand.scale.set(0.8, 1.15, 0.65);
    hand.position.y = -0.27;
    elbowPivot.add(hand);

    return { shoulderPivot, elbowPivot };
  }

  const leftArm = buildArm(-1);
  const rightArm = buildArm(1);

  // Natural relaxed outward posture (+Z on +X right arm, -Z on -X left arm)
  leftArm.shoulderPivot.rotation.z = -0.22;
  rightArm.shoulderPivot.rotation.z = 0.22;
  leftArm.elbowPivot.rotation.x = -0.22;
  rightArm.elbowPivot.rotation.x = -0.22;

  // =========================================================================
  // Neck, Anime Head, Expressive Eyes & Cleanly Framed Hair
  // =========================================================================
  const neck = new THREE.Mesh(
    new THREE.CylinderGeometry(0.042, 0.052, 0.11, 18),
    porcelainMat
  );
  neck.position.set(0, 0.47, 0);
  torsoPivot.add(neck);

  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.52, 0.01);
  torsoPivot.add(headPivot);

  // Soft Porcelain Anime Face
  const headBase = registerHit(new THREE.Mesh(
    new THREE.SphereGeometry(0.205, 36, 36),
    porcelainMat
  ));
  headBase.scale.set(0.94, 1.02, 0.90);
  headBase.position.y = 0.18;
  headPivot.add(headBase);

  // Subtle Anime Smile Curve
  const mouth = new THREE.Mesh(
    new THREE.TorusGeometry(0.022, 0.0035, 8, 16, Math.PI * 0.75),
    darkEyeMat
  );
  mouth.position.set(0, 0.088, 0.174);
  mouth.rotation.z = Math.PI * 1.125;
  headPivot.add(mouth);

  // Silver Cheek Accent Marks
  [-1, 1].forEach((side) => {
    const cheekMark = new THREE.Mesh(
      new RoundedBoxGeometry(0.024, 0.005, 0.005, 2, 0.002),
      silverTrimMat
    );
    cheekMark.position.set(side * 0.095, 0.118, 0.158);
    cheekMark.rotation.y = side * 0.48;
    headPivot.add(cheekMark);
  });

  // Eye Tracking Pivot (Tier 1 Fastest Smoothing)
  const eyeTrackingPivot = new THREE.Group();
  eyeTrackingPivot.position.set(0, 0.165, 0.172);
  headPivot.add(eyeTrackingPivot);

  const eyes = [];
  function buildAnimeEye(side) {
    const eyeGroup = new THREE.Group();
    eyeGroup.position.set(side * 0.068, 0, 0);
    eyeGroup.rotation.y = side * 0.24;
    eyeTrackingPivot.add(eyeGroup);

    // Dark Anime Eye Backing
    const sclera = new THREE.Mesh(
      new THREE.SphereGeometry(0.036, 20, 20),
      darkEyeMat
    );
    sclera.scale.set(0.95, 1.32, 0.35);
    eyeGroup.add(sclera);

    // Luminous Glowing Iris
    const iris = new THREE.Mesh(
      new THREE.SphereGeometry(0.025, 18, 18),
      eyeIrisMat
    );
    iris.scale.set(0.92, 1.24, 0.36);
    iris.position.set(0, -0.004, 0.006);
    eyeGroup.add(iris);

    // Inner Pupil
    const pupil = new THREE.Mesh(
      new THREE.SphereGeometry(0.013, 14, 14),
      darkEyeMat
    );
    pupil.scale.set(0.9, 1.18, 0.4);
    pupil.position.set(0, -0.004, 0.011);
    eyeGroup.add(pupil);

    // Dual Anime Sparkle Catchlights
    const catchMain = new THREE.Mesh(
      new THREE.SphereGeometry(0.0075, 10, 10),
      new THREE.MeshBasicMaterial({ color: 0xffffff })
    );
    catchMain.position.set(-0.009, 0.015, 0.015);
    eyeGroup.add(catchMain);

    const catchMini = new THREE.Mesh(
      new THREE.SphereGeometry(0.004, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xffffff })
    );
    catchMini.position.set(0.010, -0.013, 0.015);
    eyeGroup.add(catchMini);

    // Crisp Upper Eyelash Arch
    const lash = new THREE.Mesh(
      new THREE.TorusGeometry(0.038, 0.0045, 8, 20, Math.PI * 0.88),
      hairMat
    );
    lash.rotation.z = Math.PI * 0.06;
    lash.scale.set(1.0, 1.25, 0.6);
    lash.position.set(0, 0.004, 0.006);
    eyeGroup.add(lash);

    eyes.push({ eyeGroup });
  }

  buildAnimeEye(-1);
  buildAnimeEye(1);

  // =========================================================================
  // Cleanly Positioned Cyber-Anime Hair (Zero Face Occlusion!)
  // =========================================================================
  // Top Crown Cap (strictly upper hemisphere)
  const hairCrown = registerHit(new THREE.Mesh(
    new THREE.SphereGeometry(0.214, 32, 24, 0, Math.PI * 2, 0, Math.PI * 0.46),
    hairMat
  ));
  hairCrown.scale.set(0.96, 1.03, 0.94);
  hairCrown.position.set(0, 0.195, -0.008);
  headPivot.add(hairCrown);

  // Wrap-Around Back & Side Hair Shell (phi strictly behind the +Z face!)
  const backHair = new THREE.Mesh(
    new THREE.SphereGeometry(0.218, 32, 24, Math.PI * 0.92, Math.PI * 1.16, Math.PI * 0.18, Math.PI * 0.68),
    hairMat
  );
  backHair.scale.set(0.98, 1.04, 0.96);
  backHair.position.set(0, 0.18, -0.012);
  headPivot.add(backHair);

  // Swept Forehead Bangs (Strictly above y = 0.22 so eyes stay 100% clear)
  const bangConfigs = [
    { x: -0.10, y: 0.285, z: 0.145, rz: 0.32, len: 0.11 },
    { x: -0.045, y: 0.295, z: 0.165, rz: 0.14, len: 0.10 },
    { x: 0.0, y: 0.298, z: 0.172, rz: 0.0, len: 0.095 },
    { x: 0.045, y: 0.295, z: 0.165, rz: -0.14, len: 0.10 },
    { x: 0.10, y: 0.285, z: 0.145, rz: -0.32, len: 0.11 }
  ];
  bangConfigs.forEach((b) => {
    const strand = new THREE.Mesh(
      new THREE.ConeGeometry(0.036, b.len, 12),
      hairMat
    );
    strand.position.set(b.x, b.y, b.z);
    strand.rotation.x = Math.PI - 0.38;
    strand.rotation.z = b.rz;
    strand.scale.set(1.0, 1.0, 0.42);
    headPivot.add(strand);
  });

  // Side Cheek Framing Locks ("Hime" side strands)
  [-1, 1].forEach((side) => {
    const cheekLock = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.028, 0.20, 8, 12),
      hairMat
    );
    cheekLock.position.set(side * 0.188, 0.11, 0.055);
    cheekLock.rotation.z = side * 0.12;
    cheekLock.rotation.x = -0.08;
    headPivot.add(cheekLock);
  });

  // Sleek Cyber Headset Band & Glowing Cat-Ear Telemetry Fins
  const headsetBand = new THREE.Mesh(
    new THREE.TorusGeometry(0.218, 0.011, 10, 36, Math.PI),
    silverTrimMat
  );
  headsetBand.position.set(0, 0.195, 0.0);
  headPivot.add(headsetBand);

  [-1, 1].forEach((side) => {
    const earPod = new THREE.Mesh(
      new THREE.CylinderGeometry(0.048, 0.048, 0.036, 20),
      obsidianArmorMat
    );
    earPod.rotation.z = Math.PI / 2;
    earPod.position.set(side * 0.214, 0.185, 0.0);
    headPivot.add(earPod);

    const earGlow = new THREE.Mesh(
      new THREE.TorusGeometry(0.03, 0.0045, 8, 20),
      opticalGlowMat
    );
    earGlow.rotation.y = Math.PI / 2;
    earGlow.position.set(side * 0.233, 0.185, 0.0);
    headPivot.add(earGlow);

    // Rounded Cyber Cat-Ear Crest
    const earOuter = new THREE.Mesh(
      new RoundedBoxGeometry(0.068, 0.095, 0.035, 3, 0.015),
      obsidianArmorMat
    );
    earOuter.position.set(side * 0.14, 0.405, 0.01);
    earOuter.rotation.z = side * -0.32;
    headPivot.add(earOuter);

    const earInner = new THREE.Mesh(
      new RoundedBoxGeometry(0.03, 0.055, 0.012, 2, 0.005),
      opticalGlowMat
    );
    earInner.position.set(side * 0.14, 0.40, 0.026);
    earInner.rotation.z = side * -0.32;
    headPivot.add(earInner);
  });

  // Graceful Flowing Twin-Tails
  const twinTails = [];
  [-1, 1].forEach((side) => {
    const tailPivot = new THREE.Group();
    tailPivot.position.set(side * 0.21, 0.26, -0.075);
    headPivot.add(tailPivot);

    const hairTie = new THREE.Mesh(
      new THREE.TorusGeometry(0.036, 0.008, 10, 24),
      opticalGlowMat
    );
    hairTie.rotation.y = side * 0.5;
    tailPivot.add(hairTie);

    // Note: positive rotation.z on +X side swings tail outward to +X!
    const upperTail = registerHit(new THREE.Mesh(
      new THREE.CapsuleGeometry(0.042, 0.28, 10, 16),
      hairMat
    ));
    upperTail.position.set(side * 0.09, -0.17, -0.04);
    upperTail.rotation.z = side * 0.36;
    upperTail.rotation.x = 0.14;
    tailPivot.add(upperTail);

    const tailTip = new THREE.Mesh(
      new THREE.ConeGeometry(0.044, 0.32, 14),
      hairMat
    );
    tailTip.position.set(side * 0.16, -0.42, -0.08);
    tailTip.rotation.x = Math.PI + 0.12;
    tailTip.rotation.z = side * -0.16;
    tailPivot.add(tailTip);

    twinTails.push({ tailPivot, side });
  });

  // =========================================================================
  // Floating Halo Telemetry Ring Behind Shoulders
  // =========================================================================
  const haloPivot = new THREE.Group();
  haloPivot.position.set(0, 1.56, -0.25);
  bodyPivot.add(haloPivot);

  const haloRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.39, 0.008, 12, 64),
    opticalGlowMat
  );
  haloPivot.add(haloRing);

  const haloOuter = new THREE.Mesh(
    new THREE.TorusGeometry(0.45, 0.004, 8, 64, Math.PI * 1.35),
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
      state.isBlinking = true;
      state.blinkPhase = 0;
    }
    state.asleep = val;
  }

  function update(dt, elapsed, pointerNdc, pointerIdleSeconds, tiltOffset) {
    // 1. Entrance Emergence
    if (state.entranceActive) {
      state.entranceProgress = Math.min(1, state.entranceProgress + dt * 0.75);
      const e = smoothstep(0, 1, state.entranceProgress);
      root.position.z = THREE.MathUtils.lerp(-3.2, 0, e);
      root.scale.setScalar(THREE.MathUtils.lerp(0.84, 1.0, e));
      if (state.entranceProgress >= 1) state.entranceActive = false;
    }

    // 2. Sleep & Hover Blends
    state.sleepBlend = damp(state.sleepBlend, state.asleep ? 1 : 0, 4.5, dt);
    state.hoverBlend = damp(state.hoverBlend, state.hovered ? 1 : 0, 8.0, dt);

    opticalGlowMat.emissiveIntensity = THREE.MathUtils.lerp(1.75, 0.35, state.sleepBlend) + state.hoverBlend * 0.65;
    eyeIrisMat.emissiveIntensity = THREE.MathUtils.lerp(1.6, 0.4, state.sleepBlend) + state.hoverBlend * 0.55;

    // 3. Pointer + Idle Glances + Device Tilt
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

    state.eyeLook.x = damp(state.eyeLook.x, targetX, 16, dt);
    state.eyeLook.y = damp(state.eyeLook.y, targetY, 16, dt);
    state.headLook.x = damp(state.headLook.x, targetX, 7.5, dt);
    state.headLook.y = damp(state.headLook.y, targetY, 7.5, dt);
    state.bodyLean.x = damp(state.bodyLean.x, targetX, 3.5, dt);
    state.bodyLean.y = damp(state.bodyLean.y, targetY, 3.5, dt);

    eyeTrackingPivot.position.x = THREE.MathUtils.clamp(state.eyeLook.x * 0.018, -0.02, 0.02);
    eyeTrackingPivot.position.y = 0.165 + THREE.MathUtils.clamp(state.eyeLook.y * 0.012, -0.014, 0.014);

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

    // 4. Organic Floating, Breathing & Twin-Tail Sway
    const floatSpeed = state.asleep ? 0.9 : 1.75;
    const floatY = Math.sin(elapsed * floatSpeed) * 0.042;
    const breath = 1 + Math.sin(elapsed * 2.1) * 0.018;
    torsoPivot.scale.set(breath, 1, breath);
    torsoPivot.rotation.x = THREE.MathUtils.clamp(-state.bodyLean.y * 0.08, -0.1, 0.1);
    torsoPivot.rotation.y = THREE.MathUtils.clamp(state.bodyLean.x * 0.16, -0.22, 0.22);

    leftLegPivot.rotation.x = Math.sin(elapsed * floatSpeed) * 0.04;
    rightLegPivot.rotation.x = -Math.sin(elapsed * floatSpeed) * 0.04;

    twinTails.forEach(({ tailPivot, side }) => {
      tailPivot.rotation.z = Math.sin(elapsed * 1.9 + side) * 0.055 - headPivot.rotation.y * 0.22;
      tailPivot.rotation.x = Math.cos(elapsed * 1.5) * 0.04 + 0.05;
    });

    haloPivot.rotation.z += dt * (state.asleep ? 0.12 : 0.45);
    haloPivot.position.y = 1.56 + Math.sin(elapsed * 2.2) * 0.025;

    // 5. Clean Blinking & Standby Sleep (Smooth Eye Scale Y—Zero Box Clipping!)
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

    const closeFactor = Math.max(blinkAmount, state.sleepBlend * 0.65);
    eyes.forEach(({ eyeGroup }) => {
      const widen = 1 + state.hoverBlend * 0.14;
      const openScaleY = THREE.MathUtils.lerp(1.0, 0.12, closeFactor) * widen;
      eyeGroup.scale.set(widen, openScaleY, 1);
    });

    // 6. Click Wave + Buoyant Hop (Outward, Upward & Forward!)
    let hopY = 0;
    if (state.waveTimer >= 0) {
      state.waveTimer += dt;
      const dur = 1.35;
      if (state.waveTimer < dur) {
        const p = state.waveTimer / dur;
        const raise = p < 0.25 ? smoothstep(0, 0.25, p) : p > 0.75 ? 1 - smoothstep(0.75, 1, p) : 1;
        const waveOsc = Math.sin(p * Math.PI * 5) * 0.38 * raise;

        // +Z rotation on +X arm lifts arm cleanly OUTWARD & UP!
        rightArm.shoulderPivot.rotation.z = THREE.MathUtils.lerp(0.22, 2.35, raise) + waveOsc * 0.22;
        // Negative X rotation angles arm slightly FORWARD toward viewer!
        rightArm.shoulderPivot.rotation.x = THREE.MathUtils.lerp(0, -0.35, raise);
        rightArm.elbowPivot.rotation.x = -0.45 * raise;
        rightArm.elbowPivot.rotation.z = waveOsc;

        hopY = Math.sin(Math.min(1, p * 2.1) * Math.PI) * 0.22;
      } else {
        state.waveTimer = -1;
        rightArm.shoulderPivot.rotation.z = 0.22;
        rightArm.shoulderPivot.rotation.x = 0;
        rightArm.elbowPivot.rotation.x = -0.22;
        rightArm.elbowPivot.rotation.z = 0;
      }
    } else {
      rightArm.shoulderPivot.rotation.z = damp(rightArm.shoulderPivot.rotation.z, 0.22 + Math.sin(elapsed * 1.4) * 0.03, 6, dt);
      rightArm.shoulderPivot.rotation.x = damp(rightArm.shoulderPivot.rotation.x, 0, 6, dt);
      rightArm.elbowPivot.rotation.x = damp(rightArm.elbowPivot.rotation.x, -0.22, 6, dt);
      leftArm.shoulderPivot.rotation.z = damp(leftArm.shoulderPivot.rotation.z, -0.22 - Math.sin(elapsed * 1.4) * 0.03, 6, dt);
    }

    // 7. Double-Click 360° Spin + Chest Reactor Flare
    if (state.spinTimer >= 0) {
      state.spinTimer += dt;
      const sDur = 1.05;
      if (state.spinTimer < sDur) {
        const p = smoothstep(0, 1, state.spinTimer / sDur);
        bodyPivot.rotation.y = p * Math.PI * 2;
        const flare = Math.sin(p * Math.PI);
        reactorGlowMat.emissiveIntensity = 1.65 + flare * 5.2;
        reactorCore.scale.set(1 + flare * 0.35, 1 + flare * 0.35, 0.45 + flare * 0.35);
      } else {
        state.spinTimer = -1;
        bodyPivot.rotation.y = 0;
        reactorGlowMat.emissiveIntensity = 1.65;
        reactorCore.scale.set(1, 1, 0.45);
      }
    } else {
      reactorGlowMat.emissiveIntensity = THREE.MathUtils.lerp(1.65, 0.4, state.sleepBlend) + Math.sin(elapsed * 3) * 0.2;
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
