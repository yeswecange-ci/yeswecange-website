# Refonte 3D du site YesWeCange (projet Laravel existant)

Tu interviens sur un site **en production**. Le but : donner au site le nouveau design 3D livré dans `docs/refonte-3d/`, **sans rien casser de ce qui marche aujourd'hui**.

Réponds en français, commentaires de code en français. Va droit au but, et explique en une ou deux phrases le pourquoi des choix importants : je suis développeur junior et je veux comprendre.

## Ce qui est fourni

| Élément | Rôle |
|---|---|
| `docs/refonte-3d/apercu.html` | Le résultat attendu. Ouvre-le dans un navigateur : c'est la référence visuelle. |
| `docs/refonte-3d/source/src/index.html` | Structure et contenus de la page |
| `docs/refonte-3d/source/src/main.js` | Scène 3D (Three.js + GSAP) |
| `docs/refonte-3d/source/src/style.css` | Styles, écrits mobile d'abord |
| `docs/refonte-3d/source/src/*.json`, `icones/`, `img/` | Lettres, logo, carte, icônes, photos, police, voiture |
| `docs/refonte-3d/source/README.md` | Fonctionnement et sources des images |

## Règles absolues

1. **Travaille sur une branche `refonte-3d`.** Aucun commit sur `main`, aucun push, aucun déploiement sans mon accord écrit.
2. **Base de données :** jamais de `migrate:fresh`, `migrate:refresh`, `db:wipe`, ni de seeder qui écrase. Migrations uniquement **additives** (nouvelle table, nouvelle colonne nullable), avec un `down()` testé. Vérifie que `.env` pointe sur la base locale avant toute commande qui écrit.
3. **Ne modifie pas** `.env`, `Dockerfile`, `.github/`, les scripts de déploiement ni la configuration Coolify. Si c'est nécessaire, propose le changement et attends mon accord. N'affiche jamais un secret.
4. **Ne supprime rien** : ni route, ni contrôleur, ni vue, ni colonne, ni test. L'ancienne page d'accueil reste en place pour pouvoir revenir en arrière.
5. **Les URL, noms de routes, méthodes HTTP et noms de champs des formulaires ne changent pas.**
6. **N'invente aucun contenu.** La base de données et les fichiers `lang/` sont la source. Les textes de `index.html` sont des résumés de travail : quand le site a déjà le texte, c'est celui du site qui gagne, mot pour mot.
7. Pas de montée de version de Laravel, de PHP ou d'un paquet existant. Seuls ajouts autorisés sans me demander : `three` et `gsap`, aux versions de `docs/refonte-3d/source/package.json`.
8. **Arrête-toi à la fin de chaque étape**, montre le résultat des vérifications et attends mon « ok ».
9. Si une information manque ou contredit ce document, dis-le et demande. Ne devine pas.

---

## Étape 1 : audit, sans modifier de code

Lis le projet, puis écris `docs/refonte-3d/AUDIT.md` :

- Versions de Laravel, PHP, Node, Vite ; paquets importants ; type d'administration (Filament, Nova, maison…).
- Toutes les routes publiques (`php artisan route:list`), leur contrôleur, leur vue.
- D'où vient chaque contenu : table, fichier `lang/`, configuration ou texte en dur. Au minimum : services, certifications, réalisations, témoignages, agences, chiffres, valeurs, FAQ, articles, coordonnées, réseaux sociaux.
- Fonctionnement du français et de l'anglais.
- Formulaires (contact, devis/audit) : validation, anti-spam (champ piège), limite de débit, consentement, emails, files d'attente, enregistrement en base.
- SEO en place : titres, descriptions, canonical, hreflang, Open Graph, données structurées, sitemap, robots, redirections.
- Bandeau cookies, mesure d'audience, en-têtes de sécurité (dont CSP), cache.
- Layout partagé : quelles pages utilisent quel en-tête, quel pied de page, quel CSS.
- Tests existants et leur état actuel.

Termine par un **tableau de correspondance** : chaque section de `index.html` → source de donnée réelle → écart éventuel. Signale les contenus incohérents (sur `/services`, certains titres ne correspondent pas à leur description) **sans les corriger** : c'est à moi de trancher.

## Étape 2 : filet de sécurité, avant tout changement visuel

1. Lance la suite de tests et note le résultat de référence.
2. Ajoute des tests de caractérisation qui passent **sur le code actuel** :
   - chaque route publique répond avec le bon code, en français et en anglais ;
   - pour chaque page : `<title>`, description, canonical, hreflang, un seul `<h1>`, données structurées ;
   - contact et devis : envoi valide (email et enregistrement), champs invalides, champ piège rempli, consentement absent, limite de débit, CSRF ;
   - accès à l'administration refusé sans connexion ;
   - sitemap et robots.
3. Enregistre une copie de référence dans `docs/refonte-3d/reference/` : liste des routes, balises SEO de chaque page, captures en 390 px et 1440 px si un navigateur est disponible.
4. Indique la commande pour sauvegarder ma base locale. Je la lance moi-même.

Les tests doivent utiliser une base de test séparée. Vérifie `phpunit.xml` **avant** de lancer quoi que ce soit.

## Étape 3 : la page d'accueil 3D, derrière un interrupteur

1. Ajoute `config/site.php` avec `'accueil_3d' => env('ACCUEIL_3D', false)`. Le contrôleur de l'accueil choisit l'ancienne ou la nouvelle vue. **Revenir en arrière = changer une variable.** Ajoute la ligne dans `.env.example` ; pour `.env`, dis-moi quoi écrire.
2. Découpe `index.html` en composants Blade (`resources/views/accueil3d/…`), un par section, reliés aux vraies données. Aucune requête dans les vues ; évite les requêtes N+1.
3. Échappe toutes les données avec `{{ }}`. Pas de `{!! !!}` sur un contenu venant de la base, sauf HTML déjà nettoyé par le projet.
4. Crée une entrée Vite dédiée (`resources/js/accueil3d.js` et son CSS), chargée **uniquement** sur l'accueil : les autres pages ne doivent pas télécharger Three.js.

### Le contrat entre la page et la 3D

La scène lit la page. **Garde ces identifiants, classes et attributs**, sinon elle ne démarre pas :

- Identifiants : `scene`, `chargement`, `passer`, `menu`, `navigation`, `accueil`, `agence`, `services`, `methode`, `chatbot`, `canaux`, `agences`, `chiffres`, `certifications`, `a-propos`, `suite`, `contact`, `fin`, et ceux du formulaire (`formulaire`, `service`, `erreur`, `merci`, `recommencer`).
- Classes : `scene`, `colle`, `texte`, `etapes`, `services`, `droite`, `panneau`, `marque`.
- `#services .etapes > li` : un écran géant par service. `data-titre` = titre court affiché en 3D (facultatif, sinon le `<h3>`), `<img data-tex="identifiant-unique">` = la photo (format 8:5, 1000 × 625 conseillé). Sans photo, une image de secours est utilisée.
- `#methode .etapes > li` : un panneau d'autoroute par étape.
- `#chiffres .etapes > li` : `data-nombre` = le nombre en volume.
- `#certifications .etapes > li` : `data-icone` = `facebook`, `google`, `tiktok`, `instagram`, `linkedin`, `youtube`, ou un sigle de 5 lettres au plus.
- `#canaux` : exactement six canaux, dans l'ordre du fichier.
- `decor-campagne` et `decor-client` : images propres au décor, à laisser séparées des photos de services.

Le nombre de services, d'étapes, de chiffres et de certifications est libre : la scène s'adapte. **Il en faut au moins un de chaque** : si une liste est vide, affiche l'ancienne page d'accueil.

### Pièges connus

- Les marqueurs `{{logo.png}}`, `{{icone:x}}`, `{{lien:x}}`, `{{reseaux}}` viennent de mon script `build.mjs`. **Ce n'est pas du Blade.** Remplace-les ; `build.mjs` ne sert pas dans Laravel.
- Sous Vite, importe les SVG avec `?raw` (le script les lisait comme du texte).
- `main.js` lit `img/voiture.bin` par `fetch`. Utilise `import urlVoiture from '…/voiture.bin?url'` et passe cette adresse. Ne laisse pas de chemin relatif.
- Pas de `loading="lazy"` sur les images `data-tex` : masquées, elles ne se chargeraient jamais et la 3D resterait bloquée.
- Une image servie par un autre domaine (CDN, S3) doit autoriser le CORS et porter `crossorigin="anonymous"`, sinon WebGL la refuse.
- Le petit script juste après `<body>` prépare l'entrée animée. S'il y a une CSP, donne-lui un `nonce` ; n'ajoute pas `unsafe-inline`.
- Le bandeau cookies doit rester visible et utilisable **au-dessus** de l'entrée animée (`z-index` supérieur à 21).
- La mention « Car Concept, Eric Chadwick et DGG, CC BY 4.0 » en bas de page est une **obligation de licence**.
- `<meta name="robots" content="noindex">` est dans la maquette : ne la reprends pas.

### Menu et SEO

Le menu garde ses entrées et **ses vraies URL** (`/services`, `/certifications`, `/blog`, `/a-propos`, `/faq`, `/contact`, `/devis`). Sur l'accueil, n'utilise pas d'ancres à la place : on perdrait le maillage interne. Ajoute dans chaque section concernée un lien vers sa page complète. Garde le sélecteur fr/en.

Tous les textes restent dans le HTML envoyé par le serveur, pas générés en JavaScript.

### Formulaire

`formulaire.js` est une démonstration qui n'envoie rien. **Branche la nouvelle interface sur la route, la validation et les noms de champs existants.** Conserve CSRF, champ piège, limite de débit, consentement, emails et file d'attente. La validation JavaScript n'est qu'un confort : le serveur décide. Le formulaire doit fonctionner sans JavaScript, avec les erreurs et les anciennes valeurs affichées.

## Étape 4 : habillage des autres pages

Applique aux pages intérieures l'identité de la refonte (en-tête, pied de page, police Cabin auto-hébergée, couleurs `#569AC9`, `#0B2B40`, `#071D2C`, boutons arrondis, cartes, titres), **sans 3D**. Contenus, URL et balises SEO restent identiques. Avance **une page à la fois**, avec les tests après chacune. Ne touche pas à l'administration.

## Étape 5 : administration

Vérifie que chaque contenu visible sur la nouvelle page se modifie depuis l'administration existante. Pour ce qui manque (titre court 3D, nombre, icône, image de décor), propose d'abord la liste des champs, puis ajoute-les en migration additive après mon accord. Validation côté serveur : longueurs maximales, liste fermée pour les icônes, images JPEG/PNG/WebP avec poids et dimensions limités, pas de SVG envoyé par un utilisateur (il peut contenir du script). Utilise les droits d'accès déjà en place.

## Étape 6 : vérification finale

- [ ] Toute la suite de tests passe : anciens et nouveaux.
- [ ] Routes et balises SEO comparées à la référence ; chaque différence est listée et justifiée.
- [ ] Formulaires testés de bout en bout en local (mailer `log`), en français et en anglais.
- [ ] 360, 390, 768 et 1440 px : pas de défilement horizontal, menu utilisable au doigt et au clavier.
- [ ] Entrée animée : se joue en haut de page, « Passer » et le défilement l'arrêtent, le bandeau cookies reste cliquable.
- [ ] Sans WebGL et avec « réduire les animations » : la version à plat s'affiche, complète.
- [ ] Sans JavaScript : textes lisibles, liens et formulaire utilisables.
- [ ] Console sans erreur, aucune ressource en 404, aucun appel à un domaine externe non prévu.
- [ ] Three.js absent des autres pages (vérifie avec le build).
- [ ] `npm run build` et l'image Docker se construisent ; `ACCUEIL_3D=false` rend bien l'ancien accueil.
- [ ] Contenus longs, titre accentué, service sans photo, un service de plus et un de moins : la scène tient.

Donne le résultat réel de chaque point. Si tu n'as pas pu en vérifier un, écris-le.

## Étape 7 : mise en ligne, à préparer seulement

Écris `docs/refonte-3d/MISE-EN-LIGNE.md` : sauvegarde de la base et de `storage`, variables à ajouter dans Coolify, ordre des commandes, activation de `ACCUEIL_3D`, contrôles après mise en ligne et retour arrière en moins de cinq minutes. **Tu ne déploies pas.**

---

**Commence maintenant par l'étape 1 uniquement.**
