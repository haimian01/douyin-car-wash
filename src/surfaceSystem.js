import * as THREE from 'three';

/**
 * Complete Authentic 8-Step Pro Auto Detailing Workflow:
 *   0: 高压冲水 (Pre-Wash Rinse: blasts real photoscanned mud off -> R: 1 -> 0)
 *   1: 雪花泡沫 (Snow Foam Cannon: sprays thick creamy snow foam -> G: 0 -> 1)
 *   2: 手套搓洗 (Wash Mitt Scrub: agitates snow foam into translucent soapy lather -> B: 0 -> 1)
 *   3: 高压冲净 (Final Rinse: blasts all soapy foam off -> G: 1 -> 0, wet beaded paint + rivulets)
 *   4: 毛巾擦干 (Waffle Towel Dry: dries water droplets -> A: 0 -> 0.52, clean dry wax-hazed paint)
 *   5: 打蜡抛光 (DA Rotary Wax & Polish: buffs wax haze into mirror gloss -> A: 0.52 -> 1.0)
 *   6: 轮胎上油 (Tire Dressing: curved sponge turns dry dusty gray tires into wet jet-black gloss -> R on wheel tiles: 0 -> 1!)
 *   7: 内饰吸尘 (Interior Vacuuming: open-cabin Spider/cutaway view vacuuming crumbs, sand, leaves & dust!)
 */
export const WASH_STAGES = [
  {
    id: 0,
    key: 'preRinse',
    title: '高压冲水',
    sub: '步骤 1/8 · 冲除厚重越野泥浆',
    brushRadius: 0.44,
    brushStrength: 0.94,
    completeThreshold: 0.945,
    zoneMinThreshold: 0.87,
  },
  {
    id: 1,
    key: 'snowFoam',
    title: '雪花泡沫',
    sub: '步骤 2/8 · 均匀喷洒绵密泡沫',
    brushRadius: 0.48,
    brushStrength: 0.90,
    completeThreshold: 0.945,
    zoneMinThreshold: 0.87,
  },
  {
    id: 2,
    key: 'mittScrub',
    title: '手套搓洗',
    sub: '步骤 3/8 · 轻揉泡沫分解油膜',
    brushRadius: 0.46,
    brushStrength: 0.92,
    completeThreshold: 0.945,
    zoneMinThreshold: 0.87,
  },
  {
    id: 3,
    key: 'foamRinse',
    title: '高压冲净',
    sub: '步骤 4/8 · 高压冲净皂液泡沫',
    brushRadius: 0.46,
    brushStrength: 0.95,
    completeThreshold: 0.945,
    zoneMinThreshold: 0.87,
  },
  {
    id: 4,
    key: 'towelDry',
    title: '毛巾擦干',
    sub: '步骤 5/8 · 华夫毛巾吸干水珠',
    brushRadius: 0.48,
    brushStrength: 0.94,
    completeThreshold: 0.945,
    zoneMinThreshold: 0.87,
  },
  {
    id: 5,
    key: 'waxPolish',
    title: '打蜡抛光',
    sub: '步骤 6/8 · DA 抛光机打蜡提亮镜面',
    brushRadius: 0.48,
    brushStrength: 0.92,
    completeThreshold: 0.945,
    zoneMinThreshold: 0.87,
  },
  {
    id: 6,
    key: 'tireDressing',
    title: '轮胎上油',
    sub: '步骤 7/8 · 海绵刷涂抹轮胎上光油',
    brushRadius: 0.38,
    brushStrength: 0.95,
    completeThreshold: 0.92,
    zoneMinThreshold: 0.86,
  },
  {
    id: 7,
    key: 'interiorVacuum',
    title: '内饰吸尘',
    sub: '步骤 8/8 · 吸净座舱碎屑与灰尘',
    brushRadius: 0.25,
    brushStrength: 1.0,
    completeThreshold: 0.985,
    zoneMinThreshold: 0.985,
  },
];

const GLSL_HELPERS = /* glsl */ `
float cwHash31(vec3 p) {
  p = fract(p * 0.1031);
  p += dot(p, p.yzx + 33.33);
  return fract((p.x + p.y) * p.z);
}

float cwNoise3(vec3 x) {
  vec3 i = floor(x);
  vec3 f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(
      mix(cwHash31(i + vec3(0,0,0)), cwHash31(i + vec3(1,0,0)), f.x),
      mix(cwHash31(i + vec3(0,1,0)), cwHash31(i + vec3(1,1,0)), f.x),
      f.y
    ),
    mix(
      mix(cwHash31(i + vec3(0,0,1)), cwHash31(i + vec3(1,0,1)), f.x),
      mix(cwHash31(i + vec3(0,1,1)), cwHash31(i + vec3(1,1,1)), f.x),
      f.y
    ),
    f.z
  );
}

float cwFbm3(vec3 p) {
  float v = 0.0;
  float a = 0.52;
  for (int i = 0; i < 3; i++) {
    v += a * cwNoise3(p);
    p = p * 2.07 + vec3(13.1, 7.7, 5.3);
    a *= 0.48;
  }
  return v;
}

vec3 cwSampleTriplanar(sampler2D tex, vec3 p, vec3 n, float scale) {
  vec3 w = abs(n);
  w = pow(w, vec3(4.0));
  w /= max(0.0001, w.x + w.y + w.z);
  vec3 tx = texture2D(tex, p.zy * scale).rgb;
  vec3 ty = texture2D(tex, p.xz * scale).rgb;
  vec3 tz = texture2D(tex, p.xy * scale).rgb;
  return tx * w.x + ty * w.y + tz * w.z;
}

// Exact Image 2 Overhead 4x5 Backlit Softbox Skylight Reflection Mask!
// Matches studio.js: width = 4.6m (4 cols), length = 6.2m (5 rows), crisp dark black steel mullions!
float cwSoftboxGridMask(vec2 xz, float softness) {
  vec2 halfSize = vec2(2.30, 3.10);
  vec2 norm = (xz + halfSize) / (halfSize * 2.0); // 0..1 inside skylight box
  // Outer perimeter mask
  float inX = smoothstep(-softness, softness, norm.x) * (1.0 - smoothstep(1.0 - softness, 1.0 + softness, norm.x));
  float inZ = smoothstep(-softness, softness, norm.y) * (1.0 - smoothstep(1.0 - softness, 1.0 + softness, norm.y));
  float inside = inX * inZ;
  if (inside < 0.001) return 0.0;

  // 4 cols x 5 rows cell coordinates
  vec2 cell = fract(norm * vec2(4.0, 5.0));
  float bar = 0.045; // Crisp dark mullion width
  float s = max(0.006, softness * 2.5);
  float paneX = smoothstep(bar - s, bar + s, cell.x) * (1.0 - smoothstep(1.0 - bar - s, 1.0 - bar + s, cell.x));
  float paneZ = smoothstep(bar - s, bar + s, cell.y) * (1.0 - smoothstep(1.0 - bar - s, 1.0 - bar + s, cell.y));
  return inside * paneX * paneZ;
}
`;

export class CarWashSurfaceSystem {
  constructor(renderer, maskSize = 1024) {
    this.renderer = renderer;
    this.maskSize = maskSize;
    this.readSize = 96; // High-resolution 96x96 coverage measurement for accurate small-spot tracking!

    this.posMin = new THREE.Vector3(-1.4, -0.1, -2.8);
    this.posSpan = new THREE.Vector3(2.8, 2.0, 5.6);

    const texLoader = new THREE.TextureLoader();
    const prep = (url, isColor = false) => {
      const t = texLoader.load(url);
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.anisotropy = 4;
      if (isColor) t.colorSpace = THREE.SRGBColorSpace;
      return t;
    };
    this.mudDiffTex = prep('./textures/mud_diff.jpg', true);
    this.mudRoughTex = prep('./textures/mud_rough.jpg', false);

    const maskOpts = {
      type: THREE.UnsignedByteType,
      format: THREE.RGBAFormat,
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      depthBuffer: false,
      stencilBuffer: false,
    };
    this.maskA = new THREE.WebGLRenderTarget(maskSize, maskSize, maskOpts);
    this.maskB = new THREE.WebGLRenderTarget(maskSize, maskSize, maskOpts);
    this.activeMask = this.maskA;

    const gl = renderer.getContext();
    this.useHalfFloatPos = !!(
      gl.getExtension('EXT_color_buffer_half_float') ||
      gl.getExtension('EXT_color_buffer_float')
    );
    const posOpts = {
      type: this.useHalfFloatPos ? THREE.HalfFloatType : THREE.UnsignedByteType,
      format: THREE.RGBAFormat,
      minFilter: THREE.NearestFilter,
      magFilter: THREE.NearestFilter,
      depthBuffer: true, // Hardware Z-buffer: outermost exterior skin ALWAYS wins!
      stencilBuffer: false,
    };
    this.posMapRaw = new THREE.WebGLRenderTarget(maskSize, maskSize, posOpts);
    this.posMap = new THREE.WebGLRenderTarget(maskSize, maskSize, {
      ...posOpts,
      depthBuffer: false,
    });

    this.smallPosRT = new THREE.WebGLRenderTarget(this.readSize, this.readSize, {
      type: THREE.UnsignedByteType,
      format: THREE.RGBAFormat,
      minFilter: THREE.NearestFilter,
      magFilter: THREE.NearestFilter,
      depthBuffer: false,
      stencilBuffer: false,
    });
    this.smallMaskRT = new THREE.WebGLRenderTarget(this.readSize, this.readSize, {
      type: THREE.UnsignedByteType,
      format: THREE.RGBAFormat,
      minFilter: THREE.NearestFilter,
      magFilter: THREE.NearestFilter,
      depthBuffer: false,
      stencilBuffer: false,
    });

    this.smallPosPixels = new Uint8Array(this.readSize * this.readSize * 4);
    this.smallMaskPixels = new Uint8Array(this.readSize * this.readSize * 4);
    this.validTexelIndices = [];
    this.wheelTexelIndices = [];

    this.fsCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.fsQuadGeo = new THREE.PlaneGeometry(2, 2);

    this.sharedUniforms = {
      uMaskTex: { value: this.activeMask.texture },
      uMudDiff: { value: this.mudDiffTex },
      uMudRough: { value: this.mudRoughTex },
      uActiveStage: { value: 0 },
      uTireDressMode: { value: 0 }, // 0 during Steps 1-6 (R=mud), 1 during Step 7-8 & Showroom (R on wheels = tireShine!)
      uCabinXray: { value: 0.0 },    // 1.0 during Step 8 (内饰吸尘): lowers ONLY cabin greenhouse opacity (hood & lower body stay 100% solid!)
      uCabinBeltY: { value: 0.96 },  // Beltline height where upper greenhouse smoothly fades translucent
      uCabinFrontZ: { value: 1.05 }, // Windshield cowl Z — everything forward (engine hood/fenders/grille) stays 100% solid opaque!
      uCabinBoxMin: { value: new THREE.Vector3(-0.74, 0.22, -1.35) }, // Inner cabin core guard: zero mud/foam inside cabin!
      uCabinBoxMax: { value: new THREE.Vector3( 0.74, 1.18,  0.94) },
      uTime: { value: 0 },
      uHintPulse: { value: 0 },
      uBrushWorldPos: { value: new THREE.Vector3(0, -10, 0) },
      uBrushActive: { value: 0 },
    };

    this._initShaders();
  }

  _initShaders() {
    // 1. Hardware Z-buffered 3D position G-buffer bake
    this.bakePosMat = new THREE.ShaderMaterial({
      side: THREE.DoubleSide,
      depthTest: true,
      depthWrite: true,
      depthFunc: THREE.LessEqualDepth,
      uniforms: {
        uMeshToCar: { value: new THREE.Matrix4() },
        uPosMin: { value: this.posMin },
        uPosSpan: { value: this.posSpan },
        uEncodeNorm: { value: this.useHalfFloatPos ? 0.0 : 1.0 },
      },
      vertexShader: /* glsl */ `
        attribute vec2 aMaskUv;
        attribute float aTileDepth;
        uniform mat4 uMeshToCar;
        varying vec3 vCarPos;
        varying float vDepth;
        void main() {
          vec4 cp = uMeshToCar * vec4(position, 1.0);
          vCarPos = cp.xyz;
          vDepth = aTileDepth;
          vec2 clip = aMaskUv * 2.0 - 1.0;
          gl_Position = vec4(clip, aTileDepth * 2.0 - 1.0, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uPosMin;
        uniform vec3 uPosSpan;
        uniform float uEncodeNorm;
        varying vec3 vCarPos;
        varying float vDepth;
        void main() {
          vec3 enc = mix(vCarPos, clamp((vCarPos - uPosMin) / uPosSpan, 0.0, 1.0), uEncodeNorm);
          // Main exposed panels get alpha=1.0 (counted in progress); crevices/under-bumper chins (vDepth>=0.56)
          // get alpha=0.60 so they STILL paint smoothly visually without blocking 100% completion!
          float tagAlpha = vDepth < 0.56 ? 1.0 : 0.60;
          gl_FragColor = vec4(enc, tagAlpha);
        }
      `,
    });

    // 2. 2-pixel island dilation (preserves 1.0 main-panel vs 0.60 crevice tags!)
    this.dilateMat = new THREE.ShaderMaterial({
      depthTest: false,
      depthWrite: false,
      uniforms: {
        uSrc: { value: null },
        uTexel: { value: new THREE.Vector2(1 / this.maskSize, 1 / this.maskSize) },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
      `,
      fragmentShader: /* glsl */ `
        uniform sampler2D uSrc;
        uniform vec2 uTexel;
        varying vec2 vUv;
        void main() {
          vec4 c = texture2D(uSrc, vUv);
          if (c.a > 0.55) { gl_FragColor = c; return; }
          for (int r = 1; r <= 2; r++) {
            float fr = float(r);
            vec2 offs[8];
            offs[0] = vec2( fr,  0.0); offs[1] = vec2(-fr,  0.0);
            offs[2] = vec2( 0.0, fr);  offs[3] = vec2( 0.0,-fr);
            offs[4] = vec2( fr,  fr);  offs[5] = vec2(-fr,  fr);
            offs[6] = vec2( fr, -fr);  offs[7] = vec2(-fr, -fr);
            for (int k = 0; k < 8; k++) {
              vec4 n = texture2D(uSrc, vUv + offs[k] * uTexel);
              if (n.a > 0.55) { gl_FragColor = vec4(n.rgb, 0.40); return; }
            }
          }
          gl_FragColor = vec4(0.0);
        }
      `,
    });

    this.downsamplePosMat = new THREE.ShaderMaterial({
      depthTest: false,
      depthWrite: false,
      uniforms: {
        uPosMap: { value: null },
        uPosMin: { value: this.posMin },
        uPosSpan: { value: this.posSpan },
        uDecodeNorm: { value: this.useHalfFloatPos ? 0.0 : 1.0 },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
      `,
      fragmentShader: /* glsl */ `
        uniform sampler2D uPosMap;
        uniform vec3 uPosMin;
        uniform vec3 uPosSpan;
        uniform float uDecodeNorm;
        varying vec2 vUv;
        void main() {
          vec4 p = texture2D(uPosMap, vUv);
          if (p.a < 0.75) { gl_FragColor = vec4(0.0); return; }
          vec3 normPos = mix(clamp((p.rgb - uPosMin) / uPosSpan, 0.0, 1.0), p.rgb, uDecodeNorm);
          gl_FragColor = vec4(normPos, 1.0);
        }
      `,
    });

    this.copyMat = new THREE.ShaderMaterial({
      depthTest: false,
      depthWrite: false,
      uniforms: { uSrc: { value: null } },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
      `,
      fragmentShader: /* glsl */ `
        uniform sampler2D uSrc;
        varying vec2 vUv;
        void main() { gl_FragColor = texture2D(uSrc, vUv); }
      `,
    });

    this.initMaskMat = new THREE.ShaderMaterial({
      depthTest: false,
      depthWrite: false,
      uniforms: { uState: { value: new THREE.Vector4(1, 0, 0, 0) } },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
      `,
      fragmentShader: /* glsl */ `
        uniform vec4 uState;
        void main() { gl_FragColor = uState; }
      `,
    });

    // 6. GPU 3D Brush Shader supporting Steps 0..6 (including Step 6 Tire Dressing on wheel UV tiles!)
    this.brushMat = new THREE.ShaderMaterial({
      depthTest: false,
      depthWrite: false,
      uniforms: {
        uPrevMask: { value: null },
        uPosMap: { value: null },
        uPosMin: { value: this.posMin },
        uPosSpan: { value: this.posSpan },
        uDecodeNorm: { value: this.useHalfFloatPos ? 0.0 : 1.0 },
        uPrevPos: { value: new THREE.Vector3() },
        uCurrPos: { value: new THREE.Vector3() },
        uRadius: { value: 0.42 },
        uStrength: { value: 0.90 },
        uStage: { value: 0 },
        uTime: { value: 0 },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
      `,
      fragmentShader: /* glsl */ `
        uniform sampler2D uPrevMask;
        uniform sampler2D uPosMap;
        uniform vec3 uPosMin;
        uniform vec3 uPosSpan;
        uniform float uDecodeNorm;
        uniform vec3 uPrevPos;
        uniform vec3 uCurrPos;
        uniform float uRadius;
        uniform float uStrength;
        uniform int uStage;
        uniform float uTime;
        varying vec2 vUv;

        ${GLSL_HELPERS}

        float distToSegment(vec3 p, vec3 a, vec3 b) {
          vec3 ab = b - a;
          float lenSq = dot(ab, ab);
          if (lenSq < 1e-6) return length(p - a);
          float t = clamp(dot(p - a, ab) / lenSq, 0.0, 1.0);
          return length(p - (a + ab * t));
        }

        void main() {
          vec4 mask = texture2D(uPrevMask, vUv);
          vec4 posData = texture2D(uPosMap, vUv);
          if (posData.a < 0.25) { gl_FragColor = mask; return; }

          // Step 6 (轮胎上油) restricts painting strictly to wheel0..3 UV atlas tiles!
          bool isWheelTile = (vUv.x < 0.50 && vUv.y > 0.74);
          if (uStage == 6 && !isWheelTile) {
            gl_FragColor = mask;
            return;
          }

          vec3 carPos = mix(posData.rgb, uPosMin + posData.rgb * uPosSpan, uDecodeNorm);
          float dist = distToSegment(carPos, uPrevPos, uCurrPos);

          float n1 = cwFbm3(carPos * 10.5 + vec3(0.0, uTime * 0.45, 0.0));
          float n2 = cwNoise3(carPos * 28.0 + vec3(uTime * 1.2));
          float edgeJitter = (n1 - 0.5) * 0.24 + (n2 - 0.5) * 0.10;
          float effDist = dist + edgeJitter * uRadius;

          float innerRatio = (uStage == 0 || uStage == 3 || uStage == 4 || uStage == 6) ? 0.58 : 0.44;
          float falloff = 1.0 - smoothstep(uRadius * innerRatio, uRadius, effDist);
          float amt = falloff * uStrength;

          if (amt > 0.001) {
            if (uStage == 0) {
              mask.r = max(0.0, mask.r - amt * 1.20);
            } else if (uStage == 1) {
              mask.g = min(1.0, mask.g + amt * 1.15);
            } else if (uStage == 2) {
              mask.b = min(1.0, mask.b + amt * 1.22);
              mask.g = max(mask.g, min(1.0, amt * 0.85));
            } else if (uStage == 3) {
              mask.g = max(0.0, mask.g - amt * 1.25);
            } else if (uStage == 4) {
              mask.a = min(0.52, max(mask.a, mask.a + amt * 0.65));
            } else if (uStage == 5) {
              mask.a = min(1.0, max(0.52, mask.a) + amt * 0.65);
            } else if (uStage == 6) {
              // Step 7 (轮胎上油): paint glossy tire dressing gel into R channel on wheel tiles!
              mask.r = min(1.0, mask.r + amt * 1.28);
            }
          }

          gl_FragColor = mask;
        }
      `,
    });

    this.fsMesh = new THREE.Mesh(this.fsQuadGeo, this.initMaskMat);
    this.fsScene = new THREE.Scene();
    this.fsScene.add(this.fsMesh);
  }

  _runQuadPass(material, target) {
    const prevTarget = this.renderer.getRenderTarget();
    const prevAutoClear = this.renderer.autoClear;
    this.renderer.autoClear = false;
    this.fsMesh.material = material;
    this.renderer.setRenderTarget(target);
    this.renderer.render(this.fsScene, this.fsCamera);
    this.renderer.setRenderTarget(prevTarget);
    this.renderer.autoClear = prevAutoClear;
  }

  bakeVehicle(carGroup, washableMeshes, bounds) {
    this.posMin.copy(bounds.min).addScalar(-0.2);
    const maxP = bounds.max.clone().addScalar(0.2);
    this.posSpan.copy(maxP).sub(this.posMin);

    this.bakePosMat.uniforms.uPosMin.value.copy(this.posMin);
    this.bakePosMat.uniforms.uPosSpan.value.copy(this.posSpan);
    this.downsamplePosMat.uniforms.uPosMin.value.copy(this.posMin);
    this.downsamplePosMat.uniforms.uPosSpan.value.copy(this.posSpan);
    this.brushMat.uniforms.uPosMin.value.copy(this.posMin);
    this.brushMat.uniforms.uPosSpan.value.copy(this.posSpan);

    carGroup.updateMatrixWorld(true);
    const invRoot = new THREE.Matrix4().copy(carGroup.matrixWorld).invert();

    const prevTarget = this.renderer.getRenderTarget();
    const prevClearColor = new THREE.Color();
    this.renderer.getClearColor(prevClearColor);
    const prevClearAlpha = this.renderer.getClearAlpha();
    const prevAutoClear = this.renderer.autoClear;

    this.renderer.setRenderTarget(this.posMapRaw);
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.clear(true, true, false);
    this.renderer.autoClear = false;

    const tmpScene = new THREE.Scene();
    for (const m of washableMeshes) {
      const meshToCar = new THREE.Matrix4().multiplyMatrices(invRoot, m.matrixWorld);
      this.bakePosMat.uniforms.uMeshToCar.value.copy(meshToCar);
      const proxy = new THREE.Mesh(m.geometry, this.bakePosMat);
      proxy.frustumCulled = false;
      tmpScene.add(proxy);
      this.renderer.render(tmpScene, this.fsCamera);
      tmpScene.remove(proxy);
    }

    this.renderer.autoClear = prevAutoClear;

    this.dilateMat.uniforms.uSrc.value = this.posMapRaw.texture;
    this._runQuadPass(this.dilateMat, this.posMap);

    this.downsamplePosMat.uniforms.uPosMap.value = this.posMap.texture;
    this._runQuadPass(this.downsamplePosMat, this.smallPosRT);
    this.renderer.readRenderTargetPixels(
      this.smallPosRT,
      0,
      0,
      this.readSize,
      this.readSize,
      this.smallPosPixels
    );

    this.validTexelIndices = [];
    this.wheelTexelIndices = [];
    this.bodyZoneTexels = [[], [], [], [], []]; // 0:top, 1:left, 2:right, 3:front, 4:rear
    this.wheelQuadTexels = [[], [], [], []];    // 0:RR, 1:RL, 2:FR, 3:FL
    const minVisibleBodyY = bounds.min.y + (bounds.max.y - bounds.min.y) * 0.18;
    for (let y = 0; y < this.readSize; y++) {
      const v = (y + 0.5) / this.readSize;
      for (let x = 0; x < this.readSize; x++) {
        const u = (x + 0.5) / this.readSize;
        const idx = y * this.readSize + x;
        const off = idx * 4;
        if (this.smallPosPixels[off + 3] > 210) {
          const px = this.posMin.x + (this.smallPosPixels[off] / 255) * this.posSpan.x;
          const py = this.posMin.y + (this.smallPosPixels[off + 1] / 255) * this.posSpan.y;
          const isWheelTile = u < 0.50 && v > 0.74;

          if (isWheelTile) {
            // Exclude floor contact patch (<0.10m) & hidden inner brake-side tire barrel (|x|<0.62m)
            if (py >= 0.10 && Math.abs(px) >= 0.62) {
              this.wheelTexelIndices.push(idx);
              this.validTexelIndices.push(idx);
              const qCol = u >= 0.244 ? 1 : 0;
              const qRow = v >= 0.866 ? 1 : 0;
              this.wheelQuadTexels[qCol + qRow * 2].push(idx);
            }
          } else {
            // Exclude lower under-bumper chin lips & chassis bottom nooks (bottom 18% of vehicle height)
            if (py >= minVisibleBodyY) {
              this.validTexelIndices.push(idx);
              let zId = 0;
              if (u < 0.50 && v < 0.50) zId = 0;          // top
              else if (u >= 0.50 && v < 0.50) zId = 1;    // left
              else if (u >= 0.50 && v >= 0.50) zId = 2;   // right
              else if (u < 0.25) zId = 3;                 // front
              else zId = 4;                               // rear
              this.bodyZoneTexels[zId].push(idx);
            }
          }
        }
      }
    }

    this.renderer.setRenderTarget(prevTarget);
    this.renderer.setClearColor(prevClearColor, prevClearAlpha);

    this.resetMaskState(1, 0, 0, 0, false);
  }

  resetMaskState(rVal, foam, scrubbed, dryPolish, tireDressMode = false) {
    this.sharedUniforms.uTireDressMode.value = tireDressMode ? 1 : 0;
    this.initMaskMat.uniforms.uState.value.set(rVal, foam, scrubbed, dryPolish);
    this._runQuadPass(this.initMaskMat, this.maskA);
    this._runQuadPass(this.initMaskMat, this.maskB);
    this.activeMask = this.maskA;
    this.sharedUniforms.uMaskTex.value = this.activeMask.texture;
  }

  paintStroke(prevLocalPos, currLocalPos, stageIndex, radiusOverride = null, strengthOverride = null) {
    const cfg = WASH_STAGES[stageIndex];
    if (!cfg || stageIndex >= 7) return;

    const src = this.activeMask;
    const dst = src === this.maskA ? this.maskB : this.maskA;

    this.brushMat.uniforms.uPrevMask.value = src.texture;
    this.brushMat.uniforms.uPosMap.value = this.posMap.texture;
    this.brushMat.uniforms.uPrevPos.value.copy(prevLocalPos);
    this.brushMat.uniforms.uCurrPos.value.copy(currLocalPos);
    this.brushMat.uniforms.uRadius.value = radiusOverride ?? cfg.brushRadius;
    this.brushMat.uniforms.uStrength.value = strengthOverride ?? cfg.brushStrength;
    this.brushMat.uniforms.uStage.value = stageIndex;
    this.brushMat.uniforms.uTime.value = this.sharedUniforms.uTime.value;

    this._runQuadPass(this.brushMat, dst);

    this.activeMask = dst;
    this.sharedUniforms.uMaskTex.value = this.activeMask.texture;
  }

  measureStageProgress(stageIndex) {
    const cfg = WASH_STAGES[stageIndex];
    const indexList = stageIndex === 6 ? this.wheelTexelIndices : this.validTexelIndices;
    if (!cfg || indexList.length === 0 || stageIndex >= 7) {
      return { ratio: 0, displayProgress: 0, isComplete: false, remainingPoint: null };
    }

    this.copyMat.uniforms.uSrc.value = this.activeMask.texture;
    this._runQuadPass(this.copyMat, this.smallMaskRT);
    this.renderer.readRenderTargetPixels(
      this.smallMaskRT,
      0,
      0,
      this.readSize,
      this.readSize,
      this.smallMaskPixels
    );

    const evalTexel = (idx) => {
      const off = idx * 4;
      const r = this.smallMaskPixels[off] / 255;     // mud (Steps 0-5) OR tireShine (Step 6)
      const g = this.smallMaskPixels[off + 1] / 255; // foam
      const b = this.smallMaskPixels[off + 2] / 255; // scrubbed
      const a = this.smallMaskPixels[off + 3] / 255; // dry(0.52) -> waxPolish(1.0)

      // Clean visual completion criteria (matches what looks genuinely clean to human eyes!)
      if (stageIndex === 0) return { done: r < 0.18, score: r };
      if (stageIndex === 1) return { done: g > 0.72, score: 1.0 - g };
      if (stageIndex === 2) return { done: b > 0.72, score: 1.0 - b };
      if (stageIndex === 3) return { done: g < 0.18, score: g };
      if (stageIndex === 4) return { done: a > 0.44, score: 0.52 - a };
      if (stageIndex === 5) return { done: a > 0.84, score: 1.0 - a };
      if (stageIndex === 6) return { done: r > 0.68, score: 1.0 - r };
      return { done: false, score: 0 };
    };

    const groups = stageIndex === 6 ? this.wheelQuadTexels : this.bodyZoneTexels;
    const zoneReq = cfg.zoneMinThreshold ?? 0.93;

    let totalDone = 0;
    let totalCount = 0;
    let minZoneRatio = 1.0;
    let sumWheelProgress = 0;
    let activeGroups = 0;

    let weakestZoneIdx = -1;
    let weakestZoneRatio = 2.0;
    const zoneBestTexel = [];

    for (let z = 0; z < groups.length; z++) {
      const list = groups[z];
      if (list.length === 0) {
        zoneBestTexel.push(-1);
        continue;
      }
      activeGroups++;
      let zDone = 0;
      let zBestIdx = -1;
      let zBestScore = -1;

      for (let k = 0; k < list.length; k++) {
        const idx = list[k];
        const { done, score } = evalTexel(idx);
        if (done) {
          zDone++;
        } else {
          const off = idx * 4;
          const py = this.posMin.y + (this.smallPosPixels[off + 1] / 255) * this.posSpan.y;
          const prominence = score + py * 0.18;
          if (prominence > zBestScore) {
            zBestScore = prominence;
            zBestIdx = idx;
          }
        }
      }

      const zRatio = zDone / list.length;
      totalDone += zDone;
      totalCount += list.length;
      if (zRatio < minZoneRatio) minZoneRatio = zRatio;
      sumWheelProgress += Math.min(1, zRatio / zoneReq);
      zoneBestTexel.push(zBestIdx);

      if (zBestIdx >= 0 && zRatio < weakestZoneRatio) {
        weakestZoneRatio = zRatio;
        weakestZoneIdx = z;
      }
    }

    // For Steps 0-5, also fold in wheel tiles for overall ratio & hint locator so dirty wheels can't be skipped!
    let wheelBestIdx = -1;
    let wheelBestScore = -1;
    let wheelRatio = 1.0;
    if (stageIndex < 6 && this.wheelTexelIndices.length > 0) {
      let wDone = 0;
      for (let k = 0; k < this.wheelTexelIndices.length; k++) {
        const idx = this.wheelTexelIndices[k];
        const { done, score } = evalTexel(idx);
        if (done) {
          wDone++;
        } else if (score > wheelBestScore) {
          wheelBestScore = score;
          wheelBestIdx = idx;
        }
      }
      wheelRatio = wDone / this.wheelTexelIndices.length;
      totalDone += wDone;
      totalCount += this.wheelTexelIndices.length;
    }

    const ratio = totalCount > 0 ? totalDone / totalCount : 0;
    const isComplete = ratio >= cfg.completeThreshold && minZoneRatio >= zoneReq;

    // Honest continuous progress bar (25% per wheel on Step 7; weighted overall + weakest panel on Steps 1-6)
    let displayProgress = 0;
    if (stageIndex === 6 && activeGroups > 0) {
      displayProgress = sumWheelProgress / activeGroups;
    } else {
      const ovP = Math.min(1, ratio / cfg.completeThreshold);
      const znP = Math.min(1, minZoneRatio / zoneReq);
      displayProgress = Math.min(ovP, ovP * 0.78 + znP * 0.22);
    }

    let remainingPoint = null;
    let pickIdx = weakestZoneIdx >= 0 ? zoneBestTexel[weakestZoneIdx] : -1;
    if (wheelBestIdx >= 0 && (pickIdx < 0 || wheelRatio < weakestZoneRatio)) {
      pickIdx = wheelBestIdx;
    }
    if (pickIdx >= 0) {
      const off = pickIdx * 4;
      remainingPoint = new THREE.Vector3(
        this.posMin.x + (this.smallPosPixels[off] / 255) * this.posSpan.x,
        this.posMin.y + (this.smallPosPixels[off + 1] / 255) * this.posSpan.y,
        this.posMin.z + (this.smallPosPixels[off + 2] / 255) * this.posSpan.z
      );
    }

    return { ratio, displayProgress, isComplete, remainingPoint };
  }

  /**
   * Patches any exterior car PBR material for ALL 7 exterior steps:
   *  - Triplanar Real Photoscanned Mud (Step 1)
   *  - Creamy Snow Foam -> Pearl Translucent Bubbly Lather (Steps 2 & 3)
   *  - Drenched Wet Paint + Gravity Water Rivulets (Step 4)
   *  - Dry Carnauba Wax Haze -> Liquid-Mirror Gloss with Crisp 4x5 Skylight Softbox Reflection (Steps 5 & 6)
   *  - Dusty Matte Gray Rubber Tires -> Deep Jet-Black Glossy Wet Tire Shine (Step 7 轮胎上油!)
   */
  patchWashableMaterial(material, { isGlass = false, isTire = false, isWheel = false, isMatte = false, canGhost = false } = {}) {
    const shared = this.sharedUniforms;
    material.customProgramCacheKey = () =>
      `carwash_v4_${isGlass ? 'g' : 'p'}_${isTire ? 't' : 'n'}_${isWheel ? 'w' : 'b'}_${isMatte ? 'm' : 's'}_${canGhost ? 'x' : 'o'}`;

    material.onBeforeCompile = (shader) => {
      shader.uniforms.uMaskTex = shared.uMaskTex;
      shader.uniforms.uMudDiff = shared.uMudDiff;
      shader.uniforms.uMudRough = shared.uMudRough;
      shader.uniforms.uActiveStage = shared.uActiveStage;
      shader.uniforms.uTireDressMode = shared.uTireDressMode;
      shader.uniforms.uCabinXray = shared.uCabinXray;
      shader.uniforms.uCabinBeltY = shared.uCabinBeltY;
      shader.uniforms.uCabinFrontZ = shared.uCabinFrontZ;
      shader.uniforms.uCabinBoxMin = shared.uCabinBoxMin;
      shader.uniforms.uCabinBoxMax = shared.uCabinBoxMax;
      shader.uniforms.uTime = shared.uTime;
      shader.uniforms.uHintPulse = shared.uHintPulse;
      shader.uniforms.uBrushWorldPos = shared.uBrushWorldPos;
      shader.uniforms.uBrushActive = shared.uBrushActive;
      shader.uniforms.uIsGlass = { value: isGlass ? 1.0 : 0.0 };
      shader.uniforms.uIsTire = { value: isTire ? 1.0 : 0.0 };
      shader.uniforms.uIsWheel = { value: (isWheel || isTire) ? 1.0 : 0.0 };
      shader.uniforms.uIsMatte = { value: isMatte ? 1.0 : 0.0 };
      shader.uniforms.uCanGhost = { value: canGhost ? 1.0 : 0.0 };

      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          /* glsl */ `
          #include <common>
          attribute vec2 aMaskUv;
          varying vec2 vMaskUv;
          varying vec3 vCarWorldPos;
          varying vec3 vCarWorldNorm;
          `
        )
        .replace(
          '#include <begin_vertex>',
          /* glsl */ `
          #include <begin_vertex>
          vMaskUv = aMaskUv;
          vec4 cwWp = modelMatrix * vec4(position, 1.0);
          vCarWorldPos = cwWp.xyz;
          vCarWorldNorm = normalize(mat3(modelMatrix) * objectNormal);
          `
        );

      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          /* glsl */ `
          #include <common>
          uniform sampler2D uMaskTex;
          uniform sampler2D uMudDiff;
          uniform sampler2D uMudRough;
          uniform int uActiveStage;
          uniform int uTireDressMode;
          uniform float uCabinXray;
          uniform float uCabinBeltY;
          uniform float uCabinFrontZ;
          uniform vec3 uCabinBoxMin;
          uniform vec3 uCabinBoxMax;
          uniform float uTime;
          uniform float uHintPulse;
          uniform vec3 uBrushWorldPos;
          uniform float uBrushActive;
          uniform float uIsGlass;
          uniform float uIsTire;
          uniform float uIsWheel;
          uniform float uIsMatte;
          uniform float uCanGhost;
          varying vec2 vMaskUv;
          varying vec3 vCarWorldPos;
          varying vec3 vCarWorldNorm;
          ${GLSL_HELPERS}
          `
        )
        .replace(
          '#include <color_fragment>',
          /* glsl */ `
          #include <color_fragment>
          vec4 cwMask = texture2D(uMaskTex, vMaskUv);
          // Interior Cabin Safety Guard: non-glass fragments strictly inside the cabin core NEVER receive mud/foam/wet wash layers!
          float cwInCabin = 0.0;
          if (uIsGlass < 0.5 && uIsWheel < 0.5) {
            vec3 cwInLo = step(uCabinBoxMin, vCarWorldPos);
            vec3 cwInHi = step(vCarWorldPos, uCabinBoxMax);
            cwInCabin = cwInLo.x * cwInLo.y * cwInLo.z * cwInHi.x * cwInHi.y * cwInHi.z;
          }
          // When uTireDressMode == 1 (Steps 7-8 & Showroom), R stores Tire Shine Dressing (0..1) on wheel tiles instead of mud!
          float cwMudRaw = ((uTireDressMode == 1) ? 0.0 : cwMask.r) * (1.0 - cwInCabin);
          float cwTireShine = (uTireDressMode == 1 && uIsWheel > 0.5) ? cwMask.r : 0.0;
          float cwFoamRaw = cwMask.g * (1.0 - cwInCabin);
          float cwScrub = mix(cwMask.b, 1.0, cwInCabin);
          float cwDry = mix(smoothstep(0.05, 0.50, cwMask.a), 1.0, cwInCabin);
          float cwPolish = mix(smoothstep(0.52, 0.96, cwMask.a), 1.0, cwInCabin);

          vec3 cwWN0 = normalize(vCarWorldNorm);
          vec3 cwMudTexCol = cwSampleTriplanar(uMudDiff, vCarWorldPos, cwWN0, 0.78);
          float cwMudTexR  = cwSampleTriplanar(uMudRough, vCarWorldPos, cwWN0, 0.78).r;

          float cwFbmMacro = cwFbm3(vCarWorldPos * 3.8);
          float cwFbmMid   = cwFbm3(vCarWorldPos * 14.0);
          float cwFoamBub  = cwNoise3(vCarWorldPos * 68.0);
          float cwSwirlBub = cwNoise3(vCarWorldPos * 34.0 + vec3(sin(vCarWorldPos.z * 9.0) * 0.4, 0.0, cos(vCarWorldPos.x * 9.0) * 0.4));

          // Identify rubber tire sidewall vs bright metallic alloy rim spokes inside merged wheel meshes!
          float cwOrigLuma = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114));
          float cwIsRubber = (uIsTire > 0.5)
            ? 1.0
            : (uIsWheel > 0.5 ? (1.0 - smoothstep(0.055, 0.16, cwOrigLuma)) : 0.0);

          // Step 7 (轮胎上油) Visual Transformation on Tire Rubber:
          // Un-dressed clean tire = dry chalky weathered charcoal-gray rubber;
          // Oiled dressed tire = deep jet-black glossy wet showroom tire shine!
          if (cwIsRubber > 0.05) {
            vec3 cwDryRubber = vec3(0.072, 0.068, 0.064);     // Chalky dry weathered matte-gray rubber
            vec3 cwWetBlackRubber = vec3(0.005, 0.006, 0.008); // Deep oiled showroom wet-black rubber!
            vec3 cwRubberTarget = mix(cwDryRubber, cwWetBlackRubber, cwTireShine);
            diffuseColor.rgb = mix(diffuseColor.rgb, cwRubberTarget, cwIsRubber * 0.94);
          }

          // Natural mud distribution
          float cwHeightMud = mix(1.05, 0.84, smoothstep(0.25, 1.25, vCarWorldPos.y));
          float cwMud = clamp(cwMudRaw * (0.85 + cwFbmMacro * 0.30) * cwHeightMud, 0.0, 1.0);
          if (uIsGlass > 0.5) cwMud = clamp(cwMudRaw * (0.76 + cwFbmMid * 0.26), 0.0, 0.86);

          float cwMudCov = smoothstep(0.10, 0.40, cwMud);
          float cwWetMudRim = smoothstep(0.02, 0.16, cwMud) * (1.0 - smoothstep(0.18, 0.54, cwMud));
          vec3 cwMudCol = cwMudTexCol * mix(0.68, 1.08, smoothstep(0.15, 0.95, vCarWorldPos.y));
          cwMudCol = mix(cwMudCol, cwMudCol * 0.28, cwWetMudRim * 0.88);

          // Residual dull road film after pre-rinse before mitt scrub
          float cwFilm = (1.0 - cwMudCov) * (1.0 - cwScrub) * (1.0 - smoothstep(0.15, 0.5, cwFoamRaw));
          vec3 cwFilmTint = mix(diffuseColor.rgb, vec3(0.09, 0.085, 0.08), uIsGlass > 0.5 ? 0.18 : 0.24);
          diffuseColor.rgb = mix(diffuseColor.rgb, cwFilmTint, cwFilm * 0.85);

          // Step 4 -> Step 5: Drenched Wet Paint + Gravity Water Rivulets
          float cwWetClean = (1.0 - cwMudCov) * (1.0 - smoothstep(0.10, 0.45, cwFoamRaw)) * cwScrub * (1.0 - cwDry);
          vec3 cwRivP = vec3(vCarWorldPos.x * 24.0, vCarWorldPos.y * 4.5 + uTime * 1.45, vCarWorldPos.z * 24.0);
          float cwRivulet = smoothstep(0.68, 0.90, cwNoise3(cwRivP)) * (1.0 - abs(cwWN0.y) * 0.65) * cwWetClean;
          float cwDroplets = smoothstep(0.76, 0.90, cwNoise3(vCarWorldPos * 46.0)) * cwWetClean;
          float cwWetRelief = max(cwRivulet, cwDroplets * 0.85);

          diffuseColor.rgb *= mix(1.0, 0.88, cwWetClean * (1.0 - uIsGlass * 0.5));
          diffuseColor.rgb += vec3(0.04, 0.055, 0.075) * cwWetRelief * 0.65;

          // Step 5 -> Step 6: Dry pre-polish carnauba wax swirl haze (melted to crystal mirror by DA polisher!)
          float cwWaxHaze = cwDry * (1.0 - cwPolish) * (1.0 - cwMudCov) * (1.0 - smoothstep(0.10, 0.4, cwFoamRaw)) * (1.0 - cwIsRubber);
          float cwWaxSwirl = 0.5 + 0.5 * sin(vCarWorldPos.x * 26.0 + sin(vCarWorldPos.z * 22.0) * 1.6);
          diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 0.90 + vec3(0.045, 0.047, 0.052) * (0.4 + 0.6 * cwWaxSwirl), cwWaxHaze * 0.68);

          // Composite thick real photoscanned mud
          diffuseColor.rgb = mix(diffuseColor.rgb, cwMudCol, cwMudCov);

          // Step 2 -> Step 3: Snow Foam -> Translucent Pearl Bubbly Soapy Lather
          // Realistic physical white foam albedo (linear ~0.52-0.72 reads pure creamy white without bloom blowout!)
          float cwFoamCov = smoothstep(0.08, 0.44, cwFoamRaw + (cwFbmMid - 0.5) * 0.14);
          float cwFoamEdge = smoothstep(0.03, 0.25, cwFoamRaw) * (1.0 - smoothstep(0.28, 0.72, cwFoamRaw));
          vec3 cwFreshFoam = mix(vec3(0.48, 0.52, 0.58), vec3(0.72, 0.75, 0.80), cwFoamBub * 0.65 + 0.35);
          cwFreshFoam = mix(cwFreshFoam, vec3(0.78, 0.44, 0.58), cwFoamEdge * 0.48);
          float cwBubbleCells = smoothstep(0.32, 0.78, cwSwirlBub);
          vec3 cwLather = mix(vec3(0.28, 0.52, 0.72), vec3(0.70, 0.76, 0.84), cwBubbleCells);
          float cwFoamOpacity = mix(0.96, 0.42 + cwBubbleCells * 0.32, cwScrub);
          vec3 cwFinalFoam = mix(cwFreshFoam, cwLather, cwScrub);
          diffuseColor.rgb = mix(diffuseColor.rgb, cwFinalFoam, cwFoamCov * cwFoamOpacity);
          `
        )
        .replace(
          '#include <roughnessmap_fragment>',
          /* glsl */ `
          #include <roughnessmap_fragment>
          float cwBaseR = roughnessFactor;
          float cwPostDryR = mix(max(cwBaseR, uIsGlass > 0.5 ? 0.18 : 0.34), cwBaseR, cwPolish);
          float cwCleanR = mix(max(cwBaseR, uIsGlass > 0.5 ? 0.14 : 0.20), cwPostDryR, cwDry);
          roughnessFactor = mix(max(cwCleanR, 0.56), cwCleanR, cwScrub);

          // Tire rubber: chalky matte 0.92 before Step 7 -> wet glossy dressed 0.22 after Tire Dressing!
          if (cwIsRubber > 0.05) {
            float cwRubberR = mix(0.92, 0.22, cwTireShine);
            roughnessFactor = mix(roughnessFactor, cwRubberR, cwIsRubber);
          }

          float cwMudR = mix(clamp(cwMudTexR * 1.15, 0.78, 0.98), 0.42, cwWetMudRim);
          roughnessFactor = mix(roughnessFactor, cwMudR, cwMudCov);
          float cwFoamR = mix(0.42 + cwFoamBub * 0.12, 0.16 + cwSwirlBub * 0.10, cwScrub);
          roughnessFactor = mix(roughnessFactor, cwFoamR, cwFoamCov);
          `
        )
        .replace(
          '#include <metalnessmap_fragment>',
          /* glsl */ `
          #include <metalnessmap_fragment>
          metalnessFactor *= mix(0.55, 1.0, cwScrub);
          metalnessFactor *= mix(0.84, 1.0, cwPolish);
          metalnessFactor *= (1.0 - cwIsRubber * 0.92);
          metalnessFactor *= (1.0 - cwMudCov * 0.98);
          metalnessFactor *= (1.0 - cwFoamCov * mix(0.98, 0.75, cwScrub));
          `
        )
        .replace(
          '#include <normal_fragment_maps>',
          /* glsl */ `
          #include <normal_fragment_maps>
          float cwBumpHeight =
            cwMudCov * (cwMudTexCol.r * 0.75 + cwFbmMid * 0.45) * 0.070 +
            cwFoamCov * mix(cwFbmMid * 0.55 + cwFoamBub * 0.65, cwSwirlBub * 0.85, cwScrub) * 0.052 +
            cwWetRelief * 0.038;
          if (cwBumpHeight > 0.0001) {
            vec3 dPosX = dFdx(vViewPosition);
            vec3 dPosY = dFdy(vViewPosition);
            float dBx = dFdx(cwBumpHeight);
            float dBy = dFdy(cwBumpHeight);
            vec3 surfGrad = normalize(cross(dPosY, normal)) * dBx + normalize(cross(normal, dPosX)) * dBy;
            normal = normalize(normal - surfGrad * 18.0);
          }
          `
        )
        .replace(
          '#include <lights_physical_fragment>',
          /* glsl */ `
          #include <lights_physical_fragment>
          #ifdef USE_CLEARCOAT
            float cwCoatMask = (1.0 - cwMudCov) * (1.0 - cwFoamCov * mix(0.80, 0.42, cwScrub));
            float cwCoatBase = mix(0.22, clearcoat, cwScrub);
            material.clearcoat = clamp(cwCoatBase * cwCoatMask + cwFoamCov * mix(0.18, 0.55, cwScrub), 0.0, 1.0);

            float cwDryCoatR = mix(uIsGlass > 0.5 ? 0.16 : 0.28, uIsGlass > 0.5 ? 0.014 : 0.018, cwPolish);
            float cwWetCoatR = uIsGlass > 0.5 ? 0.12 : 0.16;
            material.clearcoatRoughness = mix(cwWetCoatR, cwDryCoatR, cwDry);
            material.clearcoatRoughness = mix(material.clearcoatRoughness, mix(0.36, 0.12, cwScrub), cwFoamCov);

            // Wet glossy clearcoat sheen wakes up on rubber tires right after Step 7 Tire Dressing!
            if (cwIsRubber > 0.05) {
              material.clearcoat = mix(material.clearcoat, cwTireShine * 0.90 * cwCoatMask, cwIsRubber);
              material.clearcoatRoughness = mix(material.clearcoatRoughness, 0.14, cwIsRubber * cwTireShine);
            }
          #endif
          `
        )
        .replace(
          '#include <emissivemap_fragment>',
          /* glsl */ `
          #include <emissivemap_fragment>
          // 1. Crisp Image 2 Overhead 4x5 Backlit Softbox Skylight Reflection on Polished Paint & Windshield!
          if (uIsWheel < 0.5 && uIsMatte < 0.5) {
            float cwCleanFactor = (1.0 - cwMudCov) * (1.0 - cwFoamCov) * cwScrub;
            if (cwCleanFactor > 0.05) {
              vec3 cwViewDir = normalize(cameraPosition - vCarWorldPos);
              vec3 cwWN = normalize(vCarWorldNorm);
              vec3 cwRefl = reflect(-cwViewDir, cwWN);
              float cwUpFade = smoothstep(0.28, 0.62, cwRefl.y) * smoothstep(0.18, 0.52, cwWN.y);
              if (cwUpFade > 0.005) {
                float cwT = (3.76 - vCarWorldPos.y) / max(0.28, cwRefl.y);
                vec2 cwHitXZ = vCarWorldPos.xz + cwRefl.xz * cwT;
                float cwDeriv = length(fwidth(cwHitXZ));
                float cwAaFade = 1.0 - smoothstep(0.06, 0.22, cwDeriv);

                // Blurred muted softbox hint when wet/waxed -> CRISP automotive studio skylight panes after Step 6 Polish!
                float cwSoft = mix(0.075, 0.008, cwPolish) + cwDeriv * 0.06;
                float cwPane = cwSoftboxGridMask(cwHitXZ, cwSoft) * cwUpFade * cwAaFade;

                float cwNdotV = clamp(dot(cwWN, cwViewDir), 0.0, 1.0);
                float cwFresnel = 0.24 + 0.76 * pow(1.0 - cwNdotV, 3.0);
                float cwGlossBoost = mix(mix(0.16, 0.08, cwDry), uIsGlass > 0.5 ? 0.95 : 0.42, cwPolish);
                cwGlossBoost *= (1.0 - uCabinXray * uCanGhost * 0.88);
                totalEmissiveRadiance += vec3(0.95, 0.98, 1.03) * cwPane * cwFresnel * cwGlossBoost * cwCleanFactor;
              }
            }
          }

          // 2. Subtle specular rim highlight on freshly dressed glossy black tires!
          if (cwIsRubber > 0.25 && cwTireShine > 0.1) {
            vec3 cwV = normalize(cameraPosition - vCarWorldPos);
            vec3 cwN = normalize(vCarWorldNorm);
            float cwRim = pow(1.0 - clamp(dot(cwN, cwV), 0.0, 1.0), 3.2);
            totalEmissiveRadiance += vec3(0.16, 0.19, 0.24) * cwRim * cwTireShine * cwIsRubber * 0.75;
          }

          // 3. "定位污渍 / 定位轮胎" Hint Shimmer Pulse (skip downward-facing under-bumper chin nooks!)
          if (uHintPulse > 0.01 && normalize(vCarWorldNorm).y > -0.22) {
            float cwRem = 0.0;
            if (uActiveStage == 0) cwRem = smoothstep(0.20, 0.45, cwMudRaw);
            else if (uActiveStage == 1) cwRem = 1.0 - smoothstep(0.45, 0.70, cwFoamRaw);
            else if (uActiveStage == 2) cwRem = 1.0 - smoothstep(0.45, 0.70, cwScrub);
            else if (uActiveStage == 3) cwRem = smoothstep(0.20, 0.45, cwFoamRaw);
            else if (uActiveStage == 4) cwRem = 1.0 - smoothstep(0.32, 0.48, cwMask.a);
            else if (uActiveStage == 5) cwRem = 1.0 - smoothstep(0.72, 0.90, cwMask.a);
            else if (uActiveStage == 6 && uIsWheel > 0.5) cwRem = 1.0 - smoothstep(0.45, 0.70, cwTireShine);

            float pulseWave = 0.55 + 0.45 * sin(uTime * 8.0 + vCarWorldPos.z * 3.5);
            totalEmissiveRadiance += vec3(0.18, 0.84, 1.0) * cwRem * uHintPulse * pulseWave * 0.62;
          }
          `
        )
        .replace(
          '#include <opaque_fragment>',
          /* glsl */ `
          #include <opaque_fragment>
          // Exterior mud & thick snow foam sit opaquely on the OUTSIDE of glass; clean glass stays tinted crystal-clear!
          if (uIsGlass > 0.5 && uCabinXray < 0.01) {
            gl_FragColor.a = clamp(max(gl_FragColor.a, max(cwMudCov * 0.96, cwFoamCov * cwFoamOpacity * 0.96)), 0.0, 1.0);
          }
          // Step 8 (内饰吸尘): Only cabin upper greenhouse (roof, pillars, windshield, cabin windows) lowers opacity;
          // engine hood, front fenders, lower doors & trunk stay 100% solid opaque (ZERO empty engine bay!)
          if (uCabinXray > 0.001 && uCanGhost > 0.5) {
            vec3 cwXV = normalize(cameraPosition - vCarWorldPos);
            vec3 cwXN = normalize(vCarWorldNorm);
            float cwXFresnel = pow(1.0 - abs(dot(cwXN, cwXV)), 2.2);
            float cwAboveBelt  = smoothstep(uCabinBeltY - 0.06, uCabinBeltY + 0.14, vCarWorldPos.y);
            float cwBehindHood = 1.0 - smoothstep(uCabinFrontZ - 0.10, uCabinFrontZ + 0.06, vCarWorldPos.z);
            float cwXFactor = uCabinXray * cwAboveBelt * cwBehindHood;
            float cwCenterA = uIsGlass > 0.5 ? 0.05 : 0.09;
            float cwRimA    = uIsGlass > 0.5 ? 0.24 : 0.36;
            float cwGhostA  = clamp(cwCenterA + cwXFresnel * (cwRimA - cwCenterA), 0.04, 0.44);
            gl_FragColor.rgb += vec3(0.10, 0.16, 0.24) * cwXFresnel * cwXFactor * 0.38;
            gl_FragColor.a = mix(gl_FragColor.a, cwGhostA, cwXFactor);
          }
          `
        );
    };

    material.needsUpdate = true;
    return material;
  }

  setCabinBox(cabinBox) {
    if (!cabinBox) return;
    // Slightly inset core box for shader guard so exterior doors/hood/roof remain 100% washable while inner cabin jambs stay clean!
    const x = Math.max(0.4, (cabinBox.xMax || 0.72) - 0.08);
    this.sharedUniforms.uCabinBoxMin.value.set(-x, cabinBox.yMin ?? 0.22, cabinBox.zMin ?? -1.30);
    this.sharedUniforms.uCabinBoxMax.value.set( x, (cabinBox.yMax ?? 1.18) - 0.06, (cabinBox.zMax ?? 0.94) - 0.04);
  }

  setCabinXray(enabled, beltY = 0.96, frontZ = 1.05) {
    this.sharedUniforms.uCabinXray.value = enabled ? 1.0 : 0.0;
    this.sharedUniforms.uCabinBeltY.value = beltY;
    this.sharedUniforms.uCabinFrontZ.value = frontZ;
  }

  update(time) {
    this.sharedUniforms.uTime.value = time;
  }

  dispose() {
    this.maskA.dispose();
    this.maskB.dispose();
    this.posMapRaw.dispose();
    this.posMap.dispose();
    this.smallPosRT.dispose();
    this.smallMaskRT.dispose();
    this.mudDiffTex.dispose();
    this.mudRoughTex.dispose();
    this.fsQuadGeo.dispose();
    this.bakePosMat.dispose();
    this.dilateMat.dispose();
    this.downsamplePosMat.dispose();
    this.copyMat.dispose();
    this.initMaskMat.dispose();
    this.brushMat.dispose();
  }
}
