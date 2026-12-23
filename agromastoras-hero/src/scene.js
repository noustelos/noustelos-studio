import {
  DirectionalLight, HemisphereLight, InstancedMesh, NeutralToneMapping, Object3D, PCFShadowMap, PerspectiveCamera,
  Raycaster, Scene, Vector2, Vector3, WebGLRenderer, DoubleSide,
} from 'three';
import { mat, put, rnd } from './paper.js';
import { buildLandscape, EYE } from './landscape.js';
import { buildMastoras } from './mastoras.js';
import { buildCart, buildCrate, buildHen, buildTree, dryBranch, leafGeo } from './grove.js';

const FOV = 26, TAN = Math.tan((FOV / 2) * (Math.PI / 180));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ease = (t) => t * t * (3 - 2 * t);
const back = (t) => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2;
const V = (x, y, z) => new Vector3(x, y, z);

export async function mount(host, opts = {}) {
  try { await Promise.race([document.fonts.load('900 47px Commissioner', 'Κόψε με!'), new Promise((r) => setTimeout(r, 1500))]); } catch {}

  const small = Math.min(innerWidth, innerHeight) < 700;
  const renderer = new WebGLRenderer({ antialias: true, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: true });
  renderer.toneMapping = NeutralToneMapping; renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap;
  const canvas = renderer.domElement; canvas.setAttribute('aria-hidden', 'true');

  const scene = new Scene(), camera = new PerspectiveCamera(FOV, 1, 1, 120);
  const sun = new DirectionalLight('#FFEBCB', 3.2), hemi = new HemisphereLight('#EAF3F6', '#E3C79C', 1.95), fill = new DirectionalLight('#FFF6E6', 0.55);
  sun.position.set(-6.5, 10.5, 10); sun.target.position.set(2, 0.5, -1);
  sun.castShadow = true; sun.shadow.mapSize.setScalar(small ? 1536 : 2560);
  Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 8, bottom: -7, near: 1, far: 34 });
  sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.018; sun.shadow.radius = 2.4;
  fill.position.set(3, 2, 10); scene.add(sun, sun.target, hemi, fill);

  /* ---------- στήσιμο ---------- */
  const land = buildLandscape(scene);
  const man = buildMastoras(), HOME = 1.5; put(man.root, HOME, 0.05, 0.45); man.root.scale.setScalar(1.04); scene.add(man.root);
  const tree = buildTree(); put(tree.root, 5.0, 0.04, 0); scene.add(tree.root);
  const cart = buildCart(); put(cart.root, 3.2, 0.05, 1.5, 0, -0.2); scene.add(cart.root);
  const crate = buildCrate(); put(crate, 0.18, 0.05, 1.55, 0, 0.22); scene.add(crate);
  const hen = buildHen(); put(hen.root, 5.15, 0.05, 2.0, 0, Math.PI + 0.35); hen.root.scale.setScalar(1.12); scene.add(hen.root);
  scene.updateMatrixWorld(true);

  /* ---------- ξερά κλαδιά ---------- */
  const spots = tree.spots.map(([x, y, z, r, k], i) => ({ i, pos: V(x, y, z), r, k, b: null, grow: 0, wait: 0 }));
  const grow = (s, now) => { s.b = dryBranch(s.k); s.b.userData.hit.userData.spot = s.i; put(s.b, s.pos.x, s.pos.y, s.pos.z, 0, 0.12, s.r); s.grow = now ? 1 : 0; s.b.scale.setScalar(now ? 1 : 0.001); tree.crown.add(s.b); };
  spots.forEach((s) => grow(s, true));
  const tag = tree.tag; let tagSpot = null;
  const hangTag = () => { const s = spots.find((q) => q.i === 1 && q.b) || spots.find((q) => q.b); tagSpot = s || null; if (s) { s.b.add(tag); tag.position.set(-0.52, 0.02, 0.66); tag.scale.setScalar(1); } };
  hangTag();

  const falling = [], pile = [];
  let shake = 0, bump = 0;
  /* φύλλα που πέφτουν */
  const FN = 34, bits = Array.from({ length: FN }, () => ({ on: 0, p: V(0, -9, 0), v: V(0, 0, 0), r: V(0, 0, 0), s: 1 }));
  const bitMesh = new InstancedMesh(leafGeo(0.26, 0.07), mat('#A9A24C', 'paper', { side: DoubleSide }), FN), dummy = new Object3D();
  bitMesh.castShadow = true; bitMesh.frustumCulled = false; scene.add(bitMesh);
  const burst = (p, n) => { for (const b of bits) { if (n <= 0) break; if (b.on > 0) continue; n--; b.on = rnd(5, 8); b.p.copy(p).add(V(rnd(-0.5, 0.3), rnd(-0.2, 0.3), rnd(0, 0.3))); b.v.set(rnd(-0.9, 0.7), rnd(0.2, 1.6), rnd(0, 0.8)); b.r.set(rnd(6), rnd(6), rnd(6)); b.s = rnd(0.7, 1.15); } };

  /* ---------- παράσταση ---------- */
  const cur = { WR: V(0.86, 0.66, 0.5), WL: V(-0.66, 0.1, 0.34), dR: V(0.14, 1, 0.1), dL: V(0.5, -0.8, 0.2), pL: V(-1, 0.1, -0.3), yaw: 0, pitch: 0, roll: 0, lean: 0, twist: 0, x: 0, open: 0.1, brow: 0 };
  const REST = () => ({ WR: V(0.86, 0.66, 0.5), WL: V(-0.66, 0.1, 0.34), dR: V(0.14, 1, 0.1), dL: V(0.5, -0.8, 0.2), pL: V(-1, 0.1, -0.3), yaw: -0.05, pitch: 0.02, roll: 0, lean: 0, twist: 0.05, x: 0, open: 0.1, brow: 0 });
  const act = { name: 'wave', t: 0, i: -1, done: false }, tmp = V(), aim = V(), sh = V(), ptr = new Vector2();
  let clock = 0, blink = 2.2, pending = -1, turn = 0, hover = -1;
  const PLAY = ['cut', 'rest', 'cut', 'wave', 'cut', 'rest', 'wave'];
  const nextCut = () => { const f = spots.filter((s) => s.b && s.grow >= 1); return f.length ? f[turn % f.length].i : -1; };
  function start(name, i = -1) { Object.assign(act, { name, t: 0, i, done: false }); }
  function next() {
    if (pending >= 0 && spots[pending].b) { const i = pending; pending = -1; return start('cut', i); }
    const name = PLAY[turn++ % PLAY.length], i = name === 'cut' ? nextCut() : -1;
    start(name === 'cut' && i < 0 ? 'rest' : name, i);
  }

  function snip(s) {
    const b = s.b; s.b = null; s.wait = 6.5; if (tagSpot === s) { tag.removeFromParent(); tagSpot = null; }
    b.updateWorldMatrix(true, false); const p0 = b.getWorldPosition(V()), T = 0.8;
    scene.attach(b); const to = cart.root.localToWorld(V(rnd(0.1, 0.5), 0.9 + Math.min(pile.length, 3) * 0.05, rnd(-0.12, 0.12)));
    falling.push({ b, p0, v: V((to.x - p0.x) / T, (to.y - p0.y + 4.9 * T * T) / T, (to.z - p0.z) / T), t: 0, T, r0: b.rotation.z, r1: b.rotation.z + (rnd() < 0.5 ? 1 : -1) * rnd(5.6, 6.8), s0: b.scale.x });
    shake = 1; burst(p0, 11);
  }

  function targets(dt) {
    const g = REST(), t = act.t;
    if (act.name === 'wave') {
      const on = t < 2.5;
      if (on) { const s = Math.sin(t * 9.5); g.WL.set(-1.0 + s * 0.13, 1.3, 0.4); g.dL.set(-0.12 + s * 0.42, 1, 0.12); g.pL.set(-1, -0.7, 0); g.roll = 0.09; g.yaw = -0.14; g.brow = 1; g.lean = -0.03; }
      if (t > 3.1) next();
    } else if (act.name === 'rest') {
      g.yaw = Math.sin(t * 0.9) * 0.16 + ptr.x * 0.22; g.pitch = -ptr.y * 0.1; if (t > 2.6) next();
    } else if (act.name === 'cut') {
      const s = spots[act.i];
      tree.crown.localToWorld(aim.copy(s.pos)); aim.x -= 0.26; aim.z += 0.12;
      const need = act.i === 0 ? 0.3 : act.i === 1 ? -0.04 : 0.12;
      if (t < 1.75) {
        g.x = need; g.twist = 0.3; g.lean = act.i === 0 ? -0.05 : -0.08; g.yaw = 0.42; g.pitch = act.i === 0 ? -0.24 : act.i === 1 ? -0.08 : 0.06; g.brow = 0.6;
        man.body.worldToLocal(tmp.copy(aim)); sh.copy(man.armR.S); const dir = tmp.clone().sub(sh).normalize().lerp(V(0.22, 1, 0.12), act.i === 0 ? 0.35 : 0.72).normalize();
        if (t > 0.25) { g.WR.copy(tmp).addScaledVector(dir, -man.tool); g.dR.copy(dir); }
        g.open = t < 1.32 ? 0.42 : 0.02;
      } else { g.x = need * 0.4; g.twist = 0.14; g.yaw = 0.3; g.pitch = t < 2.6 ? 0.26 : 0.02; g.roll = t > 2.5 ? -0.07 : 0; g.brow = t > 2.4 ? 1 : 0; g.open = 0.1; }
      if (!act.done && t >= 1.4) { act.done = true; if (s.b) snip(s); }
      if (t > 3.5) next();
    }
    return g;
  }

  function step(dt) {
    clock += dt; act.t += dt;
    const g = targets(dt), k = (r) => 1 - Math.exp(-r * dt);
    for (const v of ['WR', 'dR', 'WL', 'dL', 'pL']) cur[v].lerp(g[v], k(v.endsWith('L') ? 13 : 8.5));
    for (const v of ['yaw', 'pitch', 'roll', 'lean', 'twist', 'brow']) cur[v] += (g[v] - cur[v]) * k(7);
    cur.open += (g.open - cur.open) * k(g.open < 0.05 ? 34 : 10);
    const px = cur.x; cur.x += (g.x - cur.x) * k(5.5); const sp = Math.min(1, Math.abs(cur.x - px) / Math.max(dt, 1e-4) * 1.4);

    /* μάστορας */
    const br = Math.sin(clock * 2.1);
    man.root.position.set(HOME + cur.x, 0.05 + Math.abs(Math.sin(clock * 13)) * 0.06 * sp, 0.45); man.root.rotation.set(0, cur.twist, Math.sin(clock * 13) * 0.025 * sp);
    man.body.rotation.set(0.0, 0, cur.lean + Math.sin(clock * 1.05) * 0.008); man.body.scale.y = 1 + br * 0.006;
    man.neck.rotation.set(cur.pitch + br * 0.008, cur.yaw, cur.roll + Math.sin(clock * 1.3) * 0.012, 'YXZ');
    man.hat.rotation.z = -0.035 + Math.sin(clock * 1.3 + 0.8) * 0.01;
    man.brows.forEach((b, i) => { b.position.y = 0.896 + cur.brow * 0.035; b.rotation.z = (i ? -1 : 1) * (0.06 + cur.brow * 0.08); });
    blink -= dt; if (blink < -0.13) blink = rnd(2.2, 5); const lid = blink < 0 ? 0.12 : 1; man.eyes.forEach((e) => { e.scale.y += (lid - e.scale.y) * k(45); });
    man.root.updateWorldMatrix(true, false); man.body.updateWorldMatrix(true, false);
    man.armR.W.copy(cur.WR); man.armL.W.copy(cur.WL);
    tmp.copy(cur.dR).normalize(); man.solve(man.armR, sh.set(0.55, -1, -0.15), tmp.clone()); tmp.copy(cur.dL).normalize(); man.solve(man.armL, cur.pL, tmp.clone());
    man.sec.halves[0].rotation.z = -cur.open; man.sec.halves[1].rotation.z = cur.open;

    /* δέντρο */
    shake *= Math.exp(-2.6 * dt); const w = Math.sin(clock * 0.9) * 0.008 + Math.sin(clock * 21) * 0.02 * shake;
    tree.crown.rotation.set(Math.sin(clock * 0.7) * 0.004, 0, w);
    for (const l of tree.lemons) l.g.rotation.set(Math.sin(clock * 1.5 + l.ph) * 0.05, 0, Math.sin(clock * 1.7 + l.ph) * 0.07 + Math.sin(clock * 15 + l.ph) * 0.3 * shake);
    for (const s of spots) {
      if (!s.b) { s.wait -= dt; if (s.wait <= 0) { grow(s); } continue; }
      if (s.grow < 1) { s.grow = Math.min(1, s.grow + dt / 0.7); s.b.scale.setScalar(Math.max(0.001, back(s.grow))); }
      const hot = hover === s.i || pending === s.i;
      s.b.rotation.z = s.r + Math.sin(clock * 1.3 + s.i * 2) * 0.02 + (hot ? Math.sin(clock * 16) * 0.05 : 0);
    }
    if (!tagSpot) { const r = spots.find((s) => s.b && s.grow >= 1 && !(act.name === 'cut' && act.i === s.i)); if (r && act.name !== 'cut') hangTag(); }
    if (tagSpot) tag.rotation.z = -tagSpot.b.rotation.z + Math.sin(clock * 1.9) * 0.09;

    /* κλαδιά που πέφτουν στο καρότσι */
    for (let i = falling.length - 1; i >= 0; i--) {
      const f = falling[i]; f.t += dt; const t = Math.min(f.t, f.T);
      f.b.position.set(f.p0.x + f.v.x * t, f.p0.y + f.v.y * t - 4.9 * t * t, f.p0.z + f.v.z * t); f.b.rotation.z = f.r0 + (f.r1 - f.r0) * (t / f.T); f.b.scale.setScalar(f.s0 * (1 - 0.24 * (t / f.T)));
      if (f.t >= f.T) { falling.splice(i, 1); cart.root.attach(f.b); pile.push({ b: f.b, out: 0 }); bump = 1; burst(f.b.getWorldPosition(V()), 5); if (pile.length > 4) pile[pile.length - 5].out = 1; }
    }
    for (let i = pile.length - 1; i >= 0; i--) if (pile[i].out) { const q = pile[i]; q.out += dt; q.b.position.y -= dt * 0.25; q.b.scale.multiplyScalar(Math.exp(-4 * dt)); if (q.out > 2) { q.b.removeFromParent(); q.b.traverse((o) => { o.geometry?.dispose(); if (o.userData.spot !== undefined) o.material.dispose(); }); pile.splice(i, 1); } }
    bump *= Math.exp(-5 * dt); cart.root.rotation.z = Math.sin(clock * 26) * 0.035 * bump; cart.root.position.y = 0.05 + Math.abs(Math.sin(clock * 20)) * 0.05 * bump;

    bits.forEach((b, i) => {
      if (b.on > 0) {
        b.on -= dt;
        if (b.p.y > 0.09) { b.v.y -= 5.2 * dt; b.v.multiplyScalar(Math.exp(-2.1 * dt)); b.p.addScaledVector(b.v, dt); b.p.x += Math.sin(clock * 5 + i) * 0.35 * dt; b.r.x += dt * 3; b.r.z += dt * 2.2; } else b.p.y = 0.085;
        dummy.position.copy(b.p); if (b.p.y > 0.09) dummy.rotation.set(b.r.x, b.r.y, b.r.z); else dummy.rotation.set(Math.PI / 2, 0, b.r.z);
        dummy.scale.setScalar(b.s * Math.min(1, b.on * 1.5));
      } else { dummy.position.set(0, -9, 0); dummy.scale.setScalar(0.0001); }
      dummy.updateMatrix(); bitMesh.setMatrixAt(i, dummy.matrix);
    });
    bitMesh.instanceMatrix.needsUpdate = true;

    /* κότα: τσιμπολογάει, σηκώνει κεφάλι, κάνει δυο βήματα */
    const hc = clock % 7.2, peck = hc < 3.2 ? Math.max(0, Math.sin(hc * 5.9)) : 0;
    hen.body.rotation.z = -0.62 * peck; hen.head.rotation.z = -0.3 * peck + (hc > 3.6 ? Math.sin(hc * 6) * 0.06 : 0);
    const walk = clamp((hc - 4.4) / 1.6, 0, 1), dirn = Math.floor(clock / 7.2) % 2; hen.root.position.x = 5.15 - 0.55 * (dirn ? 1 - ease(walk) : ease(walk)); hen.root.position.y = 0.05 + (walk > 0 && walk < 1 ? Math.abs(Math.sin(clock * 12)) * 0.035 : 0);
    hen.root.rotation.y = (dirn ? 0.25 : Math.PI + 0.25);

    land.update(clock);
  }

  /* ---------- κάδρο ---------- */
  const view = { cx: 0, D: 15 };
  const stacked = matchMedia('(max-width:899px) and (max-aspect-ratio:3/2),(max-aspect-ratio:102/100)'); // ίδιος κανόνας με το hero.css
  function layout(w, h, wide = !stacked.matches) {
    const a = w / h, front = (D, y) => EYE + ((y - EYE) * D) / (D - 2.8);
    let H, cx, floor;
    if (wide) { H = Math.max(7.0, 12.3 / a); cx = 0; floor = -0.5; } else { H = Math.max(5.5 / a, 8.6); cx = 2.84; floor = -0.42; }
    const D = H / (2 * TAN), bottom = front(D, floor), off = ((bottom + H / 2 - EYE) / H) * h;
    camera.aspect = a; camera.setViewOffset(w, h, 0, -off, w, h); camera.updateProjectionMatrix(); view.cx = cx; view.D = D; view.wide = wide;
  }
  function aimCamera() {
    const dx = Math.sin(clock * 0.16) * 0.22 + ptrS.x * 0.42;
    camera.position.set(view.cx + dx, EYE + ptrS.y * 0.1, view.D); camera.rotation.set(0, Math.atan2(dx, view.D), 0);
  }
  const ptrS = new Vector2();
  let ratio = Math.min(devicePixelRatio || 1, small ? 2 : 1.75), W = 0, H = 0;
  function resize() {
    const r = host.getBoundingClientRect(); if (!r.width || !r.height) return;
    W = r.width; H = r.height; renderer.setPixelRatio(ratio); renderer.setSize(W, H, false); layout(W, H); if (!running) draw();
  }
  function draw() { aimCamera(); renderer.render(scene, camera); }

  /* ---------- βρόχος, με έλεγχο απόδοσης ---------- */
  let raf = 0, last = 0, running = false, warm = 0, level = 0, dead = false, before = 0, full = ratio; const times = [];
  function quality(r, map) { ratio = r; sun.shadow.mapSize.setScalar(map); sun.shadow.map?.dispose(); sun.shadow.map = null; resize(); warm = 900; }
  function loop(now) {
    raf = requestAnimationFrame(loop);
    const ms = now - last; last = now; if (ms <= 0) return;
    ptrS.lerp(ptr, 1 - Math.exp(-ms / 260)); step(Math.min(ms, 50) / 1000); draw();
    if (level < 3 && ms < 250 && (warm += ms) > 1500) {
      times.push(ms);
      if (times.length >= 60) {
        const mid = times.sort((a, b) => a - b)[30]; times.length = 0;
        if (mid < 24) level = 3;
        else if (level === 0) { level = 1; before = mid; full = ratio; quality(Math.min(ratio, 1), 1024); }
        else if (mid > 42) { stop(); dead = true; opts.onGiveUp?.(); }
        else { level = 3; if (mid > before * 0.85) quality(full, 1536); } // ίδιος ρυθμός και με λιγότερη δουλειά: τον περιορίζει η συσκευή (π.χ. εξοικονόμηση ενέργειας), όχι η σκηνή
      }
    }
  }
  function play() { if (running || dead) return; running = true; last = performance.now(); raf = requestAnimationFrame(loop); }
  function stop() { running = false; cancelAnimationFrame(raf); }

  /* ---------- ποντίκι και αφή ---------- */
  const ray = new Raycaster(), hits = () => spots.filter((s) => s.b).map((s) => s.b.userData.hit), nd = new Vector2();
  const pick = (e) => { const r = canvas.getBoundingClientRect(); nd.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(nd, camera); const h = ray.intersectObjects(hits(), false)[0]; return h ? h.object.userData.spot : -1; };
  const cut = (i) => { if (!spots[i]?.b) return false; if (act.name === 'cut' && act.t < 2.3) { if (act.i !== i) pending = i; } else start('cut', i); return true; };
  canvas.addEventListener('click', (e) => { const i = pick(e); if (i >= 0) cut(i); });
  canvas.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; hover = pick(e); canvas.style.cursor = hover >= 0 ? 'pointer' : ''; });
  canvas.addEventListener('pointerleave', () => { hover = -1; });
  if (matchMedia('(hover:hover)').matches) addEventListener('pointermove', (e) => ptr.set((e.clientX / innerWidth) * 2 - 1, -((e.clientY / innerHeight) * 2 - 1)), { passive: true });

  // πρώτο καρέ: ίδιο με τη στατική εικόνα (ο μάστορας χαιρετάει)
  { const g = targets(0); for (const v of ['WR', 'dR', 'WL', 'dL', 'pL']) cur[v].copy(g[v]); for (const v of ['yaw', 'pitch', 'roll', 'lean', 'twist', 'brow', 'open']) cur[v] = g[v]; act.t = 0; }
  step(0.0001);
  layout(1200, 700, true); aimCamera(); await renderer.compileAsync(scene, camera);
  host.appendChild(canvas); resize(); new ResizeObserver(resize).observe(host);

  return {
    play, stop, cut, draw, canvas, get running() { return running; }, info: () => ({ ratio, calls: renderer.info.render.calls, tris: renderer.info.render.triangles, geos: renderer.info.memory.geometries, tex: renderer.info.memory.textures, level, act: act.name, t: act.t }),
    advance(s) { for (let i = 0; i < s * 60; i++) step(1 / 60); draw(); },
    shot(w, h, q = 0.8) { renderer.setPixelRatio(1); renderer.setSize(w, h, false); layout(w, h, w / h > 1.02); draw(); return new Promise((ok) => canvas.toBlob((b) => { resize(); ok(b); }, 'image/webp', q)); },
  };
}
