// Πρώτα η στατική εικόνα και τα κουμπιά. Το 3D φορτώνει μετά, και μόνο όπου αξίζει.
(() => {
  const stage = document.getElementById('stage'), btn = document.getElementById('pause'), q = new URLSearchParams(location.search);
  const say = (s) => { document.documentElement.dataset.hero = s; };
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const weak = navigator.connection?.saveData || (navigator.deviceMemory && navigator.deviceMemory <= 2) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2);
  say('image');
  // Μέσα σε πλαίσιο άλλης σελίδας οι σύνδεσμοι ανοίγουν σε νέα καρτέλα.
  if (self !== top) document.querySelectorAll('a[href^="http"]').forEach((a) => { a.target = '_blank'; a.rel = 'noopener'; });
  if ((calm || weak || q.has('image')) && !q.has('force')) return;

  function load() {
    const s = document.createElement('script'), inline = document.getElementById('agro-scene');
    const start = async () => {
      let hero;
      const toImage = () => { stage.classList.remove('is-live'); btn.hidden = true; say('image'); };
      try { hero = await AgroHero.mount(stage, { onGiveUp: toImage }); } catch (e) { console.info('Μένει η στατική εικόνα:', e.message); return toImage(); }
      window.__hero = hero;
      let seen = true, paused = false;
      const sync = () => (seen && !paused && !document.hidden ? hero.play() : hero.stop());
      hero.draw();
      requestAnimationFrame(() => { stage.classList.add('is-live'); say('live'); btn.hidden = false; setTimeout(sync, 350); });
      new IntersectionObserver(([e]) => { seen = e.isIntersecting; sync(); }, { threshold: 0.05 }).observe(stage);
      document.addEventListener('visibilitychange', sync);
      hero.canvas.addEventListener('webglcontextlost', () => { hero.stop(); toImage(); });
      btn.addEventListener('click', () => {
        paused = !paused; sync();
        btn.setAttribute('aria-label', paused ? 'Συνέχεια κίνησης' : 'Παύση κίνησης');
        btn.querySelector('use').setAttribute('href', paused ? '#i-play' : '#i-pause');
      });
    };
    // Στο αυτόνομο αρχείο ο κώδικας της σκηνής είναι ήδη μέσα στη σελίδα.
    if (inline) { s.textContent = inline.textContent; document.head.append(s); start(); return; }
    s.onload = start; s.onerror = () => say('image'); s.src = 'dist/scene.js';
    document.head.append(s);
  }
  const later = () => ('requestIdleCallback' in window ? requestIdleCallback(load, { timeout: 1200 }) : setTimeout(load, 300));
  document.readyState === 'complete' ? later() : addEventListener('load', later, { once: true });
})();
