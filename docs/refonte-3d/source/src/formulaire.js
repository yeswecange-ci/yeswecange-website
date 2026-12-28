// Formulaire de démonstration : rien n'est envoyé.
// En production : valider aussi côté serveur, limiter le débit et ajouter un anti-spam.
export function initFormulaire() {
  const $ = id => document.getElementById(id);
  const form = $('formulaire'), merci = $('merci'), erreur = $('erreur');
  const afficher = envoye => { form.hidden = envoye; merci.hidden = !envoye; };
  const signaler = (texte, champ) => {
    erreur.textContent = texte; erreur.hidden = !texte;
    [...form.elements].forEach(c => c.removeAttribute('aria-invalid'));
    if (champ) { champ.setAttribute('aria-invalid', 'true'); champ.focus(); }
  };
  document.querySelectorAll('[data-projet]').forEach(a => a.addEventListener('click', () => { afficher(false); $('service').value = a.dataset.projet; }));
  form.addEventListener('submit', e => {
    e.preventDefault();
    const { nom, email, tel, projet, accord } = form.elements, chiffres = tel.value.replace(/\D/g, '');
    if (!nom.value.trim()) return signaler('Indiquez votre nom complet.', nom);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value.trim())) return signaler('Vérifiez l’adresse email, par exemple vous@entreprise.ci.', email);
    if (tel.value.trim() && (chiffres.length < 8 || chiffres.length > 15)) return signaler('Vérifiez le téléphone : il doit contenir entre 8 et 15 chiffres.', tel);
    if (projet.value.trim().length < 10) return signaler('Décrivez votre projet en une phrase.', projet);
    if (!accord.checked) return signaler('Cochez la case d’accord pour que nous puissions traiter votre demande.', accord);
    signaler(''); afficher(true); merci.focus({ preventScroll: true });
  });
  $('recommencer').addEventListener('click', () => { form.reset(); afficher(false); });
}

// Menu plein écran du téléphone
export function initMenu() {
  const entete = document.querySelector('header'), bouton = document.getElementById('menu');
  const ouvrir = o => { entete.classList.toggle('ouvert', o); bouton.setAttribute('aria-expanded', o); bouton.textContent = o ? 'Fermer' : 'Menu'; };
  bouton.addEventListener('click', () => ouvrir(!entete.classList.contains('ouvert')));
  document.getElementById('navigation').addEventListener('click', e => { if (e.target.closest('a')) ouvrir(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && entete.classList.contains('ouvert')) { ouvrir(false); bouton.focus(); } });
}
