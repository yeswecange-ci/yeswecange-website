# Audit avant refonte 3D (étape 1)

Réalisé le 28 décembre 2026, branche `refonte-3d`, sur le commit `034130f` (identique à `origin/main`).

**Méthode.** Lecture du code, lecture seule de la base locale, lecture des pages publiques de `https://yeswecange.com`, et rendu des pages dans une base SQLite en mémoire remplie par les seeders. Aucun code, aucune table et aucun fichier de `storage/` n'a été modifié.

**Limite.** Je n'ai pas accès à la base ni à l'administration de production. Quand je parle du contenu de production, c'est ce que les pages publiques affichent.

---

## 1. À savoir avant tout

| # | Constat | Conséquence |
|---|---|---|
| 1 | Le `main` local avait **4 commits de retard** sur `origin/main` : blog, 13 pages expertise/villes/secteurs, Google Analytics, corrections SEO. | J'ai avancé `refonte-3d` sur `origin/main`. Le `main` local n'a pas bougé : fais `git pull` dessus quand tu veux. |
| 2 | *(Réglé le 28 décembre : migrations et seeders lancés.)* La **base MySQL locale** avait 9 migrations en attente. Il manque `site_texts`, `stats`, `chatbot_channels`, `testimonials`, `office_locations`, `trust_chips`, `faq_items`, `portfolio_items` et `articles`. | En local, l'accueil et les pages principales (services, FAQ, contact, blog…) ne peuvent pas s'afficher. À régler avant l'étape 2 (voir question 1). |
| 3 | La production contient des **contenus absents du dépôt** : 2 services, 2 agences, 1 article, un autre téléphone à Abidjan. | Les seeders ne reflètent pas la production. Les relancer en production **écraserait** des contenus (`updateOrCreate`). |
| 4 | Sur `/services`, **5 descriptions ne correspondent pas à leur titre**. | La 3D affichera ces textes en géant. Voir la partie 9. |
| 5 | Google Analytics et Tag Manager se chargent **avant** le consentement. Le choix fait dans le bandeau n'est lu nulle part. | Contradiction avec la page `/politique-de-cookies`. Problème existant, à trancher. |
| 6 | La maquette est **uniquement en français**, avec des textes français écrits dans `main.js`. | Le site est bilingue : la version anglaise demande un travail non prévu dans la maquette. |
| 7 | Un push sur `main` met en production, et `AUTORUN_LARAVEL_MIGRATION=true` est prévu dans `.env.coolify.example`. | Fusionner la branche = déployer **et** migrer. |
| 8 | **Ajout à l’étape 2 : en production, toutes les images de `/storage/` sont introuvables (404)** : 9 réalisations, 4 certifications, image de l’article. Le logo client Kiabi aussi (`Kiabi.jpg` dans le dépôt, `kiabi.jpg` dans `app.js`). | Lien `public/storage` absent, ou dossier `storage` non conservé entre deux déploiements. À régler avant d’envoyer les photos des services. |

---

## 2. Versions et outils

| Élément | Version |
|---|---|
| Laravel | 13.16.1 (`^13.8`) |
| PHP | 8.4.15 en local, 8.4 dans Docker, 8.3 dans la CI, `^8.3` exigé |
| Node | 24.12 en local, 22 dans Docker et la CI |
| Vite | 8.0.16, avec `laravel-vite-plugin` 3 et Tailwind CSS 4 |
| JavaScript | `gsap` **3.15.0** (déjà présent), `alpinejs`, `chart.js` (administration) |
| `three` | Absent. La version 0.188.0 demandée existe bien sur npm. |
| Tests | PHPUnit 12, Pint pour le style |
| Base | MySQL ; SQLite en mémoire pour les tests |

**Administration : maison.** Contrôleurs dans `app/Http/Controllers/Admin`, vues Blade, connexion par Laravel Breeze sans inscription publique. L'accès exige d'être connecté (`auth`) et d'avoir `is_admin` (`admin`).

**Entrée Vite.** Une seule paire, `resources/css/app.css` et `resources/js/app.js`, chargée partout, administration comprise.

---

## 3. Routes publiques

`php artisan route:list` compte 109 routes, administration incluse. Voici les routes publiques. Toutes les pages GET listées ont répondu 200, en français et en anglais, sauf `/blog/{slug}` (vérifiée en production seulement, en français) et `/locale/{locale}` (non appelée).

| URL | Nom | Contrôleur | Vue |
|---|---|---|---|
| `/` | `home` | `HomeController@index` | `welcome` |
| `/services` | `services` | `PageController@services` | `services` |
| `/realisations` | `realisations` | `PageController@realisations` | `realisations` |
| `/certifications` | `certifications` | `PageController@certifications` | `pages.certifications` |
| `/a-propos` | `about` | `PageController@about` | `pages.about` |
| `/faq` | `faq` | `PageController@faq` | `pages.faq` |
| `/blog` | `blog.index` | `BlogController@index` | `pages.blog.index` |
| `/blog/{slug}` | `blog.show` | `BlogController@show` | `pages.blog.show` |
| `/expertise/{slug}` (6 pages) | `expertise.show` | `StrategicPageController@expertise` | `pages.strategic` |
| `/agence-digitale-{ville}` (3 pages) | `local.show` | `StrategicPageController@local` | `pages.local.{ville}` |
| `/secteurs/{slug}` (4 pages) | `secteur.show` | `StrategicPageController@secteur` | `pages.strategic` |
| `/contact` | `contact` | `ContactController@showContact` | `pages.contact` |
| `/devis` | `quote` | `ContactController@showQuote` | `pages.quote` |
| `/devis/creneaux` | `quote.slots` | `ContactController@slots` | JSON |
| `POST /contact` | `contact.store` | `ContactController@store` | redirection |
| `/mentions-legales` | `legal.mentions` | fonction dans `routes/web.php` | `pages.legal.mentions` |
| `/politique-de-confidentialite` | `legal.privacy` | `Route::view` | `pages.legal.privacy` |
| `/conditions-generales` | `legal.terms` | fonction dans `routes/web.php` | `pages.legal.terms` |
| `/politique-de-cookies` | `legal.cookies` | `Route::view` | `pages.legal.cookies` |
| `/locale/{locale}` | `locale.switch` | `LocaleController@switch` | redirection |
| `/sitemap.xml` | `sitemap` | `SeoController@sitemap` | XML |
| `/robots.txt` | `robots` | `SeoController@robots` | texte (voir partie 6) |

S'y ajoutent `/login`, `/forgot-password`, `/reset-password/{token}` et `/up` (contrôle de santé).

---

## 4. D'où vient chaque contenu

« Modifiable » veut dire modifiable depuis l'administration.

| Contenu | Source | Modifiable | Remarque |
|---|---|---|---|
| Titres et textes de pages | Table `site_texts`, par groupe et par clé | Oui | 116 textes fr/en dans les seeders |
| Services | Table `services` | Oui | 8 dans les seeders, **10 en production**. Aucune photo en production. |
| Bloc « Nos expertises » de l'accueil | **En dur dans `app.js`** | Non | 6 cartes vers `/expertise/…`, créées en JavaScript |
| Certifications | Table `certifications` | Oui | Nom, organisme, logo. Pas de description. |
| Réalisations | Table `portfolio_items` | Oui | 9 réalisations avec image |
| Étude de cas | `site_texts` ; chiffres en dur | En partie | ×3.2, +38%, 24/7 sont dans la vue |
| Témoignages | Table `testimonials` | Oui | 3 ; les 5 étoiles sont en dur |
| Agences | Table `office_locations` | Oui | 2 dans les seeders, **4 en production** |
| Chiffres de l'accueil | Table `stats` | Oui | 3 : +120, 2, 94% |
| Chiffres de « À propos » | **En dur** ; libellés dans `site_texts` | En partie | 4 : +120, 2, 94%, 6 |
| Méthode (4 étapes) | `site_texts`, groupe `services` | Oui | |
| Canaux chatbot | Table `chatbot_channels` | Oui | 6 noms, **sans description** |
| Conversation de démonstration | **En dur dans `app.js`** | Non | fr/en |
| Valeurs | Table `company_values` | Oui | 6, avec icône choisie dans une liste fermée |
| Manifeste, « Ailleurs / YesWeCange » | `site_texts`, groupe `about` | Oui | |
| FAQ de `/faq` | Table `faq_items` | Oui | 6 questions fr/en |
| FAQ de l'accueil et de `/services` | `config/strategic_pages.php` | Non | 4 et 3 questions, **en français seulement** |
| Pages expertise, villes, secteurs | `config/strategic_pages.php` et vues | Non | Français seulement |
| Articles | Table `articles` | Oui | 1 article public |
| Logos clients | **En dur dans `app.js`** | Non | 24 logos |
| Texte « Une agence 360° » | **En dur dans `welcome.blade.php`** | Non | Français seulement |
| Email, horaires | Vues et `lang/*/site.php` | Non | `contact@yeswecange.com` |
| Réseaux sociaux, WhatsApp | **En dur** dans `layouts/site.blade.php` et `partials/seo.blade.php` | Non | WhatsApp `2250777787780` |
| Pages légales | Table `legal_pages` (mentions, CGV) ; vues (confidentialité, cookies) | En partie | |
| Menu, pied de page, libellés de formulaire | `lang/fr/site.php`, `lang/en/site.php` | Non | |

`trust_chips` et `home.hero.subtitle` existent toujours, mais l'accueil actuel ne les affiche plus.

---

## 5. Français et anglais

- **Une seule URL pour les deux langues.** `SetLocale` choisit dans cet ordre : session, langue du navigateur, langue par défaut. `/locale/fr` et `/locale/en` enregistrent le choix puis reviennent à la page.
- **Contenus en base** : colonnes `_fr` et `_en`, lues par `localized()`, avec repli sur le français.
- **Il n'y a que `site.php` dans `lang/fr`.** Les messages de validation sortent donc en anglais pour un visiteur français : « The name field is required. », et même « The consentement field must be accepted. »
- **La version anglaise est incomplète** : titre et description de `/services`, titres « À propos » et « Réalisations », bloc « Une agence 360° », FAQ de l'accueil, libellés du formulaire rapide, et toutes les pages expertise, villes et secteurs restent en français.
- **Certains contenus n'ont pas le même sens** : les 6 valeurs anglaises (Boldness, Data-driven…) ne traduisent pas les valeurs françaises. Même chose pour plusieurs services.

---

## 6. SEO en place

| Élément | État |
|---|---|
| Titre, description | Présents et propres à chaque page |
| `<h1>` | Un seul sur chaque page rendue |
| Canonical | URL courante, sans paramètres |
| Robots (balise) | `index, follow, max-image-preview:large` |
| Open Graph, Twitter | Complets, image `images/og-cover.jpg` |
| hreflang | `fr`, `en` et `x-default` pointent vers **la même URL** : sans effet utile. Google voit surtout le français. |
| Sitemap | 26 URL en production. **`/certifications` en est absente.** |
| `robots.txt` | Le fichier `public/robots.txt` masque la route Laravel. La règle `Disallow: /locale/` écrite dans le contrôleur n'est donc **jamais servie**. |
| Redirection http → https | En place, mais en 307 (temporaire) |
| `www.yeswecange.com` | Certificat refusé depuis mon poste (autorité non reconnue). À vérifier côté hébergement. |

**Accueil** : titre « YesWeCange — Agence Digitale en Afrique Francophone (Abidjan) », `<h1>` « YesWeCange, l'agence digitale qui fait grandir votre entreprise en Afrique francophone ».

**Données structurées**

| Page | Types |
|---|---|
| Toutes | `Organization`, `WebSite` |
| Pages intérieures, sauf villes | `BreadcrumbList` en plus |
| Accueil | `Organization` + `WebSite` + `WebPage`, `FAQPage` |
| Services | `CollectionPage`, deux `ItemList`, `FAQPage` |
| Certifications | `CollectionPage` + `ItemList` |
| FAQ | `FAQPage` |
| Expertise, secteurs | `Service`, `FAQPage` |
| Abidjan | `LocalBusiness`, `FAQPage` |
| Dakar, Kinshasa | `Organization`, `FAQPage` |

**Bug en production** : sur l'accueil et `/certifications`, un des blocs contient `"@@context"` au lieu de `"@context"`. Dans `@verbatim`, Blade ne retire pas le double `@`. Ces deux blocs n'ont donc pas de contexte valide pour Google.

Le bloc de l'accueil donne aussi un ancien numéro d'Abidjan (`+225 58 46 79 51`) et une page Facebook différente de celle du pied de page.

---

## 7. Formulaires

Contact, devis et formulaire rapide de l'accueil envoient tous vers `POST /contact`, validé par `LeadRequest`.

| Point | Fonctionnement actuel |
|---|---|
| Obligatoires | `name` (120), `email` (190), `message` (5000), `consent` |
| Facultatifs | `phone` (40), `company` (120), `subject` (160), `service` (120), `services[]`, `budget` (60) |
| `type` | `contact` ou `quote`. Le formulaire rapide ne l'envoie pas : il compte comme `contact`. |
| Devis | `appointment_at` obligatoire : lundi à samedi, créneaux de 9 h à 17 h, 24 h de préavis. Un index unique empêche la double réservation. |
| Anti-spam | Champ piège `website`, qui doit rester vide |
| Limite de débit | 6 envois par minute, puis erreur 429 |
| CSRF | Oui |
| Enregistrement | Table `leads`, avec langue, IP et navigateur |
| Email | `LeadReceived` vers `MAIL_CONTACT_TO`. Si l'envoi échoue, la demande reste enregistrée. |
| File d'attente | **Non utilisée** : l'email part pendant la requête. Le visiteur attend donc le serveur d'email. |
| Retour | `back()` avec `contact_success` et `lead_success` |

Il n'y a pas de page dédiée pour les erreurs 419 (session expirée) et 429 (trop d'envois).

### Correspondance avec le formulaire de la maquette

| Maquette | Champ réel | Écart |
|---|---|---|
| `nom` | `name` | Limite 80 contre 120 |
| `email` | `email` | Limite 120 contre 190 |
| `tel` | `phone` | La maquette exige 8 à 15 chiffres, le serveur non |
| `entreprise` | `company` | Absent du formulaire rapide actuel, mais accepté par le serveur |
| `service` | `service` | Facultatif dans la maquette ; obligatoire dans le navigateur aujourd'hui, pas côté serveur |
| `projet` | `message` | 10 à 1500 caractères contre 5000 maximum |
| `accord` | `consent` | Doit valoir `1` |
| absent | `_token`, `website` | À ajouter |

Après l'envoi, `back()` ramène **en haut** de l'accueil. L'entrée animée se rejouerait et cacherait le message ou les erreurs. Il faudra l'empêcher à l'étape 3.

---

## 8. Cookies, mesure d'audience, sécurité, cache

- **Bandeau cookies** : choix gardé dans `localStorage` (`ywc_cookie_consent`), `z-index` 60, donc au-dessus de l'entrée animée (21). Son style vient de Tailwind : si le nouvel accueil ne charge pas `app.css`, le bandeau perd son apparence et sa classe `hidden`.
- **Mesure d'audience** : `gtag.js` (GA4) et Google Tag Manager, dans `layouts/site.blade.php`. Si GTM charge aussi GA4, les visites sont comptées deux fois ; à vérifier dans GTM.
- **En-têtes en production** : HSTS, `X-Content-Type-Options`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy`. Ils ne viennent pas du code Laravel.
- **Pas de CSP.** Aucun `nonce` n'est donc nécessaire pour l'instant.
- **HTML brut** : le titre des pages intérieures est affiché avec `{!! !!}` depuis `site_texts`, sans nettoyage. Seul un administrateur peut l'écrire, mais il ne faut pas reproduire cette pratique. Quatre de ces titres contiennent des balises, qu'il faudra retirer pour les réutiliser.
- **Cache** : HTML en `no-cache, private` ; fichiers de `/build` gardés un an. Aucune donnée n'est mise en cache par l'application.
- **Variables locales sans effet** : `CACHE_DRIVER` et `BROADCAST_DRIVER` sont d'anciens noms. Le cache local utilise donc la base, pas les fichiers.
- **Domaines externes actuels** : Google Tag Manager, et OpenStreetMap sur `/contact`.
- `public/storage` n'existe pas en local : les images envoyées ne s'affichent pas sans `php artisan storage:link`.

---

## 9. Contenus incohérents (non corrigés, à toi de trancher)

### `/services` en production

Les titres français ont été changés, mais pas les descriptions. Le titre anglais montre souvent le sujet d'origine.

| N° | Titre affiché | Sujet réel de la description | Titre anglais |
|---|---|---|---|
| 1 | Stratégie omnicale | Stratégie : cohérent (« omnicale » : faute) | Strategy & Design |
| 2 | Production des kits global | Réseaux sociaux : partiellement cohérent | Social Media & 360° Communication |
| 3 | Datamining & analytics | Growth et données : cohérent | Marketing inteligence |
| 4 | Publicité Mobile | **Veille, social listening, données** | Marketing Intelligence |
| 5 | Vidéo | Vidéo : cohérent | Vidéo |
| 6 | Referencement SEO & IA search | **Sites et applications** | Web & Mobile Development |
| 7 | Digitalisation IA / process | Chatbots : partiellement cohérent | Chatbots & WhatsApp |
| 8 | Developpement IT | **SEO et publicité payante** | Search (SEO/SEA) |
| 9 | DATA analytics | **Branding** | Branding & Lean Marketing |
| 10 | Chatbot Whatsapp | **Formation** | Training |

La maquette a déjà redistribué ces descriptions et ajouté deux services, « Branding » et « Formation ». Elle en montre donc 12, contre 10 en base.

### Autres incohérences

- `/services` affiche « 08 domaines d'expertise », puis « Nos 10 services ».
- « Deux agences, une seule ambition », mais 4 agences affichées. Dakar et Kinshasa ont « N/A » comme adresse et téléphone.
- Les 4 certifications affichent « Organisme émetteur » : c'est un texte provisoire.
- « +120 » désigne des projets sur l'accueil et des marques sur « À propos ».
- L'agence est « basée à Abidjan » dans les textes, alors qu'un commentaire du code présente Paris comme le siège.
- Valeurs : plusieurs descriptions commencent sans majuscule, et l'une a une syntaxe incorrecte.

---

## 10. Layouts et styles

| Layout | Pages | Contenu |
|---|---|---|
| `layouts/site.blade.php` | Toutes les pages publiques | SEO, mesure d'audience, en-tête, pied de page, bouton WhatsApp, bandeau cookies |
| `layouts/app.blade.php` et `navigation` | Administration, profil | Menu latéral |
| `layouts/guest.blade.php` | Connexion, mot de passe | Page simple |
| `errors/layout.blade.php` | 404, 500, 503 | Page d'erreur |

- Il n'y a qu'un en-tête et un pied de page publics. L'étape 4 pourra donc se faire surtout dans `site.blade.php` ; `page-header` et `cta-banner` sont aussi partagés.
- L'écran de chargement actuel (`partials/loader`) n'apparaît que sur l'accueil. Il ferait doublon avec l'entrée animée.
- **Attention à l'étape 4** : `app.css` est aussi utilisé par l'administration. Changer ses couleurs changerait l'administration.
- La FAQ est dans le menu mobile et le pied de page, mais pas dans le menu ordinateur.
- Requêtes de base dans les vues : `contact-cta`, `contact`, `services`, `certifications`, `about`. Le nouvel accueil devra tout recevoir du contrôleur. L'accueil actuel fait 8 requêtes, sans N+1.

---

## 11. Tests

`phpunit.xml` force SQLite en mémoire, et aucun cache de configuration ne l'annule : la base MySQL n'est pas touchée. J'ai redirigé `storage` vers un dossier temporaire, car le seeder de pages y copie des images.

**Résultat : 38 tests sur 38 passent.**

| Groupe | Tests |
|---|---|
| Connexion, mot de passe | 10 |
| Administration (accès, articles) | 6 |
| Pages publiques en 200 | 8 |
| Contact, créneaux, profil | 13 |
| Unitaire | 1 |

- **Pint échoue** sur 3 fichiers déjà présents sur `main` : `config/strategic_pages.php`, `HomeContentSeeder.php`, `PagesContentSeeder.php`. La CI lance Pint avant les tests : elle doit donc s'arrêter à cette étape. Je n'ai pas pu lire son résultat sur GitHub.
- **Non couverts** : balises SEO, anglais, envoi réel de l'email, limite de débit, CSRF, sitemap, robots, blog public, pages expertise/villes/secteurs. C'est l'objet de l'étape 2.

---

## 12. Tableau de correspondance

| Section de `index.html` | Source réelle | Écart |
|---|---|---|
| `<title>`, description | `home.seo.*` | Garder ceux du site |
| Menu | `lang/*/site.php` et routes | Ancres à remplacer par les vraies URL. Sélecteur fr/en absent. « Audit gratuit » doit mener à `/devis`. |
| `#accueil` | `home.hero.title`, `cta_primary`, `cta_secondary` | Le vrai `<h1>` commence par « YesWeCange, ». Le sous-titre de la maquette n'existe pas ; `home.hero.subtitle` existe, mais n'est plus affiché. |
| `#agence` | En dur dans `welcome.blade.php` | Titre identique, paragraphe différent, pas d'anglais. La liste des 8 réseaux n'a pas de source. |
| `#services` | Table `services`, `home.services.title` | 12 contre 10. Textes réécrits. Ni photo ni titre court en base. |
| Absent de la maquette | 6 cartes « Nos expertises » (`app.js`) | Les liens vers `/expertise/…` disparaîtraient : perte de maillage interne. |
| `#methode` | `services.method.*` | Titre différent : « Quatre étapes, zéro improvisation. » Descriptions réécrites. |
| `#chatbot` | Aucune | « Il est 23 h 42… » et la conversation n'existent pas sur le site. Le plus proche : `home.chatbots.paragraph`. |
| `#canaux` | Table `chatbot_channels`, `home.chatbots.title` | Noms identiques. Les 6 descriptions n'ont pas de source. |
| `#agences` | Table `office_locations`, `home.offices.title` | Maquette : 2 agences et « une présence » dans 2 villes. Site : 4 agences, dont 2 en « N/A ». Villes en dur dans `main.js`. |
| `#chiffres` | Table `stats`, `home.trust.title` | 4 contre 3. « 6 canaux » vient de `/a-propos`. Les phrases d'explication n'ont pas de source. |
| Absent de la maquette | 24 logos clients (`app.js`) | Preuve de confiance qui disparaîtrait |
| `#certifications` | Table `certifications` | Noms raccourcis (« Certification » retiré), descriptions sans source. `data-icone` absent en base. |
| `#a-propos` | `about.header.title`, `about.manifesto.*`, `about.loyalty.*` | Même sens, textes résumés |
| `#valeurs` | Table `company_values`, `about.values.title` | Titres identiques, descriptions réécrites |
| `#realisations` | Table `portfolio_items`, `realisations.header.title` | Icônes à la place des vraies images |
| `#temoignages` | Table `testimonials`, `home.testimonials.title` | **Citations réécrites** : reprendre le texte exact |
| `#blog` | Table `articles` (3 derniers) | Un article en dur. Prévoir le cas « aucun article ». |
| `#faq` | FAQ de l'accueil dans `config`, ou table `faq_items` | La maquette reprend les 6 questions de `/faq`, pas les 4 de l'accueil. Le `FAQPage` doit suivre les questions affichées. |
| `#contact` | `site.contact.*`, `office_locations`, `contact.store` | Champs à renommer (partie 7). Téléphone d'Abidjan identique à la production. |
| `#fin` | `about.cta.*`, `lang/*/site.php` | Garder l'année et la mention de licence CC BY 4.0 |
| Réseaux sociaux | En dur dans le layout | Mêmes comptes (`x.com` contre `twitter.com`) |

### Contraintes de la scène 3D

- **`#canaux` : exactement 6 éléments**, et **`#a-propos` : exactement 3** (`k / 3` dans `main.js`, non signalé dans le prompt). L'administration permet d'ajouter ou de supprimer un canal : s'il n'y en a pas 6, il faudra afficher l'ancien accueil.
- **Textes français dans `main.js`** : conversation de 4 messages, « Votre boutique », « Assistant en ligne », « Message », « Votre marque », « Acheter ». Je propose de les lire depuis la page pour pouvoir les traduire.
- **Lettres 3D** : tous les titres de services actuels passent. Les signes `—`, `·`, `×`, `…` et `•` manquent et deviendraient un tiret.
- **CSS global** : `style.css` cible directement `header`, `main` et `nav`. Il ne doit pas être chargé avec le layout actuel sans précaution.

---

## 13. Questions à trancher

Mon conseil est donné à chaque fois.

**Avant l'étape 2**

1. **Base locale.** Je lance les 9 migrations en attente (additives), puis `HomeContentSeeder` et `PagesContentSeeder` ? Les tables visées n'existent pas encore, donc rien ne serait écrasé. *Conseil : oui. Mieux encore : une copie de la production sans la table `leads`, qui contient des données personnelles.*

**Avant l'étape 3**

2. **Services incohérents.** Qui corrige les descriptions, et avec quels textes ? *Conseil : les corriger dans l'administration avant la mise en ligne. Je peux préparer une proposition à partir de la maquette.*
3. **« Branding » et « Formation ».** Ajouter ces deux services en base ? *Conseil : oui si vous les vendez, ce qui libère les descriptions 9 et 10.*
4. **Textes sans source** : scène chatbot, descriptions des canaux, des chiffres et des certifications, sous-titre de l'accueil. Valides-tu ceux de la maquette ? *Conseil : oui, après relecture, puis en base pour les rendre modifiables. Sinon, je les laisse vides.*
5. **Anglais.** Nouvelle page dans les deux langues dès le départ ? *Conseil : oui. Il me faudra ta validation des traductions. L'autre option est de garder l'ancien accueil en anglais.*
6. **Agences de Dakar et Kinshasa.** Agences ou simple « présence » ? *Conseil : masquer les « N/A » et garder les liens vers leurs pages.*
7. **Logos clients et cartes expertise**, absents de la maquette. *Conseil : les garder dans la partie classique de la page, sous la 3D.*
8. **FAQ de l'accueil.** Les 4 questions actuelles ou les 6 de `/faq` ? *Conseil : les 4 actuelles, pour ne pas changer le SEO.*
9. **GSAP.** Le projet a 3.15.0, la maquette demande `^3.15.1`, et la règle 7 interdit les montées de version. *Conseil : rester en 3.15.0 et vérifier que la scène tourne.*

**Problèmes existants, hors refonte**

10. **Analytics avant consentement.** *Conseil : à corriger vite, dans un correctif séparé.*
11. **`@@context`, `/certifications` absente du sitemap, `robots.txt`, messages de validation en anglais, Pint, certificat de `www`.** *Conseil : un petit correctif séparé, avant la refonte, pour partir d'une référence propre.*
12. **Droits des photos.** Le README de la maquette demande de les revérifier avant publication. Qui s'en charge ?
