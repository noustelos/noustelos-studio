// Το τοπίο του Διακοπτού, στημένο σαν σκηνικό: ουρανός, βουνά, Κορινθιακός, Οδοντωτός, χωράφι.
import { CylinderGeometry, IcosahedronGeometry, InstancedMesh, Matrix4, Mesh, Object3D, Color, PlaneGeometry } from 'three';
import { bake, C, block, board, group, hole, mat, oval, poly, put, rect, rnd, stick } from './paper.js';

export const EYE = 3.2, D0 = 15.2;
// Από «σημείο στην οθόνη» σε σημείο στο βάθος z, για να στήνονται τα επίπεδα με το μάτι.
const at = (sx, sy, z) => { const k = (D0 - z) / D0; return [sx * k, EYE + (sy - EYE) * k]; };
const flat = (z, pts, color, o = {}) => {
  const m = board(poly(pts.map(([x, y]) => at(x, y, z))), o.depth || 0.3, color, { wave: 0.17, tile: (1.9 * (D0 - z)) / D0, ...o });
  m.position.z = z;
  return m;
};
function ridge(x0, x1, step, fn, floor) {
  const p = [[x1, floor], [x0, floor]];
  for (let x = x0; x <= x1 + 0.001; x += step) p.push([x, fn(x) ]);
  return p;
}
const lerpPeaks = (peaks) => (x) => {
  for (let i = 1; i < peaks.length; i++) if (x <= peaks[i][0]) {
    const [a, b] = [peaks[i - 1], peaks[i]], t = (x - a[0]) / (b[0] - a[0]);
    return a[1] + (b[1] - a[1]) * t + rnd(-0.05, 0.05);
  }
  return peaks.at(-1)[1];
};

function cloud(w) {
  const p = [], n = 5;
  for (let i = 0; i < n; i++) {
    const cx = (i / (n - 1) - 0.5) * w * 0.76, r = w * (0.13 + 0.09 * Math.sin((i / (n - 1)) * Math.PI));
    for (let k = 0; k <= 6; k++) { const a = Math.PI * (0.92 - (k / 6) * 0.84); p.push([cx + Math.cos(a) * r, Math.sin(a) * r * 1.15]); }
  }
  p.push([w * 0.52, -w * 0.045], [-w * 0.52, -w * 0.045]);
  return poly(p);
}

function train() {
  const g = group();
  for (const [i, x] of [-0.98, 0.98].entries()) {
    const car = group(
      put(block(1.8, 0.62, 0.8, C.red), 0, 0.62, 0),
      put(board(rect(1.82, 0.17), 0.84, C.cream), 0, 0.45, 0),
      put(board(poly([[-0.97, 0], [0.97, 0], [0.86, 0.13], [-0.86, 0.13]]), 0.92, C.cream), 0, 0.93, 0),
      put(block(1.7, 0.12, 0.7, C.ink), 0, 0.27, 0),
    );
    for (let k = 0; k < 4; k++) car.add(put(board(rect(0.29, 0.27, 0.01), 0.03, '#2E4650', { kind: 'paper' }), -0.63 + k * 0.42, 0.72, 0.41));
    for (const wx of [-0.6, 0.6]) car.add(put(board(oval(0.17, 0.17, 14), 0.08, C.ink, { edge: C.kraft }), wx, 0.17, 0.36));
    if (i) car.add(put(board(oval(0.08, 0.08, 10), 0.05, C.strawL), 0.91, 0.5, 0.22, 0, Math.PI / 2));
    car.position.x = x;
    g.add(car);
  }
  return g;
}

export function cypress(h, color) {
  const g = group(), s = poly([[0, h], [h * 0.09, h * 0.72], [h * 0.125, h * 0.38], [h * 0.08, h * 0.1], [-h * 0.08, h * 0.1], [-h * 0.12, h * 0.4], [-h * 0.085, h * 0.74]], h * 0.008);
  g.add(board(s, 0.1, color), put(board(s, 0.1, color), 0, 0, 0, 0, Math.PI / 2), stick([0, 0, 0], [0, h * 0.14, 0], 0.05, 0.05, C.earth));
  return g;
}
export function bushTree(r, color, fruit) {
  const g = group(stick([0, 0, 0], [0.03, r * 1.2, 0], r * 0.16, r * 0.1, C.earth));
  const geo = new IcosahedronGeometry(r, 1), p = geo.attributes.position, off = {};
  for (let i = 0; i < p.count; i++) {
    const k = `${p.getX(i).toFixed(2)}${p.getY(i).toFixed(2)}${p.getZ(i).toFixed(2)}`;
    const f = (off[k] ??= rnd(0.88, 1.12));
    p.setXYZ(i, p.getX(i) * f, p.getY(i) * f * 0.86, p.getZ(i) * f);
  }
  geo.computeVertexNormals();
  const ball = new Mesh(geo, mat(color, 'paper', { flatShading: true }));
  ball.castShadow = ball.receiveShadow = true;
  g.add(put(ball, 0, r * 1.75, 0));
  if (fruit) for (let i = 0; i < 8; i++) {
    const a = rnd(-1.1, 1.1), b = rnd(-0.6, 0.7), l = new Mesh(new IcosahedronGeometry(r * 0.13, 0), mat(C.lemon, 'paper', { flatShading: true }));
    g.add(put(l, Math.sin(a) * Math.cos(b) * r, r * 1.75 + Math.sin(b) * r * 0.86, Math.cos(a) * Math.cos(b) * r));
  }
  return g;
}

function house() {
  const g = group(
    put(block(2.1, 1.25, 1.3, '#F1E6CE'), 0, 0.62, 0),
    put(board(rect(0.42, 0.75, 0.01), 0.06, '#4E7F8C'), -0.45, 0.38, 0.67),
    put(board(rect(0.38, 0.4, 0.01), 0.06, '#4E7F8C'), 0.45, 0.72, 0.67),
    put(board(poly([[-1.05, 0], [1.05, 0], [0, 0.62]]), 1.28, '#F1E6CE'), 0, 1.22, 0),
    put(block(0.26, 0.55, 0.26, '#E6D6B6'), 0.6, 1.75, -0.2),
  );
  for (const s of [-1, 1]) g.add(put(board(rect(1.42, 1.62, 0.02), 0.11, '#C4603B', { edge: '#D98A5E' }), s * 0.6, 1.6, 0, Math.PI / 2, s * 0.53, 0));
  return g;
}

export function buildLandscape(scene) {
  const L = { waves: [], clouds: [] };

  const still = group(); scene.add(still); // ό,τι δεν κινείται
  /* ουρανός: σκισμένες λωρίδες χαρτιού, με άσπρη «ίνα» στο σκίσιμο */
  const sky = new Mesh(new PlaneGeometry(220, 130), mat('#8CC4D2', 'sky'));
  { const uv = sky.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 26, uv.getY(i) * 15); }
  sky.position.set(0, 22, -46); still.add(sky);
  for (const [z, y, c, amp] of [[-42, 6.15, '#A3D0D8', 0.2], [-39, 5.1, '#BFDEDC', 0.16], [-36, 4.2, '#DDEBD8', 0.13], [-33, 3.45, '#F7EBCB', 0.1]]) {
    const ph = rnd(6), f = (x) => y + Math.sin(x * 0.8 + ph) * amp + Math.sin(x * 2.3 + ph * 2) * amp * 0.4;
    const o = { kind: 'sky', plain: true, cast: false };
    still.add(flat(z - 0.6, ridge(-16, 16, 0.12, (x) => f(x) + 0.045 + rnd(0.05), 1), '#FBF7EE', o), flat(z, ridge(-16, 16, 0.24, (x) => f(x) + rnd(-0.02, 0.02), 1), c, o));
  }
  /* ήλιος: ο κίτρινος δίσκος του σημερινού hero, πίσω από το κεφάλι του */
  const [sx, sy] = at(1.12, 3.8, -31);
  still.add(put(board(oval(3.75, 3.75, 56), 0.4, '#FAC850', { kind: 'sky', plain: true, cast: false, tile: 5 }), sx, sy, -31), put(board(oval(3.95, 3.95, 56), 0.2, '#FBF1D6', { kind: 'sky', plain: true, cast: false }), sx, sy, -31.4));

  /* απέναντι στεριά, χιονισμένος Χελμός */
  still.add(flat(-27, ridge(-14, 1.6, 0.35, lerpPeaks([[-14, 3.1], [-9, 3.7], [-6.4, 3.2], [-4, 3.55], [-2, 2.95], [-0.4, 3.12], [1.6, 2.3]]), 1), '#A9C6CE'));
  const helmos = [[-1.4, 2.2], [0.6, 2.9], [1.5, 3.05], [2.1, 3.5], [2.68, 4.12], [3.1, 3.72], [3.5, 3.6], [4.2, 4.3], [4.8, 3.95], [5.6, 4.75], [6.9, 3.9], [8.4, 4.4], [10.5, 3.4], [14, 3.2]];
  const hf = lerpPeaks(helmos), top = [];
  for (let x = -1.4; x <= 14; x += 0.2) top.push([x, hf(x)]);
  still.add(flat(-24, [[14, 1], [-1.4, 1], ...top], '#8FA9BB'));
  const snowLine = (x) => 3.42 + (Math.abs((x * 2.4) % 1.0 - 0.5) - 0.25) * 0.5;
  let run = [];
  for (const [x, y] of [...top, [99, 0]]) {
    if (y > snowLine(x) + 0.05) run.push([x, y + 0.02]);
    else { if (run.length > 2) still.add(flat(-23.7, [...run, ...run.slice(1, -1).reverse().map(([a]) => [a, snowLine(a)])], '#FFFDF6', { kind: 'paper', depth: 0.2 })); run = []; }
  }

  /* Κορινθιακός */
  for (const [i, [z, y, c]] of [[-20, 2.42, '#86C3C9'], [-18, 2.16, '#5FAAB6'], [-16, 1.88, '#3F909F']].entries()) {
    const w = flat(z, ridge(-14, 7, 0.09, (x) => y + Math.abs(Math.sin(x * 3.4 + i)) * 0.075, 0.4), c);
    scene.add(w); L.waves.push({ m: w, i });
  }
  const boat = group(
    board(poly([[-0.75, 0.28], [0.75, 0.28], [0.5, -0.12], [-0.5, -0.12]]), 0.3, C.red),
    put(board(poly([[0.05, 0.4], [0.05, 1.75], [0.85, 0.4]]), 0.05, C.paper, { kind: 'paper' })),
    put(board(poly([[-0.05, 0.4], [-0.05, 1.45], [-0.55, 0.4]]), 0.05, C.strawL, { kind: 'paper' })),
    stick([0, 0.2, 0], [0, 1.85, 0], 0.03, 0.03, C.earth),
  );
  const [bx, by] = at(-0.15, 2.22, -17);
  put(boat, bx, by, -17); scene.add(boat); L.boat = boat; L.boatY = by; L.boatX = bx;

  /* πλαγιές του Βουραϊκού */
  still.add(flat(-14.5, ridge(0.9, 14, 0.4, lerpPeaks([[0.9, 1.4], [2.4, 2.2], [3.6, 2.55], [5, 2.5], [6.4, 3.05], [9, 3.5], [14, 3.9]]), 0.6), '#B9C68E'));
  still.add(flat(-12.6, ridge(2.6, 14, 0.4, lerpPeaks([[2.6, 1.3], [4.2, 1.85], [5.6, 2.2], [7.4, 2.7], [10, 3.0], [14, 3.4]]), 0.6), '#9CB56C'));

  /* Οδοντωτός πάνω σε γέφυρα με καμάρες· η τομή του χαρτονιού γίνεται η οδοντωτή ράγα */
  const zT = -10.4, k = (D0 - zT) / D0, ang = 0.075, bridge = rectLong(-26, 26, -4, 0);
  function rectLong(a, b, c, d) { return poly([[a, c], [b, c], [b, d], [a, d]]); }
  for (let x = -25; x < 25; x += 1.9) {
    const p = [[x + 0.24, -3.9], [x + 0.24, -1.25]];
    for (let a = 0; a <= 8; a++) p.push([x + 0.95 - Math.cos((a / 8) * Math.PI) * 0.71, -1.25 + Math.sin((a / 8) * Math.PI) * 0.75]);
    p.push([x + 1.66, -3.9]);
    hole(bridge, p.reverse());
  }
  const [tx, ty] = at(1, 1.72, zT), line = group(
    board(bridge, 0.9, '#D8C29A'),
    put(board(rectLong(-26, 26, 0, 0.1), 1.05, C.kraftD)),
    put(board(rectLong(-26, 26, 0.1, 0.2), 0.16, C.kraft, { wave: 0.05 }), 0, 0, 0),
  );
  const tr = train(); tr.scale.setScalar(0.92); tr.position.y = 0.12; line.add(tr);
  put(line, tx, ty, zT, 0, 0, ang); scene.add(line);
  L.train = tr;

  /* χωράφι: ένα χοντρό φύλλο χαρτόνι με πράσινα κομμάτια από πάνω */
  const field = board(poly([[-30, -9.2], [30, -9.2], [30, 2.8], [-30, 2.8]]), 0.62, C.kraft, { ply: 3, wave: 0.12, cast: false });
  put(field, 0, -0.31, 0, Math.PI / 2); field.scale.y = 1; still.add(field);
  const greens = ['#8FAE5B', '#7E9F4C', '#9DB866'];
  const patch = (cx, cz, rx, rz, c) => {
    const p = [], n = 26, ph = rnd(6);
    for (let i = 0; i < n; i++) { const a = (i / n) * 6.283, r = 1 + 0.1 * Math.sin(a * 3 + ph) + 0.06 * Math.sin(a * 7 + ph) + rnd(-0.03, 0.03); p.push([cx + Math.cos(a) * rx * r, Math.max(-9, Math.min(2.72, cz + Math.sin(a) * rz * r))]); }
    const m = board(poly(p), 0.05, c, { cast: false, wave: 0.07, kind: 'paper' });
    still.add(put(m, 0, 0.022 + rnd(0.012), 0, Math.PI / 2));
  };
  patch(-7.5, -3.5, 5.6, 4.6, greens[0]); patch(7.6, -4.6, 6.4, 3.8, greens[1]); patch(0.2, -6.4, 5.2, 2.2, greens[2]);
  patch(4.75, 0.35, 2.05, 1.5, greens[0]); patch(-4.6, 1.75, 2.7, 1.0, greens[1]); patch(9.8, 1.5, 2.4, 1.2, greens[2]); patch(0.35, 2.25, 1.15, 0.5, greens[0]);

  /* ξερολιθιά */
  for (const [x0, x1] of [[-14, 0.2], [2.9, 16]]) for (let row = 0; row < 3; row++) {
    for (let x = x0 + (row % 2) * 0.2; x < x1 - row * 0.12;) {
      const w = rnd(0.34, 0.62), s = block(w, rnd(0.2, 0.25), rnd(0.35, 0.5), ['#CDBFA2', '#B9AA8C', '#DACDB2', '#A89A80'][(rnd(4)) | 0], { jitter: 0.03 });
      still.add(put(s, x + w / 2, 0.12 + row * 0.215, -6.2 + rnd(-0.04, 0.04), 0, rnd(-0.06, 0.06), rnd(-0.04, 0.04)));
      x += w + 0.015;
    }
  }

  /* σπίτι, κυπαρίσσια, ο υπόλοιπος λεμονεώνας */
  const h = house(); put(h, 9.6, 0, -8.0, 0, -0.32); h.scale.setScalar(1.12); still.add(h);
  for (const [x, z, s] of [[11.7, -8.4, 3.4], [7.9, -8.7, 2.8], [-5.2, -8.4, 3.0], [-6.0, -8.7, 2.3], [12.9, -8.2, 2.7]]) still.add(put(cypress(s, x > 0 ? '#3F6636' : '#4B7340'), x, 0, z, 0, rnd(1)));
  for (const [x, z, r] of [[-3.3, -7.3, 0.62], [-1.2, -7.9, 0.58], [1.0, -7.5, 0.55], [3.5, -7.7, 0.62], [5.8, -7.4, 0.6], [-7.6, -4.4, 0.8], [8.4, -4.2, 0.78], [-10.4, -5.0, 0.85], [11.8, -4.6, 0.85]]) still.add(put(bushTree(r, ['#5E8A3F', '#6B9548', '#54803B'][rnd(3) | 0], true), x, 0, z, 0, rnd(-0.4, 0.4)));

  /* σύννεφα κρεμασμένα με σπάγκο */
  for (const [x, y, z, w, sp] of [[-6.3, 4.35, -20, 3.0, 0.5], [-0.35, 4.75, -18, 1.9, 0.8], [2.85, 4.62, -17, 1.6, 0.6], [7.9, 4.6, -22, 3.2, 0.6], [1.6, 7.3, -21, 3.4, 0.7], [5.2, 6.4, -19, 3.4, 0.55]]) {
    const [cx, cy] = at(x, y, z), g = group(
      board(cloud(w), 0.16, C.paper, { kind: 'paper' }), put(board(cloud(w * 0.62), 0.16, '#EFE8D6', { kind: 'paper' }), w * 0.18, -0.1, 0.3),
      stick([-w * 0.2, 0.3, 0], [-w * 0.2, 24, 0], 0.014, 0.014, '#8b7a5c', 4), stick([w * 0.22, 0.3, 0], [w * 0.22, 24, 0], 0.014, 0.014, '#8b7a5c', 4));
    put(g, cx, cy, z); scene.add(g); L.clouds.push({ g, x: cx, sp });
  }

  grass(scene);
  scraps(still);
  bake(still); bake(boat); bake(line, tr); bake(tr); L.clouds.forEach((c) => bake(c.g));

  L.update = (t) => {
    for (const w of L.waves) { w.m.position.x = Math.sin(t * 0.55 + w.i * 2.1) * 0.34; w.m.position.y = Math.sin(t * 0.8 + w.i) * 0.05; }
    boat.position.set(L.boatX + Math.sin(t * 0.13) * 0.8, L.boatY + Math.sin(t * 0.8 + 1) * 0.07, -17); boat.rotation.z = Math.sin(t * 0.9) * 0.05;
    for (const c of L.clouds) { c.g.position.x = c.x + Math.sin(t * 0.1 * c.sp + c.x) * 1.1; c.g.rotation.z = Math.sin(t * 0.5 * c.sp + c.x) * 0.02; }
    // ανεβαίνει προς τα Καλάβρυτα, σταματά έξω από το κάδρο, ξανακατεβαίνει
    const cyc = (t + 9) % 46, up = cyc < 23, q = Math.min(1, (up ? cyc : cyc - 23) / 19);
    tr.position.x = (up ? -15 + 34 * q : 19 - 34 * q);
    tr.position.y = 0.12 + Math.abs(Math.sin(t * 7)) * 0.012;
  };
  return L;
}

/* φύλλα χόρτου, ξινήθρες (κίτρινα λουλουδάκια του χειμώνα) */
function grass(scene) {
  const blade = board(poly([[-0.035, 0], [0.035, 0], [0.012, 0.3], [-0.01, 0.34]]), 0.012, '#ffffff', { kind: 'paper', plain: true }).geometry;
  blade.clearGroups();
  const o = new Object3D(), n = 820, inst = new InstancedMesh(blade, mat('#ffffff', 'paper'), n), col = new Color();
  for (let i = 0; i < n;) {
    const x = rnd(-11, 12), z = rnd(-5.6, 2.6);
    if (x > -0.6 && x < 4.4 && z > -0.9 && z < 2.25) continue;
    const c = 3 + (rnd(4) | 0), big = rnd(0.7, 1.25);
    for (let k = 0; k < c && i < n; k++, i++) {
      put(o, x + rnd(-0.09, 0.09), 0.03, z + rnd(-0.05, 0.05), rnd(-0.25, 0.25), rnd(3), rnd(-0.42, 0.42));
      o.scale.setScalar(big * rnd(0.7, 1.1)); o.updateMatrix(); inst.setMatrixAt(i, o.matrix);
      inst.setColorAt(i, col.set(['#5F8A39', '#7DA44A', '#4B7431', '#93B55A'][rnd(4) | 0]));
    }
  }
  inst.castShadow = inst.receiveShadow = true; scene.add(inst);

  const m = new Matrix4(), f = 52, petals = [];
  for (let k = 0; k < 5; k++) { const a = (k / 5) * 6.283; for (let q = 0; q < 5; q++) petals.push([Math.cos(a + (q - 2) * 0.24) * (0.055 + 0.05 * Math.cos((q - 2) * 0.7)), Math.sin(a + (q - 2) * 0.24) * (0.055 + 0.05 * Math.cos((q - 2) * 0.7))]); }
  const fg = board(poly(petals), 0.014, '#fff', { kind: 'paper', plain: true }).geometry; fg.clearGroups();
  const flowers = new InstancedMesh(fg, mat('#F9D94A', 'paper'), f), stems = new InstancedMesh(new CylinderGeometry(0.01, 0.013, 1, 4).translate(0, 0.5, 0), mat('#6E9448', 'paper'), f);
  for (let i = 0; i < f;) {
    const x = rnd(-7, 9), z = rnd(-4, 2.55);
    if (x > -0.8 && x < 5.9 && z > -0.8) continue;
    const h = rnd(0.17, 0.32);
    put(o, x, 0.03, z, 0, 0, 0); o.scale.set(1, h, 1); o.updateMatrix(); stems.setMatrixAt(i, o.matrix);
    put(o, x, 0.03 + h, z + 0.02, rnd(-0.7, -0.2), rnd(-0.5, 0.5), rnd(3)); o.scale.setScalar(rnd(0.7, 1.05)); o.updateMatrix(); flowers.setMatrixAt(i, o.matrix); i++;
  }
  flowers.castShadow = stems.castShadow = true; scene.add(flowers, stems);
}

/* αποκόμματα χαρτιού και πεσμένα φύλλα στο έδαφος */
function scraps(scene) {
  const cols = [C.cream, C.kraftD, '#D9B884', C.oliveL, '#C8A56E', C.leaf];
  for (let i = 0; i < 46; i++) {
    const s = rnd(0.08, 0.24), m = board(poly([[-s, -s * 0.4], [s * 0.8, -s * 0.5], [s, s * 0.35], [-s * 0.7, s * 0.45]], s * 0.15), 0.014, cols[rnd(cols.length) | 0], { kind: 'paper', plain: true });
    scene.add(put(m, rnd(-7, 8), 0.06, rnd(-2.6, 2.55), Math.PI / 2 + rnd(-0.12, 0.12), rnd(-0.12, 0.12), rnd(6)));
  }
}
