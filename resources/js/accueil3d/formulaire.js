// Confort de saisie seulement : l'envoi est un POST classique, et c'est le serveur (LeadRequest) qui décide.
export function initFormulaire() {
  const $ = id => document.getElementById(id);
  const form = $('formulaire'), merci = $('merci'), erreur = $('erreur');
  const afficher = envoye => { form.hidden = envoye; merci.hidden = !envoye; };
  const signaler = champ => {
    [...form.elements].forEach(c => { c.removeAttribute('aria-invalid'); c.removeAttribute('aria-describedby'); });
    erreur.hidden = !champ; if (!champ) return;
    erreur.textContent = form.getAttribute('data-erreur-' + champ.name);
    champ.setAttribute('aria-invalid', 'true'); champ.setAttribute('aria-describedby', 'erreur'); champ.focus();
  };
  form.noValidate = true;                                  // nos messages remplacent ceux du navigateur
  document.querySelectorAll('[data-projet]').forEach(a => a.addEventListener('click', () => { afficher(false); $('service').value = a.dataset.projet; }));
  let envoi = false;
  form.addEventListener('submit', e => {
    if (envoi) return e.preventDefault();                  // double clic : une seule demande
    const { name, email, message, consent } = form.elements;
    const faux = [[name, name.value.trim()], [email, email.validity.valid && email.value.trim()], [message, message.value.trim()], [consent, consent.checked]].find(([, ok]) => !ok);
    signaler(faux?.[0]);
    if (faux) return e.preventDefault();
    envoi = true;
  });
  addEventListener('pageshow', () => { envoi = false; });  // retour arrière du navigateur
  $('recommencer').addEventListener('click', e => { e.preventDefault(); form.reset(); afficher(false); form.elements.name.focus(); });
}
