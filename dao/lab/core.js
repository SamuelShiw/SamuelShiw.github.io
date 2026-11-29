// A · DAO Core — núcleo de vidrio con 道 en un medallón de porcelana y tres órbitas D·A·O.
import { runLab, palette, contactShadow, dust, glyphTexture, labelSprite } from './lab.js';

runLab((s) => {
  const { THREE, scene, camera, mobile } = s;
  const baseZ = mobile ? 8.3 : 7.4;
  camera.position.set(0, 0.55, baseZ);
  const root = new THREE.Group(); scene.add(root);
  root.position.y = 0.15;

  // Medallón de porcelana con 道 (opaco, para que el vidrio lo refracte).
  const glyph = glyphTexture('道', { color: '#4A6785', bg: '#FBFBFA', scale: 0.6 });
  const porcelain = new THREE.MeshStandardMaterial({ color: palette.porcelain, roughness: 0.48, metalness: 0 });
  const face = new THREE.MeshStandardMaterial({ map: glyph, roughness: 0.5 });
  // Canto de porcelana + cara plana con UV estándar (la tapa del cilindro giraba la textura 90°).
  const medallion = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.09, 96), porcelain);
  medallion.rotation.x = Math.PI / 2;
  const medFace = new THREE.Mesh(new THREE.CircleGeometry(0.6, 96), face); medFace.position.z = 0.047;
  const medGroup = new THREE.Group(); medGroup.add(medallion, medFace); root.add(medGroup);

  // Esfera de vidrio (MeshPhysicalMaterial con transmisión).
  const glass = new THREE.Mesh(new THREE.SphereGeometry(1.08, mobile ? 48 : 72, mobile ? 32 : 48), new THREE.MeshPhysicalMaterial({
    color: 0xffffff, transmission: 1, thickness: 0.12, roughness: 0.06, ior: 1.18,
    attenuationColor: new THREE.Color(0xdfe7f0), attenuationDistance: 3.2, clearcoat: 1, clearcoatRoughness: 0.08,
    specularIntensity: 0.9, envMapIntensity: 1.1,
  }));
  root.add(glass);

  // Tres órbitas finas con un nodo cada una: D (desarrollo), A (automatización), O (optimización).
  const ink = new THREE.MeshStandardMaterial({ color: palette.ink, roughness: 0.6 });
  const nodeMat = new THREE.MeshStandardMaterial({ color: palette.accent, roughness: 0.35, metalness: 0.1 });
  const orbits = [
    { r: 1.55, tilt: [1.25, 0.0, 0.32], speed: 0.21, label: 'D', phase: 0.0 },
    { r: 1.78, tilt: [1.05, 0.55, -0.42], speed: -0.16, label: 'A', phase: 2.1 },
    { r: 2.02, tilt: [1.42, -0.62, 0.12], speed: 0.12, label: 'O', phase: 4.2 },
  ].map((o) => {
    const pivot = new THREE.Group(); pivot.rotation.set(...o.tilt); root.add(pivot);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(o.r, 0.0055, 8, 220), ink); pivot.add(ring);
    const node = new THREE.Mesh(new THREE.SphereGeometry(0.055, 24, 16), nodeMat); pivot.add(node);
    const tag = labelSprite(o.label, { color: '#4A6785', size: 0.17, mono: true }); root.add(tag);
    return { ...o, pivot, ring, node, tag, world: new THREE.Vector3() };
  });

  const shadow = contactShadow(3.4, 1.3, 0.2); shadow.position.y = -1.75; scene.add(shadow);
  const motes = dust(mobile ? 50 : 90, [7, 4.2, 4], palette.accent, 0.32); scene.add(motes);

  return {
    update(state) {
      const { t, pointer, scroll } = state;
      root.rotation.y = pointer.x * 0.38 + Math.sin(t * 0.15) * 0.08;
      root.rotation.x = -pointer.y * 0.2;
      medGroup.rotation.y = Math.sin(t * 0.45) * 0.22 - pointer.x * 0.25;
      medGroup.position.y = Math.sin(t * 0.8) * 0.035;
      // Scroll: las órbitas se abren y el núcleo cede protagonismo a los servicios.
      const open = 1 + scroll * 0.55;
      for (const o of orbits) {
        const a = o.phase + t * o.speed * (1 + Math.abs(pointer.x) * 0.6);
        o.ring.scale.setScalar(open);
        o.node.position.set(Math.cos(a) * o.r * open, Math.sin(a) * o.r * open, 0);
        o.node.getWorldPosition(o.world);
        o.tag.position.copy(o.world).add(new THREE.Vector3(0.13, 0.13, 0));
        o.tag.material.opacity = 1 - scroll * 0.8;
      }
      glass.scale.setScalar(1 - scroll * 0.18);
      camera.position.z = baseZ + scroll * 1.4;
      camera.lookAt(0, 0.1 - scroll * 0.4, 0);
      shadow.material.uniforms.opacity.value = 0.2 * (1 - scroll * 0.6);
      motes.update(t);
    },
  };
});
