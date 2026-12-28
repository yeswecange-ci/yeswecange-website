# YesWeCange, site 3D

- `npm install` puis `node build.mjs` : crée `dist/yeswecange-3d.html` (un seul fichier) et `dist/site/` (à mettre en ligne).
- Textes : `src/index.html`. Réseaux et WhatsApp : `src/liens.json`. Photos : `img/` (garder les noms, format 8:5).
- Logo : `src/spirale.json` (points) et `src/mot.json` (lettres), relevés sur le PNG 225 × 225. À refaire depuis le SVG officiel.
- La scène lit la page : services (`data-titre`, `img data-tex`), étapes, chiffres (`data-nombre`) et certifications (`data-icone`) sont libres en nombre. Les titres 3D s'écrivent à partir de `src/glyphes.json` (police Cabin).
- Entrée animée : `filmEntree()` dans `src/main.js`, script de préparation juste après `<body>`.
- Durée des scènes : tableau `HAUTEURS` (`src/main.js`), une ligne pour le téléphone, une pour l'écran large. Tout le film s'y adapte.
- `q(i, f)` = moment de la section i, `p(i, f)` = passage vers la suivante. `PASSAGES` = couleurs de fond.
- CSS écrit pour le téléphone d'abord ; l'écran large est dans `@media(min-aspect-ratio:1/1)`.
- Le formulaire est une démonstration : il n'envoie rien. En production : validation serveur, limite de débit, anti-spam.
- `<meta name="robots" content="noindex">` est à retirer à la mise en ligne.

## Sources
Voiture : « Car Concept », Eric Chadwick / Darmstadt Graphics Group GmbH, CC BY 4.0 (dépôt Khronos glTF Sample Assets), allégée, repeinte, logos retirés. La mention en bas de page est obligatoire.
Photos issues de kits web sous licence MIT : KAL Visuals, Charles Etoroma, Annie Spratt (d'après les noms de fichiers du kit Soft UI), photos des kits Tabler et Material Kit. Le fond du visuel de campagne a été passé au bleu du logo et élargi. Droits à revérifier avant publication.
Écrans SEO, Datamining et Data analytics : créés pour ce site, données fictives.
Icônes : Simple Icons (CC0), Tabler Icons (MIT). Carte : Natural Earth (domaine public). Police : Cabin (OFL). Code : Three.js (MIT), GSAP.
