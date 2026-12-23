import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';

/**
 * 4 Distinct Real Studio-Grade Luxury Vehicles (all normalized +Z forward, min_Y = 0, Draco-compressed!)
 */
export const VEHICLE_CATALOG = [
  {
    id: 'g63',
    name: '奔驰 AMG G63',
    brand: 'Mercedes-AMG',
    subtitle: '豪华硬派越野大G · 重度越野泥浆挑战',
    file: './models/g63.glb',
    rotateY: Math.PI,
    swatch: 'linear-gradient(135deg, #1b385c 0%, #09182e 60%, #1c2026 100%)',
    defaultPaint: '#0c2246',
    paintMetalness: 0.78,
    paintRoughness: 0.13,
    camDist: 5.55,
    camTargetY: 0.96,
    cabinClipY: 1.24,
    cabinFrontZ: 1.04,
    cabinRearZ: -1.96,
    cabinBox: { xMax: 0.78, yMin: 0.48, yMax: 1.54, zMin: -1.55, zMax: 0.90 },
    cabinCam: {
      driver:    { az:  0.66, el: 0.72, dist: 2.55, targetX:  0.18, targetY: 0.96, targetZ: 0.08 },
      passenger: { az: -0.66, el: 0.72, dist: 2.55, targetX: -0.18, targetY: 0.96, targetZ: 0.08 },
      center:    { az:  0.06, el: 0.84, dist: 2.68, targetX:  0.00, targetY: 0.96, targetZ: 0.06 },
    },
    cabinDebrisFloorY: 0.78,
    cabinDebrisSpan: { x: 0.62, zMin: -0.95, zMax: 0.35 },
  },
  {
    id: 'su7',
    name: '小米 SU7 Max',
    brand: 'Xiaomi Auto',
    subtitle: '海湾蓝科技轿跑 · 抖音人气爆款神车',
    file: './models/su7.glb',
    rotateY: 0,
    swatch: 'linear-gradient(135deg, #56b6d9 0%, #24789c 58%, #103e54 100%)',
    defaultPaint: '#3798be',
    paintMetalness: 0.72,
    paintRoughness: 0.12,
    camDist: 5.25,
    camTargetY: 0.72,
    cabinClipY: 0.92,
    cabinFrontZ: 1.18,
    cabinRearZ: -1.85,
    cabinBox: { xMax: 0.74, yMin: 0.22, yMax: 1.18, zMin: -1.35, zMax: 0.98 },
    cabinCam: {
      driver:    { az:  0.64, el: 0.94, dist: 1.85, targetX:  0.20, targetY: 0.56, targetZ: 0.12 },
      passenger: { az: -0.64, el: 0.94, dist: 1.85, targetX: -0.20, targetY: 0.56, targetZ: 0.12 },
      center:    { az:  0.04, el: 1.06, dist: 1.95, targetX:  0.00, targetY: 0.54, targetZ: 0.12 },
    },
    cabinDebrisFloorY: 0.44,
    cabinDebrisSpan: { x: 0.60, zMin: -0.48, zMax: 0.78 },
  },
  {
    id: 'ferrari',
    name: '法拉利 458 Spider',
    brand: 'Ferrari',
    subtitle: '皇家深海蓝敞篷超跑 · 意式红线真皮座舱',
    file: './models/ferrari.glb',
    rotateY: Math.PI,
    swatch: 'linear-gradient(135deg, #2557b8 0%, #0a1f52 55%, #061232 100%)',
    defaultPaint: '#0b2460',
    paintMetalness: 0.78,
    paintRoughness: 0.12,
    camDist: 4.85,
    camTargetY: 0.66,
    cabinClipY: 0.86,
    cabinFrontZ: 1.04,
    cabinRearZ: -0.92,
    cabinBox: { xMax: 0.70, yMin: 0.18, yMax: 1.00, zMin: -0.82, zMax: 0.92 },
    cabinCam: {
      driver:    { az:  0.62, el: 0.96, dist: 1.62, targetX:  0.14, targetY: 0.44, targetZ: 0.16 },
      passenger: { az: -0.62, el: 0.96, dist: 1.62, targetX: -0.14, targetY: 0.44, targetZ: 0.16 },
      center:    { az:  0.04, el: 1.08, dist: 1.72, targetX:  0.00, targetY: 0.42, targetZ: 0.18 },
    },
    cabinDebrisFloorY: 0.36,
    cabinDebrisSpan: { x: 0.58, zMin: -0.32, zMax: 0.86 },
  },
  {
    id: 'bmw_m2',
    name: '宝马 M2 G87',
    brand: 'BMW M',
    subtitle: '宽体双门性能猛兽 · 赛道级精洗护理',
    file: './models/bmw_m2.glb',
    rotateY: 0,
    swatch: 'linear-gradient(135deg, #7cc6e8 0%, #3a8ab5 58%, #1a4763 100%)',
    defaultPaint: '#5ca9d1',
    paintMetalness: 0.70,
    paintRoughness: 0.13,
    camDist: 4.95,
    camTargetY: 0.72,
    cabinClipY: 0.92,
    cabinFrontZ: 1.06,
    cabinRearZ: -1.65,
    cabinBox: { xMax: 0.70, yMin: 0.22, yMax: 1.18, zMin: -1.32, zMax: 0.96 },
    cabinCam: {
      driver:    { az:  0.64, el: 0.94, dist: 1.80, targetX:  0.18, targetY: 0.54, targetZ: 0.12 },
      passenger: { az: -0.64, el: 0.94, dist: 1.80, targetX: -0.18, targetY: 0.54, targetZ: 0.12 },
      center:    { az:  0.04, el: 1.06, dist: 1.90, targetX:  0.00, targetY: 0.52, targetZ: 0.12 },
    },
    cabinDebrisFloorY: 0.44,
    cabinDebrisSpan: { x: 0.56, zMin: -0.45, zMax: 0.74 },
  },
];

export const PAINT_SWATCHES = [
  { id: 'default', label: '原厂', color: null },
  { id: 'royal',   label: '皇家蓝', color: '#0b2460' },
  { id: 'bay',     label: '海湾蓝', color: '#3798be' },
  { id: 'rosso',   label: '法拉利红', color: '#b50c1a' },
  { id: 'obsidian',label: '曜石黑', color: '#14171d' },
  { id: 'emerald', label: '翡翠绿', color: '#0a442d' },
  { id: 'silver',  label: '液态银', color: '#b8c3d0' },
];

/**
 * BULLETPROOF Zero-Overlap 6-Tile + 4-Wheel UV Atlas (`aMaskUv`) & Outermost-Depth (`aTileDepth`) Generator!
 * Fixes opposite-side inner door walls overwriting outer doors by:
 *   1. Assigning Left/Right and Front/Rear STRICTLY by triangle centroid side relative to car center
 *   2. Computing `aTileDepth` (0.0 at outermost exterior skin -> 0.95 for inward/recessed shells)
 *      so hardware Z-buffer depth testing guarantees the outermost visible exterior panel ALWAYS owns posMap(u,v)!
 */
function buildAutoMaskUvForMesh(mesh, carRoot, carBounds, isWheel = false) {
  const geo = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone();
  mesh.geometry.dispose();
  mesh.geometry = geo;

  const pos = geo.attributes.position;
  const count = pos.count;
  const maskUvs = new Float32Array(count * 2);
  const tileDepths = new Float32Array(count);

  carRoot.updateMatrixWorld(true);
  const invRoot = new THREE.Matrix4().copy(carRoot.matrixWorld).invert();
  const toCarLocal = new THREE.Matrix4().multiplyMatrices(invRoot, mesh.matrixWorld);

  const vA = new THREE.Vector3();
  const vB = new THREE.Vector3();
  const vC = new THREE.Vector3();
  const e1 = new THREE.Vector3();
  const e2 = new THREE.Vector3();
  const fn = new THREE.Vector3();
  const cent = new THREE.Vector3();

  const minP = carBounds.min;
  const maxP = carBounds.max;
  const mid = new THREE.Vector3().addVectors(minP, maxP).multiplyScalar(0.5);
  const span = new THREE.Vector3().subVectors(maxP, minP);
  const clamp01 = (v) => Math.max(0.0, Math.min(1.0, v));

  // Pre-compute wheel bounding centers per quadrant if this mesh is a merged multi-wheel mesh
  const wheelQuads = [
    { minZ: Infinity, maxZ: -Infinity, minY: Infinity, maxY: -Infinity, valid: false },
    { minZ: Infinity, maxZ: -Infinity, minY: Infinity, maxY: -Infinity, valid: false },
    { minZ: Infinity, maxZ: -Infinity, minY: Infinity, maxY: -Infinity, valid: false },
    { minZ: Infinity, maxZ: -Infinity, minY: Infinity, maxY: -Infinity, valid: false },
  ];
  if (isWheel) {
    for (let i = 0; i < count; i++) {
      vA.fromBufferAttribute(pos, i).applyMatrix4(toCarLocal);
      const qIdx = (vA.x >= mid.x ? 1 : 0) + (vA.z >= mid.z ? 2 : 0);
      const q = wheelQuads[qIdx];
      q.valid = true;
      if (vA.z < q.minZ) q.minZ = vA.z;
      if (vA.z > q.maxZ) q.maxZ = vA.z;
      if (vA.y < q.minY) q.minY = vA.y;
      if (vA.y > q.maxY) q.maxY = vA.y;
    }
  }

  for (let i = 0; i < count; i += 3) {
    vA.fromBufferAttribute(pos, i).applyMatrix4(toCarLocal);
    vB.fromBufferAttribute(pos, i + 1).applyMatrix4(toCarLocal);
    vC.fromBufferAttribute(pos, i + 2).applyMatrix4(toCarLocal);

    e1.subVectors(vB, vA);
    e2.subVectors(vC, vA);
    fn.crossVectors(e1, e2);
    const len = fn.length();
    if (len > 1e-8) fn.divideScalar(len);
    else fn.set(0, 1, 0);

    cent.copy(vA).add(vB).add(vC).multiplyScalar(1 / 3);
    const cNx = clamp01((cent.x - minP.x) / span.x);
    const cNy = clamp01((cent.y - minP.y) / span.y);
    const cNz = clamp01((cent.z - minP.z) / span.z);

    let region = 'top';
    let qIdx = 0;
    // Mark downward-facing bevels / bumper chins / under-lips / recessed undersides as crevices (depth >= 0.80)
    // so they STILL paint visually when brushed, but NEVER block 100% completion or flash as missed nooks!
    const chinCutY = minP.y + span.y * 0.18;
    let isUnderside = fn.y < -0.22 || (!isWheel && cent.y < chinCutY);

    if (isWheel) {
      qIdx = (cent.x >= mid.x ? 1 : 0) + (cent.z >= mid.z ? 2 : 0);
      region = 'wheel';
    } else if (fn.y >= 0.42) {
      region = 'top';
    } else if (Math.abs(fn.x) >= Math.abs(fn.z)) {
      // STRICTLY use centroid side (cent.x vs mid.x) so opposite-side inner door walls NEVER enter this side's tile!
      region = cent.x >= mid.x ? 'right' : 'left';
    } else {
      region = cent.z >= mid.z ? 'front' : 'rear';
    }

    const verts = [vA, vB, vC];
    for (let k = 0; k < 3; k++) {
      const p = verts[k];
      const nx = clamp01((p.x - minP.x) / span.x);
      const ny = clamp01((p.y - minP.y) / span.y);
      const nz = clamp01((p.z - minP.z) / span.z);

      let u = 0.5;
      let v = 0.5;
      let depth = 0.5;

      if (region === 'top') {
        u = 0.016 + nx * 0.468;
        v = 0.016 + nz * 0.468;
        depth = isUnderside ? 0.94 : (1.0 - ny) * 0.48;
      } else if (region === 'left') {
        u = 0.516 + nz * 0.468;
        v = 0.016 + ny * 0.468;
        // Outward-facing left skin (fn.x <= 0) ALWAYS beats inner door cavity (fn.x > 0)!
        depth = isUnderside ? 0.94 : (fn.x <= 0.1 ? nx * 0.45 : 0.62 + nx * 0.32);
      } else if (region === 'right') {
        u = 0.516 + nz * 0.468;
        v = 0.516 + ny * 0.468;
        // Outward-facing right skin (fn.x >= 0) ALWAYS beats inner door cavity (fn.x < 0)!
        depth = isUnderside ? 0.94 : (fn.x >= -0.1 ? (1.0 - nx) * 0.45 : 0.62 + (1.0 - nx) * 0.32);
      } else if (region === 'front') {
        u = 0.016 + nx * 0.226;
        v = 0.516 + ny * 0.218;
        depth = isUnderside ? 0.94 : (fn.z >= -0.1 ? (1.0 - nz) * 0.45 : 0.62 + (1.0 - nz) * 0.32);
      } else if (region === 'rear') {
        u = 0.256 + nx * 0.226;
        v = 0.516 + ny * 0.218;
        depth = isUnderside ? 0.94 : (fn.z <= 0.1 ? nz * 0.45 : 0.62 + nz * 0.32);
      } else {
        const col = qIdx % 2;
        const row = Math.floor(qIdx / 2);
        const u0 = 0.016 + col * 0.236;
        const v0 = 0.756 + row * 0.116;
        const q = wheelQuads[qIdx];
        const zSpan = Math.max(0.25, q.maxZ - q.minZ);
        const ySpan = Math.max(0.25, q.maxY - q.minY);
        const dz = clamp01((p.z - q.minZ) / zSpan);
        const dy = clamp01((p.y - q.minY) / ySpan);
        u = u0 + dz * 0.220;
        v = v0 + dy * 0.104;
        // Outer wheel face beats inner barrel!
        depth = cent.x >= mid.x ? (1.0 - nx) * 0.5 : nx * 0.5;
      }

      const vi = i + k;
      maskUvs[vi * 2] = u;
      maskUvs[vi * 2 + 1] = v;
      tileDepths[vi] = Math.max(0.01, Math.min(0.98, depth));
    }
  }

  geo.setAttribute('aMaskUv', new THREE.BufferAttribute(maskUvs, 2));
  geo.setAttribute('aTileDepth', new THREE.BufferAttribute(tileDepths, 1));
}

/**
 * Classifies any mesh/material name from Ferrari, Mercedes G63, Xiaomi SU7 Max, or BMW M2
 * into semantic roles: paint | glass | wheel | tire | brake | light | interior | exteriorTrim.
 */
function classifyCarPart(meshName, matName) {
  const s = `${meshName} ${matName}`.toLowerCase();

  // 1. Interior parts (kept free of exterior mud, interactive targets for Step 7 内饰吸尘!)
  if (
    s.includes('interior') ||
    s.includes('details_int') ||
    s.includes('leather') ||
    s.includes('carpet') ||
    s.includes('steering') ||
    s.includes('seat') ||
    s.includes('dash') ||
    s.includes('enginea') ||
    meshName.toLowerCase() === 'trim'
  ) {
    return 'interior';
  }

  // 2. Brake discs / calipers (metallic mechanical parts tucked behind rims)
  if (s.includes('brake') || s.includes('disk') || s.includes('calliper') || s.includes('caliper')) {
    return 'brake';
  }

  // 3. Tires & Wheels (washable in wheel0..3 tiles!)
  if (s.includes('tire') && !s.includes('hub') && !s.includes('disk') && !s.includes('brake')) {
    return 'tire';
  }
  if (s.includes('wheel') || s.includes('rim') || s.includes('tire_hub') || s.includes('hub_')) {
    return 'wheel';
  }

  // 4. Emissive Lights / Taillights / Headlight LEDs
  if (s.includes('red_glass') || s.includes('taillight') || s.includes('lights_red')) {
    return 'taillight';
  }
  if (s.includes('lightemissive') || s.includes('turn_signal') || meshName.toLowerCase() === 'leds') {
    return 'headlightLed';
  }

  // 5. Windows & Windshield Glass (washable + razor-sharp hex reflection + hidden in Step 7 cabin mode!)
  if (
    (s.includes('glass') || s.includes('window')) &&
    !s.includes('light_glass') &&
    !s.includes('projector')
  ) {
    return 'glass';
  }

  // 6. Primary Car Paint Body Panels!
  if (
    s.includes('body_color') ||
    s.includes('carpaint_su7_base') ||
    s.includes('carpaint_010') ||
    s.includes('paint_material') ||
    meshName.toLowerCase() === 'body'
  ) {
    return 'paint';
  }

  return 'exteriorTrim';
}

// Reusable GLTFLoader + DracoLoader singleton
let sharedGltfLoader = null;
function getLoader() {
  if (!sharedGltfLoader) {
    sharedGltfLoader = new GLTFLoader();
    const draco = new DRACOLoader();
    draco.setDecoderPath('./draco/');
    sharedGltfLoader.setDRACOLoader(draco);
  }
  return sharedGltfLoader;
}

/**
 * Universal High-Detail Vehicle Loader supporting ALL 4 Real Luxury Cars:
 *   - Mercedes-AMG G63
 *   - Xiaomi SU7 Max
 *   - Ferrari 458 Spider
 *   - BMW M2 G87
 */
export async function loadVehicleFromCatalog(spec, surfacePatchFn, customPaintHex = null, onStatus = () => {}) {
  onStatus(68, `正在加载 ${spec.name} 高精度实车模型...`);

  const loader = getLoader();
  const gltf = await loader.loadAsync(spec.file);

  const carRoot = new THREE.Group();
  carRoot.name = `Vehicle_${spec.id}`;

  const model = gltf.scene;
  if (spec.rotateY) model.rotation.y = spec.rotateY;
  carRoot.add(model);
  carRoot.updateMatrixWorld(true);

  // Exact metric grounding: min.y = 0.000, centered X=0, Z=0
  const rawBounds = new THREE.Box3().setFromObject(carRoot);
  const center = new THREE.Vector3();
  rawBounds.getCenter(center);
  model.position.set(-center.x, -rawBounds.min.y, -center.z);
  carRoot.updateMatrixWorld(true);

  const bounds = new THREE.Box3().setFromObject(carRoot);

  const patch = (mat, opts = {}) => {
    if (surfacePatchFn) surfacePatchFn(mat, opts);
    return mat;
  };

  // Track exterior shell materials & meshes so Step 8 (内饰吸尘) smoothly lowers shell opacity WITHOUT slicing!
  const shellMaterials = new Map();
  const shellMeshes = [];
  const registerShellMat = (mat) => {
    if (!shellMaterials.has(mat.uuid)) {
      shellMaterials.set(mat.uuid, {
        mat,
        origTransparent: !!mat.transparent,
        origDepthWrite: mat.depthWrite !== false,
      });
    }
    return mat;
  };
  const registerShellMesh = (mesh) => {
    mesh.userData._origCastShadow = mesh.castShadow;
    shellMeshes.push(mesh);
  };

  // Primary showroom metallic paint: solid opaque on hood/lower body/trunk, translucent ONLY on upper cabin greenhouse!
  const paintColor = customPaintHex || spec.defaultPaint;
  const makePaintMat = (canGhost) =>
    patch(
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(paintColor),
        metalness: spec.paintMetalness,
        roughness: spec.paintRoughness,
        clearcoat: 1.0,
        clearcoatRoughness: 0.024,
        envMapIntensity: 1.95,
      }),
      { isGlass: false, isTire: false, canGhost }
    );
  const primaryPaintMat = makePaintMat(false);
  const primaryPaintUpperMat = registerShellMat(makePaintMat(true));

  // Jet-black luxury tinted glass: headlight/taillight lenses stay solid; windshield/cabin windows ghost cleanly!
  const makeGlassMat = (canGhost) =>
    patch(
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#070b12'),
        metalness: 0.08,
        roughness: 0.02,
        clearcoat: 1.0,
        clearcoatRoughness: 0.014,
        transparent: true,
        opacity: 0.80,
        reflectivity: 1.0,
        ior: 1.54,
        envMapIntensity: 2.2,
      }),
      { isGlass: true, isTire: false, canGhost }
    );
  const glassMat = makeGlassMat(false);
  const glassUpperMat = registerShellMat(makeGlassMat(true));

  const brakeDiscMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#7a828d'),
    metalness: 0.90,
    roughness: 0.28,
    envMapIntensity: 1.5,
  });

  const ledHeadlightMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(2.4, 2.55, 2.85),
    toneMapped: false,
  });
  const ledTailMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(2.6, 0.22, 0.18),
    toneMapped: false,
  });

  const interiorDarkMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#22252b'),
    roughness: 0.62,
    metalness: 0.05,
    envMapIntensity: 0.55,
  });
  const interiorRedMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#8c1820'),
    roughness: 0.52,
    metalness: 0.05,
    envMapIntensity: 0.70,
  });
  const interiorCarpetMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#16181c'),
    roughness: 0.96,
    metalness: 0.02,
    envMapIntensity: 0.20,
  });

  const washableMeshes = [];
  const interiorMeshes = [];
  const patchedMaterials = new Map();
  const cleanInteriorMaterials = new Map();

  // Returns an UNPATCHED clean interior material (never gets exterior mud, snow foam, or soap!)
  const getCleanInteriorMat = (origMat, isMatte = false) => {
    const key = `${origMat ? origMat.uuid : 'null'}_${isMatte}`;
    if (cleanInteriorMaterials.has(key)) return cleanInteriorMaterials.get(key);
    let m;
    if (origMat && (origMat.isMeshStandardMaterial || origMat.isMeshPhysicalMaterial)) {
      m = origMat.clone();
      if (isMatte || m.map) {
        m.roughnessMap = null;
        m.metalnessMap = null;
        m.roughness = Math.max(0.78, m.roughness ?? 0.84);
        m.metalness = Math.min(0.18, m.metalness ?? 0.05);
        m.envMapIntensity = 0.42;
        if (m.emissive) m.emissive.setHex(0x000000);
        if (m.emissiveMap) m.emissiveMap = null;
      } else {
        m.roughness = Math.max(0.42, m.roughness ?? 0.55);
        m.envMapIntensity = Math.min(0.75, m.envMapIntensity ?? 0.65);
      }
    } else {
      m = interiorDarkMat;
    }
    cleanInteriorMaterials.set(key, m);
    return m;
  };

  const getPatchedClone = (origMat, { isTire = false, isWheel = false, isMatte = false, canGhost = false } = {}) => {
    const key = `${origMat ? origMat.uuid : 'null'}_${isTire}_${isWheel}_${isMatte}_${canGhost}`;
    if (patchedMaterials.has(key)) return patchedMaterials.get(key);

    let m;
    if (isWheel) {
      // Upgrade wheels to MeshPhysicalMaterial so clearcoat tire dressing gloss activates cleanly in Step 7!
      m = new THREE.MeshPhysicalMaterial({
        color: origMat?.color ? origMat.color.clone() : new THREE.Color('#22262d'),
        map: origMat?.map || null,
        normalMap: origMat?.normalMap || null,
        normalScale: origMat?.normalScale ? origMat.normalScale.clone() : new THREE.Vector2(1, 1),
        roughnessMap: origMat?.roughnessMap || null,
        metalnessMap: origMat?.metalnessMap || null,
        roughness: origMat?.roughness ?? (isTire ? 0.85 : 0.35),
        metalness: origMat?.metalness ?? (isTire ? 0.04 : 0.55),
        side: origMat?.side ?? THREE.FrontSide,
        clearcoat: 0.05,
        clearcoatRoughness: 0.55,
        envMapIntensity: Math.max(origMat?.envMapIntensity || 1.0, isTire ? 0.85 : 1.45),
      });
    } else if (origMat && (origMat.isMeshStandardMaterial || origMat.isMeshPhysicalMaterial)) {
      m = origMat.clone();
      if (isMatte) {
        m.roughnessMap = null;
        m.metalnessMap = null;
        m.roughness = 0.82;
        m.metalness = 0.04;
        m.envMapIntensity = 0.42;
      } else {
        m.envMapIntensity = Math.max(m.envMapIntensity || 1.0, isTire ? 0.55 : 1.4);
        if (!isTire && m.roughness < 0.55) {
          m.roughness = Math.min(m.roughness, 0.24);
        }
      }
    } else {
      m = new THREE.MeshStandardMaterial({
        color: origMat?.color ? origMat.color.clone() : new THREE.Color('#22262d'),
        roughness: isTire || isMatte ? 0.85 : 0.35,
        metalness: isTire || isMatte ? 0.05 : 0.45,
      });
    }
    patch(m, { isGlass: false, isTire, isWheel, isMatte, canGhost });
    if (canGhost) registerShellMat(m);
    patchedMaterials.set(key, m);
    return m;
  };

  // Cleanly partitions any exterior mesh into:
  //   - Solid opaque portion (engine hood, front fenders, front bumper, headlights, lower doors, trunk)
  //   - Translucent cabin greenhouse portion (windshield, roof, A/B/C pillars, cabin side windows)
  const splitMeshByGreenhouse = (mesh, isGhostFn) => {
    const geo = mesh.geometry;
    const pos = geo.attributes.position;
    if (!pos) return { mode: 'solid', upperGeo: null };
    carRoot.updateMatrixWorld(true);
    const invRoot = new THREE.Matrix4().copy(carRoot.matrixWorld).invert();
    const toCarLocal = new THREE.Matrix4().multiplyMatrices(invRoot, mesh.matrixWorld);
    const vA = new THREE.Vector3();
    const vB = new THREE.Vector3();
    const vC = new THREE.Vector3();

    const lowerVerts = [];
    const upperVerts = [];
    for (let i = 0; i < pos.count; i += 3) {
      vA.fromBufferAttribute(pos, i).applyMatrix4(toCarLocal);
      vB.fromBufferAttribute(pos, i + 1).applyMatrix4(toCarLocal);
      vC.fromBufferAttribute(pos, i + 2).applyMatrix4(toCarLocal);
      const cx = (vA.x + vB.x + vC.x) / 3;
      const cy = (vA.y + vB.y + vC.y) / 3;
      const cz = (vA.z + vB.z + vC.z) / 3;
      const maxY = Math.max(vA.y, vB.y, vC.y);
      if (isGhostFn(cx, cy, cz, maxY)) {
        upperVerts.push(i, i + 1, i + 2);
      } else {
        lowerVerts.push(i, i + 1, i + 2);
      }
    }
    if (upperVerts.length === 0) return { mode: 'solid', upperGeo: null };
    if (lowerVerts.length === 0) return { mode: 'ghost', upperGeo: null };

    const extractGeo = (indices) => {
      const g = new THREE.BufferGeometry();
      for (const [attrName, attr] of Object.entries(geo.attributes)) {
        const itemSize = attr.itemSize;
        const arr = new attr.array.constructor(indices.length * itemSize);
        for (let k = 0; k < indices.length; k++) {
          const srcOff = indices[k] * itemSize;
          const dstOff = k * itemSize;
          for (let c = 0; c < itemSize; c++) arr[dstOff + c] = attr.array[srcOff + c];
        }
        g.setAttribute(attrName, new THREE.BufferAttribute(arr, itemSize, attr.normalized));
      }
      return g;
    };

    const lowerGeo = extractGeo(lowerVerts);
    const upperGeo = extractGeo(upperVerts);
    geo.dispose();
    mesh.geometry = lowerGeo;
    return { mode: 'split', upperGeo };
  };

  const attachGreenhouseSplit = (obj, solidMat, ghostMat, isGhostFn, castShadowFlag = true) => {
    const { mode, upperGeo } = splitMeshByGreenhouse(obj, isGhostFn);
    obj.userData.washable = true;
    washableMeshes.push(obj);
    if (mode === 'ghost') {
      obj.material = ghostMat;
      obj.castShadow = castShadowFlag;
      registerShellMesh(obj);
    } else if (mode === 'solid') {
      obj.material = solidMat;
      obj.castShadow = castShadowFlag;
    } else {
      obj.material = solidMat;
      obj.castShadow = castShadowFlag;
      if (upperGeo && obj.parent) {
        const upperMesh = new THREE.Mesh(upperGeo, ghostMat);
        upperMesh.name = `${obj.name}_Greenhouse`;
        upperMesh.position.copy(obj.position);
        upperMesh.quaternion.copy(obj.quaternion);
        upperMesh.scale.copy(obj.scale);
        upperMesh.castShadow = castShadowFlag;
        upperMesh.receiveShadow = true;
        upperMesh.userData.washable = true;
        obj.parent.add(upperMesh);
        washableMeshes.push(upperMesh);
        registerShellMesh(upperMesh);
      }
    }
  };

  const beltY = spec.cabinClipY;
  const frontZ = spec.cabinFrontZ ?? 1.05;
  const rearZ = spec.cabinRearZ ?? -1.85;
  const cb = spec.cabinBox || { xMax: 0.72, yMin: 0.22, yMax: 1.18, zMin: -1.30, zMax: 0.94 };
  const isPaintGreenhouse = (cx, cy, cz, maxY) => maxY > beltY && cz <= frontZ && cz >= rearZ;
  const isGlassGreenhouse = (cx, cy, cz, maxY) => maxY > beltY - 0.04 && cz <= frontZ + 0.10 && cz >= rearZ - 0.12;
  const roofY = spec.id === 'g63' ? 1.54 : beltY + 0.22;
  const isMatteGreenhouse = (cx, cy, cz, maxY) =>
    cz <= frontZ && cz >= rearZ && (cy > roofY || (maxY > beltY && Math.abs(cx) > 0.64));
  // Triangles strictly inside the cabin interior box NEVER receive exterior mud, snow foam, or soap!
  const isInsideCabinInterior = (cx, cy, cz) =>
    Math.abs(cx) < cb.xMax && cy >= cb.yMin && cy <= cb.yMax && cz >= cb.zMin && cz <= cb.zMax;

  onStatus(84, `正在构建 ${spec.name} 零重叠 3D 表面图集...`);

  const rawMeshes = [];
  model.traverse((obj) => {
    if (obj.isMesh) rawMeshes.push(obj);
  });

  for (const obj of rawMeshes) {
    obj.castShadow = true;
    obj.receiveShadow = true;

    const origMat = Array.isArray(obj.material) ? obj.material[0] : obj.material;
    const role = classifyCarPart(obj.name || '', origMat?.name || '');

    if (role === 'interior') {
      const s = `${obj.name} ${origMat?.name || ''}`.toLowerCase();
      if (s.includes('leather_red') || obj.name.toLowerCase() === 'trim') {
        obj.material = interiorRedMat;
      } else if (s.includes('carpet')) {
        obj.material = interiorCarpetMat;
      } else if (origMat && origMat.map) {
        // Keep original textured interior maps (G63/SU7/BMW dashboard details!), prevent bloom blowout on ivory leather
        const m = origMat.clone();
        m.color.set('#aeb4bd');
        m.roughnessMap = null;
        m.metalnessMap = null;
        m.roughness = 0.88;
        m.metalness = 0.02;
        m.envMapIntensity = 0.35;
        if (m.emissive) m.emissive.setHex(0x000000);
        if (m.emissiveMap) m.emissiveMap = null;
        obj.material = m;
      } else if (s.includes('carbon') || s.includes('yellow') || s.includes('steering_metal')) {
        if (origMat) origMat.envMapIntensity = 0.85;
      } else {
        obj.material = interiorDarkMat;
      }
      obj.userData.interior = true;
      interiorMeshes.push(obj);
      continue;
    }

    if (role === 'brake') {
      obj.material = brakeDiscMat;
      continue;
    }
    if (role === 'headlightLed') {
      obj.material = ledHeadlightMat;
      continue;
    }
    if (role === 'taillight') {
      obj.material = ledTailMat;
      continue;
    }

    if (role === 'paint') {
      buildAutoMaskUvForMesh(obj, carRoot, bounds, false);
      attachGreenhouseSplit(obj, primaryPaintMat, primaryPaintUpperMat, isPaintGreenhouse, true);
      continue;
    }

    if (role === 'glass') {
      buildAutoMaskUvForMesh(obj, carRoot, bounds, false);
      attachGreenhouseSplit(obj, glassMat, glassUpperMat, isGlassGreenhouse, false);
      continue;
    }

    if (role === 'wheel' || role === 'tire') {
      const isTire = role === 'tire';
      obj.material = getPatchedClone(origMat, { isTire, isWheel: true, canGhost: false });
      buildAutoMaskUvForMesh(obj, carRoot, bounds, true);
      obj.userData.washable = true;
      obj.userData.isWheel = true;
      washableMeshes.push(obj);
      continue;
    }

    // All remaining trims (grilles, bumpers, carbon splitters, mirrors, badges, headlights, + merged cabin seats/dash!)
    // Step A: Peel off any triangles strictly inside the cabin interior box onto a PURE UNPATCHED interior mesh
    //         so mud, snow foam & soap NEVER appear on seats, consoles, dashboards or cabin trim!
    const trimStr = `${obj.name || ''} ${origMat?.name || ''}`.toLowerCase();
    const isMatteTrim = trimStr.includes('details_mat');
    buildAutoMaskUvForMesh(obj, carRoot, bounds, false);

    const { mode: cabinMode, upperGeo: cabinInteriorGeo } = splitMeshByGreenhouse(obj, isInsideCabinInterior);
    if (cabinMode === 'ghost') {
      // 100% of this mesh lives inside the cabin (e.g. Ferrari carbon console, BMW cabin carbon, buttons!)
      obj.material = getCleanInteriorMat(origMat, isMatteTrim);
      obj.userData.interior = true;
      interiorMeshes.push(obj);
      continue;
    }

    if (cabinMode === 'split' && cabinInteriorGeo && obj.parent) {
      // Keep cabin interior portion (seats, console, dash, inner trim) 100% clean & unpatched!
      const cabinMesh = new THREE.Mesh(cabinInteriorGeo, getCleanInteriorMat(origMat, isMatteTrim));
      cabinMesh.name = `${obj.name}_CleanInterior`;
      cabinMesh.position.copy(obj.position);
      cabinMesh.quaternion.copy(obj.quaternion);
      cabinMesh.scale.copy(obj.scale);
      cabinMesh.castShadow = true;
      cabinMesh.receiveShadow = true;
      cabinMesh.userData.interior = true;
      obj.parent.add(cabinMesh);
      interiorMeshes.push(cabinMesh);
    }

    // Step B: Remaining exterior-only portion of `obj` gets normal washable mud/foam + greenhouse split!
    if (isMatteTrim) {
      const solidMat = getPatchedClone(origMat, { isTire: false, isMatte: true, canGhost: false });
      const ghostMat = getPatchedClone(origMat, { isTire: false, isMatte: true, canGhost: true });
      attachGreenhouseSplit(obj, solidMat, ghostMat, isMatteGreenhouse, true);
    } else {
      const solidMat = getPatchedClone(origMat, { isTire: false, isMatte: false, canGhost: false });
      const ghostMat = getPatchedClone(origMat, { isTire: false, isMatte: false, canGhost: true });
      attachGreenhouseSplit(obj, solidMat, ghostMat, isPaintGreenhouse, true);
    }
  }

  // Add subtle realistic fallback cabin floor/seat backing plane ONLY if the model has sparse interior geometry
  // so Step 8 (内饰吸尘) ALWAYS looks rich & tactile inside every car!
  const cabinFloorFallback = new THREE.Mesh(
    new THREE.PlaneGeometry(spec.cabinDebrisSpan.x * 2.0, spec.cabinDebrisSpan.zMax - spec.cabinDebrisSpan.zMin),
    interiorCarpetMat
  );
  cabinFloorFallback.rotation.x = -Math.PI * 0.5;
  cabinFloorFallback.position.set(
    0,
    spec.cabinDebrisFloorY - 0.02,
    (spec.cabinDebrisSpan.zMin + spec.cabinDebrisSpan.zMax) * 0.5
  );
  cabinFloorFallback.visible = false;
  carRoot.add(cabinFloorFallback);

  return {
    carGroup: carRoot,
    spec,
    washableMeshes,
    interiorMeshes,
    cabinFloorFallback,
    bounds,
    applyPaint(hex) {
      const c = hex || spec.defaultPaint;
      primaryPaintMat.color.set(c);
      primaryPaintUpperMat.color.set(c);
    },
    setOpenCabinMode(open) {
      // Smooth translucent cabin greenhouse — hood, engine bay, lower doors & wheels stay 100% solid opaque!
      for (const entry of shellMaterials.values()) {
        entry.mat.transparent = open ? true : entry.origTransparent;
        entry.mat.depthWrite = open ? false : entry.origDepthWrite;
        entry.mat.needsUpdate = true;
      }
      for (const m of shellMeshes) {
        m.renderOrder = open ? 12 : 0;
        m.castShadow = open ? false : m.userData._origCastShadow;
      }
      cabinFloorFallback.visible = open && spec.id !== 'ferrari';
    },
    dispose() {
      carRoot.traverse((o) => {
        if (o.isMesh) o.geometry?.dispose();
      });
      primaryPaintMat.dispose();
      primaryPaintUpperMat.dispose();
      glassMat.dispose();
      glassUpperMat.dispose();
      brakeDiscMat.dispose();
      ledHeadlightMat.dispose();
      ledTailMat.dispose();
      interiorDarkMat.dispose();
      interiorRedMat.dispose();
      interiorCarpetMat.dispose();
      patchedMaterials.forEach((m) => m.dispose());
      cleanInteriorMaterials.forEach((m) => {
        if (m !== interiorDarkMat) m.dispose();
      });
    },
  };
}
