# Mise en ligne de la refonte 3D

Rien n'est en ligne : tout est sur la branche locale `refonte-3d`.

Le principe : on met d'abord le code en ligne avec l'interrupteur éteint. Le site ne change pas. On allume ensuite la refonte avec une seule variable, `ACCUEIL_3D`, et on l'éteint de la même façon.

## 0. Avant de commencer

À régler d'abord, sinon la mise en ligne est risquée :

- [ ] **Le déploiement automatique marche-t-il ?** Le commit `2c74d9e` (Analytics seulement après accord), poussé sur `main` le 28 décembre 2026 à 18 h 30 UTC, n'était toujours pas en ligne à 19 h. Ouvre le dernier déploiement dans Coolify et lis son journal. Ce commit se construit et démarre normalement en local dans Docker.
- [ ] **Les images envoyées sont-elles conservées ?** En production, les images de `/storage/` répondent 404. Dans Coolify, onglet « Persistent Storage » de l'application, il faut un volume monté sur `/var/www/html/storage/app/public`. Sans lui, chaque déploiement efface les images envoyées depuis l'administration.
- [ ] **Les textes sont-ils validés ?** Voir `TEXTES-A-VALIDER.md`.
- [ ] **Les photos sont-elles utilisables ?** Confirmer les droits sur les photos fournies avec la refonte.

## 1. Sauvegarder

Ne passe pas à la suite sans avoir les deux fichiers sur ton ordinateur.

**Base de données.** Dans Coolify : ressource MySQL, onglet « Backups », lance une sauvegarde et télécharge-la.
Sans cet onglet, dans le terminal de la ressource MySQL :

```
mysqldump -u root -p --single-transaction --no-tablespaces NOM_DE_LA_BASE > /tmp/avant-refonte.sql
```

**Dossier `storage`.** Dans le terminal de l'application :

```
tar czf /tmp/storage-avant-refonte.tgz -C /var/www/html/storage app
```

Ces deux fichiers sont dans les conteneurs : ils disparaissent au prochain déploiement. Récupère-les depuis le serveur :

```
docker cp NOM_DU_CONTENEUR:/tmp/avant-refonte.sql .
docker cp NOM_DU_CONTENEUR:/tmp/storage-avant-refonte.tgz .
```

Note aussi le numéro du commit en ligne, affiché dans l'onglet « Deployments ».

## 2. Vérifier les variables dans Coolify

| Variable | Valeur | Pourquoi |
|---|---|---|
| `ACCUEIL_3D` | `false` | À ajouter. On l'allume à l'étape 4 |
| `AUTORUN_ENABLED` | `true` | Lance les automatismes au démarrage |
| `AUTORUN_LARAVEL_MIGRATION` | `true` | Passe les migrations au démarrage |
| `AUTORUN_LARAVEL_STORAGE_LINK` | `true` | Rend les images envoyées accessibles |
| `AUTORUN_LARAVEL_CONFIG_CACHE` | `true` | Relit les variables à chaque démarrage |

Les quatre variables `AUTORUN` sont dans `.env.coolify.example` ; vérifie qu'elles sont bien en place. Ne change aucune autre variable.

## 3. Mettre le code en ligne, interrupteur éteint

À faire à une heure creuse. Un push sur `main` met en production.

```
git checkout main
git pull
git merge refonte-3d
git push origin main
```

Compte environ trois minutes. Deux migrations passent toutes seules : elles ajoutent des colonnes vides, une table et 35 textes. Elles ne modifient ni ne suppriment aucun contenu existant.

Dans le terminal de l'application :

```
php artisan migrate:status
```

Les deux dernières lignes, `add_accueil3d_fields` et `add_accueil3d_site_texts`, doivent être à « Ran ». Si `AUTORUN_LARAVEL_MIGRATION` n'est pas activé, lance `php artisan migrate --force`.

**N'utilise jamais** `migrate:fresh`, `migrate:refresh` ni `db:seed` en production : les contenus saisis seraient perdus ou écrasés.

Vérifie que le site public n'a pas changé, puis prépare les contenus dans l'administration, sans que les visiteurs les voient : « Textes — Accueil 3D », « Décor 3D », et le titre court des services.

Attention : les titres, descriptions et photos des services sont partagés avec la page Services actuelle. Leurs changements se voient tout de suite.

## 4. Allumer la refonte

1. Dans Coolify, passe `ACCUEIL_3D` à `true`.
2. Redémarre l'application (« Restart »). Si rien ne change, clique sur « Redeploy ».

L'accueil 3D et l'habillage des autres pages s'allument ensemble.

L'accueil 3D a besoin de six canaux chatbot exactement, et d'au moins un service, un chiffre clé et une certification. Sinon, l'ancien accueil s'affiche.

## 5. Vérifier juste après

En navigation privée, sur ordinateur **et sur un vrai téléphone** :

- [ ] L'accueil s'ouvre : bandeau de cookies cliquable, entrée animée, bouton « Passer ».
- [ ] La page défile jusqu'en bas sans blocage, en français et en anglais.
- [ ] Le menu du téléphone s'ouvre, et chaque lien mène à la bonne page.
- [ ] Services, Réalisations, Contact, Devis et un article s'affichent bien, avec leurs images.
- [ ] Un envoi depuis le formulaire de l'accueil arrive dans « Leads » **et** par e-mail. Même essai depuis `/contact`.
- [ ] La console du navigateur (F12) ne montre aucune erreur.
- [ ] Avant d'accepter les cookies, l'onglet Réseau ne montre aucun appel à `googletagmanager.com`. Après, si.
- [ ] `/sitemap.xml` et `/robots.txt` répondent.

Dans les jours suivants, surveille le nombre de demandes reçues et la Search Console.

## 6. Revenir en arrière en moins de cinq minutes

**Cas 1 : la refonte pose problème.** C'est le cas normal.

1. Dans Coolify, passe `ACCUEIL_3D` à `false`.
2. Redémarre l'application.

L'ancien accueil et l'ancien habillage reviennent. Rien à faire sur la base : les nouvelles colonnes ne gênent pas l'ancien site.

**Cas 2 : le site ne répond plus.** Dans Coolify, onglet « Rollback », relance l'image précédente. Si l'onglet n'en propose pas, redéploie le commit noté à l'étape 1. Ne reviens pas en arrière sur les migrations.

**Cas 3 : des contenus ont été perdus.** Restaure la sauvegarde de l'étape 1. Elle écrase tout ce qui a été reçu depuis, y compris les demandes de clients : exporte d'abord la table `leads`.

## Ce qui a été essayé en local

Le 28 décembre 2026, l'image Docker a été construite depuis une copie propre de Git, puis démarrée avec les variables ci-dessus et une base SQLite vide. Les migrations sont passées seules, et l'accueil a répondu avec l'interrupteur éteint puis allumé.

Pas essayé : Coolify lui-même, les migrations sur une copie de la base de production, l'envoi réel d'e-mails, un vrai téléphone.
