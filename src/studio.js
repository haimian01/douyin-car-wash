import * as THREE from 'three';
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

/**
 * Generates high-resolution interlocking polypropylene wash-bay drainage grid tile textures
 * matching Image 2 (perforated diamond/floral lattice pattern with dark subfloor holes, bump & roughness).
 */
function createInterlockingGridFloorTextures() {
  const size = 512;
  const cells = 4; // 4x4 interlocking tiles per texture repeat
  const cellPx = size / cells;

  const colCanvas = document.createElement('canvas');
  colCanvas.width = size;
  colCanvas.height = size;
  const ctx = colCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');

  // Wet dark subfloor visible through grid holes
  ctx.fillStyle = '#0c0e11';
  ctx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#080808';
  bCtx.fillRect(0, 0, size, size);

  const drawTilePattern = (ox, oy, w, baseCol, hiCol) => {
    // Outer square plastic rib frame of each interlocking module
    ctx.strokeStyle = baseCol;
    ctx.lineWidth = 6;
    ctx.strokeRect(ox + 3, oy + 3, w - 6, w - 6);

    bCtx.strokeStyle = '#ececec';
    bCtx.lineWidth = 6;
    bCtx.strokeRect(ox + 3, oy + 3, w - 6, w - 6);

    // Subtle beveled tile seam groove
    ctx.strokeStyle = '#181b20';
    ctx.lineWidth = 2;
    ctx.strokeRect(ox + 0.5, oy + 0.5, w - 1, w - 1);

    // Signature Chinese detailing bay interlocking 3x3 cross-and-diamond lattice inside each module!
    const sub = w / 3;
    ctx.strokeStyle = baseCol;
    ctx.lineWidth = 4.2;
    bCtx.strokeStyle = '#dedede';
    bCtx.lineWidth = 4.2;

    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        const sx = ox + c * sub;
        const sy = oy + r * sub;
        const cx = sx + sub * 0.5;
        const cy = sy + sub * 0.5;
        const rad = sub * 0.42;

        // Diamond web + central cross ring (matches Image 2's iconic floral/geometric drainage tile!)
        ctx.beginPath();
        ctx.moveTo(cx, sy + 2);
        ctx.lineTo(sx + sub - 2, cy);
        ctx.lineTo(cx, sy + sub - 2);
        ctx.lineTo(sx + 2, cy);
        ctx.closePath();
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(cx, cy, rad * 0.44, 0, Math.PI * 2);
        ctx.stroke();

        // Top grip highlight dots
        ctx.fillStyle = hiCol;
        ctx.fillRect(cx - 2, sy + 1, 4, 4);
        ctx.fillRect(sx + 1, cy - 2, 4, 4);

        // Matching heightmap ribs
        bCtx.beginPath();
        bCtx.moveTo(cx, sy + 2);
        bCtx.lineTo(sx + sub - 2, cy);
        bCtx.lineTo(cx, sy + sub - 2);
        bCtx.lineTo(sx + 2, cy);
        bCtx.closePath();
        bCtx.stroke();

        bCtx.beginPath();
        bCtx.arc(cx, cy, rad * 0.44, 0, Math.PI * 2);
        bCtx.stroke();
      }
    }

    // Internal cross dividers
    ctx.strokeStyle = baseCol;
    ctx.lineWidth = 3.2;
    bCtx.strokeStyle = '#e4e4e4';
    bCtx.lineWidth = 3.2;
    for (let k = 1; k < 3; k++) {
      ctx.beginPath();
      ctx.moveTo(ox + k * sub, oy + 4);
      ctx.lineTo(ox + k * sub, oy + w - 4);
      ctx.moveTo(ox + 4, oy + k * sub);
      ctx.lineTo(ox + w - 4, oy + k * sub);
      ctx.stroke();

      bCtx.beginPath();
      bCtx.moveTo(ox + k * sub, oy + 4);
      bCtx.lineTo(ox + k * sub, oy + w - 4);
      bCtx.moveTo(ox + 4, oy + k * sub);
      bCtx.lineTo(ox + w - 4, oy + k * sub);
      bCtx.stroke();
    }
  };

  for (let r = 0; r < cells; r++) {
    for (let c = 0; c < cells; c++) {
      drawTilePattern(c * cellPx, r * cellPx, cellPx, '#5b6068', '#747a84');
    }
  }

  // Yellow safety border grid variant (identical lattice holes, bright safety-yellow PP plastic!)
  const yelCanvas = document.createElement('canvas');
  yelCanvas.width = size;
  yelCanvas.height = size;
  const yCtx = yelCanvas.getContext('2d');
  yCtx.fillStyle = '#181406';
  yCtx.fillRect(0, 0, size, size);

  const drawYellowLattice = () => {
    const tmpCtx = ctx;
    // Reuse identical pattern into yellow canvas
    for (let r = 0; r < cells; r++) {
      for (let c = 0; c < cells; c++) {
        const ox = c * cellPx;
        const oy = r * cellPx;
        const w = cellPx;
        yCtx.strokeStyle = '#e6c229';
        yCtx.lineWidth = 6;
        yCtx.strokeRect(ox + 3, oy + 3, w - 6, w - 6);
        const sub = w / 3;
        yCtx.lineWidth = 4.2;
        for (let rr = 0; rr < 3; rr++) {
          for (let cc = 0; cc < 3; cc++) {
            const sx = ox + cc * sub;
            const sy = oy + rr * sub;
            const cx = sx + sub * 0.5;
            const cy = sy + sub * 0.5;
            yCtx.beginPath();
            yCtx.moveTo(cx, sy + 2);
            yCtx.lineTo(sx + sub - 2, cy);
            yCtx.lineTo(cx, sy + sub - 2);
            yCtx.lineTo(sx + 2, cy);
            yCtx.closePath();
            yCtx.stroke();
            yCtx.beginPath();
            yCtx.arc(cx, cy, sub * 0.18, 0, Math.PI * 2);
            yCtx.stroke();
          }
        }
        yCtx.lineWidth = 3.2;
        for (let k = 1; k < 3; k++) {
          yCtx.beginPath();
          yCtx.moveTo(ox + k * sub, oy + 4);
          yCtx.lineTo(ox + k * sub, oy + w - 4);
          yCtx.moveTo(ox + 4, oy + k * sub);
          yCtx.lineTo(ox + w - 4, oy + k * sub);
          yCtx.stroke();
        }
      }
    }
    return tmpCtx;
  };
  drawYellowLattice();

  // Subtle lived-in micro-wear, dust variation & scuffing across modular tiles so the floor feels genuinely used!
  let seed = 4219;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  const addTileWear = (targetCtx, isYellow) => {
    // Per-module subtle tonal variance
    for (let r = 0; r < cells; r++) {
      for (let c = 0; c < cells; c++) {
        const delta = (rand() - 0.5) * 0.14;
        targetCtx.fillStyle = delta > 0
          ? `rgba(255,250,240,${(delta * 0.45).toFixed(3)})`
          : `rgba(12,10,8,${(-delta * 0.85).toFixed(3)})`;
        targetCtx.fillRect(c * cellPx, r * cellPx, cellPx, cellPx);
      }
    }
    // Micro rubber scuffs, dried mud dust & mineral water specks
    for (let i = 0; i < 420; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const rad = 1.5 + rand() * 8.5;
      const dark = rand() < 0.72;
      if (dark) {
        targetCtx.fillStyle = isYellow
          ? `rgba(42, 34, 18, ${(0.08 + rand() * 0.18).toFixed(3)})`
          : `rgba(20, 18, 15, ${(0.07 + rand() * 0.16).toFixed(3)})`;
      } else {
        targetCtx.fillStyle = `rgba(148, 138, 122, ${(0.05 + rand() * 0.10).toFixed(3)})`;
      }
      targetCtx.beginPath();
      targetCtx.ellipse(x, y, rad, rad * (0.45 + rand() * 0.65), rand() * Math.PI, 0, Math.PI * 2);
      targetCtx.fill();
    }
  };
  addTileWear(ctx, false);
  addTileWear(yCtx, true);

  const makeTex = (canvas, isColor, rx, ry) => {
    const t = new THREE.CanvasTexture(canvas);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(rx, ry);
    t.anisotropy = 8;
    if (isColor) t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };

  return {
    greyMap: makeTex(colCanvas, true, 12, 14),
    greyBump: makeTex(bumpCanvas, false, 12, 14),
    yellowMap: makeTex(yelCanvas, true, 1, 1),
    yellowBump: makeTex(bumpCanvas, false, 1, 1),
  };
}

/**
 * Custom GLSL Wash-Bay Floor Grime, Tire Tracks, Mud Splatters, Snow-Foam Suds & Damp Runoff Shader!
 * Turns a sterile CG floor into a genuinely lived-in Chinese detailing bay that reacts live to every wash step:
 *  - Permanent subtle rubber tire tracks, oil/mineral grime & scuffed bay traffic wear
 *  - Step 1 (高压冲水): fallen mud clumps, wheel-well mud drops & muddy brown runoff puddles around tires/sills
 *  - Steps 2-3 (雪花泡沫/手套搓洗): pooled creamy snow-foam suds & bubbly lather drifting around the car
 *  - Steps 4-8 & Showroom: dark damp water puddles & subtle post-wash drainage stains
 */
function createBayFloorGrimeMaterial(mudDiffTex) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    uniforms: {
      uMudDiff: { value: mudDiffTex },
      uTime: { value: 0 },
      uMudAmount: { value: 1.0 },
      uFoamAmount: { value: 0.0 },
      uWetAmount: { value: 0.45 },
      uRinseSpread: { value: 0.0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vWorldXZ;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldXZ = wp.xz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMudDiff;
      uniform float uTime;
      uniform float uMudAmount;
      uniform float uFoamAmount;
      uniform float uWetAmount;
      uniform float uRinseSpread;
      varying vec2 vWorldXZ;
      varying vec2 vUv;

      float hash21(vec2 p) {
        p = fract(p * vec2(127.1, 311.7));
        p += dot(p, p + 34.23);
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

      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.52;
        for (int i = 0; i < 4; i++) {
          v += a * noise2(p);
          p = p * 2.06 + vec2(11.3, 7.9);
          a *= 0.48;
        }
        return v;
      }

      void main() {
        vec2 p = vWorldXZ;
        // Soft edge fade near outer perimeter of the 8.8m x 12.6m decal plane
        float edgeFade =
          smoothstep(0.0, 0.14, vUv.x) * (1.0 - smoothstep(0.86, 1.0, vUv.x)) *
          smoothstep(0.0, 0.10, vUv.y) * (1.0 - smoothstep(0.90, 1.0, vUv.y));
        if (edgeFade < 0.002) discard;

        float nMacro = fbm(p * 0.55);
        float nMid   = fbm(p * 2.10 + vec2(3.7, -1.9));
        float nFine  = noise2(p * 9.50);
        float nMicro = noise2(p * 24.0);

        // 1. Permanent Lived-In Shop Grime + Twin Rubber Tire Entry Tracks (X = +-0.88, Z = -5.8 .. +1.9)
        float trackL = exp(-pow((p.x + 0.88 + (nMacro - 0.5) * 0.10) / 0.24, 2.0));
        float trackR = exp(-pow((p.x - 0.88 + (nMacro - 0.5) * 0.10) / 0.24, 2.0));
        float trackZ = smoothstep(-5.8, -4.6, p.y) * (1.0 - smoothstep(1.35, 2.15, p.y));
        float tireTracks = clamp((trackL + trackR) * trackZ * (0.58 + nMid * 0.65), 0.0, 1.0);

        // Broad bay floor traffic smudges, mineral water stains & wheel-bay dark oil patches
        float bayDist = length(vec2(p.x / 2.25, p.y / 3.45));
        float bayZone = 1.0 - smoothstep(0.55, 1.45, bayDist);
        float mineralHaze = smoothstep(0.36, 0.78, nMacro * 0.65 + nMid * 0.35) * (0.35 + 0.65 * bayZone);
        float oilStains = smoothstep(0.62, 0.86, fbm(p * 1.15 + vec2(-4.2, 6.1))) * bayZone;

        // Subtle dark rubber & dirty grime base color
        vec3 col = vec3(0.08, 0.075, 0.068);
        float alpha = 0.0;

        // Blend shop-wide mineral dust / worn bay discoloration (linear PBR values -> authentic dark grime & mineral patina!)
        vec3 grimeCol = mix(vec3(0.028, 0.026, 0.024), vec3(0.135, 0.120, 0.102), smoothstep(0.45, 0.82, nMid));
        float grimeA = clamp(mineralHaze * 0.30 + oilStains * 0.42, 0.0, 0.58);
        col = grimeCol;
        alpha = grimeA;

        // Blend dark rubber tire entry tracks + subtle muddy tire dust along tracks
        vec3 trackCol = mix(vec3(0.018, 0.017, 0.016), vec3(0.11, 0.088, 0.062), uMudAmount * 0.62);
        float trackA = tireTracks * (0.48 + uMudAmount * 0.22);
        col = mix(col, trackCol, clamp(trackA / max(0.001, alpha + trackA), 0.0, 1.0));
        alpha = clamp(alpha + trackA * (1.0 - alpha * 0.55), 0.0, 0.82);

        // 2. Damp Water Runoff Puddles around car bay (strongest during Rinse & Foam steps!)
        float puddleShape = 1.0 - smoothstep(0.62, 1.32 + uRinseSpread * 0.28, bayDist + (nMacro - 0.5) * 0.55);
        float puddleEdge = smoothstep(0.28, 0.62, puddleShape * (0.72 + nMid * 0.45));
        float wetPuddleA = puddleEdge * (0.20 + uWetAmount * 0.36);
        vec3 wetCol = vec3(0.012, 0.016, 0.022);
        col = mix(col, wetCol, clamp(wetPuddleA * 0.72, 0.0, 0.80));
        alpha = clamp(alpha + wetPuddleA * (1.0 - alpha * 0.45), 0.0, 0.84);

        // 3. Step 1 Mud Splatters, Fallen Mud Clumps & Muddy Runoff Puddles around ALL 4 Wheels & Sills!
        if (uMudAmount > 0.01) {
          // 4 wheel contact centers (+-0.90, +-1.42) + rocker panel drip lines (+-1.02, Z in [-1.4, +1.4])
          float wFL = exp(-dot(p - vec2( 0.92,  1.42), p - vec2( 0.92,  1.42)) / (0.44 + uRinseSpread * 0.25));
          float wFR = exp(-dot(p - vec2(-0.92,  1.42), p - vec2(-0.92,  1.42)) / (0.44 + uRinseSpread * 0.25));
          float wRL = exp(-dot(p - vec2( 0.92, -1.42), p - vec2( 0.92, -1.42)) / (0.44 + uRinseSpread * 0.25));
          float wRR = exp(-dot(p - vec2(-0.92, -1.42), p - vec2(-0.92, -1.42)) / (0.44 + uRinseSpread * 0.25));
          float wheelPool = clamp(wFL + wFR + wRL + wRR, 0.0, 1.4);

          float sillDist = abs(abs(p.x) - 1.05);
          float sillZ = smoothstep(-2.15, -1.55, p.y) * (1.0 - smoothstep(1.55, 2.25, p.y));
          float sillDrip = exp(-pow(sillDist / (0.42 + uRinseSpread * 0.24), 2.0)) * sillZ;
          float bumperDrip = exp(-pow(abs(abs(p.y) - 2.15) / 0.45, 2.0)) * (1.0 - smoothstep(0.65, 1.35, abs(p.x)));

          float mudZone = clamp(wheelPool * 0.95 + sillDrip * 0.82 + bumperDrip * 0.72 + tireTracks * 0.52, 0.0, 1.5);

          // Real photoscanned mud texture so floor mud splatters match the car's mud 100%!
          vec3 mudTex = texture2D(uMudDiff, p * 0.62).rgb;
          vec3 mudRunoffCol = mudTex * mix(0.36, 0.72, nFine); // Darker wet muddy water vs drier mud clumps!

          // Broad muddy brown water runoff puddle + chunky dried/wet mud clumps + splatter dots
          float muddyPuddle = smoothstep(0.28, 0.72, mudZone * (0.62 + nMid * 0.65));
          float mudClumps = smoothstep(0.56, 0.78, mudZone * 0.55 + nFine * 0.52 + nMicro * 0.22);
          float mudSplatter = smoothstep(0.72, 0.86, nMicro * 0.75 + mudZone * 0.35) * smoothstep(0.18, 0.55, mudZone);

          float mudMask = clamp(muddyPuddle * 0.58 + mudClumps * 0.72 + mudSplatter * 0.62, 0.0, 0.92) * uMudAmount;
          vec3 mudFinal = mix(mudRunoffCol * 0.65, mudTex * 0.92, clamp(mudClumps + mudSplatter * 0.5, 0.0, 1.0));

          col = mix(col, mudFinal, clamp(mudMask / max(0.001, alpha * 0.5 + mudMask), 0.0, 1.0));
          alpha = clamp(max(alpha, mudMask), 0.0, 0.92);
        }

        // 4. Steps 2-4 Fallen Creamy Snow-Foam Suds & Bubbly Soap Puddles around Car Perimeter!
        if (uFoamAmount > 0.01) {
          float sillDist = abs(abs(p.x) - 1.12);
          float sillZ = smoothstep(-2.35, -1.65, p.y) * (1.0 - smoothstep(1.65, 2.40, p.y));
          float perimeterRing =
            exp(-pow(sillDist / 0.56, 2.0)) * sillZ +
            exp(-pow(abs(abs(p.y) - 2.20) / 0.55, 2.0)) * (1.0 - smoothstep(0.85, 1.55, abs(p.x)));
          float drift = fbm(p * 1.85 + vec2(uTime * 0.035, -uTime * 0.025));
          float foamIslands = smoothstep(0.38, 0.74, perimeterRing * 0.68 + drift * 0.62) * smoothstep(0.12, 0.45, perimeterRing + bayZone * 0.35);
          float foamBubbles = smoothstep(0.45, 0.82, nMicro);
          float foamMask = clamp(foamIslands * (0.68 + foamBubbles * 0.28), 0.0, 0.86) * uFoamAmount;
          vec3 foamCol = mix(vec3(0.58, 0.64, 0.72), vec3(0.76, 0.79, 0.84), foamBubbles * 0.6 + drift * 0.4);
          // Subtle blush shampoo tint along foam puddle edges
          float foamRim = smoothstep(0.08, 0.35, foamMask) * (1.0 - smoothstep(0.38, 0.75, foamMask));
          foamCol = mix(foamCol, vec3(0.78, 0.52, 0.64), foamRim * 0.35);

          col = mix(col, foamCol, clamp(foamMask * 1.15, 0.0, 1.0));
          alpha = clamp(max(alpha, foamMask), 0.0, 0.90);
        }

        // Natural under-chassis ambient occlusion so runoff & foam pooling beneath the dark belly stay grounded in shadow!
        float underCarX = 1.0 - smoothstep(0.62, 1.18, abs(p.x));
        float underCarZ = 1.0 - smoothstep(1.55, 2.25, abs(p.y));
        float underCarAO = mix(1.0, 0.38, underCarX * underCarZ);
        col *= underCarAO;

        gl_FragColor = vec4(col, alpha * edgeFade);
      }
    `,
  });
}

/**
 * Generates corrugated dark industrial ceiling metal deck texture (matches Image 2 black ribbed ceiling!).
 */
function createCorrugatedCeilingTexture() {
  const w = 256;
  const h = 64;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  for (let x = 0; x < w; x += 16) {
    const g = ctx.createLinearGradient(x, 0, x + 16, 0);
    g.addColorStop(0, '#0a0c0f');
    g.addColorStop(0.25, '#1f2329');
    g.addColorStop(0.5, '#13161b');
    g.addColorStop(0.8, '#232830');
    g.addColorStop(1, '#0a0c0f');
    ctx.fillStyle = g;
    ctx.fillRect(x, 0, 16, h);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(14, 10);
  return tex;
}

/**
 * Generates the glowing green Chinese "安全出口" (Emergency Exit) wall sign from Image 2!
 */
function createExitSignTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 96;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#0d5e30';
  ctx.fillRect(0, 0, 256, 96);
  ctx.strokeStyle = '#d8ffe4';
  ctx.lineWidth = 6;
  ctx.strokeRect(5, 5, 246, 86);
  ctx.fillStyle = '#e8fff0';
  ctx.font = 'bold 42px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('安全出口', 128, 50);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createContactShadowTexture() {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, size, size);
  const g = ctx.createRadialGradient(size * 0.5, size * 0.5, size * 0.08, size * 0.5, size * 0.5, size * 0.48);
  g.addColorStop(0, 'rgba(3, 5, 8, 0.92)');
  g.addColorStop(0.55, 'rgba(4, 6, 10, 0.68)');
  g.addColorStop(0.84, 'rgba(5, 7, 11, 0.20)');
  g.addColorStop(1, 'rgba(5, 7, 11, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(c);
}

/**
 * Builds the iconic Image 2 Overhead `5 x 4` Backlit Softbox Ceiling Light Grid
 * + Perimeter White PVC Misting Pipe Ring + Side Linear Floodlights!
 */
function buildSoftboxCeilingFixture({
  y = 3.74,
  width = 4.6,
  length = 6.2,
  cols = 4,
  rows = 5,
  emissive = 1.48,
  withPipes = true,
} = {}) {
  const group = new THREE.Group();

  // Soft luminous backlit stretched-membrane diffuser panel (controlled HDR -> ZERO overexposed washout!)
  const panelMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(emissive * 0.96, emissive * 0.99, emissive * 1.04),
    toneMapped: true,
  });
  const panel = new THREE.Mesh(new THREE.PlaneGeometry(width, length), panelMat);
  panel.rotation.x = Math.PI * 0.5;
  panel.position.y = y;
  group.add(panel);

  // Crisp matte-black steel grid mullions dividing the softbox into 4x5 = 20 clean studio skylight panes!
  const mullionMat = new THREE.MeshStandardMaterial({
    color: '#12151a',
    roughness: 0.52,
    metalness: 0.72,
  });

  // Outer perimeter steel box frame
  const fThick = 0.09;
  const fH = 0.14;
  const outerBars = [
    [width + fThick * 2, fH, fThick, 0, y - 0.02, -length * 0.5],
    [width + fThick * 2, fH, fThick, 0, y - 0.02,  length * 0.5],
    [fThick, fH, length, -width * 0.5, y - 0.02, 0],
    [fThick, fH, length,  width * 0.5, y - 0.02, 0],
  ];
  for (const [bw, bh, bd, bx, by, bz] of outerBars) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), mullionMat);
    m.position.set(bx, by, bz);
    group.add(m);
  }

  // Interior longitudinal & transverse grid dividers
  for (let c = 1; c < cols; c++) {
    const x = -width * 0.5 + (c / cols) * width;
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.06, length), mullionMat);
    bar.position.set(x, y - 0.02, 0);
    group.add(bar);
  }
  for (let r = 1; r < rows; r++) {
    const z = -length * 0.5 + (r / rows) * length;
    const bar = new THREE.Mesh(new THREE.BoxGeometry(width, 0.06, 0.045), mullionMat);
    bar.position.set(0, y - 0.02, z);
    group.add(bar);
  }

  if (withPipes) {
    // White perimeter PVC overhead misting / water manifold pipe wrapping around the skylight (Image 2 signature!)
    const pvcMat = new THREE.MeshStandardMaterial({ color: '#d8dce2', roughness: 0.36, metalness: 0.08 });
    const pw = width * 0.5 + 0.55;
    const pl = length * 0.5 + 0.52;
    const py = y - 0.14;
    const pipePts = [
      new THREE.Vector3(-pw, py, -pl),
      new THREE.Vector3( pw, py, -pl),
      new THREE.Vector3( pw, py,  pl),
      new THREE.Vector3(-pw, py,  pl),
    ];
    for (let i = 0; i < 4; i++) {
      const a = pipePts[i];
      const b = pipePts[(i + 1) % 4];
      const len = a.distanceTo(b);
      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, len, 12), pvcMat);
      cyl.position.copy(a).add(b).multiplyScalar(0.5);
      if (Math.abs(a.x - b.x) > 0.1) cyl.rotation.z = Math.PI * 0.5;
      else cyl.rotation.x = Math.PI * 0.5;
      group.add(cyl);

      // Corner elbow joint
      const elbow = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 10), pvcMat);
      elbow.position.copy(a);
      group.add(elbow);
    }

    // Angled side linear LED floodlight bars mounted along left & right edges of the skylight (Image 2!)
    const floodHousingMat = new THREE.MeshStandardMaterial({ color: '#2b3038', roughness: 0.45, metalness: 0.72 });
    const floodLedMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.65, 1.75), toneMapped: false });
    for (const sx of [-1, 1]) {
      for (const fz of [-2.0, 0.0, 2.0]) {
        const fg = new THREE.Group();
        fg.add(new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.05, 0.72), floodHousingMat));
        const face = new THREE.Mesh(new THREE.PlaneGeometry(0.08, 0.66), floodLedMat);
        face.rotation.x = Math.PI * 0.5;
        face.position.y = -0.027;
        fg.add(face);
        fg.position.set(sx * (width * 0.5 + 0.30), y - 0.12, fz);
        fg.rotation.z = sx * 0.42; // Angled inward toward car flanks!
        group.add(fg);
      }
    }
  }

  return group;
}

/**
 * Builds the Image 2 Back Wall Giant Frosted Backlit Glass Mullion Door (`黑框磨砂玻璃大门`).
 */
function buildFrostedGlassBayDoor(width = 7.4, height = 3.55) {
  const group = new THREE.Group();

  // Softly backlit milky frosted glass sheet
  const frostedMat = new THREE.MeshStandardMaterial({
    color: '#d4dadf',
    emissive: '#aeb8c2',
    emissiveIntensity: 0.48,
    roughness: 0.62,
    metalness: 0.04,
  });
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(width, height), frostedMat);
  glass.position.y = height * 0.5;
  group.add(glass);

  // Crisp matte-black industrial steel mullion grid (12 vertical bays x 3 horizontal rows, thick center split!)
  const steelMat = new THREE.MeshStandardMaterial({
    color: '#111418',
    roughness: 0.48,
    metalness: 0.72,
  });

  // Top & bottom frames
  const topBar = new THREE.Mesh(new THREE.BoxGeometry(width + 0.16, 0.12, 0.12), steelMat);
  topBar.position.set(0, height, 0.04);
  group.add(topBar);

  const cols = 12;
  for (let i = 0; i <= cols; i++) {
    const x = -width * 0.5 + (i / cols) * width;
    const isCenter = i === cols / 2;
    const isEdge = i === 0 || i === cols;
    const wBar = isCenter ? 0.14 : isEdge ? 0.11 : 0.042;
    const post = new THREE.Mesh(new THREE.BoxGeometry(wBar, height, 0.08), steelMat);
    post.position.set(x, height * 0.5, 0.03);
    group.add(post);
  }

  // Horizontal muntin rails
  for (const ry of [0.06, height * 0.34, height * 0.68]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(width, 0.042, 0.07), steelMat);
    rail.position.set(0, ry, 0.03);
    group.add(rail);
  }

  return group;
}

/**
 * Builds the iconic Image 2 Wall-Mounted Yellow-and-Black Multi-Hose Reel Box (`黄黑洗车卷管器`)
 * with hanging red, blue, yellow & black hoses and spray guns!
 */
function buildWallHoseReelBox(sideSign = 1) {
  const group = new THREE.Group();

  const yellowMat = new THREE.MeshStandardMaterial({ color: '#dfa61e', roughness: 0.36, metalness: 0.25 });
  const darkMat = new THREE.MeshStandardMaterial({ color: '#171a20', roughness: 0.52, metalness: 0.55 });
  const steelMat = new THREE.MeshStandardMaterial({ color: '#b4bcc6', roughness: 0.26, metalness: 0.90 });

  // Main angled yellow perforated steel housing + black hexagonal end caps
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.42, 1.38), yellowMat);
  body.rotation.z = sideSign * 0.22;
  body.castShadow = true;
  group.add(body);

  for (const ez of [-0.71, 0.71]) {
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.06, 6), darkMat);
    cap.rotation.x = Math.PI * 0.5;
    cap.position.z = ez;
    group.add(cap);
  }

  // Ventilation slots along front yellow face
  for (let i = -5; i <= 5; i++) {
    const slot = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.14, 0.042), darkMat);
    slot.position.set(-sideSign * 0.23, 0.02, i * 0.11);
    group.add(slot);
  }

  // 4 colorful hanging pneumatic/water hoses (red, blue, yellow, black) with metallic guns at bottom!
  const hoseColors = ['#c92a2a', '#2463c9', '#d99e18', '#1c2026'];
  hoseColors.forEach((hex, idx) => {
    const zOff = -0.45 + idx * 0.30;
    const hMat = new THREE.MeshStandardMaterial({ color: hex, roughness: 0.55, metalness: 0.08 });
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-sideSign * 0.05, -0.18, zOff),
      new THREE.Vector3(-sideSign * 0.09, -0.78, zOff + (idx % 2 === 0 ? 0.04 : -0.04)),
      new THREE.Vector3(-sideSign * 0.05, -1.32, zOff),
    ]);
    group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 12, 0.014, 8, false), hMat));

    // Hanging nozzle / blow gun tip
    const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.012, 0.14, 8), steelMat);
    tip.position.set(-sideSign * 0.05, -1.38, zOff);
    group.add(tip);
  });

  return group;
}

/**
 * Builds Image 2 Left-Side Wash Buckets (white & blue 20L detailing buckets with metal bail handles).
 */
function buildWashBuckets() {
  const group = new THREE.Group();
  const whiteMat = new THREE.MeshStandardMaterial({ color: '#e6eaef', roughness: 0.38, metalness: 0.04 });
  const blueMat = new THREE.MeshStandardMaterial({ color: '#1b50a8', roughness: 0.38, metalness: 0.06 });
  const steelMat = new THREE.MeshStandardMaterial({ color: '#c4ccd6', roughness: 0.25, metalness: 0.9 });

  const specs = [
    { pos: [0, 0, 0], mat: whiteMat, s: 1.0 },
    { pos: [0.46, 0, 0.14], mat: whiteMat, s: 0.96 },
    { pos: [0.22, 0, -0.32], mat: blueMat, s: 0.98 },
  ];
  for (const sp of specs) {
    const b = new THREE.Group();
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.14, 0.38, 20), sp.mat);
    cyl.position.y = 0.19;
    cyl.castShadow = true;
    b.add(cyl);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.172, 0.012, 8, 20), sp.mat);
    rim.rotation.x = Math.PI * 0.5;
    rim.position.y = 0.375;
    b.add(rim);
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.175, 0.004, 6, 16, Math.PI), steelMat);
    handle.position.y = 0.36;
    handle.rotation.x = 0.65;
    b.add(handle);
    b.position.set(...sp.pos);
    b.scale.setScalar(sp.s);
    group.add(b);
  }
  return group;
}

/**
 * Builds Image 2 Left-Wall Black-Steel Glass Workshop Partition + Wall-Mounted White Pressure Washer Box!
 */
function buildLeftGlassPartition() {
  const group = new THREE.Group();
  const steelMat = new THREE.MeshStandardMaterial({ color: '#14171d', roughness: 0.5, metalness: 0.72 });
  const darkGlassMat = new THREE.MeshPhysicalMaterial({
    color: '#11161d',
    roughness: 0.08,
    metalness: 0.1,
    transparent: true,
    opacity: 0.78,
    clearcoat: 1.0,
  });

  const W = 7.4;
  const H = 3.55;
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(W, H), darkGlassMat);
  pane.position.y = H * 0.5;
  group.add(pane);

  for (let i = 0; i <= 8; i++) {
    const x = -W * 0.5 + (i / 8) * W;
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.055, H, 0.07), steelMat);
    post.position.set(x, H * 0.5, 0.02);
    group.add(post);
  }
  for (const y of [0.05, 1.15, 2.35, H]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(W, 0.055, 0.07), steelMat);
    rail.position.set(0, y, 0.02);
    group.add(rail);
  }
  return group;
}

/**
 * Loads a PolyHaven GLTF prop normalized cleanly to min.y = 0.
 */
async function loadGltfProp(loader, path, targetHeight = null) {
  try {
    const gltf = await loader.loadAsync(path);
    const root = gltf.scene;
    root.traverse((o) => {
      if (o.isMesh) {
        o.castShadow = true;
        o.receiveShadow = true;
      }
    });
    const box = new THREE.Box3().setFromObject(root);
    const size = new THREE.Vector3();
    box.getSize(size);
    if (targetHeight && size.y > 0.001) {
      root.scale.setScalar(targetHeight / size.y);
      root.updateMatrixWorld(true);
    }
    const box2 = new THREE.Box3().setFromObject(root);
    const center = new THREE.Vector3();
    box2.getCenter(center);
    const wrapper = new THREE.Group();
    root.position.set(-center.x, -box2.min.y, -center.z);
    wrapper.add(root);
    return wrapper;
  } catch {
    return null;
  }
}

/**
 * Builds the Hybrid HDR Studio Environment Map matching Image 2:
 *   - Real photographic workshop HDRI (`autoshop_1k.hdr`) for authentic ambient color bounce
 *   - Crisp overhead `4 x 5` Backlit Skylight Softbox Grid directly above the car!
 *   - Soft backlit frosted glass bay door glow behind the car!
 */
function buildImage2StudioEnvMap(renderer, hdrTex) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();

  if (hdrTex) {
    const skyGeo = new THREE.SphereGeometry(28, 32, 24);
    const skyMat = new THREE.MeshBasicMaterial({
      map: hdrTex,
      side: THREE.BackSide,
      color: new THREE.Color(0.38, 0.40, 0.44),
      toneMapped: false,
    });
    envScene.add(new THREE.Mesh(skyGeo, skyMat));
  } else {
    envScene.background = new THREE.Color('#14171d');
  }

  // Dark corrugated ceiling cap
  const ceilCap = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 16),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0.02, 0.024, 0.03) })
  );
  ceilCap.rotation.x = Math.PI * 0.5;
  ceilCap.position.y = 3.92;
  envScene.add(ceilCap);

  // Crisp HDR 4x5 backlit studio skylight softbox (produces clean automotive studio panel reflections!)
  const envSoftbox = buildSoftboxCeilingFixture({
    y: 3.64,
    width: 4.5,
    length: 6.0,
    cols: 4,
    rows: 5,
    emissive: 3.8,
    withPipes: false,
  });
  envScene.add(envSoftbox);

  // Backlit frosted glass bay door reflection panel on -Z wall
  const backGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(7.2, 3.4),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(1.45, 1.50, 1.58), toneMapped: false })
  );
  backGlow.position.set(0, 1.75, -6.5);
  envScene.add(backGlow);

  // Side linear floodlight reflection strips for crisp car shoulder line highlights
  const stripMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.1, 2.15, 2.25), toneMapped: false });
  for (const sx of [-4.2, 4.2]) {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.22, 6.2), stripMat);
    strip.position.set(sx, 2.85, 0);
    envScene.add(strip);
  }

  const cubeRT = new THREE.WebGLCubeRenderTarget(512, {
    type: THREE.HalfFloatType,
    generateMipmaps: true,
    minFilter: THREE.LinearMipmapLinearFilter,
  });
  const cubeCam = new THREE.CubeCamera(0.1, 60, cubeRT);
  cubeCam.position.set(0, 1.0, 0);
  cubeCam.update(renderer, envScene);

  const envRT = pmrem.fromCubemap(cubeRT.texture);
  cubeRT.dispose();
  pmrem.dispose();
  return envRT;
}

/**
 * Builds the 1:1 Chinese Pro Auto Detailing Wash Bay matching Image 2:
 *   - Interlocking grey drainage grid floor + bright safety-yellow bay outline frames
 *   - Overhead black corrugated ceiling + huge `4x5` backlit softbox skylight + white PVC mist pipe ring
 *   - Back wall tall black-mullion frosted backlit glass bay doors
 *   - Left wall glass partition, stainless detailing table, white/blue wash buckets, wall pressure washer pump
 *   - Right wall smooth cool-gray architectural panels, service door + glowing green "安全出口" sign & tool board
 *   - Dual elevated yellow-black multi-hose reel boxes on left & right walls with colorful hanging hoses
 */
export async function createDetailingStudio(scene, renderer, onStatus = () => {}) {
  const studioGroup = new THREE.Group();
  studioGroup.name = 'ProChineseWashBay_Image2';

  const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const texLoader = new THREE.TextureLoader();
  const gltfLoader = new GLTFLoader();
  const rgbeLoader = new RGBELoader();

  // 1. Load HDRI & synthesize crisp 4x5 Softbox PMREM reflection map
  onStatus(24, '正在构建 5×4 软膜顶灯与实拍 HDRI 光照...');
  let hdrTex = null;
  try {
    hdrTex = await rgbeLoader.loadAsync('./hdri/autoshop_1k.hdr');
    hdrTex.mapping = THREE.EquirectangularReflectionMapping;
  } catch {
    // Fallback gracefully
  }
  const envRT = buildImage2StudioEnvMap(renderer, hdrTex);
  if (hdrTex) hdrTex.dispose();

  scene.environment = envRT.texture;
  scene.background = new THREE.Color('#0c0e12');
  scene.fog = new THREE.Fog('#161920', 15, 32);

  // 2. Interlocking Drainage Grid Floor + Safety-Yellow Bay Border Stripes (Image 2 Signature!)
  onStatus(40, '正在铺设拼装格栅排水地板与黄色洗车工位线...');
  const gridTex = createInterlockingGridFloorTextures();

  const floorMat = new THREE.MeshStandardMaterial({
    map: gridTex.greyMap,
    bumpMap: gridTex.greyBump,
    bumpScale: 0.032,
    roughness: 0.44,
    metalness: 0.14,
    envMapIntensity: 0.72,
  });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(14.0, 16.0), floorMat);
  floor.rotation.x = -Math.PI * 0.5;
  floor.receiveShadow = true;
  studioGroup.add(floor);

  // Safety-Yellow Interlocking Bay Border Frames (Hero bay around our car + foreground/rear bay accents like Image 2!)
  const makeYellowBorderRect = (cx, cz, innerW, innerL, bandW = 0.34) => {
    const g = new THREE.Group();
    const bars = [
      [innerW + bandW * 2, bandW, cx, cz - innerL * 0.5 - bandW * 0.5, (innerW + bandW * 2) / 1.15, bandW / 1.15],
      [innerW + bandW * 2, bandW, cx, cz + innerL * 0.5 + bandW * 0.5, (innerW + bandW * 2) / 1.15, bandW / 1.15],
      [bandW, innerL, cx - innerW * 0.5 - bandW * 0.5, cz, bandW / 1.15, innerL / 1.15],
      [bandW, innerL, cx + innerW * 0.5 + bandW * 0.5, cz, bandW / 1.15, innerL / 1.15],
    ];
    for (const [w, l, bx, bz, rx, ry] of bars) {
      const mTex = gridTex.yellowMap.clone();
      mTex.needsUpdate = true;
      mTex.repeat.set(Math.max(0.3, rx), Math.max(0.3, ry));
      const bTex = gridTex.yellowBump.clone();
      bTex.needsUpdate = true;
      bTex.repeat.set(Math.max(0.3, rx), Math.max(0.3, ry));
      const mat = new THREE.MeshStandardMaterial({
        map: mTex,
        bumpMap: bTex,
        bumpScale: 0.03,
        roughness: 0.40,
        metalness: 0.10,
        envMapIntensity: 0.65,
      });
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, l), mat);
      mesh.rotation.x = -Math.PI * 0.5;
      mesh.position.set(bx, 0.004, bz);
      mesh.receiveShadow = true;
      g.add(mesh);
    }
    return g;
  };

  // Hero car wash bay yellow frame surrounding our car (2.9m x 5.8m)
  studioGroup.add(makeYellowBorderRect(0, 0, 2.95, 5.75, 0.36));
  // Front/Rear secondary bay accent borders for Image 2 multi-bay depth
  studioGroup.add(makeYellowBorderRect(0, -6.9, 2.95, 3.2, 0.34));
  studioGroup.add(makeYellowBorderRect(0, 6.9, 2.95, 3.2, 0.34));

  // Soft grounded contact shadow right beneath car tires/chassis
  const contactShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(2.75, 5.65),
    new THREE.MeshBasicMaterial({
      map: createContactShadowTexture(),
      transparent: true,
      depthWrite: false,
      opacity: 0.90,
    })
  );
  contactShadow.rotation.x = -Math.PI * 0.5;
  contactShadow.position.y = 0.0055;
  studioGroup.add(contactShadow);

  // Lived-in Wash-Bay Floor Grime, Tire Entry Tracks, Real Mud Splatters, Fallen Foam Suds & Damp Runoff Puddles!
  const floorMudTex = texLoader.load('./textures/mud_diff.jpg');
  floorMudTex.colorSpace = THREE.SRGBColorSpace;
  floorMudTex.wrapS = floorMudTex.wrapT = THREE.RepeatWrapping;
  floorMudTex.anisotropy = maxAniso;

  const bayGrimeMat = createBayFloorGrimeMaterial(floorMudTex);
  const bayGrimeMesh = new THREE.Mesh(new THREE.PlaneGeometry(8.8, 12.6), bayGrimeMat);
  bayGrimeMesh.rotation.x = -Math.PI * 0.5;
  bayGrimeMesh.position.y = 0.0075;
  studioGroup.add(bayGrimeMesh);

  // 3. Wash Bay Room Enclosure (Room W=9.8m, D=13.8m, H=4.15m — authentic single-bay pro shop proportions!)
  const roomW = 9.8;
  const roomD = 13.8;
  const roomH = 4.15;

  const smoothWallDiff = texLoader.load('./textures/smooth_wall_diff.jpg');
  smoothWallDiff.colorSpace = THREE.SRGBColorSpace;
  smoothWallDiff.wrapS = smoothWallDiff.wrapT = THREE.RepeatWrapping;
  smoothWallDiff.repeat.set(3, 1.5);
  smoothWallDiff.anisotropy = maxAniso;

  const wallMat = new THREE.MeshStandardMaterial({
    map: smoothWallDiff,
    color: new THREE.Color('#8e939a'),
    roughness: 0.78,
    metalness: 0.05,
    envMapIntensity: 0.35,
  });
  const darkMetalMat = new THREE.MeshStandardMaterial({ color: '#15181e', roughness: 0.48, metalness: 0.72 });

  // Right Wall (+X): Clean architectural cool-gray panels + flush service door + green "安全出口" sign + tool rack!
  const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(roomD, roomH), wallMat);
  rightWall.rotation.y = -Math.PI * 0.5;
  rightWall.position.set(roomW * 0.5, roomH * 0.5, 0);
  rightWall.receiveShadow = true;
  studioGroup.add(rightWall);

  // Flush gray workshop door on right wall + green illuminated "安全出口" sign above it (Image 2 right wall!)
  const serviceDoor = new THREE.Mesh(
    new THREE.BoxGeometry(0.06, 2.25, 1.05),
    new THREE.MeshStandardMaterial({ color: '#7d8289', roughness: 0.65, metalness: 0.12 })
  );
  serviceDoor.position.set(roomW * 0.5 - 0.03, 1.125, 1.65);
  studioGroup.add(serviceDoor);

  const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.04, 2.32, 1.14), darkMetalMat);
  doorFrame.position.set(roomW * 0.5 - 0.015, 1.16, 1.65);
  studioGroup.add(doorFrame);

  const exitSign = new THREE.Mesh(
    new THREE.BoxGeometry(0.05, 0.18, 0.48),
    new THREE.MeshBasicMaterial({ map: createExitSignTexture() })
  );
  exitSign.position.set(roomW * 0.5 - 0.05, 2.48, 1.65);
  studioGroup.add(exitSign);

  // Wall-mounted control box & tool rack on right-rear wall (Image 2)
  const ctrlBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.52, 0.42),
    new THREE.MeshStandardMaterial({ color: '#1c7d63', roughness: 0.42, metalness: 0.25 })
  );
  ctrlBox.position.set(roomW * 0.5 - 0.10, 1.68, -2.65);
  studioGroup.add(ctrlBox);

  // Left Wall (-X): Concrete backing + Industrial Black-Steel Glass Partition + Wall-Mounted White Washer Unit!
  const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(roomD, roomH), wallMat);
  leftWall.rotation.y = Math.PI * 0.5;
  leftWall.position.set(-roomW * 0.5, roomH * 0.5, 0);
  leftWall.receiveShadow = true;
  studioGroup.add(leftWall);

  const leftGlass = buildLeftGlassPartition();
  leftGlass.rotation.y = Math.PI * 0.5;
  leftGlass.position.set(-roomW * 0.5 + 0.08, 0, -0.4);
  studioGroup.add(leftGlass);

  // White wall-mounted pro pressure washer pump box + PVC riser pipe on left-rear wall (Image 2 left back corner!)
  const pumpGroup = new THREE.Group();
  const pumpBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.30, 0.56, 0.46),
    new THREE.MeshStandardMaterial({ color: '#d6dce3', roughness: 0.42, metalness: 0.12 })
  );
  pumpGroup.add(pumpBox);
  const pumpPanel = new THREE.Mesh(
    new THREE.BoxGeometry(0.02, 0.14, 0.34),
    new THREE.MeshStandardMaterial({ color: '#1b2430', roughness: 0.48, metalness: 0.45 })
  );
  pumpPanel.position.set(0.155, 0.08, 0);
  pumpGroup.add(pumpPanel);
  const pumpGauge = new THREE.Mesh(
    new THREE.CylinderGeometry(0.036, 0.036, 0.025, 14),
    new THREE.MeshStandardMaterial({ color: '#d4a644', roughness: 0.3, metalness: 0.85 })
  );
  pumpGauge.rotation.z = Math.PI * 0.5;
  pumpGauge.position.set(0.155, -0.10, -0.09);
  pumpGroup.add(pumpGauge);
  const pumpRiser = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.032, 2.05, 10),
    new THREE.MeshStandardMaterial({ color: '#cfd5dc', roughness: 0.40, metalness: 0.08 })
  );
  pumpRiser.position.set(-0.04, 1.25, -0.12);
  pumpGroup.add(pumpRiser);
  pumpGroup.position.set(-roomW * 0.5 + 0.18, 1.72, -4.85);
  studioGroup.add(pumpGroup);

  // Back Wall (-Z) & Front Wall (+Z): Iconic Giant Backlit Frosted Glass Industrial Mullion Bay Doors (Image 2!)
  const backWall = new THREE.Mesh(new THREE.PlaneGeometry(roomW, roomH), wallMat);
  backWall.position.set(0, roomH * 0.5, -roomD * 0.5);
  studioGroup.add(backWall);

  const backDoor = buildFrostedGlassBayDoor(7.4, 3.45);
  backDoor.position.set(0, 0, -roomD * 0.5 + 0.06);
  studioGroup.add(backDoor);

  const frontWall = new THREE.Mesh(new THREE.PlaneGeometry(roomW, roomH), wallMat);
  frontWall.rotation.y = Math.PI;
  frontWall.position.set(0, roomH * 0.5, roomD * 0.5);
  studioGroup.add(frontWall);

  const frontDoor = buildFrostedGlassBayDoor(7.4, 3.45);
  frontDoor.rotation.y = Math.PI;
  frontDoor.position.set(0, 0, roomD * 0.5 - 0.06);
  studioGroup.add(frontDoor);

  // 4. Overhead Black Corrugated Steel Roof + Giant `4x5` Backlit Softbox Skylight + White PVC Mist Pipe Ring!
  const ceilMat = new THREE.MeshStandardMaterial({
    map: createCorrugatedCeilingTexture(),
    roughness: 0.65,
    metalness: 0.58,
  });
  const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(roomW + 0.6, roomD + 0.6), ceilMat);
  ceiling.rotation.x = Math.PI * 0.5;
  ceiling.position.y = 4.02;
  studioGroup.add(ceiling);

  studioGroup.add(
    buildSoftboxCeilingFixture({
      y: 3.74,
      width: 4.6,
      length: 6.2,
      cols: 4,
      rows: 5,
      emissive: 1.38, // Clean crisp luminous white panes — ZERO harsh ceiling bloom blowout behind HUD!
      withPipes: true,
    })
  );

  // 5. Dual Overhead Yellow-Black Multi-Hose Reel Cabinets mounted high on Left & Right Walls (Image 2 signature!)
  const hoseReelLeft = buildWallHoseReelBox(-1);
  hoseReelLeft.position.set(-roomW * 0.5 + 0.34, 2.88, -1.65);
  studioGroup.add(hoseReelLeft);

  const hoseReelRight = buildWallHoseReelBox(1);
  hoseReelRight.position.set(roomW * 0.5 - 0.34, 2.88, -1.65);
  studioGroup.add(hoseReelRight);

  // White & blue detailing wash buckets along the left wall (Image 2!)
  const buckets = buildWashBuckets();
  buckets.position.set(-roomW * 0.5 + 0.62, 0, -2.55);
  studioGroup.add(buckets);

  // 6. Load Real PolyHaven 3D Detailing Shelves, Tool Cart & Bottles Along Left/Back Workshop Edges
  onStatus(55, '正在布置洗车工位卷管器、水桶与精洗药剂架...');
  const [shelfModel, toolCartModel, bottleA, bottleB, bottle5L, canLeather, canLube] =
    await Promise.all([
      loadGltfProp(gltfLoader, './models/steel_frame_shelves_01/steel_frame_shelves_01_1k.gltf', 1.48),
      loadGltfProp(gltfLoader, './models/tool_cart/tool_cart_1k.gltf', 0.88),
      loadGltfProp(gltfLoader, './models/all_purpose_cleaner/all_purpose_cleaner_1k.gltf', 0.26),
      loadGltfProp(gltfLoader, './models/multi_cleaner_bottle/multi_cleaner_bottle_1k.gltf', 0.25),
      loadGltfProp(gltfLoader, './models/multi_cleaner_5_litre/multi_cleaner_5_litre_1k.gltf', 0.32),
      loadGltfProp(gltfLoader, './models/leather_cleaner_can/leather_cleaner_can_1k.gltf', 0.20),
      loadGltfProp(gltfLoader, './models/lubricant_spray/lubricant_spray_1k.gltf', 0.23),
    ]);

  const bottleTemplates = [bottleA, bottleB, bottle5L, canLeather, canLube].filter(Boolean);

  if (shelfModel) {
    const placeShelf = (pos, rotY) => {
      const grp = new THREE.Group();
      const s = shelfModel.clone(true);
      grp.add(s);
      const sBox = new THREE.Box3().setFromObject(s);
      const sSize = new THREE.Vector3();
      sBox.getSize(sSize);
      const levels = [0.06, 0.46, 0.88, 1.24];
      let seed = Math.round(Math.abs(pos[0] * 19 + pos[2] * 37)) + 5;
      const rand = () => {
        seed = (seed * 16807) % 2147483647;
        return (seed - 1) / 2147483646;
      };
      for (const yl of levels) {
        for (let i = 0; i < 5; i++) {
          if (!bottleTemplates.length) break;
          const b = bottleTemplates[Math.floor(rand() * bottleTemplates.length)].clone(true);
          b.position.set((-0.38 + (i / 4) * 0.76) * sSize.x, yl, (rand() - 0.5) * 0.12);
          b.rotation.y = (rand() - 0.5) * 0.6;
          grp.add(b);
        }
      }
      grp.position.set(...pos);
      grp.rotation.y = rotY;
      studioGroup.add(grp);
    };
    placeShelf([-roomW * 0.5 + 0.42, 0, -3.75], Math.PI * 0.5);
    placeShelf([-roomW * 0.5 + 0.42, 0,  1.10], Math.PI * 0.5);
  }

  if (toolCartModel) {
    const cart = toolCartModel.clone(true);
    cart.position.set(roomW * 0.5 - 0.82, 0, -4.45);
    cart.rotation.y = -0.35;
    studioGroup.add(cart);
  }

  // 7. Calibrated Overhead Softbox + Frosted Backlight Lighting Rig
  const hemiLight = new THREE.HemisphereLight('#eef4fc', '#2b3038', 0.62);
  studioGroup.add(hemiLight);

  // Soft overhead skylight key light casting crisp grounded car shadow onto the drainage grid!
  const keyLight = new THREE.DirectionalLight('#f8fbff', 1.55);
  keyLight.position.set(1.8, 6.2, 2.4);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(2048, 2048);
  keyLight.shadow.camera.near = 1.0;
  keyLight.shadow.camera.far = 16.0;
  const d = 4.5;
  keyLight.shadow.camera.left = -d;
  keyLight.shadow.camera.right = d;
  keyLight.shadow.camera.top = d;
  keyLight.shadow.camera.bottom = -d;
  keyLight.shadow.bias = -0.0004;
  keyLight.shadow.normalBias = 0.02;
  studioGroup.add(keyLight);

  // Soft cool-white backlight from the giant frosted glass bay doors behind the car!
  const backDoorLight = new THREE.DirectionalLight('#dce6f5', 0.72);
  backDoorLight.position.set(-2.5, 2.8, -5.8);
  studioGroup.add(backDoorLight);

  // Side fill from angled linear wash-bay floodlights
  const sideFill = new THREE.DirectionalLight('#e4eefc', 0.52);
  sideFill.position.set(4.2, 2.4, 3.2);
  studioGroup.add(sideFill);

  const cabinLight = new THREE.PointLight('#f8f6f2', 0.32, 5.5, 1.2);
  cabinLight.position.set(0, 2.38, 0.05);
  studioGroup.add(cabinLight);

  scene.add(studioGroup);

  return {
    studioGroup,
    envRT,
    bayGrimeMat,
    cabinLight,
    setWetBayIntensity(v) {
      bayGrimeMat.uniforms.uWetAmount.value = THREE.MathUtils.clamp(v, 0.15, 1.0);
    },
    setWashStageState(stageIndex, progress = 0, isCompleted = false) {
      const u = bayGrimeMat.uniforms;
      if (isCompleted) {
        u.uMudAmount.value = 0.08;
        u.uFoamAmount.value = 0.0;
        u.uWetAmount.value = 0.42;
        u.uRinseSpread.value = 0.2;
      } else if (stageIndex === 0) {
        // Muddy car arrival -> rinsing blasts muddy water slightly wider across floor grates!
        u.uMudAmount.value = 0.95;
        u.uFoamAmount.value = 0.0;
        u.uWetAmount.value = 0.45 + progress * 0.45;
        u.uRinseSpread.value = progress;
      } else if (stageIndex === 1) {
        // Snow foam spraying -> muddy runoff fades, fresh creamy foam suds accumulate on floor!
        u.uMudAmount.value = 0.36 * (1.0 - progress * 0.45);
        u.uFoamAmount.value = 0.18 + progress * 0.72;
        u.uWetAmount.value = 0.65;
        u.uRinseSpread.value = 0.55;
      } else if (stageIndex === 2) {
        // Mitt scrubbing -> rich bubbly snow foam suds pooled around the car flanks!
        u.uMudAmount.value = 0.18;
        u.uFoamAmount.value = 0.92;
        u.uWetAmount.value = 0.72;
        u.uRinseSpread.value = 0.65;
      } else if (stageIndex === 3) {
        // High-pressure final rinse -> suds wash away into dark wet floor puddles!
        u.uMudAmount.value = 0.12 * (1.0 - progress * 0.5);
        u.uFoamAmount.value = Math.max(0.08, 0.85 * (1.0 - progress * 0.82));
        u.uWetAmount.value = 0.95;
        u.uRinseSpread.value = 0.85;
      } else if (stageIndex === 4) {
        // Towel drying -> damp glistening dark floor puddles remain
        u.uMudAmount.value = 0.08;
        u.uFoamAmount.value = 0.06;
        u.uWetAmount.value = 0.72;
        u.uRinseSpread.value = 0.45;
      } else {
        // Wax polish, tire dressing, interior vacuum -> subtle post-wash damp stains & lived-in tire tracks
        u.uMudAmount.value = 0.07;
        u.uFoamAmount.value = 0.0;
        u.uWetAmount.value = 0.45;
        u.uRinseSpread.value = 0.25;
      }
    },
    update(time) {
      bayGrimeMat.uniforms.uTime.value = time;
    },
    dispose() {
      envRT.dispose();
      floorMudTex.dispose();
      bayGrimeMat.dispose();
    },
  };
}
