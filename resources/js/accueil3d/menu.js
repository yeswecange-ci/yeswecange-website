// Menu plein écran du téléphone
export function initMenu() {
  const entete = document.querySelector('header'), bouton = document.getElementById('menu');
  const ouvrir = o => { entete.classList.toggle('ouvert', o); bouton.setAttribute('aria-expanded', o); bouton.textContent = o ? bouton.dataset.fermer : bouton.dataset.ouvrir; };
  bouton.addEventListener('click', () => ouvrir(!entete.classList.contains('ouvert')));
  document.getElementById('navigation').addEventListener('click', e => { if (e.target.closest('a')) ouvrir(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && entete.classList.contains('ouvert')) { ouvrir(false); bouton.focus(); } });
}
