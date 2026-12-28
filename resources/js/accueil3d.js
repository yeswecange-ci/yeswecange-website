// Accueil 3D : chargé uniquement par resources/views/accueil3d/index.blade.php
// Ce fichier est léger : la page est lisible et utilisable tout de suite, la scène (lourde) arrive après.
import urlVoiture from './accueil3d/voiture.bin?url';
import { initFormulaire } from './accueil3d/formulaire.js';
import { initMenu } from './accueil3d/menu.js';

const racine = document.documentElement, $ = s => document.querySelector(s);

initFormulaire();
initMenu();

const aPlat = () => { racine.classList.remove('en3d', 'intro', 'joue', 'voile'); racine.classList.add('pret'); };

function webgl() {
  const gl = document.createElement('canvas').getContext('webgl2');
  gl?.getExtension('WEBGL_lose_context')?.loseContext();
  return !!gl;
}

// Le serveur ne met pas les .bin en cache longue durée : on garde la voiture nous-mêmes (son nom change à chaque version)
async function lireVoiture() {
  let cache = null, r = null;
  try { cache = await caches.open('ywc-voiture'); r = await cache.match(urlVoiture); } catch { /* cache refusé : simple téléchargement */ }
  if (!r) {
    r = await fetch(urlVoiture);
    if (!r.ok) throw new Error('Voiture 3D introuvable (' + r.status + ')');
    if (cache) { const copie = r.clone(); cache.keys().then(k => Promise.all(k.map(x => cache.delete(x)))).then(() => cache.put(urlVoiture, copie)).catch(() => {}); }
  }
  return new Uint8Array(await r.arrayBuffer());
}

// Position de lecture, dans la même unité que la scène : numéro de section + part déjà lue
function position() {
  if (scrollY < 50) return null;
  const hauts = [...document.querySelectorAll('main > .scene, #suite, #fin')].map(e => e.getBoundingClientRect().top + scrollY), y = scrollY + 1;
  const i = Math.max(0, hauts.findLastIndex(h => h <= y)), fin = hauts[i + 1] ?? racine.scrollHeight;
  return i + Math.min(0.98, (y - hauts[i]) / (fin - hauts[i]));
}

async function charger() {
  const [scene, voiture] = await Promise.all([import('./accueil3d/scene.js'), lireVoiture(), document.fonts.load('700 60px Cabin'), document.fonts.load('400 40px Cabin')]);
  const monter = async () => {
    const t = position();
    setTimeout(() => { if (!racine.classList.contains('pret')) racine.classList.remove('intro', 'voile'); }, 9000); // jamais bloqué derrière le voile
    window.ywcMonte = true;                                // l'attente maximale (index.blade.php) ne s'applique plus
    if (!racine.classList.contains('intro')) racine.classList.add('voile');
    racine.classList.remove('pret'); racine.classList.add('en3d');
    await new Promise(r => requestAnimationFrame(() => setTimeout(r))); // le voile s'affiche avant le gros du travail
    try { await scene.demarrer(voiture, t); racine.classList.remove('voile'); } catch (e) { console.error(e); aPlat(); }
  };
  if (racine.classList.contains('intro') || racine.classList.contains('voile')) return monter();
  // Réseau lent : la page est déjà affichée sans la 3D, on ne la recouvre pas, on propose la 3D
  const bouton = $('#voir3d'); bouton.hidden = false;
  bouton.addEventListener('click', () => { bouton.hidden = true; monter(); }, { once: true });
}

// Moins d'animations demandées, économie de données, réseau 2G, très petit téléphone ou pas de WebGL : version à plat, avec les photos
if (racine.classList.contains('leger') || !webgl()) aPlat();
else charger().catch(e => { console.error(e); aPlat(); });
