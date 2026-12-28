// Menu plein écran du téléphone
export function initMenu() {
  const entete = document.querySelector('header'), bouton = document.getElementById('menu');
  const ouvrir = o => { entete.classList.toggle('ouvert', o); bouton.setAttribute('aria-expanded', o); bouton.setAttribute('aria-label', o ? bouton.dataset.fermer : bouton.dataset.ouvrir); };
  bouton.addEventListener('click', e => {
    const o = !entete.classList.contains('ouvert'); ouvrir(o);
    // Au clavier (detail = 0), on entre dans le menu : dans la page, ses liens sont placés avant le bouton
    if (o && !e.detail) setTimeout(() => document.querySelector('#navigation a').focus(), 60); // le temps que le menu devienne visible
  });
  // Tab après le dernier élément : le menu se ferme au lieu de cacher la page
  entete.addEventListener('focusout', e => { if (e.relatedTarget && !entete.contains(e.relatedTarget)) ouvrir(false); });
  document.getElementById('navigation').addEventListener('click', e => { if (e.target.closest('a')) ouvrir(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && entete.classList.contains('ouvert')) { ouvrir(false); bouton.focus(); } });
}
