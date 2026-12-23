// Χαρτόνι από κώδικα: όλες οι υφές ζωγραφίζονται σε canvas, δεν φορτώνεται καμία εικόνα.
import {
  BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, CylinderGeometry, DoubleSide, ExtrudeGeometry, Group, LatheGeometry,
  Matrix3, Matrix4, Mesh, MeshBasicMaterial, MeshLambertMaterial, Path, RepeatWrapping, Shape, SRGBColorSpace, Vector2, Vector3,
} from 'three';

// Σταθερή «τυχαιότητα», ώστε η στατική εικόνα και το 3D να βγαίνουν ίδια.
let seed = 20261223;
export function rnd(a = 1, b) {
  seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  const r = ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  return b === undefined ? r * a : a + r * (b - a);
}

export const C = {
  olive: '#4C7A33', oliveD: '#2F5120', oliveL: '#86A857', leaf: '#4F7F37', leafD: '#2E5424',
  straw: '#E3A72F', strawL: '#F2C766', strawD: '#B9801A', earth: '#6B4423', cream: '#F6F0E1',
  paper: '#FBF7EE', ink: '#1F1F1A', skin: '#FACBA2', skinD: '#F0B587', brown: '#5A3A1E',
  red: '#C9492D', kraft: '#D3A76E', kraftD: '#B58650', lemon: '#FFD92E', steel: '#C9CFD3',
};

function draw(w, h, fn) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  fn(c.getContext('2d'), w, h);
  return c;
}
function texture(canvas, srgb = true) {
  const t = new CanvasTexture(canvas);
  t.wrapS = t.wrapT = RepeatWrapping;
  t.anisotropy = 4;
  if (srgb) t.colorSpace = SRGBColorSpace;
  return t;
}

const TILE = 1.6;
function fibres(g, w, h, n, flutes, spots = 46) {
  g.fillStyle = '#f8f8f8'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < spots; i++) {
    const x = rnd(w), y = rnd(h), r = rnd(30, 120), dark = rnd() < 0.55;
    for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) {
      const gr = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, r);
      gr.addColorStop(0, dark ? 'rgba(70,45,20,.055)' : 'rgba(255,255,255,.18)');
      gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
    }
  }
  if (flutes) for (let i = 0; i < 40; i++) {
    g.fillStyle = `rgba(60,38,14,${rnd(0.05, 0.12)})`;
    g.fillRect((i * w) / 40, 0, w / 95, h);
  }
  for (let i = 0; i < n; i++) {
    const x = rnd(w), y = rnd(h), a = rnd(Math.PI), l = rnd(3, 15);
    g.strokeStyle = rnd() < 0.55 ? `rgba(60,36,12,${rnd(0.06, 0.2)})` : `rgba(255,255,255,${rnd(0.1, 0.4)})`;
    g.lineWidth = rnd(0.5, 1.3);
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
  }
  for (let i = 0; i < n / 6; i++) {
    g.fillStyle = `rgba(50,30,10,${rnd(0.1, 0.35)})`;
    g.fillRect(rnd(w), rnd(h), rnd(0.7, 1.9), rnd(0.7, 1.9));
  }
}
function relief(g, w, h, flutes) {
  g.fillStyle = '#808080'; g.fillRect(0, 0, w, h);
  if (flutes) for (let x = 0; x < w; x++) {
    const v = Math.round(128 + 26 * Math.sin((x / w) * 40 * Math.PI * 2));
    g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(x, 0, 1, h);
  }
  for (let i = 0; i < 5200; i++) {
    const v = rnd() < 0.5 ? 0 : 255;
    g.fillStyle = `rgba(${v},${v},${v},${rnd(0.04, 0.16)})`;
    g.fillRect(rnd(w), rnd(h), rnd(1, 5), rnd(1, 3));
  }
}

const maps = {};
function buildMaps() {
  maps.kraft = texture(draw(512, 512, (g, w, h) => fibres(g, w, h, 2600, true)));
  maps.kraftB = texture(draw(512, 512, (g, w, h) => relief(g, w, h, true)), false);
  maps.paper = texture(draw(512, 512, (g, w, h) => fibres(g, w, h, 1900, false)));
  maps.sky = texture(draw(512, 512, (g, w, h) => fibres(g, w, h, 900, false, 0)));
  maps.paperB = texture(draw(512, 512, (g, w, h) => relief(g, w, h, false)), false);
  // Το «κυματιστό» εσωτερικό του χαρτονιού, για κάθε κομμένη άκρη.
  maps.edge = texture(draw(256, 64, (g, w, h) => {
    g.fillStyle = '#8b6a45'; g.fillRect(0, 0, w, h);
    g.lineCap = 'round';
    for (const [lw, col] of [[13, '#b99a73'], [8, '#f1e3ca']]) {
      g.strokeStyle = col; g.lineWidth = lw; g.beginPath();
      for (let x = -8; x <= w + 8; x += 2) g.lineTo(x, h / 2 + Math.sin((x / w) * 4 * Math.PI * 2) * (h / 2 - 11));
      g.stroke();
    }
    g.fillStyle = '#efe2ca'; g.fillRect(0, 0, w, 8); g.fillRect(0, h - 8, w, 8);
  }));
  maps.weave = texture(draw(256, 256, (g, w, h) => {
    g.fillStyle = '#d9d2c0'; g.fillRect(0, 0, w, h);
    const s = 32;
    for (let y = 0; y < h / s; y++) for (let x = 0; x < w / s; x++) {
      const v = rnd(225, 255) | 0, flip = (x + y) % 2;
      g.fillStyle = `rgb(${v},${v - 6},${v - 22})`;
      g.fillRect(x * s + 1.5, y * s + 1.5, s - 3, s - 3);
      g.strokeStyle = 'rgba(90,60,10,.33)'; g.lineWidth = 1.4;
      for (let k = 1; k < 4; k++) {
        g.beginPath();
        if (flip) { g.moveTo(x * s + (k * s) / 4, y * s + 2); g.lineTo(x * s + (k * s) / 4, y * s + s - 2); }
        else { g.moveTo(x * s + 2, y * s + (k * s) / 4); g.lineTo(x * s + s - 2, y * s + (k * s) / 4); }
        g.stroke();
      }
    }
  }));
  for (const k of ['kraft', 'kraftB', 'paper', 'paperB']) maps[k].repeat.set(1, 1);
}

const cache = new Map();
export function mat(color, kind = 'kraft', extra) {
  if (!maps.kraft) buildMaps();
  const key = color + kind + (extra ? JSON.stringify(extra) : '');
  if (cache.has(key)) return cache.get(key);
  const o = { color, map: maps[kind] };
  if (kind === 'kraft') { o.bumpMap = maps.kraftB; o.bumpScale = 1.6; }
  if (kind === 'paper') { o.bumpMap = maps.paperB; o.bumpScale = 1.1; }
  const m = kind === 'sky' ? new MeshBasicMaterial({ color, map: maps.sky, toneMapped: false }) : new MeshLambertMaterial({ ...o, ...extra });
  cache.set(key, m);
  return m;
}

/* ---------- σχήματα ---------- */
export function poly(pts, jitter = 0) {
  return new Shape(pts.map(([x, y]) => new Vector2(x + rnd(-jitter, jitter), y + rnd(-jitter, jitter))));
}
export const rect = (w, h, j = 0) => poly([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], j);
export function oval(rx, ry, n = 20) {
  const p = [];
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; p.push([Math.cos(a) * rx, Math.sin(a) * ry]); }
  return poly(p);
}
// Διαβάζει path του SVG μασκότ (M L Q C Z, απόλυτες συντεταγμένες).
export function svg(d, cx, cy, s) {
  const t = d.match(/[MLQCZ]|-?[\d.]+/g), sh = new Shape();
  let i = 0, cmd = 'M';
  const X = () => (parseFloat(t[i++]) - cx) * s, Y = () => (cy - parseFloat(t[i++])) * s;
  while (i < t.length) {
    if (/[A-Z]/.test(t[i])) cmd = t[i++];
    if (cmd === 'Z') break;
    if (cmd === 'M') { sh.moveTo(X(), Y()); cmd = 'L'; }
    else if (cmd === 'L') sh.lineTo(X(), Y());
    else if (cmd === 'Q') sh.quadraticCurveTo(X(), Y(), X(), Y());
    else if (cmd === 'C') sh.bezierCurveTo(X(), Y(), X(), Y(), X(), Y());
  }
  return sh;
}
export function hole(shape, pts) { shape.holes.push(new Path(pts.map(([x, y]) => new Vector2(x, y)))); return shape; }

const uvGen = (shape, curve, depth, ply, wave, tile) => {
  // μήκος πάνω στην περίμετρο, ώστε το κύμα της τομής να μην τεντώνεται στις καμπύλες
  const at = new Map(), key = (x, y) => `${x.toFixed(4)},${y.toFixed(4)}`, { shape: pts, holes } = shape.extractPoints(curve);
  for (const ring of [pts, ...holes]) { let l = 0; ring.forEach((p, i) => { if (i) l += p.distanceTo(ring[i - 1]); at.set(key(p.x, p.y), l); }); }
  return {
    generateTopUV: (_, v, a, b, c) => [a, b, c].map((i) => new Vector2(v[i * 3] / tile, v[i * 3 + 1] / tile)),
    generateSideWallUV: (_, v, a, b, c, d) => {
      const len = Math.hypot(v[a * 3] - v[b * 3], v[a * 3 + 1] - v[b * 3 + 1]), ua = at.get(key(v[a * 3], v[a * 3 + 1])) ?? 0;
      let ub = at.get(key(v[b * 3], v[b * 3 + 1])) ?? ua + len; if (Math.abs(Math.abs(ub - ua) - len) > 1e-3) ub = ua + len;
      const z = (i) => (v[i * 3 + 2] / depth) * ply, w = wave * 4;
      return [new Vector2(ua / w, z(a)), new Vector2(ub / w, z(b)), new Vector2(ub / w, z(c)), new Vector2(ua / w, z(d))];
    },
  };
};

// Κομμένο φύλλο χαρτονιού: λεία όψη μπροστά-πίσω, κυματιστή τομή γύρω γύρω.
export function board(shape, depth, color, o = {}) {
  const g = new ExtrudeGeometry(shape, {
    depth, bevelEnabled: false, curveSegments: o.curve || 8, UVGenerator: uvGen(shape, o.curve || 8, depth, o.ply || 1, o.wave || 0.1, o.tile || TILE),
  });
  g.translate(0, 0, -depth / 2);
  const m = new Mesh(g, [mat(color, o.kind || 'kraft'), o.plain ? mat(color, 'paper') : mat(o.edge || color, 'edge')]);
  m.castShadow = o.cast !== false; m.receiveShadow = true;
  return m;
}
// Διπλωμένο κουτί, με ελαφρά στραβές γωνίες σαν κομμένο στο χέρι.
export function block(w, h, d, color, o = {}) {
  const g = new BoxGeometry(w, h, d), p = g.attributes.position, uv = g.attributes.uv, j = o.jitter ?? 0.012, off = new Map();
  for (let i = 0; i < p.count; i++) {
    const k = [p.getX(i), p.getY(i), p.getZ(i)].map((n) => n.toFixed(3)).join();
    if (!off.has(k)) off.set(k, [rnd(-j, j), rnd(-j, j), rnd(-j, j), 1]);
    const f = off.get(k), taper = p.getY(i) > 0 ? (o.top ?? 1) : 1;
    const side = Math.floor(i / 4), su = side < 2 ? d : w, sv = side === 2 || side === 3 ? d : h;
    uv.setXY(i, (uv.getX(i) * su) / TILE + side * 0.21, (uv.getY(i) * sv) / TILE);
    p.setXYZ(i, p.getX(i) * taper + f[0], p.getY(i) + f[1], p.getZ(i) * taper + f[2]);
  }
  g.computeVertexNormals();
  const m = new Mesh(g, mat(color, o.kind || 'kraft'));
  m.castShadow = o.cast !== false; m.receiveShadow = true;
  return m;
}
export function lathe(pts, seg, color, o = {}) {
  if (pts[0][1] > pts.at(-1)[1]) pts = pts.slice().reverse(); // κάθετες προς τα έξω, αλλιώς σκιάζει τον εαυτό του
  const g = new LatheGeometry(pts.map(([x, y]) => new Vector2(x, y)), seg);
  if (o.uv) { const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * o.uv[0], uv.getY(i) * o.uv[1]); }
  const m = new Mesh(g, mat(color, o.kind || 'paper', { side: DoubleSide, ...(o.flat ? { flatShading: true } : {}) }));
  m.castShadow = o.cast !== false; m.receiveShadow = true;
  return m;
}
export function stick(from, to, r0, r1, color, seg = 6) {
  const a = new Vector3(...from), b = new Vector3(...to), len = a.distanceTo(b);
  const m = new Mesh(new CylinderGeometry(r1, r0, len, seg), mat(color, 'paper', { flatShading: true }));
  m.position.copy(a).add(b).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), b.sub(a).normalize());
  m.castShadow = m.receiveShadow = true;
  return m;
}
export const tape = (w, h) => { const t = board(rect(w, h, 0.012), 0.012, '#EFE4C8', { kind: 'paper', plain: true, cast: false }); return t; };
export function put(o, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); return o; }
export function group(...c) { const g = new Group(); if (c.length) g.add(...c); return g; }

// Ενώνει όσα κομμάτια δεν κινούνται μεταξύ τους σε ένα πλέγμα ανά υλικό (λιγότερες σχεδιάσεις ανά καρέ).
export function bake(root, ...keep) {
  root.updateWorldMatrix(true, true);
  const inv = new Matrix4().copy(root.matrixWorld).invert(), M = new Matrix4(), N = new Matrix3(), v = new Vector3(), bins = new Map(), gone = [];
  (function walk(o) {
    if (keep.includes(o)) return;
    if (o.isMesh && !o.isInstancedMesh && !o.userData.hit) {
      M.multiplyMatrices(inv, o.matrixWorld); N.getNormalMatrix(M); const flip = M.determinant() < 0;
      const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry, P = g.attributes.position, Q = g.attributes.normal, U = g.attributes.uv;
      const parts = Array.isArray(o.material) ? g.groups.map((q) => [o.material[q.materialIndex], q.start, q.count]) : [[o.material, 0, P.count]];
      for (const [m, s, c] of parts) {
        const k = m.uuid + o.castShadow + o.receiveShadow; if (!bins.has(k)) bins.set(k, { m, cast: o.castShadow, recv: o.receiveShadow, p: [], n: [], u: [] });
        const b = bins.get(k);
        for (let i = 0; i < c; i++) { const j = s + (flip ? i - (i % 3) + [0, 2, 1][i % 3] : i); v.fromBufferAttribute(P, j).applyMatrix4(M); b.p.push(v.x, v.y, v.z); v.fromBufferAttribute(Q, j).applyMatrix3(N).normalize(); b.n.push(v.x, v.y, v.z); b.u.push(U.getX(j), U.getY(j)); }
      }
      gone.push(o);
    }
    o.children.slice().forEach(walk);
  })(root);
  for (const o of gone) { if (o !== root) o.removeFromParent(); o.geometry.dispose(); }
  for (const b of bins.values()) {
    const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(b.p), 3)); g.setAttribute('normal', new BufferAttribute(new Float32Array(b.n), 3)); g.setAttribute('uv', new BufferAttribute(new Float32Array(b.u), 2));
    const m = new Mesh(g, b.m); m.castShadow = b.cast; m.receiveShadow = b.recv; root.add(m);
  }
  return root;
}
