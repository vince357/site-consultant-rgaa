# site-consultant-rgaa

Site professionnel de Vincent de La Fonchais, consultant et auditeur en accessibilité numérique (RGAA).

Site 100 % statique généré avec [Eleventy](https://www.11ty.dev/) : le résultat n'est que du HTML, du CSS et un peu de JavaScript en amélioration progressive, sans cookie ni outil de mesure d'audience. Aucun code ne s'exécute sur le serveur : le site est publié sur GitHub Pages, et pourrait l'être sur n'importe quel hébergement. Le formulaire de contact est un formulaire HTML classique dont l'envoi est traité par un service externe (voir plus bas).

## Pages

| Page | Fichier |
| --- | --- |
| Accueil | `src/index.md` |
| Offre (onglets + FAQ en accordéon) | `src/offre.md` |
| Méthode d'audit | `src/methode.md` |
| Exemples de livrables (société fictive ACME) | `src/exemples/` |
| Contact (formulaire) | `src/contact.md`, `src/contact/merci.md` |
| Mentions légales | `src/mentions-legales.md` |
| Déclaration d'accessibilité | `src/accessibilite.md` |
| Plan du site | `src/plan-du-site.md` |
| Page 404 | `src/404.md` |

Le gabarit commun (en-tête, menu, interrupteur de thème, fil d'Ariane, pied de page) est dans `src/_includes/base.njk`, la fenêtre « Paramètres d'affichage » dans `src/_includes/parametres-affichage.njk`. Le nom du site, le menu et les liens de pied de page sont dans `src/_data/site.json`.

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

## Formulaire de contact

Le formulaire fonctionne « à l'ancienne » : envoi HTML classique en `POST`, rechargement de page, et donc sans JavaScript. Le traitement est assuré par [Formward](https://formward.eu/) (données hébergées en Suède, offre gratuite jusqu'à 50 messages par mois), qui envoie chaque message par courriel puis redirige vers `/contact/merci/`.

Mise en service :

1. Créer un compte et un formulaire sur formward.eu, avec l'adresse de réception des messages.
2. Dans ses réglages, déclarer l'adresse publique du site dans les origines autorisées (`https://vince357.github.io`, puis le nom de domaine), sinon la redirection vers `/contact/merci/` est refusée.
3. Dans `src/_data/site.json`, remplacer `FORM_ID` dans `formulaireContact.action`.

Champs spéciaux utilisés : `email` (adresse de réponse), `_subject` (objet du courriel), `_redirect` (page de confirmation), `_gotcha` (champ piège anti-robots, placé hors écran). Pour changer de service, il suffit de modifier l'adresse `action` et ces noms de champs.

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

Prérequis : Node.js 20 ou plus.

```sh
npm install
npm start          # serveur local avec rechargement : http://localhost:8080
npm run build      # génère le site dans _site/
npm run check      # build + validation HTML + tests d'accessibilité + tests des composants
```

`npm run check` enchaîne :

- **html-validate** avec les règles recommandées et d'accessibilité ;
- **axe-core** sur chaque page, en thème clair et sombre (règles WCAG A et AA), et absence de défilement horizontal à 320 px ;
- **tests des composants** au clavier : rôles et états ARIA, flèches/Début/Fin des onglets, Échap et retour du focus de la modale et du menu, erreurs du formulaire, envoi en POST classique, fonctionnement sans JavaScript, puis axe-core sur chaque état ouvert.

Les mêmes vérifications tournent à chaque envoi sur `master` (GitHub Actions), avant la publication. Elles ne remplacent pas un audit manuel RGAA.

## Choix d'accessibilité

- Langue déclarée (`lang="fr"`), titres de page uniques, hiérarchie de titres cohérente.
- Liens d'évitement vers le contenu et le menu ; régions `header`, `nav`, `main`, `footer`.
- Deux systèmes de navigation : menu principal et plan du site ; fil d'Ariane.
- Page courante, onglet sélectionné et état de l'interrupteur indiqués autrement que par la couleur seule.
- Focus toujours visible, contrastes vérifiés en thème clair et sombre, mode contraste élevé (`forced-colors`) pris en compte.
- Unités relatives, recomposition sans défilement horizontal à 320 px, respect de `prefers-reduced-motion`.
- Paramètres d'affichage : taille du texte et espacement du texte (critère RGAA 10.12).

## Mise en ligne (GitHub Pages)

Chaque envoi sur `master` lance `.github/workflows/deploiement.yml` : vérifications, puis publication si tout passe.

- **Activation (une seule fois)** : Settings › Pages › Build and deployment › Source : **GitHub Actions**.
- Adresse sans domaine : https://vince357.github.io/site-consultant-rgaa/ (le préfixe de chemin est géré automatiquement).
- **Nom de domaine personnalisé** : le saisir dans Settings › Pages › Custom domain, puis chez le registraire créer les enregistrements DNS indiqués par la [documentation GitHub](https://docs.github.com/fr/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site) (un `CNAME` `www` vers `vince357.github.io`, et pour le domaine nu les enregistrements `A`/`AAAA` de GitHub). Cocher ensuite « Enforce HTTPS ». Les liens du site s'adaptent seuls au nouveau domaine au déploiement suivant ; penser à ajouter le domaine dans les origines autorisées de Formward.
- GitHub Pages n'accepte pas d'en-têtes HTTP personnalisés : la politique de sécurité du contenu (CSP) est déclarée dans une balise `<meta>` de `src/_includes/base.njk`.
