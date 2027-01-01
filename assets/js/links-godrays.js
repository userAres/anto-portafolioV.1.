(function () {
  'use strict';

  const canvas = document.getElementById('linksGodRays');
  if (!canvas) return;

  // Respeta ahorro de datos o dispositivos con muy pocos núcleos usando el degradado CSS de respaldo
  const conn = navigator.connection;
  if (conn?.saveData || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2)) {
    return;
  }

  const gl = canvas.getContext('webgl', {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: 'low-power'
  }) || canvas.getContext('experimental-webgl');

  if (!gl) return;

  // Parámetros GodRays adaptados 100 % a la paleta ANTO System (Cero rosa/morado)
  const CONFIG = {
    colors: ['#0b1e4b99', '#1d4ed8e6', '#dbeafecc', '#60a5fa'],
    colorBloom: '#2563eb',
    speed: 0.72,
    intensity: 0.76,
    density: 0.30,
    spotty: 0.28,
    midSize: 0.20,
    midIntensity: 0.36,
    bloom: 0.38,
    offsetY: -0.55
  };

  function parseHexRgba(hex) {
    const clean = hex.replace('#', '');
    const r = parseInt(clean.slice(0, 2), 16) / 255;
    const g = parseInt(clean.slice(2, 4), 16) / 255;
    const b = parseInt(clean.slice(4, 6), 16) / 255;
    const a = clean.length === 8 ? parseInt(clean.slice(6, 8), 16) / 255 : 1.0;
    return [r, g, b, a];
  }

  const VERT_SRC = `
    attribute vec2 a_pos;
    varying vec2 v_uv;
    void main() {
      v_uv = a_pos * 0.5 + 0.5;
      gl_Position = vec4(a_pos, 0.0, 1.0);
    }
  `;

  // Shader dual WebGL1: GodRays cobalto (modo oscuro) + HalftoneDots gooey hex (modo claro)
  // Cero dependencias, cero imágenes externas, CSP 'self'
  const FRAG_SRC = `
    precision mediump float;
    varying vec2 v_uv;

    uniform vec2 u_res;
    uniform vec2 u_mouse;
    uniform float u_time;
    uniform float u_intensity;
    uniform float u_density;
    uniform float u_spotty;
    uniform float u_midSize;
    uniform float u_midIntensity;
    uniform float u_bloom;
    uniform float u_offsetY;
    uniform float u_lightMode;
    uniform vec3 u_back;
    uniform vec3 u_bloomCol;
    uniform vec4 u_c0;
    uniform vec4 u_c1;
    uniform vec4 u_c2;
    uniform vec4 u_c3;

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
    }

    float hash1(float n) {
      return fract(sin(n) * 43758.5453123);
    }

    float noise1(float x) {
      float i = floor(x);
      float f = fract(x);
      float u = f * f * (3.0 - 2.0 * f);
      return mix(hash1(i), hash1(i + 1.0), u);
    }

    float noise2(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      vec2 u = f * f * (3.0 - 2.0 * f);
      return mix(
        mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
        mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
        u.y
      );
    }

    float fbm(vec2 p) {
      float v = 0.0;
      float a = 0.5;
      mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
      for (int i = 0; i < 3; i++) {
        v += a * noise2(p);
        p = rot * p * 2.02;
        a *= 0.5;
      }
      return v;
    }

    // Campo orgánico de luminancia para el HalftoneDots de modo claro (sin imágenes externas)
    float halftoneField(vec2 p, float t) {
      vec2 m = (u_mouse - 0.5) * 0.22;
      float wave1 = fbm(p * 1.45 + vec2(t * 0.14, -t * 0.11) + m);
      float wave2 = fbm(p * 2.2 - vec2(t * 0.09, t * 0.13));
      float d = length(p * vec2(0.88, 0.92) - vec2(0.0, -0.05));
      // Forma editorial suave con aire limpio cerca del centro superior (logo ANTO)
      float arch = smoothstep(0.18, 0.95, d) * 0.72 + (1.0 - smoothstep(0.35, 1.45, d)) * 0.28;
      float lum = (wave1 * 0.62 + wave2 * 0.38) * 0.88 + arch * 0.24;
      // Contraste calibrado (contrast = 0.4)
      return clamp((lum - 0.5) * 1.42 + 0.48, 0.0, 1.0);
    }

    // Celda hexagonal micro-fina + blending "gooey" y zona despejada real detrás del logo ANTO
    vec3 renderHalftone(vec2 fragCoord) {
      float cellPx = mix(5.2, 6.2, smoothstep(420.0, 1280.0, u_res.x));
      vec2 q = fragCoord / cellPx;
      float t = u_time * 0.50;

      // Retícula hexagonal real (dos sub-rejillas desplazadas media celda)
      vec2 r = vec2(1.0, 1.7320508);
      vec2 h = r * 0.5;
      vec2 a = mod(q, r) - h;
      vec2 b = mod(q - h, r) - h;
      vec2 gv = (dot(a, a) < dot(b, b)) ? a : b;
      vec2 cellCenter = (q - gv) * cellPx;

      // UV centrado para evaluar densidad orgánica en el centro de cada celda
      float minDim = min(u_res.x, u_res.y);
      vec2 centerP = (cellCenter - u_res * 0.5) / max(minDim, 1.0);
      float lum = halftoneField(centerP, t);

      // WebGL tiene origen abajo-izquierda: el logo ANTO vive en y ~ 0.82 (arriba)
      vec2 uvNorm = cellCenter / max(u_res, vec2(1.0));
      float aspect = u_res.x / max(u_res.y, 1.0);
      float logoDist = length(vec2((uvNorm.x - 0.5) * aspect * 1.15, (uvNorm.y - 0.82) * 1.65));
      float logoClear = smoothstep(0.11, 0.38, logoDist);
      float val = lum * logoClear;

      // Micro-punto de textura halftone editorial (delicado, sin parecer lunares)
      float dotR = pow(clamp(val, 0.0, 1.0), 1.16) * 0.49;
      float dMain = length(gv) - dotR;

      // Vecino más cercano para unión orgánica sutil ("gooey")
      vec2 dir = normalize(gv + vec2(0.0001));
      vec2 nCenter = cellCenter + dir * cellPx;
      vec2 nNorm = nCenter / max(u_res, vec2(1.0));
      float nLogoClear = smoothstep(0.11, 0.38, length(vec2((nNorm.x - 0.5) * aspect * 1.15, (nNorm.y - 0.82) * 1.65)));
      vec2 nP = (nCenter - u_res * 0.5) / max(minDim, 1.0);
      float nLum = halftoneField(nP, t) * nLogoClear;
      float nR = pow(clamp(nLum, 0.0, 1.0), 1.16) * 0.49;
      float dNeigh = length(gv - dir * 1.0) - nR;

      float k = 0.16;
      float hh = clamp(0.5 + 0.5 * (dNeigh - dMain) / k, 0.0, 1.0);
      float dGooey = mix(dNeigh, dMain, hh) - k * hh * (1.0 - hh);

      // Anti-aliasing suave calibrado para micro-trama sin moiré
      float aa = 1.25 / cellPx;
      float ink = 1.0 - smoothstep(-aa, aa, dGooey);

      // Paleta papel mineral #F2F4F8 + tinta carbón-cobalto ANTO
      vec3 paper = vec3(0.949, 0.957, 0.973);       // #F2F4F8 papel editorial
      vec3 inkCharcoal = vec3(0.135, 0.155, 0.195); // #222732 tinta editorial
      vec3 inkCobalt = vec3(0.145, 0.388, 0.922);   // #2563EB acento ANTO

      // Matiz cobalto en las crestas orgánicas del patrón
      float cobaltMix = smoothstep(0.45, 0.85, lum) * 0.80;
      vec3 frontCol = mix(inkCharcoal, inkCobalt, cobaltMix);

      // Granulado mínimo tipo papel fino + opacidad muy sutil para no competir con las tarjetas
      float g = hash(floor(fragCoord) + fract(u_time * 0.02)) - 0.5;
      float paperGrain = g * 0.008;
      vec3 col = mix(paper, frontCol, ink * 0.06);
      col += paperGrain;
      return clamp(col, 0.0, 1.0);
    }

    // Bandas angulares suaves para los haces de luz (modo oscuro)
    float rayField(float angle, float dist, float t, float freq, float phase) {
      float a = angle * freq;
      float n1 = noise2(vec2(a + phase, t * 0.28 + dist * 0.35));
      float n2 = noise1(a * 1.9 - t * 0.42 + phase * 1.7);
      float n3 = noise1(a * 0.6 + t * 0.19 - phase);
      float raw = n1 * 0.50 + n2 * 0.32 + n3 * 0.18;
      float sharpness = mix(1.4, 3.2, u_density);
      return pow(clamp(raw, 0.0, 1.0), sharpness);
    }

    void main() {
      if (u_lightMode > 0.5) {
        gl_FragColor = vec4(renderHalftone(gl_FragCoord.xy), 1.0);
        return;
      }

      float aspect = u_res.x / max(u_res.y, 1.0);
      vec2 p = v_uv - 0.5;
      p.x *= aspect;

      // Fuente de luz superior (offsetY = -0.55 => encima del borde superior iluminando hacia abajo)
      float mouseX = (u_mouse.x - 0.5) * 0.14 * aspect;
      vec2 origin = vec2(mouseX, -u_offsetY);
      vec2 d = p - origin;
      float dist = length(d);
      float angle = atan(d.x, -d.y); // 0 apunta directo hacia abajo

      // Atenuación radial y cono vertical natural hacia el footer
      float falloff = exp(-dist * mix(1.25, 0.92, u_intensity));
      float cone = smoothstep(2.15, 0.15, abs(angle));

      float t = u_time * 0.65;
      float fBase = mix(4.2, 11.5, u_density);

      // 4 capas de haces en la familia cromática ANTO (Navy -> Royal -> Ice -> Sky Cobalt)
      float r0 = rayField(angle, dist, t, fBase * 0.85, 0.4);
      float r1 = rayField(angle, dist, t * 1.12, fBase * 1.15, 2.7);
      float r2 = rayField(angle, dist, t * 0.90, fBase * 1.65, 5.1);
      float r3 = rayField(angle, dist, t * 1.24, fBase * 1.32, 8.3);

      // Efecto spotty (destellos orgánicos suaves a lo largo de los rayos)
      float spots = noise2(vec2(angle * 7.0 + t * 0.18, dist * 3.4 - t * 0.62));
      float spotMask = mix(1.0, smoothstep(0.18, 0.92, spots), u_spotty * 0.85);

      float rayGlow = falloff * cone * spotMask;

      // Núcleo medio radiante (midSize / midIntensity)
      float midHalo = exp(-pow(dist / max(u_midSize * 1.85, 0.08), 1.75)) * u_midIntensity * 1.15;
      // Halo bloom cobalto puro (#2563EB)
      float bloomHalo = exp(-dist * mix(2.5, 1.45, u_bloom)) * u_bloom * 0.85;

      // Composición en modo oscuro (#000000 + rayos cobalto de alto contraste)
      vec3 rays = vec3(0.0);
      rays += u_c0.rgb * u_c0.a * r0 * 1.35;
      rays += u_c1.rgb * u_c1.a * r1 * 1.18;
      rays += u_c2.rgb * u_c2.a * r2 * 0.46;
      rays += u_c3.rgb * u_c3.a * r3 * 0.72;
      rays *= rayGlow * u_intensity * 1.32;

      vec3 darkCol = u_back + rays;
      darkCol += u_bloomCol * bloomHalo * 0.78;
      darkCol += mix(u_c3.rgb, u_c2.rgb, 0.55) * midHalo * 0.62;

      // Sutil arco de apertura en el borde superior (fuente limpia sobre el logo ANTO)
      float topSource = exp(-dist * 7.5) * 0.36;
      darkCol += mix(u_c2.rgb, u_c3.rgb, 0.35) * topSource;
      darkCol = 1.0 - exp(-darkCol * 1.12);

      // Dither mínimo anti-banding en degradados profundos
      darkCol += (hash(gl_FragCoord.xy + fract(u_time)) - 0.5) * 0.008;

      gl_FragColor = vec4(darkCol, 1.0);
    }
  `;

  function compile(type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  }

  const vs = compile(gl.VERTEX_SHADER, VERT_SRC);
  const fs = compile(gl.FRAGMENT_SHADER, FRAG_SRC);
  if (!vs || !fs) return;

  const program = gl.createProgram();
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;

  gl.useProgram(program);

  const vbo = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

  const posLoc = gl.getAttribLocation(program, 'a_pos');
  gl.enableVertexAttribArray(posLoc);
  gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

  const u = (name) => gl.getUniformLocation(program, name);
  const uniforms = {
    res: u('u_res'),
    mouse: u('u_mouse'),
    time: u('u_time'),
    intensity: u('u_intensity'),
    density: u('u_density'),
    spotty: u('u_spotty'),
    midSize: u('u_midSize'),
    midIntensity: u('u_midIntensity'),
    bloom: u('u_bloom'),
    offsetY: u('u_offsetY'),
    lightMode: u('u_lightMode'),
    back: u('u_back'),
    bloomCol: u('u_bloomCol')
  };

  CONFIG.colors.forEach((hex, idx) => {
    const v = parseHexRgba(hex);
    gl.uniform4f(u(`u_c${idx}`), v[0], v[1], v[2], v[3]);
  });

  const bCol = parseHexRgba(CONFIG.colorBloom);
  gl.uniform3f(uniforms.bloomCol, bCol[0], bCol[1], bCol[2]);
  gl.uniform1f(uniforms.intensity, CONFIG.intensity);
  gl.uniform1f(uniforms.density, CONFIG.density);
  gl.uniform1f(uniforms.spotty, CONFIG.spotty);
  gl.uniform1f(uniforms.midSize, CONFIG.midSize);
  gl.uniform1f(uniforms.midIntensity, CONFIG.midIntensity);
  gl.uniform1f(uniforms.bloom, CONFIG.bloom);
  gl.uniform1f(uniforms.offsetY, CONFIG.offsetY);

  function syncTheme() {
    const isLight = document.documentElement.dataset.theme === 'mineral';
    gl.uniform1f(uniforms.lightMode, isLight ? 1.0 : 0.0);
    if (isLight) {
      gl.uniform3f(uniforms.back, 245 / 255, 245 / 255, 245 / 255);
    } else {
      gl.uniform3f(uniforms.back, 0.0, 0.0, 0.0);
    }
  }

  const isMobilePointer = window.matchMedia('(pointer: coarse)').matches;

  function resize() {
    // En móvil / in-app WebViews usa DPR 1.0 para ahorrar GPU y batería sin pérdida visual en rayos suaves
    const dpr = isMobilePointer ? 1.0 : Math.min(window.devicePixelRatio || 1, 1.5);
    const w = Math.max(1, Math.floor(window.innerWidth * dpr));
    const h = Math.max(1, Math.floor(window.innerHeight * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(uniforms.res, canvas.width, canvas.height);
  }

  const state = {
    mouseX: 0.5,
    mouseY: 0.5,
    targetX: 0.5,
    targetY: 0.5,
    start: performance.now(),
    lastDraw: 0,
    raf: 0
  };

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const minFrameMs = isMobilePointer ? 33 : 0; // ~30fps en móvil / 60fps en escritorio
  const controller = new AbortController();
  const { signal } = controller;

  function renderFrame(now) {
    state.lastDraw = now;
    state.mouseX += (state.targetX - state.mouseX) * 0.04;
    state.mouseY += (state.targetY - state.mouseY) * 0.04;
    const elapsed = ((now - state.start) / 1000) * CONFIG.speed;
    gl.uniform1f(uniforms.time, reduced ? 4.2 : elapsed);
    gl.uniform2f(uniforms.mouse, state.mouseX, state.mouseY);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  function loop(now) {
    if (!reduced && !document.hidden) {
      if (!minFrameMs || now - state.lastDraw >= minFrameMs) {
        renderFrame(now);
      }
      state.raf = window.requestAnimationFrame(loop);
    } else {
      state.raf = 0;
    }
  }

  function startLoop() {
    if (state.raf || document.hidden) return;
    if (reduced) {
      renderFrame(performance.now());
    } else {
      state.raf = window.requestAnimationFrame(loop);
    }
  }

  const themeObserver = new MutationObserver(() => {
    syncTheme();
    if (reduced) renderFrame(performance.now());
  });
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  window.addEventListener('resize', () => {
    resize();
    if (reduced) renderFrame(performance.now());
  }, { passive: true, signal });

  window.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    state.targetX = e.clientX / Math.max(window.innerWidth, 1);
    state.targetY = 1.0 - e.clientY / Math.max(window.innerHeight, 1);
  }, { passive: true, signal });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && state.raf) {
      window.cancelAnimationFrame(state.raf);
      state.raf = 0;
    } else {
      startLoop();
    }
  }, { signal });

  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    if (state.raf) window.cancelAnimationFrame(state.raf);
    state.raf = 0;
  }, { signal });

  window.addEventListener('pagehide', (e) => {
    if (e.persisted && state.raf) {
      window.cancelAnimationFrame(state.raf);
      state.raf = 0;
    }
  });

  window.addEventListener('pageshow', (e) => {
    if (e.persisted) {
      syncTheme();
      startLoop();
    }
  });

  syncTheme();
  resize();
  canvas.classList.add('is-ready');
  startLoop();
})();
