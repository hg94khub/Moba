import * as THREE from 'three';
import { TOWER_RANGE } from './constants';
import type { HeroId, Team } from './types';

function teamHex(team: Team): { main: number; glow: number; dark: number } {
  if (team === 'blue') {
    return { main: 0x2563eb, glow: 0x38bdf8, dark: 0x1e3a8a };
  }
  return { main: 0xdc2626, glow: 0xf87171, dark: 0x7f1d1d };
}

export interface TowerModelRefs {
  group: THREE.Group;
  crystal: THREE.Mesh;
  ring: THREE.Mesh;
  rangeRing: THREE.Mesh;
  rangeFill: THREE.Mesh;
  rangeRingMat: THREE.MeshBasicMaterial;
  rangeFillMat: THREE.MeshBasicMaterial;
  muzzleOffset: THREE.Vector3;
}

export function createTowerModel(team: Team): TowerModelRefs {
  const colors = teamHex(team);
  const group = new THREE.Group();

  const whiteStoneMat = new THREE.MeshStandardMaterial({
    color: 0xeaf0f6,
    roughness: 0.72,
    metalness: 0.08,
  });
  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.36,
    metalness: 0.65,
  });
  const teamTrimMat = new THREE.MeshStandardMaterial({
    color: colors.main,
    roughness: 0.32,
    metalness: 0.45,
  });
  const crystalMat = new THREE.MeshPhysicalMaterial({
    color: colors.glow,
    emissive: colors.main,
    emissiveIntensity: 1.5,
    roughness: 0.14,
    metalness: 0.12,
    clearcoat: 1.0,
  });

  // 1. Wide lighthouse-style octagonal stone pedestal (matches arena aesthetic)
  const base1 = new THREE.Mesh(new THREE.CylinderGeometry(3.15, 3.6, 0.9, 8), teamTrimMat);
  base1.position.y = 0.45;
  base1.castShadow = true;
  base1.receiveShadow = true;
  group.add(base1);

  const base2 = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 3.05, 0.85, 8), whiteStoneMat);
  base2.position.y = 1.3;
  base2.castShadow = true;
  base2.receiveShadow = true;
  group.add(base2);

  // 2. Tapered white tower shaft with dark vertical buttress ribs
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 2.25, 7.2, 8), whiteStoneMat);
  shaft.position.y = 5.3;
  shaft.castShadow = true;
  shaft.receiveShadow = true;
  group.add(shaft);

  const finGeo = new THREE.BoxGeometry(0.42, 5.8, 0.95);
  for (let i = 0; i < 4; i++) {
    const fin = new THREE.Mesh(finGeo, darkMetalMat);
    const angle = (i * Math.PI) / 2 + Math.PI / 4;
    fin.position.set(Math.cos(angle) * 1.65, 4.3, Math.sin(angle) * 1.65);
    fin.rotation.y = -angle;
    fin.castShadow = true;
    group.add(fin);
  }

  // Team glow stripes between fins
  const stripeGeo = new THREE.BoxGeometry(0.28, 4.6, 0.25);
  for (let i = 0; i < 4; i++) {
    const stripe = new THREE.Mesh(stripeGeo, crystalMat);
    const angle = (i * Math.PI) / 2;
    stripe.position.set(Math.cos(angle) * 1.82, 4.2, Math.sin(angle) * 1.82);
    stripe.rotation.y = -angle;
    group.add(stripe);
  }

  // 3. Upper lighthouse deck & pointed roof canopy
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(2.55, 1.85, 0.9, 8), darkMetalMat);
  collar.position.y = 9.15;
  collar.castShadow = true;
  group.add(collar);

  const trimBand = new THREE.Mesh(new THREE.CylinderGeometry(2.65, 2.65, 0.34, 8), teamTrimMat);
  trimBand.position.y = 9.72;
  group.add(trimBand);

  // Floating crystal inside lantern frame
  const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(1.15, 0), crystalMat);
  crystal.position.y = 11.35;
  crystal.scale.set(0.88, 1.32, 0.88);
  group.add(crystal);

  const roofCap = new THREE.Mesh(new THREE.ConeGeometry(2.45, 1.5, 8), teamTrimMat);
  roofCap.position.y = 13.1;
  roofCap.castShadow = true;
  group.add(roofCap);

  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.85, 0.14, 10, 24), teamTrimMat);
  ring.position.y = 11.35;
  ring.rotation.x = Math.PI / 2;
  group.add(ring);

  // 4. Tower Attack Range Zone (clearly marks where the tower will shoot!)
  const rangeColor = team === 'blue' ? 0x38bdf8 : 0xef4444;
  const rangeFillMat = new THREE.MeshBasicMaterial({
    color: rangeColor,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: team === 'blue' ? 0.045 : 0.075,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  const rangeFill = new THREE.Mesh(new THREE.CircleGeometry(TOWER_RANGE, 48), rangeFillMat);
  rangeFill.rotation.x = -Math.PI / 2;
  rangeFill.position.y = 0.08;
  group.add(rangeFill);

  const rangeRingMat = new THREE.MeshBasicMaterial({
    color: rangeColor,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: team === 'blue' ? 0.34 : 0.56,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -3,
    polygonOffsetUnits: -3,
  });
  const rangeRing = new THREE.Mesh(new THREE.RingGeometry(TOWER_RANGE - 0.42, TOWER_RANGE, 56), rangeRingMat);
  rangeRing.rotation.x = -Math.PI / 2;
  rangeRing.position.y = 0.1;
  group.add(rangeRing);

  return {
    group,
    crystal,
    ring,
    rangeRing,
    rangeFill,
    rangeRingMat,
    rangeFillMat,
    muzzleOffset: new THREE.Vector3(0, 11.35, 0),
  };
}

export interface NexusModelRefs {
  group: THREE.Group;
  core: THREE.Mesh;
  ringA: THREE.Mesh;
  ringB: THREE.Mesh;
}

export function createNexusModel(team: Team): NexusModelRefs {
  const colors = teamHex(team);
  const group = new THREE.Group();

  const stoneMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.65, metalness: 0.15 });
  const trimMat = new THREE.MeshStandardMaterial({ color: colors.main, roughness: 0.28, metalness: 0.7 });
  const metalMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.3, metalness: 0.82 });
  const coreMat = new THREE.MeshPhysicalMaterial({
    color: colors.glow,
    emissive: colors.main,
    emissiveIntensity: 1.9,
    roughness: 0.08,
    metalness: 0.15,
    clearcoat: 1.0,
  });

  const p1 = new THREE.Mesh(new THREE.CylinderGeometry(5.8, 6.6, 1.0, 12), stoneMat);
  p1.position.y = 0.5;
  p1.receiveShadow = true;
  p1.castShadow = true;
  group.add(p1);

  const p2 = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 5.1, 1.1, 12), trimMat);
  p2.position.y = 1.5;
  p2.receiveShadow = true;
  p2.castShadow = true;
  group.add(p2);

  const p3 = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 3.6, 1.0, 8), metalMat);
  p3.position.y = 2.4;
  p3.castShadow = true;
  group.add(p3);

  for (let i = 0; i < 4; i++) {
    const angle = (i * Math.PI) / 2;
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.9, 6.2, 1.1), metalMat);
    pillar.position.set(Math.cos(angle) * 3.8, 4.0, Math.sin(angle) * 3.8);
    pillar.rotation.y = -angle;
    pillar.rotation.z = 0.26;
    pillar.castShadow = true;
    group.add(pillar);

    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), coreMat);
    gem.position.set(Math.cos(angle) * 3.1, 7.2, Math.sin(angle) * 3.1);
    group.add(gem);
  }

  const core = new THREE.Mesh(new THREE.OctahedronGeometry(2.45, 0), coreMat);
  core.position.y = 6.2;
  core.scale.set(0.9, 1.4, 0.9);
  group.add(core);

  const ringA = new THREE.Mesh(new THREE.TorusGeometry(3.4, 0.22, 12, 32), trimMat);
  ringA.position.y = 6.2;
  group.add(ringA);

  const ringB = new THREE.Mesh(new THREE.TorusGeometry(4.1, 0.16, 12, 32), coreMat);
  ringB.position.y = 6.2;
  ringB.rotation.x = Math.PI / 2.6;
  group.add(ringB);

  return { group, core, ringA, ringB };
}

export interface HeroModelRefs {
  group: THREE.Group;
  weaponPivot: THREE.Group;
  leftArm?: THREE.Group;
  shieldMesh: THREE.Mesh;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  flowPart?: THREE.Object3D;
  staffOrb?: THREE.Object3D;
  shoulderDrone?: THREE.Group;
  droneRotors?: THREE.Object3D[];
}

export interface WispDroneModelRefs {
  group: THREE.Group;
  rotors: THREE.Object3D[];
  eye: THREE.Mesh;
  syringe: THREE.Group;
}

export function createWispDroneModel(team: Team): WispDroneModelRefs {
  const isBlue = team === 'blue';
  const group = new THREE.Group();

  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0x262d37,
    roughness: 0.42,
    metalness: 0.68,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: isBlue ? 0x1e3a5f : 0x5f1e28,
    roughness: 0.38,
    metalness: 0.52,
  });
  const rubberMat = new THREE.MeshStandardMaterial({
    color: 0x14181f,
    roughness: 0.85,
    metalness: 0.08,
  });
  const glowHex = isBlue ? 0x22d3ee : 0xfb7185;
  const glowEmissive = isBlue ? 0x06b6d4 : 0xe11d48;
  const glowMat = new THREE.MeshStandardMaterial({
    color: glowHex,
    emissive: glowEmissive,
    emissiveIntensity: 1.9,
    roughness: 0.12,
    metalness: 0.1,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: glowHex,
    emissive: glowEmissive,
    emissiveIntensity: 1.1,
    roughness: 0.08,
    metalness: 0.05,
    transparent: true,
    opacity: 0.82,
    clearcoat: 1.0,
  });
  const steelMat = new THREE.MeshStandardMaterial({
    color: 0xdbe4ef,
    roughness: 0.22,
    metalness: 0.9,
  });
  const rotorMat = new THREE.MeshBasicMaterial({
    color: glowHex,
    transparent: true,
    opacity: 0.38,
    side: THREE.DoubleSide,
  });

  // Central beveled tactical drone hull
  const hullProfile = [
    new THREE.Vector2(0.0, -0.11),
    new THREE.Vector2(0.18, -0.1),
    new THREE.Vector2(0.24, -0.02),
    new THREE.Vector2(0.21, 0.1),
    new THREE.Vector2(0.1, 0.15),
    new THREE.Vector2(0.0, 0.16),
  ];
  const hull = new THREE.Mesh(new THREE.LatheGeometry(hullProfile, 32), bodyMat);
  hull.scale.set(1.08, 1.0, 1.18);
  hull.castShadow = true;
  group.add(hull);

  // Top armor plate
  const topCap = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.06, 0.32), trimMat);
  topCap.position.set(0, 0.14, 0.02);
  group.add(topCap);

  // Front optical sensor housing + glowing cyan eye
  const eyeSocket = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.1, 0.09, 32, 1), rubberMat);
  eyeSocket.rotation.x = Math.PI / 2;
  eyeSocket.position.set(0, -0.01, -0.24);
  group.add(eyeSocket);

  const eye = new THREE.Mesh(new THREE.SphereGeometry(0.064, 32, 32), glowMat);
  eye.position.set(0, -0.01, -0.27);
  group.add(eye);

  // Side accent LEDs
  for (const sx of [-1, 1]) {
    const led = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.035, 0.12), glowMat);
    led.position.set(sx * 0.23, 0.04, -0.04);
    group.add(led);
  }

  // 4 ducted quad-rotor arms + spinning rotors
  const rotors: THREE.Object3D[] = [];
  const rotorOffsets: Array<[number, number]> = [
    [-0.36, -0.24],
    [0.36, -0.24],
    [-0.38, 0.24],
    [0.38, 0.24],
  ];
  for (const [rx, rz] of rotorOffsets) {
    const armLen = Math.hypot(rx, rz);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.045, armLen), bodyMat);
    arm.position.set(rx * 0.5, 0.06, rz * 0.5);
    arm.rotation.y = Math.atan2(rx, rz);
    group.add(arm);

    const shroud = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.028, 16, 32), rubberMat);
    shroud.rotation.x = Math.PI / 2;
    shroud.position.set(rx, 0.075, rz);
    group.add(shroud);

    const ringGlow = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.01, 16, 32), glowMat);
    ringGlow.rotation.x = Math.PI / 2;
    ringGlow.position.set(rx, 0.095, rz);
    group.add(ringGlow);

    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 0.06, 32, 1), steelMat);
    hub.position.set(rx, 0.075, rz);
    group.add(hub);

    const rotorSpin = new THREE.Group();
    rotorSpin.position.set(rx, 0.088, rz);
    const b1 = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.01, 0.036), rotorMat);
    const b2 = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.01, 0.27), rotorMat);
    rotorSpin.add(b1, b2);
    group.add(rotorSpin);
    rotors.push(rotorSpin);
  }

  // Underslung articulated bio-injector syringe (iconic reference detail!)
  const syringe = new THREE.Group();
  syringe.position.set(0, -0.14, 0.02);
  syringe.rotation.x = 0.58; // angled forward-down
  group.add(syringe);

  const gimbal = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.14, 0.08), bodyMat);
  gimbal.position.set(0, -0.04, 0);
  syringe.add(gimbal);

  const vial = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.046, 0.24, 32, 1), glassMat);
  vial.rotation.x = Math.PI / 2;
  vial.position.set(0, -0.12, -0.12);
  syringe.add(vial);

  const vialCapF = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.04, 32, 1), steelMat);
  vialCapF.rotation.x = Math.PI / 2;
  vialCapF.position.set(0, -0.12, -0.24);
  syringe.add(vialCapF);

  const vialCapB = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.04, 32, 1), steelMat);
  vialCapB.rotation.x = Math.PI / 2;
  vialCapB.position.set(0, -0.12, 0.0);
  syringe.add(vialCapB);

  const plunger = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.1, 32, 1), steelMat);
  plunger.rotation.x = Math.PI / 2;
  plunger.position.set(0, -0.12, 0.07);
  syringe.add(plunger);

  const needle = new THREE.Mesh(new THREE.ConeGeometry(0.014, 0.2, 24), steelMat);
  needle.rotation.x = -Math.PI / 2;
  needle.position.set(0, -0.12, -0.35);
  syringe.add(needle);

  return { group, rotors, eye, syringe };
}

// ===== Procedural Sculpting Helpers for Stylized Chibi-Heroic Models =====

const _faceTexCache = new Map<string, THREE.CanvasTexture>();

function getAnimeFaceTexture(irisHex: string, browHex: string, smile = true): THREE.CanvasTexture {
  const key = `${irisHex}_${browHex}_${smile ? 1 : 0}`;
  const cached = _faceTexCache.get(key);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Base warm peach skin
  ctx.fillStyle = '#f8d5bd';
  ctx.fillRect(0, 0, 512, 512);

  // Soft cheek blush
  const drawBlush = (cx: number, cy: number) => {
    const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, 44);
    grad.addColorStop(0, 'rgba(244, 128, 128, 0.34)');
    grad.addColorStop(1, 'rgba(244, 128, 128, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 44, 24, 0, 0, Math.PI * 2);
    ctx.fill();
  };
  drawBlush(158, 326);
  drawBlush(354, 326);

  // Stylized anime eyes (positioned symmetrically around UV center U=0.5, V=0.45)
  const drawEye = (cx: number, cy: number, flip: number) => {
    ctx.save();
    ctx.translate(cx, cy);

    // Sclera white
    ctx.fillStyle = '#fff9f5';
    ctx.beginPath();
    ctx.ellipse(0, 0, 42, 48, 0, 0, Math.PI * 2);
    ctx.fill();

    // Iris vertical gradient
    const irisGrad = ctx.createLinearGradient(0, -34, 0, 38);
    irisGrad.addColorStop(0, '#1a1628');
    irisGrad.addColorStop(0.45, irisHex);
    irisGrad.addColorStop(1, '#e8f0ff');
    ctx.fillStyle = irisGrad;
    ctx.beginPath();
    ctx.ellipse(0, 4, 31, 37, 0, 0, Math.PI * 2);
    ctx.fill();

    // Pupil
    ctx.fillStyle = '#141020';
    ctx.beginPath();
    ctx.ellipse(0, 2, 16, 21, 0, 0, Math.PI * 2);
    ctx.fill();

    // Specular glints
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(-11 * flip, -13, 11, 13, 0.25 * flip, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(10 * flip, 14, 5.5, 0, Math.PI * 2);
    ctx.fill();

    // Thick upper lash arc
    ctx.strokeStyle = '#1c1524';
    ctx.lineWidth = 11;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, 8, 46, Math.PI * 1.12, Math.PI * 1.88);
    ctx.stroke();

    // Lower soft lid line
    ctx.strokeStyle = 'rgba(40, 25, 30, 0.35)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(0, -4, 42, Math.PI * 0.25, Math.PI * 0.75);
    ctx.stroke();

    // Expressive eyebrow
    ctx.strokeStyle = browHex;
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(-36 * flip, -66);
    ctx.quadraticCurveTo(0, -78, 34 * flip, -60);
    ctx.stroke();

    ctx.restore();
  };

  drawEye(184, 260, 1);
  drawEye(328, 260, -1);

  // Subtle cute nose dot shadow
  ctx.fillStyle = 'rgba(180, 115, 92, 0.45)';
  ctx.beginPath();
  ctx.ellipse(256, 316, 7, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Gentle confident mouth
  ctx.strokeStyle = '#a85e52';
  ctx.lineWidth = 5.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  if (smile) {
    ctx.moveTo(234, 356);
    ctx.quadraticCurveTo(256, 372, 278, 356);
  } else {
    ctx.moveTo(236, 360);
    ctx.quadraticCurveTo(256, 366, 276, 360);
  }
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  _faceTexCache.set(key, tex);
  return tex;
}

/**
 * Builds a smooth, tapered, curved organic lock (hair spike, cascading wave, plume, crooked hat tip).
 * Radius varies cleanly from base -> mid -> razor-tapered rounded tip along a CatmullRomCurve3.
 */
function createTaperedTubeGeometry(
  points: THREE.Vector3[],
  radiusFn: (t: number) => number,
  tubularSegs = 20,
  radialSegs = 16,
  flattenRatio = 1.0,
  flattenAxis: 'x' | 'z' = 'z'
): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(points);
  const frames = curve.computeFrenetFrames(tubularSegs, false);

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= tubularSegs; i++) {
    const t = i / tubularSegs;
    const p = curve.getPointAt(t);
    const N = frames.normals[i];
    const B = frames.binormals[i];
    const r = Math.max(0.002, radiusFn(t));

    for (let j = 0; j <= radialSegs; j++) {
      const v = (j / radialSegs) * Math.PI * 2;
      const sin = Math.sin(v);
      const cos = -Math.cos(v);
      const sx = flattenAxis === 'x' ? flattenRatio : 1.0;
      const sz = flattenAxis === 'z' ? flattenRatio : 1.0;

      const x = p.x + r * (cos * sx * N.x + sin * sz * B.x);
      const y = p.y + r * (cos * sx * N.y + sin * sz * B.y);
      const z = p.z + r * (cos * sx * N.z + sin * sz * B.z);
      positions.push(x, y, z);
      uvs.push(j / radialSegs, t);
    }
  }

  for (let i = 0; i < tubularSegs; i++) {
    for (let j = 0; j < radialSegs; j++) {
      const a = i * (radialSegs + 1) + j;
      const b = (i + 1) * (radialSegs + 1) + j;
      const c = (i + 1) * (radialSegs + 1) + (j + 1);
      const d = i * (radialSegs + 1) + (j + 1);
      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function createStarShape(outerR: number, innerR: number, numPoints = 4): THREE.Shape {
  const shape = new THREE.Shape();
  for (let i = 0; i < numPoints * 2; i++) {
    const a = (i / (numPoints * 2)) * Math.PI * 2 - Math.PI / 2;
    const r = i % 2 === 0 ? outerR : innerR;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return shape;
}

/**
 * Adds subtle cylindrical wrap/curve displacement along Z to a flat ExtrudeGeometry
 * so capes, chest plates, emblems, and shields drape organically around the character.
 */
function curveGeometryOnX(geo: THREE.BufferGeometry, curveStrength: number, tiltBack = 0): void {
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    pos.setZ(i, z - x * x * curveStrength - y * tiltBack);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
}

/**
 * Builds a stylized chibi head with smooth spherical shape + front curved anime face decal texture.
 */
function createChibiHead(
  radius: number,
  skinColor: number,
  irisHex: string,
  browHex: string,
  smile = true
): THREE.Group {
  const g = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.68, metalness: 0.02 });

  const skull = new THREE.Mesh(new THREE.SphereGeometry(radius, 32, 32), skinMat);
  skull.scale.set(1.04, 0.96, 0.98);
  skull.castShadow = true;
  g.add(skull);

  // Small cute rounded ears
  for (const side of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.2, 32, 32), skinMat);
    ear.position.set(side * radius * 0.96, -radius * 0.06, radius * 0.02);
    ear.scale.set(0.65, 1.0, 0.8);
    g.add(ear);
  }

  // Front face patch (faces -Z) mapped cleanly with anime eyes, blush & smile
  const faceGeo = new THREE.SphereGeometry(radius * 1.008, 32, 32, Math.PI * 1.18, Math.PI * 0.64, Math.PI * 0.24, Math.PI * 0.56);
  // Rotate so the patch center aligns cleanly to -Z
  faceGeo.rotateY(0);
  const faceTex = getAnimeFaceTexture(irisHex, browHex, smile);
  const faceMat = new THREE.MeshStandardMaterial({
    map: faceTex,
    roughness: 0.68,
    metalness: 0.02,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const facePatch = new THREE.Mesh(faceGeo, faceMat);
  facePatch.scale.set(1.04, 0.96, 0.98);
  g.add(facePatch);

  return g;
}

/**
 * Adds a raised 4-point beveled star emblem (outer gold star + inner glowing cyan core)
 */
function createStarEmblem(scale: number, goldMat: THREE.Material, coreMat: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const outerShape = createStarShape(0.24 * scale, 0.078 * scale, 4);
  const outerGeo = new THREE.ExtrudeGeometry(outerShape, {
    depth: 0.05 * scale,
    bevelEnabled: true,
    bevelThickness: 0.02 * scale,
    bevelSize: 0.016 * scale,
    bevelSegments: 2,
  });
  outerGeo.center();
  const outer = new THREE.Mesh(outerGeo, goldMat);
  g.add(outer);

  const innerShape = createStarShape(0.145 * scale, 0.05 * scale, 4);
  const innerGeo = new THREE.ExtrudeGeometry(innerShape, {
    depth: 0.06 * scale,
    bevelEnabled: true,
    bevelThickness: 0.018 * scale,
    bevelSize: 0.01 * scale,
    bevelSegments: 1,
  });
  innerGeo.center();
  const inner = new THREE.Mesh(innerGeo, coreMat);
  inner.position.z = 0.018 * scale;
  g.add(inner);

  return g;
}

// High-craft sculpted stylized chibi-heroic 3D models matching the attached 4-view turnaround sheet
export function createHeroModel(heroId: HeroId, team: Team): HeroModelRefs {
  const isBlue = team === 'blue';
  const group = new THREE.Group();

  const skinColor = 0xf8d5bd;
  const skinMat = new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.68, metalness: 0.02 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xe3ae3c, roughness: 0.24, metalness: 0.85 });

  const shieldMesh = new THREE.Mesh(
    new THREE.SphereGeometry(heroId === 'tank' ? 2.45 : 1.95, 32, 32),
    new THREE.MeshBasicMaterial({
      color: isBlue ? 0x60a5fa : 0xf87171,
      transparent: true,
      opacity: 0.24,
      wireframe: true,
    })
  );
  shieldMesh.position.y = 1.7;
  shieldMesh.visible = false;

  const teamCircle = new THREE.Mesh(
    new THREE.RingGeometry(0.92, 1.12, 32),
    new THREE.MeshBasicMaterial({
      color: isBlue ? 0x38bdf8 : 0xf87171,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.72,
    })
  );
  teamCircle.rotation.x = -Math.PI / 2;
  teamCircle.position.y = 0.06;
  group.add(teamCircle);

  const leftLeg = new THREE.Group();
  const rightLeg = new THREE.Group();
  const weaponPivot = new THREE.Group();
  const leftArm = new THREE.Group();
  let flowPart: THREE.Object3D | undefined;
  let staffOrb: THREE.Object3D | undefined;
  let shoulderDrone: THREE.Group | undefined;
  let droneRotors: THREE.Object3D[] | undefined;

  if (heroId === 'gunner') {
    // ===== GUNNER (Turnaround Row 1) =====
    // Sculpted layered espresso anime hair, curved tactical goggles, puffy rounded white/blue hoodie w/ sculpted hood & inverted-triangle emblem, tapered jogger cargo pants w/ thigh straps, chunky rounded sneakers, beveled sci-fi rail rifle
    const accent = isBlue ? 0x2563eb : 0xdc2626;
    const accentDeep = isBlue ? 0x1a42a8 : 0x991b1b;
    const glow = isBlue ? 0x38bdf8 : 0xfb7185;

    const whiteClothMat = new THREE.MeshStandardMaterial({ color: 0xf4f7fc, roughness: 0.72, metalness: 0.04 });
    const blueArmorMat = new THREE.MeshStandardMaterial({ color: accent, roughness: 0.42, metalness: 0.26 });
    const blueClothMat = new THREE.MeshStandardMaterial({ color: accentDeep, roughness: 0.74, metalness: 0.06 });
    const pantMat = new THREE.MeshStandardMaterial({ color: 0x222834, roughness: 0.78, metalness: 0.05 });
    const gunDarkMat = new THREE.MeshStandardMaterial({ color: 0x1b2230, roughness: 0.34, metalness: 0.76 });
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x2f2524, roughness: 0.56, metalness: 0.08 });
    const hairHighlightMat = new THREE.MeshStandardMaterial({ color: 0x453531, roughness: 0.52, metalness: 0.08 });
    const goggleLensMat = new THREE.MeshPhysicalMaterial({
      color: glow,
      emissive: accent,
      emissiveIntensity: 1.4,
      roughness: 0.08,
      metalness: 0.1,
      clearcoat: 1.0,
    });
    const glowMat = new THREE.MeshStandardMaterial({ color: glow, emissive: accent, emissiveIntensity: 1.6, roughness: 0.15 });

    // --- Tapered Baggy Cargo Jogger Pants + Chunky Stylized Sneakers ---
    leftLeg.position.set(-0.27, 1.16, 0);
    rightLeg.position.set(0.27, 1.16, 0);

    const pantProfile = [
      new THREE.Vector2(0.0, -0.84),
      new THREE.Vector2(0.135, -0.82), // tight ribbed ankle cuff
      new THREE.Vector2(0.16, -0.72),
      new THREE.Vector2(0.23, -0.54),  // mid calf puff
      new THREE.Vector2(0.24, -0.34),  // knee
      new THREE.Vector2(0.26, -0.14),  // fuller thigh
      new THREE.Vector2(0.22, 0.04),
      new THREE.Vector2(0.0, 0.08),
    ];
    const pantGeo = new THREE.LatheGeometry(pantProfile, 32);

    const buildGunnerLeg = (leg: THREE.Group, side: number) => {
      const pant = new THREE.Mesh(pantGeo, pantMat);
      pant.scale.set(0.96, 1.0, 1.06);
      pant.castShadow = true;
      leg.add(pant);

      // Curved cobalt thigh strap
      const strap = new THREE.Mesh(new THREE.TorusGeometry(0.252, 0.036, 16, 32), blueArmorMat);
      strap.rotation.x = Math.PI / 2;
      strap.scale.set(0.96, 1.08, 1);
      strap.position.y = -0.2;
      leg.add(strap);

      // Side cobalt jogger stripe
      const stripeGeo = new THREE.CapsuleGeometry(0.034, 0.42, 12, 32);
      const stripe = new THREE.Mesh(stripeGeo, blueArmorMat);
      stripe.position.set(side * 0.228, -0.44, 0.02);
      leg.add(stripe);

      // Ankle sock cuff
      const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.142, 0.132, 0.11, 32, 1), blueClothMat);
      cuff.position.y = -0.8;
      leg.add(cuff);

      // Chunky rounded stylized sneaker (extruded profile so silhouette pops!)
      const shoeShape = new THREE.Shape();
      shoeShape.moveTo(-0.22, 0);
      shoeShape.lineTo(0.28, 0);
      shoeShape.quadraticCurveTo(0.36, 0.02, 0.35, 0.11);
      shoeShape.quadraticCurveTo(0.31, 0.22, 0.12, 0.23);
      shoeShape.lineTo(-0.08, 0.28);
      shoeShape.quadraticCurveTo(-0.23, 0.27, -0.24, 0.14);
      shoeShape.quadraticCurveTo(-0.25, 0.02, -0.22, 0);
      const shoeGeo = new THREE.ExtrudeGeometry(shoeShape, {
        depth: 0.26,
        bevelEnabled: true,
        bevelThickness: 0.048,
        bevelSize: 0.038,
        bevelSegments: 3,
      });
      shoeGeo.translate(0, 0, -0.13);
      shoeGeo.rotateY(Math.PI / 2); // toe points toward -Z!
      const shoe = new THREE.Mesh(shoeGeo, whiteClothMat);
      shoe.position.set(0, -1.11, -0.04);
      shoe.castShadow = true;
      leg.add(shoe);

      // Blue sneaker tongue/heel/toe accents
      const sole = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.065, 0.62), pantMat);
      sole.position.set(0, -1.12, -0.08);
      leg.add(sole);

      const heelCap = new THREE.Mesh(new THREE.SphereGeometry(0.165, 32, 32), blueArmorMat);
      heelCap.scale.set(1.06, 0.85, 0.82);
      heelCap.position.set(0, -0.98, 0.14);
      leg.add(heelCap);

      const toeCap = new THREE.Mesh(new THREE.SphereGeometry(0.16, 32, 32), blueArmorMat);
      toeCap.scale.set(1.08, 0.6, 0.9);
      toeCap.position.set(0, -1.03, -0.29);
      leg.add(toeCap);
    };
    buildGunnerLeg(leftLeg, -1);
    buildGunnerLeg(rightLeg, 1);
    group.add(leftLeg, rightLeg);

    // --- Hip Pelvis + Utility Belt + Side Pouches ---
    const pelvis = new THREE.Mesh(new THREE.SphereGeometry(0.46, 32, 32), pantMat);
    pelvis.scale.set(1.12, 0.54, 0.78);
    pelvis.position.set(0, 1.18, 0);
    group.add(pelvis);

    const belt = new THREE.Mesh(new THREE.TorusGeometry(0.41, 0.055, 16, 32), pantMat);
    belt.rotation.x = Math.PI / 2;
    belt.scale.set(1.15, 0.78, 1);
    belt.position.y = 1.24;
    group.add(belt);

    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.08), blueArmorMat);
    buckle.position.set(0, 1.24, -0.34);
    group.add(buckle);

    for (const sx of [-1, 1]) {
      const pouch = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.14, 12, 32), pantMat);
      pouch.scale.set(0.85, 1.0, 1.2);
      pouch.position.set(sx * 0.49, 1.14, 0.05);
      group.add(pouch);
      const pouchFlap = new THREE.Mesh(new THREE.SphereGeometry(0.088, 32, 32), blueArmorMat);
      pouchFlap.scale.set(0.9, 0.52, 1.25);
      pouchFlap.position.set(sx * 0.49, 1.22, 0.05);
      group.add(pouchFlap);
    }

    // --- Sculpted Rounded White & Cobalt Cropped Tactical Hoodie ---
    const torsoProfile = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.43, 0.04),  // elastic hem tucked slightly
      new THREE.Vector2(0.51, 0.2),   // puffy hoodie waist
      new THREE.Vector2(0.49, 0.54),  // chest
      new THREE.Vector2(0.52, 0.76),  // broad shoulders
      new THREE.Vector2(0.42, 0.9),   // shoulder slope
      new THREE.Vector2(0.24, 0.96),  // collar base
      new THREE.Vector2(0.0, 0.96),
    ];
    const torsoGeo = new THREE.LatheGeometry(torsoProfile, 32);
    const torso = new THREE.Mesh(torsoGeo, whiteClothMat);
    torso.scale.set(1.06, 1.0, 0.74);
    torso.position.set(0, 1.25, 0);
    torso.castShadow = true;
    group.add(torso);

    // Cobalt hoodie center inner placket & chest panel (front)
    const frontZip = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.62, 12, 32), blueClothMat);
    frontZip.scale.set(1.1, 1.0, 0.48);
    frontZip.position.set(0, 1.72, -0.34);
    group.add(frontZip);

    const zipGoldLine = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.74, 0.04), goldMat);
    zipGoldLine.position.set(0, 1.69, -0.4);
    group.add(zipGoldLine);

    // Cobalt collar ring wrapping around neck
    const collarRing = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.105, 16, 32), blueArmorMat);
    collarRing.rotation.x = Math.PI / 2 + 0.1;
    collarRing.scale.set(1.05, 0.95, 1.0);
    collarRing.position.set(0, 2.18, 0.02);
    group.add(collarRing);

    // Sculpted back tactical blue harness vest (smooth beveled panel + curved straps — NOT a flat box!)
    const backVestShape = new THREE.Shape();
    backVestShape.moveTo(-0.24, 0.36);
    backVestShape.lineTo(0.24, 0.36);
    backVestShape.lineTo(0.3, 0.12);
    backVestShape.quadraticCurveTo(0.14, -0.34, 0, -0.38);
    backVestShape.quadraticCurveTo(-0.14, -0.34, -0.3, 0.12);
    backVestShape.closePath();
    const backVestGeo = new THREE.ExtrudeGeometry(backVestShape, {
      depth: 0.12,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.035,
      bevelSegments: 2,
    });
    backVestGeo.center();
    curveGeometryOnX(backVestGeo, 0.32);
    const backVest = new THREE.Mesh(backVestGeo, blueArmorMat);
    backVest.position.set(0, 1.72, 0.33);
    backVest.castShadow = true;
    group.add(backVest);

    // Twin sleek shoulder harness straps curving into back vest
    for (const side of [-1, 1]) {
      const harnessPts = [
        new THREE.Vector3(side * 0.25, 2.15, -0.22),
        new THREE.Vector3(side * 0.32, 2.22, 0.08),
        new THREE.Vector3(side * 0.28, 1.98, 0.36),
        new THREE.Vector3(side * 0.2, 1.38, 0.35),
      ];
      const harnessGeo = createTaperedTubeGeometry(harnessPts, () => 0.042, 16, 12, 0.5, 'z');
      group.add(new THREE.Mesh(harnessGeo, pantMat));
    }

    // Small glowing cyan energy badge on lower back vest
    const backGlowDot = new THREE.Mesh(new THREE.OctahedronGeometry(0.08, 0), glowMat);
    backGlowDot.scale.set(1.0, 1.25, 0.45);
    backGlowDot.position.set(0, 1.66, 0.43);
    group.add(backGlowDot);

    // ICONIC SCULPTED PUFFY WHITE HOOD draped on upper back with cobalt lining & beveled inverted-triangle emblem!
    const hoodGroup = new THREE.Group();
    hoodGroup.position.set(0, 2.16, 0.22);
    group.add(hoodGroup);

    const hoodOuter = new THREE.Mesh(new THREE.SphereGeometry(0.45, 32, 32), whiteClothMat);
    hoodOuter.scale.set(1.16, 0.58, 0.92);
    hoodOuter.position.set(0, 0.02, 0.14);
    hoodOuter.rotation.x = 0.22;
    hoodOuter.castShadow = true;
    hoodGroup.add(hoodOuter);

    // Thick white curved hood rim roll
    const hoodRoll = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.115, 16, 32, Math.PI * 1.28), whiteClothMat);
    hoodRoll.position.set(0, 0.12, 0.04);
    hoodRoll.rotation.set(Math.PI * 0.44, 0, Math.PI * 0.86);
    hoodGroup.add(hoodRoll);

    // Beveled inverted-triangle logo on the back of the hood (EXACT turnaround detail!)
    const triShape = new THREE.Shape();
    triShape.moveTo(-0.18, 0.12);
    triShape.lineTo(0.18, 0.12);
    triShape.lineTo(0.0, -0.15);
    triShape.closePath();
    const triGeo = new THREE.ExtrudeGeometry(triShape, {
      depth: 0.035,
      bevelEnabled: true,
      bevelThickness: 0.014,
      bevelSize: 0.014,
      bevelSegments: 2,
    });
    triGeo.center();
    const triOuter = new THREE.Mesh(triGeo, blueArmorMat);
    triOuter.position.set(0, 0.02, 0.53);
    triOuter.rotation.x = -0.2;
    hoodGroup.add(triOuter);
    const triInner = new THREE.Mesh(triGeo, glowMat);
    triInner.scale.set(0.56, 0.56, 1.35);
    triInner.position.set(0, 0.03, 0.545);
    triInner.rotation.x = -0.2;
    hoodGroup.add(triInner);

    // Rounded Cobalt Shoulder Pads
    for (const side of [-1, 1]) {
      const pad = new THREE.Mesh(new THREE.SphereGeometry(0.26, 32, 32, 0, Math.PI * 2, 0, Math.PI * 0.62), blueArmorMat);
      pad.position.set(side * 0.5, 2.02, 0);
      pad.rotation.z = side * -0.45;
      pad.scale.set(1.0, 0.9, 1.05);
      pad.castShadow = true;
      group.add(pad);
    }

    // --- Left Sculpted Sleeve + Blue Cuff + Dark Fingerless Glove ---
    const armLGroup = leftArm;
    armLGroup.position.set(-0.56, 1.98, -0.02);
    armLGroup.rotation.set(0.08, 0, 0.22);
    armLGroup.userData.baseRotX = 0.08;
    group.add(armLGroup);

    const upperArmL = new THREE.Mesh(new THREE.CapsuleGeometry(0.145, 0.28, 12, 32), whiteClothMat);
    upperArmL.position.y = -0.18;
    upperArmL.castShadow = true;
    armLGroup.add(upperArmL);
    const elbowPadL = new THREE.Mesh(new THREE.SphereGeometry(0.135, 32, 32), blueArmorMat);
    elbowPadL.position.set(-0.04, -0.32, 0.06);
    armLGroup.add(elbowPadL);
    const forearmL = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.26, 12, 32), whiteClothMat);
    forearmL.position.set(-0.01, -0.48, -0.04);
    forearmL.rotation.x = 0.22;
    armLGroup.add(forearmL);
    const cuffL = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.13, 0.13, 32, 1), blueArmorMat);
    cuffL.position.set(-0.01, -0.62, -0.08);
    cuffL.rotation.x = 0.22;
    armLGroup.add(cuffL);
    const gloveL = new THREE.Mesh(new THREE.SphereGeometry(0.125, 32, 32), pantMat);
    gloveL.scale.set(0.95, 1.05, 1.0);
    gloveL.position.set(-0.01, -0.75, -0.11);
    armLGroup.add(gloveL);

    // --- Chibi Head + Anime Eyes + Lush Sculpted Espresso Spiky Hair + Forehead Goggles ---
    const headGroup = createChibiHead(0.47, skinColor, '#3b82f6', '#2a1f1f', true);
    headGroup.position.set(0, 2.66, -0.02);
    group.add(headGroup);

    // Lush rounded hair base cap (slightly smaller than spike mass so locks form the silhouette!)
    const hairBase = new THREE.Mesh(new THREE.SphereGeometry(0.478, 32, 32), hairMat);
    hairBase.scale.set(1.06, 0.96, 1.04);
    hairBase.position.set(0, 0.08, 0.06);
    hairBase.castShadow = true;
    headGroup.add(hairBase);

    // 18+ thick curved sculpted hair locks framing back, nape, sides, crown & front bangs!
    const addGunnerLock = (
      pts: Array<[number, number, number]>,
      rBase: number,
      rMid: number,
      highlight = false,
      flatZ = 0.65
    ) => {
      const geo = createTaperedTubeGeometry(
        pts.map(([x, y, z]) => new THREE.Vector3(x, y, z)),
        (t) => (t < 0.35 ? rBase * (0.85 + 0.35 * Math.sin((t / 0.35) * Math.PI * 0.5)) : rMid * Math.pow(1 - (t - 0.35) / 0.65, 0.85)),
        18,
        14,
        flatZ,
        'z'
      );
      const m = new THREE.Mesh(geo, highlight ? hairHighlightMat : hairMat);
      m.castShadow = true;
      headGroup.add(m);
    };

    // Crown & top dramatic swept tufts (visible from all angles!)
    addGunnerLock([[0.0, 0.42, 0.06], [0.06, 0.68, 0.14], [0.16, 0.78, 0.36]], 0.18, 0.21, true, 0.72);
    addGunnerLock([[-0.18, 0.4, 0.08], [-0.34, 0.64, 0.18], [-0.46, 0.68, 0.36]], 0.17, 0.2, false, 0.72);
    addGunnerLock([[0.18, 0.4, 0.08], [0.36, 0.62, 0.16], [0.5, 0.66, 0.34]], 0.17, 0.2, false, 0.72);

    // Back layered spiky anime hair curtain (crucial for 3rd-person view!)
    addGunnerLock([[0.0, 0.36, 0.3], [0.0, 0.26, 0.56], [-0.04, 0.04, 0.64]], 0.22, 0.24, true, 0.55);
    addGunnerLock([[-0.22, 0.32, 0.28], [-0.34, 0.22, 0.54], [-0.42, 0.0, 0.6]], 0.2, 0.22, false, 0.55);
    addGunnerLock([[0.22, 0.32, 0.28], [0.36, 0.2, 0.54], [0.44, -0.02, 0.58]], 0.2, 0.22, false, 0.55);
    addGunnerLock([[-0.38, 0.18, 0.2], [-0.54, 0.1, 0.38], [-0.62, -0.1, 0.42]], 0.17, 0.19, true, 0.6);
    addGunnerLock([[0.38, 0.18, 0.2], [0.56, 0.1, 0.36], [0.64, -0.12, 0.4]], 0.17, 0.19, true, 0.6);

    // Lower nape locks fanning outward above white hood collar
    addGunnerLock([[0.0, 0.06, 0.38], [0.02, -0.16, 0.5], [0.0, -0.34, 0.44]], 0.18, 0.2, false, 0.52);
    addGunnerLock([[-0.18, 0.04, 0.36], [-0.26, -0.16, 0.48], [-0.32, -0.32, 0.42]], 0.16, 0.17, true, 0.52);
    addGunnerLock([[0.18, 0.04, 0.36], [0.28, -0.16, 0.48], [0.34, -0.32, 0.4]], 0.16, 0.17, true, 0.52);
    addGunnerLock([[-0.34, -0.02, 0.24], [-0.46, -0.18, 0.32], [-0.5, -0.32, 0.26]], 0.14, 0.15, false, 0.6);
    addGunnerLock([[0.34, -0.02, 0.24], [0.46, -0.18, 0.32], [0.5, -0.32, 0.26]], 0.14, 0.15, false, 0.6);

    // Side swept cheek locks & angled front bangs
    addGunnerLock([[-0.42, 0.12, 0.02], [-0.54, -0.02, -0.14], [-0.44, -0.24, -0.24]], 0.14, 0.15, false, 0.6);
    addGunnerLock([[0.42, 0.12, 0.02], [0.54, -0.02, -0.14], [0.44, -0.24, -0.24]], 0.14, 0.15, false, 0.6);
    addGunnerLock([[-0.14, 0.34, -0.26], [-0.18, 0.2, -0.46], [-0.26, 0.04, -0.49]], 0.14, 0.15, true, 0.48);
    addGunnerLock([[0.04, 0.36, -0.28], [0.06, 0.2, -0.48], [0.0, 0.05, -0.5]], 0.14, 0.15, false, 0.48);
    addGunnerLock([[0.22, 0.34, -0.26], [0.28, 0.2, -0.44], [0.34, 0.05, -0.46]], 0.13, 0.14, true, 0.48);

    // --- SIGNATURE TACTICAL GOGGLES resting on forehead ---
    const strap = new THREE.Mesh(new THREE.TorusGeometry(0.495, 0.038, 16, 32), pantMat);
    strap.rotation.x = Math.PI / 2 - 0.18;
    strap.position.set(0, 0.28, 0.02);
    strap.scale.set(1.06, 1.0, 0.9);
    headGroup.add(strap);

    const goggleShape = new THREE.Shape();
    goggleShape.moveTo(-0.11, -0.075);
    goggleShape.lineTo(0.11, -0.075);
    goggleShape.quadraticCurveTo(0.16, -0.075, 0.16, 0);
    goggleShape.quadraticCurveTo(0.16, 0.075, 0.11, 0.075);
    goggleShape.lineTo(-0.11, 0.075);
    goggleShape.quadraticCurveTo(-0.16, 0.075, -0.16, 0);
    goggleShape.quadraticCurveTo(-0.16, -0.075, -0.11, -0.075);
    const goggleFrameGeo = new THREE.ExtrudeGeometry(goggleShape, {
      depth: 0.07,
      bevelEnabled: true,
      bevelThickness: 0.022,
      bevelSize: 0.02,
      bevelSegments: 2,
    });
    goggleFrameGeo.center();

    for (const gx of [-0.195, 0.195]) {
      const frame = new THREE.Mesh(goggleFrameGeo, whiteClothMat);
      frame.position.set(gx, 0.36, -0.4);
      frame.rotation.set(-0.42, gx > 0 ? -0.22 : 0.22, 0);
      headGroup.add(frame);

      const lens = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.115, 0.055), goggleLensMat);
      lens.position.set(gx, 0.36, -0.44);
      lens.rotation.set(-0.42, gx > 0 ? -0.22 : 0.22, 0);
      headGroup.add(lens);
    }
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.055, 0.06), blueArmorMat);
    bridge.position.set(0, 0.37, -0.42);
    headGroup.add(bridge);

    // --- Right Arm & BEVELED WHITE/BLUE/CYAN SCI-FI RAIL-RIFLE ---
    weaponPivot.position.set(0.56, 1.82, -0.16);
    group.add(weaponPivot);

    const upperArmR = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.28, 12, 32), whiteClothMat);
    upperArmR.position.set(0.06, -0.06, -0.14);
    upperArmR.rotation.x = 1.05;
    weaponPivot.add(upperArmR);
    const cuffR = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.125, 0.12, 32, 1), blueArmorMat);
    cuffR.position.set(0.06, -0.12, -0.34);
    cuffR.rotation.x = Math.PI / 2 - 0.15;
    weaponPivot.add(cuffR);
    const gloveR = new THREE.Mesh(new THREE.SphereGeometry(0.12, 32, 32), pantMat);
    gloveR.position.set(0.06, -0.14, -0.46);
    weaponPivot.add(gloveR);

    // Rifle sculpted side silhouette (oriented forward along -Z)
    const rifleShape = new THREE.Shape();
    rifleShape.moveTo(-0.34, -0.08); // stock butt bottom
    rifleShape.lineTo(-0.34, 0.1);   // stock butt top
    rifleShape.lineTo(0.85, 0.12);   // upper receiver
    rifleShape.lineTo(1.25, 0.06);   // sloped front shroud
    rifleShape.lineTo(1.25, -0.08);  // muzzle underside
    rifleShape.lineTo(0.28, -0.12);  // lower rail
    rifleShape.lineTo(0.14, -0.26);  // grip front
    rifleShape.lineTo(0.02, -0.26);  // grip rear
    rifleShape.lineTo(-0.08, -0.06); // stock arch
    rifleShape.closePath();

    const rifleGeo = new THREE.ExtrudeGeometry(rifleShape, {
      depth: 0.15,
      bevelEnabled: true,
      bevelThickness: 0.024,
      bevelSize: 0.02,
      bevelSegments: 2,
    });
    rifleGeo.translate(0, 0, -0.075);
    rifleGeo.rotateY(Math.PI / 2); // +X becomes -Z!
    const rifleBody = new THREE.Mesh(rifleGeo, whiteClothMat);
    rifleBody.position.set(0.06, -0.06, -0.58);
    rifleBody.castShadow = true;
    weaponPivot.add(rifleBody);

    // Cobalt stock & grip inset
    const stockTrim = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.21, 0.36), blueArmorMat);
    stockTrim.position.set(0.06, -0.05, -0.4);
    weaponPivot.add(stockTrim);

    // Glowing cyan energy rail along both sides of the white shroud
    const railGlow = new THREE.Mesh(new THREE.BoxGeometry(0.215, 0.068, 0.94), glowMat);
    railGlow.position.set(0.06, -0.04, -1.16);
    weaponPivot.add(railGlow);

    // Angled dark magazine
    const mag = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.36, 0.22), gunDarkMat);
    mag.position.set(0.06, -0.28, -0.88);
    mag.rotation.x = 0.28;
    weaponPivot.add(mag);

    // Dark scope w/ crisp gold rail accent
    const scope = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.34, 12, 32), gunDarkMat);
    scope.rotation.x = Math.PI / 2;
    scope.position.set(0.06, 0.16, -0.78);
    weaponPivot.add(scope);
    const scopeGold = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.045, 0.26), goldMat);
    scopeGold.position.set(0.06, 0.215, -0.78);
    weaponPivot.add(scopeGold);
    const scopeLens = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.056, 0.04, 32, 1), goggleLensMat);
    scopeLens.rotation.x = Math.PI / 2;
    scopeLens.position.set(0.06, 0.16, -0.99);
    weaponPivot.add(scopeLens);

    // Dark precision barrel + cyan muzzle glow ring
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.068, 0.56, 32, 1), gunDarkMat);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0.06, -0.03, -1.96);
    weaponPivot.add(barrel);
    const muzzleRing = new THREE.Mesh(new THREE.TorusGeometry(0.058, 0.016, 16, 32), glowMat);
    muzzleRing.position.set(0.06, -0.03, -2.18);
    weaponPivot.add(muzzleRing);
  } else if (heroId === 'mage') {
    // ===== MAGE (Turnaround Row 2) =====
    // Cascading wavy lavender hair, sculpted wide-brimmed curved witch hat w/ crooked bent tip & gold-cyan star brooch, flared white/gold skirt & corset, iconic 3-pointed curved violet cape w/ gold trim & center star emblem, ornate crescent gold staff w/ radiant orb
    const primary = isBlue ? 0x6b3fd6 : 0xbe123c;
    const darkViolet = isBlue ? 0x432391 : 0x881337;
    const hairViolet = isBlue ? 0x9b7be8 : 0xd8b4fe;
    const hairDarkViolet = isBlue ? 0x7655c7 : 0xb084f5;
    const orbColor = isBlue ? 0xc084fc : 0xfb7185;
    const starGlow = isBlue ? 0x38bdf8 : 0xfde047;

    const robeMat = new THREE.MeshStandardMaterial({ color: primary, roughness: 0.6, metalness: 0.12, side: THREE.DoubleSide });
    const innerRobeMat = new THREE.MeshStandardMaterial({ color: 0xf8f8ff, roughness: 0.68, metalness: 0.05, side: THREE.DoubleSide });
    const hairMat = new THREE.MeshStandardMaterial({ color: hairViolet, roughness: 0.44, metalness: 0.1 });
    const hairShadeMat = new THREE.MeshStandardMaterial({ color: hairDarkViolet, roughness: 0.48, metalness: 0.1 });
    const bootMat = new THREE.MeshStandardMaterial({ color: darkViolet, roughness: 0.42, metalness: 0.22 });
    const starMat = new THREE.MeshStandardMaterial({ color: starGlow, emissive: starGlow, emissiveIntensity: 1.55, roughness: 0.15 });
    const orbMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      emissive: orbColor,
      emissiveIntensity: 2.35,
      roughness: 0.06,
      clearcoat: 1.0,
    });

    // --- Tapered Bare Legs + Violet/Gold Ankle Boots ---
    leftLeg.position.set(-0.22, 1.15, 0);
    rightLeg.position.set(0.22, 1.15, 0);
    const legGeo = new THREE.CapsuleGeometry(0.105, 0.56, 12, 32);
    const buildMageLeg = (leg: THREE.Group) => {
      const bare = new THREE.Mesh(legGeo, skinMat);
      bare.position.y = -0.35;
      bare.castShadow = true;
      leg.add(bare);

      const bootProfile = [
        new THREE.Vector2(0, -0.32),
        new THREE.Vector2(0.115, -0.32),
        new THREE.Vector2(0.115, -0.05),
        new THREE.Vector2(0.145, 0.08),
        new THREE.Vector2(0.11, 0.14),
        new THREE.Vector2(0, 0.14),
      ];
      const boot = new THREE.Mesh(new THREE.LatheGeometry(bootProfile, 32), bootMat);
      boot.position.y = -0.78;
      boot.castShadow = true;
      leg.add(boot);

      const cuffGold = new THREE.Mesh(new THREE.TorusGeometry(0.132, 0.028, 16, 32), goldMat);
      cuffGold.rotation.x = Math.PI / 2;
      cuffGold.position.y = -0.68;
      leg.add(cuffGold);

      const shoe = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.22, 12, 32), bootMat);
      shoe.rotation.x = Math.PI / 2;
      shoe.scale.set(1.05, 0.85, 0.82);
      shoe.position.set(0, -1.04, -0.09);
      leg.add(shoe);

      const toeGold = new THREE.Mesh(new THREE.SphereGeometry(0.1, 32, 32), goldMat);
      toeGold.scale.set(1.1, 0.65, 0.9);
      toeGold.position.set(0, -1.06, -0.22);
      leg.add(toeGold);
    };
    buildMageLeg(leftLeg);
    buildMageLeg(rightLeg);
    group.add(leftLeg, rightLeg);

    // --- Flared Pleated White & Gold Dress Skirt + Hourglass Corset ---
    const skirtProfile = [
      new THREE.Vector2(0.76, 0.0),
      new THREE.Vector2(0.68, 0.14),
      new THREE.Vector2(0.56, 0.38),
      new THREE.Vector2(0.36, 0.68),
      new THREE.Vector2(0.26, 0.82),
    ];
    const skirtGeo = new THREE.LatheGeometry(skirtProfile, 32);
    const skirt = new THREE.Mesh(skirtGeo, innerRobeMat);
    skirt.position.y = 0.86;
    skirt.castShadow = true;
    group.add(skirt);

    const skirtGoldRim = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.032, 16, 32), goldMat);
    skirtGoldRim.rotation.x = Math.PI / 2;
    skirtGoldRim.position.y = 0.88;
    group.add(skirtGoldRim);

    const bodiceProfile = [
      new THREE.Vector2(0.28, 0.0),
      new THREE.Vector2(0.26, 0.24),
      new THREE.Vector2(0.36, 0.56),
      new THREE.Vector2(0.32, 0.78),
      new THREE.Vector2(0.19, 0.86),
    ];
    const bodice = new THREE.Mesh(new THREE.LatheGeometry(bodiceProfile, 32), innerRobeMat);
    bodice.scale.set(1.06, 1.0, 0.86);
    bodice.position.y = 1.48;
    bodice.castShadow = true;
    group.add(bodice);

    const corset = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.3, 0.44, 32, 1), robeMat);
    corset.scale.set(1.08, 1.0, 0.88);
    corset.position.y = 1.72;
    group.add(corset);

    // Waist gold belt + front gem buckle
    const waistBelt = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.04, 16, 32), goldMat);
    waistBelt.rotation.x = Math.PI / 2;
    waistBelt.scale.set(1.08, 0.9, 1);
    waistBelt.position.y = 1.54;
    group.add(waistBelt);
    const waistGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.105, 0), starMat);
    waistGem.position.set(0, 1.54, -0.32);
    group.add(waistGem);

    // --- ICONIC 3-POINTED SWEEPING VIOLET BACK CAPE w/ GOLD BORDER TRIM & CENTER 4-POINT STAR ---
    const capeGroup = new THREE.Group();
    capeGroup.position.set(0, 2.16, 0.18);
    group.add(capeGroup);
    flowPart = capeGroup;

    const capeShape = new THREE.Shape();
    capeShape.moveTo(-0.34, 0.0);
    capeShape.lineTo(0.34, 0.0);
    capeShape.quadraticCurveTo(0.68, -0.58, 0.96, -1.26); // right swept wing tip
    capeShape.quadraticCurveTo(0.56, -1.04, 0.32, -1.22); // right arch cutout
    capeShape.quadraticCurveTo(0.18, -1.48, 0.0, -1.66);  // center dramatic point
    capeShape.quadraticCurveTo(-0.18, -1.48, -0.32, -1.22); // left arch cutout
    capeShape.quadraticCurveTo(-0.56, -1.04, -0.96, -1.26); // left swept wing tip
    capeShape.quadraticCurveTo(-0.68, -0.58, -0.34, 0.0);
    capeShape.closePath();

    // Slightly larger gold border silhouette behind/around main cape
    const capeTrimGeo = new THREE.ExtrudeGeometry(capeShape, {
      depth: 0.055,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.055,
      bevelSegments: 2,
    });
    curveGeometryOnX(capeTrimGeo, 0.22, 0.28);
    const capeGoldBack = new THREE.Mesh(capeTrimGeo, goldMat);
    capeGoldBack.position.set(0, 0, 0.03);
    capeGroup.add(capeGoldBack);

    const capeMainGeo = new THREE.ExtrudeGeometry(capeShape, {
      depth: 0.075,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.015,
      bevelSegments: 2,
    });
    curveGeometryOnX(capeMainGeo, 0.22, 0.28);
    const capeMain = new THREE.Mesh(capeMainGeo, robeMat);
    capeMain.position.set(0, 0, 0.036);
    capeMain.castShadow = true;
    capeGroup.add(capeMain);

    // Center raised 4-point gold + cyan star emblem on the back of the cape
    const backStar = createStarEmblem(1.08, goldMat, starMat);
    backStar.position.set(0, -0.52, 0.305);
    backStar.rotation.x = 0.27;
    capeGroup.add(backStar);

    // --- Left Arm (pivoted at shoulder for natural walk swing) ---
    leftArm.position.set(-0.4, 2.02, 0);
    leftArm.userData.baseRotX = 0;
    group.add(leftArm);

    const armL = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.44, 12, 32), innerRobeMat);
    armL.position.set(-0.06, -0.18, 0);
    armL.rotation.z = 0.34;
    leftArm.add(armL);
    const gloveL = new THREE.Mesh(new THREE.CapsuleGeometry(0.088, 0.16, 12, 32), bootMat);
    gloveL.position.set(-0.18, -0.48, -0.02);
    gloveL.rotation.z = 0.34;
    leftArm.add(gloveL);

    // --- Chibi Head + Purple Anime Eyes + Lush Cascading Wavy Lavender Hair ---
    const headGroup = createChibiHead(0.43, skinColor, '#7c3aed', '#6d44b8', true);
    headGroup.position.set(0, 2.58, -0.02);
    group.add(headGroup);

    const hairDome = new THREE.Mesh(new THREE.SphereGeometry(0.445, 32, 32), hairMat);
    hairDome.scale.set(1.04, 0.96, 1.04);
    hairDome.position.set(0, 0.06, 0.04);
    headGroup.add(hairDome);

    const addMageWave = (pts: Array<[number, number, number]>, rBase: number, shade = false) => {
      const geo = createTaperedTubeGeometry(
        pts.map(([x, y, z]) => new THREE.Vector3(x, y, z)),
        (t) => rBase * (t < 0.25 ? 0.9 + 0.3 * (t / 0.25) : 1.2 * Math.pow(1 - (t - 0.25) / 0.75, 0.72)),
        20,
        14,
        0.65,
        'z'
      );
      const mesh = new THREE.Mesh(geo, shade ? hairShadeMat : hairMat);
      mesh.castShadow = true;
      headGroup.add(mesh);
    };

    // Full cascading wavy back hair (drapes gracefully down over shoulders & flares outward at tips!)
    addMageWave([[0.0, 0.22, 0.26], [0.0, -0.18, 0.42], [0.04, -0.58, 0.5], [0.0, -0.88, 0.62]], 0.2, false);
    addMageWave([[-0.18, 0.2, 0.24], [-0.26, -0.2, 0.4], [-0.36, -0.56, 0.48], [-0.46, -0.82, 0.58]], 0.18, true);
    addMageWave([[0.18, 0.2, 0.24], [0.26, -0.2, 0.4], [0.36, -0.56, 0.48], [0.46, -0.82, 0.58]], 0.18, true);
    addMageWave([[-0.32, 0.14, 0.18], [-0.44, -0.22, 0.32], [-0.54, -0.52, 0.42], [-0.62, -0.76, 0.48]], 0.15, false);
    addMageWave([[0.32, 0.14, 0.18], [0.44, -0.22, 0.32], [0.54, -0.52, 0.42], [0.62, -0.76, 0.48]], 0.15, false);

    // Side framing locks & cute front bangs
    addMageWave([[-0.36, 0.14, 0.0], [-0.44, -0.12, -0.14], [-0.4, -0.44, -0.2]], 0.12, false);
    addMageWave([[0.36, 0.14, 0.0], [0.44, -0.12, -0.14], [0.4, -0.44, -0.2]], 0.12, false);
    addMageWave([[-0.18, 0.28, -0.24], [-0.22, 0.12, -0.42], [-0.28, -0.02, -0.44]], 0.11, true);
    addMageWave([[0.02, 0.3, -0.26], [0.02, 0.14, -0.44], [0.0, 0.0, -0.46]], 0.11, false);
    addMageWave([[0.2, 0.28, -0.24], [0.24, 0.12, -0.42], [0.3, -0.02, -0.44]], 0.11, true);

    // --- SIGNATURE SWEEPING WIDE-BRIMMED WITCH HAT w/ CROOKED CURVED TIP & STAR BROOCH ---
    const hatGroup = new THREE.Group();
    hatGroup.position.set(0, 0.28, 0.04);
    hatGroup.rotation.x = -0.1;
    headGroup.add(hatGroup);

    const brimProfile = [
      new THREE.Vector2(0.4, 0.18),
      new THREE.Vector2(0.56, 0.06),
      new THREE.Vector2(0.84, -0.02),
      new THREE.Vector2(1.06, -0.05),
      new THREE.Vector2(1.12, 0.0),
      new THREE.Vector2(1.04, 0.03),
      new THREE.Vector2(0.52, 0.12),
      new THREE.Vector2(0.4, 0.22),
    ];
    const brim = new THREE.Mesh(new THREE.LatheGeometry(brimProfile, 32), robeMat);
    brim.castShadow = true;
    hatGroup.add(brim);

    const brimGold = new THREE.Mesh(new THREE.TorusGeometry(1.08, 0.034, 16, 32), goldMat);
    brimGold.rotation.x = Math.PI / 2;
    brimGold.position.y = -0.015;
    hatGroup.add(brimGold);

    const hatBand = new THREE.Mesh(new THREE.CylinderGeometry(0.43, 0.48, 0.22, 32, 1), goldMat);
    hatBand.position.y = 0.22;
    hatGroup.add(hatBand);

    // Smooth curved bent crooked hat cone
    const conePts = [
      new THREE.Vector3(0, 0.22, 0),
      new THREE.Vector3(0.02, 0.56, 0.08),
      new THREE.Vector3(0.08, 0.86, 0.26),
      new THREE.Vector3(0.14, 0.94, 0.56),
      new THREE.Vector3(0.16, 0.78, 0.74),
    ];
    const coneGeo = createTaperedTubeGeometry(
      conePts,
      (t) => 0.46 * Math.pow(1 - t, 0.92),
      24,
      24,
      1.0,
      'z'
    );
    const hatCone = new THREE.Mesh(coneGeo, robeMat);
    hatCone.castShadow = true;
    hatGroup.add(hatCone);

    // Giant faceted 4-point star emblem mounted on the hat band (left & front visibility!)
    const hatStar = createStarEmblem(0.95, goldMat, starMat);
    hatStar.position.set(0.48, 0.28, -0.08);
    hatStar.rotation.y = Math.PI / 2 + 0.15;
    hatGroup.add(hatStar);

    const hatStarFront = createStarEmblem(0.68, goldMat, starMat);
    hatStarFront.position.set(0, 0.34, -0.45);
    hatGroup.add(hatStarFront);

    // --- Right Arm & ORNATE GOLD CRESCENT ARCANE STAFF ---
    weaponPivot.position.set(0.54, 1.82, -0.14);
    group.add(weaponPivot);

    const armR = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.42, 12, 32), innerRobeMat);
    armR.position.set(0.06, -0.08, -0.16);
    armR.rotation.x = 0.95;
    weaponPivot.add(armR);

    const staffShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.068, 2.85, 32, 1), bootMat);
    staffShaft.position.set(0.22, 0.22, -0.38);
    staffShaft.rotation.x = 0.14;
    weaponPivot.add(staffShaft);

    // Gold decorative staff collars
    for (const cy of [-0.62, 0.45, 1.24]) {
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.088, 0.18, 32, 1), goldMat);
      collar.position.set(0.22, cy, -0.38 - (cy - 0.22) * 0.14);
      collar.rotation.x = 0.14;
      weaponPivot.add(collar);
    }

    // Bottom faceted purple crystal spike
    const botGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.15, 0), orbMat);
    botGem.scale.set(0.72, 1.55, 0.72);
    botGem.position.set(0.22, -1.24, -0.17);
    weaponPivot.add(botGem);

    // Ornate circular gold halo finial with 4 protruding star prongs
    const staffHead = new THREE.Group();
    staffHead.position.set(0.22, 1.68, -0.58);
    weaponPivot.add(staffHead);

    const ringOuter = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.058, 16, 32), goldMat);
    staffHead.add(ringOuter);

    for (let i = 0; i < 4; i++) {
      const prong = new THREE.Mesh(new THREE.ConeGeometry(0.072, 0.28, 24), goldMat);
      const a = (i * Math.PI) / 2;
      prong.position.set(Math.cos(a) * 0.48, Math.sin(a) * 0.48, 0);
      prong.rotation.z = a - Math.PI / 2;
      staffHead.add(prong);
    }

    const orb = new THREE.Mesh(new THREE.IcosahedronGeometry(0.24, 2), orbMat);
    staffHead.add(orb);
    staffOrb = orb;

    const orbHalo = new THREE.Mesh(
      new THREE.SphereGeometry(0.35, 32, 32),
      new THREE.MeshBasicMaterial({ color: orbColor, transparent: true, opacity: 0.28, depthWrite: false })
    );
    staffHead.add(orbHalo);
  } else if (heroId === 'tank') {
    // ===== TANK (Turnaround Row 3) =====
    // Heroic domed silver-white & gold plate armor, layered curved pauldrons, great helm w/ flowing curved blue plume, iconic notched chevron royal-blue cape w/ gold border & center star emblem, exact winged cyan-core kite shield, knight broadsword
    const capeHex = isBlue ? 0x1d6feb : 0xc81e3a;
    const glowHex = isBlue ? 0x38bdf8 : 0xfb7185;

    const silverMat = new THREE.MeshStandardMaterial({ color: 0xdce4f0, roughness: 0.26, metalness: 0.78 });
    const slateMat = new THREE.MeshStandardMaterial({ color: 0x303848, roughness: 0.42, metalness: 0.68 });
    const capeMat = new THREE.MeshStandardMaterial({ color: capeHex, roughness: 0.66, metalness: 0.08, side: THREE.DoubleSide });
    const glowMat = new THREE.MeshStandardMaterial({ color: glowHex, emissive: capeHex, emissiveIntensity: 1.85, roughness: 0.14 });

    // --- Heavy Articulated Armored Legs + Winged Knee Guards ---
    leftLeg.position.set(-0.46, 1.16, 0);
    rightLeg.position.set(0.46, 1.16, 0);

    const buildTankLeg = (leg: THREE.Group, side: number) => {
      const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.27, 0.28, 12, 32), slateMat);
      thigh.position.y = -0.26;
      thigh.castShadow = true;
      leg.add(thigh);

      const thighTrim = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.42, 0.56), capeMat);
      thighTrim.position.set(side * 0.04, -0.26, 0);
      leg.add(thighTrim);

      // Sculpted silver + gold winged knee guard
      const kneePlate = new THREE.Mesh(new THREE.SphereGeometry(0.3, 32, 32), silverMat);
      kneePlate.scale.set(1.1, 0.92, 1.05);
      kneePlate.position.set(0, -0.54, -0.06);
      leg.add(kneePlate);
      const kneeRim = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.055, 16, 32), goldMat);
      kneeRim.rotation.x = Math.PI / 2;
      kneeRim.position.set(0, -0.44, -0.06);
      leg.add(kneeRim);
      const kneeDiamond = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), goldMat);
      kneeDiamond.scale.set(1.0, 1.3, 0.5);
      kneeDiamond.position.set(0, -0.54, -0.35);
      leg.add(kneeDiamond);

      // Heavy tapered armored boot / sabaton
      const greave = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.31, 0.42, 32, 1), silverMat);
      greave.position.set(0, -0.82, 0);
      greave.castShadow = true;
      leg.add(greave);

      const bootBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.34, 12, 32), slateMat);
      bootBody.rotation.x = Math.PI / 2;
      bootBody.scale.set(1.1, 0.85, 0.8);
      bootBody.position.set(0, -1.02, -0.14);
      bootBody.castShadow = true;
      leg.add(bootBody);

      const toeGold = new THREE.Mesh(new THREE.SphereGeometry(0.22, 32, 32), goldMat);
      toeGold.scale.set(1.12, 0.72, 0.9);
      toeGold.position.set(0, -1.02, -0.36);
      leg.add(toeGold);
    };
    buildTankLeg(leftLeg, -1);
    buildTankLeg(rightLeg, 1);
    group.add(leftLeg, rightLeg);

    // --- Broad Domed Silver-White Cuirass + Rich Gold Trim & Waist Belt ---
    const cuirassProfile = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.58, 0.08), // waist
      new THREE.Vector2(0.68, 0.38), // ribcage
      new THREE.Vector2(0.84, 0.88), // heroic broad chest
      new THREE.Vector2(0.76, 1.24), // shoulder line
      new THREE.Vector2(0.46, 1.42), // gorget collar
      new THREE.Vector2(0.0, 1.42),
    ];
    const cuirass = new THREE.Mesh(new THREE.LatheGeometry(cuirassProfile, 32), silverMat);
    cuirass.scale.set(1.08, 1.0, 0.76);
    cuirass.position.y = 1.18;
    cuirass.castShadow = true;
    group.add(cuirass);

    // Gold curved collar gorget rim
    const collarGold = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.085, 16, 32), goldMat);
    collarGold.rotation.x = Math.PI / 2;
    collarGold.scale.set(1.18, 0.84, 1);
    collarGold.position.y = 2.48;
    group.add(collarGold);

    // Gold angled chest plate V-stripe
    const chestDiamond = createStarEmblem(0.78, goldMat, glowMat);
    chestDiamond.position.set(0, 2.02, -0.62);
    group.add(chestDiamond);

    // Heavy gold waist belt w/ radiant cyan diamond core
    const belt = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.11, 16, 32), goldMat);
    belt.rotation.x = Math.PI / 2;
    belt.scale.set(1.12, 0.82, 1);
    belt.position.y = 1.28;
    group.add(belt);

    const beltCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), glowMat);
    beltCore.scale.set(1.0, 1.15, 0.45);
    beltCore.position.set(0, 1.28, -0.57);
    group.add(beltCore);

    // Front royal blue tabard flap
    const tabard = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.65, 4), capeMat);
    tabard.rotation.set(Math.PI, Math.PI / 4, 0);
    tabard.scale.set(1.0, 1.0, 0.2);
    tabard.position.set(0, 0.96, -0.45);
    group.add(tabard);

    // --- Massive Layered Domed Gold-Rimmed Pauldrons ---
    for (const side of [-1, 1]) {
      const pauldronGroup = new THREE.Group();
      pauldronGroup.position.set(side * 1.02, 2.34, 0);
      pauldronGroup.rotation.z = side * -0.42;
      group.add(pauldronGroup);

      const shellTop = new THREE.Mesh(new THREE.SphereGeometry(0.56, 32, 32, 0, Math.PI * 2, 0, Math.PI * 0.56), slateMat);
      shellTop.scale.set(1.04, 0.88, 1.08);
      shellTop.castShadow = true;
      pauldronGroup.add(shellTop);

      const shellRim = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.082, 16, 32), goldMat);
      shellRim.rotation.x = Math.PI / 2;
      shellRim.scale.set(1.04, 1.08, 1);
      shellRim.position.y = 0.02;
      pauldronGroup.add(shellRim);

      const lowerPlate = new THREE.Mesh(new THREE.SphereGeometry(0.46, 32, 32, 0, Math.PI * 2, 0, Math.PI * 0.48), silverMat);
      lowerPlate.position.y = -0.22;
      lowerPlate.scale.set(1.05, 0.82, 1.05);
      pauldronGroup.add(lowerPlate);

      const shoulderGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), goldMat);
      shoulderGem.position.set(side * 0.42, 0.2, 0);
      shoulderGem.scale.set(0.5, 1.3, 1.1);
      pauldronGroup.add(shoulderGem);
    }

    // --- SIGNATURE NOTCHED CHEVRON ROYAL-BLUE CAPE w/ GOLD BORDER & CENTER 4-POINT STAR ---
    const capeGroup = new THREE.Group();
    capeGroup.position.set(0, 2.52, 0.48);
    group.add(capeGroup);
    flowPart = capeGroup;

    const tankCapeShape = new THREE.Shape();
    tankCapeShape.moveTo(-0.62, 0.0);
    tankCapeShape.lineTo(0.62, 0.0);
    tankCapeShape.lineTo(0.84, -1.94);
    tankCapeShape.lineTo(0.0, -1.62); // signature inverted-V chevron tail notch!
    tankCapeShape.lineTo(-0.84, -1.94);
    tankCapeShape.closePath();

    const tCapeTrimGeo = new THREE.ExtrudeGeometry(tankCapeShape, {
      depth: 0.06,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.06,
      bevelSegments: 2,
    });
    curveGeometryOnX(tCapeTrimGeo, 0.16, 0.2);
    const tCapeGold = new THREE.Mesh(tCapeTrimGeo, goldMat);
    tCapeGold.position.set(0, 0, 0.04);
    capeGroup.add(tCapeGold);

    const tCapeMainGeo = new THREE.ExtrudeGeometry(tankCapeShape, {
      depth: 0.085,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.014,
      bevelSegments: 2,
    });
    curveGeometryOnX(tCapeMainGeo, 0.16, 0.2);
    const tCapeMain = new THREE.Mesh(tCapeMainGeo, capeMat);
    tCapeMain.position.set(0, 0, 0.046);
    tCapeMain.castShadow = true;
    capeGroup.add(tCapeMain);

    const tankBackStar = createStarEmblem(1.38, goldMat, glowMat);
    tankBackStar.position.set(0, -0.76, 0.335);
    tankBackStar.rotation.x = 0.2;
    capeGroup.add(tankBackStar);

    // --- Domed Silver Great Helm + Gold Ridge + Glowing Cyan T-Visor + Lush Sweeping Blue Plume ---
    const helmGroup = new THREE.Group();
    helmGroup.position.set(0, 2.86, -0.02);
    group.add(helmGroup);

    const helmProfile = [
      new THREE.Vector2(0.46, -0.32),
      new THREE.Vector2(0.48, 0.0),
      new THREE.Vector2(0.45, 0.34),
      new THREE.Vector2(0.32, 0.56),
      new THREE.Vector2(0.0, 0.64),
    ];
    const helmDome = new THREE.Mesh(new THREE.LatheGeometry(helmProfile, 32), silverMat);
    helmDome.scale.set(0.98, 1.0, 1.06);
    helmDome.castShadow = true;
    helmGroup.add(helmDome);

    const helmRidgePts = [
      new THREE.Vector3(0, -0.26, -0.49),
      new THREE.Vector3(0, 0.16, -0.52),
      new THREE.Vector3(0, 0.56, -0.3),
      new THREE.Vector3(0, 0.68, 0.08),
      new THREE.Vector3(0, 0.52, 0.42),
    ];
    const helmRidge = new THREE.Mesh(createTaperedTubeGeometry(helmRidgePts, () => 0.068, 20, 14, 0.55, 'x'), goldMat);
    helmGroup.add(helmRidge);

    // Dark recessed T-visor + cyan inner eye slit glow
    const visorH = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.12, 0.1), slateMat);
    visorH.position.set(0, 0.04, -0.46);
    helmGroup.add(visorH);
    const visorV = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.34, 0.1), slateMat);
    visorV.position.set(0, -0.08, -0.47);
    helmGroup.add(visorV);
    const visorGlow = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.068, 0.115), glowMat);
    visorGlow.position.set(0, 0.04, -0.465);
    helmGroup.add(visorGlow);

    // Lush curved flowing royal-blue crest plume (5 overlapping sculpted locks!)
    const addPlumeLock = (offsetX: number, scaleY: number, reachZ: number) => {
      const pts = [
        new THREE.Vector3(offsetX * 0.4, 0.6, 0.02),
        new THREE.Vector3(offsetX, 0.96 * scaleY, 0.2),
        new THREE.Vector3(offsetX * 1.1, 0.88 * scaleY, 0.54 * reachZ),
        new THREE.Vector3(offsetX * 0.8, 0.44 * scaleY, 0.72 * reachZ),
      ];
      const geo = createTaperedTubeGeometry(
        pts,
        (t) => 0.16 * Math.sin(Math.min(1, t + 0.1) * Math.PI) + 0.04,
        20,
        14,
        0.52,
        'x'
      );
      const lock = new THREE.Mesh(geo, capeMat);
      lock.castShadow = true;
      helmGroup.add(lock);
    };
    addPlumeLock(0, 1.04, 1.04);
    addPlumeLock(-0.1, 0.94, 0.92);
    addPlumeLock(0.1, 0.94, 0.92);
    addPlumeLock(-0.06, 0.82, 0.78);
    addPlumeLock(0.06, 0.82, 0.78);

    // --- Left Armored Arm & EXACT WINGED CYAN-CORE KITE SHIELD (pivoted at shoulder) ---
    leftArm.position.set(-1.14, 2.02, -0.1);
    leftArm.userData.baseRotX = 0;
    group.add(leftArm);

    const armL = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.44, 12, 32), silverMat);
    armL.position.set(0, -0.24, 0);
    armL.castShadow = true;
    leftArm.add(armL);
    const gauntletL = new THREE.Mesh(new THREE.SphereGeometry(0.24, 32, 32), slateMat);
    gauntletL.position.set(-0.02, -0.7, -0.02);
    leftArm.add(gauntletL);

    const shieldGroup = new THREE.Group();
    shieldGroup.position.set(-0.32, -0.36, -0.04);
    shieldGroup.rotation.y = 0.28;
    leftArm.add(shieldGroup);

    // Exact turnaround kite shield silhouette
    const kiteShape = new THREE.Shape();
    kiteShape.moveTo(0.0, 1.04);      // top peak
    kiteShape.lineTo(0.32, 0.82);
    kiteShape.lineTo(0.76, 0.72);     // right winged shoulder
    kiteShape.lineTo(0.64, -0.14);
    kiteShape.quadraticCurveTo(0.46, -0.78, 0.0, -1.08); // sharp bottom tip
    kiteShape.quadraticCurveTo(-0.46, -0.78, -0.64, -0.14);
    kiteShape.lineTo(-0.76, 0.72);    // left winged shoulder
    kiteShape.lineTo(-0.32, 0.82);
    kiteShape.closePath();

    const shieldGoldGeo = new THREE.ExtrudeGeometry(kiteShape, {
      depth: 0.12,
      bevelEnabled: true,
      bevelThickness: 0.045,
      bevelSize: 0.055,
      bevelSegments: 2,
    });
    shieldGoldGeo.center();
    shieldGoldGeo.rotateY(Math.PI / 2);
    const shieldGold = new THREE.Mesh(shieldGoldGeo, goldMat);
    shieldGold.castShadow = true;
    shieldGroup.add(shieldGold);

    const shieldPlateGeo = new THREE.ExtrudeGeometry(kiteShape, {
      depth: 0.14,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: -0.08,
      bevelSegments: 2,
    });
    shieldPlateGeo.center();
    shieldPlateGeo.rotateY(Math.PI / 2);
    const shieldPlate = new THREE.Mesh(shieldPlateGeo, slateMat);
    shieldPlate.position.x = -0.035;
    shieldGroup.add(shieldPlate);

    // Winged silver chevron crossbar
    const wingShape = new THREE.Shape();
    wingShape.moveTo(0, -0.18);
    wingShape.lineTo(0.68, 0.24);
    wingShape.lineTo(0.56, 0.34);
    wingShape.lineTo(0, 0.06);
    wingShape.lineTo(-0.56, 0.34);
    wingShape.lineTo(-0.68, 0.24);
    wingShape.closePath();
    const wingGeo = new THREE.ExtrudeGeometry(wingShape, {
      depth: 0.075,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.02,
      bevelSegments: 2,
    });
    wingGeo.center();
    wingGeo.rotateY(Math.PI / 2);
    const shieldWing = new THREE.Mesh(wingGeo, silverMat);
    shieldWing.position.set(-0.14, 0.18, 0);
    shieldGroup.add(shieldWing);

    // Protruding radiant cyan diamond crystal core
    const shieldCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), glowMat);
    shieldCore.scale.set(0.45, 1.32, 0.96);
    shieldCore.position.set(-0.2, 0.12, 0);
    shieldGroup.add(shieldCore);

    // --- Right Armored Arm & Stylized Knight Broadsword ---
    weaponPivot.position.set(1.14, 1.84, -0.12);
    group.add(weaponPivot);

    const armR = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.44, 12, 32), silverMat);
    armR.position.set(0.05, -0.2, -0.12);
    armR.rotation.x = 0.35;
    armR.castShadow = true;
    weaponPivot.add(armR);

    const cuffR = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.05, 16, 32), goldMat);
    cuffR.rotation.x = Math.PI / 2;
    cuffR.position.set(0.05, -0.44, -0.2);
    weaponPivot.add(cuffR);

    const gauntletR = new THREE.Mesh(new THREE.SphereGeometry(0.23, 32, 32), slateMat);
    gauntletR.position.set(0.05, -0.58, -0.24);
    weaponPivot.add(gauntletR);

    // Swept gold crossguard + tapered beveled broadsword blade w/ glowing cyan fuller
    const crossguard = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.16, 0.18), goldMat);
    crossguard.rotation.y = Math.PI / 2;
    crossguard.position.set(0.08, -0.54, -0.54);
    weaponPivot.add(crossguard);

    const bladeShape = new THREE.Shape();
    bladeShape.moveTo(-0.18, 0.0);
    bladeShape.lineTo(0.18, 0.0);
    bladeShape.lineTo(0.12, 1.48);
    bladeShape.lineTo(0.0, 1.86);
    bladeShape.lineTo(-0.12, 1.48);
    bladeShape.closePath();
    const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, {
      depth: 0.08,
      bevelEnabled: true,
      bevelThickness: 0.032,
      bevelSize: 0.018,
      bevelSegments: 2,
    });
    bladeGeo.translate(0, 0, -0.04);
    bladeGeo.rotateX(-Math.PI / 2); // point forward along -Z!
    bladeGeo.rotateZ(Math.PI / 2);
    const blade = new THREE.Mesh(bladeGeo, silverMat);
    blade.position.set(0.08, -0.54, -0.62);
    blade.castShadow = true;
    weaponPivot.add(blade);

    const fuller = new THREE.Mesh(new THREE.BoxGeometry(0.165, 0.08, 1.38), glowMat);
    fuller.position.set(0.08, -0.54, -1.32);
    weaponPivot.add(fuller);
  } else if (heroId === 'wisp') {
    // ===== WISP (Tactical Shadow Medic-Assassin from attached 5-view turnaround) =====
    // Matte charcoal-black tactical suit, pointed hood & black mask w/ twin glowing cyan eye slits,
    // embossed medical cross pauldrons, diagonal chest bandolier w/ 4 cyan bio-vials,
    // hexagonal tactical backpack w/ twin cyan vents & dorsal supply tubes feeding dual forearm syringe injectors,
    // utility belt pouches, left thigh 3 kunai darts & calf combat knife, hovering quad-rotor Wisp Drone!
    const suitMat = new THREE.MeshStandardMaterial({ color: 0x1c2128, roughness: 0.78, metalness: 0.06 });
    const armorMat = new THREE.MeshStandardMaterial({ color: 0x2c3440, roughness: 0.44, metalness: 0.48 });
    const gunmetalMat = new THREE.MeshStandardMaterial({ color: 0x3b4452, roughness: 0.3, metalness: 0.76 });
    const leatherMat = new THREE.MeshStandardMaterial({ color: 0x14171c, roughness: 0.82, metalness: 0.08 });
    const crossMat = new THREE.MeshStandardMaterial({
      color: isBlue ? 0x64748b : 0xfda4af,
      roughness: 0.46,
      metalness: 0.35,
    });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0xdbe4ef, roughness: 0.2, metalness: 0.92 });
    const glowHex = isBlue ? 0x22d3ee : 0xfb7185;
    const glowEmissive = isBlue ? 0x06b6d4 : 0xe11d48;
    const glowMat = new THREE.MeshStandardMaterial({
      color: glowHex,
      emissive: glowEmissive,
      emissiveIntensity: 2.0,
      roughness: 0.12,
      metalness: 0.1,
    });
    const vialGlassMat = new THREE.MeshPhysicalMaterial({
      color: glowHex,
      emissive: glowEmissive,
      emissiveIntensity: 1.25,
      roughness: 0.08,
      metalness: 0.06,
      transparent: true,
      opacity: 0.86,
      clearcoat: 1.0,
    });

    // --- Tactical Legs + Knee Pads + Combat Boots + Calf Knife ---
    leftLeg.position.set(-0.24, 1.32, 0);
    rightLeg.position.set(0.24, 1.32, 0);

    const thighProfile = [
      new THREE.Vector2(0.0, -1.04),
      new THREE.Vector2(0.115, -1.02),
      new THREE.Vector2(0.138, -0.78),
      new THREE.Vector2(0.155, -0.56),
      new THREE.Vector2(0.185, -0.28),
      new THREE.Vector2(0.195, -0.06),
      new THREE.Vector2(0.0, 0.04),
    ];
    const legLatheGeo = new THREE.LatheGeometry(thighProfile, 32);

    const buildWispLeg = (leg: THREE.Group, side: number) => {
      const mesh = new THREE.Mesh(legLatheGeo, suitMat);
      mesh.scale.set(0.95, 1.0, 1.04);
      mesh.castShadow = true;
      leg.add(mesh);

      // Thigh tactical straps
      for (const sy of [-0.18, -0.38]) {
        const strap = new THREE.Mesh(new THREE.TorusGeometry(0.192, 0.024, 16, 32), leatherMat);
        strap.rotation.x = Math.PI / 2;
        strap.scale.set(0.96, 1.06, 1);
        strap.position.y = sy;
        leg.add(strap);
      }

      // Armored knee pad
      const knee = new THREE.Mesh(new THREE.SphereGeometry(0.135, 32, 32), armorMat);
      knee.scale.set(0.92, 1.15, 0.65);
      knee.position.set(0, -0.56, -0.145);
      leg.add(knee);

      // Sculpted armored shin guard
      const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.115, 0.34, 12, 32), armorMat);
      shin.scale.set(0.92, 1.0, 0.68);
      shin.position.set(0, -0.86, -0.09);
      leg.add(shin);

      // Calf straps
      const calfStrap = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.02, 16, 32), leatherMat);
      calfStrap.rotation.x = Math.PI / 2;
      calfStrap.position.y = -0.86;
      leg.add(calfStrap);

      // Combat boot flush at y=0 (pivot is y=1.32 -> sole at -1.32)
      const bootBody = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.142, 0.24, 32, 1), armorMat);
      bootBody.position.set(0, -1.14, 0.0);
      bootBody.castShadow = true;
      leg.add(bootBody);

      const foot = new THREE.Mesh(new THREE.CapsuleGeometry(0.115, 0.28, 12, 32), leatherMat);
      foot.rotation.x = Math.PI / 2;
      foot.scale.set(1.06, 0.9, 0.72);
      foot.position.set(0, -1.24, -0.1);
      foot.castShadow = true;
      leg.add(foot);

      const toeArmor = new THREE.Mesh(new THREE.SphereGeometry(0.115, 32, 32), armorMat);
      toeArmor.scale.set(1.05, 0.55, 0.95);
      toeArmor.position.set(0, -1.24, -0.25);
      leg.add(toeArmor);

      if (side === -1) {
        // Right/left thigh tactical pistol holster (viewer left)
        const holster = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.32, 0.2), leatherMat);
        holster.position.set(-0.22, -0.28, 0.0);
        leg.add(holster);
      } else {
        // 3 tactical kunai/bio-darts holstered on thigh
        const dartPanel = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.22, 0.22), leatherMat);
        dartPanel.position.set(0.2, -0.28, 0.0);
        leg.add(dartPanel);
        for (const dz of [-0.07, 0.0, 0.07]) {
          const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.12, 32, 1), gunmetalMat);
          hilt.position.set(0.25, -0.2, dz);
          leg.add(hilt);
          const blade = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.24, 4), steelMat);
          blade.rotation.x = Math.PI;
          blade.position.set(0.25, -0.38, dz);
          leg.add(blade);
        }

        // Calf combat knife sheath
        const sheath = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.42, 0.1), leatherMat);
        sheath.position.set(0.18, -0.82, 0.02);
        leg.add(sheath);
        const kHilt = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.022, 0.16, 32, 1), gunmetalMat);
        kHilt.position.set(0.18, -0.56, 0.02);
        leg.add(kHilt);
      }
    };
    buildWispLeg(leftLeg, -1);
    buildWispLeg(rightLeg, 1);
    group.add(leftLeg, rightLeg);

    // --- Pelvis, Tactical Utility Belt & Pouches ---
    const pelvis = new THREE.Mesh(new THREE.SphereGeometry(0.36, 32, 32), suitMat);
    pelvis.scale.set(1.06, 0.56, 0.78);
    pelvis.position.set(0, 1.34, 0);
    group.add(pelvis);

    const belt = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.052, 16, 32), leatherMat);
    belt.rotation.x = Math.PI / 2;
    belt.scale.set(1.08, 0.78, 1);
    belt.position.y = 1.44;
    group.add(belt);

    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.11, 0.07), gunmetalMat);
    buckle.position.set(0, 1.44, -0.28);
    group.add(buckle);

    const pouchAngles = [0.6, 1.35, -0.6, -1.35, 2.55, -2.55];
    for (const a of pouchAngles) {
      const pouch = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.16, 0.1), leatherMat);
      pouch.position.set(Math.sin(a) * 0.37, 1.42, -Math.cos(a) * 0.28);
      pouch.rotation.y = -a;
      group.add(pouch);
      const clasp = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.035, 0.11), gunmetalMat);
      clasp.position.set(Math.sin(a) * 0.37, 1.48, -Math.cos(a) * 0.28);
      clasp.rotation.y = -a;
      group.add(clasp);
    }

    // --- Athletic Tactical Torso + Chest Armor Plates ---
    const torsoProfile = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.34, 0.04),
      new THREE.Vector2(0.37, 0.24),
      new THREE.Vector2(0.42, 0.52),
      new THREE.Vector2(0.46, 0.78),
      new THREE.Vector2(0.36, 0.94),
      new THREE.Vector2(0.2, 1.02),
      new THREE.Vector2(0.0, 1.02),
    ];
    const torso = new THREE.Mesh(new THREE.LatheGeometry(torsoProfile, 32), suitMat);
    torso.scale.set(1.06, 1.0, 0.76);
    torso.position.set(0, 1.42, 0);
    torso.castShadow = true;
    group.add(torso);

    // Segmented front chest tactical vest
    const chestPlate = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.44, 0.22), armorMat);
    chestPlate.position.set(0, 1.98, -0.22);
    chestPlate.castShadow = true;
    group.add(chestPlate);

    // Crossed harness straps on chest + 4 glowing cyan bio-vials diagonal bandolier!
    for (const side of [-1, 1]) {
      const strapPts = [
        new THREE.Vector3(side * 0.28, 2.38, -0.14),
        new THREE.Vector3(side * 0.1, 2.02, -0.35),
        new THREE.Vector3(side * -0.14, 1.66, -0.32),
        new THREE.Vector3(side * -0.26, 1.46, -0.12),
      ];
      const strap = new THREE.Mesh(createTaperedTubeGeometry(strapPts, () => 0.042, 16, 12, 0.45, 'z'), leatherMat);
      group.add(strap);
    }

    for (let i = 0; i < 4; i++) {
      const t = i / 3;
      const vx = THREE.MathUtils.lerp(-0.18, 0.19, t);
      const vy = THREE.MathUtils.lerp(1.74, 2.12, t);
      const vialG = new THREE.Group();
      vialG.position.set(vx, vy, -0.37);
      vialG.rotation.z = -0.68;
      const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.18, 32, 1), vialGlassMat);
      vialG.add(glass);
      const cap1 = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.03, 32, 1), steelMat);
      cap1.position.y = 0.095;
      vialG.add(cap1);
      const cap2 = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.03, 32, 1), steelMat);
      cap2.position.y = -0.095;
      vialG.add(cap2);
      group.add(vialG);
    }

    // --- Hexagonal Tactical Bio-Backpack w/ Twin Glowing Cyan Vents ---
    const packGroup = new THREE.Group();
    packGroup.position.set(0, 1.98, 0.34);
    group.add(packGroup);

    const packShape = new THREE.Shape();
    packShape.moveTo(-0.22, 0.32);
    packShape.lineTo(0.22, 0.32);
    packShape.lineTo(0.32, 0.12);
    packShape.lineTo(0.26, -0.26);
    packShape.lineTo(0.14, -0.34);
    packShape.lineTo(-0.14, -0.34);
    packShape.lineTo(-0.26, -0.26);
    packShape.lineTo(-0.32, 0.12);
    packShape.closePath();
    const packGeo = new THREE.ExtrudeGeometry(packShape, {
      depth: 0.2,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.035,
      bevelSegments: 2,
    });
    packGeo.center();
    const pack = new THREE.Mesh(packGeo, armorMat);
    pack.castShadow = true;
    packGroup.add(pack);

    // Backpack glowing cyan indicator slits
    const packCenterLed = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.055, 0.05), glowMat);
    packCenterLed.position.set(0, 0.02, 0.13);
    packGroup.add(packCenterLed);
    for (const sx of [-1, 1]) {
      const sideLed = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.14, 0.05), glowMat);
      sideLed.position.set(sx * 0.19, 0.12, 0.12);
      sideLed.rotation.z = sx * -0.3;
      packGroup.add(sideLed);
      const lowLed = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.12, 0.05), glowMat);
      lowLed.position.set(sx * 0.16, -0.14, 0.12);
      lowLed.rotation.z = sx * 0.26;
      packGroup.add(lowLed);
    }

    // --- Medical Cross Pauldrons ---
    for (const side of [-1, 1]) {
      const pad = new THREE.Mesh(
        new THREE.SphereGeometry(0.24, 32, 32, 0, Math.PI * 2, 0, Math.PI * 0.65),
        armorMat
      );
      pad.position.set(side * 0.49, 2.22, 0);
      pad.rotation.z = side * -0.58;
      pad.scale.set(1.0, 0.96, 1.08);
      pad.castShadow = true;
      group.add(pad);

      // Embossed medical cross (+) emblem on outer shoulder
      const crossG = new THREE.Group();
      crossG.position.set(side * 0.68, 2.18, 0);
      crossG.rotation.y = side * (Math.PI / 2);
      crossG.rotation.x = 0.08;
      crossG.add(new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.055, 0.04), crossMat));
      crossG.add(new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.16, 0.04), crossMat));
      group.add(crossG);
    }

    // Helper to build pressurized cyan forearm syringe injector
    const buildForearmSyringe = (parent: THREE.Group, xPos: number, yPos: number, zPos: number, rotX: number) => {
      const syr = new THREE.Group();
      syr.position.set(xPos, yPos, zPos);
      syr.rotation.x = rotX;

      const mount = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.08, 0.24), gunmetalMat);
      syr.add(mount);

      const canister = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.34, 32, 1), vialGlassMat);
      canister.rotation.x = Math.PI / 2;
      canister.position.set(0, 0.07, -0.02);
      syr.add(canister);

      for (const cz of [-0.19, 0.15]) {
        const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.045, 32, 1), steelMat);
        cap.rotation.x = Math.PI / 2;
        cap.position.set(0, 0.07, cz);
        syr.add(cap);
      }

      const ringMid = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.012, 16, 32), gunmetalMat);
      ringMid.position.set(0, 0.07, -0.02);
      syr.add(ringMid);

      const needle = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.26, 24), steelMat);
      needle.rotation.x = -Math.PI / 2;
      needle.position.set(0, 0.07, -0.34);
      syr.add(needle);

      parent.add(syr);
    };

    // --- Left Arm + Forearm Syringe + Supply Tube to Backpack ---
    const armL = leftArm;
    armL.position.set(-0.54, 2.18, 0);
    armL.rotation.set(0.08, 0, 0.2);
    armL.userData.baseRotX = 0.08;
    group.add(armL);

    const upperArmL = new THREE.Mesh(new THREE.CapsuleGeometry(0.115, 0.32, 12, 32), suitMat);
    upperArmL.position.y = -0.2;
    upperArmL.castShadow = true;
    armL.add(upperArmL);
    const forearmL = new THREE.Mesh(new THREE.CapsuleGeometry(0.105, 0.3, 12, 32), armorMat);
    forearmL.position.set(0, -0.52, -0.06);
    forearmL.rotation.x = 0.26;
    armL.add(forearmL);
    const gloveL = new THREE.Mesh(new THREE.SphereGeometry(0.1, 32, 32), leatherMat);
    gloveL.position.set(0, -0.78, -0.14);
    armL.add(gloveL);

    buildForearmSyringe(armL, -0.11, -0.54, -0.12, -1.28);

    const tubeLPts = [
      new THREE.Vector3(-0.22, 1.98, 0.32),
      new THREE.Vector3(-0.48, 2.02, 0.28),
      new THREE.Vector3(-0.62, 1.76, 0.08),
    ];
    group.add(new THREE.Mesh(createTaperedTubeGeometry(tubeLPts, () => 0.022, 16, 12), leatherMat));

    // --- Right Arm (weaponPivot) + Primary Nano-Dart Injector ---
    weaponPivot.position.set(0.54, 2.18, 0);
    group.add(weaponPivot);

    const upperArmR = new THREE.Mesh(new THREE.CapsuleGeometry(0.115, 0.32, 12, 32), suitMat);
    upperArmR.position.set(0, -0.18, -0.08);
    upperArmR.rotation.x = 0.55;
    upperArmR.castShadow = true;
    weaponPivot.add(upperArmR);

    const forearmR = new THREE.Mesh(new THREE.CapsuleGeometry(0.105, 0.32, 12, 32), armorMat);
    forearmR.position.set(0, -0.34, -0.36);
    forearmR.rotation.x = Math.PI / 2 - 0.14;
    weaponPivot.add(forearmR);

    const gloveR = new THREE.Mesh(new THREE.SphereGeometry(0.1, 32, 32), leatherMat);
    gloveR.position.set(0, -0.38, -0.58);
    weaponPivot.add(gloveR);

    buildForearmSyringe(weaponPivot, 0.1, -0.34, -0.44, -0.08);

    const tubeRPts = [
      new THREE.Vector3(0.22, 1.98, 0.32),
      new THREE.Vector3(0.48, 2.02, 0.26),
      new THREE.Vector3(0.62, 1.84, -0.08),
    ];
    group.add(new THREE.Mesh(createTaperedTubeGeometry(tubeRPts, () => 0.022, 16, 12), leatherMat));

    // --- Sculpted Pointed Tactical Hood + Black Respirator Mask + Glowing Cyan Eye Slits ---
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 2.66, -0.02);
    group.add(headGroup);

    // Shadowed inner head/face mask
    const maskSkull = new THREE.Mesh(new THREE.SphereGeometry(0.29, 32, 32), leatherMat);
    maskSkull.scale.set(0.95, 1.08, 1.02);
    headGroup.add(maskSkull);

    // Contoured respirator faceplate
    const jawMask = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.17, 0.26, 32, 1), armorMat);
    jawMask.scale.set(0.96, 1.0, 1.15);
    jawMask.position.set(0, -0.1, -0.08);
    headGroup.add(jawMask);

    // Twin slanted glowing cyan eye slits
    for (const side of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.036, 0.045), glowMat);
      eye.position.set(side * 0.1, 0.06, -0.26);
      eye.rotation.z = side * -0.22;
      eye.rotation.y = side * -0.25;
      headGroup.add(eye);
    }

    // Thick draped pointed hood matching reference silhouette
    const hoodDome = new THREE.Mesh(new THREE.SphereGeometry(0.37, 32, 32), suitMat);
    hoodDome.scale.set(1.06, 1.12, 1.18);
    hoodDome.position.set(0, 0.04, 0.06);
    hoodDome.castShadow = true;
    headGroup.add(hoodDome);

    // Pointed hood peak/drape arching forward over brow
    const hoodPeak = new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.42, 24), suitMat);
    hoodPeak.scale.set(1.04, 1.0, 1.12);
    hoodPeak.position.set(0, 0.26, 0.08);
    hoodPeak.rotation.x = 0.72;
    hoodPeak.castShadow = true;
    headGroup.add(hoodPeak);

    // Hood front rim fold framing the mask
    const hoodRim = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.072, 16, 32, Math.PI * 1.45), suitMat);
    hoodRim.position.set(0, 0.04, -0.15);
    hoodRim.rotation.z = -Math.PI * 0.225;
    hoodRim.rotation.x = 0.18;
    headGroup.add(hoodRim);

    // Draped neck cowl merging hood to shoulders
    const cowl = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.46, 0.28, 32, 1), suitMat);
    cowl.position.set(0, -0.28, 0.04);
    headGroup.add(cowl);

    // --- Floating Shoulder Wisp Drone (matches turnaround sheet; hides while deployed via E!) ---
    const droneRefs = createWispDroneModel(team);
    shoulderDrone = droneRefs.group;
    droneRotors = droneRefs.rotors;
    shoulderDrone.position.set(0.95, 3.05, 0.18);
    shoulderDrone.scale.setScalar(1.05);
    group.add(shoulderDrone);
  } else if (heroId === 'blade') {
    // Blade (Melee Duelist): Silver-navy layered armor, flowing short split cape, glowing energy greatsword
    const silverMat = new THREE.MeshStandardMaterial({ color: 0xdce6f3, roughness: 0.24, metalness: 0.78 });
    const navyMat = new THREE.MeshStandardMaterial({ color: isBlue ? 0x1b345b : 0x5c1d2e, roughness: 0.56, metalness: 0.22 });
    const darkTrimMat = new THREE.MeshStandardMaterial({ color: 0x1f2838, roughness: 0.62, metalness: 0.2 });
    const leatherMat = new THREE.MeshStandardMaterial({ color: 0x4b382a, roughness: 0.72, metalness: 0.08 });
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x192338, roughness: 0.62, metalness: 0.12 });
    const energyHex = isBlue ? 0x38bdf8 : 0xfb7185;
    const energyGlow = isBlue ? 0x0ea5e9 : 0xe11d48;
    const energyMat = new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      emissive: energyGlow,
      emissiveIntensity: 2.0,
      roughness: 0.12,
      metalness: 0.15,
    });
    const auraMat = new THREE.MeshBasicMaterial({
      color: energyHex,
      transparent: true,
      opacity: 0.36,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const capeMat = new THREE.MeshStandardMaterial({
      color: isBlue ? 0x1d3f72 : 0x7c1d34,
      roughness: 0.62,
      metalness: 0.14,
      side: THREE.DoubleSide,
    });

    // --- Legs (smooth armored greaves, knee guards, boots) ---
    for (const side of [-1, 1]) {
      const leg = side < 0 ? leftLeg : rightLeg;
      leg.position.set(side * 0.28, 1.05, 0);

      const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.42, 12, 24), darkTrimMat);
      thigh.position.set(0, -0.22, 0);
      thigh.castShadow = true;
      leg.add(thigh);

      const knee = new THREE.Mesh(new THREE.SphereGeometry(0.165, 16, 16), silverMat);
      knee.scale.set(1.0, 1.15, 0.9);
      knee.position.set(0, -0.46, -0.06);
      leg.add(knee);

      const kneeGold = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.022, 8, 20), goldMat);
      kneeGold.position.set(0, -0.46, -0.14);
      leg.add(kneeGold);

      const greave = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.115, 0.56, 20, 1), silverMat);
      greave.position.set(0, -0.72, 0);
      greave.castShadow = true;
      leg.add(greave);

      const greaveGem = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.28, 0.03), energyMat);
      greaveGem.position.set(0, -0.7, -0.12);
      leg.add(greaveGem);

      const boot = new THREE.Mesh(new THREE.CapsuleGeometry(0.125, 0.24, 10, 20), navyMat);
      boot.rotation.x = Math.PI / 2;
      boot.position.set(0, -0.95, -0.11);
      boot.castShadow = true;
      leg.add(boot);

      const bootToe = new THREE.Mesh(new THREE.SphereGeometry(0.115, 14, 14), goldMat);
      bootToe.scale.set(1.0, 0.72, 1.1);
      bootToe.position.set(0, -0.96, -0.22);
      leg.add(bootToe);
    }
    group.add(leftLeg, rightLeg);

    // --- Torso (sculpted breastplate, cross-chest strap, energy core, belt & front tabard) ---
    const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(0.41, 0.36, 0.36, 24, 1), navyMat);
    pelvis.position.y = 1.18;
    group.add(pelvis);

    const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.38, 0.96, 28, 1), silverMat);
    chest.position.y = 1.78;
    chest.castShadow = true;
    group.add(chest);

    const chestBack = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.36, 0.94, 24, 1), navyMat);
    chestBack.scale.set(0.95, 1, 0.72);
    chestBack.position.set(0, 1.78, 0.14);
    group.add(chestBack);

    // Chest armor chevron + glowing energy core slit
    const coreGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.1, 0), energyMat);
    coreGem.scale.set(0.85, 1.3, 0.45);
    coreGem.position.set(0, 1.96, -0.44);
    group.add(coreGem);

    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.05, 0.08), leatherMat);
    strap.position.set(-0.04, 1.82, -0.42);
    strap.rotation.z = -0.62;
    group.add(strap);

    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.068, 12, 28), navyMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 2.26;
    group.add(collar);

    const belt = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.062, 10, 28), leatherMat);
    belt.rotation.x = Math.PI / 2;
    belt.position.y = 1.24;
    group.add(belt);

    const buckle = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), energyMat);
    buckle.scale.set(0.95, 0.95, 0.5);
    buckle.position.set(0, 1.24, -0.44);
    group.add(buckle);

    // Front navy/gold tabard skirt
    const tabard = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.68, 0.06), navyMat);
    tabard.position.set(0, 0.88, -0.37);
    tabard.rotation.x = 0.08;
    group.add(tabard);

    const tabardTrim = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.08, 0.075), goldMat);
    tabardTrim.position.set(0, 0.56, -0.4);
    group.add(tabardTrim);

    // Hip scabbard (angled diagonally behind left hip)
    const scabbard = new THREE.Group();
    scabbard.position.set(-0.42, 1.15, 0.2);
    scabbard.rotation.set(0.55, 0.15, -0.32);
    const scabBody = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.04, 1.55, 16, 1), darkTrimMat);
    scabBody.position.y = -0.35;
    scabbard.add(scabBody);
    const scabCap = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.065, 0.16, 16, 1), goldMat);
    scabCap.position.y = 0.42;
    scabbard.add(scabCap);
    const scabTip = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.18, 12), goldMat);
    scabTip.rotation.x = Math.PI;
    scabTip.position.y = -1.2;
    scabbard.add(scabTip);
    group.add(scabbard);

    // --- Short split flowing cape / coat-tails (flowPart billows while walking!) ---
    flowPart = new THREE.Group();
    flowPart.position.set(0, 1.32, 0.34);
    for (const side of [-1, 0, 1]) {
      const panelW = side === 0 ? 0.54 : 0.4;
      const panelH = side === 0 ? 1.02 : 0.94;
      const panel = new THREE.Mesh(new THREE.BoxGeometry(panelW, panelH, 0.045), capeMat);
      panel.position.set(side * 0.34, -panelH * 0.48, Math.abs(side) * -0.05);
      panel.rotation.z = side * 0.18;
      panel.rotation.y = side * -0.22;
      panel.rotation.x = 0.12;
      panel.castShadow = true;
      flowPart.add(panel);

      const trim = new THREE.Mesh(new THREE.BoxGeometry(panelW + 0.03, 0.065, 0.06), goldMat);
      trim.position.set(side * 0.34, -panelH * 0.94, Math.abs(side) * -0.05 + 0.06);
      trim.rotation.z = side * 0.18;
      trim.rotation.y = side * -0.22;
      flowPart.add(trim);
    }
    group.add(flowPart);

    // --- Left Arm (shoulder pivot + layered silver-navy pauldron + gauntlet + glowing arm crest) ---
    leftArm.position.set(-0.68, 2.08, 0);
    leftArm.userData.baseRotX = 0;

    const lPauldron = new THREE.Mesh(new THREE.SphereGeometry(0.28, 22, 18, 0, Math.PI * 2, 0, Math.PI * 0.62), navyMat);
    lPauldron.scale.set(1.18, 0.92, 1.08);
    lPauldron.rotation.z = 0.28;
    lPauldron.position.set(-0.04, 0.08, 0);
    lPauldron.castShadow = true;
    leftArm.add(lPauldron);

    const lPauldronRim = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.032, 10, 24), goldMat);
    lPauldronRim.rotation.x = Math.PI / 2;
    lPauldronRim.rotation.y = 0.25;
    lPauldronRim.position.set(-0.04, -0.01, 0);
    leftArm.add(lPauldronRim);

    const lPauldronGem = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 12), energyMat);
    lPauldronGem.position.set(-0.24, 0.12, -0.05);
    leftArm.add(lPauldronGem);

    const lUpper = new THREE.Mesh(new THREE.CapsuleGeometry(0.125, 0.34, 10, 20), darkTrimMat);
    lUpper.position.set(-0.05, -0.28, 0);
    leftArm.add(lUpper);

    const lGauntlet = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.1, 0.42, 20, 1), silverMat);
    lGauntlet.position.set(-0.06, -0.66, -0.04);
    lGauntlet.castShadow = true;
    leftArm.add(lGauntlet);

    const lBracerGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.055, 0), energyMat);
    lBracerGem.position.set(-0.18, -0.62, -0.06);
    leftArm.add(lBracerGem);

    const lHand = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 14), leatherMat);
    lHand.position.set(-0.06, -0.92, -0.06);
    leftArm.add(lHand);
    group.add(leftArm);

    // --- Right Arm / weaponPivot (pauldron + gauntlet + glowing cyan energy greatsword!) ---
    weaponPivot.position.set(0.68, 2.08, 0);
    group.add(weaponPivot);

    const rPauldron = new THREE.Mesh(new THREE.SphereGeometry(0.28, 22, 18, 0, Math.PI * 2, 0, Math.PI * 0.62), silverMat);
    rPauldron.scale.set(1.18, 0.92, 1.08);
    rPauldron.rotation.z = -0.28;
    rPauldron.position.set(0.04, 0.08, 0);
    rPauldron.castShadow = true;
    weaponPivot.add(rPauldron);

    const rPauldronRim = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.032, 10, 24), goldMat);
    rPauldronRim.rotation.x = Math.PI / 2;
    rPauldronRim.rotation.y = -0.25;
    rPauldronRim.position.set(0.04, -0.01, 0);
    weaponPivot.add(rPauldronRim);

    const rPauldronGem = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 12), energyMat);
    rPauldronGem.position.set(0.24, 0.12, -0.05);
    weaponPivot.add(rPauldronGem);

    const rUpper = new THREE.Mesh(new THREE.CapsuleGeometry(0.125, 0.34, 10, 20), darkTrimMat);
    rUpper.position.set(0.05, -0.28, 0);
    weaponPivot.add(rUpper);

    const rGauntlet = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.1, 0.42, 20, 1), silverMat);
    rGauntlet.position.set(0.07, -0.66, -0.08);
    rGauntlet.rotation.x = 0.24;
    rGauntlet.castShadow = true;
    weaponPivot.add(rGauntlet);

    const rHand = new THREE.Mesh(new THREE.SphereGeometry(0.115, 14, 14), leatherMat);
    rHand.position.set(0.1, -0.9, -0.16);
    weaponPivot.add(rHand);

    // Glowing Energy Greatsword firmly gripped in right hand, angled outward & forward clearly
    const sword = new THREE.Group();
    sword.position.set(0.12, -0.89, -0.2);
    sword.rotation.set(-0.78, 0.12, -0.28);
    weaponPivot.add(sword);

    const pommel = new THREE.Mesh(new THREE.OctahedronGeometry(0.085, 0), goldMat);
    pommel.position.y = -0.36;
    sword.add(pommel);

    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.054, 0.56, 16, 1), leatherMat);
    grip.position.y = -0.08;
    sword.add(grip);

    const crossGuard = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.11, 0.12), goldMat);
    crossGuard.position.y = 0.22;
    sword.add(crossGuard);

    for (const gs of [-1, 1]) {
      const wing = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.26, 8), goldMat);
      wing.rotation.z = gs * -1.05;
      wing.position.set(gs * 0.3, 0.26, 0);
      sword.add(wing);
    }

    const guardGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.09, 0), energyMat);
    guardGem.position.set(0, 0.24, 0);
    sword.add(guardGem);

    const bladeShape = new THREE.Shape();
    bladeShape.moveTo(-0.14, 0);
    bladeShape.lineTo(0.14, 0);
    bladeShape.lineTo(0.1, 1.85);
    bladeShape.lineTo(0, 2.38);
    bladeShape.lineTo(-0.1, 1.85);
    bladeShape.closePath();
    const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, {
      depth: 0.048,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.015,
      bevelSegments: 2,
    });
    bladeGeo.translate(0, 0.28, -0.024);
    const bladeCore = new THREE.Mesh(bladeGeo, silverMat);
    bladeCore.castShadow = true;
    sword.add(bladeCore);

    // Glowing cyan energy rune fuller & outer edge sheath
    const fuller = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.85, 0.1), energyMat);
    fuller.position.y = 1.24;
    sword.add(fuller);

    const aura = new THREE.Mesh(bladeGeo, auraMat);
    aura.scale.set(1.28, 1.04, 1.6);
    aura.position.y = -0.03;
    sword.add(aura);

    // --- Smooth Neck connecting collar to head cleanly ---
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.19, 0.3, 20, 1), skinMat);
    neck.position.set(0, 2.34, 0);
    neck.castShadow = true;
    group.add(neck);

    // --- Head & Heroic Dark-Navy Spiky Hair (balanced size with torso & shoulders) ---
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 2.68, 0);
    group.add(headGroup);

    const face = new THREE.Mesh(new THREE.SphereGeometry(0.36, 28, 28), skinMat);
    face.scale.set(0.96, 1.04, 0.96);
    face.castShadow = true;
    headGroup.add(face);

    // Focused determined eyes
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x16243b });
    for (const es of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.046, 10, 10), eyeMat);
      eye.position.set(es * 0.125, 0.02, -0.32);
      headGroup.add(eye);
      const brow = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.026, 0.03), hairMat);
      brow.position.set(es * 0.125, 0.095, -0.325);
      brow.rotation.z = es * -0.18;
      headGroup.add(brow);
    }

    // Smooth dark-navy hair cap + sculpted windswept spikes
    const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.385, 24, 24, 0, Math.PI * 2, 0, Math.PI * 0.6), hairMat);
    hairCap.scale.set(1.02, 1.04, 1.08);
    hairCap.position.set(0, 0.06, 0.05);
    hairCap.rotation.x = -0.18;
    hairCap.castShadow = true;
    headGroup.add(hairCap);

    const spikes: Array<[number, number, number, number, number, number, number]> = [
      [-0.16, 0.37, -0.05, 0.35, -0.2, 0.45, 0.4],
      [0.02, 0.42, -0.08, 0.25, 0.1, 0.35, 0.44],
      [0.2, 0.35, -0.02, 0.4, 0.25, -0.25, 0.38],
      [-0.25, 0.26, 0.1, -0.2, -0.4, 0.55, 0.36],
      [0.23, 0.24, 0.12, -0.35, 0.3, -0.5, 0.36],
      [0, 0.31, 0.24, -0.85, 0.1, 0.15, 0.38],
    ];
    for (const [sx, sy, sz, rx, ry, rz, sh] of spikes) {
      const sp = new THREE.Mesh(new THREE.ConeGeometry(0.115, sh, 12), hairMat);
      sp.position.set(sx, sy, sz);
      sp.rotation.set(rx, ry, rz);
      sp.castShadow = true;
      headGroup.add(sp);
    }
  }

  group.add(shieldMesh);

  return { group, weaponPivot, leftArm, shieldMesh, leftLeg, rightLeg, flowPart, staffOrb, shoulderDrone, droneRotors };
}


let cachedMinionAssets: {
  rangedBody: THREE.CylinderGeometry;
  meleeBody: THREE.CylinderGeometry;
  head: THREE.SphereGeometry;
  crest: THREE.BoxGeometry;
  wand: THREE.BoxGeometry;
  shield: THREE.BoxGeometry;
  sword: THREE.BoxGeometry;
  mats: Record<
    string,
    { body: THREE.MeshStandardMaterial; metal: THREE.MeshStandardMaterial; trim: THREE.MeshStandardMaterial }
  >;
} | null = null;

function getMinionAssets(team: Team, ranged: boolean) {
  if (!cachedMinionAssets) {
    cachedMinionAssets = {
      rangedBody: new THREE.CylinderGeometry(0.36, 0.46, 1.1, 32, 1),
      meleeBody: new THREE.CylinderGeometry(0.44, 0.52, 1.1, 32, 1),
      head: new THREE.SphereGeometry(0.34, 24, 18),
      crest: new THREE.BoxGeometry(0.14, 0.28, 0.42),
      wand: new THREE.BoxGeometry(0.14, 0.14, 0.78),
      shield: new THREE.BoxGeometry(0.14, 0.68, 0.55),
      sword: new THREE.BoxGeometry(0.1, 0.72, 0.14),
      mats: {},
    };
  }
  const key = `${team}-${ranged ? 'r' : 'm'}`;
  if (!cachedMinionAssets.mats[key]) {
    const colors = teamHex(team);
    cachedMinionAssets.mats[key] = {
      body: new THREE.MeshStandardMaterial({ color: colors.main, roughness: 0.55, metalness: 0.2 }),
      metal: new THREE.MeshStandardMaterial({
        color: ranged ? 0x475569 : 0x334155,
        roughness: 0.45,
        metalness: 0.55,
      }),
      trim: new THREE.MeshStandardMaterial({
        color: colors.glow,
        emissive: colors.main,
        emissiveIntensity: ranged ? 0.8 : 0.35,
        roughness: 0.35,
      }),
    };
  }
  return { geos: cachedMinionAssets, mats: cachedMinionAssets.mats[key] };
}

export function createMinionModel(team: Team, ranged: boolean): THREE.Group {
  const { geos, mats } = getMinionAssets(team, ranged);
  const group = new THREE.Group();

  const body = new THREE.Mesh(ranged ? geos.rangedBody : geos.meleeBody, mats.body);
  body.position.y = 0.55;
  body.castShadow = true;
  group.add(body);

  const head = new THREE.Mesh(geos.head, mats.metal);
  head.position.y = 1.28;
  head.castShadow = true;
  group.add(head);

  const crest = new THREE.Mesh(geos.crest, mats.trim);
  crest.position.y = 1.56;
  group.add(crest);

  if (ranged) {
    const wand = new THREE.Mesh(geos.wand, mats.trim);
    wand.position.set(0.44, 0.86, -0.3);
    group.add(wand);
  } else {
    const shield = new THREE.Mesh(geos.shield, mats.metal);
    shield.position.set(-0.52, 0.72, -0.18);
    group.add(shield);
    const sword = new THREE.Mesh(geos.sword, mats.trim);
    sword.position.set(0.52, 0.88, -0.25);
    sword.rotation.x = 0.4;
    group.add(sword);
  }

  return group;
}

/**
 * First-person camera-attached weapon viewmodel matching the sculpted hero models
 * (oriented down -Z toward the crosshair).
 */
export function createViewModel(heroId: HeroId, team: Team): THREE.Group {
  const isBlue = team === 'blue';
  const g = new THREE.Group();
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xe3ae3c, roughness: 0.24, metalness: 0.85 });

  if (heroId === 'gunner') {
    const accent = isBlue ? 0x2563eb : 0xdc2626;
    const glow = isBlue ? 0x38bdf8 : 0xfb7185;
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf4f7fc, roughness: 0.56, metalness: 0.1 });
    const blueMat = new THREE.MeshStandardMaterial({ color: accent, roughness: 0.36, metalness: 0.34 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x1b2230, roughness: 0.32, metalness: 0.78 });
    const glowMat = new THREE.MeshStandardMaterial({ color: glow, emissive: accent, emissiveIntensity: 1.75, roughness: 0.14 });

    const rifle = new THREE.Group();
    rifle.position.set(0.32, -0.28, -0.58);
    g.add(rifle);

    // Sculpted side-profile white shroud
    const shape = new THREE.Shape();
    shape.moveTo(-0.28, -0.06);
    shape.lineTo(-0.28, 0.08);
    shape.lineTo(0.42, 0.09);
    shape.lineTo(0.68, 0.04);
    shape.lineTo(0.68, -0.06);
    shape.lineTo(0.08, -0.08);
    shape.lineTo(-0.04, -0.18);
    shape.lineTo(-0.14, -0.18);
    shape.lineTo(-0.18, -0.04);
    shape.closePath();

    const bodyGeo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.1,
      bevelEnabled: true,
      bevelThickness: 0.016,
      bevelSize: 0.012,
      bevelSegments: 2,
    });
    bodyGeo.translate(0, 0, -0.05);
    bodyGeo.rotateY(Math.PI / 2);
    rifle.add(new THREE.Mesh(bodyGeo, whiteMat));

    const stock = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.13, 0.24), blueMat);
    stock.position.set(0, -0.02, 0.14);
    rifle.add(stock);

    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.042, 0.56), glowMat);
    rail.position.set(0, -0.01, -0.34);
    rifle.add(rail);

    const scope = new THREE.Mesh(new THREE.CapsuleGeometry(0.036, 0.2, 12, 32), darkMat);
    scope.rotation.x = Math.PI / 2;
    scope.position.set(0, 0.12, -0.16);
    rifle.add(scope);

    const scopeGold = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.026, 0.14), goldMat);
    scopeGold.position.set(0, 0.155, -0.16);
    rifle.add(scopeGold);

    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.36, 32, 1), darkMat);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.0, -0.82);
    rifle.add(barrel);

    const muzzle = new THREE.Mesh(new THREE.TorusGeometry(0.034, 0.01, 16, 32), glowMat);
    muzzle.position.set(0, 0.0, -0.97);
    rifle.add(muzzle);
  } else if (heroId === 'mage') {
    const primary = isBlue ? 0x432391 : 0x881337;
    const orbColor = isBlue ? 0xc084fc : 0xfb7185;
    const shaftMat = new THREE.MeshStandardMaterial({ color: primary, roughness: 0.44, metalness: 0.26 });
    const orbMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      emissive: orbColor,
      emissiveIntensity: 2.3,
      roughness: 0.06,
      clearcoat: 1.0,
    });

    const staff = new THREE.Group();
    staff.position.set(0.36, -0.32, -0.62);
    staff.rotation.set(-0.22, -0.14, 0.12);
    g.add(staff);

    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.034, 1.05, 32, 1), shaftMat);
    shaft.position.y = -0.14;
    staff.add(shaft);

    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.044, 0.1, 32, 1), goldMat);
    collar.position.y = 0.24;
    staff.add(collar);

    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.028, 16, 32), goldMat);
    ring.position.y = 0.46;
    staff.add(ring);

    for (let i = 0; i < 4; i++) {
      const prong = new THREE.Mesh(new THREE.ConeGeometry(0.034, 0.13, 24), goldMat);
      const a = (i * Math.PI) / 2;
      prong.position.set(Math.cos(a) * 0.22, 0.46 + Math.sin(a) * 0.22, 0);
      prong.rotation.z = a - Math.PI / 2;
      staff.add(prong);
    }

    const orb = new THREE.Mesh(new THREE.IcosahedronGeometry(0.105, 2), orbMat);
    orb.position.y = 0.46;
    staff.add(orb);
  } else if (heroId === 'wisp') {
    // Wisp first-person forearm-mounted pressurized cyan bio-injector & left hand vial
    const glowHex = isBlue ? 0x22d3ee : 0xfb7185;
    const glowEmissive = isBlue ? 0x06b6d4 : 0xe11d48;
    const suitMat = new THREE.MeshStandardMaterial({ color: 0x1c2128, roughness: 0.72, metalness: 0.12 });
    const armorMat = new THREE.MeshStandardMaterial({ color: 0x2c3440, roughness: 0.36, metalness: 0.62 });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0xdbe4ef, roughness: 0.2, metalness: 0.92 });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: glowHex,
      emissive: glowEmissive,
      emissiveIntensity: 1.6,
      roughness: 0.08,
      metalness: 0.05,
      transparent: true,
      opacity: 0.85,
      clearcoat: 1.0,
    });

    const injector = new THREE.Group();
    injector.position.set(0.32, -0.28, -0.56);
    injector.rotation.set(0.06, 0.08, -0.1);
    g.add(injector);

    const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.34, 12, 32), suitMat);
    forearm.rotation.x = Math.PI / 2;
    forearm.position.set(0, -0.06, 0.14);
    injector.add(forearm);

    const brace = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.06, 0.24), armorMat);
    brace.position.set(0, 0.01, -0.02);
    injector.add(brace);

    const canister = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.3, 32, 1), glassMat);
    canister.rotation.x = Math.PI / 2;
    canister.position.set(0, 0.068, -0.04);
    injector.add(canister);

    for (const cz of [-0.19, 0.11]) {
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.036, 32, 1), steelMat);
      cap.rotation.x = Math.PI / 2;
      cap.position.set(0, 0.068, cz);
      injector.add(cap);
    }

    const needle = new THREE.Mesh(new THREE.ConeGeometry(0.015, 0.24, 24), steelMat);
    needle.rotation.x = -Math.PI / 2;
    needle.position.set(0, 0.068, -0.32);
    injector.add(needle);

    // Subtle left forearm bio-vial silhouette
    const leftHand = new THREE.Group();
    leftHand.position.set(-0.38, -0.36, -0.52);
    leftHand.rotation.set(0.24, -0.25, 0.22);
    g.add(leftHand);

    const lVial = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.22, 32, 1), glassMat);
    leftHand.add(lVial);
    const lCap1 = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.028, 32, 1), steelMat);
    lCap1.position.y = 0.115;
    leftHand.add(lCap1);
    const lCap2 = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.028, 32, 1), steelMat);
    lCap2.position.y = -0.115;
    leftHand.add(lCap2);
  } else if (heroId === 'blade') {
    // Blade first-person energy greatsword + silver-navy armored gauntlet peek
    const energyHex = isBlue ? 0x38bdf8 : 0xfb7185;
    const energyGlow = isBlue ? 0x0ea5e9 : 0xe11d48;
    const silverMat = new THREE.MeshStandardMaterial({ color: 0xdce6f3, roughness: 0.22, metalness: 0.82 });
    const navyMat = new THREE.MeshStandardMaterial({ color: isBlue ? 0x1b345b : 0x5c1d2e, roughness: 0.5, metalness: 0.3 });
    const energyMat = new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      emissive: energyGlow,
      emissiveIntensity: 2.1,
      roughness: 0.12,
      metalness: 0.15,
    });
    const auraMat = new THREE.MeshBasicMaterial({
      color: energyHex,
      transparent: true,
      opacity: 0.34,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    });

    const sword = new THREE.Group();
    sword.position.set(0.32, -0.32, -0.56);
    sword.rotation.set(-0.34, 0.22, -0.18);
    g.add(sword);

    // Visible leather hilt, gold pommel & armored right hand gripping the energy sword
    const hiltMat = new THREE.MeshStandardMaterial({ color: 0x3b2a1e, roughness: 0.72, metalness: 0.08 });
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.034, 0.28, 14, 1), hiltMat);
    grip.position.y = -0.16;
    sword.add(grip);

    const pommel = new THREE.Mesh(new THREE.OctahedronGeometry(0.048, 0), goldMat);
    pommel.position.y = -0.31;
    sword.add(pommel);

    const rightHand = new THREE.Mesh(new THREE.SphereGeometry(0.072, 14, 14), navyMat);
    rightHand.position.set(0, -0.14, 0.01);
    sword.add(rightHand);

    const guard = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.068, 0.085), goldMat);
    guard.position.y = -0.02;
    sword.add(guard);

    const guardGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.06, 0), energyMat);
    guardGem.position.set(0, -0.01, 0.02);
    sword.add(guardGem);

    const bladeShape = new THREE.Shape();
    bladeShape.moveTo(-0.072, 0);
    bladeShape.lineTo(0.072, 0);
    bladeShape.lineTo(0.048, 0.72);
    bladeShape.lineTo(0, 0.94);
    bladeShape.lineTo(-0.048, 0.72);
    bladeShape.closePath();
    const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, {
      depth: 0.028,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.008,
      bevelSegments: 2,
    });
    bladeGeo.translate(0, 0, -0.014);
    sword.add(new THREE.Mesh(bladeGeo, silverMat));

    const fuller = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.7, 0.062), energyMat);
    fuller.position.y = 0.36;
    sword.add(fuller);

    const aura = new THREE.Mesh(bladeGeo, auraMat);
    aura.scale.set(1.32, 1.04, 1.65);
    sword.add(aura);

    // Subtle left armored bracer framing the duel stance
    const leftGauntlet = new THREE.Group();
    leftGauntlet.position.set(-0.42, -0.4, -0.5);
    leftGauntlet.rotation.set(0.32, -0.35, 0.28);
    g.add(leftGauntlet);
    const lArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.078, 0.3, 10, 20), navyMat);
    lArm.rotation.x = Math.PI / 2;
    leftGauntlet.add(lArm);
    const lPlate = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.06, 0.22), silverMat);
    lPlate.position.set(0, 0.06, -0.04);
    leftGauntlet.add(lPlate);
    const lGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.036, 0), energyMat);
    lGem.position.set(-0.055, 0.065, -0.04);
    leftGauntlet.add(lGem);
  } else {
    // Tank: right knight broadsword + left winged kite shield corner peek
    const capeHex = isBlue ? 0x1d6feb : 0xc81e3a;
    const glowHex = isBlue ? 0x38bdf8 : 0xfb7185;
    const silverMat = new THREE.MeshStandardMaterial({ color: 0xdce4f0, roughness: 0.26, metalness: 0.78 });
    const slateMat = new THREE.MeshStandardMaterial({ color: 0x303848, roughness: 0.42, metalness: 0.68 });
    const glowMat = new THREE.MeshStandardMaterial({ color: glowHex, emissive: capeHex, emissiveIntensity: 1.85, roughness: 0.14 });

    const sword = new THREE.Group();
    sword.position.set(0.38, -0.34, -0.58);
    sword.rotation.set(-0.24, 0.12, -0.18);
    g.add(sword);

    const guard = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.065, 0.08), goldMat);
    guard.position.y = -0.02;
    sword.add(guard);

    const bladeShape = new THREE.Shape();
    bladeShape.moveTo(-0.075, 0);
    bladeShape.lineTo(0.075, 0);
    bladeShape.lineTo(0.052, 0.62);
    bladeShape.lineTo(0, 0.78);
    bladeShape.lineTo(-0.052, 0.62);
    bladeShape.closePath();
    const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, {
      depth: 0.036,
      bevelEnabled: true,
      bevelThickness: 0.014,
      bevelSize: 0.01,
      bevelSegments: 2,
    });
    bladeGeo.translate(0, 0, -0.018);
    sword.add(new THREE.Mesh(bladeGeo, silverMat));

    const fuller = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.56, 0.075), glowMat);
    fuller.position.y = 0.28;
    sword.add(fuller);

    // Shield peek on bottom-left
    const shield = new THREE.Group();
    shield.position.set(-0.44, -0.38, -0.56);
    shield.rotation.set(0.18, 0.42, 0.08);
    g.add(shield);

    const shFrame = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.48, 0.055), goldMat);
    shield.add(shFrame);
    const shInner = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.4, 0.068), slateMat);
    shield.add(shInner);
    const shGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.075, 0), glowMat);
    shGem.scale.set(0.9, 1.25, 0.5);
    shGem.position.z = 0.03;
    shield.add(shGem);
  }

  return g;
}

