import * as THREE from 'three';

/**
 * Generates crisp procedural textures for particles, plush fabrics, and DA polisher foam pad.
 */
function createParticleSprite(kind = 'mist') {
  const size = 64;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  const cx = size * 0.5;
  ctx.clearRect(0, 0, size, size);

  if (kind === 'sparkle') {
    const g = ctx.createRadialGradient(cx, cx, 0, cx, cx, cx * 0.85);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.22, 'rgba(215,240,255,0.85)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cx, cx * 0.85, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(cx, 2);
    ctx.quadraticCurveTo(cx + 2.5, cx - 2.5, size - 2, cx);
    ctx.quadraticCurveTo(cx + 2.5, cx + 2.5, cx, size - 2);
    ctx.quadraticCurveTo(cx - 2.5, cx + 2.5, 2, cx);
    ctx.quadraticCurveTo(cx - 2.5, cx - 2.5, cx, 2);
    ctx.fill();
  } else if (kind === 'bubble') {
    const g = ctx.createRadialGradient(cx * 0.68, cx * 0.68, 2, cx, cx, cx * 0.86);
    g.addColorStop(0, 'rgba(255,255,255,0.92)');
    g.addColorStop(0.35, 'rgba(220,245,255,0.12)');
    g.addColorStop(0.80, 'rgba(255,205,238,0.48)');
    g.addColorStop(0.93, 'rgba(255,255,255,0.88)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cx, cx * 0.86, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'foam') {
    const g = ctx.createRadialGradient(cx * 0.85, cx * 0.82, 2, cx, cx, cx * 0.90);
    g.addColorStop(0, 'rgba(255,255,255,0.96)');
    g.addColorStop(0.55, 'rgba(246,248,255,0.78)');
    g.addColorStop(0.85, 'rgba(235,238,248,0.28)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cx, cx * 0.90, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Ultra-fine airy atomized water vapor mist
    const g = ctx.createRadialGradient(cx, cx, 1, cx, cx, cx * 0.92);
    g.addColorStop(0, 'rgba(235,247,255,0.42)');
    g.addColorStop(0.45, 'rgba(215,238,255,0.18)');
    g.addColorStop(1, 'rgba(215,238,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cx, cx * 0.92, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createWaffleTowelTexture() {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');

  // Rich royal cobalt microfiber base
  ctx.fillStyle = '#2d63ad';
  ctx.fillRect(0, 0, size, size);

  // Plush waffle grid pockets
  const step = 12;
  for (let y = 0; y < size; y += step) {
    for (let x = 0; x < size; x += step) {
      ctx.fillStyle = '#214c8a';
      ctx.fillRect(x + 2, y + 2, step - 4, step - 4);
      ctx.fillStyle = '#3f79c7';
      ctx.fillRect(x + 3, y + 3, step - 7, step - 7);
    }
  }

  // Dark satin stitched microfiber border hem around all 4 edges!
  ctx.strokeStyle = '#142c54';
  ctx.lineWidth = 18;
  ctx.strokeRect(9, 9, size - 18, size - 18);
  ctx.strokeStyle = '#5c95e0';
  ctx.setLineDash([5, 4]);
  ctx.lineWidth = 2;
  ctx.strokeRect(18, 18, size - 36, size - 36);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createPolisherPadTexture() {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#e87c1e';
  ctx.fillRect(0, 0, size, size);

  // Waffle diamond-cut foam pad channels (makes high-RPM spinning unmistakably visible!)
  ctx.strokeStyle = '#a84f08';
  ctx.lineWidth = 4;
  const cx = size * 0.5;
  for (let i = -size; i < size * 2; i += 24) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + size, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(i, size);
    ctx.lineTo(i + size, 0);
    ctx.stroke();
  }
  // Center cooling hole
  ctx.fillStyle = '#222428';
  ctx.beginPath();
  ctx.arc(cx, cx, 26, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Creates a custom GLSL animated high-velocity pressurized fan-jet water shader!
 * Replaces primitive translucent cones with roaring 150-bar streaked laminar-to-atomized fluid sheets!
 */
function createFluidFanJetMaterial(mode = 'water') {
  const isFoam = mode === 'foam';
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: isFoam ? THREE.NormalBlending : THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uIntensity: { value: 1.0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uIntensity;
      varying vec2 vUv;

      float hash21(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }
      float noise2(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x),
          mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x),
          f.y
        );
      }

      void main() {
        // vUv.y: 0 = brass nozzle tip, 1 = impact surface on car!
        // vUv.x: 0..1 across fan width
        float y = vUv.y;
        float xNorm = abs(vUv.x - 0.5) * 2.0; // 0 at centerline, 1 at fan edge

        // Fan widens cleanly from narrow nozzle stream (0.14) to broad flat spray fan (1.0)
        float halfFan = mix(0.14, 1.0, pow(y, 0.72));
        if (xNorm > halfFan) discard;
        float edgeDist = 1.0 - smoothstep(halfFan * 0.55, halfFan, xNorm);

        // High-speed directional fluid velocity streaks roaring from nozzle (0) -> car (1)!
        float speed = ${isFoam ? '10.5' : '26.0'};
        float streak1 = noise2(vec2(vUv.x * ${isFoam ? '14.0' : '28.0'}, y * 6.5 - uTime * speed));
        float streak2 = noise2(vec2(vUv.x * ${isFoam ? '26.0' : '54.0'} + 3.7, y * 13.0 - uTime * (speed * 1.45)));
        float streaks = streak1 * 0.62 + streak2 * 0.38;

        // Dense bright high-pressure core near nozzle, feathery atomized mist at impact edge
        float coreBeam = (1.0 - smoothstep(0.0, halfFan * 0.42, xNorm)) * (1.0 - y * 0.45);
        float tipFade = smoothstep(0.0, 0.06, y) * (1.0 - smoothstep(0.84, 1.0, y));

        ${isFoam ? `
          // Thick billowy snow-foam spray plume with subtle blush-pink shampoo core!
          float billow = smoothstep(0.22, 0.78, streaks + (1.0 - xNorm / halfFan) * 0.35);
          vec3 col = mix(vec3(0.98, 0.76, 0.86), vec3(1.0, 1.0, 1.0), smoothstep(0.15, 0.75, y) * 0.65 + billow * 0.35);
          float alpha = clamp((billow * 0.68 + coreBeam * 0.45) * edgeDist * tipFade * uIntensity, 0.0, 0.86);
          gl_FragColor = vec4(col, alpha);
        ` : `
          // Sparkling pressurized 150-bar water fan-sheet with sharp bright specular filaments!
          float veins = smoothstep(0.32, 0.82, streaks);
          vec3 col = mix(vec3(0.58, 0.84, 1.0), vec3(1.0, 1.0, 1.0), veins * 0.7 + coreBeam * 0.5);
          float alpha = clamp((veins * 0.52 + coreBeam * 0.65) * edgeDist * tipFade * uIntensity, 0.0, 0.78);
          gl_FragColor = vec4(col, alpha);
        `}
      }
    `,
  });
}

/**
 * Radial impact splash burst ring right where the pressurized water stream hits the car surface!
 */
function createImpactSplashRingMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 } },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      varying vec2 vUv;
      void main() {
        vec2 p = vUv * 2.0 - 1.0;
        float r = length(p);
        if (r > 1.0) discard;
        float ang = atan(p.y, p.x);
        // Fast outward splashing water rays & ripples
        float wave = fract(r * 2.4 - uTime * 7.5);
        float ring = smoothstep(0.0, 0.3, wave) * (1.0 - smoothstep(0.35, 0.95, wave));
        float rays = 0.55 + 0.45 * sin(ang * 14.0 + uTime * 18.0) * cos(ang * 9.0 - uTime * 11.0);
        float centerFlash = exp(-r * r * 14.0) * 0.85;
        float fade = (1.0 - smoothstep(0.45, 1.0, r));
        float alpha = clamp((ring * rays * 0.52 + centerFlash) * fade, 0.0, 0.82);
        gl_FragColor = vec4(vec3(0.86, 0.95, 1.0), alpha);
      }
    `,
  });
}

/**
 * Swirling translucent suction airflow cone for Step 7 Interior Vacuum nozzle!
 */
function createVacuumSuctionMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 } },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      varying vec2 vUv;
      void main() {
        // Swirling airflow ribbons pulled INWARD toward nozzle tip!
        float spiral = sin(vUv.x * 25.1327 + vUv.y * 10.0 - uTime * 16.0) * 0.5 + 0.5;
        float bands = smoothstep(0.45, 0.95, spiral);
        float fade = smoothstep(0.0, 0.2, vUv.y) * (1.0 - smoothstep(0.75, 1.0, vUv.y));
        float alpha = bands * fade * 0.34;
        gl_FragColor = vec4(vec3(0.55, 0.88, 1.0), alpha);
      }
    `,
  });
}

/**
 * Helper: build the detailed ergonomic detailing short pistol gun base shared by
 * the High-Pressure Washer (Steps 0 & 3) and Snow Foam Cannon (Step 1).
 */
function buildDetailedSprayGunBody() {
  const gun = new THREE.Group();

  const bodyMat = new THREE.MeshStandardMaterial({ color: '#1b1f26', roughness: 0.44, metalness: 0.25 });
  const gripMat = new THREE.MeshStandardMaterial({ color: '#eab308', roughness: 0.36, metalness: 0.14 });
  const redMat = new THREE.MeshStandardMaterial({ color: '#d92626', roughness: 0.35, metalness: 0.15 });
  const brassMat = new THREE.MeshStandardMaterial({ color: '#d4a644', roughness: 0.26, metalness: 0.90 });
  const rubberMat = new THREE.MeshStandardMaterial({ color: '#13161b', roughness: 0.72, metalness: 0.08 });

  // Sculpted upper receiver barrel (rounded profile via cylinder + beveled shroud)
  const receiver = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.24, 16), bodyMat);
  receiver.rotation.x = Math.PI * 0.5;
  receiver.position.set(0, 0.015, 0.86);
  gun.add(receiver);

  // Yellow ergonomic side accent panels
  const accent = new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.056, 0.17), gripMat);
  accent.position.set(0, 0.012, 0.88);
  gun.add(accent);

  // Contoured pistol handle tilted back
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.025, 0.165, 14), bodyMat);
  handle.scale.set(0.82, 1.0, 1.25);
  handle.rotation.x = 0.28;
  handle.position.set(0, -0.075, 0.93);
  gun.add(handle);

  // Trigger guard loop + red articulated squeeze trigger
  const guard = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.012, 0.085), bodyMat);
  guard.position.set(0, -0.065, 0.855);
  gun.add(guard);

  const trigger = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.068, 0.018), redMat);
  trigger.rotation.x = -0.22;
  trigger.position.set(0, -0.035, 0.865);
  gun.add(trigger);

  // Machined brass quick-connect inlet swivel at bottom of handle
  const swivel = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.045, 10), brassMat);
  swivel.position.set(0, -0.165, 0.955);
  gun.add(swivel);

  // Front brass quick-disconnect coupler collar
  const frontCoupler = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.019, 0.042, 6), brassMat);
  frontCoupler.rotation.x = Math.PI * 0.5;
  frontCoupler.position.set(0, 0.015, 0.73);
  gun.add(frontCoupler);

  // Gracefully draped flexible braided rubber high-pressure hose
  const hoseCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.18, 0.96),
    new THREE.Vector3(0.06, -0.38, 1.12),
    new THREE.Vector3(0.22, -0.72, 1.32),
    new THREE.Vector3(0.42, -1.16, 1.52),
  ]);
  const hose = new THREE.Mesh(new THREE.TubeGeometry(hoseCurve, 18, 0.013, 10, false), rubberMat);
  gun.add(hose);

  return gun;
}

/**
 * Manages ALL 6 High-Detail 3D Detailing Tools + Custom GLSL Fluid Water Jet,
 * Foam Plume, Specular Rebound Water Droplets, Floating Soap Bubbles,
 * Spinning DA Polisher Pad & Vacuum Airflow Vortex!
 */
export class WashToolsAndFX {
  constructor(scene) {
    this.scene = scene;
    this.root = new THREE.Group();
    this.root.name = 'WashToolsAndFX_V2';
    scene.add(this.root);

    this.activeStage = 0;
    this.smoothPos = new THREE.Vector3(0, 1, 2);
    this.smoothNorm = new THREE.Vector3(0, 0, 1);
    this.prevPos = new THREE.Vector3(0, 1, 2);
    this.velocity = new THREE.Vector3();

    this._buildTools();
    this._buildDropletInstancedMesh();
    this._buildSoftParticles();
  }

  _buildTools() {
    const steelMat = new THREE.MeshStandardMaterial({ color: '#d8e0e8', roughness: 0.18, metalness: 0.94 });
    const brassMat = new THREE.MeshStandardMaterial({ color: '#d9ac48', roughness: 0.24, metalness: 0.92 });
    const darkMat = new THREE.MeshStandardMaterial({ color: '#1b1e24', roughness: 0.48, metalness: 0.35 });
    const orangeMat = new THREE.MeshStandardMaterial({ color: '#e66c14', roughness: 0.35, metalness: 0.18 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: '#eef4fa', roughness: 0.12, metalness: 0.98 });

    // ==================== 1. PRO HIGH-PRESSURE WASHER GUN (Steps 0 & 3) ====================
    this.wandGroup = new THREE.Group();
    this.wandGroup.add(buildDetailedSprayGunBody());

    // Stainless steel lance + subtle 20° pro bend near nozzle
    const lanceCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.015, 0.72),
      new THREE.Vector3(0, 0.015, 0.50),
      new THREE.Vector3(0, 0.002, 0.38),
    ]);
    this.wandGroup.add(new THREE.Mesh(new THREE.TubeGeometry(lanceCurve, 12, 0.009, 10, false), steelMat));

    // Machined brass 25° flat-fan nozzle tip + rubber nozzle protector shroud
    const tipProtector = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.019, 0.036, 12), darkMat);
    tipProtector.rotation.x = Math.PI * 0.5;
    tipProtector.position.set(0, 0.0, 0.37);
    this.wandGroup.add(tipProtector);

    const brassTip = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.011, 0.022, 8), brassMat);
    brassTip.rotation.x = Math.PI * 0.5;
    brassTip.position.set(0, 0.0, 0.355);
    this.wandGroup.add(brassTip);

    // Custom GLSL High-Velocity Dual-Sheet Pressurized Water Fan Jet!
    this.waterJetMat = createFluidFanJetMaterial('water');
    // Plane spanning from z=0.35 (nozzle tip, vUv.y=0) to z=0.0 (impact on car, vUv.y=1)
    const buildFanSheet = (width, length, rotZ) => {
      const g = new THREE.PlaneGeometry(width, length, 2, 8);
      // Map top/bottom of plane cleanly: local +Y -> nozzle tip (vUv.y=0), -Y -> impact (vUv.y=1)
      const uv = g.attributes.uv;
      for (let i = 0; i < uv.count; i++) uv.setY(i, 1.0 - uv.getY(i));
      g.rotateX(Math.PI * 0.5);
      g.rotateZ(rotZ);
      g.translate(0, 0, length * 0.5);
      return new THREE.Mesh(g, this.waterJetMat);
    };
    this.waterFanA = buildFanSheet(0.28, 0.355, 0.0);
    this.waterFanB = buildFanSheet(0.11, 0.355, Math.PI * 0.5);
    this.wandGroup.add(this.waterFanA, this.waterFanB);

    this.wandGroup.visible = false;
    this.root.add(this.wandGroup);

    // Impact Splash Ring (positioned flush on car normal right where water hits!)
    this.splashRingMat = createImpactSplashRingMaterial();
    this.splashRing = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.42), this.splashRingMat);
    this.splashRing.visible = false;
    this.root.add(this.splashRing);

    // ==================== 2. PRO PA SNOW FOAM CANNON (Step 1) ====================
    this.foamGroup = new THREE.Group();
    this.foamGroup.add(buildDetailedSprayGunBody());

    // Brass cannon manifold + black fan-adjuster head + top red metering dial
    const manifold = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, 0.14, 14), darkMat);
    manifold.rotation.x = Math.PI * 0.5;
    manifold.position.set(0, 0.015, 0.65);
    this.foamGroup.add(manifold);

    const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.025, 12), orangeMat);
    dial.position.set(0, 0.048, 0.64);
    this.foamGroup.add(dial);

    // Flared fan-spray diffuser jaws at tip of foam cannon
    const jaws = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.024, 0.055), darkMat);
    jaws.position.set(0, 0.015, 0.555);
    this.foamGroup.add(jaws);

    // Realistic 1L Translucent Snow Foam Shampoo Bottle + Visible Pink Liquid Inside!
    const bottleNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 0.04, 14), darkMat);
    bottleNeck.position.set(0, -0.025, 0.65);
    this.foamGroup.add(bottleNeck);

    const liquidMat = new THREE.MeshStandardMaterial({ color: '#f278a4', roughness: 0.25, metalness: 0.05 });
    const liquid = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.056, 0.135, 18), liquidMat);
    liquid.position.set(0, -0.145, 0.65);
    this.foamGroup.add(liquid);

    const shellMat = new THREE.MeshPhysicalMaterial({
      color: '#ffffff',
      roughness: 0.18,
      metalness: 0.02,
      transparent: true,
      opacity: 0.42,
      clearcoat: 1.0,
    });
    const bottleShell = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.062, 0.19, 18), shellMat);
    bottleShell.position.set(0, -0.132, 0.65);
    this.foamGroup.add(bottleShell);

    // Custom GLSL Billowy Snow Foam Fan Spray Plume!
    this.foamJetMat = createFluidFanJetMaterial('foam');
    const buildFoamSheet = (width, length, rotZ) => {
      const g = new THREE.PlaneGeometry(width, length, 2, 8);
      const uv = g.attributes.uv;
      for (let i = 0; i < uv.count; i++) uv.setY(i, 1.0 - uv.getY(i));
      g.rotateX(Math.PI * 0.5);
      g.rotateZ(rotZ);
      g.translate(0, 0.012, length * 0.5);
      return new THREE.Mesh(g, this.foamJetMat);
    };
    this.foamFanA = buildFoamSheet(0.46, 0.54, 0.0);
    this.foamFanB = buildFoamSheet(0.20, 0.54, Math.PI * 0.5);
    this.foamGroup.add(this.foamFanA, this.foamFanB);

    this.foamGroup.visible = false;
    this.root.add(this.foamGroup);

    // ==================== 3. SCULPTED PLUSH CHENILLE WASH MITT (Step 2) ====================
    this.mittGroup = new THREE.Group();
    const mittBaseMat = new THREE.MeshStandardMaterial({ color: '#9e1422', roughness: 0.94, metalness: 0.02 });
    const noodleMatA = new THREE.MeshStandardMaterial({ color: '#cc1d2e', roughness: 0.92, metalness: 0.02 });
    const noodleMatB = new THREE.MeshStandardMaterial({ color: '#e63949', roughness: 0.90, metalness: 0.02 });

    // Contoured glove palm + thumb
    const palm = new THREE.Mesh(new THREE.SphereGeometry(0.115, 20, 16), mittBaseMat);
    palm.scale.set(1.0, 1.32, 0.38);
    palm.position.set(0, 0.02, 0.048);
    this.mittGroup.add(palm);

    const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.032, 0.06, 6, 10), mittBaseMat);
    thumb.rotation.z = -0.62;
    thumb.position.set(0.115, -0.02, 0.045);
    this.mittGroup.add(thumb);

    // 48 layered 3D plush chenille microfiber noodles covering the mitt!
    const noodleGeo = new THREE.CapsuleGeometry(0.013, 0.032, 4, 8);
    for (let i = 0; i < 48; i++) {
      const r = Math.sqrt((i + 0.5) / 48) * 0.112;
      const a = i * 2.39996; // Golden angle Fibonacci packing!
      const nx = Math.cos(a) * r;
      const ny = Math.sin(a) * r * 1.28 + 0.02;
      const nz = 0.065 + (1 - r / 0.12) * 0.024;
      const nMesh = new THREE.Mesh(noodleGeo, i % 3 === 0 ? noodleMatB : noodleMatA);
      nMesh.position.set(nx, ny, nz);
      nMesh.rotation.set(0.45 + (i % 5) * 0.12, (i % 7) * 0.25, a);
      this.mittGroup.add(nMesh);
    }

    // Black ribbed elastic wrist cuff
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.072, 0.068, 18), darkMat);
    cuff.scale.set(1.12, 1.0, 0.52);
    cuff.position.set(0, -0.155, 0.046);
    this.mittGroup.add(cuff);

    this.mittGroup.visible = false;
    this.root.add(this.mittGroup);

    // ==================== 4. SOFT VERTEX-DRAPING WAFFLE DRYING TOWEL (Step 4) ====================
    this.towelGroup = new THREE.Group();
    const towelTex = createWaffleTowelTexture();
    const towelMat = new THREE.MeshStandardMaterial({
      map: towelTex,
      roughness: 0.90,
      metalness: 0.02,
      side: THREE.DoubleSide,
    });
    this.towelGeo = new THREE.PlaneGeometry(0.32, 0.36, 14, 14);
    this.towelBasePositions = new Float32Array(this.towelGeo.attributes.position.array);
    this.towelMesh = new THREE.Mesh(this.towelGeo, towelMat);
    this.towelMesh.position.z = 0.022;
    this.towelGroup.add(this.towelMesh);

    this.towelGroup.visible = false;
    this.root.add(this.towelGroup);

    // ==================== 5. PRO DA ROTARY POLISHER MACHINE (Step 5) ====================
    this.polisherGroup = new THREE.Group();

    // Spinning orange waffle foam buffing pad + Velcro backing plate (rotates at high RPM!)
    this.polisherPadGroup = new THREE.Group();
    const padTex = createPolisherPadTexture();
    const padMat = new THREE.MeshStandardMaterial({ map: padTex, roughness: 0.85, metalness: 0.02 });
    const foamPad = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.122, 0.042, 28), padMat);
    foamPad.rotation.x = Math.PI * 0.5;
    foamPad.position.z = 0.022;
    this.polisherPadGroup.add(foamPad);

    const backingPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.108, 0.108, 0.016, 24), darkMat);
    backingPlate.rotation.x = Math.PI * 0.5;
    backingPlate.position.z = 0.052;
    this.polisherPadGroup.add(backingPlate);
    this.polisherGroup.add(this.polisherPadGroup);

    // Counterweight gear head shroud
    const gearHead = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.072, 0.085, 20), darkMat);
    gearHead.rotation.x = Math.PI * 0.5;
    gearHead.position.z = 0.105;
    this.polisherGroup.add(gearHead);

    // Sculpted horizontal motor body extending back along local +Y
    const motorBody = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.038, 0.28, 18), darkMat);
    motorBody.position.set(0, 0.15, 0.135);
    this.polisherGroup.add(motorBody);

    // Metallic crimson/orange pro detailer housing stripe + speed dial
    const motorAccent = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.046, 0.10, 18), orangeMat);
    motorAccent.position.set(0, 0.09, 0.135);
    this.polisherGroup.add(motorAccent);

    // Ergonomic top D-handle grip
    const dHandleCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.075, 0.01, 0.11),
      new THREE.Vector3(-0.068, -0.055, 0.195),
      new THREE.Vector3(0.0, -0.068, 0.215),
      new THREE.Vector3(0.068, -0.055, 0.195),
      new THREE.Vector3(0.075, 0.01, 0.11),
    ]);
    this.polisherGroup.add(new THREE.Mesh(new THREE.TubeGeometry(dHandleCurve, 16, 0.013, 10, false), darkMat));

    // Trailing black power cord
    const cordCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.29, 0.135),
      new THREE.Vector3(0.04, 0.45, 0.18),
      new THREE.Vector3(0.14, 0.72, 0.28),
    ]);
    this.polisherGroup.add(new THREE.Mesh(new THREE.TubeGeometry(cordCurve, 12, 0.008, 8, false), darkMat));

    this.polisherGroup.visible = false;
    this.root.add(this.polisherGroup);

    // ==================== 6. CURVED TIRE-DRESSING FOAM APPLICATOR SPONGE (Step 6) ====================
    this.tireSpongeGroup = new THREE.Group();
    const yellowGripMat = new THREE.MeshStandardMaterial({ color: '#eab308', roughness: 0.44, metalness: 0.08 });
    const foamPadMat = new THREE.MeshStandardMaterial({ color: '#1b1e24', roughness: 0.92, metalness: 0.02 });
    const wetGelTipMat = new THREE.MeshPhysicalMaterial({
      color: '#0a0c10',
      roughness: 0.14,
      metalness: 0.05,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    });

    // Ergonomic arched grip handle block (yellow safety detailing color + matte black contoured spine)
    const gripBlock = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.058, 0.044), yellowGripMat);
    gripBlock.position.set(0, 0, 0.068);
    this.tireSpongeGroup.add(gripBlock);

    const gripSpine = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.115, 14), darkMat);
    gripSpine.rotation.z = Math.PI * 0.5;
    gripSpine.position.set(0, 0, 0.092);
    this.tireSpongeGroup.add(gripSpine);

    // Concave-contoured high-density polyurethane foam pad + glossy gel-soaked contact rim!
    const spongeCore = new THREE.Mesh(new THREE.BoxGeometry(0.122, 0.064, 0.036), foamPadMat);
    spongeCore.position.set(0, 0, 0.032);
    this.tireSpongeGroup.add(spongeCore);

    const gelRimL = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.064, 0.026), wetGelTipMat);
    gelRimL.position.set(-0.047, 0, 0.012);
    gelRimL.rotation.y = 0.22;
    this.tireSpongeGroup.add(gelRimL);

    const gelRimR = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.064, 0.026), wetGelTipMat);
    gelRimR.position.set(0.047, 0, 0.012);
    gelRimR.rotation.y = -0.22;
    this.tireSpongeGroup.add(gelRimR);

    const gelCenter = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.062, 0.016), wetGelTipMat);
    gelCenter.position.set(0, 0, 0.016);
    this.tireSpongeGroup.add(gelCenter);

    this.tireSpongeGroup.visible = false;
    this.root.add(this.tireSpongeGroup);

    // ==================== 7. PRO INTERIOR CREVICE VACUUM NOZZLE (Step 7) ====================
    this.vacuumGroup = new THREE.Group();

    // Angled matte-black tapered crevice nozzle head (local Z=0 is suction tip!)
    const nozzleBody = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.22, 16), darkMat);
    nozzleBody.scale.set(1.25, 1.0, 0.65);
    nozzleBody.rotation.x = Math.PI * 0.5;
    nozzleBody.position.set(0, 0, 0.12);
    this.vacuumGroup.add(nozzleBody);

    // Chrome reinforcement collar ring
    const vacCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.027, 0.027, 0.036, 16), chromeMat);
    vacCollar.rotation.x = Math.PI * 0.5;
    vacCollar.position.set(0, 0, 0.245);
    this.vacuumGroup.add(vacCollar);

    // Segmented ribbed accordion flexible vacuum hose curving up & away from cabin!
    const vacHoseCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0.26),
      new THREE.Vector3(0.03, 0.04, 0.52),
      new THREE.Vector3(0.12, 0.16, 0.84),
      new THREE.Vector3(0.28, 0.40, 1.18),
    ]);
    this.vacuumGroup.add(new THREE.Mesh(new THREE.TubeGeometry(vacHoseCurve, 22, 0.022, 12, false), darkMat));
    // Tactile corrugated hose ribs
    const ribGeo = new THREE.TorusGeometry(0.024, 0.004, 6, 14);
    for (let i = 1; i <= 14; i++) {
      const t = i / 16;
      const pt = vacHoseCurve.getPoint(t);
      const tan = vacHoseCurve.getTangent(t);
      const rib = new THREE.Mesh(ribGeo, darkMat);
      rib.position.copy(pt);
      rib.lookAt(pt.clone().add(tan));
      this.vacuumGroup.add(rib);
    }

    // Translucent swirling suction airflow cone at nozzle mouth
    this.vacuumSuctionMat = createVacuumSuctionMaterial();
    const sucGeo = new THREE.ConeGeometry(0.105, 0.22, 18, 1, true);
    sucGeo.rotateX(Math.PI * 0.5);
    sucGeo.translate(0, 0, -0.09);
    this.vacuumSuctionCone = new THREE.Mesh(sucGeo, this.vacuumSuctionMat);
    this.vacuumGroup.add(this.vacuumSuctionCone);

    this.vacuumGroup.visible = false;
    this.root.add(this.vacuumGroup);
  }

  /**
   * Instanced glossy specular 3D rebound water droplets (elongated teardrop streaks aligned to velocity!).
   */
  _buildDropletInstancedMesh() {
    this.maxDrops = 260;
    this.drops = [];
    for (let i = 0; i < this.maxDrops; i++) {
      this.drops.push({
        alive: false,
        age: 0,
        life: 0.3,
        pos: new THREE.Vector3(),
        vel: new THREE.Vector3(),
        scale: 1.0,
      });
    }
    this.nextDropIdx = 0;

    // Tapered glossy water droplet stretched along local +Y
    const dropGeo = new THREE.SphereGeometry(0.0085, 6, 6);
    dropGeo.scale(0.62, 2.8, 0.62);
    const dropMat = new THREE.MeshPhysicalMaterial({
      color: '#e8f6ff',
      roughness: 0.05,
      metalness: 0.05,
      transparent: true,
      opacity: 0.78,
      clearcoat: 1.0,
      envMapIntensity: 2.0,
    });
    this.dropMesh = new THREE.InstancedMesh(dropGeo, dropMat, this.maxDrops);
    this.dropMesh.frustumCulled = false;
    this.root.add(this.dropMesh);
    this._dropDummy = new THREE.Object3D();
    this._upVec = new THREE.Vector3(0, 1, 0);
    this._velDir = new THREE.Vector3();
  }

  _buildSoftParticles() {
    this.maxParticles = 260;
    this.particles = [];
    for (let i = 0; i < this.maxParticles; i++) {
      this.particles.push({
        alive: false,
        age: 0,
        life: 0.5,
        pos: new THREE.Vector3(),
        vel: new THREE.Vector3(),
        gravity: -1.0,
      });
    }
    this.pPositions = new Float32Array(this.maxParticles * 3);
    this.pColors = new Float32Array(this.maxParticles * 3);
    this.pGeo = new THREE.BufferGeometry();
    this.pGeo.setAttribute('position', new THREE.BufferAttribute(this.pPositions, 3));
    this.pGeo.setAttribute('color', new THREE.BufferAttribute(this.pColors, 3));

    this.texMist = createParticleSprite('mist');
    this.texFoam = createParticleSprite('foam');
    this.texBubble = createParticleSprite('bubble');
    this.texSparkle = createParticleSprite('sparkle');

    this.pMat = new THREE.PointsMaterial({
      size: 0.16,
      map: this.texMist,
      vertexColors: true,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
      blending: THREE.NormalBlending,
      sizeAttenuation: true,
    });

    this.pPoints = new THREE.Points(this.pGeo, this.pMat);
    this.pPoints.frustumCulled = false;
    this.root.add(this.pPoints);
    this.nextParticleIdx = 0;
  }

  setStage(stageIndex) {
    this.activeStage = stageIndex;
    this.wandGroup.visible = false;
    this.splashRing.visible = false;
    this.foamGroup.visible = false;
    this.mittGroup.visible = false;
    this.towelGroup.visible = false;
    this.polisherGroup.visible = false;
    this.tireSpongeGroup.visible = false;
    this.vacuumGroup.visible = false;

    if (stageIndex === 0 || stageIndex === 3) {
      // Ultra-fine translucent water vapor mist (rebound droplets carry sharp water highlights!)
      this.pMat.map = this.texMist;
      this.pMat.size = 0.15;
      this.pMat.opacity = 0.34;
      this.pMat.blending = THREE.NormalBlending;
    } else if (stageIndex === 1) {
      // Soft creamy snow-foam mist puffs (no hard circular dots!)
      this.pMat.map = this.texMist;
      this.pMat.size = 0.14;
      this.pMat.opacity = 0.48;
      this.pMat.blending = THREE.NormalBlending;
    } else if (stageIndex === 2) {
      // Iridescent Soap Bubbles
      this.pMat.map = this.texBubble;
      this.pMat.size = 0.105;
      this.pMat.opacity = 0.78;
      this.pMat.blending = THREE.NormalBlending;
    } else if (stageIndex === 5) {
      // Ceramic Mirror Polish Sparkles
      this.pMat.map = this.texSparkle;
      this.pMat.size = 0.11;
      this.pMat.opacity = 0.90;
      this.pMat.blending = THREE.AdditiveBlending;
    } else if (stageIndex === 6) {
      // Glossy Wet Tire-Gel Satin Sparkles
      this.pMat.map = this.texSparkle;
      this.pMat.size = 0.085;
      this.pMat.opacity = 0.72;
      this.pMat.blending = THREE.AdditiveBlending;
    } else {
      // Dry Towel / Vacuum fine dust motes
      this.pMat.map = this.texMist;
      this.pMat.size = 0.08;
      this.pMat.opacity = 0.35;
      this.pMat.blending = THREE.AdditiveBlending;
    }
    this.pMat.needsUpdate = true;
  }

  emitAt(hitPos, hitNorm, stageIndex, count = 4) {
    const tmpCol = new THREE.Color();

    // High-pressure water stages (0 & 3) emit BOTH glossy 3D velocity-aligned rebound water droplets AND fine mist!
    if (stageIndex === 0 || stageIndex === 3) {
      const dropCount = Math.min(8, count * 2);
      for (let d = 0; d < dropCount; d++) {
        const dr = this.drops[this.nextDropIdx];
        this.nextDropIdx = (this.nextDropIdx + 1) % this.maxDrops;
        dr.alive = true;
        dr.age = 0;
        dr.life = 0.20 + Math.random() * 0.24;
        dr.scale = 0.65 + Math.random() * 0.85;
        dr.pos.copy(hitPos).addScaledVector(hitNorm, 0.015);
        dr.pos.x += (Math.random() - 0.5) * 0.12;
        dr.pos.y += (Math.random() - 0.5) * 0.10;
        dr.pos.z += (Math.random() - 0.5) * 0.12;
        // High-energy splash spray fan bouncing radially off surface normal
        dr.vel.copy(hitNorm).multiplyScalar(1.4 + Math.random() * 1.9);
        dr.vel.x += (Math.random() - 0.5) * 2.6;
        dr.vel.y += 0.35 + Math.random() * 1.3;
        dr.vel.z += (Math.random() - 0.5) * 2.6;
      }
    }

    for (let k = 0; k < count; k++) {
      const p = this.particles[this.nextParticleIdx];
      this.nextParticleIdx = (this.nextParticleIdx + 1) % this.maxParticles;
      p.alive = true;
      p.age = 0;
      p.pos.copy(hitPos).addScaledVector(hitNorm, 0.025 + Math.random() * 0.03);
      p.pos.x += (Math.random() - 0.5) * 0.14;
      p.pos.y += (Math.random() - 0.5) * 0.14;
      p.pos.z += (Math.random() - 0.5) * 0.14;

      if (stageIndex === 0 || stageIndex === 3) {
        // Airy rising water vapor mist
        p.life = 0.35 + Math.random() * 0.30;
        p.gravity = 0.25;
        p.vel.copy(hitNorm).multiplyScalar(0.55 + Math.random() * 0.65);
        p.vel.x += (Math.random() - 0.5) * 0.9;
        p.vel.y += 0.35 + Math.random() * 0.45;
        p.vel.z += (Math.random() - 0.5) * 0.9;
        tmpCol.setRGB(0.86, 0.94, 1.0);
      } else if (stageIndex === 1) {
        // Fluffy creamy snow-foam globules
        p.life = 0.36 + Math.random() * 0.30;
        p.gravity = -1.9;
        p.vel.copy(hitNorm).multiplyScalar(0.55 + Math.random() * 0.85);
        p.vel.x += (Math.random() - 0.5) * 1.1;
        p.vel.y += 0.2 + Math.random() * 0.6;
        p.vel.z += (Math.random() - 0.5) * 1.1;
        if (Math.random() < 0.32) tmpCol.setRGB(1.0, 0.80, 0.88);
        else tmpCol.setRGB(0.99, 0.995, 1.0);
      } else if (stageIndex === 2) {
        // Buoyant iridescent soap bubbles floating gently upward
        p.life = 0.58 + Math.random() * 0.55;
        p.gravity = 0.48;
        p.vel.copy(hitNorm).multiplyScalar(0.30 + Math.random() * 0.45);
        p.vel.x += (Math.random() - 0.5) * 0.68;
        p.vel.y += 0.25 + Math.random() * 0.40;
        p.vel.z += (Math.random() - 0.5) * 0.68;
        tmpCol.setRGB(0.95, 0.94, 1.0);
      } else if (stageIndex === 5) {
        // Crisp gleaming diamond sparkles from DA ceramic polish
        p.life = 0.42 + Math.random() * 0.32;
        p.gravity = 0.14;
        p.vel.copy(hitNorm).multiplyScalar(0.16 + Math.random() * 0.24);
        p.vel.x += (Math.random() - 0.5) * 0.35;
        p.vel.y += 0.10 + Math.random() * 0.22;
        p.vel.z += (Math.random() - 0.5) * 0.35;
        tmpCol.setRGB(0.92, 0.98, 1.0);
      } else if (stageIndex === 6) {
        // Subtle glossy wet sheen glint along dressed black rubber sidewall
        p.life = 0.34 + Math.random() * 0.24;
        p.gravity = 0.06;
        p.vel.copy(hitNorm).multiplyScalar(0.12 + Math.random() * 0.18);
        p.vel.x += (Math.random() - 0.5) * 0.24;
        p.vel.y += 0.06 + Math.random() * 0.14;
        p.vel.z += (Math.random() - 0.5) * 0.24;
        tmpCol.setRGB(0.76, 0.88, 1.0);
      } else {
        p.life = 0.25 + Math.random() * 0.20;
        p.gravity = 0.08;
        p.vel.copy(hitNorm).multiplyScalar(0.15);
        tmpCol.setRGB(0.82, 0.92, 1.0);
      }

      const i3 = ((this.nextParticleIdx - 1 + this.maxParticles) % this.maxParticles) * 3;
      this.pColors[i3] = tmpCol.r;
      this.pColors[i3 + 1] = tmpCol.g;
      this.pColors[i3 + 2] = tmpCol.b;
    }
    this.pGeo.attributes.color.needsUpdate = true;
  }

  emitCelebrationSparkles(bounds) {
    const prevStage = this.activeStage;
    this.pMat.map = this.texSparkle;
    this.pMat.size = 0.18;
    this.pMat.opacity = 0.95;
    this.pMat.blending = THREE.AdditiveBlending;
    this.pMat.needsUpdate = true;

    const pt = new THREE.Vector3();
    const n = new THREE.Vector3(0, 1, 0);
    for (let i = 0; i < 42; i++) {
      pt.set(
        THREE.MathUtils.lerp(bounds.min.x, bounds.max.x, Math.random()),
        THREE.MathUtils.lerp(bounds.min.y + 0.3, bounds.max.y + 0.1, Math.random()),
        THREE.MathUtils.lerp(bounds.min.z, bounds.max.z, Math.random())
      );
      this.emitAt(pt, n, 5, 1);
    }
    if (prevStage !== 5) {
      setTimeout(() => {
        if (this.activeStage === prevStage) this.setStage(prevStage);
      }, 650);
    }
  }

  update(dt, time, { active, hitPos, hitNormal, camera }) {
    this.waterJetMat.uniforms.uTime.value = time;
    this.foamJetMat.uniforms.uTime.value = time;
    this.splashRingMat.uniforms.uTime.value = time;
    this.vacuumSuctionMat.uniforms.uTime.value = time;

    const isWaterStage = this.activeStage === 0 || this.activeStage === 3;
    this.wandGroup.visible = active && isWaterStage;
    this.splashRing.visible = active && isWaterStage;
    this.foamGroup.visible = active && this.activeStage === 1;
    this.mittGroup.visible = active && this.activeStage === 2;
    this.towelGroup.visible = active && this.activeStage === 4;
    this.polisherGroup.visible = active && this.activeStage === 5;
    this.tireSpongeGroup.visible = active && this.activeStage === 6;
    this.vacuumGroup.visible = active && this.activeStage === 7;

    if (active && hitPos && hitNormal) {
      const lerpAmt = Math.min(1, dt * 26);
      this.prevPos.copy(this.smoothPos);
      this.smoothPos.lerp(hitPos, lerpAmt);
      this.smoothNorm.lerp(hitNormal, lerpAmt).normalize();
      this.velocity.subVectors(this.smoothPos, this.prevPos).divideScalar(Math.max(0.004, dt));

      const camRight = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion);
      const camUp = new THREE.Vector3(0, 1, 0).applyQuaternion(camera.quaternion);
      const toCam = new THREE.Vector3().subVectors(camera.position, this.smoothPos).normalize();

      if (isWaterStage || this.activeStage === 1) {
        const tool = isWaterStage ? this.wandGroup : this.foamGroup;
        tool.position.copy(this.smoothPos);
        const holdDir = toCam
          .clone()
          .addScaledVector(camRight, 0.52)
          .addScaledVector(camUp, -0.32)
          .normalize();
        tool.lookAt(this.smoothPos.clone().add(holdDir));
        tool.position.y += Math.sin(time * 58) * 0.003;

        if (isWaterStage) {
          this.splashRing.position.copy(this.smoothPos).addScaledVector(this.smoothNorm, 0.016);
          this.splashRing.lookAt(this.smoothPos.clone().add(this.smoothNorm));
        }
      } else if (this.activeStage === 2) {
        // Chenille wash mitt hugs surface & scrubs organically
        this.mittGroup.position.copy(this.smoothPos).addScaledVector(this.smoothNorm, 0.012);
        this.mittGroup.lookAt(this.smoothPos.clone().add(this.smoothNorm));
        const spd = Math.min(2.4, this.velocity.length());
        this.mittGroup.rotateZ(Math.sin(time * 18) * (0.14 + spd * 0.08));
      } else if (this.activeStage === 4) {
        // Soft Vertex-Deforming Microfiber Drying Towel!
        this.towelGroup.position.copy(this.smoothPos).addScaledVector(this.smoothNorm, 0.014);
        this.towelGroup.lookAt(this.smoothPos.clone().add(this.smoothNorm));

        const speed = Math.min(2.5, this.velocity.length());
        const tPos = this.towelGeo.attributes.position;
        for (let i = 0; i < tPos.count; i++) {
          const bx = this.towelBasePositions[i * 3];
          const by = this.towelBasePositions[i * 3 + 1];
          const edge = Math.min(1, (bx * bx + by * by) * 26.0);
          // Center stays pressed flush; corners billow softly with swipe wave!
          const ripple = Math.sin(bx * 18 + time * 14) * Math.cos(by * 16 + time * 11) * (0.008 + speed * 0.009) * edge;
          const drapeZ = 0.012 * (1 - edge * 0.5) + ripple;
          tPos.setZ(i, drapeZ);
        }
        tPos.needsUpdate = true;
        this.towelGeo.computeVertexNormals();
      } else if (this.activeStage === 5) {
        // DA Rotary Machine Polisher: high-RPM spinning foam pad + subtle dual-action orbital micro-throw!
        const orbitX = Math.cos(time * 42) * 0.007;
        const orbitY = Math.sin(time * 42) * 0.007;
        this.polisherGroup.position.copy(this.smoothPos).addScaledVector(this.smoothNorm, 0.01);
        this.polisherGroup.lookAt(this.smoothPos.clone().add(this.smoothNorm));
        this.polisherGroup.translateX(orbitX);
        this.polisherGroup.translateY(orbitY);
        this.polisherPadGroup.rotation.z = time * 32.0;
      } else if (this.activeStage === 6) {
        // Curved Ergonomic Tire-Dressing Foam Applicator Sponge hugging rubber sidewall!
        this.tireSpongeGroup.position.copy(this.smoothPos).addScaledVector(this.smoothNorm, 0.012);
        this.tireSpongeGroup.lookAt(this.smoothPos.clone().add(this.smoothNorm));
        const spd = Math.min(2.0, this.velocity.length());
        this.tireSpongeGroup.rotateZ(Math.sin(time * 16) * (0.14 + spd * 0.07));
      } else if (this.activeStage === 7) {
        // Interior Crevice Vacuum Nozzle angled ergonomics from camera right-top into cabin!
        this.vacuumGroup.position.copy(this.smoothPos).addScaledVector(this.smoothNorm, 0.045);
        const vacHold = toCam
          .clone()
          .addScaledVector(camRight, 0.36)
          .addScaledVector(camUp, 0.32)
          .normalize();
        this.vacuumGroup.lookAt(this.smoothPos.clone().add(vacHold));
        this.vacuumGroup.position.y += Math.sin(time * 48) * 0.002;
      }
    }

    // Step instanced 3D glossy rebound water droplets
    for (let i = 0; i < this.maxDrops; i++) {
      const dr = this.drops[i];
      if (!dr.alive) {
        this._dropDummy.position.set(0, -999, 0);
        this._dropDummy.scale.setScalar(0.0001);
        this._dropDummy.updateMatrix();
        this.dropMesh.setMatrixAt(i, this._dropDummy.matrix);
        continue;
      }
      dr.age += dt;
      if (dr.age >= dr.life) {
        dr.alive = false;
        this._dropDummy.position.set(0, -999, 0);
        this._dropDummy.scale.setScalar(0.0001);
        this._dropDummy.updateMatrix();
        this.dropMesh.setMatrixAt(i, this._dropDummy.matrix);
        continue;
      }

      dr.vel.y -= 7.8 * dt;
      dr.pos.addScaledVector(dr.vel, dt);
      if (dr.pos.y < 0.01) {
        dr.pos.y = 0.01;
        dr.vel.y *= -0.25;
        dr.vel.x *= 0.65;
        dr.vel.z *= 0.65;
      }

      const lifeRatio = 1 - dr.age / dr.life;
      this._dropDummy.position.copy(dr.pos);
      this._velDir.copy(dr.vel).normalize();
      this._dropDummy.quaternion.setFromUnitVectors(this._upVec, this._velDir);
      this._dropDummy.scale.set(
        dr.scale * lifeRatio,
        dr.scale * (0.6 + dr.vel.length() * 0.38) * lifeRatio,
        dr.scale * lifeRatio
      );
      this._dropDummy.updateMatrix();
      this.dropMesh.setMatrixAt(i, this._dropDummy.matrix);
    }
    this.dropMesh.instanceMatrix.needsUpdate = true;

    // Step soft billboard particles (mist / foam puffs / soap bubbles / polish sparkles)
    const posAttr = this.pGeo.attributes.position;
    for (let i = 0; i < this.maxParticles; i++) {
      const p = this.particles[i];
      const i3 = i * 3;
      if (!p.alive) {
        this.pPositions[i3 + 1] = -999;
        continue;
      }
      p.age += dt;
      if (p.age >= p.life) {
        p.alive = false;
        this.pPositions[i3 + 1] = -999;
        continue;
      }
      p.vel.y += p.gravity * dt;
      p.vel.multiplyScalar(Math.max(0, 1 - dt * 2.4));
      p.pos.addScaledVector(p.vel, dt);
      if (p.pos.y < 0.02) {
        p.pos.y = 0.02;
        p.vel.y *= -0.2;
      }
      this.pPositions[i3] = p.pos.x;
      this.pPositions[i3 + 1] = p.pos.y;
      this.pPositions[i3 + 2] = p.pos.z;
    }
    posAttr.needsUpdate = true;
  }

  dispose() {
    this.pGeo.dispose();
    this.pMat.dispose();
    this.dropMesh.geometry.dispose();
    this.dropMesh.material.dispose();
    this.waterJetMat.dispose();
    this.foamJetMat.dispose();
    this.splashRingMat.dispose();
    this.vacuumSuctionMat.dispose();
  }
}
