import * as THREE from 'three';

/**
 * Generates a soft dusty smudge / lint patch texture for interior seats & carpets.
 */
function createDustPatchTexture() {
  const size = 128;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, size, size);

  const g = ctx.createRadialGradient(64, 64, 6, 64, 64, 58);
  g.addColorStop(0, 'rgba(182, 168, 146, 0.72)');
  g.addColorStop(0.55, 'rgba(165, 150, 128, 0.36)');
  g.addColorStop(1, 'rgba(165, 150, 128, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(64, 64, 58, 0, Math.PI * 2);
  ctx.fill();

  // Fine pale dust lint fibers inside patch
  ctx.fillStyle = 'rgba(225, 214, 196, 0.75)';
  for (let i = 0; i < 40; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = Math.random() * 44;
    ctx.fillRect(64 + Math.cos(a) * r, 64 + Math.sin(a) * r, 2 + Math.random() * 3, 1.5);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Step 7 Interior Vacuuming System (`内饰吸尘`):
 * Raycasts downward onto the REAL 3D Ferrari 458 leather seats, center console & floor carpets
 * to seat ~110 tactile physical debris items (crumbs, coarse sand, autumn leaf scraps, dusty lint patches).
 * When the vacuum nozzle hovers nearby, debris physically lifts off, swirls in a suction vortex
 * straight into the vacuum nozzle mouth, and cleanly tracks 0% -> 100% interior completion!
 */
export class InteriorVacuumSystem {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    this.group.name = 'InteriorDebrisGroup';
    scene.add(this.group);

    this.items = []; // { mesh, basePos, pos, vel, state: 'idle'|'sucking'|'cleaned', kind, scale, swirlPhase }
    this.totalCount = 0;
    this.cleanedCount = 0;
    this.hintPulse = 0;

    this._buildSharedAssets();
  }

  _buildSharedAssets() {
    this.crumbGeo = new THREE.DodecahedronGeometry(0.015, 0);
    this.sandGeo = new THREE.IcosahedronGeometry(0.0085, 0);
    // Curled dried leaf chip
    this.leafGeo = new THREE.PlaneGeometry(0.055, 0.036, 2, 2);
    const lp = this.leafGeo.attributes.position;
    for (let i = 0; i < lp.count; i++) {
      const x = lp.getX(i);
      lp.setZ(i, x * x * 16.0);
    }
    this.leafGeo.computeVertexNormals();

    this.dustGeo = new THREE.PlaneGeometry(0.16, 0.16);
    this.dustGeo.rotateX(-Math.PI * 0.5);

    this.crumbMat = new THREE.MeshStandardMaterial({ color: '#d8b474', roughness: 0.88, metalness: 0.02 });
    this.sandMat = new THREE.MeshStandardMaterial({ color: '#a8967c', roughness: 0.94, metalness: 0.02 });
    this.leafMat = new THREE.MeshStandardMaterial({
      color: '#9c5c26',
      roughness: 0.82,
      side: THREE.DoubleSide,
    });
    this.dustMat = new THREE.MeshBasicMaterial({
      map: createDustPatchTexture(),
      transparent: true,
      opacity: 0.82,
      depthWrite: false,
    });
    this.hintRingMat = new THREE.MeshBasicMaterial({
      color: '#5ce8ff',
      transparent: true,
      opacity: 0.0,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    this.hintRing = new THREE.Mesh(new THREE.RingGeometry(0.08, 0.125, 24), this.hintRingMat);
    this.hintRing.rotation.x = -Math.PI * 0.5;
    this.hintRing.visible = false;
    this.group.add(this.hintRing);
  }

  /**
   * Populates physical crumbs, sand, dried leaves & dust smudges onto ANY of the 4 cars' real interior meshes!
   */
  populateOnCabin(interiorMeshes, spec, cabinFloorFallback = null) {
    this.clear();

    const targetMeshes = (interiorMeshes || []).filter((m) => {
      const n = (m.name || '').toLowerCase();
      return (
        n.includes('leather') ||
        n.includes('carpet') ||
        n.includes('interior') ||
        n.includes('details_int') ||
        n === 'trim' ||
        n.includes('carbon')
      );
    });
    const rayTargets = targetMeshes.length > 0 ? [...targetMeshes] : [...(interiorMeshes || [])];
    if (cabinFloorFallback) {
      const prevVis = cabinFloorFallback.visible;
      cabinFloorFallback.visible = true;
      cabinFloorFallback.updateMatrixWorld(true);
      rayTargets.push(cabinFloorFallback);
      cabinFloorFallback._restoreVis = prevVis;
    }

    const raycaster = new THREE.Raycaster();
    const down = new THREE.Vector3(0, -1, 0);
    const origin = new THREE.Vector3();

    let seed = 202612;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    const span = spec?.cabinDebrisSpan || { x: 0.58, zMin: -0.35, zMax: 0.85 };
    const clipY = spec?.cabinClipY || 0.92;
    const floorY = spec?.cabinDebrisFloorY || 0.36;
    const zMid = (span.zMin + span.zMax) * 0.45;

    const zones = [
      { xMin:  0.12, xMax:  span.x, zMin: span.zMin, zMax: zMid, count: 26, bias: 'crumb' },
      { xMin: -span.x, xMax: -0.12, zMin: span.zMin, zMax: zMid, count: 24, bias: 'crumb' },
      { xMin:  0.14, xMax:  span.x, zMin: zMid, zMax: span.zMax, count: 24, bias: 'sand' },
      { xMin: -span.x, xMax: -0.14, zMin: zMid, zMax: span.zMax, count: 24, bias: 'leaf' },
      { xMin: -0.14, xMax:  0.14,   zMin: span.zMin + 0.08, zMax: span.zMax - 0.15, count: 16, bias: 'dust' },
    ];

    for (const zone of zones) {
      let placed = 0;
      let attempts = 0;
      while (placed < zone.count && attempts < zone.count * 5) {
        attempts++;
        const x = THREE.MathUtils.lerp(zone.xMin, zone.xMax, rand());
        const z = THREE.MathUtils.lerp(zone.zMin, zone.zMax, rand());
        origin.set(x, clipY + 0.08, z);
        raycaster.set(origin, down);
        const hits = raycaster.intersectObjects(rayTargets, false);

        let hitPoint = null;
        const validHit = hits.find((h) => h.point.y < clipY - 0.04 && h.point.y > floorY - 0.14);
        if (validHit) {
          hitPoint = validHit.point.clone();
        } else if (attempts > zone.count * 3) {
          hitPoint = new THREE.Vector3(x, floorY + 0.02, z);
        }
        if (!hitPoint) continue;

        const rPick = rand();
        let kind = zone.bias;
        if (rPick < 0.22) kind = 'dust';
        else if (rPick < 0.48) kind = 'crumb';
        else if (rPick < 0.78) kind = 'sand';
        else kind = 'leaf';

        let mesh;
        let baseScale = 1.0;
        if (kind === 'crumb') {
          mesh = new THREE.Mesh(this.crumbGeo, this.crumbMat);
          baseScale = 0.8 + rand() * 0.85;
          mesh.rotation.set(rand() * 6, rand() * 6, rand() * 6);
        } else if (kind === 'sand') {
          mesh = new THREE.Mesh(this.sandGeo, this.sandMat);
          baseScale = 0.85 + rand() * 1.1;
          mesh.rotation.set(rand() * 6, rand() * 6, rand() * 6);
        } else if (kind === 'leaf') {
          mesh = new THREE.Mesh(this.leafGeo, this.leafMat);
          baseScale = 0.8 + rand() * 0.65;
          mesh.rotation.set(-Math.PI * 0.5 + (rand() - 0.5) * 0.35, rand() * 6, (rand() - 0.5) * 0.35);
        } else {
          mesh = new THREE.Mesh(this.dustGeo, this.dustMat.clone());
          baseScale = 0.8 + rand() * 0.65;
          mesh.rotation.y = rand() * 6;
        }

        hitPoint.y += kind === 'dust' ? 0.014 : 0.018;
        mesh.position.copy(hitPoint);
        mesh.scale.setScalar(baseScale);
        mesh.castShadow = kind !== 'dust';
        this.group.add(mesh);

        this.items.push({
          mesh,
          basePos: hitPoint.clone(),
          pos: hitPoint.clone(),
          kind,
          baseScale,
          scale: baseScale,
          state: 'idle',
          suckProgress: 0,
          swirlPhase: rand() * Math.PI * 2,
        });
        placed++;
      }
    }

    if (cabinFloorFallback) {
      cabinFloorFallback.visible = !!cabinFloorFallback._restoreVis;
    }

    this.totalCount = this.items.length;
    this.cleanedCount = 0;
  }

  setVisible(visible) {
    this.group.visible = visible;
  }

  resetAll() {
    this.cleanedCount = 0;
    for (const item of this.items) {
      item.state = 'idle';
      item.suckProgress = 0;
      item.pos.copy(item.basePos);
      item.scale = item.baseScale;
      item.mesh.position.copy(item.basePos);
      item.mesh.scale.setScalar(item.baseScale);
      item.mesh.visible = true;
      if (item.kind === 'dust') item.mesh.material.opacity = 0.82;
    }
    this.hintRing.visible = false;
  }

  /**
   * Triggers suction on any debris within radius of the vacuum nozzle tip!
   * Returns number of newly sucked items this frame (for crisp ASMR debris tick audio!).
   */
  applySuction(nozzleTipPos, radius = 0.25) {
    let newlySucked = 0;
    for (const item of this.items) {
      if (item.state !== 'idle') continue;
      const dist = item.pos.distanceTo(nozzleTipPos);
      if (dist <= radius) {
        item.state = 'sucking';
        item.suckProgress = 0;
        newlySucked++;
      }
    }
    return newlySucked;
  }

  /**
   * Updates animated swirling suction trajectories toward the vacuum nozzle mouth.
   */
  update(dt, time, nozzleTipPos, isVacuuming) {
    for (const item of this.items) {
      if (item.state !== 'sucking') continue;
      item.suckProgress = Math.min(1, item.suckProgress + dt * 4.4);
      const t = item.suckProgress;

      if (item.kind === 'dust') {
        item.mesh.material.opacity = 0.82 * (1 - t);
        item.mesh.scale.setScalar(item.baseScale * (1 - t * 0.45));
      } else {
        // Spiral vortex lift right into the vacuum nozzle mouth!
        const target = isVacuuming && nozzleTipPos ? nozzleTipPos : item.basePos.clone().add(new THREE.Vector3(0, 0.22, 0));
        const swirlR = (1 - t) * 0.055;
        const ang = item.swirlPhase + t * 14.0;
        item.pos.lerpVectors(item.basePos, target, t * t);
        item.pos.x += Math.cos(ang) * swirlR;
        item.pos.z += Math.sin(ang) * swirlR;
        item.pos.y += Math.sin(t * Math.PI) * 0.08;
        item.mesh.position.copy(item.pos);
        item.mesh.rotation.x += dt * 16;
        item.mesh.rotation.y += dt * 20;
        item.mesh.scale.setScalar(Math.max(0.01, item.baseScale * (1 - t * 0.88)));
      }

      if (t >= 1) {
        item.state = 'cleaned';
        item.mesh.visible = false;
        this.cleanedCount++;
      }
    }

    if (this.hintPulse > 0) {
      this.hintPulse = Math.max(0, this.hintPulse - dt);
      const rem = this.getRemainingPoint();
      if (rem) {
        this.hintRing.visible = true;
        this.hintRing.position.copy(rem).add(new THREE.Vector3(0, 0.025, 0));
        const s = 0.85 + 0.35 * Math.sin(time * 9.0);
        this.hintRing.scale.setScalar(s);
        this.hintRingMat.opacity = Math.min(0.85, this.hintPulse);
      } else {
        this.hintRing.visible = false;
      }
    } else {
      this.hintRing.visible = false;
    }
  }

  getProgress() {
    if (this.totalCount === 0) return 1;
    return this.cleanedCount / this.totalCount;
  }

  getRemainingPoint() {
    const rem = this.items.find((it) => it.state === 'idle');
    return rem ? rem.basePos.clone() : null;
  }

  triggerHint() {
    this.hintPulse = 2.6;
    return this.getRemainingPoint();
  }

  clear() {
    for (const item of this.items) {
      this.group.remove(item.mesh);
      if (item.kind === 'dust') item.mesh.material?.dispose();
    }
    this.items = [];
    this.totalCount = 0;
    this.cleanedCount = 0;
  }

  dispose() {
    this.clear();
    this.crumbGeo.dispose();
    this.sandGeo.dispose();
    this.leafGeo.dispose();
    this.dustGeo.dispose();
    this.crumbMat.dispose();
    this.sandMat.dispose();
    this.leafMat.dispose();
    this.dustMat.dispose();
    this.hintRingMat.dispose();
  }
}
