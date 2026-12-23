// Ο μάστορας: τα σχήματα του προσώπου είναι τα ίδια paths με το SVG μασκότ του site, κομμένα σε χαρτόνι.
import { Matrix4, Mesh, MeshPhongMaterial, SphereGeometry, Vector3 } from 'three';
import { bake, C, block, board, group, lathe, mat, oval, poly, put, rect, rnd, stick, svg } from './paper.js';

const S = 0.0064, CX = 200, CHIN = 336;
const X = (x) => (x - CX) * S, Y = (y) => (CHIN - y) * S;
const cut = (d) => svg(d, CX, CHIN, S);
// Στρέφει ένα κομμάτι που «κρέμεται» προς το -Y ώστε να δείχνει προς dir, με την όψη του πάντα στον θεατή.
const _x = new Vector3(), _y = new Vector3(), _z = new Vector3(), _m = new Matrix4();
function orient(o, dir) {
  _y.copy(dir).negate().normalize(); _z.set(0, 0.12, 1).addScaledVector(_y, -(0.12 * _y.y + _y.z)).normalize();
  _x.crossVectors(_y, _z); o.quaternion.setFromRotationMatrix(_m.makeBasis(_x, _y, _z));
}

function dashes(pts, color = C.strawL) {
  const g = group();
  for (let i = 1; i < pts.length; i++) {
    const [a, b] = [pts[i - 1], pts[i]], len = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(len / 0.085));
    for (let k = 0; k < n; k++) {
      const t = (k + 0.5) / n, d = board(rect(0.045, 0.013), 0.012, color, { kind: 'paper', plain: true, cast: false });
      g.add(put(d, a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, 0, 0, 0, Math.atan2(b[1] - a[1], b[0] - a[0])));
    }
  }
  return g;
}

function buildHead() {
  const h = group(), D = 0.78, F = D / 2;
  h.add(board(cut('M122 200 C122 172 138 160 160 160 L240 160 C262 160 278 172 278 200 L278 250 C278 305 245 336 200 336 C155 336 122 305 122 250 Z'), D, C.skin, { plain: true, curve: 14 }));
  for (const s of [-1, 1]) {
    h.add(put(board(oval(0.13, 0.17, 16), 0.16, C.skinD), s * 0.53, Y(238), 0.02, 0, s * 0.35, 0));
    h.add(put(board(oval(0.065, 0.1, 12), 0.03, '#C98A58', { kind: 'paper' }), s * 0.555, Y(238), 0.11, 0, s * 0.35, 0));
    const ch = group(board(oval(0.105, 0.06, 16), 0.012, '#E58B6B', { kind: 'paper', plain: true, cast: false }));
    for (let k = -1; k <= 1; k++) ch.add(put(board(rect(0.012, 0.055), 0.012, '#B95E42', { kind: 'paper', plain: true, cast: false }), k * 0.045, 0, 0.008, 0, 0, -0.45));
    h.add(put(ch, s * 0.335, Y(259), F + 0.008));
  }
  /* μάτια */
  const black = new MeshPhongMaterial({ color: '#17150f', shininess: 90, specular: '#666' }), white = new MeshPhongMaterial({ color: '#fff', emissive: '#999' });
  const eyes = [];
  for (const s of [-1, 1]) {
    const e = group(), ball = new Mesh(new SphereGeometry(1, 20, 14), black), g1 = new Mesh(new SphereGeometry(1, 10, 8), white);
    ball.scale.set(0.066, 0.088, 0.045); put(g1, 0.02, 0.034, 0.038); g1.scale.set(0.02, 0.024, 0.012);
    e.add(ball, g1); put(e, s * 0.19, Y(222), F + 0.012); h.add(e); eyes.push(e);
  }
  const brows = [];
  for (const s of [-1, 1]) {
    const b = board(poly([[-0.125, -0.02], [-0.06, 0.045], [0.05, 0.05], [0.13, 0.0], [0.12, -0.045], [0.04, -0.005], [-0.05, -0.012]]), 0.06, C.brown);
    if (s > 0) b.scale.x = -1;
    h.add(put(b, s * 0.19, Y(196), F + 0.04, 0, 0, s * -0.06)); brows.push(b);
  }
  /* στόμα, μύτη, μουστάκι */
  h.add(put(board(cut('M172 288 Q200 326 228 288 Z'), 0.03, '#8E2F22', { kind: 'paper' }), 0, 0, F + 0.01));
  h.add(put(board(cut('M186 304 Q200 317 214 304 Q200 297 186 304 Z'), 0.02, '#E07A5F', { kind: 'paper', plain: true }), 0, 0, F + 0.03));
  const nose = board(cut('M200 218 C186 236 181 257 200 262 C219 257 214 236 200 218Z'), 0.2, C.skinD, { plain: true, curve: 10 });
  h.add(put(nose, 0, 0, F + 0.1));
  const M = 'M200 268 C188 255 162 254 136 268 C146 292 176 294 200 280 C224 294 254 292 264 268 C238 254 212 255 200 268Z';
  const mo = group(board(cut(M), 0.1, C.brown, { ply: 1, curve: 12, edge: '#8a6238' }));
  const m2 = board(cut(M), 0.05, '#6E4826', { curve: 12, edge: '#9a7144' }); m2.scale.set(0.8, 0.8, 1); put(m2, 0, Y(270) * 0.2 + 0.012, 0.07); mo.add(m2);
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) mo.add(put(board(rect(0.11 - k * 0.02, 0.011), 0.012, C.brown, { kind: 'paper', plain: true, cast: false }), s * (0.13 + k * 0.08), Y(273 + k * 0.5), 0.1, 0, 0, s * (-0.42 + k * 0.28)));
  h.add(put(mo, 0, 0, F + 0.07));

  /* ψάθινο καπέλο */
  const hat = group(), brim = [[0.4, 0.05], [0.62, 0.045], [0.8, 0.015], [0.95, -0.045], [0.95, -0.115], [0.8, -0.055], [0.62, -0.03], [0.4, -0.03]];
  const b = lathe(brim, 40, C.straw, { kind: 'weave', uv: [9, 2] }); b.scale.z = 0.86; hat.add(b);
  const cr = lathe([[0.001, 0.62], [0.16, 0.615], [0.34, 0.56], [0.46, 0.42], [0.515, 0.2], [0.53, 0]], 26, C.strawL, { kind: 'weave', uv: [6, 2] }); cr.scale.z = 0.9; hat.add(cr);
  const band = lathe([[0.535, 0.02], [0.548, 0.02], [0.536, 0.19], [0.522, 0.19]], 30, C.olive, { kind: 'paper', uv: [3, 0.3] }); band.scale.z = 0.91; hat.add(band);
  for (let i = -4; i <= 4; i++) { const a = i * 0.27; hat.add(put(board(rect(0.06, 0.014), 0.01, C.strawL, { kind: 'paper', plain: true, cast: false }), Math.sin(a) * 0.553, 0.105, Math.cos(a) * 0.503, 0, a)); }
  // κλαράκι λεμονιάς στην κορδέλα
  const sprig = group();
  for (const [a, l] of [[0.55, 0.3], [-0.1, 0.34], [-0.75, 0.27]]) sprig.add(put(board(poly([[0, 0], [0.055, l * 0.4], [0, l], [-0.055, l * 0.4]]), 0.014, C.leaf, { kind: 'paper', plain: true }), 0, 0, 0, 0, 0, a));
  const lm = lathe([[0.001, 0.12], [0.03, 0.1], [0.085, 0.045], [0.09, -0.03], [0.04, -0.095], [0.001, -0.11]], 9, C.lemon, { flat: true });
  sprig.add(put(lm, 0.02, -0.01, 0.06, 0, 0, 0.5)); hat.add(put(sprig, 0.36, 0.13, 0.42, 0, 0.62, -0.25));
  put(hat, 0, Y(166), -0.01, 0.06, 0, -0.035); h.add(hat);
  bake(hat); bake(h, hat, ...eyes, ...brows);
  return { h, eyes, brows, hat };
}

function limb(w, len, color, cuff) {
  const g = group(put(block(w, len, w * 0.95, color, { top: 1.08 }), 0, -len / 2, 0));
  if (cuff) g.add(put(block(w * 1.2, 0.1, w * 1.15, cuff), 0, -len + 0.05, 0));
  return g;
}
function glove(mirror) {
  const palm = poly([[-0.115, 0.01], [0.115, 0.01], [0.155, -0.1], [0.16, -0.27], [0.135, -0.325], [0.1, -0.32], [0.082, -0.27], [0.075, -0.35], [0.04, -0.385], [0.008, -0.36], [0, -0.28], [-0.012, -0.355], [-0.045, -0.375], [-0.08, -0.34], [-0.085, -0.265], [-0.1, -0.31], [-0.135, -0.3], [-0.155, -0.24], [-0.155, -0.1]]);
  const o = { kind: 'paper', plain: true };
  return group(board(palm, 0.17, '#EDB84C', o), put(board(oval(0.062, 0.135, 14), 0.13, '#EDB84C', o), mirror * 0.185, -0.12, 0.04, 0, 0, mirror * 0.62), put(block(0.27, 0.1, 0.23, C.strawD, { kind: 'paper' }), 0, 0.0, 0), put(dashes([[-0.1, 0], [0.1, 0]], C.cream), 0, 0, 0.12));
}

function secateurs() {
  const g = group(), halves = [];
  for (const s of [-1, 1]) {
    const h = group(
      board(poly([[-0.03, 0.02], [s * 0.075, -0.1], [s * 0.115, -0.32], [s * 0.1, -0.52], [s * 0.04, -0.54], [s * 0.045, -0.32], [s * 0.015, -0.14]].map(([x, y]) => [x, y])), 0.09, C.red, { edge: '#E08565' }),
      put(board(poly(s > 0 ? [[-0.05, -0.02], [0.05, 0.0], [-0.02, 0.3], [-0.085, 0.42], [-0.13, 0.26]] : [[0.05, -0.02], [-0.04, 0.0], [0.03, 0.22], [0.1, 0.36], [0.135, 0.3], [0.09, 0.2]]), 0.04, C.steel, { edge: '#eef2f4' }), 0, 0, s * 0.022),
    );
    g.add(h); halves.push(h);
  }
  g.add(put(board(oval(0.045, 0.045, 12), 0.15, C.strawL, { plain: true })));
  return { g, halves };
}

export function buildMastoras() {
  const root = group(), body = group(), hip = 0.86;
  root.add(body);
  for (const s of [-1, 1]) {
    root.add(put(block(0.47, 0.7, 0.46, C.olive, { top: 1.08 }), s * 0.262, 0.56, 0));
    root.add(put(block(0.53, 0.1, 0.52, C.oliveD), s * 0.262, 0.26, 0));
    root.add(put(block(0.45, 0.2, 0.66, C.brown), s * 0.265, 0.15, 0.09), put(board(rect(0.48, 0.07), 0.7, C.kraft, { wave: 0.05 }), s * 0.265, 0.035, 0.09));
  }
  root.add(put(board(rect(0.2, 0.17, 0.015), 0.02, C.strawL, { kind: 'paper' }), -0.25, 0.56, 0.245, 0, 0, 0.1), put(dashes([[-0.075, -0.06], [0.075, -0.06], [0.075, 0.06], [-0.075, 0.06], [-0.075, -0.06]], C.earth), -0.25, 0.56, 0.26, 0, 0, 0.1));

  /* κορμός: πουκάμισο και σαλοπέτα (συντεταγμένες από τη μέση και πάνω) */
  body.position.y = hip;
  body.add(put(board(poly([[-0.55, 0], [0.55, 0], [0.52, 0.72], [0.4, 1.02], [-0.4, 1.02], [-0.52, 0.72]]), 0.6, C.cream, { ply: 3 }), 0, 0, 0));
  body.add(put(block(1.12, 0.56, 0.68, C.olive, { top: 0.98 }), 0, 0.17, 0));
  body.add(put(board(poly([[-0.4, 0], [0.4, 0], [0.33, 0.5], [-0.33, 0.5]]), 0.07, C.olive, { edge: '#8FAE6B' }), 0, 0.38, 0.33));
  body.add(put(dashes([[-0.35, 0.03], [-0.285, 0.455], [0.285, 0.455], [0.35, 0.03]]), 0, 0.38, 0.372));
  for (const s of [-1, 1]) {
    body.add(put(board(poly([[-0.06, 0], [0.06, 0], [0.06 + s * 0.09, 0.46], [-0.06 + s * 0.09, 0.46]]), 0.04, C.oliveD), s * 0.27, 0.72, 0.318));
    body.add(put(board(oval(0.062, 0.062, 16), 0.04, C.straw, { edge: C.strawL }), s * 0.27, 0.8, 0.382));
    body.add(put(board(poly([[0, 0], [s * 0.26, 0.17], [s * 0.2, -0.09]]), 0.04, '#fff', { kind: 'paper' }), s * 0.02, 0.92, 0.33));
  }
  body.add(put(board(poly([[-0.17, 0.12], [0.17, 0.12], [0.15, -0.14], [-0.15, -0.14]]), 0.04, C.oliveD, { edge: '#6E9448' }), 0, 0.55, 0.385), put(dashes([[-0.14, 0.095], [0.14, 0.095]]), 0, 0.55, 0.41));
  for (const [x, a] of [[-0.05, 0.25], [0.05, -0.2]]) body.add(put(board(poly([[0, -0.05], [0.05, 0.1], [0, 0.24], [-0.05, 0.1]]), 0.014, C.leaf, { kind: 'paper', plain: true }), x, 0.65, 0.372, 0, 0, a));
  body.add(put(block(0.36, 0.24, 0.32, C.skinD), 0, 1.06, 0));

  const { h: head, eyes, brows, hat } = buildHead();
  const neck = group(head); put(neck, 0, 1.08, 0.03); body.add(neck);

  /* χέρια: δύο κομμάτια το καθένα, λυγίζουν με απλό IK */
  const U = 0.56, L = 0.56;
  const arm = (s) => {
    const a = { s, up: limb(0.3, U, C.cream, '#E4DAC2'), lo: limb(0.23, L, C.skin), hand: glove(-s), S: new Vector3(s * 0.56, 0.82, 0.02), W: new Vector3(s * 0.7, -0.1, 0.3) };
    a.up.add(put(board(oval(0.16, 0.16, 14), 0.3, C.cream), 0, -0.02, 0)); a.lo.position.set(0, 0, 0); body.add(a.up, a.lo, a.hand);
    return a;
  };
  const armL = arm(-1), armR = arm(1), sec = secateurs();
  put(sec.g, 0, -0.62, 0.02, Math.PI, 0, 0); armR.hand.add(sec.g);

  for (const a of [armL, armR]) { bake(a.up); bake(a.lo); bake(a.hand, sec.g); }
  sec.halves.forEach((h) => bake(h)); bake(body, neck, armL.up, armL.lo, armL.hand, armR.up, armR.lo, armR.hand); bake(root, body);

  const d = new Vector3(), p = new Vector3(), e = new Vector3();
  function solve(a, pole, handDir) {
    d.copy(a.W).sub(a.S); const dist = Math.min(d.length(), (U + L) * 0.995); d.normalize();
    const w = p.copy(a.S).addScaledVector(d, dist).clone();
    const x = (U * U - L * L + dist * dist) / (2 * dist), hgt = Math.sqrt(Math.max(0, U * U - x * x));
    const pl = pole.clone().addScaledVector(d, -pole.dot(d)).normalize();
    e.copy(a.S).addScaledVector(d, x).addScaledVector(pl, hgt);
    a.up.position.copy(a.S); orient(a.up, p.copy(e).sub(a.S));
    a.lo.position.copy(e); orient(a.lo, p.copy(w).sub(e));
    a.hand.position.copy(w); orient(a.hand, handDir || p);
    return w;
  }
  return { root, body, neck, head, hat, eyes, brows, armL, armR, sec, solve, tool: 0.82 };
}
