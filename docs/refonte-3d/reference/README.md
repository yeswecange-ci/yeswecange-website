# Référence avant refonte

État du site au 28 décembre 2026, commit `034130f`. Sert à prouver, à l'étape 6, que rien n'a changé sans raison.

| Fichier | Contenu |
|---|---|
| `routes.txt` | Les 109 routes : méthode, adresse, nom, action |
| `seo.json` | Balises SEO de 27 pages, en français et en anglais, avec le contenu des seeders. **Lu par les tests** (`SeoReferenceTest`). |
| `seo-production.txt` | Les mêmes balises relevées sur `https://yeswecange.com`, avec le vrai contenu |
| `captures/` | 28 captures pleine page de la production, en 390 px et 1440 px : 13 pages en français, plus l'accueil en anglais. Les images `/storage/` y manquent : elles sont en 404 en production. |

## Lancer les tests

```
php artisan test
```

Les tests utilisent une base SQLite en mémoire : ta base MySQL n'est pas touchée.

## Accepter un changement SEO voulu (PowerShell)

```
$env:MAJ_REFERENCE_SEO=1; php artisan test --filter=SeoReferenceTest; Remove-Item Env:MAJ_REFERENCE_SEO
```

Relis ensuite `git diff docs/refonte-3d/reference/seo.json` avant de valider.

## Sauvegarder la base locale (PowerShell)

À lancer avant chaque migration. Le fichier est créé dans ton dossier personnel, hors du dépôt.

```
& "C:\wamp64\bin\mysql\mysql8.4.7\bin\mysqldump.exe" -h 127.0.0.1 -P 3306 -u root --single-transaction --default-character-set=utf8mb4 --result-file="$HOME\ywc-website-$(Get-Date -Format yyyy-MM-dd-HHmm).sql" ywc-website
```

Si ton utilisateur MySQL a un mot de passe, ajoute `-p`.

## Comportements actuels à connaître

Les tests décrivent le site tel qu'il est, y compris ses défauts :

- `/devis/creneaux` avec une date invalide redirige (302) au lieu de renvoyer une erreur JSON 422 ;
- `/certifications` est absente du sitemap : le test ne l'exige pas.
