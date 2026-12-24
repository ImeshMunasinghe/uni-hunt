import * as THREE from 'three';
// 1 unit = poster width. x right, y up, z out of the poster towards the viewer.
const C = { ink: 0x10283a, teal: 0x14707a, coral: 0xee5a43, sun: 0xf8c537, pale: 0xeaf4f0, mint: 0x7fcfb4 };
const mat = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0.05, ...extra });
const box = (w, h, d, m, x = 0, y = 0, z = 0) => {
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); return b;
};
const back = t => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2;
const clamp = t => Math.min(1, Math.max(0, t));

export function createChest() {
  const root = new THREE.Group();
  const chest = new THREE.Group(); chest.position.set(0, -0.12, 0.2); chest.rotation.x = 0.42; root.add(chest);
  const wood = mat(C.coral, { side: THREE.DoubleSide }), band = mat(C.sun, { metalness: 0.25, roughness: 0.4, side: THREE.DoubleSide }), dark = mat(C.ink);
  const W = 0.56, H = 0.27, D = 0.36, T = 0.03;
  chest.add(box(W, T, D, wood, 0, -H / 2), box(W, H, T, wood, 0, 0, D / 2), box(W, H, T, wood, 0, 0, -D / 2),
    box(T, H, D, wood, -W / 2), box(T, H, D, wood, W / 2), box(W - T, 0.01, D - T, dark, 0, -0.05));
  for (const x of [-0.19, 0.19]) chest.add(box(0.055, H + 0.02, D + 0.05, band, x, -0.005));
  // ink trim and a clasp plate so the front reads as a chest
  chest.add(box(W + 0.03, 0.03, D + 0.035, dark, 0, -H / 2 - 0.005), box(W + 0.02, 0.022, 0.02, dark, 0, H / 2 - 0.012, D / 2 + 0.014));
  chest.add(box(0.12, 0.11, 0.03, band, 0, 0.055, D / 2 + 0.02), box(0.028, 0.05, 0.02, dark, 0, 0.05, D / 2 + 0.032));
  // lid pivots on the back top edge
  const lid = new THREE.Group(); lid.position.set(0, H / 2, -D / 2); chest.add(lid);
  const curve = (r, w, m, x) => {
    const g = new THREE.CylinderGeometry(r, r, w, 28, 1, false, 0, Math.PI);
    const c = new THREE.Mesh(g, m); c.rotation.z = Math.PI / 2; c.scale.x = 0.72; c.position.set(x, 0, D / 2); return c;
  };
  lid.add(curve(D / 2 + 0.015, W + T, wood, 0), curve(D / 2 + 0.03, 0.055, band, -0.19), curve(D / 2 + 0.03, 0.055, band, 0.19));
  for (const x of [-(W + T) / 2, (W + T) / 2]) { // half-round end caps
    const cap = new THREE.Mesh(new THREE.CircleGeometry(D / 2 + 0.015, 24, 0, Math.PI), wood);
    cap.rotation.y = Math.PI / 2; cap.scale.y = 0.72; cap.position.set(x, 0, D / 2); lid.add(cap);
  }
  lid.add(box(W + T, 0.022, 0.02, dark, 0, 0.008, D + 0.012));
  // star
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.06 : 0.135, a = Math.PI / 2 + i * Math.PI / 5; s[i ? 'lineTo' : 'moveTo'](r * Math.cos(a), r * Math.sin(a)); }
  s.closePath();
  const star = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.035, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 2 }), mat(C.sun, { emissive: 0x7a5200, emissiveIntensity: 0.5 }));
  star.geometry.center(); chest.add(star);
  // confetti: one instanced mesh, cheap on weak phones
  const N = 90, conf = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.03, 0.045), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), N);
  conf.frustumCulled = false; chest.add(conf);
  const cols = [C.coral, C.sun, C.pale, C.teal, C.mint].map(c => new THREE.Color(c));
  const P = Array.from({ length: N }, (_, i) => {
    conf.setColorAt(i, cols[i % 5]);
    const a = Math.random() * 6.283, v = 0.15 + Math.random() * 0.5;
    return { x: Math.cos(a) * v, y: 1 + Math.random() * 0.7, z: Math.sin(a) * v, r: Math.random() * 6, d: Math.random() * 0.25 };
  });
  const o = new THREE.Object3D();
  let t0 = -1, burst = -1;
  return {
    root,
    open(now) { if (t0 < 0) { t0 = now; burst = now + 0.7; } },
    celebrate(now) { burst = now; },
    update(now) {
      const t = t0 < 0 ? 0 : now - t0;
      chest.scale.setScalar(Math.max(0.001, 0.8 * back(clamp(t / 0.6))));
      lid.rotation.x = -1.75 * back(clamp((t - 0.6) / 0.6)) * (t > 0.6 ? 1 : 0);
      const k = clamp((t - 0.8) / 0.7);
      star.scale.setScalar(Math.max(0.001, k));
      star.position.set(0, 0.5 * back(k) + Math.sin(now * 2.2) * 0.02, 0.12); star.rotation.y = now * 1.6;
      const b = now - burst; conf.visible = burst > 0 && b > 0 && b < 2.4;
      if (conf.visible) {
        P.forEach((p, i) => {
          const q = Math.max(0, b - p.d);
          o.position.set(p.x * q * 1.3, 0.1 + p.y * q - 0.75 * q * q, p.z * q * 1.3);
          o.rotation.set(p.r + q * 5, p.r * 2 + q * 4, q * 3);
          o.scale.setScalar(q > 0 ? clamp((2.2 - b) * 2) : 0); o.updateMatrix(); conf.setMatrixAt(i, o.matrix);
        });
        conf.instanceMatrix.needsUpdate = true;
      }
    },
  };
}
