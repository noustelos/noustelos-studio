// Φτιάχνει ένα αρχείο με όλα μέσα (CSS, εικόνες, γραμματοσειρές, 3D): agromastoras-hero-standalone.html
import { readFileSync as read, writeFileSync } from 'node:fs';
const text = (p) => read(new URL(p, import.meta.url), 'utf8');
const data = (p, type) => `data:${type};base64,${read(new URL(p, import.meta.url)).toString('base64')}`;
const safe = (js) => js.replace(/<\/(script)/gi, '<\\/$1').replace(/<!--/g, '<\\!--');
const swap = (s, from, to) => { if (!s.includes(from)) throw new Error('Δεν βρέθηκε: ' + from); return s.split(from).join(to); };

const css = text('hero.css').replace(/url\((fonts\/[\w-]+\.woff2)\)/g, (_, p) => `url(${data(p, 'font/woff2')})`);
let html = text('index.html');
html = html.replace(/^<meta (?:name="(?:robots|description|twitter:[^"]+)"|property="og:[^"]+").*\n/gm, '');
html = html.replace(/<title>.*<\/title>/, '<title>ΑγροΜάστορας · Κόβουμε, κλαδεύουμε, καθαρίζουμε.</title>\n<link rel="canonical" href="https://agromastoras.gr/">');
html = swap(html, '<link rel="stylesheet" href="hero.css">', `<style>\n${css}</style>`);
for (const n of ['mobile', 'tablet', 'desktop']) html = swap(html, `img/hero-${n}.webp`, data(`img/hero-${n}.webp`, 'image/webp'));
html = swap(html, '<script src="hero.js" defer></script>', `<!-- ΑΡΧΗ SCRIPTS -->\n<script type="text/plain" id="agro-scene">${safe(text('dist/scene.js'))}</script>\n<script>\n${safe(text('hero.js'))}</script>\n<!-- ΤΕΛΟΣ SCRIPTS -->`);
html = html.replace('<!doctype html>\n', `<!doctype html>
<!--
  Πρόταση hero για το agromastoras.gr
  Σχεδιασμός hero: Noustelos Studio, https://noustelos.gr
  Αρχικό site, λογότυπο και μασκότ: agromastoras.gr, κατασκευή Web Host Pro, https://webhostpro.gr

  Ανοίγει με διπλό κλικ. Όλα είναι μέσα στο αρχείο: CSS, εικόνες, γραμματοσειρές και 3D.

  Για να μπει στο κανονικό site:
  1. Το <style> πάει στο <head>.
  2. Το κρυφό <svg> με τα σύμβολα και ό,τι είναι από «ΑΡΧΗ HERO» ως «ΤΕΛΟΣ HERO» μπαίνουν στη θέση
     του σημερινού header και hero. Η πράσινη λωρίδα από κάτω υπάρχει ήδη στο site.
  3. Ό,τι είναι από «ΑΡΧΗ SCRIPTS» ως «ΤΕΛΟΣ SCRIPTS» πάει πριν από το </body>.
  Προσοχή: μερικές κλάσεις έχουν το ίδιο όνομα με του σημερινού site (.hero, .wrap, .nav, .logo),
  οπότε θέλει έλεγχο μήπως το ένα CSS αλλάζει το άλλο.

  Άδειες: three.js (MIT), γραμματοσειρά Commissioner (SIL Open Font License 1.1).
-->
`);
if (/(?:src|href|srcset)="(?!https?:|data:|#|tel:|viber:)/.test(html)) throw new Error('Έμεινε τοπική αναφορά σε αρχείο');
writeFileSync(new URL('agromastoras-hero-standalone.html', import.meta.url), html);
console.log('agromastoras-hero-standalone.html', Math.round(Buffer.byteLength(html) / 1024) + ' KB');
