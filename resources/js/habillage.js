// En-tête des pages intérieures. Le contenu reste animé par app.js ; Three.js n'est pas chargé ici.
import { initMenu } from './accueil3d/menu.js';

initMenu();
const entete = document.querySelector('header.entete');
const suivre = () => entete.classList.toggle('plein', scrollY > 90);
addEventListener('scroll', suivre, { passive: true });
suivre();
