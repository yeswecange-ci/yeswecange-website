// Deux sorties : dist/yeswecange-3d.html (un seul fichier, à envoyer) et dist/site/ (fichiers séparés, à mettre en ligne)
import { build } from 'esbuild';
import { readFileSync as lire, writeFileSync, mkdirSync, cpSync, rmSync } from 'node:fs';
const types = { webp: 'image/webp', woff2: 'font/woff2' };
const MARQUE = /\{\{([\w-]+\.(\w+))\}\}/g;
const inserer = s => s.replace(MARQUE, (_, f, e) => `data:${types[e]};base64,${lire('img/' + f, 'base64')}`);
const relier = s => s.replace(MARQUE, (_, f) => 'img/' + f);
// Logo en SVG : mêmes points et mêmes lettres que la version 3D, donc une seule source
const points = JSON.parse(lire('src/spirale.json', 'utf8')), mot = JSON.parse(lire('src/mot.json', 'utf8'));
const marque = `<svg class="marque" viewBox="-65 -65 130 130" aria-hidden="true"><rect x="-61.7" y="-61.7" width="123.4" height="123.4" rx="22" fill="none" stroke="currentColor" stroke-width="3"/>${points.filter(p => p[2] > 0.008).map(([x, y, r]) => `<circle cx="${(x * 59).toFixed(1)}" cy="${(-y * 59).toFixed(1)}" r="${(r * 59).toFixed(2)}"/>`).join('')}</svg>`;
const nom = `<svg class="nom" viewBox="40 45 3930 400" aria-hidden="true">${mot.lettres.map(d => `<path fill-rule="evenodd" d="${d}"/>`).join('')}</svg>`;
const liens = JSON.parse(lire('src/liens.json', 'utf8'));
const NOMS = { whatsapp: 'WhatsApp', facebook: 'Facebook', instagram: 'Instagram', linkedin: 'LinkedIn', x: 'X' };
const icone = n => n === 'spirale' ? marque : `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${lire(`src/icones/${n}.svg`, 'utf8').matchAll(/<path(?![^>]*fill="none")[^>]*? d="([^"]+)"/g).map(m => m[1]).toArray().join(' ')}"/></svg>`;
const adresse = n => { if (!liens[n].startsWith('https://')) throw new Error(`liens.json : ${n} doit commencer par https://`); return `href="${liens[n].replace(/"/g, '&quot;')}" target="_blank" rel="noopener"`; };
const monter = s => s.replace('{{logo}}', () => marque + nom).replace('{{marque}}', () => marque)
  .replace(/\{\{reseaux\}\}/g, () => `<div class="reseaux">${Object.keys(NOMS).map(n => `<a ${adresse(n)} aria-label="${NOMS[n]}">${icone(n)}</a>`).join('')}</div>`)
  .replace(/\{\{lien:(\w+)\}\}/g, (_, n) => adresse(n)).replace(/\{\{icone:([\w-]+)\}\}/g, (_, n) => icone(n));
const r = await build({ entryPoints: ['src/main.js'], bundle: true, minify: true, format: 'esm', target: 'es2021', write: false, legalComments: 'eof', loader: { '.svg': 'text' } });
const js = r.outputFiles[0].text, page = monter(lire('src/index.html', 'utf8')), css = lire('src/style.css', 'utf8');
rmSync('dist', { recursive: true, force: true }); mkdirSync('dist/site', { recursive: true });
const seul = inserer(page).replace('<!--VOITURE-->', () => `<script id="voiture" type="text/plain">${lire('img/voiture.bin', 'base64')}</script>`).replace('/*CSS*/', () => inserer(css)).replace('/*JS*/', () => js.replace(/<\/script/gi, '<\\/script'));
writeFileSync('dist/yeswecange-3d.html', seul);
writeFileSync('dist/site/app.js', js); cpSync('img', 'dist/site/img', { recursive: true });
writeFileSync('dist/site/index.html', relier(page).replace('<!--VOITURE-->\n', '').replace('/*CSS*/', () => relier(css))
  .replace('<style>', '<link rel="modulepreload" href="app.js">\n<link rel="preload" href="img/cabin.woff2" as="font" type="font/woff2" crossorigin>\n<style>')
  .replace('<script type="module">/*JS*/</script>', '<script type="module" src="app.js"></script>'));
console.log('fichier unique', (seul.length / 1e6).toFixed(2), 'Mo ; app.js', (js.length / 1e3).toFixed(0), 'Ko');
