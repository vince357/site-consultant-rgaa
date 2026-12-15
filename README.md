# site-consultant-rgaa

Site professionnel de Vincent de La Fonchais, consultant et auditeur en accessibilité numérique (RGAA).

Site statique généré avec [Eleventy](https://www.11ty.dev/) : HTML, CSS et un peu de JavaScript en amélioration progressive, sans cookie ni outil de mesure d'audience. Toutes les pages sont du HTML statique ; seul l'envoi du formulaire de contact est traité sur le serveur, en PHP (`contact/envoi.php`), pour garder la maîtrise des messages sans service tiers. Le site est hébergé en France chez [LWS](https://www.lws.fr/hebergement_web.php) (hébergement mutualisé Apache + PHP).

## Pages

| Page | Fichier |
| --- | --- |
| Accueil | `src/index.md` |
| Offre (onglets + FAQ en accordéon) | `src/offre.md` |
| Méthode d'audit | `src/methode.md` |
| Exemples de livrables (société fictive ACME) | `src/exemples/` |
| Contact (page statique, envoi traité en PHP) | `src/contact.njk`, `src/contact/envoi.php`, `src/contact/merci.md` |
| Mentions légales | `src/mentions-legales.md` |
| Déclaration d'accessibilité | `src/accessibilite.md` |
| Plan du site | `src/plan-du-site.md` |
| Page 404 | `src/404.md` |

Le gabarit commun (en-tête, menu, interrupteur de thème, bandeau de titre avec fil d'Ariane, pied de page) est dans `src/_includes/base.njk`. Le titre principal et le chapô des pages intérieures sont dans leur en-tête (`title`, ou `h1` s'il diffère, et `chapo`), la fenêtre « Paramètres d'affichage » dans `src/_includes/parametres-affichage.njk`. Le nom du site, le menu et les liens de pied de page sont dans `src/_data/site.json`.

## Composants (motifs ARIA Authoring Practices Guide)

Chaque composant est fonctionnel sans JavaScript (contenu visible, formulaire envoyé normalement), puis enrichi par un module de `src/assets/js/` :

| Composant | Motif APG | Où | Fichier |
| --- | --- | --- | --- |
| Interrupteur de thème sombre | [Switch](https://www.w3.org/WAI/ARIA/apg/patterns/switch/) | en-tête | `preferences.js` |
| Paramètres d'affichage (thème, taille et espacement du texte) | [Dialog (Modal)](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) | liens d'évitement et pied de page | `dialogue.js`, `preferences.js` |
| Menu principal sur petit écran | [Disclosure Navigation Menu](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/examples/disclosure-navigation/) | en-tête | `menu.js` |
| Prestations | [Tabs](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/) (activation automatique) | Offre | `onglets.js` |
| Questions fréquentes, résultats de la grille | [Accordion](https://www.w3.org/WAI/ARIA/apg/patterns/accordion/) | Offre, exemple de grille | `accordeon.js` |
| Formulaire de contact (erreurs liées aux champs, récapitulatif avec liens) | — (RGAA thème 11) | Contact | `formulaire-contact.js` |

Thème : sans choix explicite, le site suit le réglage du système (`prefers-color-scheme`), y compris s'il change pendant la visite. Un choix fait avec l'interrupteur ou dans les paramètres d'affichage est mémorisé dans le navigateur (`localStorage`) ; « Identique au système » dans les paramètres annule ce choix.

## Formulaire de contact (PHP)

Le formulaire fonctionne « à l'ancienne » : la page `/contact/` est du HTML statique, et l'envoi part en `POST` classique vers `/contact/envoi.php`, donc aussi sans JavaScript. Ce seul fichier PHP public s'appuie sur `prive/contact.php` :

- **validation côté serveur**, identique à celle du navigateur : en cas d'erreur, le serveur renvoie la page statique de contact complétée des valeurs saisies, de chaque erreur (le problème, le format attendu et un exemple, critère RGAA 11.11) reliée à son champ (`aria-describedby`, `aria-invalid`), d'un récapitulatif avec liens et d'un titre de page qui signale l'erreur ;
- **envoi** par la fonction `mail()` de PHP, puis redirection vers `/contact/merci/` (Post/Redirect/Get) ;
- **anti-spam** sans cookie ni service tiers : champ piège invisible, 5 envois au plus par heure et par connexion, 3 liens au plus par message.

Configuration : `src/prive/config.exemple.php` décrit les réglages. Le vrai fichier `prive/config.php` n'est **jamais versionné** (le dépôt est public) : en production, il est écrit par le workflow à partir des secrets GitHub ; en local, on peut le créer en copiant le modèle. Sans `config.php`, les messages sont enregistrés dans `prive/messages/` au lieu d'être envoyés. Le dossier `prive/` est fermé au Web par son `.htaccess`.

Les liens internes sont écrits en relatif à la génération (`../offre/` plutôt que `/offre/`) : le site fonctionne à la racine d'un domaine comme dans un sous-dossier (par exemple `http://localhost/~vince/site-consultant-rgaa/_site/` avec l'Apache du Mac).

## Adresse électronique protégée

L'adresse n'apparaît jamais en clair dans le code (le dépôt est public) : `site.json > courrielEncode` contient l'adresse inversée puis encodée en base64. Le gabarit `src/_includes/courriel.njk` affiche un bouton « Afficher l'adresse électronique » qui la reconstitue (`courriel.js`) et la remplace par un lien `mailto` ; sans JavaScript, un texte renvoie vers le formulaire. Pour changer d'adresse :

```sh
node -e 'console.log(btoa([...process.argv[1]].reverse().join("")))' nouvelle@adresse.fr
```

## Exemples de livrables (ACME, société fictive)

- Grille d'audit : page `src/exemples/grille-audit.njk` (version accessible) et fichier `src/exemples/fichiers/grille-audit-acme.xlsx` (échantillon, tableau de bord, critères, synthèse, non-conformités, une feuille par page ; formules calculées par LibreOffice ; chaque critère renvoie à sa fiche officielle).
- Rapport d'audit et déclaration d'accessibilité : textes générés dans `src/_includes/rapport-audit-acme.md` et `declaration-accessibilite-acme.md`, affichés par `src/exemples/rapport-audit.md` et `declaration-accessibilite.md`, convertis en DOCX et ODT.
- Schéma pluriannuel : texte dans `src/_includes/schema-pluriannuel-acme.md`, affiché par `src/exemples/schema-pluriannuel.md` et converti en DOCX et ODT.
- Tout est généré par `python3 scripts/generer-exemples.py` (nécessite `openpyxl`, `pandoc` et LibreOffice) à partir des intitulés officiels des critères (`scripts/donnees/criteres-rgaa-4.1.2.json`, Licence Ouverte) et des résultats fictifs décrits dans le script. À relancer après toute modification, puis versionner les fichiers produits.

## Typographie et charte

- Police [Atkinson Hyperlegible](https://www.brailleinstitute.org/freefont/) (licence SIL OFL), auto-hébergée dans `src/assets/fonts/` : aucun appel à un service externe.
- Espaces insécables ajoutées automatiquement à la génération (avant « : ; ! ? » et dans les guillemets), par `scripts/espaces-insecables.js` : inutile de les saisir.
- Une seule graisse (Atkinson Hyperlegible normale) et pas d'italique : la hiérarchie passe par la taille du texte ; `<strong>` est rendu par un léger surlignage.
- Toute mention « critère 1.1 » (ou « critères 3.2 et 3.3 ») devient automatiquement un lien vers la fiche officielle du critère (`liensCriteres` dans `scripts/espaces-insecables.js`), sauf dans les titres, liens et boutons.
- Les tableaux sont placés automatiquement dans une zone défilante accessible au clavier, pour éviter le défilement horizontal de la page sur petit écran.
- Uniquement du SVG (aucune image PNG ou JPEG). Le fond de page (`src/assets/img/fond-lignes.svg`) est utilisé comme masque CSS, coloré par la variable `--deco-trait` (thèmes clair et sombre).
- Icônes et illustrations en SVG décoratif (`aria-hidden="true"`). Pour un émoji porteur de sens, prévoir une alternative (critère RGAA 13.5) : `<span role="img" aria-label="…">…</span>`.

## Contenu à compléter

Les textes provisoires sont écrits avec le raccourci `{% todo "…" %}`, qui s'affiche sur le site en surligné avec la mention **« [À compléter : …] »**. Pour les retrouver tous :

```sh
grep -rn "todo" src/
grep -rn "exemple.fr\|FORM_ID" src/
```

Avant la mise en ligne, aucun de ces marqueurs ne doit subsister. Pensez aussi à mettre à jour l'état de conformité dans la déclaration d'accessibilité **et** dans le pied de page (`src/_data/site.json`).

## Développement

Prérequis : Node.js 20 ou plus et PHP 8.1 ou plus (sur Mac : `brew install php`), utilisé par `npm run php` et par les tests.

```sh
npm install
npm start          # serveur Eleventy avec rechargement : http://localhost:8080 (sans PHP : le formulaire n'y fonctionne pas)
npm run php        # site complet avec le formulaire, via le serveur intégré de PHP : http://localhost:8000
npm run build      # génère le site dans _site/
npm run check      # build + validation HTML + tests d'accessibilité + tests des composants
```

`npm run check` enchaîne :

- **html-validate** avec les règles recommandées et d'accessibilité ;
- **axe-core** sur chaque page, en thème clair et sombre (règles WCAG A et AA), et absence de défilement horizontal à 320 px ;
- **tests des composants** au clavier : rôles et états ARIA, flèches/Début/Fin des onglets, Échap et retour du focus de la modale et du menu, erreurs du formulaire, envoi en POST classique, fonctionnement sans JavaScript, puis axe-core sur chaque état ouvert ;
- **envoi du formulaire en PHP** : validation par le serveur (erreurs, valeurs conservées et échappées, html-validate sur la page renvoyée), robots ignorés, dossier `prive/` inaccessible, page de contact statique.

Les tests servent le site avec le serveur intégré de PHP (`scripts/serveur.js`, `scripts/routeur-php.php`, qui reproduit les règles du `.htaccess`).

Les mêmes vérifications tournent à chaque envoi sur `master` (GitHub Actions), avant la mise en ligne. Elles ne remplacent pas un audit manuel RGAA.

## Choix d'accessibilité

- Langue déclarée (`lang="fr"`), titres de page uniques, hiérarchie de titres cohérente.
- Liens d'évitement vers le contenu et le menu ; régions `header`, `nav`, `main`, `footer`.
- Deux systèmes de navigation : menu principal et plan du site ; fil d'Ariane.
- Page courante, onglet sélectionné et état de l'interrupteur indiqués autrement que par la couleur seule.
- Focus toujours visible, contrastes vérifiés en thème clair et sombre, mode contraste élevé (`forced-colors`) pris en compte.
- Unités relatives, recomposition sans défilement horizontal à 320 px, respect de `prefers-reduced-motion`.
- Paramètres d'affichage : taille du texte et espacement du texte (critère RGAA 10.12).

## Mise en ligne (LWS)

Chaque envoi sur `master` lance `.github/workflows/deploiement.yml` : vérifications, puis, si tout passe, génération du site, écriture de `prive/config.php` à partir des secrets et envoi des fichiers dans `/htdocs` par FTP chiffré (FTPS) ou SFTP, avec `lftp`. Les messages et compteurs du formulaire présents sur le serveur ne sont jamais touchés. Les fichiers supprimés du site ne sont pas effacés du serveur : les retirer à la main si besoin.

À faire une seule fois, dans GitHub › Settings › Secrets and variables › Actions :

| Type | Nom | Contenu |
| --- | --- | --- |
| Secret | `FTP_SERVER` | serveur FTP indiqué dans l'espace client LWS (par exemple `ftp.votre-domaine.fr`) |
| Secret | `FTP_USERNAME`, `FTP_PASSWORD` | identifiants FTP LWS |
| Secret | `CONTACT_DESTINATAIRE` | adresse qui reçoit les messages |
| Secret | `CONTACT_EXPEDITEUR` | adresse d'envoi, sur le domaine hébergé chez LWS (par exemple `site@votre-domaine.fr`) |
| Secret | `CONTACT_SECRET` | longue chaîne aléatoire, qui anonymise les adresses IP : `php -r 'echo bin2hex(random_bytes(32)), "\n";'` |
| Variable | `SITE_URL` | adresse publique, par exemple `https://votre-domaine.fr` |
| Variable (facultative) | `FTP_PROTOCOLE` | `ftp` (FTPS, par défaut) ou `sftp` si l'offre LWS le permet |
| Variable (facultative) | `FTP_DOSSIER` | dossier du site sur le serveur, `/htdocs` par défaut |

Tant que `FTP_SERVER` n'est pas renseigné, le déploiement est ignoré (les vérifications tournent quand même). Sans les secrets `CONTACT_…`, le site est publié mais les messages du formulaire sont enregistrés sur le serveur, dans `prive/messages/`, au lieu d'être envoyés.

Côté LWS : activer le certificat SSL gratuit du domaine, puis décommenter dans `src/.htaccess` la redirection vers HTTPS. Le `.htaccess` déclare aussi la politique de sécurité du contenu (CSP) et d'autres en-têtes de sécurité, la page 404 et la mise en cache.

L'ancienne publication sur GitHub Pages n'est plus mise à jour : la désactiver dans Settings › Pages une fois le site en ligne chez LWS.
