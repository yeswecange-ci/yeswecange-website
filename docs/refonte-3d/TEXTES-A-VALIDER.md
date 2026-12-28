# Accueil 3D : textes à valider avant la mise en ligne

Tout le reste de la page vient de la base ou des textes déjà publiés, mot pour mot.
Ces textes se corrigent dans l'administration, une fois les migrations passées :

- « Textes — Accueil 3D » : accroche, agence, chatbot et sa conversation, agences, cartes d'expertise, questions fréquentes ;
- « Canaux chatbot », « Chiffres clés », « Certifications » : la phrase de chaque élément et son symbole ;
- « Services » : titre, description, photo et titre court de la 3D ;
- « Décor 3D » : le panneau publicitaire et le portrait du client.

Les petits libellés d'interface restent dans `lang/fr/accueil3d.php` et `lang/en/accueil3d.php`.

## 1. Descriptions des services (à changer dans l'administration)

Rien n'a été modifié en base. La page affiche donc encore les descriptions actuelles, dont plusieurs ne correspondent pas au titre.
Les propositions reprennent la maquette. « Production » = numéro d'ordre sur le site en ligne.

| Production | Titre actuel | Titre proposé | Description proposée |
|---|---|---|---|
| 1 | Stratégie omnicale | Stratégie omnicanale | Description actuelle correcte |
| 2 | Production des kits global | Production de kits globale | Des contenus déclinés sur tous les canaux, des communautés animées, des campagnes orchestrées. |
| 3 | Datamining & analytics | Inchangé | Description actuelle correcte |
| 4 | Publicité Mobile | Publicité mobile | Google Ads et Social Ads : votre marque visible au bon moment, sur le bon écran. |
| 5 | Vidéo | Inchangé | Description actuelle correcte |
| 6 | Referencement SEO & IA search | Référencement SEO & IA search | Vos clients vous trouvent sur Google et dans les réponses des IA. |
| 7 | Digitalisation IA / process | Digitalisation IA & process | Vos conversations automatisées 24/7, vos leads qualifiés, votre support soulagé. |
| 8 | Developpement IT | Développement IT | Sites et applications sur mesure, pensés pour la performance et l'expérience utilisateur. |
| 9 | DATA analytics | Data analytics | Social listening, KPI et reporting : vos données deviennent des décisions. |
| 10 | Chatbot Whatsapp | Chatbot WhatsApp | WhatsApp, assistant web et Messenger répondent à vos clients, jour et nuit. |

Les titres anglais sont à revoir en même temps : plusieurs décrivent un autre service (voir `AUDIT.md`, partie 9).

« Branding » et « Formation » ne sont pas ajoutés : il faut d'abord confirmer que ces services sont vendus.
Leurs descriptions existent déjà en base, sous « DATA analytics » et « Chatbot Whatsapp ». **À copier avant de les remplacer.**

## 2. Textes de la maquette, absents du site actuel

| Section | Texte français |
|---|---|
| Accueil | Stratégie, publicité, data, contenu et technique : montez avec nous, on vous montre la route. |
| Chatbot, titre | Il est 23 h 42. Un client vous écrit. |
| Chatbot, texte | Votre boutique est fermée, votre assistant répond. Il renseigne, il qualifie la demande, et votre équipe reprend la main le matin. |
| Chatbot, conversation | Bonsoir, vous livrez à Cocody ? / Bonsoir ! Oui, dès demain matin. Quel article vous plaît ? / Le sac bleu. Je paie par mobile money. / C'est noté. Votre sac est réservé. |
| Chaîne WhatsApp | Vos nouveautés arrivent directement chez ceux qui vous suivent. |
| Assistant web | Chaque visiteur de votre site est accueilli et orienté. |
| Messenger | Les messages de votre page Facebook trouvent une réponse. |
| Call & SMS Bot | Vous touchez aussi les clients qui n'ont pas internet. |
| Data Mining | Ce que vos clients demandent alimente vos données. |
| Gamification | Des jeux concours qui donnent envie de revenir. |
| Projets livrés | Des marques accompagnées en Afrique et en Europe. |
| Continents | Une seule équipe, entre Abidjan et Paris. |
| Clients fidèles | Ils ne repartent pas ailleurs. |
| Certification Facebook | Vos campagnes Facebook et Instagram entre des mains reconnues. |
| Certification Google | Vos annonces Google suivies par un partenaire certifié. |
| Certification TikTok | Votre marque à l'aise dans les formats courts. |
| Certification FDFP | Des formations pour vos équipes, dans un cadre reconnu. |
| Agences | Et une présence à Dakar et à Kinshasa. La rigueur du marketing européen, l'énergie des marchés africains. |
| Réseaux cités | Facebook, Instagram, TikTok, YouTube, LinkedIn, Google, X, Snapchat |

S'y ajoutent de petits libellés d'interface : « Passer », « Créer mon assistant », « Voir le plan », messages d'erreur du formulaire, descriptions des photos.

## 3. Anglais

- Tout `lang/en/accueil3d.php` est une traduction à relire, sauf les six cartes « expertise », reprises du site.
- Les 4 questions de la FAQ d'accueil n'existaient qu'en français : elles sont traduites sur la nouvelle page.
- Le titre anglais de l'accueil reste celui de la base (« Don't follow the flock. Stand out. »), différent du titre français.

## 4. Photos

Les 12 photos de la maquette servent tant qu'un service n'a pas la sienne dans l'administration.
**Leurs droits sont à vérifier avant publication** (sources dans `source/README.md`).
