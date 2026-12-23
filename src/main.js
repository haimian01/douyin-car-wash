import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

import { createDetailingStudio } from './studio.js';
import { VEHICLE_CATALOG, PAINT_SWATCHES, loadVehicleFromCatalog } from './carLoader.js';
import { CarWashSurfaceSystem, WASH_STAGES } from './surfaceSystem.js';
import { WashToolsAndFX } from './washTools.js';
import { InteriorVacuumSystem } from './interiorVacuum.js';
import { AsmrAudioEngine } from './audio.js';

const RING_CIRCUMFERENCE = 2 * Math.PI * 17;

class CarWashGame {
  constructor() {
    this.canvas = document.getElementById('game-canvas');
    this.audio = new AsmrAudioEngine();

    this.carIndex = 0; // Starts with Mercedes-AMG G63 (plus Xiaomi SU7 Max, Ferrari 458 Spider, BMW M2 G87!)
    this.customPaintHex = null;
    this.stageIndex = 0;
    this.stageProgress = 0;
    this.isCompleted = false;
    this.isTransitioning = false;
    this.isReady = false;
    this.isLoadingCar = false;
    this.washStartTime = performance.now();
    this.hasStartedGesture = false;
    this.hintTimer = 0;
    this.lastMeasureTime = 0;

    this._initRendererAndPost();
    this._initCameraState();
    this._initUI();
    this._initInputs();

    window.__CAR_WASH__ = this;
    this.clock = new THREE.Clock();
    this._animate = this._animate.bind(this);

    this._bootstrapAsync();
  }

  _getCurrentPresets() {
    const spec = this.vehicle?.spec || VEHICLE_CATALOG[this.carIndex];
    const d = spec.camDist || 5.2;
    const ty = spec.camTargetY || 0.72;
    const b = this.vehicle?.bounds;
    const wx = b ? (b.max.x - b.min.x) * 0.36 : 0.74;
    const wy = spec.id === 'g63' ? 0.44 : 0.36;
    const wz = spec.id === 'su7' ? 1.50 : spec.id === 'g63' ? 1.42 : 1.35;
    return {
      frontLeft:  { az:  0.66, el: 0.255, dist: d,        targetX: 0.0, targetY: ty,        targetZ: 0.14 },
      front:      { az:  0.00, el: 0.205, dist: d + 0.20, targetX: 0.0, targetY: ty - 0.02, targetZ: 0.10 },
      frontRight: { az: -0.66, el: 0.255, dist: d,        targetX: 0.0, targetY: ty,        targetZ: 0.14 },
      rear:       { az: -2.48, el: 0.285, dist: d + 0.12, targetX: 0.0, targetY: ty + 0.02, targetZ: -0.10 },
      top:        { az:  0.58, el: 0.880, dist: d + 0.25, targetX: 0.0, targetY: ty + 0.04, targetZ: 0.04 },
      wheelFL:    { az:  1.28, el: 0.16,  dist: 2.05,     targetX:  wx, targetY: wy,        targetZ:  wz },
      wheelFR:    { az: -1.28, el: 0.16,  dist: 2.05,     targetX: -wx, targetY: wy,        targetZ:  wz },
      wheelRL:    { az:  1.86, el: 0.16,  dist: 2.05,     targetX:  wx, targetY: wy,        targetZ: -wz },
      wheelRR:    { az: -1.86, el: 0.16,  dist: 2.05,     targetX: -wx, targetY: wy,        targetZ: -wz },
      cabinDriver:    spec.cabinCam.driver,
      cabinPassenger: spec.cabinCam.passenger,
      cabinCenter:    spec.cabinCam.center,
    };
  }

  _initRendererAndPost() {
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true,
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.02;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.localClippingEnabled = false;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.08, 60);

    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloomPass = new UnrealBloomPass(
      new THREE.Vector2(window.innerWidth, window.innerHeight),
      0.13,
      0.34,
      1.58
    );
    this.composer.addPass(this.bloomPass);
    this.composer.addPass(new OutputPass());

    this.raycaster = new THREE.Raycaster();
    this.pointerNDC = new THREE.Vector2();
  }

  async _bootstrapAsync() {
    const setLoad = (pct, msg) => {
      if (this.elLoadFill) this.elLoadFill.style.width = `${pct}%`;
      if (this.elLoadStatus) this.elLoadStatus.textContent = msg;
    };

    try {
      setLoad(14, '正在初始化 GPU 精洗着色器...');
      this.surface = new CarWashSurfaceSystem(this.renderer, 1024);
      this.toolsFX = new WashToolsAndFX(this.scene);
      this.interiorVac = new InteriorVacuumSystem(this.scene);

      // 1. Real Photoscanned PolyHaven Studio + HDRI + 3D Garage Props
      this.studio = await createDetailingStudio(this.scene, this.renderer, setLoad);

      // 2. Load Default Hero Real Vehicle (#0 Mercedes-AMG G63)
      await this.switchVehicle(0, setLoad);

      setLoad(100, '准备就绪！');
      this.isReady = true;
      setTimeout(() => {
        this.elLoadingScreen?.classList.add('fade-out');
        setTimeout(() => this.elLoadingScreen?.classList.add('hidden'), 460);
      }, 140);

      requestAnimationFrame(this._animate);
    } catch (err) {
      console.error('Failed to bootstrap Car Wash Studio:', err);
      setLoad(100, '加载失败，请刷新重试');
    }
  }

  async switchVehicle(index, onStatus = null) {
    if (this.isLoadingCar) return;
    this.isLoadingCar = true;
    this.carIndex = index;
    this.customPaintHex = null;
    const spec = VEHICLE_CATALOG[index];

    const showToast = !onStatus;
    if (showToast) {
      this.elStageToastText.textContent = `正在调入 ${spec.name}...`;
      this.elStageToast.classList.remove('hidden');
    }

    try {
      const loaded = await loadVehicleFromCatalog(
        spec,
        (mat, opts) => this.surface.patchWashableMaterial(mat, opts),
        null,
        onStatus || (() => {})
      );

      if (this.vehicle) {
        this.scene.remove(this.vehicle.carGroup);
        this.vehicle.dispose();
      }

      this.vehicle = loaded;
      this.scene.add(this.vehicle.carGroup);

      // Bake Z-buffered 3D UV-atlas position lookup for 1:1 cursor-to-panel painting!
      this.surface.setCabinBox(this.vehicle.spec.cabinBox);
      this.surface.bakeVehicle(this.vehicle.carGroup, this.vehicle.washableMeshes, this.vehicle.bounds);

      // Populate real 3D interior crumbs, sand, leaves & dust onto this car's cabin!
      this.interiorVac.populateOnCabin(
        this.vehicle.interiorMeshes,
        this.vehicle.spec,
        this.vehicle.cabinFloorFallback
      );
      this.interiorVac.setVisible(false);

      this.resetWashFlow();
    } catch (err) {
      console.error('Switch vehicle error:', err);
    } finally {
      this.isLoadingCar = false;
      if (showToast) this.elStageToast.classList.add('hidden');
    }
  }

  _initCameraState() {
    const p = this._getCurrentPresets().frontLeft;
    this.camState = {
      az: p.az,
      el: p.el,
      dist: p.dist,
      targetX: p.targetX,
      targetY: p.targetY,
      targetZ: p.targetZ,
      targetAz: p.az,
      targetEl: p.el,
      targetDist: p.dist,
      goalTargetX: p.targetX,
      goalTargetY: p.targetY,
      goalTargetZ: p.targetZ,
    };
    this._applyResponsiveCameraFit();
    this._updateCameraTransform(1.0);
  }

  _applyResponsiveCameraFit() {
    const aspect = window.innerWidth / Math.max(1, window.innerHeight);
    this.camera.aspect = aspect;
    if (aspect < 0.72) {
      this.camera.fov = 56;
      this.portraitDistBoost = Math.min(1.24, 1.04 + (0.72 - aspect) * 0.65);
    } else if (aspect < 1.15) {
      this.camera.fov = 46;
      this.portraitDistBoost = 1.08;
    } else {
      this.camera.fov = 40;
      this.portraitDistBoost = 1.0;
    }
    this.camera.updateProjectionMatrix();
  }

  _updateCameraTransform(lerpAlpha) {
    const c = this.camState;
    let dAz = c.targetAz - c.az;
    while (dAz > Math.PI) dAz -= Math.PI * 2;
    while (dAz < -Math.PI) dAz += Math.PI * 2;

    c.az += dAz * lerpAlpha;
    c.el += (c.targetEl - c.el) * lerpAlpha;
    c.dist += (c.targetDist - c.dist) * lerpAlpha;
    c.targetX += (c.goalTargetX - c.targetX) * lerpAlpha;
    c.targetY += (c.goalTargetY - c.targetY) * lerpAlpha;
    c.targetZ += (c.goalTargetZ - c.targetZ) * lerpAlpha;

    const isInterior = this.stageIndex === 7 && !this.isCompleted;
    const isTire = this.stageIndex === 6 && !this.isCompleted;
    const distScale = (isInterior || isTire)
      ? Math.min(1.16, this.portraitDistBoost || 1.0)
      : (this.portraitDistBoost || 1.0);
    const effDist = c.dist * distScale;

    // Preserve exact spherical viewing angle (az, el) while clamping radial distance smoothly inside wash bay walls
    // (NEVER toggle elevation on pointerDown -> zero camera jump when clicking tools!)
    const cosEl = Math.cos(c.el);
    const dirX = Math.sin(c.az) * cosEl;
    const dirY = Math.sin(c.el);
    const dirZ = Math.cos(c.az) * cosEl;

    let maxD = effDist;
    if (dirX >  1e-4) maxD = Math.min(maxD, ( 4.42 - c.targetX) / dirX);
    if (dirX < -1e-4) maxD = Math.min(maxD, (-4.42 - c.targetX) / dirX);
    if (dirY >  1e-4) maxD = Math.min(maxD, ( 3.08 - c.targetY) / dirY);
    if (dirY < -1e-4) maxD = Math.min(maxD, ( 0.32 - c.targetY) / dirY);
    if (dirZ >  1e-4) maxD = Math.min(maxD, ( 6.12 - c.targetZ) / dirZ);
    if (dirZ < -1e-4) maxD = Math.min(maxD, (-6.12 - c.targetZ) / dirZ);
    maxD = Math.max(1.25, maxD);

    this.camera.position.set(
      c.targetX + dirX * maxD,
      c.targetY + dirY * maxD,
      c.targetZ + dirZ * maxD
    );
    this.camera.lookAt(c.targetX, c.targetY, c.targetZ);
  }

  _initUI() {
    this.elLoadingScreen = document.getElementById('loading-screen');
    this.elLoadFill = document.getElementById('loading-bar-fill');
    this.elLoadStatus = document.getElementById('loading-status');

    this.elRingFg = document.getElementById('progress-ring-fg');
    this.elPctMini = document.getElementById('progress-pct-mini');
    this.elStageTitle = document.getElementById('stage-title');
    this.elStageSub = document.getElementById('stage-sub');
    this.elDots = Array.from(document.querySelectorAll('#stage-dots .dot'));
    this.elTouchCursor = document.getElementById('touch-cursor');
    this.elGestureTip = document.getElementById('gesture-tip');
    this.elGestureTipText = document.getElementById('gesture-tip-text');
    this.elStageToast = document.getElementById('stage-toast');
    this.elStageToastText = document.getElementById('stage-toast-text');
    this.elHudBottom = document.getElementById('hud-bottom');
    this.elPillsExt = document.getElementById('cam-pills-exterior');
    this.elPillsWheels = document.getElementById('cam-pills-wheels');
    this.elPillsInt = document.getElementById('cam-pills-interior');
    this.elFindLabel = document.getElementById('btn-find-label');
    this.elCompletePanel = document.getElementById('complete-panel');
    this.elCompleteSubtitle = document.getElementById('complete-subtitle');
    this.elStatTime = document.getElementById('stat-time');
    this.elGarageModal = document.getElementById('garage-modal');
    this.elGarageList = document.getElementById('garage-list');
    this.elPaintSwatchRow = document.getElementById('paint-swatch-row');
    this.elCamPills = Array.from(document.querySelectorAll('.cam-pill'));

    const btnBgm = document.getElementById('btn-bgm');
    const iconBgmOn = document.getElementById('icon-bgm-on');
    const iconBgmOff = document.getElementById('icon-bgm-off');
    btnBgm?.addEventListener('click', () => {
      this.audio.unlock();
      const nextOn = !this.audio.bgmEnabled;
      this.audio.setBgmEnabled(nextOn);
      btnBgm.classList.toggle('bgm-active', nextOn);
      iconBgmOn.classList.toggle('hidden', !nextOn);
      iconBgmOff.classList.toggle('hidden', nextOn);
    });

    const btnSound = document.getElementById('btn-sound');
    const iconOn = document.getElementById('icon-sound-on');
    const iconOff = document.getElementById('icon-sound-off');
    btnSound.addEventListener('click', () => {
      this.audio.unlock();
      const nextMuted = !this.audio.muted;
      this.audio.setMuted(nextMuted);
      iconOn.classList.toggle('hidden', nextMuted);
      iconOff.classList.toggle('hidden', !nextMuted);
    });

    // Unlock R&B BGM + ASMR WebAudio cleanly on first user gesture anywhere on page
    const unlockOnce = () => {
      this.audio.unlock();
      window.removeEventListener('pointerdown', unlockOnce);
      window.removeEventListener('keydown', unlockOnce);
    };
    window.addEventListener('pointerdown', unlockOnce, { passive: true });
    window.addEventListener('keydown', unlockOnce, { passive: true });

    this.elCamPills.forEach((btn) => {
      btn.addEventListener('click', () => this.selectCameraPreset(btn.dataset.cam));
    });

    this.elDots.forEach((dot, i) => {
      dot.addEventListener('click', () => {
        this.audio.unlock();
        this.jumpToStage(i);
      });
    });

    window.addEventListener('keydown', (e) => {
      if (!this.isReady || this.isLoadingCar) return;
      if (e.key >= '1' && e.key <= '8') {
        this.jumpToStage(parseInt(e.key, 10) - 1);
      } else if (e.key === '9') {
        this.vehicle.setOpenCabinMode(false);
        this.surface.setCabinXray(false, this.vehicle.spec.cabinClipY, this.vehicle.spec.cabinFrontZ);
        this.interiorVac.setVisible(false);
        this.surface.resetMaskState(1, 0, 1, 1.0, true);
        this._enterShowroomReveal();
      }
    });

    document.getElementById('btn-find-spot').addEventListener('click', () => {
      this.audio.unlock();
      this.locateRemainingSpot();
    });

    document.getElementById('btn-garage').addEventListener('click', () => {
      this._renderGarageDrawer();
      this.elGarageModal.classList.remove('hidden');
    });
    document.getElementById('btn-close-garage').addEventListener('click', () => {
      this.elGarageModal.classList.add('hidden');
    });
    this.elGarageModal.addEventListener('click', (e) => {
      if (e.target === this.elGarageModal) this.elGarageModal.classList.add('hidden');
    });

    document.getElementById('btn-rewash').addEventListener('click', () => this.resetWashFlow());
    document.getElementById('btn-next-car').addEventListener('click', () => {
      const next = (this.carIndex + 1) % VEHICLE_CATALOG.length;
      this.switchVehicle(next);
    });
    document.getElementById('btn-photo').addEventListener('click', () => this._captureShowroomPhoto());
  }

  _renderGarageDrawer() {
    this.elGarageList.innerHTML = '';
    VEHICLE_CATALOG.forEach((car, idx) => {
      const btn = document.createElement('button');
      btn.className = `garage-card ${idx === this.carIndex ? 'active' : ''}`;
      btn.innerHTML = `
        <div class="car-swatch" style="background:${car.swatch}"></div>
        <div class="car-meta">
          <div class="car-name">${car.name}</div>
          <div class="car-desc">${car.subtitle}</div>
        </div>
        <div class="car-badge">${idx === this.carIndex ? '当前' : '开洗'}</div>
      `;
      btn.addEventListener('click', () => {
        this.elGarageModal.classList.add('hidden');
        if (idx !== this.carIndex) this.switchVehicle(idx);
      });
      this.elGarageList.appendChild(btn);
    });

    this.elPaintSwatchRow.innerHTML = '';
    PAINT_SWATCHES.forEach((sw) => {
      const chip = document.createElement('button');
      const isAct = (this.customPaintHex || null) === sw.color;
      chip.className = `paint-chip ${isAct ? 'active' : ''}`;
      const dotCol = sw.color || VEHICLE_CATALOG[this.carIndex].defaultPaint;
      chip.innerHTML = `<span class="paint-chip-dot" style="background:${dotCol}"></span><span>${sw.label}</span>`;
      chip.addEventListener('click', () => {
        this.customPaintHex = sw.color;
        this.vehicle?.applyPaint(sw.color);
        this._renderGarageDrawer();
      });
      this.elPaintSwatchRow.appendChild(chip);
    });
  }

  selectCameraPreset(key) {
    const p = this._getCurrentPresets()[key];
    if (!p) return;
    this.camState.targetAz = p.az;
    this.camState.targetEl = p.el;
    this.camState.targetDist = p.dist;
    this.camState.goalTargetX = p.targetX;
    this.camState.goalTargetY = p.targetY;
    this.camState.goalTargetZ = p.targetZ;

    this.elCamPills.forEach((el) => el.classList.toggle('active', el.dataset.cam === key));
  }

  locateRemainingSpot() {
    if (this.isCompleted || this.isTransitioning || !this.isReady) return;
    if (this.stageIndex === 7) {
      const pt = this.interiorVac.triggerHint();
      if (pt) {
        if (pt.x > 0.1) this.selectCameraPreset('cabinDriver');
        else if (pt.x < -0.1) this.selectCameraPreset('cabinPassenger');
        else this.selectCameraPreset('cabinCenter');
      }
      return;
    }

    const { remainingPoint } = this.surface.measureStageProgress(this.stageIndex);
    this.hintTimer = 3.2;
    if (this.stageIndex === 6) {
      if (remainingPoint) {
        const key = remainingPoint.x >= 0
          ? (remainingPoint.z >= 0 ? 'wheelFL' : 'wheelRL')
          : (remainingPoint.z >= 0 ? 'wheelFR' : 'wheelRR');
        this.selectCameraPreset(key);
      } else {
        this.selectCameraPreset('wheelFL');
      }
      return;
    }

    if (remainingPoint) {
      const spec = this.vehicle.spec;
      const az = Math.atan2(remainingPoint.x, remainingPoint.z);
      const isTopSpot = remainingPoint.y > spec.cabinClipY && Math.abs(remainingPoint.x) < 0.72;
      this.camState.targetAz = az;
      this.camState.targetEl = isTopSpot ? 0.82 : 0.28;
      this.camState.targetDist = spec.camDist;
      this.camState.goalTargetX = 0;
      this.camState.goalTargetY = spec.camTargetY;
      this.camState.goalTargetZ = remainingPoint.z * 0.25;
      this.elCamPills.forEach((el) => el.classList.remove('active'));
    }
  }

  resetWashFlow() {
    this.stageIndex = 0;
    this.stageProgress = 0;
    this.isCompleted = false;
    this.isTransitioning = false;
    this.washStartTime = performance.now();
    this.hintTimer = 0;

    this.vehicle.setOpenCabinMode(false);
    this.surface.setCabinXray(false, this.vehicle.spec.cabinClipY, this.vehicle.spec.cabinFrontZ);
    this.studio.cabinLight.intensity = 0.4;
    this.studio.setWashStageState(0, 0, false);

    this.surface.resetMaskState(1, 0, 0, 0, false);
    this.surface.sharedUniforms.uActiveStage.value = 0;
    this.interiorVac.resetAll();
    this.interiorVac.setVisible(false);
    this.toolsFX.setStage(0);

    this.elCompletePanel.classList.add('hidden');
    this.elHudBottom.classList.remove('hidden');
    this._syncStageModeUI();
    this.selectCameraPreset('frontLeft');
  }

  jumpToStage(stageIdx) {
    const s = Math.max(0, Math.min(7, stageIdx));
    this.stageIndex = s;
    this.isCompleted = false;
    this.isTransitioning = false;
    this.stageProgress = 0;

    if (s === 0) this.surface.resetMaskState(1, 0, 0, 0, false);
    else if (s === 1) this.surface.resetMaskState(0, 0, 0, 0, false);
    else if (s === 2) this.surface.resetMaskState(0, 1, 0, 0, false);
    else if (s === 3) this.surface.resetMaskState(0, 1, 1, 0, false);
    else if (s === 4) this.surface.resetMaskState(0, 0, 1, 0, false);
    else if (s === 5) this.surface.resetMaskState(0, 0, 1, 0.52, false);
    else if (s === 6) this.surface.resetMaskState(0, 0, 1, 1.0, true);
    else if (s === 7) this.surface.resetMaskState(1, 0, 1, 1.0, true);

    this.surface.sharedUniforms.uActiveStage.value = s;
    this.toolsFX.setStage(s);

    const isInterior = s === 7;
    const isTire = s === 6;
    this.vehicle.setOpenCabinMode(isInterior);
    this.surface.setCabinXray(isInterior, this.vehicle.spec.cabinClipY, this.vehicle.spec.cabinFrontZ);
    this.interiorVac.setVisible(isInterior);
    if (isInterior) {
      this.interiorVac.resetAll();
      this.studio.cabinLight.intensity = 0.52;
      this.selectCameraPreset('cabinDriver');
    } else if (isTire) {
      this.studio.cabinLight.intensity = 0.4;
      this.selectCameraPreset('wheelFL');
    } else {
      this.studio.cabinLight.intensity = 0.4;
      this.selectCameraPreset('frontLeft');
    }
    this.studio.setWashStageState(s, 0, false);

    this.elCompletePanel.classList.add('hidden');
    this.elHudBottom.classList.remove('hidden');
    this._syncStageModeUI();
  }

  _syncStageModeUI() {
    const isTire = this.stageIndex === 6 && !this.isCompleted;
    const isInt = this.stageIndex === 7 && !this.isCompleted;
    this.elPillsExt.classList.toggle('hidden', isInt || isTire);
    this.elPillsWheels.classList.toggle('hidden', !isTire);
    this.elPillsInt.classList.toggle('hidden', !isInt);
    this.elFindLabel.textContent = isInt ? '定位碎屑' : isTire ? '定位轮胎' : '定位污渍';
    this.elGestureTipText.textContent = isInt
      ? '在座椅与脚垫上滑动吸尘 · 拖动空白处调整角度'
      : isTire
        ? '在四个轮胎橡胶上涂抹上光油 · 点击底部视角换轮'
        : '按住车身滑动精洗 · 拖动背景旋转视角';
    this._syncStageHUD();
  }

  _syncStageHUD() {
    const cfg = WASH_STAGES[Math.min(this.stageIndex, WASH_STAGES.length - 1)];
    const carName = this.vehicle?.spec?.name || VEHICLE_CATALOG[this.carIndex].name;
    this.elStageTitle.textContent = this.isCompleted ? '交付展厅' : cfg.title;
    this.elStageSub.textContent = this.isCompleted
      ? `${carName} · 全车精洗 100% 完成`
      : `${carName} · ${cfg.sub}`;

    const pct = this.isCompleted || this.isTransitioning
      ? 100
      : Math.min(99, Math.floor(this.stageProgress * 100));
    this.elPctMini.textContent = `${pct}`;
    const offset = RING_CIRCUMFERENCE * (1 - pct / 100);
    this.elRingFg.style.strokeDashoffset = `${offset.toFixed(2)}`;

    this.elDots.forEach((dot, i) => {
      dot.classList.toggle('done', this.isCompleted || i < this.stageIndex);
      dot.classList.toggle('active', !this.isCompleted && i === this.stageIndex);
    });
  }

  _initInputs() {
    this.input = {
      pointerDown: false,
      mode: null,
      pointerId: null,
      lastClientX: 0,
      lastClientY: 0,
      pointerSpeed: 0,
      hasPrevLocalHit: false,
      prevLocalHit: new THREE.Vector3(),
      currWorldHit: new THREE.Vector3(),
      currWorldNormal: new THREE.Vector3(0, 1, 0),
      hittingTarget: false,
    };

    this.canvas.addEventListener('pointerdown', (e) => {
      if (!this.isReady || this.isLoadingCar) return;
      if (e.button === 2) {
        this._beginOrbit(e);
        return;
      }
      this.audio.unlock();
      this.canvas.setPointerCapture(e.pointerId);

      this.input.pointerDown = true;
      this.input.pointerId = e.pointerId;
      this.input.lastClientX = e.clientX;
      this.input.lastClientY = e.clientY;
      this.input.hasPrevLocalHit = false;

      if (this.isCompleted || this.isTransitioning) {
        this.input.mode = 'orbit';
        return;
      }

      const hit = this._raycastActiveTarget(e.clientX, e.clientY);
      if (hit) {
        this.input.mode = 'wash';
        this._hideGestureTipOnce();
        this._applyActiveToolHit(hit, e.clientX, e.clientY);
      } else {
        this.input.mode = 'orbit';
      }
    });

    this.canvas.addEventListener('pointermove', (e) => {
      if (!this.input.pointerDown || e.pointerId !== this.input.pointerId) return;

      const dx = e.clientX - this.input.lastClientX;
      const dy = e.clientY - this.input.lastClientY;
      this.input.lastClientX = e.clientX;
      this.input.lastClientY = e.clientY;
      this.input.pointerSpeed = Math.min(2.0, Math.hypot(dx, dy) / 20);

      if (this.input.mode === 'orbit') {
        this.camState.targetAz -= dx * 0.0072;
        const maxEl = this.stageIndex === 7 ? 1.28 : this.stageIndex === 6 ? 0.72 : 1.15;
        const minEl = this.stageIndex === 7 ? 0.38 : this.stageIndex === 6 ? 0.08 : 0.11;
        this.camState.targetEl = THREE.MathUtils.clamp(this.camState.targetEl + dy * 0.0055, minEl, maxEl);
        this.elCamPills.forEach((el) => el.classList.remove('active'));
      } else if (this.input.mode === 'wash' && !this.isTransitioning && !this.isCompleted) {
        const hit = this._raycastActiveTarget(e.clientX, e.clientY);
        if (hit) {
          this._applyActiveToolHit(hit, e.clientX, e.clientY);
        } else {
          this.input.hittingTarget = false;
          this.input.hasPrevLocalHit = false;
          this.elTouchCursor.classList.add('hidden');
        }
      }
    });

    const endPointer = (e) => {
      if (e.pointerId !== this.input.pointerId) return;
      this.input.pointerDown = false;
      this.input.mode = null;
      this.input.hittingTarget = false;
      this.input.hasPrevLocalHit = false;
      this.input.pointerSpeed = 0;
      this.elTouchCursor.classList.add('hidden');
      if (this.surface) this.surface.sharedUniforms.uBrushActive.value = 0;

      if (this.isReady && !this.isCompleted && !this.isTransitioning) {
        this._checkStageProgress();
      }
    };

    this.canvas.addEventListener('pointerup', endPointer);
    this.canvas.addEventListener('pointercancel', endPointer);
    this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());

    this.canvas.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        const minD = this.stageIndex === 7 ? 1.30 : this.stageIndex === 6 ? 1.50 : 3.4;
        const maxD = this.stageIndex === 7 ? 3.10 : this.stageIndex === 6 ? 4.80 : 6.9;
        this.camState.targetDist = THREE.MathUtils.clamp(
          this.camState.targetDist + e.deltaY * 0.003,
          minD,
          maxD
        );
      },
      { passive: false }
    );

    window.addEventListener('resize', () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      this.renderer.setSize(w, h);
      this.composer.setSize(w, h);
      this.bloomPass.setSize(w, h);
      this._applyResponsiveCameraFit();
    });
  }

  _beginOrbit(e) {
    this.canvas.setPointerCapture(e.pointerId);
    this.input.pointerDown = true;
    this.input.pointerId = e.pointerId;
    this.input.mode = 'orbit';
    this.input.lastClientX = e.clientX;
    this.input.lastClientY = e.clientY;
  }

  _hideGestureTipOnce() {
    if (this.hasStartedGesture) return;
    this.hasStartedGesture = true;
    this.elGestureTip.classList.add('fade-out');
  }

  _raycastActiveTarget(clientX, clientY) {
    if (!this.vehicle) return null;
    const rect = this.canvas.getBoundingClientRect();
    this.pointerNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointerNDC, this.camera);

    if (this.stageIndex === 7) {
      const intTargets = [...this.vehicle.interiorMeshes];
      if (this.vehicle.cabinFloorFallback?.visible) intTargets.push(this.vehicle.cabinFloorFallback);
      const hits = this.raycaster.intersectObjects(intTargets, false);
      const clipY = this.vehicle.spec.cabinClipY;
      return hits.find((h) => h.point.y < clipY && h.point.y > 0.16) || hits[0] || null;
    }

    if (this.stageIndex === 6) {
      const wheelTargets = this.vehicle.washableMeshes.filter((m) => m.userData.isWheel);
      const hits = this.raycaster.intersectObjects(wheelTargets, false);
      return hits.length > 0 ? hits[0] : null;
    }

    const hits = this.raycaster.intersectObjects(this.vehicle.washableMeshes, false);
    if (hits.length > 0) return hits[0];

    // Fallback onto full car silhouette (headlights, grille openings, brake discs) so clicking on front grille
    // NEVER accidentally triggers camera orbit mode!
    const fallbackHits = this.raycaster
      .intersectObject(this.vehicle.carGroup, true)
      .filter((h) => h.object.visible && h.object !== this.vehicle.cabinFloorFallback);
    return fallbackHits.length > 0 ? fallbackHits[0] : null;
  }

  _applyActiveToolHit(hit, clientX, clientY) {
    const worldPoint = hit.point;
    const worldNorm = hit.face
      ? hit.face.normal.clone().transformDirection(hit.object.matrixWorld).normalize()
      : new THREE.Vector3(0, 1, 0);

    const toCam = this.camera.position.clone().sub(worldPoint);
    if (worldNorm.dot(toCam) < 0) worldNorm.negate();

    if (this.stageIndex === 7) {
      const sucked = this.interiorVac.applySuction(worldPoint, WASH_STAGES[7].brushRadius);
      if (sucked > 0) this.audio.playDebrisSuctionTick(sucked);
    } else {
      const localPoint = this.vehicle.carGroup.worldToLocal(worldPoint.clone());
      if (!this.input.hasPrevLocalHit) {
        this.input.prevLocalHit.copy(localPoint);
        this.input.hasPrevLocalHit = true;
      }
      this.surface.paintStroke(this.input.prevLocalHit, localPoint, this.stageIndex);
      this.input.prevLocalHit.copy(localPoint);

      const pCount =
        this.stageIndex === 5 ? (Math.random() < 0.45 ? 1 : 0) :
        this.stageIndex === 6 ? (Math.random() < 0.36 ? 1 : 0) :
        this.stageIndex === 4 ? 0 :
        this.stageIndex === 2 ? 2 : 3;
      if (pCount > 0) this.toolsFX.emitAt(worldPoint, worldNorm, this.stageIndex, pCount);
    }

    this.input.hittingTarget = true;
    this.input.currWorldHit.copy(worldPoint);
    this.input.currWorldNormal.copy(worldNorm);

    this.elTouchCursor.classList.remove('hidden');
    this.elTouchCursor.style.transform = `translate3d(${clientX}px, ${clientY}px, 0)`;
    this.surface.sharedUniforms.uBrushWorldPos.value.copy(worldPoint);
    this.surface.sharedUniforms.uBrushActive.value = 1;
  }

  _checkStageProgress() {
    if (this.isCompleted || this.isTransitioning) return;
    let displayProgress = 0;
    let isComplete = false;

    if (this.stageIndex === 7) {
      const ratio = this.interiorVac.getProgress();
      displayProgress = Math.min(1, ratio / 0.985);
      isComplete = ratio >= 0.985; // Complete when cabin is visibly clean (won't hang on 1 hidden bolster crumb!)
    } else {
      const res = this.surface.measureStageProgress(this.stageIndex);
      displayProgress = res.displayProgress;
      isComplete = res.isComplete;
    }

    this.stageProgress = isComplete ? 1 : Math.min(0.99, displayProgress);
    this.studio.setWashStageState(this.stageIndex, this.stageProgress, false);
    this._syncStageHUD();

    if (isComplete) {
      this._completeCurrentStage();
    }
  }

  _completeCurrentStage() {
    if (this.isTransitioning) return;
    this.isTransitioning = true;
    this.input.hittingTarget = false;
    this.elTouchCursor.classList.add('hidden');

    const completed = this.stageIndex;
    const cfg = WASH_STAGES[completed];
    const isFinal = completed === WASH_STAGES.length - 1;

    if (completed === 0) this.surface.resetMaskState(0, 0, 0, 0, false);
    else if (completed === 1) this.surface.resetMaskState(0, 1, 0, 0, false);
    else if (completed === 2) this.surface.resetMaskState(0, 1, 1, 0, false);
    else if (completed === 3) this.surface.resetMaskState(0, 0, 1, 0, false);
    else if (completed === 4) this.surface.resetMaskState(0, 0, 1, 0.52, false);
    else if (completed === 5) this.surface.resetMaskState(0, 0, 1, 1.0, true);
    else if (completed === 6) this.surface.resetMaskState(1, 0, 1, 1.0, true);
    else if (completed === 7) this.interiorVac.setVisible(false);

    this.stageProgress = 1;
    this._syncStageHUD();
    this.toolsFX.emitCelebrationSparkles(this.vehicle.bounds);
    this.audio.playStageComplete(isFinal);

    this.elStageToastText.textContent = isFinal ? '全套精洗 100% 完成' : `${cfg.title} 100%`;
    this.elStageToast.classList.remove('hidden');

    setTimeout(() => {
      this.elStageToast.classList.add('hidden');
      this.isTransitioning = false;

      if (isFinal) {
        this._enterShowroomReveal();
      } else {
        this.stageIndex++;
        this.stageProgress = 0;
        this.surface.sharedUniforms.uActiveStage.value = this.stageIndex;
        this.toolsFX.setStage(this.stageIndex);

        if (this.stageIndex === 6) {
          this.selectCameraPreset('wheelFL');
        } else if (this.stageIndex === 7) {
          this.vehicle.setOpenCabinMode(true);
          this.surface.setCabinXray(true, this.vehicle.spec.cabinClipY, this.vehicle.spec.cabinFrontZ);
          this.interiorVac.resetAll();
          this.interiorVac.setVisible(true);
          this.studio.cabinLight.intensity = 0.52;
          this.selectCameraPreset('cabinDriver');
        }
        this.studio.setWashStageState(this.stageIndex, 0, false);
        this._syncStageModeUI();
      }
    }, 1050);
  }

  _enterShowroomReveal() {
    this.isCompleted = true;
    this.vehicle.setOpenCabinMode(false);
    this.surface.setCabinXray(false, this.vehicle.spec.cabinClipY, this.vehicle.spec.cabinFrontZ);
    this.interiorVac.setVisible(false);
    this.studio.cabinLight.intensity = 0.55;
    this.studio.setWashStageState(7, 1, true);
    this._syncStageHUD();

    const elapsedSec = Math.max(1, Math.round((performance.now() - this.washStartTime) / 1000));
    const mm = String(Math.floor(elapsedSec / 60)).padStart(2, '0');
    const ss = String(elapsedSec % 60).padStart(2, '0');
    const spec = this.vehicle.spec;
    this.elStatTime.textContent = `${mm}:${ss}`;
    this.elCompleteSubtitle.textContent = `${spec.name} · 镜面打蜡 · 胎油上光 · 座舱精护`;

    this.elHudBottom.classList.add('hidden');
    this.elCompletePanel.classList.remove('hidden');

    this.camState.targetAz = 0.65;
    this.camState.targetEl = 0.255;
    this.camState.targetDist = spec.camDist + 0.55;
    this.camState.goalTargetX = 0;
    this.camState.goalTargetY = spec.camTargetY - 0.16;
    this.camState.goalTargetZ = 0.14;
  }

  _captureShowroomPhoto() {
    this.composer.render();
    const dataUrl = this.canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = `detailing-${this.vehicle.spec.id}.png`;
    link.href = dataUrl;
    link.click();
  }

  _animate() {
    requestAnimationFrame(this._animate);
    if (!this.isReady) return;

    const dt = Math.min(0.05, this.clock.getDelta());
    const elapsed = this.clock.elapsedTime;

    this.surface.update(elapsed);
    this.studio.update(elapsed);

    if (this.hintTimer > 0) {
      this.hintTimer = Math.max(0, this.hintTimer - dt);
      this.surface.sharedUniforms.uHintPulse.value = Math.min(1, this.hintTimer);
    } else {
      this.surface.sharedUniforms.uHintPulse.value = 0;
    }

    if (this.isCompleted && !this.input.pointerDown) {
      this.camState.targetAz += dt * 0.24;
    }

    this._updateCameraTransform(Math.min(1, dt * 8.5));

    const activelyWorking =
      this.input.pointerDown &&
      this.input.mode === 'wash' &&
      this.input.hittingTarget &&
      !this.isTransitioning &&
      !this.isCompleted;

    if (activelyWorking) {
      if (this.stageIndex === 0 || this.stageIndex === 1 || this.stageIndex === 3) {
        const localHit = this.vehicle.carGroup.worldToLocal(this.input.currWorldHit.clone());
        this.surface.paintStroke(localHit, localHit, this.stageIndex, null, 0.35);
        if (Math.random() < 0.72) {
          this.toolsFX.emitAt(this.input.currWorldHit, this.input.currWorldNormal, this.stageIndex, 2);
        }
      } else if (this.stageIndex === 6) {
        const localHit = this.vehicle.carGroup.worldToLocal(this.input.currWorldHit.clone());
        this.surface.paintStroke(localHit, localHit, 6, null, 0.28);
      } else if (this.stageIndex === 7) {
        const sucked = this.interiorVac.applySuction(this.input.currWorldHit, WASH_STAGES[7].brushRadius);
        if (sucked > 0) this.audio.playDebrisSuctionTick(sucked);
      }

      const nowMs = performance.now();
      if (nowMs - this.lastMeasureTime > 150) {
        this.lastMeasureTime = nowMs;
        this._checkStageProgress();
      }
    }

    if (this.stageIndex === 7 && !this.isCompleted) {
      this.interiorVac.update(dt, elapsed, this.input.currWorldHit, activelyWorking);
      if (!this.isTransitioning && this.interiorVac.getProgress() >= 0.985) {
        this._checkStageProgress();
      }
    }

    this.toolsFX.update(dt, elapsed, {
      active: activelyWorking,
      hitPos: this.input.currWorldHit,
      hitNormal: this.input.currWorldNormal,
      camera: this.camera,
    });

    this.audio.updateContinuous(activelyWorking, this.stageIndex, this.input.pointerSpeed);
    this.input.pointerSpeed *= Math.max(0, 1 - dt * 10);

    this.composer.render();
  }
}

new CarWashGame();
