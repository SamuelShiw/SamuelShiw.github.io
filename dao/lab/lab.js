// DAO · Creative Web Experience Lab — motor compartido de los prototipos.
// Prototipo: NO es código de producción. Se carga solo desde dao/lab/*.html (noindex).
//
// Técnicas portadas de UNWRITTEN (src/scenes/stage.ts, look-pass.ts, cinematic-look.ts,
// lab/celestial-review.ts) y adaptadas a una página web clara:
//  - rig hemisférica + key + rim con tone mapping ACES (stage.ts)
//  - sombra de contacto radial por shader, sin shadow maps (stage.ts · pool)
//  - partículas deterministas sin Math.random (look-pass.ts · makeDust)
//  - iluminación por entorno RoomEnvironment + PMREM (celestial-review.ts)
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export const palette = {
  bg: 0xf7f8fa, ink: 0x161c24, accent: 0x4a6785, accentSoft: 0x9fb4c9, line: 0xcdd3da, porcelain: 0xfbfbfa,
};

const reducedQuery = matchMedia('(prefers-reduced-motion: reduce)');
const smooth = (current, target, rate, dt) => current + (target - current) * (1 - Math.exp(-rate * dt));
export const ease = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : 1 - Math.pow(1 - u, 3));

// Sombra de contacto: disco radial con caída cúbica (adaptado de stage.ts · pool()).
export function contactShadow(width, depth, opacity = 0.22) {
  const material = new THREE.ShaderMaterial({
    vertexShader: 'varying vec2 p; void main(){ p=uv*2.0-1.0; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader: 'varying vec2 p; uniform float opacity; uniform vec3 color; void main(){ float m=max(0.0,1.0-dot(p,p)); gl_FragColor=vec4(color,m*m*m*opacity);\n#include <colorspace_fragment>\n}',
    uniforms: { opacity: { value: opacity }, color: { value: new THREE.Color(0x2a3442) } },
    transparent: true, depthWrite: false,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, depth), material);
  mesh.rotation.x = -Math.PI / 2;
  return mesh;
}

// Partículas deterministas (adaptado de look-pass.ts · makeDust): mismas posiciones en cada carga.
export function dust(count, spread, color = palette.accent, opacity = 0.35) {
  const geometry = new THREE.BufferGeometry();
  const base = new Float32Array(count * 3);
  const rand = (i, a, b) => { const v = (Math.sin(i * a + b) * 43758.5453) % 1; return v < 0 ? v + 1 : v; };
  for (let i = 0; i < count; i++) {
    base[i * 3] = (rand(i, 54.21, 0.22) - 0.5) * spread[0];
    base[i * 3 + 1] = (rand(i, 12.79, 0.71) - 0.5) * spread[1];
    base[i * 3 + 2] = (rand(i, 37.22, 0.98) - 0.5) * spread[2];
  }
  geometry.setAttribute('position', new THREE.BufferAttribute(base.slice(), 3).setUsage(THREE.DynamicDrawUsage));
  const material = new THREE.PointsMaterial({ color, size: 0.022, transparent: true, opacity, depthWrite: false, sizeAttenuation: true });
  const points = new THREE.Points(geometry, material);
  points.update = (t) => {
    const pos = geometry.attributes.position;
    for (let i = 0; i < count; i++) {
      pos.setXYZ(i, base[i * 3] + 0.06 * Math.sin(t * 0.19 + i), base[i * 3 + 1] + 0.05 * Math.cos(t * 0.23 + i * 1.7), base[i * 3 + 2]);
    }
    pos.needsUpdate = true;
  };
  return points;
}

// Textura de 道 (u otro texto) dibujada en canvas con las fuentes CJK del sistema.
export function glyphTexture(text = '道', { size = 512, color = '#4A6785', bg = '#FFFFFF', scale = 0.62, font } = {}) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const g = c.getContext('2d');
  if (bg) { g.fillStyle = bg; g.fillRect(0, 0, size, size); }
  g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = font || `400 ${Math.round(size * scale)}px "Noto Serif CJK SC","Songti SC","SimSun","Noto Sans CJK SC","PingFang SC","Microsoft YaHei","WenQuanYi Zen Hei",serif`;
  g.fillText(text, size / 2, size / 2 + size * 0.03);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  return tex;
}

export function labelSprite(text, { color = '#161C24', size = 0.22, weight = 600, mono = false } = {}) {
  const c = document.createElement('canvas'); const g = c.getContext('2d');
  const px = 64; const fontStr = `${weight} ${px}px ${mono ? 'ui-monospace,"SF Mono",Menlo,Consolas,"DejaVu Sans Mono",monospace' : 'system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif'}`;
  g.font = fontStr; const w = Math.ceil(g.measureText(text).width) + 24; c.width = w; c.height = px + 24;
  g.font = fontStr; g.fillStyle = color; g.textBaseline = 'middle'; g.fillText(text, 12, c.height / 2);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
  sprite.scale.set(size * (c.width / c.height), size, 1);
  return sprite;
}

/**
 * Arranca un prototipo. build(ctx) devuelve { update(state, dt) }.
 * Si WebGL no está disponible, deja visible la alternativa estática (SVG) y no hace nada más.
 */
export function runLab(build, { stageSelector = '.lab-stage', heroSelector = '.hero' } = {}) {
  const stage = document.querySelector(stageSelector);
  const canvas = stage.querySelector('canvas');
  const t0 = performance.now();
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
  } catch (error) {
    stage.dataset.fallback = 'no-webgl';
    console.info('[lab] WebGL no disponible: se mantiene la alternativa estática.', error?.message);
    return;
  }
  const mobile = matchMedia('(max-width: 47.99rem)').matches;
  renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.5 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(palette.bg);
  scene.fog = new THREE.Fog(palette.bg, 9, 22);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  scene.environment = pmrem.fromScene(room, 0.04).texture;
  scene.environmentIntensity = 0.55;
  room.dispose(); pmrem.dispose();

  // Rig de estudio claro (paleta del look «minimal» de cinematic-look.ts, llevado a fondo claro).
  const hemi = new THREE.HemisphereLight(0xf2f6ff, 0xb9b2aa, 1.25);
  const key = new THREE.DirectionalLight(0xffefe0, 2.2); key.position.set(-3.5, 5.5, 4.2);
  const rim = new THREE.DirectionalLight(0xc9e6ff, 1.6); rim.position.set(3.2, 3.4, -4.5);
  scene.add(hemi, key, rim);

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 60);
  const state = {
    t: 0, mobile, reduced: reducedQuery.matches,
    pointer: { x: 0, y: 0, tx: 0, ty: 0, active: false, ndc: new THREE.Vector2(2, 2) },
    scroll: 0, scene, camera, renderer, THREE,
  };
  const api = build(state);

  function resize() {
    const r = stage.getBoundingClientRect();
    renderer.setSize(r.width, r.height, false);
    camera.aspect = r.width / Math.max(1, r.height);
    camera.updateProjectionMatrix();
    api.resize?.(state);
    if (!running) renderFrame(0);
  }

  // Puntero: normalizado en toda la ventana (parallax) y NDC sobre el lienzo (raycasting).
  addEventListener('pointermove', (e) => {
    state.pointer.tx = (e.clientX / innerWidth) * 2 - 1;
    state.pointer.ty = -((e.clientY / innerHeight) * 2 - 1);
    const r = canvas.getBoundingClientRect();
    state.pointer.ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    state.pointer.active = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
  }, { passive: true });
  addEventListener('pointerleave', () => { state.pointer.tx = state.pointer.ty = 0; state.pointer.active = false; state.pointer.ndc.set(2, 2); });

  const hero = document.querySelector(heroSelector);
  function readScroll() {
    const h = hero.getBoundingClientRect();
    state.scroll = Math.min(1, Math.max(0, -h.top / Math.max(1, h.height * 0.9)));
  }

  // Métricas para el informe (Playwright las lee).
  const metrics = window.__lab = { firstFrameMs: null, frameTimes: [], calls: 0, triangles: 0, geometries: 0, textures: 0, dpr: renderer.getPixelRatio(), reduced: state.reduced };

  function renderFrame(dt) {
    state.pointer.x = smooth(state.pointer.x, state.pointer.tx, 4, dt || 1);
    state.pointer.y = smooth(state.pointer.y, state.pointer.ty, 4, dt || 1);
    readScroll();
    const s0 = performance.now();
    api.update(state, dt);
    renderer.render(scene, camera);
    const info = renderer.info;
    metrics.calls = info.render.calls; metrics.triangles = info.render.triangles;
    metrics.geometries = info.memory.geometries; metrics.textures = info.memory.textures;
    if (metrics.firstFrameMs === null) { metrics.firstFrameMs = Math.round(performance.now() - t0); stage.classList.add('is-webgl'); }
    metrics.frameTimes.push(performance.now() - s0);
    if (metrics.frameTimes.length > 600) metrics.frameTimes.shift();
  }

  let running = false, visible = true, last = performance.now();
  function loop(now) {
    if (!running) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    state.t += dt;
    renderFrame(dt);
    requestAnimationFrame(loop);
  }
  function setRunning(next) {
    const should = next && visible && !state.reduced && !document.hidden;
    if (should && !running) { running = true; last = performance.now(); requestAnimationFrame(loop); }
    if (!should) running = false;
  }
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; setRunning(true); }).observe(stage);
  document.addEventListener('visibilitychange', () => setRunning(true));
  reducedQuery.addEventListener('change', () => { state.reduced = reducedQuery.matches; metrics.reduced = state.reduced; setRunning(true); if (state.reduced) renderFrame(0); });
  // Con movimiento reducido, el scroll no anima la escena (WCAG 2.3.3).
  addEventListener('scroll', () => { if (!running && !state.reduced && visible) renderFrame(0); }, { passive: true });
  new ResizeObserver(resize).observe(stage);
  resize();
  if (state.reduced) { state.t = 6; renderFrame(0); }  // fotograma estático representativo
  setRunning(true);
}
