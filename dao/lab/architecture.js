// B · DAO Architecture — sistema modular en tres capas que se ensambla; 道 corona la estructura.
import { runLab, palette, contactShadow, glyphTexture, labelSprite, ease } from './lab.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

runLab((s) => {
  const { THREE, scene, camera, mobile } = s;
  camera.position.set(5.2, 4.0, 6.4);
  camera.fov = 28; camera.updateProjectionMatrix();
  const root = new THREE.Group(); scene.add(root);
  root.position.y = -0.5;

  const porcelain = new THREE.MeshStandardMaterial({ color: palette.porcelain, roughness: 0.55 });
  const accent = new THREE.MeshStandardMaterial({ color: palette.accent, roughness: 0.4 });
  const edgeMat = new THREE.LineBasicMaterial({ color: palette.ink, transparent: true, opacity: 0.32 });
  const glyph = glyphTexture('道', { color: '#4A6785', bg: '#FBFBFA', scale: 0.62 });

  // Capas: datos (4×4 piezas pequeñas), automatización (3×3), interfaces (2×2) + pieza 道 en la cima.
  const layers = [
    { n: 4, size: 0.62, h: 0.16, y: 0, name: 'Datos' },
    { n: 3, size: 0.84, h: 0.2, y: 0.78, name: 'Automatización' },
    { n: 2, size: 1.26, h: 0.22, y: 1.6, name: 'Interfaces' },
  ];
  const span = 2.7;
  const modules = [];
  let seed = 1;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  layers.forEach((L, li) => {
    const geo = new RoundedBoxGeometry(L.size, L.h, L.size, 3, 0.045);
    const edges = new THREE.EdgesGeometry(geo, 30);
    const step = span / L.n;
    for (let i = 0; i < L.n; i++) for (let j = 0; j < L.n; j++) {
      const mesh = new THREE.Mesh(geo, porcelain.clone());
      mesh.add(new THREE.LineSegments(edges, edgeMat));
      const home = new THREE.Vector3((i - (L.n - 1) / 2) * step, L.y, (j - (L.n - 1) / 2) * step);
      const from = new THREE.Vector3((rnd() - 0.5) * 7, L.y + 2.5 + rnd() * 2.5, (rnd() - 0.5) * 7);
      const spin = new THREE.Euler((rnd() - 0.5) * 2, (rnd() - 0.5) * 3, (rnd() - 0.5) * 2);
      mesh.position.copy(from);
      root.add(mesh);
      modules.push({ mesh, home, from, spin, layer: li, delay: li * 0.35 + rnd() * 0.45, lift: 0 });
    }
  });
  // Cima: placa con 道.
  const capGeo = new RoundedBoxGeometry(1.0, 0.24, 1.0, 3, 0.06);
  const cap = new THREE.Mesh(capGeo, porcelain);
  const capFace = new THREE.Mesh(new THREE.PlaneGeometry(0.82, 0.82), new THREE.MeshStandardMaterial({ map: glyph, roughness: 0.5 }));
  capFace.rotation.x = -Math.PI / 2; capFace.position.y = 0.121; cap.add(capFace);
  cap.add(new THREE.LineSegments(new THREE.EdgesGeometry(capGeo, 30), edgeMat));
  root.add(cap);
  const capHome = new THREE.Vector3(0, 2.38, 0);

  // Conexiones verticales y pulsos de datos entre capas.
  const linkPts = [];
  const columns = [[-0.68, -0.68], [0.68, -0.68], [-0.68, 0.68], [0.68, 0.68], [0, 0]];
  for (const [x, z] of columns) linkPts.push(new THREE.Vector3(x, 0.08, z), new THREE.Vector3(x, 2.3, z));
  const linkGeo = new THREE.BufferGeometry().setFromPoints(linkPts);
  const links = new THREE.LineSegments(linkGeo, new THREE.LineBasicMaterial({ color: palette.accent, transparent: true, opacity: 0.0 }));
  root.add(links);
  const pulseGeo = new THREE.SphereGeometry(0.04, 16, 12);
  const pulses = columns.flatMap(([x, z], k) => [0, 0.5].map((off) => {
    const m = new THREE.Mesh(pulseGeo, accent); m.userData = { x, z, off: off + k * 0.13 }; root.add(m); return m;
  }));

  const labels = layers.map((L) => { const sp = labelSprite(L.name, { color: '#606873', size: 0.16, weight: 500, mono: true }); sp.center.set(0, 0.5); sp.visible = !mobile; root.add(sp); return { sp, L }; });
  const shadow = contactShadow(5.2, 5.2, 0.24); shadow.position.y = -0.12; root.add(shadow);

  const hoverColor = new THREE.Color(0xe6edf4), baseColor = new THREE.Color(palette.porcelain);
  const ray = new THREE.Raycaster();
  const meshes = modules.map((m) => m.mesh);
  let hovered = null;

  return {
    update(state, dt) {
      const { t, pointer, scroll, reduced } = state;
      const tt = reduced ? 99 : t;           // reducido: estructura ya ensamblada
      root.rotation.y = -0.18 + pointer.x * 0.35 + (reduced ? 0 : Math.sin(t * 0.12) * 0.05);
      root.rotation.x = pointer.y * 0.06;
      const explode = scroll * 0.9;          // scroll: vista explosionada de las capas

      // Hover: el módulo bajo el cursor se eleva y toma el color de acento.
      hovered = null;
      if (pointer.active && !reduced) {
        ray.setFromCamera(pointer.ndc, camera);
        const hit = ray.intersectObjects(meshes, false)[0];
        if (hit) hovered = hit.object;
      }
      for (const m of modules) {
        const u = ease((tt - 0.3 - m.delay) / 1.4);
        const target = m.mesh === hovered ? 0.16 : 0;
        m.lift += (target - m.lift) * Math.min(1, (dt || 0.016) * 10);
        m.mesh.position.lerpVectors(m.from, m.home, u);
        m.mesh.position.y += m.layer * explode + m.lift;
        m.mesh.rotation.set(m.spin.x * (1 - u), m.spin.y * (1 - u), m.spin.z * (1 - u));
        m.mesh.material.color.lerp(m.mesh === hovered ? hoverColor : baseColor, 0.2);
      }
      const uc = ease((tt - 1.9) / 1.2);
      cap.position.set(0, capHome.y + 3 * (1 - uc) + 3 * explode, 0);
      // +45°: 道 queda orientado hacia la cámara diagonal.
      cap.rotation.y = Math.PI / 4 + (1 - uc) * 2.4 + (reduced ? 0 : Math.sin(t * 0.5) * 0.04);
      const linkIn = ease((tt - 2.6) / 0.8);
      links.material.opacity = 0.55 * linkIn;
      links.scale.y = 1 + explode * 1.35;
      for (const p of pulses) {
        const v = ((tt * 0.35 + p.userData.off) % 1);
        p.position.set(p.userData.x, 0.1 + v * (2.2 + explode * 3), p.userData.z);
        p.visible = linkIn > 0.5 && !reduced;
      }
      labels.forEach(({ sp, L }, i) => {
        sp.position.set(span / 2 + 0.12, L.y + i * explode + 0.05, -span / 2 + 0.2);
        sp.material.opacity = ease((tt - 2.4 - i * 0.15) / 0.6);
      });
      camera.lookAt(0, 0.9 + explode * 0.8, 0);
    },
  };
});
