import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';
import { SplitText } from 'gsap/SplitText';
import spirale from './spirale.json';
import mot from './mot.json';
import glyphes from './glyphes.json';
import pays from './pays.json';
import iFacebook from './icones/facebook.svg?raw';
import iInstagram from './icones/instagram.svg?raw';
import iTiktok from './icones/tiktok.svg?raw';
import iYoutube from './icones/youtube.svg?raw';
import iLinkedin from './icones/linkedin.svg?raw';
import iGoogle from './icones/google.svg?raw';
import iX from './icones/x.svg?raw';
import iSnapchat from './icones/snapchat.svg?raw';
import iWhatsapp from './icones/whatsapp.svg?raw';
import iWeb from './icones/world.svg?raw';
import iMessenger from './icones/messenger.svg?raw';
import iAppel from './icones/phone.svg?raw';
import iData from './icones/chart-pie.svg?raw';
import iJeu from './icones/device-gamepad-2.svg?raw';
import { unzlibSync } from 'three/addons/libs/fflate.module.js';

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin, SplitText);

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const racine = document.documentElement;
const BLANC = '#FFFFFF', BLEU = '#569AC9', ENCRE = '#0B2B40', NUIT = '#071D2C', CIEL = '#A9D0EA', MAT = '#4C82A8'; // MAT, une fois éclairé, retombe sur le bleu du logo
// Profondeur de chaque décor : la ville est d'un seul tenant, de l'avenue des services jusqu'à la boutique
// La page est la seule source : ajouter un <li> ajoute un écran, un portique, un nombre ou une médaille
const lis = s => $$(s + ' .etapes > li'), titreDe = li => li.dataset.titre || li.querySelector('h3').textContent.trim();
const LI = { services: lis('#services'), methode: lis('#methode'), canaux: lis('#canaux'), chiffres: lis('#chiffres'), certifications: lis('#certifications') };
const NS = LI.services.length, NM = LI.methode.length, NB = LI.chiffres.length, NK = LI.certifications.length;
const ZP = -60, ZA = -110, ECART = 17, PORTIQUE = 21, portiqueZ = k => ZA - 30 - NS * ECART - 26 - k * PORTIQUE;
const ZC = portiqueZ(NM - 1) - 37, ZI = ZC - 130, ZV = ZI - 80, ZR = ZV - 80, ZM = ZR - 200, ZT = ZM - 140, ZF = ZT - 300, YF = 0;
const { smoothstep, clamp, lerp } = THREE.MathUtils;

// Mots dessinés dans la scène : ils viennent de la page, donc de lang/, pour suivre la langue
const MOTS = $('#scene').dataset;

// Appelé par accueil3d.js quand tout le nécessaire est arrivé. depart = position de lecture à retrouver
export async function demarrer(voiture, depart = null) {
  const renderer = new THREE.WebGLRenderer({ canvas: $('#scene'), powerPreference: 'high-performance', antialias: true });
  const brut = unzlibSync(voiture);

  // ---------- Rendu : un seul passage, sans post-traitement, pour rester fluide au téléphone ----------
  const mobile = matchMedia('(pointer: coarse)').matches;
  const etroit = matchMedia('(max-aspect-ratio: 1/1)').matches;
  const F = (large, haut) => etroit ? haut : large;
  const forcee = +new URLSearchParams(location.search).get('q');
  // Définition : au plus fin que l'écran et le processeur supportent ; elle baisse et remonte toute seule (voir Qualité)
  const dpr = devicePixelRatio || 1, FINE = Math.min(dpr, mobile ? 2.5 : 2), MINI = Math.min(dpr, mobile ? 1.25 : 0.8);
  let densite = forcee || FINE, plafond = FINE, reflets = !mobile;
  renderer.toneMapping = THREE.NeutralToneMapping;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(35, 1, 0.1, 320);
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.8;
  scene.fog = new THREE.Fog(BLANC, 30, 60);

  // Fond : la nouvelle couleur s'ouvre dans le cadre arrondi du logo, qui grandit en tournant
  const uFond = { uC1: { value: new THREE.Color() }, uC2: { value: new THREE.Color() }, uP: { value: 0 }, uAsp: { value: 1 }, uO: { value: new THREE.Vector2(0.5, 0.5) }, uLum: { value: new THREE.Vector3(0.2, 0, 0) } };
  const toile = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms: uFond, depthTest: false, depthWrite: false,
    vertexShader: 'varying vec2 vE; void main() { vE = position.xy * .5 + .5; gl_Position = vec4(position.xy, 1., 1.); }',
    fragmentShader: `varying vec2 vE; uniform vec3 uC1, uC2; uniform float uP, uAsp; uniform vec2 uO; uniform vec3 uLum;
      void main() {
        vec2 a = vec2(uAsp, 1.), p = (vE - uO) * a; float an = (1. - uP) * 1.3; p = mat2(cos(an), -sin(an), sin(an), cos(an)) * p;
        float t = uP * length(max(uO, 1. - uO) * a) * 1.75, r = t * .36; vec2 q = abs(p) - (t - r);
        float d = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r, aa = fwidth(vE.y);
        float k = uP >= 1. ? 1. : uP <= 0. ? 0. : 1. - smoothstep(-aa, aa, d);
        // Un second cadre court devant, comme le trait du logo
        float trait = uP > 0. && uP < 1. ? 1. - smoothstep(-aa, aa, abs(d - .05 - t * .1) - .006 - t * .014) : 0.;
        vec3 c = mix(uC1, uC2, max(k, trait));
        // Lumière de studio : le fond n'est jamais un aplat
        vec2 g = (vE - vec2(.5 + uLum.x, .5 + uLum.y)) * vec2(uAsp, 1.) / max(1., uAsp * .7); float l = 1. - smoothstep(0., 1.05, length(g));
        c = mix(c * mix(1., .72, uLum.z), min(vec3(1.), c * mix(1., 1.3, uLum.z)), l) ; c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.99, 78.23))) * 43758.5) - .5) / 255.;
        gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }`
  }));
  toile.frustumCulled = false; toile.renderOrder = -1000; scene.add(toile);

  const plateau = new THREE.Group();
  [[1.9, 4, 7, 9, '#ffffff'], [1.1, -8, 2, 3, '#cfe6f5']].forEach(([f, x, y, z, c]) => { const l = new THREE.DirectionalLight(c, f); l.position.set(x, y, z); plateau.add(l, l.target); });
  scene.add(plateau);

  // ---------- Matières et outils ----------
  const TAU = Math.PI * 2, D = spirale, N = D.length;
  const alea = n => { const h = Math.sin(n * 127.1 + 3.7) * 43758.5453; return h - Math.floor(h); };
  const M = {
    encre: new THREE.MeshStandardMaterial({ color: ENCRE, roughness: 0.3, metalness: 0.15 }),
    metal: new THREE.MeshStandardMaterial({ color: '#C9DCE8', roughness: 0.22, metalness: 0.9 }),
    blanc: new THREE.MeshStandardMaterial({ color: '#F4F8FB', roughness: 0.35 }),
    bleu: new THREE.MeshStandardMaterial({ color: MAT, roughness: 0.2 }),
    chrome: new THREE.MeshStandardMaterial({ color: '#DDE9F1', roughness: 0.12, metalness: 1 }),
    neon: new THREE.MeshStandardMaterial({ color: '#E6F2FA', emissive: '#A9D0EA', emissiveIntensity: 0.55, roughness: 0.4 })
  };
  const piece = (parent, geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); parent.add(m); return m; };
  const texture = src => { const t = src instanceof HTMLCanvasElement ? new THREE.CanvasTexture(src) : new THREE.Texture(src || undefined); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = mobile ? 4 : 8; t.needsUpdate = !!src; return t; };
  const toileDe = (l, h, dessiner) => { const c = document.createElement('canvas'); c.width = l; c.height = h; dessiner(c.getContext('2d')); return texture(c); };
  const plat = map => new THREE.MeshBasicMaterial({ map, toneMapped: false, transparent: true });
  const rectangle = (l, h, r) => { const s = new THREE.Shape(), a = l / 2, b = h / 2; s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.absarc(a - r, -b + r, r, -Math.PI / 2, 0); s.lineTo(a, b - r); s.absarc(a - r, b - r, r, 0, Math.PI / 2); s.lineTo(-a + r, b); s.absarc(-a + r, b - r, r, Math.PI / 2, Math.PI); s.lineTo(-a, -b + r); s.absarc(-a + r, -b + r, r, Math.PI, Math.PI * 1.5); return s; };
  const planArrondi = (l, h, r) => { const g = new THREE.ShapeGeometry(rectangle(l, h, r), 12), p = g.attributes.position; for (let i = 0; i < p.count; i++) g.attributes.uv.setXY(i, p.getX(i) / l + 0.5, p.getY(i) / h + 0.5); return g; };

  // Les photos ne retardent pas l'ouverture : textures vides, remplies plus bas dans l'ordre où on les rencontre
  const texs = Object.fromEntries($$('img[data-tex]').map(i => [i.dataset.tex, texture(null)])), arrivees = {};
  const quandPrete = (nom, f) => { (arrivees[nom] ??= []).push(f); };
  async function chargerPhotos() {
    const ordre = ['decor-campagne', ...Object.keys(texs).filter(n => !n.startsWith('decor-')), 'decor-client'];
    const suivante = async () => { for (let nom; (nom = ordre.shift());) {
      const im = new Image(); im.src = $(`img[data-tex="${nom}"]`).getAttribute('src');
      try { await im.decode(); } catch { im.src = $('img[data-tex="decor-campagne"]').getAttribute('src'); try { await im.decode(); } catch { continue; } }
      texs[nom].image = im; texs[nom].needsUpdate = true; renderer.initTexture(texs[nom]); arrivees[nom]?.forEach(f => f(im));
    } };
    await Promise.all([suivante(), suivante(), suivante()]);
  }
  const chargeur = new SVGLoader();
  const formes = d => chargeur.parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${d}"/></svg>`).paths.flatMap(p => p.toShapes());
  // Icône ou texte extrudé, centré sur l'origine ; le SVG a l'axe Y vers le bas, d'où la rotation
  const extruder = (ds, prof, biseau, seg = 8) => mergeGeometries(ds.flatMap(formes).map(f => new THREE.ExtrudeGeometry(f, { depth: prof, bevelEnabled: biseau > 0, bevelSize: biseau * 0.6, bevelThickness: biseau, bevelSegments: 2, curveSegments: seg }))).rotateX(Math.PI);
  const icone3D = (svg, taille, prof = 5) => { const g = extruder([...svg.matchAll(/<path(?![^>]*fill="none")[^>]*? d="([^"]+)"/g)].map(m => m[1]), prof, 0.35); g.translate(-12, 12, prof / 2); const k = taille / 24; return g.scale(k, k, k); };
  const texte3D = (t, cap, prof) => {                     // n'importe quel titre : les lettres viennent de la police Cabin
    const k = cap / 1400, parts = []; let l = 0;
    for (const c of t) { const [a, d] = glyphes[c] || glyphes['-']; if (d) parts.push(extruder([d], prof / k, 14, 5).translate(l, 0, 0)); l += a; }
    const g = mergeGeometries(parts); g.translate(-l / 2, -700, prof / k / 2).scale(k, k, k); g.userData = { l: l * k }; return g; };


  // Voile de nuages : il couvre l'écran quand on change d'altitude
  const uTps = { value: 0 }, uVeil = { value: 0 };
  const GLSL_BRUIT = `float hb(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float br(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hb(i), hb(i + vec2(1., 0.)), f.x), mix(hb(i + vec2(0., 1.)), hb(i + 1.), f.x), f.y); }
    float fbm(vec2 p) { float s = 0., a = .5; for (int i = 0; i < 4; i++) { s += a * br(p); p = p * 2.03 + 7.; a *= .5; } return s; }`;
  const veil = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms: { uVeil, uTps, uAsp: uFond.uAsp }, transparent: true, depthTest: false, depthWrite: false,
    vertexShader: 'varying vec2 vE; void main() { vE = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: `varying vec2 vE; uniform float uVeil, uTps, uAsp; ${GLSL_BRUIT}
      void main() { vec2 p = (vE - .5) * vec2(uAsp, 1.); float z = 2.6 - uVeil * 1.1, n = fbm(p * z + vec2(uTps * .05, -uVeil * 1.6)), m = fbm(p * z * 2.1 - vec2(uTps * .03, uVeil * 2.4));
        float a = smoothstep(1. - uVeil * 1.35, 1.32 - uVeil * 1.35, n * .75 + m * .35);
        gl_FragColor = vec4(mix(vec3(.62, .8, .92), vec3(1.), clamp(m * 1.1 + uVeil * .7, 0., 1.)), a);
        #include <colorspace_fragment>
      }`
  }));
  veil.frustumCulled = false; veil.renderOrder = 999; scene.add(veil);

  // ---------- Le film ----------
  // Une unité par section. q(i, f) = instant de la section i pendant que son texte est à l'écran ; p(i, f) = passage vers la suivante.
  const HAUTEURS = etroit ? [1.5, 2.3, 1 + NS * 0.585, 1 + NM * 0.4, 2.1, 3.3, 2, 1 + NB * 0.475, 1 + NK * 0.4, 2.6] : [1.7, 2.7, 1 + NS * 0.71, 1 + NM * 0.5, 2.4, 3.8, 2.3, 1 + NB * 0.6, 1 + NK * 0.475, 2.9];
  const SCENES = ['accueil', 'agence', 'services', 'methode', 'chatbot', 'canaux', 'agences', 'chiffres', 'certifications', 'a-propos'];
  SCENES.forEach((id, i) => { $('#' + id).style.height = HAUTEURS[i] * 100 + 'vh'; });
  const sortie = HAUTEURS.map((h, i) => i + 1 - 1 / h), q = (i, f) => i + f * (1 - 1 / HAUTEURS[i]), p = (i, f) => sortie[i] + f / HAUTEURS[i];
  const pos = { t: 0 }, lisse = { x: 0, y: 0 }, onde = { v: 9 }, main3 = { x: 99, y: 99, f: 0 }, INTRO = { v: 1 };
  const PAS_S = 0.93 / NS, T_SRV = k => q(2, 0.07 + k * PAS_S), T_MET = k => q(3, k / NM), T_CANAL = k => q(5, k / 6), T_NB = k => q(7, k / NB), T_CERT = k => q(8, k / NK), T_APP = k => q(9, k / 3);
  const PASSAGES = [
    [p(0, 0.2), p(0, 0.75), BLANC, BLEU, 0.5, 0.5], [p(1, 0.18), p(1, 0.8), BLEU, NUIT, 0.5, 0.5], [p(4, 0.62), p(4, 0.621), NUIT, BLANC, 0.5, 0.5],
    [p(5, 0.62), p(5, 0.621), BLANC, ENCRE, 0.5, 0.5], [p(6, 0.55), p(6, 0.551), ENCRE, BLEU, 0.5, 0.5], [p(7, 0.55), p(7, 0.551), BLEU, BLANC, 0.5, 0.5],
    [p(8, 0.1), p(8, 0.75), BLANC, NUIT, 0.5, F(0.5, 0.6)], [11.25, 11.6, NUIT, BLANC, 0.5, 0.4]
  ].map(([a, b, c, d, x, y]) => ({ a, b, c: new THREE.Color(c), d: new THREE.Color(d), nuit: d === ENCRE || d === NUIT, bleu: d === BLEU, x, y }));
  const S = { tx: 0, ty: 0, tz: 0, ox: 0, oy: 0, oz: F(18.2, 15.5), fit: F(1.5, 1.08), cote: F(0.23, 0), haut: F(-0.035, 0.175), roulis: 0 };
  const A = { fuite: 0, ouvre: 0, affiche: 0, eclate: 0, envol: 0, ville: 0, leds: Array(NS).fill(0), route: ZA + 30, voie: 2.3, cap: 0, tel: 0, telY: -1, blanc: 0, cartes: [0, 0, 0, 0], ring: 0, canal: 0, mer: 0, relief: 0, arcs: 0, villes: 0, rail: 0, u: 0, pousse: 0, veil: 0, medailles: 0, med: 0, troupeau: 0, nous: 0, cadre: 0, lettres: Array(10).fill(0), ombre: 0.2, retour: 0, lum: 0.16, lx: F(0.2, 0), ly: F(0, 0.2) };
  const tl = gsap.timeline({ paused: true, defaults: { ease: 'sine.inOut' } });
  const cam = (a, b, v, ease = 'sine.inOut') => tl.to(S, { ...v, duration: b - a, ease }, a);
  const jeu = (a, b, v, ease = 'sine.inOut') => tl.to(A, { ...v, duration: b - a, ease }, a);
  const couper = (t, v) => tl.set(S, v, t);

  // 0 → 1 : la spirale s'ouvre, ses points s'étirent en traits de lumière, on passe au travers
  cam(q(0, 0.35), p(0, 0.05), { cote: 0, haut: 0, oz: 9, fit: 0.9, roulis: 0.5 }, 'power2.in');
  jeu(q(0, 0.4), p(0, 0.25), { ouvre: 1 }, 'power2.inOut'); jeu(q(0, 0.5), p(0, 0.15), { fuite: 1 }, 'power2.in'); jeu(q(0, 0.35), q(0, 0.6), { ombre: 0 });
  cam(p(0, 0.05), p(0, 0.95), { tz: ZP, oz: F(18.6, 15), fit: F(1.6, 1.06), cote: 0.222, haut: F(-0.02, 0.2), roulis: 0, ox: -2, oy: 0.6 }, 'power3.out');
  // 1 → 2 : le visuel arrive entier, la bille le frappe, il éclate en huit formats
  jeu(p(0, 0.2), p(0, 1), { affiche: 1 }, 'power3.out'); jeu(q(1, 0.24), q(1, 0.78), { eclate: 1 }, 'power2.inOut');
  cam(q(1, 0.1), q(1, 1), { ox: 2.2, oy: -0.5 });
  // On traverse l'annonce du milieu : sa photo s'efface, la ville est derrière
  jeu(p(1, 0), p(1, 0.6), { envol: 1 }, 'power1.in');
  cam(p(1, 0), p(1, 0.58), { tx: F(-0.1, 0.15), ty: F(0.35, 0.3), tz: ZP + 1.6, ox: 0, oy: 0, oz: 2.2, fit: 0, cote: 0, haut: 0, roulis: 0 }, 'power2.in');
  // 2 : l'avenue. Entre deux écrans on suit la voiture, puis la caméra se tourne vers le service
  const ANGLE = F(0.55, 0.3), DX = F(7.2, 4.4), panneaux3 = Array.from({ length: NS }, (_, k) => { const c = k % 2 ? 1 : -1; return { c, z: ZA - 30 - k * ECART, x: c * DX, ry: -c * ANGLE }; });
  const suivre = z => ({ tx: 0.9, ty: -2.3, tz: z - 7, ox: 0, oy: F(3.3, 3.8), oz: F(17, 16), fit: F(0.9, 0.52), haut: F(0.02, 0.05), cote: 0, roulis: 0 });
  jeu(p(1, 0.35), p(1, 1), { ville: 1 }, 'power2.out');
  cam(p(1, 0.58), p(1, 0.8), { tx: 0, ty: -0.6, tz: ZA + 8, oy: 1.2, oz: 22 }, 'power1.out');
  jeu(p(1, 0.5), q(2, 0.045), { route: ZA - 12 }, 'power1.out');
  cam(p(1, 0.8), q(2, 0.03), suivre(ZA - 6), 'sine.inOut');
  panneaux3.forEach((o, k) => {
    const t = T_SRV(k), d = q(2, PAS_S) - q(2, 0), n = [Math.sin(o.ry), Math.cos(o.ry)], Rr = 17.4, z = o.z + 6.5;
    if (k) { jeu(t - d * 0.6, t - d * 0.02, { route: z }, 'sine.inOut'); cam(t - d * 0.62, t - d * 0.34, suivre(z + ECART * 0.55), 'sine.in'); }
    else jeu(t - d * 0.5, t, { route: z });
    cam(t - d * 0.34, t, { tx: o.x, tz: o.z, ox: n[0] * Rr, oz: n[1] * Rr, oy: -0.9, ty: 0.6, fit: F(1.36, 0.99), haut: F(0.012, 0.08), roulis: 0 }, 'sine.out');
    tl.to(A.leds, { [k]: 1, duration: d * 0.34, ease: 'none' }, t - d * 0.2);
  });
  // 3 : la méthode, quatre portiques sur la même route
  const dos = F(13, 17), zM = portiqueZ(0) + 24 - dos, zN = portiqueZ(NM - 1) + 3 - dos; // la caméra passe sous le portique k à la fin de l'étape k
  jeu(p(2, 0), p(2, 1), { route: zM }, 'power1.in'); cam(p(2, 0), p(2, 0.45), suivre(zM + 16), 'sine.in');
  cam(p(2, 0.45), p(2, 1), { ...suivre(zM), ty: F(-1.5, 0.1), oy: F(3.5, 2.6), oz: F(20, 24), cote: F(0.16, 0), haut: F(-0.07, 0.12) }, 'none');
  jeu(q(3, 0), q(3, 1), { route: zN }, 'none'); cam(q(3, 0), q(3, 1), { tz: zN - 7 }, 'none');
  // 4 : la voiture se gare devant le téléphone
  jeu(p(3, 0), p(3, 1), { route: ZC - F(9, 6.5), voie: F(4.6, 2.9) }, 'power2.out'); jeu(p(3, 0.5), q(4, 0.12), { cap: F(2.35, 2.5) }, 'power1.inOut');
  cam(p(3, 0), p(3, 1), { tx: 0, ty: 0, tz: ZC, ox: -1.6, oy: 0.3, oz: F(14.6, 13.8), fit: F(1.45, 0.88), cote: 0.2, haut: F(-0.03, 0.15) }, 'sine.inOut');
  jeu(p(3, 0.35), p(3, 0.9), { tel: 1 }, 'back.out(1.3)'); jeu(p(3, 0.35), q(4, 0.1), { telY: 0.34 }, 'power3.out');
  [0.08, 0.28, 0.48, 0.68].forEach((f, i) => tl.to(A.cartes, { [i]: 1, duration: q(4, 0.14) - q(4, 0), ease: 'back.out(1.9)' }, q(4, f)));
  cam(q(4, 0.05), q(4, 1), { ox: 1.8, oy: -0.2 });
  // 4 → 5 : l'écran du téléphone devient blanc, on entre dedans
  [0, 1, 2, 3].forEach(i => tl.to(A.cartes, { [i]: 0, duration: 0.15 / HAUTEURS[4], ease: 'power2.in' }, p(4, i * 0.03)));
  jeu(p(4, 0), p(4, 0.4), { telY: 0 }); jeu(p(4, 0.12), p(4, 0.45), { blanc: 1 });
  cam(p(4, 0.05), p(4, 0.62), { tx: F(-1.75, 0), ty: 0, ox: 0, oy: 0, oz: 1.6, fit: 0, cote: 0, haut: 0 }, 'power2.in');
  jeu(p(4, 0.62), p(4, 0.621), { tel: 0 }, 'none');
  couper(p(4, 0.6205), { tx: 0, ty: 0, tz: ZI, ox: -5, oy: 5, oz: 34, fit: F(1.5, 0.95), cote: -0.21, haut: F(-0.01, 0.17) });
  cam(p(4, 0.625), q(5, 0.03), { ox: 0, oy: 1.7, oz: F(19, 19) }, 'power3.out');
  jeu(p(4, 0.66), q(5, 0.03), { ring: 1 }, 'back.out(1.4)');
  [1, 2, 3, 4, 5].forEach(k => jeu(T_CANAL(k) - q(5, 0.075) + 5, T_CANAL(k) + 0.004, { canal: k }, 'power2.inOut'));
  // 5 → 6 : le podium devient la mer, vue du ciel
  jeu(p(5, 0), p(5, 0.35), { ring: 0 }, 'back.in(1.4)'); jeu(p(5, 0.02), p(5, 0.3), { mer: 0.1 }, 'power2.out'); jeu(p(5, 0.3), p(5, 0.62), { mer: 1 }, 'power2.in');
  cam(p(5, 0.02), p(5, 0.62), { oy: 24, oz: 7, cote: 0, haut: 0, ty: -3 }, 'power2.inOut');
  couper(p(5, 0.6205), { tx: 0, ty: 0, tz: ZV, ox: 0, oy: -1, oz: 27, fit: F(1.5, 0.93), cote: F(-0.05, 0), haut: F(-0.02, 0.1), roulis: 0.35 });
  cam(p(5, 0.625), q(6, 0.1), { ox: F(-2, 0), oy: F(-9.5, -7), oz: 15, cote: -0.185, haut: F(-0.01, 0.155), roulis: F(0.05, 0) }, 'power2.out');
  jeu(p(5, 0.6), q(6, 0.45), { relief: 1 }, 'none'); jeu(q(6, 0), q(6, 0.15), { villes: 1 }, 'back.out(2)'); jeu(q(6, 0.08), q(6, 0.95), { arcs: 3 }, 'none');
  cam(q(6, 0.1), q(6, 1), { ox: F(3, 1), oy: F(-7.5, -6), roulis: 0 });
  // 6 → 7 : on prend de l'altitude, les nuages couvrent la carte, la route est au-dessus
  jeu(p(6, 0), p(6, 0.12), { villes: 0 }); jeu(p(6, 0.05), p(6, 0.52), { veil: 1 }, 'power1.in');
  cam(p(6, 0), p(6, 0.55), { oy: -1, oz: 34, cote: 0, haut: 0 }, 'power2.in');
  jeu(p(6, 0.55), p(6, 0.551), { rail: 1, relief: 0 }, 'none'); jeu(p(6, 0.58), p(6, 1), { veil: 0 }, 'power1.out');
  jeu(p(6, 0.55), q(7, 0.05), { pousse: 1 }, 'power2.out'); couper(p(6, 0.5505), { cote: F(0.17, 0), haut: F(0, 0.13), roulis: 0 });
  tl.fromTo(A, { u: 0 }, { u: 0.06, duration: 7 - p(6, 0.55), ease: 'power1.out' }, p(6, 0.55)); jeu(7, q(7, 1), { u: 0.86 }, 'none'); jeu(q(7, 1), p(7, 0.55), { u: 1 }, 'none');
  // 7 → 8 : le sommet est dans les nuages, on ressort dans le studio des certifications
  jeu(p(7, 0.05), p(7, 0.52), { veil: 1 }, 'power1.in'); jeu(p(7, 0.55), p(7, 0.551), { rail: 0 }, 'none'); jeu(p(7, 0.58), p(7, 1), { veil: 0 }, 'power1.out');
  couper(p(7, 0.5505), { tx: 0, ty: 0, tz: ZM, ox: 4, oy: 3, oz: 26, fit: F(1.4, 0.86), cote: 0.2, haut: F(-0.01, 0.16), roulis: 0 });
  cam(p(7, 0.555), q(8, 0.05), { ox: -1, oy: 1, oz: F(15.5, 16) }, 'power3.out'); jeu(p(7, 0.6), q(8, 0.05), { medailles: 1 }, 'back.out(1.3)');
  Array.from({ length: NK - 1 }, (_, k) => k + 1).forEach(k => { const d = q(8, 0.48 / NK) - 8; jeu(T_CERT(k) - d, T_CERT(k) + 0.004, { med: k }, 'power2.inOut'); });
  // 8 → 9 : la dernière médaille se couche et devient l'asphalte
  cam(p(8, 0), p(8, 0.5), { oz: 7, cote: 0, haut: 0, fit: 0.6 }, 'power2.in'); jeu(p(8, 0.1), p(8, 0.55), { medailles: 0 }, 'power2.in');
  couper(p(8, 0.5505), { tx: 0, ty: 0, tz: ZT, ox: 0, oy: 40, oz: 8, fit: F(1.3, 0.75), cote: F(0.16, 0), haut: F(0, 0.15), roulis: -0.4 });
  jeu(p(8, 0.55), p(8, 0.551), { troupeau: 1 }, 'none');
  // 9 : le troupeau roule dans un sens, nous dans l'autre
  cam(p(8, 0.555), q(9, 0.12), { oy: F(17, 18), oz: F(17, 13), roulis: 0 }, 'power2.out'); jeu(p(8, 0.6), q(9, 0.3), { nous: 0.45 }, 'power1.out'); jeu(q(9, 0.3), q(9, 1), { nous: 1 }, 'sine.inOut');
  cam(q(9, 0.34), q(9, 0.72), { ox: F(-9, -4), oy: F(6, 8), oz: F(13, 14) }); cam(q(9, 0.72), q(9, 1), { ox: F(-6, -2), oy: F(3.6, 5), oz: F(13, 14) });
  // 10 : route de nuit derrière les contenus à lire
  cam(p(9, 0.1), 10.05, { ox: 0.4, oy: 2.6, oz: F(12, 14), ty: 1, cote: 0, haut: F(-0.12, 0.05), fit: 0.7 });
  cam(10.05, 10.5, { ox: F(5, 2.4), oy: 2, oz: F(10, 13) }); cam(10.5, 11, { ox: F(-4.5, -2), oy: 3, oz: F(12, 14) });
  // 11 : la route s'ouvre sur le logo
  cam(11, 11.4, { ox: 0, oy: 1.4, oz: 26, ty: 3 }, 'power2.in'); jeu(11.6, 11.601, { troupeau: 0 }, 'none');
  couper(11.601, { tx: 0, ty: YF - 1.25, tz: ZF, ox: 0, oy: 0, oz: F(36, 24), fit: F(1.1, 1), cote: 0, haut: F(0.175, 0.2), roulis: 0 });
  tl.set(A, { fuite: 0, ouvre: 0 }, 11); cam(11.605, 11.95, { oz: F(32, 20) });
  tl.fromTo(A, { retour: 0 }, { retour: 1, duration: 0.3, ease: 'power3.out', immediateRender: false }, 11.61);
  jeu(11.72, 11.88, { cadre: 1 }, 'back.out(1.5)'); jeu(11.8, 11.88, { ombre: 0.2 });
  A.lettres.forEach((_, i) => tl.to(A.lettres, { [i]: 1, duration: 0.09, ease: 'bounce.out' }, 11.72 + i * 0.014));
  // Lumière du fond : forte sur les bleus, discrète sur le blanc
  jeu(p(0, 0.3), p(0, 1), { lum: 1 }); jeu(p(1, 0), p(1, 0.6), { lum: 0.4, lx: 0 }); jeu(p(4, 0.62), p(4, 0.63), { lum: 0.22, lx: F(-0.2, 0), ly: F(0, 0.16) }, 'none'); jeu(p(5, 0.62), p(5, 0.63), { lum: 0.8 }, 'none'); jeu(p(6, 0.55), p(6, 0.56), { lum: 0.9, lx: F(0.2, 0), ly: 0.3 }, 'none'); jeu(p(7, 0.55), p(7, 0.56), { lum: 0.22, ly: F(0, 0.16) }, 'none'); jeu(11.3, 11.6, { lum: 0.15, lx: 0, ly: 0.1 });
  SCENES.forEach((id, i) => tl.fromTo('#' + id + ' .colle', { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.12 / HAUTEURS[i] }, p(i, -0.04)));
  // Le texte suivant n'apparaît qu'une fois son décor en place
  [[4, 0.66], [5, 0.66], [6, 0.62], [7, 0.62], [8, 0.45]].forEach(([i, f]) => tl.fromTo('#' + SCENES[i + 1] + ' .texte', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.14 / HAUTEURS[i], immediateRender: false }, p(i, f)).set('#' + SCENES[i + 1] + ' .texte', { autoAlpha: 0 }, 0));
  tl.fromTo('#services h2', { autoAlpha: 1, scale: 1 }, { autoAlpha: 0, scale: 1.2, duration: q(2, 0.02) - 2, ease: 'power1.in' }, q(2, 0.022));
  tl.set({}, {}, 12);

  // ---------- Le logo : une bille par point, un seul appel de dessin ----------
  const instancier = (src, n) => { const g = new THREE.InstancedBufferGeometry(); g.index = src.index; g.attributes = { ...src.attributes }; g.instanceCount = n; return g; };
  const gB = instancier(new THREE.SphereGeometry(1, mobile ? 18 : 28, mobile ? 12 : 20), N), aP = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4).setUsage(THREE.DynamicDrawUsage);
  gB.setAttribute('aP', aP);
  const uEt = { value: 1 }, matB = new THREE.MeshStandardMaterial({ color: MAT, roughness: 0.28 });
  matB.onBeforeCompile = s => { s.uniforms.uEt = uEt; s.vertexShader = 'attribute vec4 aP; uniform float uEt;\n' + s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position * aP.w * vec3(1., 1., uEt) + aP.xyz;'); };
  const billes = new THREE.Mesh(gB, matB); billes.frustumCulled = false; scene.add(billes);
  // Ombres douces sur un mur invisible, juste derrière : des disques flous qui partagent les positions des billes
  const gO = instancier(new THREE.PlaneGeometry(2, 2), N); gO.setAttribute('aP', aP);
  const matO = new THREE.ShaderMaterial({
    uniforms: { uZ: { value: 0 }, uF: { value: 0 } }, transparent: true, depthWrite: false,
    vertexShader: `attribute vec4 aP; uniform float uZ; varying vec2 vU; varying float vF;
      void main() { vU = position.xy; float h = max(0., aP.z - uZ); vF = 1. / (1. + h * .55);
        gl_Position = projectionMatrix * viewMatrix * vec4(aP.xy + vec2(-.12, -.2) * (1. + h) + position.xy * aP.w * (1.5 + h * .5), uZ, 1.); }`,
    fragmentShader: `varying vec2 vU; varying float vF; uniform float uF;
      void main() { float a = 1. - smoothstep(.25, 1., length(vU)); gl_FragColor = vec4(.04, .17, .25, a * uF * vF); }`
  });
  const ombres = new THREE.Mesh(gO, matO); ombres.frustumCulled = false; ombres.renderOrder = -10; scene.add(ombres);

  const R0 = 5.2, RF = 2.75;
  function placerSpirale(t, now) {
    const fin = t > 6, p = aP.array, R = fin ? RF : R0, a = fin ? 0 : now * 0.07 + A.ouvre * 1.6, c = Math.cos(a), s = Math.sin(a);
    for (let i = 0; i < N; i++) {
      const [px, py, pr] = D[i], r = Math.hypot(px, py), m = i * 4; let x, y, z, e = pr * R;
      if (fin) {
        // Les points reviennent de loin en spirale et se rangent dans le cadre
        const v = clamp(A.retour * 1.7 - alea(i) * 0.7, 0, 1), w = 1 - v, b = w * w * 3.2, cb = Math.cos(b), sb = Math.sin(b), g = 1 + w * 4;
        x = (px * cb - py * sb) * R * g; y = (px * sb + py * cb) * R * g + YF; z = ZF + w * (14 - r * 20); e *= Math.min(1, v * 1.6);
      } else {
        x = (px * c - py * s) * R; y = (px * s + py * c) * R; z = Math.sin(r * 7 - now * 1.5) * 0.22 * r - r * r * 0.7;
        const o = A.ouvre; if (o > 0) { const g = 1 + o * 2.4 * (0.35 / (r + 0.15) + 0.35); x *= g; y *= g; z -= o * (1 - r) * 26 + alea(i) * 14 * A.fuite; e = lerp(e, 0.05 + e * 0.35, A.fuite); }
        // La souris creuse un passage dans les billes ; un clic lance une onde depuis le centre
        const dx = x - main3.x, dy = y - main3.y, d = Math.hypot(dx, dy), q = main3.f * Math.max(0, 1 - d / 1.9);
        if (q > 0) { x += dx / (d + 0.01) * q * 0.75; y += dy / (d + 0.01) * q * 0.75; z += q * q * 2.2; }
        z += Math.exp(-((r - onde.v) ** 2) * 60) * 1.5;
        const k = INTRO.v; if (k > 0) { const j = (1 - k) * (1 - k); x *= j; y *= j; z += k * 5; }
      }
      p[m] = x; p[m + 1] = y; p[m + 2] = z; p[m + 3] = e;
    }
    aP.needsUpdate = true; uEt.value = fin ? 1 : 1 + A.fuite * 90;
  }
  const guide = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 28), new THREE.MeshStandardMaterial({ color: ENCRE, roughness: 0.18 })); scene.add(guide);

  // ---------- Campagnes : une photo, huit formats ----------
  const mur = new THREE.Group(); mur.position.z = ZP; scene.add(mur);
  const LP = 8.4, HP = LP * 862 / 1500;
  const tuiles = [
    // icône, largeur, hauteur, place sur ordinateur, place au téléphone, centre du recadrage
    [iFacebook, 3.1, 2.1, [-3.05, -1.85, 0.7], [-1.75, -2.75, 0.6]], [iInstagram, 2.3, 2.85, [-2.9, 1.25, 0.2], [-1.95, 2.45, 0.1]],
    [iYoutube, 3.6, 2.03, [2.9, 2.2, 0.1], [1.35, 3.0, 0.3]], [iSnapchat, 1.55, 2.75, [4.7, -0.55, -0.2], [2.35, 0.5, -0.2]],
    [iLinkedin, 2.25, 2.0, [2.55, -0.25, 0.7], [-2.1, -0.35, 0.3]], [iGoogle, 2.7, 1.8, [2.35, -2.75, 0.3], [1.75, -2.35, 0.4]],
    [iTiktok, 2.05, 3.65, [-0.1, 0.35, 1.6], [0.15, 0.3, 1.7]], [iX, 2.2, 1.35, [-0.25, -2.6, 0.4], [0.35, -4.25, 0.3]]
  ].map(([svg, w, h, po, pm], i) => {
    const g = new THREE.Group(), col = i % 4, lig = i >> 2;
    const u = { uT: { value: texs['decor-campagne'] }, uUv: { value: new THREE.Vector4() }, uDim: { value: new THREE.Vector2(1, 1) }, uR: { value: 0 }, uA: { value: 1 } };
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
      uniforms: u, side: THREE.DoubleSide, transparent: true,
      vertexShader: 'varying vec2 vP; uniform vec2 uDim; void main() { vP = position.xy * uDim; gl_Position = projectionMatrix * modelViewMatrix * vec4(vP, 0., 1.); }',
      fragmentShader: `uniform sampler2D uT; uniform vec4 uUv; uniform vec2 uDim; uniform float uR, uA; varying vec2 vP;
        void main() { vec2 q = abs(vP) - uDim * .5 + uR; float d = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - uR, aa = fwidth(d) + .0005;
          vec3 c = texture2D(uT, uUv.xy + (vP / uDim + .5) * uUv.zw).rgb;
          c = mix(c, vec3(1.), smoothstep(-.075 - aa, -.075, d) * step(.01, uR));             // liseré blanc
          float dedans = step(d, -.09); // au passage, la photo s'efface et laisse voir la ville
          gl_FragColor = vec4(gl_FrontFacing ? c : vec3(1.), uR < .001 ? 1. : 1. - smoothstep(-aa, 0., d)); gl_FragColor.a *= mix(1., uA, dedans); if (gl_FragColor.a < .01) discard;
          #include <colorspace_fragment>
        }`
    }));
    // Bandeau d'annonce et symbole du réseau, en volume devant la photo
    const lb = w - 0.36, bande = piece(g, planArrondi(lb, 0.42, 0.21), plat(toileDe(Math.round(lb * 170), 71, x => {
      x.fillStyle = BLANC; x.fillRect(0, 0, 999, 99); x.fillStyle = ENCRE; x.font = '700 29px Cabin'; x.fillText(MOTS.marque, 26, 46);
      if (lb > 1.95) { const L = lb * 170; x.fillStyle = BLEU; x.beginPath(); x.roundRect(L - 128, 9, 118, 53, 27); x.fill(); x.fillStyle = ENCRE; x.font = '700 25px Cabin'; x.fillText(MOTS.acheter, L - 112, 44, 92); }
    })), 0, -h / 2 + 0.42, 0.16);
    const socle = new THREE.Group(); socle.position.set(-w / 2 + 0.16, h / 2 - 0.16, 0.22); g.add(socle);
    piece(socle, new RoundedBoxGeometry(0.86, 0.86, 0.22, 4, 0.1), M.encre); piece(socle, icone3D(svg, 0.52), M.blanc, 0, 0, 0.12);
    g.add(m); mur.add(g);
    const r = w / h, ri = 1500 / 862, su = Math.min(1, r / ri) * (r < 1 ? 0.92 : 0.8), sv = su * ri / r, fx = 0.52, fy = r < 1 ? 0.5 : 0.66;
    return { g, u, w, h, bande, socle, p: F(po, pm), cx: (col - 1.5) * LP / 4, cy: (0.5 - lig) * HP / 2, a: [col / 4, (1 - lig) / 2, 0.25, 0.5], b: [clamp(fx - su / 2, 0, 1 - su), clamp(fy - sv / 2, 0, Math.max(0, 1 - sv)), su, Math.min(1, sv)], i };
  });
  function placerMur(now) {
    const e = A.eclate, v = A.affiche;
    mur.position.z = ZP - (1 - v) * 70; mur.rotation.set(0, (1 - v) * 2.4 + lisse.x * 0.08, 0);
    tuiles.forEach(o => {
      const k = clamp(e * 1.5 - (o.i * 0.37 % 1) * 0.5, 0, 1), q = k * k * (3 - 2 * k), saut = Math.sin(q * Math.PI), f = A.envol, w = lerp(LP / 4 + 0.004, o.w, q), h = lerp(HP / 2 + 0.004, o.h, q);
      const passe = o.i === 6; if (passe) o.u.uA.value = 1 - smoothstep(f, 0.25, 0.75);
      o.g.position.set(lerp(o.cx, o.p[0], q) * (1 + (passe ? 0 : f * 2.2)), lerp(o.cy, o.p[1], q) * (1 + (passe ? 0 : f * 1.8)) + Math.sin(now * 0.9 + o.i * 1.7) * 0.07 * q, lerp(0, o.p[2], q) + saut * 3.2 + (passe ? 0 : f * (7 + o.i % 3 * 3)));
      o.g.rotation.set(saut * 0.9 * (o.i % 2 ? 1 : -1) + (passe ? 0 : f * 1.2), saut * 1.5 * (o.i % 3 - 1) - o.p[0] * 0.035 * q + Math.sin(now * 0.6 + o.i) * 0.04 * q, saut * 0.3 * (o.i % 2 ? 1 : -1) + (passe ? 0 : f * (o.i % 2 ? 1 : -1)));
      o.u.uDim.value.set(w, h); o.u.uR.value = q * 0.22; o.u.uUv.value.set(...o.a.map((x, n) => lerp(x, o.b[n], q)));
      const s = smoothstep(e, 0.62 + o.i * 0.03, 0.8 + o.i * 0.03) * (passe ? 1 - smoothstep(f, 0, 0.35) : 1); pop(o.bande, s); pop(o.socle, s * (1 + 0.25 * Math.sin(s * Math.PI))); o.socle.rotation.y = (1 - s) * 4;
    });
  }

  // ---------- Avenue des services ----------
  const SOL = -4.9, avenue = new THREE.Group(); scene.add(avenue);
  const SERVICES = LI.services.map(li => [titreDe(li), li.querySelector('img')?.dataset.tex || 'decor-campagne']);
  const LE = 9.6, HE = 6, ecrans = SERVICES.map(([nom, img], k) => {
    const p = panneaux3[k], g = new THREE.Group(); g.position.set(p.x, 0, p.z); g.rotation.y = p.ry; avenue.add(g);
    piece(g, new RoundedBoxGeometry(LE + 0.5, HE + 0.5, 0.6, 4, 0.2), M.encre, 0, 0, -0.34);
    const m = piece(g, new THREE.PlaneGeometry(LE, HE), new THREE.ShaderMaterial({
      uniforms: { uT: { value: texs[img] }, uG: { value: 0 }, uVoile: { value: 0 }, uB: { value: new THREE.Color(BLEU) }, uN: { value: new THREE.Color('#0F3A55') }, uS: { value: 1 } },
      vertexShader: 'varying vec2 vU; void main() { vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `uniform sampler2D uT; uniform float uG, uVoile, uS; uniform vec3 uB, uN; varying vec2 vU;
        void main() {
          vec2 n = vec2(64., 40.), c = (floor(vU * n) + .5) / n, r = vec2(.5 + (c.x - .5) * uS, c.y); float h = fract(sin(dot(floor(vU * n), vec2(12.9, 78.2))) * 43758.5);
          vec3 net = texture2D(uT, vec2(.5 + (vU.x - .5) * uS, vU.y)).rgb, gros = texture2D(uT, r).rgb;
          float a = clamp(uG * 2.4 - c.x * .8 - h * .5, 0., 1.), b = clamp(uG * 2.4 - 1.1 - c.x * .3, 0., 1.);   // les diodes s'allument, puis l'image devient nette
          vec2 f = abs(fract(vU * n) - .5); float grille = 1. - smoothstep(.34, .44, max(f.x, f.y));
          vec3 k = mix(uN * (.5 + grille), mix(uB * 1.1, gros, a) * (.25 + grille * .95), a); k = mix(k, net, b);
          gl_FragColor = vec4(mix(k, uB, uVoile), 1.);
          #include <colorspace_fragment>
        }`
    }));
    quandPrete(img, im => { m.material.uniforms.uS.value = Math.min(1, 1.6 * im.naturalHeight / im.naturalWidth); });
    const gt = texte3D(nom, 0.92, 0.36), et = Math.min(1, LE / gt.userData.l), titre = piece(g, gt, M.neon, -LE / 2 + gt.userData.l * et / 2, HE / 2 + 1.02, 0.1); titre.scale.setScalar(et);
    for (const x of [-3, 3]) piece(g, new THREE.BoxGeometry(0.35, -SOL, 0.35), M.encre, x, SOL / 2 - 0.4, -0.6);
    return { g, m, titre };
  });
  const LONG = ZA - ZC + 60, nI = mobile ? 150 : 260, gI = new THREE.BoxGeometry(1, 1, 1), aD = new Float32Array(nI * 4), immeubles = new THREE.InstancedMesh(gI, new THREE.ShaderMaterial({
    uniforms: { uN: { value: new THREE.Color(NUIT) }, uV: { value: 1 }, uF: { value: new THREE.Vector2(20, 90) } },
    vertexShader: `attribute vec4 aD; varying vec2 vF; flat varying float vS; varying float vD, vH; varying vec3 vNo; uniform float uV;
      void main() { vNo = normal; vec3 p = position; float m = smoothstep(0., 1., uV * 1.6 - aD.w * .6); p.y = (p.y + .5) * m; vS = aD.w; vH = (p.y) * aD.y;
        vF = abs(normal.x) > .5 ? vec2(position.z * aD.z, p.y * aD.y) : vec2(position.x * aD.x, p.y * aD.y);
        vec4 v = viewMatrix * instanceMatrix * vec4(p, 1.); vD = -v.z; gl_Position = projectionMatrix * v; }`,
    fragmentShader: `uniform vec3 uN; uniform vec2 uF; varying vec2 vF; flat varying float vS; varying float vD, vH; varying vec3 vNo;
      float hz(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1)) + vS * 91.) * 43758.5); }
      void main() {
        vec3 mur = mix(vec3(.004, .022, .038), vec3(.009, .042, .07), abs(vNo.x) > .5 ? .35 : 1.);
        vec2 g = vF / vec2(.8, 1.15), c = floor(g), f = fract(g); float net = 1. - smoothstep(.15, .6, max(fwidth(g.x), fwidth(g.y)));
        float fen = step(.18, f.x) * step(f.x, .82) * step(.22, f.y) * step(f.y, .78), al = hz(c);
        vec3 lum = mix(vec3(.09, .32, .58), vec3(.75, .9, 1.), step(.82, hz(c + 7.)));
        vec3 k = mur + (abs(vNo.y) > .5 ? 0. : mix(.03, fen * step(.72, al) * (.12 + al * .3), net)) * lum;
        gl_FragColor = vec4(mix(k, uN, smoothstep(uF.x, uF.y, vD)), 1.);
        #include <colorspace_fragment>
      }`
  }), nI);
  { const mt = new THREE.Matrix4(); for (let i = 0; i < nI; i++) { const c = i % 2 ? 1 : -1, l = 6 + alea(i) * 6, p = 6 + alea(i + 500) * 6, rang = alea(i + 900) < 0.6 ? 0 : 1, h = 9 + alea(i + 200) ** 2 * 34 + rang * 12; aD.set([l, h, p, alea(i + 40)], i * 4);
    immeubles.setMatrixAt(i, mt.makeScale(l, h, p).setPosition(c * (F(19, 15) + rang * 13 + alea(i + 70) * 3), SOL, ZA + 8 - (i >> 1) / (nI / 2) * LONG)); }
    gI.setAttribute('aD', new THREE.InstancedBufferAttribute(aD, 4)); immeubles.frustumCulled = false; avenue.add(immeubles); }
  // Portiques de la méthode : quatre panneaux d'autoroute au-dessus de la voie
  const portiques = LI.methode.map(titreDe).map((n, k) => {
    const g = new THREE.Group(), L = F(9.6, 7.4), Hp = F(2.5, 2.3); g.position.set(0, 0, portiqueZ(k)); avenue.add(g);
    for (const x of [-1, 1]) piece(g, new THREE.BoxGeometry(0.32, 9, 0.32), M.metal, x * 7.2, SOL + 4.5, 0);
    for (const y of [0, 0.7]) piece(g, new THREE.BoxGeometry(14.8, 0.16, 0.16), M.metal, 0, SOL + 8 + y, 0);
    const p = new THREE.Group(); p.position.set(F(0, 0.9), SOL + 7.9, 0.35); p.scale.setScalar(F(1, 0.8)); g.add(p); // au téléphone : dans l'axe de la caméra, et entier
    piece(p, new RoundedBoxGeometry(L, Hp, 0.18, 3, 0.09), M.blanc);
    piece(p, planArrondi(L - 0.22, Hp - 0.22, 0.2), plat(toileDe(1024, Math.round(1024 * Hp / L), (x, l = 1024, h = Math.round(1024 * Hp / L)) => {
      x.fillStyle = '#2E78AC'; x.fillRect(0, 0, l, h); x.fillStyle = BLANC; x.beginPath(); x.roundRect(44, h / 2 - 72, 144, 144, 36); x.fill();
      x.fillStyle = '#1E5E8C'; x.textAlign = 'center'; x.font = '700 118px Cabin'; x.fillText(k + 1, 116, h / 2 + 42);
      x.fillStyle = BLANC; x.textAlign = 'left'; const mots = n.replace(' & ', ' &|').split(/\|| (?=sur)/); x.font = '700 86px Cabin'; mots.forEach((m, i) => x.fillText(m, 232, h / 2 + (mots.length > 1 ? i * 92 - 16 : 30)));
      x.lineWidth = 13; x.strokeStyle = BLANC; x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.moveTo(l - 92, h / 2 + 62); x.lineTo(l - 92, h / 2 - 58); x.moveTo(l - 130, h / 2 - 18); x.lineTo(l - 92, h / 2 - 60); x.lineTo(l - 54, h / 2 - 18); x.stroke();
    })), 0, 0, 0.1);
    return p;
  });
  // Chaussée mouillée : vrai reflet sur ordinateur, sol uni au téléphone
  const sol = reflets ? new Reflector(new THREE.PlaneGeometry(260, 300), { textureWidth: 640, textureHeight: 400, multisample: 0, clipBias: 0.003, shader: {
    name: 'Chaussee', uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, uN: { value: new THREE.Color(NUIT) } },
    vertexShader: 'uniform mat4 textureMatrix; varying vec4 vP; varying vec3 vW; varying float vD; void main() { vP = textureMatrix * vec4(position, 1.); vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vec4 v = viewMatrix * w; vD = -v.z; gl_Position = projectionMatrix * v; }',
    fragmentShader: `uniform sampler2D tDiffuse; uniform vec3 uN; varying vec4 vP; varying vec3 vW; varying float vD;
      void main() { vec2 u = vP.xy / vP.w; u.x += sin(vW.z * 1.6 + sin(vW.x * 1.7) * 2.) * .0016; vec3 c = vec3(0.); float s = 0.;
        for (int i = -4; i <= 4; i++) { float w = 1. / (1. + .25 * float(i * i)); c += w * texture2D(tDiffuse, u + vec2(0., float(i) * .008)).rgb; s += w; }
        gl_FragColor = vec4(mix(uN, c / s, .5 * (1. - smoothstep(35., 95., vD))), 1.);
        #include <colorspace_fragment>
      }`
  } }) : new THREE.Mesh(new THREE.PlaneGeometry(260, 300), new THREE.MeshBasicMaterial({ color: NUIT, toneMapped: false }));
  sol.rotation.x = -Math.PI / 2; sol.position.set(0, SOL, ZA - 110); avenue.add(sol);

  // Marquage au sol, partagé par la ville et l'autoroute
  const bandes = (parent, xs, L, z0, tirets, y) => { const n = Math.ceil(L / 6), m = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.16, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#8FB6CF', toneMapped: false }), n * xs.length), k = new THREE.Matrix4();
    xs.forEach((x, a) => { for (let i = 0; i < n; i++) m.setMatrixAt(a * n + i, k.makeScale(1, 1, tirets[a] ? 2.6 : 6.02).setPosition(x, y, z0 - i * 6)); }); m.frustumCulled = false; parent.add(m); return m; };
  bandes(avenue, [-4.6, 0, 4.6], LONG, ZA + 10, [0, 1, 0], SOL + 0.03);

  // ---------- La voiture (modèle « Car Concept », Eric Chadwick / Darmstadt Graphics Group, CC BY 4.0, allégé et repeint) ----------
  const texDouce = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, '#fff'); r.addColorStop(0.35, 'rgba(255,255,255,.55)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return texture(c); })();
  function ombreMat(o) { return new THREE.MeshBasicMaterial({ map: texDouce, color: '#0A2434', transparent: true, opacity: o, depthWrite: false, toneMapped: false }); }
  const auto = (() => {
    const copie = brut.slice().buffer, lh = new DataView(copie).getUint32(0, true), infos = JSON.parse(new TextDecoder().decode(new Uint8Array(copie, 4, lh))), base = 4 + lh;
    const lire3 = (L, dec) => Object.fromEntries(L.map(({ c, n, t, p, q, i }) => {
      const P = new Int16Array(copie, base + dec + p, n * 3), Q = new Int8Array(copie, base + dec + q, n * 4), g = new THREE.BufferGeometry(), a = new Float32Array(n * 3), b = new Float32Array(n * 3);
      for (let k = 0; k < n; k++) for (let j = 0; j < 3; j++) { a[k * 3 + j] = P[k * 3 + j] / 32767 * 3; b[k * 3 + j] = Q[k * 4 + j] / 127; }
      g.setAttribute('position', new THREE.BufferAttribute(a, 3)); g.setAttribute('normal', new THREE.BufferAttribute(b, 3));
      g.setIndex(new THREE.BufferAttribute(n > 65535 ? new Uint32Array(copie, base + dec + i, t) : new Uint16Array(copie, base + dec + i, t), 1)); return [c, g];
    }));
    return { haut: lire3(infos.a, 0), bas: lire3(infos.b, infos.db) };
  })();
  const ROUES = [[0.976, 1.485, 0], [-0.976, 1.485, 1], [0.982, -1.314, 0], [-0.982, -1.314, 1]];
  const MV = {
    peinture: new THREE.MeshPhysicalMaterial({ color: '#4F9BD2', emissive: '#0F3E60', metalness: 0.45, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.06 }),
    bas: new THREE.MeshStandardMaterial({ color: '#0C1B26', metalness: 0.6, roughness: 0.3 }), vitre: new THREE.MeshStandardMaterial({ color: '#04090D', metalness: 0.2, roughness: 0.04, envMapIntensity: 1.6 }),
    noir: new THREE.MeshStandardMaterial({ color: '#04070A', roughness: 0.7 }), phare: new THREE.MeshBasicMaterial({ color: '#FFFFFF', toneMapped: false }), feu: new THREE.MeshBasicMaterial({ color: '#FF2B1C', toneMapped: false }),
    jante: new THREE.MeshStandardMaterial({ color: '#B9C6CF', metalness: 0.95, roughness: 0.25 }), pneu: new THREE.MeshStandardMaterial({ color: '#08090A', roughness: 0.85 })
  };
  const lueur = (l, h, c, o) => new THREE.Mesh(new THREE.PlaneGeometry(l, h), new THREE.MeshBasicMaterial({ map: texDouce, color: c, transparent: true, opacity: o, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false }));
  const nous = new THREE.Group(), roues = []; scene.add(nous);
  ['peinture', 'bas', 'vitre', 'noir', 'phare', 'feu'].forEach(c => piece(nous, auto.haut[c], MV[c]));
  ROUES.forEach(([x, z, d]) => { const g = new THREE.Group(), r = new THREE.Group(); g.position.set(x, 0.384, z); if (d) g.rotation.y = Math.PI; piece(r, auto.haut.jante, MV.jante); piece(r, auto.haut.pneu, MV.pneu); g.add(r); nous.add(g); r.userData.s = d ? -1 : 1; roues.push(r); });
  piece(nous, new THREE.PlaneGeometry(3.4, 6.2).rotateX(-Math.PI / 2), ombreMat(0.85), 0, 0.02, 0);
  // Faisceaux des phares et halo des feux, allumés la nuit
  const phares = new THREE.Group(); nous.add(phares);
  { const f = lueur(5.6, 13, '#BFE2F8', 0.4); f.rotation.x = -Math.PI / 2; f.position.set(0, 0.05, 7.4); phares.add(f);
    for (const x of [-0.72, 0.72]) { const a = lueur(1.5, 0.9, '#E8F6FF', 0.75); a.position.set(x, 0.66, 2.36); phares.add(a); const b = lueur(1.3, 0.7, '#FF3A28', 0.6); b.position.set(x, 0.78, -2.32); b.rotation.y = Math.PI; phares.add(b); } }
  // Les autres : une version légère, une seule géométrie colorée par sommet, dessinée d'un coup
  const NV = mobile ? 26 : 44;
  const teinter = (g, c, m) => { const o = g.clone(); if (m) o.applyMatrix4(m); const n = o.attributes.position.count, k = new THREE.Color(c), a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([k.r, k.g, k.b], i * 3); o.setAttribute('color', new THREE.BufferAttribute(a, 3)); return o; };
  const legere = mergeGeometries([teinter(auto.bas.peinture, '#FFFFFF'), teinter(auto.bas.bas, '#26343E'), teinter(auto.bas.vitre, '#060C11'), teinter(auto.bas.noir, '#05080B'), teinter(auto.bas.phare, '#FFFFFF'), teinter(auto.bas.feu, '#C81E12'),
    ...ROUES.flatMap(([x, z, d]) => { const m = new THREE.Matrix4().makeRotationY(d ? Math.PI : 0).setPosition(x, 0.384, z); return [teinter(auto.bas.jante, '#8E9BA4', m), teinter(auto.bas.pneu, '#0A0B0C', m)]; })]);
  const autres = new THREE.InstancedMesh(legere, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.28, metalness: 0.25 }), NV); autres.frustumCulled = false; scene.add(autres);
  const halos = (() => {
    const g = mergeGeometries([[0.72, 0.66, 2.4, 0, '#DDF1FF'], [-0.72, 0.66, 2.4, 0, '#DDF1FF'], [0.72, 0.78, -2.36, 1, '#E03020'], [-0.72, 0.78, -2.36, 1, '#E03020']].map(([x, y, z, d, c]) => teinter(new THREE.PlaneGeometry(d ? 1.2 : 2.1, d ? 0.6 : 1.2), c, new THREE.Matrix4().makeRotationY(d ? Math.PI : 0).setPosition(x, y, z))));
    const m = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ map: texDouce, vertexColors: true, transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }), NV); m.instanceMatrix = autres.instanceMatrix; m.frustumCulled = false; scene.add(m); return m;
  })();
  const ombresV = new THREE.InstancedMesh(new THREE.PlaneGeometry(3.2, 6).rotateX(-Math.PI / 2).translate(0, 0.02, 0), ombreMat(0.8), NV); ombresV.instanceMatrix = autres.instanceMatrix; ombresV.frustumCulled = false; scene.add(ombresV);
  const mV = new THREE.Matrix4(), modulo = (a, n) => ((a % n) + n) % n;
  const TEINTES = ['#EEF4F8', '#C4D3DD', '#8FA9BA', '#FFFFFF', '#5E7C90'];
  function trafic(mode, now, zc) {                         // ville : deux sens de circulation ; troupeau : tous pareils, dans le même sens
    const n = mode === 'ville' ? Math.min(NV, mobile ? 10 : 16) : mode === 'nuit' ? (mobile ? 8 : 12) : NV; autres.count = halos.count = ombresV.count = n;
    for (let i = 0; i < n; i++) {
      if (mode === 'ville') { const face = i % 3 !== 0, L = 150, z = zc + 12 - modulo(i * L / n + alea(i) * 5 - (face ? now * 9 : -now * 3.2) + (face ? 0 : zc * 0.4), L); const loin = !face && Math.abs(z - nous.position.z) < 9; mV.makeRotationY(face ? 0 : Math.PI).setPosition(face ? -2.3 : 2.3, loin ? -60 : SOL, z); }
      else { const voies = F([-9.6, -5.2, 5.2, 9.6], [-7.6, -4, 4, 7.6]), rang = Math.floor(i / 4), L = Math.ceil(n / 4) * (mode === 'nuit' ? 26 : 7.6), z = ZT + 26 - modulo(rang * L / Math.ceil(n / 4) + (i % 4) * 2.4 - now * (mode === 'nuit' ? 13 : 4.5), L); mV.makeRotationY(0).setPosition(voies[i % 4], 0, z); }
      autres.setMatrixAt(i, mV);
    }
    autres.instanceMatrix.needsUpdate = true;
    const m = mode === 'ville' ? 1 : 0; if (trafic.m !== m) { trafic.m = m; for (let i = 0; i < NV; i++) autres.setColorAt(i, new THREE.Color(m ? TEINTES[i % 5] : '#E9F0F5')); autres.instanceColor.needsUpdate = true; }
  }
  // Autoroute du troupeau
  const autoroute = new THREE.Group(); autoroute.position.z = ZT; scene.add(autoroute);
  piece(autoroute, new THREE.PlaneGeometry(240, 260).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#0C2738', toneMapped: false }), 0, -0.02, -60);
  const VX = F([-12, -7.4, -2.6, 2.6, 7.4, 12], [-9.6, -5.8, -2.1, 2.1, 5.8, 9.6]), marques = bandes(autoroute, VX, 200, 40, [0, 1, 0, 0, 1, 0], 0.02);
  { const n = 20, m = new THREE.InstancedMesh(new THREE.BoxGeometry(0.16, 6.4, 0.16).translate(0, 3.2, 0), M.metal, n * 2), l = new THREE.InstancedMesh(new THREE.PlaneGeometry(9, 9), new THREE.MeshBasicMaterial({ map: texDouce, color: '#9FD2F2', transparent: true, opacity: 0.34, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }), n * 2), sl = new THREE.InstancedMesh(new THREE.PlaneGeometry(16, 13).rotateX(-Math.PI / 2), l.material, n * 2);
    for (let i = 0; i < n * 2; i++) { const x = (i % 2 ? 1 : -1) * F(14, 11), z = 30 - (i >> 1) * 14; m.setMatrixAt(i, mV.makeTranslation(x, 0, z)); l.setMatrixAt(i, mV.makeTranslation(x * 0.93, 6.5, z)); sl.setMatrixAt(i, mV.makeTranslation(x * 0.8, 0.03, z)); }
    [m, l, sl].forEach(o => { o.frustumCulled = false; autoroute.add(o); }); autoroute.userData.lampes = [m, l, sl]; }

  // ---------- Téléphone et conversation ----------
  const tel = new THREE.Group(); tel.position.set(F(-1.75, 0), 0, ZC); scene.add(tel);
  piece(tel, new RoundedBoxGeometry(2.66, 5.4, 0.3, 6, 0.14), M.metal);
  piece(tel, planArrondi(2.54, 5.28, 0.34), new THREE.MeshBasicMaterial({ color: '#04121C', toneMapped: false }), 0, 0, 0.152);
  piece(tel, planArrondi(2.4, 5.14, 0.28), plat(toileDe(600, 1285, g => {
    g.fillStyle = '#DCEBF5'; g.fillRect(0, 0, 600, 1285);
    g.fillStyle = BLANC; g.fillRect(0, 0, 600, 210);
    g.fillStyle = ENCRE; g.font = '700 34px Cabin'; g.fillText('23:42', 44, 58);
    g.beginPath(); g.roundRect(500, 32, 56, 28, 9); g.fill();
    g.fillStyle = BLEU; g.beginPath(); g.arc(88, 142, 42, 0, TAU); g.fill();
    g.fillStyle = BLANC; g.save(); g.translate(88, 142); D.forEach(([x, y, r]) => { if (r > 0.03) { g.beginPath(); g.arc(x * 32, -y * 32, r * 32, 0, TAU); g.fill(); } }); g.restore();
    g.fillStyle = ENCRE; g.font = '700 38px Cabin'; g.fillText(MOTS.boutique, 152, 136); g.font = '400 29px Cabin'; g.fillText(MOTS.assistant, 152, 176);
    g.fillStyle = BLANC; g.beginPath(); g.roundRect(28, 1172, 440, 80, 40); g.fill(); g.fillStyle = BLEU; g.beginPath(); g.arc(528, 1212, 40, 0, TAU); g.fill();
    g.fillStyle = BLANC; g.beginPath(); g.moveTo(514, 1194); g.lineTo(548, 1212); g.lineTo(514, 1230); g.fill();
    g.fillStyle = '#5A7282'; g.font = '400 30px Cabin'; g.fillText(MOTS.message, 62, 1222);
  })), 0, 0, 0.158);
  piece(tel, planArrondi(0.7, 0.17, 0.085), new THREE.MeshBasicMaterial({ color: '#04121C', toneMapped: false }), 0, 2.36, 0.164);
  const ECHANGE = $$('#conversation > li').map(li => [+li.dataset.cote, li.textContent.trim()]);
  let yc = 1.6;
  const messages = ECHANGE.map(([qui, texte], i) => {
    const K = 168, marge = 34, c = document.createElement('canvas').getContext('2d'); c.font = '700 40px Cabin';
    const lignes = []; let l = ''; texte.split(' ').forEach(w => { const e = l ? l + ' ' + w : w; if (c.measureText(e).width > 350 && l && !/^[?!]$/.test(w)) { lignes.push(l); l = w; } else l = e; }); lignes.push(l);
    const pl = Math.max(...lignes.map(x => c.measureText(x).width)) + marge * 2, ph = lignes.length * 48 + marge * 1.5, w = pl / K, h = ph / K, g = new THREE.Group();
    const forme = new THREE.ExtrudeGeometry(rectangle(w, h, 0.24), { depth: 0.1, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 3, curveSegments: 10 });
    piece(g, forme, qui ? M.encre : M.blanc);
    piece(g, planArrondi(w, h, 0.24), plat(toileDe(Math.ceil(pl), Math.ceil(ph), x => { x.fillStyle = qui ? ENCRE : BLANC; x.fillRect(0, 0, 999, 999); x.font = '700 40px Cabin'; x.fillStyle = qui ? BLANC : ENCRE; lignes.forEach((s, k) => x.fillText(s, marge, marge * 0.7 + 38 + k * 48)); })), 0, 0, 0.134);
    yc -= h / 2; g.userData = { x: qui ? 1.3 - w / 2 + 0.42 : -1.3 + w / 2 - 0.42, y: yc, z: 0.5 + i * 0.1, cote: qui ? 1 : -1 }; yc -= h / 2 + 0.2;
    tel.add(g); return g;
  });
  // Le client : sa photo sur un jeton
  const jeton = new THREE.Group(); scene.add(jeton);
  piece(jeton, new THREE.CylinderGeometry(0.92, 0.92, 0.2, 64).rotateX(Math.PI / 2), M.blanc);
  const disque = new THREE.CircleGeometry(0.84, 64); quandPrete('decor-client', im => { const uv = disque.attributes.uv, k = 0.34; for (let i = 0; i < uv.count; i++) uv.setXY(i, 0.5 + (uv.getX(i) - 0.5) * k, 0.62 + (uv.getY(i) - 0.5) * k * im.naturalWidth / im.naturalHeight); uv.needsUpdate = true; });
  piece(jeton, disque, new THREE.MeshBasicMaterial({ map: texs['decor-client'], toneMapped: false }), 0, 0, 0.104);

  // Au moment de partir, l'écran devient blanc et on entre dedans
  const blancheur = piece(tel, planArrondi(2.4, 5.14, 0.28), new THREE.MeshBasicMaterial({ color: BLANC, toneMapped: false, transparent: true, opacity: 0 }), 0, 0, 0.17);

  // ---------- Six canaux : un manège de symboles en volume ----------
  const manege = new THREE.Group(); manege.position.z = ZI; scene.add(manege);
  const SYMBOLES = { whatsapp: iWhatsapp, web: iWeb, messenger: iMessenger, appel: iAppel, data: iData, jeu: iJeu };
  const canaux = LI.canaux.map((li, k) => { const svg = SYMBOLES[li.dataset.icone] || Object.values(SYMBOLES)[k], g = new THREE.Group(); piece(g, icone3D(svg, 5.4, 4.5), new THREE.MeshStandardMaterial({ color: MAT, roughness: 0.16, metalness: 0.05 })); manege.add(g); return g; });
  const cActif = new THREE.Color(MAT), cRepos = new THREE.Color('#A9C7DB');

  // Podium lumineux : il porte les symboles, puis les médailles
  const podium = z => { const g = new THREE.Group(); g.position.set(0, F(-3.4, -3.2), z); [[3.5, 0.34], [2.9, 0.3], [2.3, 0.26]].forEach(([r, h], i) => { piece(g, new THREE.CylinderGeometry(r, r, h, 72), M.blanc, 0, i * 0.3 - 0.3, 0); piece(g, new THREE.TorusGeometry(r, 0.035, 8, 96).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: BLEU, toneMapped: false }), 0, i * 0.3 - 0.3 + h / 2, 0); });
    piece(g, new THREE.CircleGeometry(7, 64).rotateX(-Math.PI / 2), ombreMat(0.2), 0, -0.46, 0); scene.add(g); return g; };
  const podiumC = podium(ZI);
  const mer = piece(podiumC, new THREE.CircleGeometry(2.3, 72).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: ENCRE, toneMapped: false }), 0, 0.45, 0);
  // Couloir de cadres arrondis, celui du logo, pour donner de la profondeur aux fonds clairs
  const couloir = new THREE.Group(), matCouloir = new THREE.MeshBasicMaterial({ toneMapped: false, transparent: true, opacity: 0.5 }); scene.add(couloir);
  { const f = rectangle(12, 12, 3); f.holes.push(new THREE.Path(rectangle(11.5, 11.5, 2.8).getPoints(16))); const g = new THREE.ShapeGeometry(f, 16); for (let i = 0; i < 7; i++) piece(couloir, g, matCouloir, 0, 0, -i * 5.5); }

  // ---------- Relief : chaque pays est une plaque, l'Afrique francophone se lève plus haut ----------
  const EC = 0.112, lieu = (lon, lat) => [(lon - 17) * EC, (lat - 9) * EC];
  const VILLES = [['Abidjan', -4, 5.35], ['Paris', 2.35, 48.85], ['Dakar', -17.2, 14.7], ['Kinshasa', 15.3, -4.3]].map(([n, a, b]) => ({ n, p: new THREE.Vector3(...lieu(a, b), 0.62) }));
  const terres = [];
  pays.forEach(({ f, p }) => p.forEach(an => {
    const pts = r => { const o = []; for (let i = 0; i < r.length - 2; i += 2) o.push(new THREE.Vector2(...lieu(r[i], r[i + 1]))); return o; };
    const s = new THREE.Shape(pts(an[0])); s.holes = an.slice(1).map(r => new THREE.Path(pts(r)));
    const g = new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }), n = g.attributes.position.count; g.computeBoundingBox();
    const c = g.boundingBox.getCenter(new THREE.Vector3()), d = Math.hypot(c.x - VILLES[0].p.x, c.y - VILLES[0].p.y), a = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) a.set([d / 8.5, f, c.x, c.y], i * 4); g.setAttribute('aT', new THREE.BufferAttribute(a, 4)); terres.push(g);
  }));
  const uMonte = { value: 0 }, matT = new THREE.MeshStandardMaterial({ roughness: 0.45 });
  matT.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uMonte, uTps });
    s.vertexShader = 'attribute vec4 aT; uniform float uMonte, uTps; varying float vT;\n' + s.vertexShader.replace('#include <begin_vertex>', `vT = aT.y; float m = clamp(uMonte * 2.2 - aT.x * 1.2, 0., 1.), b = 1. - pow(1. - m, 3.) * cos(m * 9.);
      float on = exp(-pow(mod(uTps * 1.7, 13.) - aT.x * 8.5, 2.) * 1.5) * uMonte;
      vec3 transformed = vec3(mix(aT.zw, position.xy, .15 + .835 * min(1., m * 2.)), position.z * max(.02, b * (.16 + aT.y * .42 + on * .22)) - (1. - m) * 9.);`);
    s.fragmentShader = 'varying float vT;\n' + s.fragmentShader.replace('#include <color_fragment>', 'diffuseColor.rgb = mix(vec3(.045, .16, .27), vec3(.88, .94, .98), vT);');
  };
  const terre = new THREE.Mesh(mergeGeometries(terres), matT); terre.position.z = ZV; terre.frustumCulled = false; scene.add(terre);
  const EASE = gsap.parseEase('sine.inOut');
  const trajets = [1, 2, 3].map(k => { const a = VILLES[0].p, b = VILLES[k].p, d = a.distanceTo(b), m = a.clone().lerp(b, 0.5); m.z += 1.4 + d * 0.5;
    const g = new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a.clone(), m, b.clone()), 72, 0.045, 8), new THREE.ShaderMaterial({ uniforms: { uV: { value: 0 }, uTps }, vertexShader: 'varying float vX; void main() { vX = uv.x; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: 'uniform float uV, uTps; varying float vX; void main() { if (vX > uV) discard; float p = fract(vX * 1.4 - uTps * .55); gl_FragColor = vec4(mix(vec3(.34, .68, .95), vec3(1.), max(pow(p, 5.), smoothstep(uV - .08, uV, vX) * step(uV, .99))), 1.);\n#include <colorspace_fragment>\n}' }));
    g.position.z = ZV; scene.add(g); return g; });
  const reperes = VILLES.map((v, i) => {
    const g = new THREE.Group(); g.position.set(v.p.x, v.p.y, ZV + 0.5);
    piece(g, new THREE.CylinderGeometry(0.13, 0.13, 0.5, 24).rotateX(Math.PI / 2), M.bleu, 0, 0, 0.25);
    const l = 60 + v.n.length * 27, s = new THREE.Sprite(new THREE.SpriteMaterial({ map: toileDe(l, 78, x => { x.fillStyle = BLEU; x.beginPath(); x.roundRect(0, 0, l, 78, 39); x.fill(); x.fillStyle = NUIT; x.font = '700 44px Cabin'; x.textAlign = 'center'; x.fillText(v.n, l / 2, 54); }), toneMapped: false, depthTest: false, transparent: true }));
    const k = F(0.0076, 0.008); s.center.set(i === 2 ? F(1.08, 0.3) : -0.08, i === 2 ? F(0.5, -0.4) : 0.5); s.position.set(i === 2 ? -0.2 : 0.2, 0, 0.5); s.renderOrder = 20; s.userData = { l: l * k, h: 78 * k };
    g.add(s); g.userData.s = s; scene.add(g); return g;
  });

  // La mer : quadrillage de carte et lueur le long des côtes
  const merV = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShaderMaterial({ uniforms: { uTps, uM: uMonte, uF: { value: new THREE.Color(ENCRE) } }, transparent: true, depthWrite: false,
    vertexShader: 'varying vec2 vP; void main() { vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec2 vP; uniform float uTps, uM; ${GLSL_BRUIT}
      void main() { vec2 g = abs(fract(vP / 1.12) - .5), w = fwidth(vP / 1.12); float l = max(1. - smoothstep(0., 1.4, (.5 - g.x) / w.x), 1. - smoothstep(0., 1.4, (.5 - g.y) / w.y));
        float d = length(vP - vec2(-2.35, -.4)), o = exp(-pow(mod(uTps * 1.7, 13.) - d, 2.) * .8), v = pow(br(vP * vec2(1.3, 5.) + uTps * vec2(.2, .5)), 3.);
        gl_FragColor = vec4(mix(vec3(.2, .46, .66), vec3(.6, .85, 1.), o), (l * (.2 + o * .5) + v * .13) * (1. - smoothstep(8., 20., length(vP))) * uM);
        #include <colorspace_fragment>
      }` }));
  merV.position.z = ZV - 0.05; scene.add(merV);

  // ---------- La route de la croissance ----------
  const monde = new THREE.Group(); monde.position.z = ZR; scene.add(monde);
  const voie = new THREE.CatmullRomCurve3([[0, -1, 16], [0, -1, 0], [0, -0.4, -16], [5, 1.4, -32], [-4.5, 3.4, -50], [-1, 7.4, -68], [5, 10, -85], [1, 15, -101], [0, 23, -116], [0, 33, -129]].map(a => new THREE.Vector3(...a)));
  voie.arcLengthDivisions = 400;
  const cadreVoie = u => { const p = voie.getPointAt(clamp(u, 0, 1)), t = voie.getTangentAt(clamp(u, 0, 1)), d = new THREE.Vector3(-t.z, 0, t.x).normalize(), h = new THREE.Vector3().crossVectors(d, t).normalize(); return { p, t, d, h }; };
  { const n = 260, lg = 2.7, P = [], U = [], I = [], long = voie.getLength();
    for (let i = 0; i <= n; i++) { const c = cadreVoie(i / n); for (const e of [-1, 1]) { const v = c.p.clone().addScaledVector(c.d, e * lg); P.push(v.x, v.y, v.z); U.push(e / 2 + 0.5, i / n * long / 6); } if (i < n) { const a = i * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals();
    const map = toileDe(256, 256, x => { x.fillStyle = '#17364A'; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 900; i++) { x.fillStyle = i % 2 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.09)'; x.fillRect(alea(i) * 256, alea(i + 999) * 256, 2, 2); } x.fillStyle = '#F4F8FB'; x.fillRect(14, 0, 7, 256); x.fillRect(235, 0, 7, 256); x.fillRect(124, 0, 8, 128); });
    map.wrapS = map.wrapT = THREE.RepeatWrapping; const r = piece(monde, g, new THREE.MeshStandardMaterial({ map, roughness: 0.75, side: THREE.DoubleSide })); r.frustumCulled = false;
    for (const e of [-1, 1]) { const c = new THREE.CatmullRomCurve3(Array.from({ length: 160 }, (_, i) => { const k = cadreVoie(i / 159); return k.p.addScaledVector(k.d, e * (lg + 0.08)).addScaledVector(k.h, 0.42); })); piece(monde, new THREE.TubeGeometry(c, 320, 0.1, 8), M.chrome).frustumCulled = false; }
  }
  // Sous la route, les barres du graphique : elles poussent à l'approche de la voiture
  const nC = 42, BAS = -14, colonnes = new THREE.InstancedMesh(new RoundedBoxGeometry(1, 1, 1, 2, 0.04).translate(0, 0.5, 0), new THREE.MeshStandardMaterial({ roughness: 0.4 }), nC), barres = Array.from({ length: nC }, (_, i) => ({ u: 0.02 + i / nC * 0.93, p: voie.getPointAt(0.02 + i / nC * 0.93) }));
  colonnes.frustumCulled = false; monde.add(colonnes); barres.forEach((_, i) => colonnes.setColorAt(i, new THREE.Color(i % 2 ? '#9CCBE6' : '#F8FBFD')));
  const PORTES = LI.chiffres.map((_, k) => 0.167 + 0.758 * (k + 0.88) / NB), nombres = LI.chiffres.map(li => li.dataset.nombre || titreDe(li).split(' ')[0]).map((s, k) => { const c = cadreVoie(PORTES[k]), g = new THREE.Group(); g.position.copy(c.p); g.rotation.y = Math.atan2(-c.t.x, -c.t.z); piece(g, texte3D(s, F(3, 2.4), 0.8), M.encre, 0, F(4.1, 3.7), 0); monde.add(g); return g; });
  // Nuages : des disques de bruit, tournés vers nous
  const cielN = new THREE.Group(); monde.add(cielN);
  { const map = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d'); for (let i = 0; i < 26; i++) { const a = 34 + alea(i) * 188, b = 74 - Math.sin((a - 34) / 188 * Math.PI) * 26 * alea(i + 50), r = 14 + alea(i + 90) * 26, g = x.createRadialGradient(a, b, 0, a, b, r); g.addColorStop(0, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 128); } return texture(c); })();
    const mat = new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false, toneMapped: false, fog: false }); for (let i = 0; i < (mobile ? 14 : 26); i++) { const s = new THREE.Sprite(mat), c = i % 2 ? 1 : -1, l = 12 + alea(i + 5) * 16; s.scale.set(l, l * 0.5, 1); s.position.set(c * (9 + alea(i) * 22), -9 + alea(i + 20) * 26 + i * 0.5, 6 - i / 26 * 150); cielN.add(s); } }
  const mB = new THREE.Matrix4(), mW = new THREE.Matrix4();

  // ---------- Certifications : quatre médailles sur leur socle ----------
  const vitrine = new THREE.Group(); vitrine.position.z = ZM; scene.add(vitrine);
  const PAS = F(6.4, 5.6), medailles = LI.certifications.map((li, k) => {
    const svg = { facebook: iFacebook, google: iGoogle, tiktok: iTiktok, instagram: iInstagram, linkedin: iLinkedin, youtube: iYoutube }[li.dataset.icone], sigle = (li.dataset.icone || titreDe(li)).slice(0, 5).toUpperCase();
    const g = new THREE.Group(), m = new THREE.Group(); g.position.x = k * PAS; vitrine.add(g); g.add(m);
    piece(m, new THREE.CylinderGeometry(1.95, 1.95, 0.34, 80).rotateX(Math.PI / 2), M.encre); piece(m, new THREE.TorusGeometry(1.95, 0.17, 16, 90), M.chrome); piece(m, new THREE.TorusGeometry(1.62, 0.03, 8, 80), M.chrome, 0, 0, 0.18); piece(m, new THREE.TorusGeometry(1.62, 0.03, 8, 80), M.chrome, 0, 0, -0.18);
    const s = svg ? icone3D(svg, 1.75, 3) : texte3D(sigle, sigle.length > 3 ? 0.72 : 0.95, 0.24); piece(m, s, M.blanc, 0, 0, 0.2); piece(m, s, M.blanc, 0, 0, -0.2).rotation.y = Math.PI;
    [[2.3, 0.5, -3.1], [1.75, 0.5, -2.65]].forEach(([r, h, y]) => { piece(g, new THREE.CylinderGeometry(r, r, h, 64), M.blanc, 0, y, 0); piece(g, new THREE.TorusGeometry(r, 0.03, 8, 80).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: BLEU, toneMapped: false }), 0, y + h / 2, 0); });
    piece(g, new THREE.PlaneGeometry(9, 9).rotateX(-Math.PI / 2), ombreMat(0.24), 0, -3.34, 0); return { g, m };
  });

  // ---------- Logo final : cadre et lettres ----------
  const U = RF / 59, cadre = new THREE.Group(); cadre.position.set(0, YF, ZF); scene.add(cadre);
  { const f = rectangle(126.4 * U, 126.4 * U, 23.5 * U); f.holes.push(new THREE.Path(rectangle(120.4 * U, 120.4 * U, 20.5 * U).getPoints(20)));
    piece(cadre, new THREE.ExtrudeGeometry(f, { depth: 0.24, bevelSize: 0.012, bevelThickness: 0.02, bevelSegments: 2, curveSegments: 20 }), M.bleu, 0, 0, -0.12); }
  const eL = U / 20;
  const lettres = mot.lettres.map((d, i) => {
    const s = chargeur.parse(`<svg xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" d="${d}"/></svg>`).paths.flatMap(p => p.toShapes());
    const g = new THREE.ExtrudeGeometry(s, { depth: 90, bevelSize: 2, bevelThickness: 5, bevelSegments: 2, curveSegments: 10 }).rotateX(Math.PI).scale(eL, eL, eL);
    g.translate(-1990 * eL, YF - 64 * U, 45 * eL); g.computeBoundingBox(); const c = g.boundingBox.getCenter(new THREE.Vector3()); g.translate(-c.x, -c.y, -c.z);
    const m = new THREE.Mesh(g, M.bleu); m.userData = { c, i }; scene.add(m); return m;
  });

  // ---------- Défilement ----------
  // Dix scènes, puis les contenus à lire (unité 10) et la fin (unité 11)
  const entete = $('header'), blocs = [...SCENES.map(id => $('#' + id)), $('#suite')], final = $('#fin');
  let hauts = [], textes = [];                             // début de chaque section ; place du texte dans l'écran
  const versT = gsap.quickTo(pos, 't', { duration: mobile ? 0.25 : 0.4, ease: 'power2.out' });
  function lire() {
    const y = scrollY; let i = hauts.length - 1;
    while (i > 0 && y < hauts[i] - 1) i--;
    const suite = i + 1 < hauts.length ? hauts[i + 1] : racine.scrollHeight - innerHeight;
    return i + clamp((y - hauts[i]) / Math.max(1, suite - hauts[i]), 0, 1);
  }
  const mesurer = () => { hauts = [...blocs.map(s => s.getBoundingClientRect().top + scrollY), final.getBoundingClientRect().top + scrollY - innerHeight * 0.35];
    textes = SCENES.map(id => $(`#${id} .texte, #${id} .services`)?.getBoundingClientRect().top - $(`#${id} .colle`).getBoundingClientRect().top); };
  mesurer();                                               // avant ScrollTrigger : si la page s'ouvre déjà défilée, il appelle lire() aussitôt
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: () => versT(lire()), onRefresh: () => { mesurer(); versT(lire()); } });
  $$('details').forEach(d => d.addEventListener('toggle', () => ScrollTrigger.refresh()));
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const cible = document.getElementById(a.getAttribute('href').slice(1)); if (!cible) return;
    e.preventDefault();
    // Loin : on saute près de la cible derrière un voile, pour ne pas faire défiler tout le film en une seconde
    const y = cible.getBoundingClientRect().top + scrollY, loin = Math.abs(y - scrollY) > innerHeight * 4;
    const poser = () => { cible.tabIndex = -1; cible.focus({ preventScroll: true }); };
    if (!loin) return gsap.to(window, { scrollTo: { y, autoKill: true }, duration: 1.1, ease: 'power2.inOut', onComplete: poser });
    gsap.timeline().to(saut, { v: 1, duration: 0.35, ease: 'power2.in' }).add(() => { scrollTo(0, y); gsap.killTweensOf(pos); pos.t = lire(); poser(); }).to(saut, { v: 0, duration: 0.6, ease: 'power2.out' }, '+=0.05');
  }));
  const saut = { v: 0 };

  // Titres : chaque ligne bascule en volume, mot après mot
  const titres = SCENES.slice(1).map((id, i) => ['#' + id, p(i, 0.72)]).concat([['#fin', 11.55]]).map(([id, t]) => {
    const s = SplitText.create($(id + ' h2'), { type: 'words', wordsClass: 'car' });
    return { t, joue: false, anim: gsap.from(s.words, { rotationX: -100, yPercent: 70, opacity: 0, transformPerspective: 2600, transformOrigin: '50% 100%', duration: 0.6, ease: 'power3.out', stagger: 0.05, paused: true }) };
  });
  const animerTitres = t => titres.forEach(o => {
    if (!o.joue && t >= o.t) { o.joue = true; o.anim.restart(); }
    else if (o.joue && t < o.t - 0.3) { o.joue = false; o.anim.pause(0); }
  });
  const listes = [['#services', T_SRV, 2], ['#methode', T_MET, 3], ['#canaux', T_CANAL, 5], ['#chiffres', T_NB, 7], ['#certifications', T_CERT, 8], ['#a-propos', T_APP, 9]].map(([id, f, s]) => ({ li: $$(id + ' .etapes li'), f, m: 0.05 / HAUTEURS[s] })), liServices = $('.services');
  const suivreListes = t => { listes.forEach(({ li, f, m }) => { let a = 0; li.forEach((_, k) => { if (t >= f(k) - m) a = k; }); li.forEach((e, k) => e.classList.toggle('actif', k === a)); }); liServices.classList.toggle('vu', t > q(2, 0.05)); };

  // ---------- Souris ----------
  const souris = new THREE.Vector2(), rayon = new THREE.Raycaster(), plan = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), impact = new THREE.Vector3();
  addEventListener('pointermove', e => {
    souris.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2);
    if (e.pointerType === 'mouse') gsap.to(lisse, { x: souris.x, y: souris.y, duration: 0.8, overwrite: true });
    if (pos.t < 0.3) { rayon.setFromCamera(souris, camera); if (rayon.ray.intersectPlane(plan, impact)) { if (main3.f < 0.02) { main3.x = impact.x; main3.y = impact.y; } gsap.to(main3, { x: impact.x, y: impact.y, f: 1, duration: 0.35, overwrite: true }); gsap.to(main3, { f: 0, duration: 1.2, delay: 0.5 }); } }
  }, { passive: true });
  addEventListener('click', e => { if (pos.t < 0.3 && !e.target.closest('a,button')) gsap.fromTo(onde, { v: 0 }, { v: 1.6, duration: 1.3, ease: 'power1.out' }); });

  // ---------- Taille ----------
  let W = 0, H = 0, aspect = 1;
  function tailler() {
    const c = $('#scene'); W = c.clientWidth; H = c.clientHeight; aspect = W / H;
    if (!W || !H) return;
    renderer.setPixelRatio(densite); renderer.setSize(W, H, false); camera.aspect = aspect;
  }
  // Au téléphone, la barre d'adresse déclenche « resize » sans cesse : on ne réagit qu'à un vrai changement
  addEventListener('resize', () => { const c = $('#scene'); if (c.clientWidth !== W || c.clientHeight !== H) tailler(); });
  ScrollTrigger.config({ ignoreMobileResize: true });
  tailler();
  // Téléphone tourné, fenêtre passée d'un format à l'autre : tout le décor est bâti pour un format, on recharge au même endroit
  let attente, avant;
  addEventListener('resize', () => { if (!attente) avant = pos.t; clearTimeout(attente); attente = setTimeout(() => { // avant : la position change avec la hauteur des sections
    attente = 0;
    const enSaisie = $('#formulaire').contains(document.activeElement) || ['name', 'email', 'phone', 'company', 'message'].some(n => $('#formulaire').elements[n].value);
    if (matchMedia('(max-aspect-ratio: 1/1)').matches === etroit || enSaisie) return;
    try { sessionStorage.setItem('ywc-reprise', avant); } catch { /* stockage refusé : on repart du haut */ }
    location.reload();
  }, 350); });

  // ---------- Boucle ----------
  const cFond = new THREE.Color(), cCouloir = new THREE.Color(), vA = new THREE.Vector3(), vB = new THREE.Vector3(), vC = new THREE.Vector3(), haut3 = new THREE.Vector3(0, 1, 0);
  function pop(o, v) { o.visible = v > 0.004; o.scale.setScalar(Math.max(0.001, v)); }
  let zRoue = 0, tour = 0, pair = 0;
  // Au téléphone, le sujet de chaque scène reste entre l'en-tête et le texte, quelle que soit la place libre.
  // [hauteur du sujet, décalage de son centre sous le point visé], en largeurs d'écran
  const SUJETS = { accueil: [1.02, 0], agence: [0.78, 0], services: [0.86, -0.04], chatbot: [0.96, 0.02], canaux: [0.7, 0.07], agences: [1.04, 0], certifications: [0.78, 0.12] };
  function cadrerTelephone(t) {
    const i = Math.min(SCENES.length - 1, Math.floor(t)), av = smoothstep(t, p(i, 0), p(i, 0.45)), ap = smoothstep(t, p(i, 0.6), p(i, 1));
    const k = ap > 0 ? i + 1 : i, poids = ap > 0 ? ap : 1 - av, sujet = SUJETS[SCENES[k]];
    if (!sujet || poids <= 0) return;
    const haut = entete.offsetHeight + 4, bas = Math.max(haut + 60, textes[k] - 14), h = sujet[0] * W, c = H / 2 + sujet[1] * W;
    const z = clamp((bas - haut) / h, 0.3, 1), y = clamp(c - S.haut * H, haut + h * z / 2, Math.max(haut + h * z / 2, bas - h * z / 2));
    const zoom = 1 + (z - 1) * poids, decale = S.haut * H + (c - y / z - S.haut * H) * poids;
    camera.setViewOffset(W, H, (W - W / zoom) / 2, decale, W / zoom, H / zoom); camera.updateMatrixWorld();
  }
  // Fin de page : le logo remonte et rétrécit pour rester entre l'en-tête et le titre, quelle que soit la hauteur du texte
  const hautLogo = YF + 64 * U, basLogo = Math.min(...lettres.map(m => m.userData.c.y + m.geometry.boundingBox.min.y)), texteFin = final.firstElementChild;
  function degagerLogo() {
    const decalage = S.haut * H; camera.clearViewOffset(); camera.updateMatrixWorld();
    const ecran = y => (1 - vC.set(0, y, ZF).project(camera).y) / 2 * H, a = ecran(hautLogo), b = ecran(basLogo);
    const bas = Math.min(b - decalage, texteFin.getBoundingClientRect().top - 36), plafond = Math.min(a - decalage, entete.offsetHeight + 12);
    const place = (bas - plafond) / (b - a), z = clamp(place, 0.3, 1);
    $('#scene').style.opacity = clamp(place / 0.15 - 1, 0, 1); // plus de place du tout (écran très court) : le logo s'efface
    camera.setViewOffset(W, H, (W - W / z) / 2, b - bas / z, W / z, H / z); camera.updateMatrixWorld();
  }
  function image(dt, force) {
    const now = performance.now() / 1000, t = pos.t;
    tl.time(t); animerTitres(t); suivreListes(t);
    let pas = PASSAGES[0]; for (const o of PASSAGES) if (t >= o.a) pas = o;
    const av = clamp((t - pas.a) / (pas.b - pas.a), 0, 1), prec = PASSAGES[PASSAGES.indexOf(pas) - 1];
    uFond.uC1.value.copy(pas.c); uFond.uC2.value.copy(pas.d); uFond.uP.value = av; uFond.uAsp.value = aspect; uFond.uO.value.set(pas.x, pas.y); uFond.uLum.value.set(A.lx, A.ly, A.lum);
    cFond.copy(av < 0.5 ? pas.c : pas.d); scene.fog.color.copy(cFond);
    const etat = av < 0.6 ? (prec || { nuit: false, bleu: false }) : pas;
    entete.classList.toggle('clair', etat.nuit); entete.classList.toggle('sur-bleu', etat.bleu);
    entete.classList.toggle('plein', (t > 10 || (aspect < 1 && t > p(8, 0.6))) && t < 11.1);
    racine.style.setProperty('--fond', '#' + cFond.getHexString());
    uTps.value = now; uVeil.value = Math.max(A.veil, saut.v); veil.visible = uVeil.value > 0.005;
    // Pendant la lecture, un téléphone n'a besoin que d'une image sur deux
    if (!force && mobile && t > 10.05 && t < 11 && (pair ^= 1)) return;

    // Caméra : S est l'état animé, f recule quand la fenêtre est étroite
    const f = Math.max(1, S.fit / aspect), portrait = aspect < 1, ville = t > p(1, 0.12) && t < p(4, 0.62), haute = t > p(8, 0.55) && t < 11.6;
    camera.up.copy(haut3);
    camera.position.set(S.tx + S.ox * f + lisse.x * 0.4, S.ty + S.oy * f + lisse.y * 0.25, S.tz + S.oz * f);
    vB.set(S.tx, S.ty, S.tz);
    if (A.rail > 0) {                                      // juste derrière la voiture qui monte
      const r = cadreVoie(A.u * 0.93 + 0.045), a = cadreVoie(Math.min(1, A.u * 0.93 + 0.13)), rec = F(9.4, 11.5);
      camera.position.copy(r.p).addScaledVector(r.t, -rec * 0.35).addScaledVector(r.h, F(2.9, 3.4)); camera.position.z += ZR + rec * 0.65; camera.position.x += lisse.x * 0.5;
      vB.copy(a.p).addScaledVector(a.h, F(1.6, 1.4)); vB.z += ZR;
    }
    if (ville && t > p(1, 0.6)) camera.position.y = Math.max(SOL + 1, camera.position.y);
    if (haute) camera.position.y = Math.max(0.8, camera.position.y);
    camera.lookAt(vB); camera.rotateZ(S.roulis);
    camera.setViewOffset(W, H, portrait ? 0 : -S.cote * W, S.haut * H, W, H); camera.updateMatrixWorld();
    $('#scene').style.opacity = '';
    racine.classList.toggle('lecture', t > 10.02 && t < 11.05);
    if (t > 11.601) degagerLogo(); else if (portrait) cadrerTelephone(t);
    const recul = Math.hypot(S.ox, S.oy, S.oz) * f, plonge = t > q(0, 0.6) && t < 1;
    if (A.rail > 0.5) { scene.fog.near = 34; scene.fog.far = 120; } else if (ville) { scene.fog.near = 24; scene.fog.far = 96; } else if (haute) { scene.fog.near = recul + 16; scene.fog.far = recul + 95; } else { scene.fog.near = plonge ? 14 : recul + 12; scene.fog.far = plonge ? 46 : recul + 46; }
    plateau.position.copy(A.rail > 0.5 ? camera.position : vB);
    scene.environmentIntensity = ville || haute ? 0.42 : 0.8;

    // Logo du début et de la fin
    billes.visible = t < p(0, 0.55) || t > 11.6; if (billes.visible) placerSpirale(t, now);
    ombres.visible = A.ombre > 0.01 && billes.visible; matO.uniforms.uF.value = A.ombre; matO.uniforms.uZ.value = t < 1 ? -1.5 : ZF - 0.5;
    // La bille du centre mène la plongée, frappe l'affiche et la fait éclater
    const c0 = q(1, 0.04), c1 = q(1, 0.24), choc = clamp((t - c0) / (c1 - c0), 0, 1), rf = smoothstep(t, 11.74, 11.9);
    guide.visible = t < c1 || (t > 11.62 && t < 11.9);
    if (t > 11) { guide.position.set(0, YF, ZF + 0.3 + (1 - rf) * 6); guide.scale.setScalar(Math.max(0.001, 0.4 * (1 - rf))); }
    else if (t < q(0, 0.5)) { guide.position.set(Math.sin(now * 0.8) * 0.12, Math.cos(now * 1.1) * 0.12, 0.9); guide.scale.setScalar(Math.max(0.001, 0.46 * (1 - INTRO.v))); }
    else { const k = smoothstep(t, q(0, 0.5), p(0, 0.1)), a = t * 9, w = 1 - smoothstep(t, p(0, 0.6), 1); vA.set(Math.cos(a) * 0.8 * w + (1 - w) * 0.6, Math.sin(a) * 0.8 * w + (1 - w) * 2.6, camera.position.z - 9); vC.set(0, 0, 0.9).lerp(vA, k);
      if (choc > 0) { vA.set(0, 0, ZP); vC.lerp(vA, choc * choc); } guide.position.copy(vC); guide.scale.setScalar(0.34); }

    mur.visible = t > p(0, 0.2) && t < p(1, 0.62); if (mur.visible) placerMur(now);
    // Couloir de cadres : bleu sur bleu, puis bleu pâle dans les studios blancs
    const cou = t > p(0, 0.35) && t < p(1, 0.4) ? ZP - 9 : t > p(4, 0.62) && t < p(5, 0.4) ? ZI - 10 : t > p(7, 0.55) && t < p(8, 0.5) ? ZM - 10 : null;
    couloir.visible = cou !== null; if (cou !== null) { couloir.position.set(cou === ZM - 10 ? A.med * PAS : 0, 0, cou); matCouloir.color.copy(cCouloir.set(t < 2 ? '#7FB6DC' : '#CFE2EE')); matCouloir.opacity = t < 2 ? 0.55 : 0.6; couloir.children.forEach((m, i) => { m.rotation.z = Math.sin(now * 0.25 + i * 0.5) * 0.16 + i * 0.1 + t * 0.8; m.scale.setScalar(F(1.15, 0.95) + i * 0.16); }); }

    avenue.visible = ville;
    if (ville) {
      immeubles.material.uniforms.uV.value = A.ville;
      ecrans.forEach((o, k) => { const suite = t - T_SRV(k + 1) + 0.3 * (T_SRV(1) - T_SRV(0)); o.g.visible = suite < 0 && Math.abs(o.g.position.z - camera.position.z) < 110; o.m.material.uniforms.uG.value = A.leds[k]; const v = smoothstep(A.leds[k], 0.1, 0.7); o.titre.visible = v > 0.01; o.titre.rotation.x = (1 - v) * -1.5; o.titre.position.y = HE / 2 + 1.02 - (1 - v) * 0.5; });
      portiques.forEach((g, k) => { g.parent.visible = Math.abs(portiqueZ(k) - camera.position.z) < 95 && portiqueZ(k) < camera.position.z - F(11, 9); });
      sol.position.z = camera.position.z - 90;
    }
    // Notre voiture : une seule, du début à la fin du trajet
    const enVille = ville && t > p(1, 0.3), monte = A.rail > 0.5; nous.visible = enVille || monte || haute; phares.visible = enVille || haute;
    if (enVille) { nous.position.set(A.voie, SOL, A.route); nous.rotation.set(0, Math.PI + A.cap, 0); const d = A.route - zRoue; if (Math.abs(d) < 60) tour -= d / 0.384; zRoue = A.route; }
    else if (haute) { const z = ZT + 20 - A.nous * 20; nous.position.set(0, 0, z); nous.rotation.set(0, Math.PI, Math.sin(now * 0.9) * 0.004); tour += dt * (t > 10 ? 34 : 24); }
    else if (monte) { const c = cadreVoie(Math.min(0.99, A.u * 0.93 + 0.075)); nous.position.copy(c.p).addScaledVector(c.d, 1.15); nous.position.z += ZR; nous.quaternion.setFromRotationMatrix(mW.makeBasis(vA.copy(c.d).negate(), c.h, c.t)); const d = A.u - zRoue; if (Math.abs(d) < 0.2) tour += d * 150 / 0.384; zRoue = A.u; }
    if (nous.visible) roues.forEach(r => { r.rotation.x = tour * r.userData.s; });
    autres.visible = halos.visible = ombresV.visible = (enVille && t < p(3, 0.7)) || haute;
    if (autres.visible) trafic(ville ? 'ville' : t > 10.02 ? 'nuit' : 'troupeau', now, camera.position.z);
    autoroute.visible = haute; if (haute) { const v = now * (t > 10 ? 15 : 7); marques.position.z = v % 6; autoroute.userData.lampes.forEach(o => { o.position.z = v % 14; }); }

    pop(tel, A.tel);
    if (tel.visible) {
      const k = 1 - A.blanc; tel.position.y = (F(-0.1, 0) + Math.sin(now * 0.9) * 0.08) * k; tel.rotation.set(-lisse.y * 0.06 * k, A.telY * F(1, A.telY > 1 ? 1 : 0.4) + (Math.sin(now * 0.6) * 0.05 + lisse.x * 0.12) * k, 0); blancheur.material.opacity = A.blanc; blancheur.visible = A.blanc > 0.01;
      messages.forEach((g, i) => { const d = g.userData, v = A.cartes[i]; pop(g, v); g.position.set(d.x + (1 - v) * d.cote * 0.8, d.y - (1 - v) * 0.6 + Math.sin(now * 1.3 + i) * 0.025, d.z); });
    }
    pop(jeton, A.tel * F(1.3, 1) * (1 - A.blanc)); jeton.position.set(F(2.6, 1.9), F(1.5, 2.5) + Math.sin(now * 1.1) * 0.1, ZC - 0.2); jeton.rotation.set(0, -0.3 + Math.sin(now * 0.7) * 0.25 + (1 - A.tel) * 5, 0);

    const studio = t > p(4, 0.62) && t < p(5, 0.62); manege.visible = studio && A.ring > 0.004; podiumC.visible = studio;
    if (studio) { mer.visible = A.mer > 0; mer.scale.setScalar(A.mer < 0.1 ? Math.max(0.001, A.mer * 10) : 1 + (A.mer - 0.1) * 9); }
    if (manege.visible) canaux.forEach((g, k) => {
      let e = k - A.canal; e = modulo(e + 3, 6) - 3; const a = e * TAU / 6, d = Math.abs(e), devant = Math.max(0, 1 - d);
      g.position.set(Math.sin(a) * F(4.9, 5), (1 - Math.cos(a)) * 0.2 + F(0.55, 0.45) + Math.sin(now * 1.1 + k) * 0.12, Math.cos(a) * 5 - 4.6); g.visible = d < 2.4; g.scale.setScalar(Math.max(0.001, A.ring * (0.3 + devant * 0.66)));
      g.rotation.set(-lisse.y * 0.15, a * 0.5 + Math.sin(now * 0.7) * 0.28 * devant + lisse.x * 0.3 + (1 - A.ring) * 4 + Math.sin(devant * Math.PI) * 1.2, 0);
      g.children[0].material.color.copy(cRepos).lerp(cActif, devant);
    });

    terre.visible = merV.visible = t > p(5, 0.62) && t < p(6, 0.55); uMonte.value = A.relief;
    trajets.forEach((m, k) => { const v = clamp(A.arcs - k, 0, 1); m.visible = terre.visible && v > 0.01 && A.villes > 0.05; m.material.uniforms.uV.value = EASE(v); });
    reperes.forEach((g, i) => { const v = i ? smoothstep(A.arcs, i - 0.12, i + 0.02) * Math.min(1, A.villes) : A.villes; g.visible = terre.visible && v > 0.01; g.scale.setScalar(Math.max(0.001, v)); const s = g.userData.s; s.scale.set(s.userData.l * v, s.userData.h * v, 1); });

    monde.visible = monte;
    if (monte) {
      const uw = Math.min(0.99, A.u * 0.93 + 0.075);
      barres.forEach((b, i) => { const v = smoothstep(uw + 0.46 - b.u, 0, 0.16) * A.pousse, h = Math.max(0.02, (b.p.y - BAS - 0.5) * v); colonnes.setMatrixAt(i, mB.makeScale(3.4, h, 1.7).setPosition(b.p.x, BAS, b.p.z)); });
      colonnes.instanceMatrix.needsUpdate = true;
      nombres.forEach((g, k) => { const v = smoothstep(uw, PORTES[k] - 0.23, PORTES[k] - 0.16) * (1 - smoothstep(uw, PORTES[k] - 0.05, PORTES[k] - 0.015)); pop(g, v); g.children[0].rotation.y = (1 - v) * 3; });
    }
    vitrine.visible = A.medailles > 0.004 && t > p(7, 0.55) && t < p(8, 0.6);
    if (vitrine.visible) { vitrine.position.x = -A.med * PAS; medailles.forEach(({ g, m }, k) => { const d = Math.min(1, Math.abs(k - A.med)), e = 1 - d; g.visible = k > A.med - 0.98; g.scale.setScalar(k < A.med ? Math.max(0.001, 1 - smoothstep(d, 0.1, 0.9)) : 1); m.position.y = -0.1 + Math.sin(now * 1.1 + k) * 0.1 + (1 - A.medailles) * 8; m.scale.setScalar(0.62 + e * 0.42); m.rotation.y = Math.sin(now * 0.7 + k) * 0.35 + (A.med - k) * 3.1 + lisse.x * 0.3; }); }
    pop(cadre, A.cadre); cadre.rotation.z = (1 - A.cadre) * -1.2;
    lettres.forEach((m, i) => { const { c } = m.userData, v = A.lettres[i]; m.visible = v > 0.002; m.position.set(c.x, c.y + (1 - v) * 7, ZF + c.z); m.rotation.set((1 - v) * 1.4, Math.sin(now * 0.8 + i * 0.5) * 0.1 + lisse.x * 0.2, 0); });
    renderer.render(scene, camera);
  }

  // ---------- L'entrée : phares dans le noir, la ville se lève, la voiture fonce vers nous et devient le logo ----------
  const E = { phares: 0, jour: 0, env: 0, ville: 0, ox: 0, oy: 1, oz: 8, ly: 0.7, lz: 0, z: 0, tangage: 0, tour: 0, eclair: 0, roulis: 0, fov: 35, balayage: 0 }, ZE = ZA - 34;
  const eclair = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: { uV: { value: 0 }, uAsp: uFond.uAsp, uC: { value: new THREE.Vector2(0.5, 0.45) } }, transparent: true, depthTest: false, depthWrite: false,
    vertexShader: 'varying vec2 vE; void main() { vE = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: `varying vec2 vE; uniform float uV, uAsp; uniform vec2 uC; void main() { vec2 p = (vE - uC) * vec2(uAsp, 1.); float d = length(p * vec2(.45, 1.)); gl_FragColor = vec4(1., 1., 1., clamp(uV * 2.4 - d * 1.5 * (1.4 - uV), 0., 1.) * step(.001, uV));
      #include <colorspace_fragment>
    }` }));
  eclair.frustumCulled = false; eclair.renderOrder = 1000; eclair.visible = false; scene.add(eclair);
  const traits = [-0.72, 0.72].map(x => { const g = lueur(1, 0.16, '#D8F0FF', 0.9); g.position.set(x, 0.66, 2.42); nous.add(g); g.visible = false; return g; });
  const acteurs = [billes, ombres, guide, mur, couloir, tel, jeton, manege, podiumC, terre, merV, monde, vitrine, cadre, autoroute, veil, autres, halos, ombresV, ...trajets, ...reperes, ...lettres];
  function imageEntree() {
    acteurs.forEach(o => { o.visible = false; });
    uFond.uC1.value.set(NUIT).multiplyScalar(0.25 + E.jour * 0.75); uFond.uC2.value.copy(uFond.uC1.value); uFond.uP.value = 0; uFond.uAsp.value = aspect; uFond.uLum.value.set(0, 0, 0); uTps.value = performance.now() / 1000;
    scene.fog.color.copy(uFond.uC1.value); scene.fog.near = 26; scene.fog.far = 96;
    const f = aspect < 1 ? lerp(1.75 + Math.abs(E.ox) * 0.2, 1, smoothstep(E.oz, 8, 17)) : 1;                        // au téléphone, on recule pour garder la voiture entière
    avenue.visible = nous.visible = phares.visible = true; immeubles.visible = trafic.visible = false;
    immeubles.visible = E.ville > 0.002; immeubles.material.uniforms.uV.value = E.ville; portiques.forEach(g => { g.parent.visible = false; });
    ecrans.forEach((o, k) => { o.g.visible = E.ville > 0.5 && k > 1; o.titre.visible = false; o.m.material.uniforms.uG.value = 0; });
    nous.position.set(0, SOL + Math.abs(E.tangage) * 0.35, ZE + E.z); nous.rotation.set(E.tangage, 0, 0); roues.forEach(r => { r.rotation.x = E.tour * r.userData.s; });
    phares.scale.set(1, 1, 1); phares.children.forEach(m => { m.material.opacity = (m.userData.o ??= m.material.opacity) * Math.min(1.6, E.phares); }); MV.phare.color.setScalar(0.03 + Math.min(1, E.phares) * 0.97); MV.feu.color.set('#FF2B1C').multiplyScalar(0.04 + Math.min(1, E.phares));
    traits.forEach(g => { g.visible = E.phares > 0.01; g.scale.set(1 + E.phares * 4.5, 0.6 + E.phares * 0.7, 1); g.material.opacity = Math.min(1, E.phares * 0.8); });
    scene.environmentIntensity = E.env; scene.environmentRotation.y = E.balayage; plateau.children.forEach(l => { if (l.isLight) l.intensity = (l.userData.i ??= l.intensity) * E.jour; });
    camera.fov = E.fov; camera.up.set(0, 1, 0); camera.position.set(E.ox * f, SOL + E.oy * (f > 1 ? 1.25 : 1), ZE + E.oz * f); camera.lookAt(0, SOL + E.ly, ZE + E.lz); camera.rotateZ(E.roulis);
    camera.setViewOffset(W, H, 0, 0, W, H); camera.updateMatrixWorld(); plateau.position.set(0, SOL, ZE); sol.position.z = camera.position.z - 90;
    eclair.visible = E.eclair > 0; eclair.material.uniforms.uV.value = E.eclair;
    renderer.render(scene, camera);
  }
  function rangerEntree() {                                // on rend chaque réglage à la visite
    traits.forEach(g => { g.visible = false; }); immeubles.visible = trafic.visible = true; scene.environmentRotation.y = 0; camera.fov = 35;
    phares.children.forEach(m => { m.material.opacity = m.userData.o ?? m.material.opacity; }); MV.phare.color.set('#FFFFFF'); MV.feu.color.set('#FF2B1C'); plateau.children.forEach(l => { if (l.isLight) l.intensity = l.userData.i ?? l.intensity; });
  }
  function filmEntree() {
    const t = gsap.timeline();
    t.set(E, { oz: 7.4, oy: 0.95, ly: 0.72, ox: 0 })
      .to(E, { phares: 0.7, duration: 0.05 }, 0.25).to(E, { phares: 0.05, duration: 0.07 }, 0.32).to(E, { phares: 1, duration: 0.16, ease: 'power2.out' }, 0.5)
      .to(E, { env: 0.55, duration: 1, ease: 'power1.inOut' }, 0.7).to(E, { jour: 1, duration: 1.4 }, 0.8).fromTo(E, { balayage: -2.4 }, { balayage: 1.6, duration: 2.6, ease: 'sine.inOut' }, 0.6)
      .to(E, { ville: 1, duration: 1.5, ease: 'power2.out' }, 1.0)
      .to(E, { ox: 5.4, oz: 3.6, oy: 1.05, duration: 1.35, ease: 'power2.inOut' }, 0.75).to(E, { roulis: -0.05, duration: 0.7 }, 0.8).to(E, { roulis: 0, duration: 0.7 }, 1.6)
      .to(E, { ox: 0.9, oz: 19, oy: 0.75, ly: 1.1, duration: 0.95, ease: 'power3.inOut' }, 2.0)
      .to(E, { tour: '+=26', duration: 0.9, ease: 'power2.in' }, 2.2).to(E, { tangage: 0.035, duration: 0.25 }, 2.25).to(E, { tangage: -0.045, duration: 0.25, ease: 'power2.out' }, 2.6)
      .to(E, { z: 15.6, duration: 1.1, ease: 'power2.in' }, 2.6).to(E, { tour: '+=46', duration: 0.7, ease: 'none' }, 3.1).to(E, { lz: 8, fov: 46, duration: 0.95, ease: 'power2.in' }, 2.7)
      .to(E, { phares: 3.4, duration: 0.7, ease: 'power3.in' }, 3.0).to(E, { eclair: 1, duration: 0.4, ease: 'power2.in' }, 3.36);
    return t;
  }

  // ---------- Qualité ----------
  const baisser = () => { if (reflets) { reflets = false; sol.material = new THREE.MeshBasicMaterial({ color: NUIT, toneMapped: false }); sol.onBeforeRender = () => {}; }
    if (densite <= MINI) return; plafond = densite - 0.25; densite = Math.max(MINI, densite - 0.3); tailler(); };
  let somme = 0, nb = 0;
  function surveiller(dt) {                                // filet de sécurité pendant la visite
    if (forcee || dt > 0.2) return;
    somme += dt; if (++nb < 24) return;
    const m = somme / nb; somme = nb = 0;
    if (fin) { if (m > 0.036 && nette > densite) { nette = Math.max(densite, nette - 0.4); definir(nette); } return; } // à l'arrêt, l'image n'a presque pas à bouger : on tolère plus
    if (m > 0.024) { bon = 0; baisser(); } else if (m < 0.018 && ++bon > 8 && densite < plafond - 0.01) { bon = 0; densite = Math.min(plafond, densite + 0.25); tailler(); }
  }
  // Dès que le défilement s'arrête, l'image passe à la définition fine : c'est là qu'on lit et qu'on regarde
  let bon = 0, tAvant = 0, repos = 0, fin = false, nette = FINE;
  const definir = v => { const d = densite; densite = v; tailler(); densite = d; };
  function affiner(dt) {
    if (forcee || densite >= nette) { if (fin) { fin = false; tailler(); } return; }
    repos = Math.abs(pos.t - tAvant) < 0.0002 ? repos + dt : 0; tAvant = pos.t;
    const calme = repos > 0.25; if (calme === fin) return;
    fin = calme; somme = nb = 0; definir(fin ? nette : densite);
  }
  // Chaque décor est dessiné une fois en miniature pendant que le canvas est encore invisible :
  // rien ne se compile au moment où une scène apparaît
  async function prechauffer() {
    const vraie = densite; densite = 0.15; tailler(); image(0.016, true);
    // Compilation en parallèle quand le navigateur sait faire : la page ne se fige pas
    await Promise.race([renderer.compileAsync(scene, camera).catch(() => {}), new Promise(r => setTimeout(r, 4000))]);
    for (const t of [0, 0.95, q(1, 0.7), p(1, 0.5), q(2, 0.02), q(2, 0.3), q(3, 0.4), q(4, 0.9), q(5, 0.3), q(6, 0.7), q(7, 0.4), q(8, 0.4), q(9, 0.4), 10.5, 11.98]) { pos.t = t; image(0.016, true); await new Promise(requestAnimationFrame); }
    if (racine.classList.contains('intro')) { E.ville = E.phares = E.env = E.jour = 1; imageEntree(); Object.assign(E, { ville: 0, phares: 0, env: 0, jour: 0 }); }
    densite = vraie; tailler();
  }
  function etalonner() {
    if (forcee) return;
    const gl = renderer.getContext(), px = new Uint8Array(4);
    const cout = () => { const a = performance.now(); image(0.016, true); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return performance.now() - a; };
    cout(); for (let k = 0; k < 3; k++) { if (Math.min(cout(), cout()) < 12) break; baisser(); cout(); }
  }
  let dernier = performance.now();
  const boucle = () => { const n = performance.now(), dt = Math.min(0.1, (n - dernier) / 1000); surveiller((n - dernier) / 1000); dernier = n; affiner(dt); image(dt); };

  chargerPhotos();
  await prechauffer();
  ScrollTrigger.refresh();
  // Retour du formulaire ou adresse avec ancre : la 3D a changé la hauteur des sections, on se replace donc soi-même
  const arrivee = racine.dataset.retour || (performance.getEntriesByType('navigation')[0]?.type === 'navigate' && location.hash);
  const cible = arrivee && document.getElementById(arrivee.slice(1));
  if (cible) {
    const reponse = racine.dataset.retour && $('#merci:not([hidden]), #erreur:not([hidden])');
    scrollTo(0, (reponse || cible).getBoundingClientRect().top + scrollY - (reponse ? 110 : 0));
    $('#merci:not([hidden]), [aria-invalid]')?.focus({ preventScroll: true });
  }
  let reprise = null; try { reprise = sessionStorage.getItem('ywc-reprise'); sessionStorage.removeItem('ywc-reprise'); } catch { /* stockage refusé */ }
  reprise ??= depart;
  if (reprise !== null && !cible) { const i = Math.min(hauts.length - 1, Math.floor(+reprise)), fin = hauts[i + 1] ?? racine.scrollHeight - innerHeight; scrollTo(0, hauts[i] + (reprise - i) * (fin - hauts[i])); }
  pos.t = lire(); INTRO.v = 0; image(0.016, true);
  etalonner();
  // L'entrée ne joue que si l'on arrive en haut de la page ; un geste, une touche ou « Passer » la termine
  const entree = racine.classList.contains('intro') && pos.t < 0.05;
  const ouvrir = () => { INTRO.v = 1; gsap.to(INTRO, { v: 0, duration: 1.7, ease: 'expo.out' }); gsap.fromTo(onde, { v: 0 }, { v: 1.8, duration: 1.4, delay: 0.6, ease: 'power1.out' }); };
  document.addEventListener('visibilitychange', () => { dernier = performance.now(); somme = nb = 0; });
  const lancer = () => { dernier = performance.now(); somme = nb = 0; gsap.ticker.add(boucle); };
  if (entree) {
    let fini = false; const film = filmEntree(); imageEntree(); racine.classList.add('pret', 'joue');
    const passer = $('#passer'), gestes = ['wheel', 'touchmove', 'keydown'];
    const finir = () => {
      if (fini) return; fini = true; try { sessionStorage.setItem('ywc-vu', 1); } catch { /* stockage refusé : le film rejouera */ } film.kill(); gsap.ticker.remove(imageEntree); gestes.forEach(g => removeEventListener(g, finir)); rangerEntree();
      INTRO.v = 1; image(1, true); eclair.visible = true; racine.classList.remove('intro', 'joue'); ScrollTrigger.refresh(); lancer(); ouvrir();
      gsap.fromTo(eclair.material.uniforms.uV, { value: 1 }, { value: 0, duration: 0.7, ease: 'power2.out', onComplete: () => { eclair.visible = false; } });
      gsap.from('#accueil .texte > *', { y: 34, autoAlpha: 0, duration: 0.7, ease: 'power3.out', stagger: 0.09, delay: 0.35, clearProps: 'transform,opacity,visibility' });
    };
    gestes.forEach(g => addEventListener(g, finir, { passive: true })); passer.addEventListener('click', finir);
    film.eventCallback('onComplete', finir); gsap.ticker.add(imageEntree);
    window.ywcEntree = { film, aller(t) { gsap.ticker.remove(imageEntree); film.pause(t); imageEntree(); } };
  } else { racine.classList.remove('intro'); INTRO.v = 0; image(1, true); racine.classList.add('pret'); lancer(); }
  // Pour les essais : afficher un instant précis du film
  window.ywc = { q, p, t: () => pos.t, hauts: () => hauts, aller(t) { if (racine.classList.contains('intro')) $('#passer').click(); eclair.visible = false; gsap.ticker.remove(boucle); gsap.killTweensOf(pos); racine.classList.remove('intro', 'joue'); INTRO.v = 0; pos.t = t; image(10, true); }, densite: () => densite, reprendre() { gsap.ticker.add(boucle); } };
}
