// DAO. · interacciones de la página. Sin dependencias.
// Todo es mejora progresiva: sin JavaScript la página se lee completa y el hero muestra un SVG.
(() => {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  // Solo cuando este script se ejecuta se activa el revelado: si no carga, todo queda visible.
  document.documentElement.classList.add('is-ready');

  /* ---------- Header: oscuro sobre el hero, claro al hacer scroll ---------- */
  const header = document.querySelector('.header');
  const setHeader = () => header.classList.toggle('is-scrolled', scrollY > 24);
  addEventListener('scroll', setHeader, { passive: true });
  setHeader();

  /* ---------- Revelado al entrar en pantalla ---------- */
  const reveal = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add('is-visible'); reveal.unobserve(e.target); }
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
  document.querySelectorAll('[data-reveal]').forEach((el) => reveal.observe(el));

  /* ---------- Navegación: sección activa ---------- */
  const links = [...document.querySelectorAll('.header__nav a[href^="#"]')];
  const active = new IntersectionObserver((entries) => {
    for (const e of entries) {
      const link = links.find((a) => a.hash === '#' + e.target.id);
      if (!link) continue;
      if (e.isIntersecting) link.setAttribute('aria-current', 'true'); else link.removeAttribute('aria-current');
    }
  }, { rootMargin: '-45% 0px -50% 0px' });
  links.forEach((a) => { const s = document.querySelector(a.hash); if (s) active.observe(s); });

  /* ---------- Tarjetas: brillo que sigue al cursor ---------- */
  document.addEventListener('pointermove', (e) => {
    const card = e.target.closest?.('.card');
    if (!card || e.pointerType !== 'mouse') return;
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${e.clientX - r.left}px`);
    card.style.setProperty('--my', `${e.clientY - r.top}px`);
  }, { passive: true });

  /* ---------- Método: la línea se rellena con el scroll ---------- */
  const steps = document.querySelector('.steps');
  if (steps) {
    const fill = () => {
      if (reduced.matches) { steps.style.setProperty('--progress', 1); return; }
      const r = steps.getBoundingClientRect();
      const p = (innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.35);
      steps.style.setProperty('--progress', Math.min(1, Math.max(0, p)).toFixed(3));
    };
    addEventListener('scroll', fill, { passive: true }); addEventListener('resize', fill); fill();
  }

  /* ---------- Hero: flujo de datos → 道 → orden (Canvas 2D) ---------- */
  const figure = document.querySelector('.hero__visual');
  const canvas = figure?.querySelector('canvas');
  const ctx = canvas?.getContext('2d');
  if (!ctx) { figure?.classList.add('no-canvas'); return; }

  const C = { lane: 'rgba(143,176,211,', grey: 'rgba(167,178,191,', bright: [143, 176, 211], white: '#FFFFFF', navy3: '#1D2C40' };
  let W = 0, H = 0, dpr = 1, lanes = [], back = [], t = 0, running = false, visible = true, last = 0;
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  let seed = 11; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

  const bez = (p0, p1, p2, p3, u) => { const v = 1 - u; return v * v * v * p0 + 3 * v * v * u * p1 + 3 * v * u * u * p2 + u * u * u * p3; };
  function build() {
    const r = figure.getBoundingClientRect();
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = r.width; H = r.height;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    seed = 11;
    const n = W < 380 ? 7 : 9, cx = W / 2, cy = H / 2, R = Math.min(W, H) * 0.13;
    const make = (count, spread, outGap, depth) => Array.from({ length: count }, (_, i) => {
      const k = i / (count - 1) - 0.5;
      const yIn = cy + (rnd() - 0.5) * H * spread, yMid = cy + k * R * 1.1, yOut = cy + k * H * outGap;
      return { k, depth, yIn, yMid, yOut, phase: Array.from({ length: 5 }, () => rnd()) };
    });
    lanes = make(n, 0.78, 0.5, 1);
    back = make(n + 4, 0.95, 0.66, 0.45);
    Object.assign(build, { cx, cy, R });
  }
  // Una vía: tramo izquierdo (entrada dispersa → borde del anillo) y tramo derecho (salida paralela).
  function pointOn(l, u, ox) {
    const { cx, R } = build;
    if (u < 0.5) {
      const v = u / 0.5;
      return [bez(-20, W * 0.2, cx - R * 2.4, cx - R, v) + ox, bez(l.yIn, l.yIn, l.yMid, l.yMid, v)];
    }
    const v = (u - 0.5) / 0.5;
    return [bez(cx + R, cx + R * 2.4, W * 0.78, W + 20, v) + ox, bez(l.yMid, l.yMid, l.yOut, l.yOut, v)];
  }
  function drawLane(l, alpha, ox) {
    ctx.beginPath();
    for (let i = 0; i <= 60; i++) { const [x, y] = pointOn(l, i / 60, ox); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
    ctx.strokeStyle = C.lane + alpha + ')'; ctx.lineWidth = l.depth; ctx.stroke();
  }
  function frame() {
    const { cx, cy, R } = build;
    pointer.x += (pointer.tx - pointer.x) * 0.06; pointer.y += (pointer.ty - pointer.y) * 0.06;
    ctx.clearRect(0, 0, W, H);
    // Capa de fondo (profundidad): más tenue y con menos desplazamiento.
    const oxB = pointer.x * 6, oxF = pointer.x * 14;
    for (const l of back) drawLane(l, 0.07, oxB);
    for (const l of lanes) drawLane(l, 0.18, oxF);
    // Partículas: irregulares y grises antes de 道; equiespaciadas y azules después.
    for (const set of [back, lanes]) for (const l of set) {
      const front = l.depth === 1, ox = front ? oxF : oxB;
      for (let j = 0; j < 5; j++) {
        const speed = front ? 0.045 : 0.03;
        const uIn = ((t * speed + l.phase[j]) % 1) * 0.5;
        let [x, y] = pointOn(l, uIn, ox);
        ctx.fillStyle = C.grey + (front ? 0.75 : 0.35) + ')';
        ctx.beginPath(); ctx.arc(x, y, front ? 1.7 : 1.1, 0, 7); ctx.fill();
        const uOut = 0.5 + (((t * speed + j / 5) % 1) * 0.5);
        [x, y] = pointOn(l, uOut, ox);
        const a = front ? 1 : 0.4;
        ctx.fillStyle = `rgba(${C.bright},${0.18 * a})`; ctx.beginPath(); ctx.arc(x, y, front ? 5 : 3, 0, 7); ctx.fill();
        ctx.fillStyle = `rgba(${C.bright},${a})`; ctx.beginPath(); ctx.arc(x, y, front ? 2.2 : 1.3, 0, 7); ctx.fill();
      }
    }
    // Núcleo 道: halo, anillo discontinuo que gira y disco.
    const x0 = cx + pointer.x * 10, y0 = cy + pointer.y * 8;
    const glow = ctx.createRadialGradient(x0, y0, R * 0.4, x0, y0, R * 2.6);
    glow.addColorStop(0, 'rgba(74,103,133,.45)'); glow.addColorStop(1, 'rgba(74,103,133,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x0, y0, R * 2.6, 0, 7); ctx.fill();
    ctx.save(); ctx.translate(x0, y0); ctx.rotate(t * 0.18);
    ctx.setLineDash([3, 7]); ctx.strokeStyle = 'rgba(143,176,211,.55)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(0, 0, R * 1.45, 0, 7); ctx.stroke(); ctx.restore();
    ctx.setLineDash([]);
    ctx.fillStyle = C.navy3; ctx.strokeStyle = 'rgba(143,176,211,.9)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(x0, y0, R, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = C.white; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = `400 ${Math.round(R * 0.95)}px "Noto Serif CJK SC","Songti SC","SimSun","Noto Sans CJK SC","PingFang SC","Microsoft YaHei",serif`;
    ctx.fillText('道', x0, y0 + R * 0.04);
    // Rótulos discretos.
    ctx.font = `500 ${Math.max(10, Math.round(W * 0.024))}px ui-monospace,"SF Mono",Menlo,Consolas,monospace`;
    ctx.fillStyle = 'rgba(167,178,191,.85)';
    ctx.textAlign = 'left'; ctx.fillText('datos', 8, H * 0.12);
    ctx.textAlign = 'center'; ctx.fillText('IA', x0, y0 - R * 1.85);
    ctx.textAlign = 'right'; ctx.fillText('automatización', W - 8, H * 0.88);
  }
  function loop(now) {
    if (!running) return;
    t += Math.min(0.05, (now - last) / 1000); last = now;
    frame(); requestAnimationFrame(loop);
  }
  function update() {
    const should = visible && !document.hidden && !reduced.matches;
    if (should && !running) { running = true; last = performance.now(); requestAnimationFrame(loop); }
    if (!should) { running = false; if (reduced.matches) { t = 6; frame(); } }
  }
  addEventListener('pointermove', (e) => { pointer.tx = (e.clientX / innerWidth) * 2 - 1; pointer.ty = (e.clientY / innerHeight) * 2 - 1; }, { passive: true });
  new ResizeObserver(() => { build(); frame(); }).observe(figure);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; update(); }).observe(figure);
  document.addEventListener('visibilitychange', update);
  reduced.addEventListener('change', update);
  build(); frame(); update();
  window.__daoFlow = { frames: () => t };
})();
