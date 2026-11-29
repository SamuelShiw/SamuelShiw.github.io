// C · DAO Flow — datos dispersos que atraviesan 道 y salen ordenados (automatización + IA + optimización).
import { runLab, palette, contactShadow, glyphTexture, labelSprite } from './lab.js';

runLab((s) => {
  const { THREE, scene, camera, mobile } = s;
  camera.position.set(0.4, 0.6, mobile ? 10.6 : 8.6);
  const root = new THREE.Group(); scene.add(root);

  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const lanes = mobile ? 6 : 8;
  const curves = [];
  for (let i = 0; i < lanes; i++) {
    const k = i / (lanes - 1) - 0.5;
    // Entrada: alturas y profundidades irregulares. Salida: carriles paralelos y equiespaciados.
    const inY = (rnd() - 0.5) * 2.8, inZ = (rnd() - 0.5) * 2.2;
    curves.push(new THREE.CatmullRomCurve3([
      new THREE.Vector3(-4.6, inY, inZ),
      new THREE.Vector3(-2.6, inY * 0.7 + (rnd() - 0.5) * 0.6, inZ * 0.6),
      new THREE.Vector3(-0.9, k * 0.5, 0.15 * k),
      new THREE.Vector3(0, k * 0.36, 0),
      new THREE.Vector3(0.9, k * 0.6, 0),
      new THREE.Vector3(2.6, k * 1.25, 0),
      new THREE.Vector3(4.8, k * 1.25, 0),
    ], false, 'centripetal'));
  }
  const tubeMat = new THREE.MeshBasicMaterial({ color: palette.ink, transparent: true, opacity: 0.18 });
  for (const c of curves) root.add(new THREE.Mesh(new THREE.TubeGeometry(c, 180, 0.0065, 6, false), tubeMat));

  // Nodo central: anillo de porcelana + disco con 道.
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.045, 24, 160), new THREE.MeshStandardMaterial({ color: palette.porcelain, roughness: 0.42 }));
  const halo = new THREE.Mesh(new THREE.TorusGeometry(0.98, 0.006, 8, 160), new THREE.MeshBasicMaterial({ color: palette.accent, transparent: true, opacity: 0.55 }));
  const disc = new THREE.Mesh(new THREE.CircleGeometry(0.56, 96), new THREE.MeshStandardMaterial({ map: glyphTexture('道', { color: '#4A6785', bg: '#FBFBFA', scale: 0.62 }), roughness: 0.55 }));
  disc.position.z = -0.02;
  const core = new THREE.Group(); core.add(ring, halo, disc); root.add(core);

  // Partículas: instancias con color por instancia (gris antes de 道, azul después).
  const perLane = mobile ? 9 : 13;
  const count = lanes * perLane;
  const dots = new THREE.InstancedMesh(new THREE.SphereGeometry(0.034, 14, 10), new THREE.MeshStandardMaterial({ roughness: 0.35 }), count);
  dots.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  root.add(dots);
  const phases = Array.from({ length: count }, () => rnd());
  const grey = new THREE.Color(0x8a929c), blue = new THREE.Color(palette.accent), tmp = new THREE.Color();
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), sc = new THREE.Vector3(), proj = new THREE.Vector3();

  const tags = [['Datos', -3.9, 1.75], ['IA', 0, 1.25], ['Automatización', 3.7, 1.15]].map(([txt, x, y]) => {
    const sp = labelSprite(txt, { color: '#606873', size: 0.2, weight: 500, mono: true }); sp.position.set(x, y, 0); root.add(sp); return sp;
  });
  const shadow = contactShadow(9, 1.6, 0.12); shadow.position.y = -1.9; scene.add(shadow);

  let flowT = 0;
  return {
    update(state, dt) {
      const { t, pointer, scroll, reduced } = state;
      flowT += (dt || 0) * (0.055 + Math.abs(pointer.x) * 0.05);
      root.rotation.y = pointer.x * 0.22 - 0.08;
      root.rotation.x = -pointer.y * 0.1;
      ring.rotation.z = t * 0.25; halo.rotation.z = -t * 0.12;
      core.rotation.y = pointer.x * 0.35;
      for (let i = 0; i < count; i++) {
        const lane = i % lanes, j = Math.floor(i / lanes);
        // Antes de 道: separación irregular. Después: separación uniforme por carril.
        let u = (((flowT + (reduced ? 0.37 : 0) + j / perLane + (phases[i] - 0.5) * 0.06) % 1) + 1) % 1;
        if (u < 0.5) u = (u + phases[i] * 0.04) % 1;
        curves[lane].getPointAt(u, v);
        const after = u > 0.52;
        const order = after ? Math.min(1, (u - 0.52) * 6) : 0;
        tmp.copy(grey).lerp(blue, order);
        // Lente: las partículas cercanas al cursor crecen.
        proj.copy(v).applyMatrix4(root.matrixWorld).project(camera);
        const d = pointer.active ? Math.hypot(proj.x - pointer.ndc.x, proj.y - pointer.ndc.y) : 9;
        const lens = 1 + Math.max(0, 0.35 - d) * 4;
        sc.setScalar((after ? 1 : 0.8) * lens);
        m4.compose(v, q, sc);
        dots.setMatrixAt(i, m4); dots.setColorAt(i, tmp);
      }
      dots.instanceMatrix.needsUpdate = true; if (dots.instanceColor) dots.instanceColor.needsUpdate = true;
      tags.forEach((sp) => { sp.material.opacity = 1 - scroll * 0.7; });
      // Scroll: la cámara sigue el flujo hacia la derecha (hacia los servicios).
      camera.position.x = 0.4 + scroll * 2.6;
      camera.lookAt(scroll * 2.2, 0.15, 0);
    },
  };
});
