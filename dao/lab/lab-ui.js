// Interacciones de interfaz del laboratorio (sin dependencias): estado activo del menú y revelado al hacer scroll.
document.documentElement.classList.add('js');

const reveal = new IntersectionObserver((entries) => {
  for (const e of entries) if (e.isIntersecting) { e.target.classList.add('is-visible'); reveal.unobserve(e.target); }
}, { threshold: 0.2 });
document.querySelectorAll('.reveal').forEach((el) => reveal.observe(el));

const links = [...document.querySelectorAll('.header__nav a[href^="#"]')];
const active = new IntersectionObserver((entries) => {
  for (const e of entries) {
    const link = links.find((a) => a.getAttribute('href') === '#' + e.target.id);
    if (!link) continue;
    if (e.isIntersecting) link.setAttribute('aria-current', 'true'); else link.removeAttribute('aria-current');
  }
}, { rootMargin: '-45% 0px -50% 0px' });
for (const a of links) { const section = document.querySelector(a.getAttribute('href')); if (section) active.observe(section); }
