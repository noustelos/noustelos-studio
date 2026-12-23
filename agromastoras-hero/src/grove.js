// Λεμονιά, ξερά κλαδιά για κόψιμο, καρότσι, τελάρο με λεμόνια, κότα.
import { BufferAttribute, BufferGeometry, CanvasTexture, Color, DoubleSide, IcosahedronGeometry, InstancedMesh, Mesh, MeshBasicMaterial, MeshLambertMaterial, Object3D, SphereGeometry, SRGBColorSpace, Vector3 } from 'three';
import { bake, C, block, board, group, hole, lathe, mat, oval, poly, put, rect, rnd, stick } from './paper.js';

// φύλλο λεμονιάς με τσάκιση στη μέση
export function leafGeo(l = 0.34, w = 0.085) {
  const g = new BufferGeometry(), f = 0.035;
  const v = [0, 0, 0, -w, l * 0.38, f, 0, l * 0.42, 0, w, l * 0.38, f, 0, l, 0.02, -w * 0.72, l * 0.72, f * 0.8, w * 0.72, l * 0.72, f * 0.8];
  const idx = [0, 2, 1, 0, 3, 2, 1, 2, 5, 2, 3, 6, 5, 2, 4, 2, 6, 4], pos = [], uv = [];
  for (const i of idx) { pos.push(v[i * 3], v[i * 3 + 1], v[i * 3 + 2]); uv.push(v[i * 3] * 2 + 0.5, v[i * 3 + 1] * 2); }
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3)); g.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2));
  g.computeVertexNormals();
  return g;
}
export function lemon(r = 0.15) {
  const m = lathe([[0, 1.12], [0.3, 1.02], [0.74, 0.68], [0.98, 0.18], [0.95, -0.3], [0.66, -0.78], [0.3, -1.02], [0.17, -1.2], [0, -1.28]].map(([x, y]) => [Math.max(0.001, x * r), y * r]), 11, C.lemon, { flat: true });
  return m;
}

function hint(text) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 112;
  const g = c.getContext('2d');
  g.fillStyle = '#FBF3DC'; g.fillRect(0, 0, 256, 112);
  g.strokeStyle = 'rgba(107,68,35,.55)'; g.lineWidth = 4; g.setLineDash([12, 9]); g.strokeRect(12, 12, 232, 88);
  g.fillStyle = '#2F5120'; g.font = '900 47px Commissioner, system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 128, 59);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4;
  return t;
}

export function dryBranch(k = 1) {
  const g = group(), wood = '#A58560', tip = [-0.92, 0.16, 0.05];
  g.add(stick([0.16, -0.04, 0], [-0.42, 0.05, 0.02], 0.058, 0.044, wood), stick([-0.4, 0.05, 0.02], tip, 0.044, 0.02, wood),
    stick([-0.3, 0.03, 0.01], [-0.58, 0.38 * k, 0.12], 0.03, 0.014, wood), stick([-0.55, 0.08, 0.02], [-0.78, -0.2 * k, 0.12], 0.026, 0.012, wood), stick([-0.45, 0.22 * k, 0.07], [-0.36, 0.42 * k, 0.1], 0.018, 0.01, wood));
  g.add(put(board(oval(0.05, 0.05, 10), 0.02, '#E8CFA2', { plain: true }), 0.165, -0.041, 0, 0, Math.PI / 2 - 0.15));
  const lg = leafGeo(0.24, 0.06);
  for (const [x, y, z, a] of [[-0.92, 0.16, 0.05, 1.7], [-0.86, 0.14, 0.05, 2.5], [-0.58, 0.37 * k, 0.12, 0.7], [-0.56, 0.34 * k, 0.12, -0.4], [-0.78, -0.19 * k, 0.12, 2.8], [-0.36, 0.41 * k, 0.1, -0.5], [-0.7, 0.12, 0.03, 0.3]]) {
    const m = new Mesh(lg, mat(['#C68B45', '#D9A65A', '#B0763A'][rnd(3) | 0], 'paper', { side: DoubleSide })); m.castShadow = true;
    g.add(put(m, x, y, z, rnd(-0.6, 0.6), rnd(-0.6, 0.6), a));
  }
  const hit = new Mesh(new SphereGeometry(0.52, 8, 6), new MeshBasicMaterial({ visible: false }));
  hit.position.set(-0.45, 0.08, 0); hit.userData.hit = true; g.add(hit); g.userData.hit = hit; bake(g, hit);
  return g;
}

export function buildTree() {
  const root = group(), crown = group(), trunk = C.earth;
  root.add(stick([0, -0.05, 0], [-0.06, 0.95, 0.02], 0.23, 0.165, '#8A6440', 7), stick([-0.06, 0.92, 0.02], [0.1, 1.75, 0], 0.165, 0.13, '#8A6440', 7),
    stick([-0.05, 1.15, 0], [-0.8, 2.05, 0.15], 0.1, 0.07, '#8A6440'), stick([0.05, 1.3, 0], [0.8, 2.2, 0.05], 0.1, 0.07, '#8A6440'), stick([0.08, 1.6, 0], [0.05, 2.7, 0.1], 0.1, 0.06, '#8A6440'));
  for (const a of [0.4, 1.9, 3.3, 4.8]) root.add(put(board(poly([[0, 0], [0.42, 0], [0.05, 0.36]]), 0.07, '#8A6440'), 0, -0.02, 0, 0, a));
  // άσπρος ασβέστης στον κορμό, όπως στα περιβόλια
  root.add(put(lathe([[0.236, 0], [0.205, 0.62], [0.19, 0.66]], 7, '#F3EDDD', { flat: true }), -0.012, 0.0, 0.005, 0, 0, 0.045));

  const blobs = [[0, 3.55, 0, 1.12, 0.92, 0.95], [-0.9, 3.0, 0.12, 0.72, 0.68, 0.72], [0.95, 3.05, 0.05, 0.8, 0.72, 0.75], [-0.45, 4.05, 0, 0.78, 0.62, 0.7], [0.6, 4.1, -0.05, 0.74, 0.62, 0.66], [0.05, 2.72, 0.42, 0.78, 0.5, 0.6], [0.05, 4.5, 0, 0.55, 0.42, 0.5]];
  for (const [x, y, z, a, b, c] of blobs) {
    const g = new IcosahedronGeometry(1, 2), m = new Mesh(g, mat(C.leafD, 'paper', { flatShading: true }));
    m.scale.set(a * 0.86, b * 0.86, c * 0.86); m.castShadow = m.receiveShadow = true; crown.add(put(m, x, y, z));
  }
  const inside = (p, skip) => blobs.some(([x, y, z, a, b, c], i) => i !== skip && ((p.x - x) / a) ** 2 + ((p.y - y) / b) ** 2 + ((p.z - z) / c) ** 2 < 0.82);
  const N = 1750, leaves = new InstancedMesh(leafGeo(), mat('#ffffff', 'paper', { side: DoubleSide }), N), o = new Object3D(), p = new Vector3(), n = new Vector3(), col = new Color();
  const shades = ['#4F8A35', '#5E9A3E', '#3E7430', '#74AC4B', '#4A8038', '#88B957'];
  for (let i = 0, guard = 0; i < N && guard < 40000; guard++) {
    const k = rnd(blobs.length) | 0, [x, y, z, a, b, c] = blobs[k], u = rnd(-1, 1), th = rnd(6.283), s = Math.sqrt(1 - u * u);
    n.set(Math.cos(th) * s, u, Math.sin(th) * s); if (n.z < -0.55) continue;
    p.set(x + n.x * a * 0.9, y + n.y * b * 0.9, z + n.z * c * 0.9); if (inside(p, k)) continue;
    o.position.copy(p); n.x += rnd(-0.55, 0.55); n.y += rnd(-0.75, 0.35); n.z += rnd(-0.3, 0.6); n.normalize();
    o.up.set(rnd(-1, 1), rnd(-1, 1), 1).normalize(); o.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), n); o.rotateY(rnd(6.283)); if (new Vector3(0, 0, 1).applyQuaternion(o.quaternion).dot(n.set(-0.35, 0.45, 0.85)) < 0) o.rotateY(Math.PI); o.scale.setScalar(rnd(0.8, 1.3)); o.updateMatrix();
    leaves.setMatrixAt(i, o.matrix); leaves.setColorAt(i, col.set(shades[rnd(shades.length) | 0]).multiplyScalar(rnd(0.9, 1.12))); i++;
  }
  leaves.castShadow = leaves.receiveShadow = true; crown.add(leaves);

  const lemons = [];
  for (const [x, y, z] of [[-1.25, 2.62, 0.72], [-0.72, 2.45, 0.85], [-0.2, 2.35, 1.02], [0.42, 2.42, 0.98], [0.98, 2.5, 0.8], [1.42, 2.72, 0.6], [-0.95, 3.22, 0.86], [-0.3, 3.1, 1.08], [0.3, 3.2, 1.05], [0.88, 3.1, 0.88], [1.35, 3.35, 0.62], [-0.62, 3.78, 0.86], [0.05, 3.72, 1.02], [0.68, 3.8, 0.84], [-0.62, 4.35, 0.62], [0.2, 4.32, 0.68], [0.78, 4.42, 0.52], [0.08, 4.72, 0.44]]) {
    const g = group(put(lemon(rnd(0.135, 0.17)), 0, -0.2, 0, 0, rnd(3), rnd(-0.15, 0.15)), stick([0, 0.02, 0], [0, -0.06, 0], 0.012, 0.012, '#6E9448', 4));
    for (const a of [-1.1, 1.0]) { const l = new Mesh(leafGeo(0.26, 0.07), mat('#74AC4B', 'paper', { side: DoubleSide })); l.castShadow = true; g.add(put(l, 0, 0.0, 0.02, 0.35, 0, a)); }
    bake(g); crown.add(put(g, x, y, z)); lemons.push({ g, ph: rnd(6) });
  }
  root.add(crown); bake(crown, leaves, ...lemons.map((l) => l.g)); bake(root, crown);

  /* σημεία όπου πετάγονται ξερά κλαδιά */
  const spots = [[-1.42, 3.36, 0.62, -0.28, 1], [-1.5, 2.62, 0.78, 0.12, -1], [-1.02, 2.2, 1.05, 0.42, 1]];
  const tag = group(stick([0, 0, 0], [0.02, -0.26, 0], 0.008, 0.008, '#8b7a5c', 4));
  const card = board(rect(0.66, 0.29, 0.008), 0.025, '#FBF3DC', { kind: 'paper' });
  card.material = [new MeshLambertMaterial({ map: hint('Κόψε με!') }), card.material[1]];
  { const uv = card.geometry.attributes.uv, ps = card.geometry.attributes.position; for (let i = 0; i < 12; i++) uv.setXY(i, ps.getX(i) / 0.66 + 0.5, ps.getY(i) / 0.29 + 0.5); }
  tag.add(put(card, 0.02, -0.4, 0)); 
  return { root, crown, leaves, lemons, spots, tag };
}

export function buildCart() {
  const root = group(), W = '#4E8F98', wall = (w, h, t) => board(poly([[-w / 2 + t, 0], [w / 2 - t, 0], [w / 2, h], [-w / 2, h]]), 0.05, W, { edge: '#A9CDD0' });
  const tray = group();
  for (const s of [-1, 1]) tray.add(put(wall(1.35, 0.46, 0.16), 0, 0, s * 0.36, s * 0.16));
  tray.add(put(board(rect(0.72, 0.5), 0.05, W, { edge: '#A9CDD0' }), 0.6, 0.23, 0, 0, Math.PI / 2, -0.33), put(board(rect(0.72, 0.5), 0.05, W, { edge: '#A9CDD0' }), -0.6, 0.23, 0, 0, Math.PI / 2, 0.33), put(block(1.05, 0.05, 0.66, '#3F7680'), 0, 0.02, 0));
  put(tray, 0, 0.5, 0); root.add(tray);
  const wheel = group(board(oval(0.3, 0.3, 26), 0.13, C.ink, { ply: 2, edge: C.kraft, wave: 0.07 }), board(oval(0.17, 0.17, 18), 0.16, C.strawL), board(oval(0.05, 0.05, 10), 0.22, C.red));
  put(wheel, 0.74, 0.3, 0); root.add(wheel);
  for (const s of [-1, 1]) root.add(stick([0.74, 0.3, s * 0.13], [-1.28, 0.78, s * 0.33], 0.04, 0.04, C.kraftD), stick([-1.28, 0.78, s * 0.33], [-1.02, 0.72, s * 0.32], 0.058, 0.058, C.red), stick([-0.42, 0.55, s * 0.3], [-0.52, 0.0, s * 0.34], 0.04, 0.035, C.kraftD));
  // τα πρώτα κλαδιά, για να μη μοιάζει άδειο
  for (const [x, y, z, r] of [[-0.05, 0.86, 0.08, 0.35], [0.3, 0.92, -0.1, -0.5], [-0.25, 0.94, -0.12, 0.9]]) { const b = dryBranch(rnd(0.7, 1.1)); b.remove(b.userData.hit); b.scale.setScalar(0.74); root.add(put(b, x + 0.3, y, z, rnd(-0.3, 0.3), rnd(-0.4, 0.4), r * 0.6)); }
  return { root: bake(root) };
}

export function buildCrate() {
  const g = group(), w = 1.12, d = 0.72;
  for (const s of [-1, 1]) {
    for (let r = 0; r < 3; r++) g.add(put(board(rect(w, 0.13, 0.008), 0.045, r % 2 ? '#DDB983' : '#E6C693'), 0, 0.1 + r * 0.175, (s * d) / 2));
    for (let r = 0; r < 3; r++) g.add(put(board(rect(d, 0.13, 0.008), 0.045, '#D3AC74'), (s * w) / 2, 0.1 + r * 0.175, 0, 0, Math.PI / 2));
    for (const q of [-1, 1]) g.add(put(block(0.09, 0.56, 0.09, '#C79A62'), s * (w / 2 - 0.06), 0.28, q * (d / 2 - 0.06)));
  }
  g.add(put(block(w * 0.94, 0.05, d * 0.9, '#8d6a3f'), 0, 0.34, 0));
  for (let i = 0; i < 17; i++) {
    const row = i < 11 ? 0 : 1, x = row ? -0.32 + ((i - 11) % 3) * 0.32 : -0.42 + (i % 4) * 0.275, z = row ? (i - 11 < 3 ? 0.1 : -0.15) : -0.24 + ((i / 4) | 0) * 0.24;
    g.add(put(lemon(0.148), x + rnd(-0.02, 0.02), 0.5 + row * 0.18, z, rnd(3), rnd(3), 1.2 + rnd(0.6)));
  }
  for (const [x, z, a] of [[-0.3, 0.3, 0.8], [0.34, 0.28, -0.9], [0.05, 0.32, 0.2]]) { const l = new Mesh(leafGeo(0.32, 0.09), mat('#5E9A3E', 'paper', { side: DoubleSide })); l.castShadow = true; g.add(put(l, x, 0.6, z, 0.9, 0, a)); }
  return bake(g);
}

export function buildHen() {
  const root = group(), body = group(), head = group(), Wh = '#F3E9D3';
  const shape = [[-0.34, 0.3], [-0.2, 0.12], [-0.08, 0.02], [0.14, 0.0], [0.28, 0.14], [0.26, 0.3], [0.1, 0.26], [-0.14, 0.22]];
  body.add(board(poly(shape), 0.24, Wh, { ply: 2, wave: 0.06 }));
  for (const s of [-1, 1]) body.add(put(board(poly([[-0.17, 0.02], [0.1, 0.0], [0.13, 0.12], [-0.04, 0.15]]), 0.04, '#E0CFA9'), 0.0, 0.05, s * 0.14));
  for (const [a, c] of [[0.1, C.earth], [0.4, C.oliveD], [0.72, C.red]]) body.add(put(board(poly([[0, -0.045], [-0.26, -0.02], [-0.3, 0.05], [0, 0.045]]), 0.03, c, { kind: 'paper' }), -0.27, 0.24, 0, 0, 0, -a));
  head.add(put(block(0.17, 0.2, 0.17, Wh), 0, 0.06, 0), put(board(poly([[0, -0.04], [0.12, 0], [0, 0.04]]), 0.07, C.straw), 0.08, 0.06, 0), put(board(poly([[-0.08, 0], [-0.07, 0.09], [-0.03, 0.04], [0, 0.11], [0.04, 0.04], [0.08, 0.08], [0.08, 0]]), 0.04, C.red), 0, 0.15, 0), put(board(oval(0.03, 0.05, 8), 0.05, C.red), 0.09, -0.03, 0));
  for (const s of [-1, 1]) head.add(put(board(oval(0.017, 0.017, 8), 0.01, C.ink, { plain: true }), 0.035, 0.085, s * 0.09));
  put(head, 0.24, 0.3, 0); body.add(head); put(body, 0, 0.2, 0); root.add(body);
  for (const s of [-1, 1]) root.add(stick([0.02, 0.22, s * 0.06], [0.03, 0.02, s * 0.06], 0.013, 0.013, C.straw, 4), put(board(rect(0.12, 0.05), 0.012, C.straw, { plain: true }), 0.06, 0.02, s * 0.06, Math.PI / 2));
  bake(head); bake(body, head); bake(root, body);
  return { root, body, head };
}
