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
  group.name = 'AXON_01_Kitsune_Concierge';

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
    roughness: 0.24,
    metalness: 0.06,
    clearcoat: 0.7,
    clearcoatRoughness: 0.16,
    side: THREE.DoubleSide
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
    emissiveIntensity: 1.85,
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
    emissiveIntensity: 2.0,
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

  // Tapered Matte Waist
  const waistMesh = registerHit(new THREE.Mesh(
    new THREE.CylinderGeometry(0.112, 0.102, 0.22, 24),
    matteSuitMat
  ));
  waistMesh.position.y = 0.08;
  torsoPivot.add(waistMesh);

  // Silver Belt Ring Seam Cover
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

  // Cyber Aero-Skirt
  const skirtGroup = new THREE.Group();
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
    legPivot.rotation.z = side * 0.025;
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
  // Articulated Arms (Outward & Upward Wave)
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

  leftArm.shoulderPivot.rotation.z = -0.22;
  rightArm.shoulderPivot.rotation.z = 0.22;
  leftArm.elbowPivot.rotation.x = -0.22;
  rightArm.elbowPivot.rotation.x = -0.22;

  // =========================================================================
  // Head + Japanese Cyber-Kitsune Fox Mask + Sculpted Hair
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

  // Inner Obsidian Head Core (Clean dark base behind the mask)
  const headBase = registerHit(new THREE.Mesh(
    new THREE.SphereGeometry(0.195, 32, 32),
    obsidianArmorMat
  ));
  headBase.scale.set(0.94, 1.0, 0.90);
  headBase.position.y = 0.18;
  headPivot.add(headBase);

  // =========================================================================
  // Japanese Kitsune Fox Mask Group
  // =========================================================================
  const maskGroup = new THREE.Group();
  maskGroup.position.set(0, 0.18, 0.02);
  headPivot.add(maskGroup);

  // Curved Porcelain Mask Faceplate (Strictly +Z front arc!)
  const maskPlate = registerHit(new THREE.Mesh(
    new THREE.SphereGeometry(0.212, 32, 24, Math.PI * 0.22, Math.PI * 0.56, Math.PI * 0.2, Math.PI * 0.58),
    porcelainMat
  ));
  maskPlate.scale.set(0.96, 1.02, 0.95);
  maskGroup.add(maskPlate);

  // Sculpted Fox Muzzle / Snout
  const foxSnout = registerHit(new THREE.Mesh(
    new THREE.ConeGeometry(0.072, 0.135, 4),
    porcelainMat
  ));
  foxSnout.rotation.x = Math.PI * 0.55;
  foxSnout.rotation.y = Math.PI / 4;
  foxSnout.scale.set(1.0, 1.0, 0.72);
  foxSnout.position.set(0, -0.055, 0.205);
  maskGroup.add(foxSnout);

  // Dark Obsidian Fox Nose Tip
  const foxNose = new THREE.Mesh(
    new THREE.SphereGeometry(0.016, 12, 12),
    obsidianArmorMat
  );
  foxNose.scale.set(1.15, 0.85, 0.9);
  foxNose.position.set(0, -0.068, 0.27);
  maskGroup.add(foxNose);

  // Pointed Japanese Kitsune Mask Ears
  [-1, 1].forEach((side) => {
    const earShell = registerHit(new THREE.Mesh(
      new THREE.ConeGeometry(0.056, 0.155, 4),
      porcelainMat
    ));
    earShell.position.set(side * 0.125, 0.195, 0.11);
    earShell.rotation.z = side * -0.26;
    earShell.rotation.x = 0.18;
    earShell.rotation.y = Math.PI / 4;
    earShell.scale.set(0.92, 1.0, 0.55);
    maskGroup.add(earShell);

    const earInnerGlow = new THREE.Mesh(
      new THREE.ConeGeometry(0.032, 0.095, 4),
      opticalGlowMat
    );
    earInnerGlow.position.set(side * 0.125, 0.19, 0.126);
    earInnerGlow.rotation.z = side * -0.26;
    earInnerGlow.rotation.x = 0.18;
    earInnerGlow.rotation.y = Math.PI / 4;
    earInnerGlow.scale.set(0.85, 1.0, 0.3);
    maskGroup.add(earInnerGlow);
  });

  // Traditional Kitsune Forehead Diamond Crest & Cheek Shrine Markings
  const foreheadCrest = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.022, 0),
    opticalGlowMat
  );
  foreheadCrest.scale.set(0.85, 1.35, 0.25);
  foreheadCrest.position.set(0, 0.095, 0.188);
  maskGroup.add(foreheadCrest);

  [-1, 1].forEach((side) => {
    // Upper Cheek Shrine Slash
    const slash1 = new THREE.Mesh(
      new RoundedBoxGeometry(0.055, 0.009, 0.008, 2, 0.003),
      obsidianArmorMat
    );
    slash1.position.set(side * 0.118, -0.022, 0.162);
    slash1.rotation.y = side * 0.55;
    slash1.rotation.z = side * 0.28;
    maskGroup.add(slash1);

    // Lower Cheek Whisker Mark
    const slash2 = new THREE.Mesh(
      new RoundedBoxGeometry(0.044, 0.007, 0.008, 2, 0.002),
      obsidianArmorMat
    );
    slash2.position.set(side * 0.112, -0.048, 0.165);
    slash2.rotation.y = side * 0.52;
    slash2.rotation.z = side * 0.16;
    maskGroup.add(slash2);
  });

  // =========================================================================
  // Glowing Kitsune Mask Eye Slits (Track Pointer, Blink, Widen & Sleep!)
  // =========================================================================
  const eyeTrackingPivot = new THREE.Group();
  eyeTrackingPivot.position.set(0, 0.015, 0.186);
  maskGroup.add(eyeTrackingPivot);

  const eyes = [];
  [-1, 1].forEach((side) => {
    const eyeSocketGroup = new THREE.Group();
    eyeSocketGroup.position.set(side * 0.072, 0, 0);
    eyeSocketGroup.rotation.y = side * 0.34;
    eyeSocketGroup.rotation.z = side * 0.24; // Sharp Kitsune upward tilt
    eyeTrackingPivot.add(eyeSocketGroup);

    // Dark recessed Kitsune eye frame
    const socket = new THREE.Mesh(
      new RoundedBoxGeometry(0.068, 0.028, 0.014, 3, 0.008),
      darkEyeMat
    );
    eyeSocketGroup.add(socket);

    // Luminous Glowing White Eye Slit
    const slit = new THREE.Mesh(
      new RoundedBoxGeometry(0.052, 0.014, 0.01, 3, 0.005),
      eyeIrisMat
    );
    slit.position.z = 0.005;
    eyeSocketGroup.add(slit);

    eyes.push({ eyeGroup: eyeSocketGroup });
  });

  // =========================================================================
  // Sculpted Cyber-Anime Hair Behind & Around the Mask
  // =========================================================================
  const hairCrown = registerHit(new THREE.Mesh(
    new THREE.SphereGeometry(0.212, 32, 24, 0, Math.PI * 2, 0, Math.PI * 0.45),
    hairMat
  ));
  hairCrown.scale.set(0.96, 1.02, 0.94);
  hairCrown.position.set(0, 0.195, -0.012);
  headPivot.add(hairCrown);

  const backHair = new THREE.Mesh(
    new THREE.SphereGeometry(0.216, 32, 24, Math.PI * 0.88, Math.PI * 1.24, Math.PI * 0.18, Math.PI * 0.68),
    hairMat
  );
  backHair.scale.set(0.98, 1.04, 0.96);
  backHair.position.set(0, 0.18, -0.015);
  headPivot.add(backHair);

  // Side Cheek Framing Locks
  [-1, 1].forEach((side) => {
    const cheekLock = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.028, 0.22, 8, 12),
      hairMat
    );
    cheekLock.position.set(side * 0.192, 0.095, 0.03);
    cheekLock.rotation.z = side * 0.12;
    headPivot.add(cheekLock);
  });

  // Sleek Mask Ribbon / Headband
  const headsetBand = new THREE.Mesh(
    new THREE.TorusGeometry(0.21, 0.01, 10, 36),
    obsidianArmorMat
  );
  headsetBand.rotation.x = Math.PI / 2;
  headsetBand.position.set(0, 0.205, 0);
  headPivot.add(headsetBand);

  // Flowing Twin-Tails
  const twinTails = [];
  [-1, 1].forEach((side) => {
    const tailPivot = new THREE.Group();
    tailPivot.position.set(side * 0.205, 0.255, -0.075);
    headPivot.add(tailPivot);

    const hairTie = new THREE.Mesh(
      new THREE.TorusGeometry(0.036, 0.008, 10, 24),
      opticalGlowMat
    );
    hairTie.rotation.y = side * 0.5;
    tailPivot.add(hairTie);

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
    if (state.entranceActive) {
      state.entranceProgress = Math.min(1, state.entranceProgress + dt * 0.75);
      const e = smoothstep(0, 1, state.entranceProgress);
      root.position.z = THREE.MathUtils.lerp(-3.2, 0, e);
      root.scale.setScalar(THREE.MathUtils.lerp(0.84, 1.0, e));
      if (state.entranceProgress >= 1) state.entranceActive = false;
    }

    state.sleepBlend = damp(state.sleepBlend, state.asleep ? 1 : 0, 4.5, dt);
    state.hoverBlend = damp(state.hoverBlend, state.hovered ? 1 : 0, 8.0, dt);

    opticalGlowMat.emissiveIntensity = THREE.MathUtils.lerp(1.85, 0.35, state.sleepBlend) + state.hoverBlend * 0.7;
    eyeIrisMat.emissiveIntensity = THREE.MathUtils.lerp(2.0, 0.4, state.sleepBlend) + state.hoverBlend * 0.8;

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

    eyeTrackingPivot.position.x = THREE.MathUtils.clamp(state.eyeLook.x * 0.012, -0.014, 0.014);
    eyeTrackingPivot.position.y = 0.015 + THREE.MathUtils.clamp(state.eyeLook.y * 0.008, -0.01, 0.01);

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
    headPivot.rotation.y = THREE.MathUtils.clamp(state.headLook.x * 0.44, -0.54, 0.54);
    headPivot.rotation.x = THREE.MathUtils.clamp(-state.headLook.y * 0.26, -0.32, 0.32) + nodPitch;
    headPivot.rotation.z = damp(headPivot.rotation.z, buttonTiltZ - state.headLook.x * 0.08, 7.0, dt);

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

    // Blinking & Standby Sleep on Kitsune Eye Slits
    state.blinkTimer -= dt;
    if (state.blinkTimer <= 0 && !state.isBlinking) {
      state.isBlinking = true;
      state.blinkPhase = 0;
      state.blinkTimer = 2.8 + Math.random() * 3.5;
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

    const closeFactor = Math.max(blinkAmount, state.sleepBlend * 0.72);
    eyes.forEach(({ eyeGroup }) => {
      const widen = 1 + state.hoverBlend * 0.22;
      const openScaleY = THREE.MathUtils.lerp(1.0, 0.15, closeFactor) * widen;
      eyeGroup.scale.set(widen, openScaleY, 1);
    });

    // Click Wave + Buoyant Hop
    let hopY = 0;
    if (state.waveTimer >= 0) {
      state.waveTimer += dt;
      const dur = 1.35;
      if (state.waveTimer < dur) {
        const p = state.waveTimer / dur;
        const raise = p < 0.25 ? smoothstep(0, 0.25, p) : p > 0.75 ? 1 - smoothstep(0.75, 1, p) : 1;
        const waveOsc = Math.sin(p * Math.PI * 5) * 0.38 * raise;

        rightArm.shoulderPivot.rotation.z = THREE.MathUtils.lerp(0.22, 2.35, raise) + waveOsc * 0.22;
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

    // Double-Click 360° Spin + Chest Reactor Flare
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
