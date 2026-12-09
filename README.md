# site-consultant-rgaa

Site professionnel d'un consultant et auditeur en accessibilité numérique (RGAA).

Site 100 % statique généré avec [Eleventy](https://www.11ty.dev/) : le résultat n'est que du HTML, du CSS et un peu de JavaScript en amélioration progressive, sans cookie ni outil de mesure d'audience. Aucun code ne s'exécute sur le serveur : le site s'héberge partout (OVH, o2switch, GitHub Pages…). Le formulaire de contact est un formulaire HTML classique dont l'envoi est traité par un service externe (voir plus bas).

## Pages

| Page | Fichier |
| --- | --- |
| Accueil | `src/index.md` |
| Offre (onglets + FAQ en accordéon) | `src/offre.md` |
| Méthode d'audit | `src/methode.md` |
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
| Paramètres d'affichage (thème, taille et espacement du texte) | [Dialog (Modal)](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) | pied de page | `dialogue.js`, `preferences.js` |
| Menu principal sur petit écran | [Disclosure Navigation Menu](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/examples/disclosure-navigation/) | en-tête | `menu.js` |
| Prestations | [Tabs](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/) (activation automatique) | Offre | `onglets.js` |
| Questions fréquentes | [Accordion](https://www.w3.org/WAI/ARIA/apg/patterns/accordion/) | Offre | `accordeon.js` |
| Formulaire de contact (erreurs liées aux champs, récapitulatif avec liens) | — (RGAA thème 11) | Contact | `formulaire-contact.js` |

Thème : sans choix explicite, le site suit le réglage du système (`prefers-color-scheme`), y compris s'il change pendant la visite. Un choix fait avec l'interrupteur ou dans les paramètres d'affichage est mémorisé dans le navigateur (`localStorage`) ; « Identique au système » dans les paramètres annule ce choix.

## Formulaire de contact

Le formulaire fonctionne « à l'ancienne » : envoi HTML classique en `POST`, rechargement de page, et donc sans JavaScript. Le traitement est assuré par [Formward](https://formward.eu/) (données hébergées en Suède, offre gratuite jusqu'à 50 messages par mois), qui envoie chaque message par courriel puis redirige vers `/contact/merci/`.

Mise en service :

1. Créer un compte et un formulaire sur formward.eu, avec l'adresse de réception des messages.
2. Dans ses réglages, déclarer l'adresse du site dans les origines autorisées (sinon la redirection vers `/contact/merci/` est refusée).
3. Dans `src/_data/site.json`, remplacer `FORM_ID` dans `formulaireContact.action`, et `url` par l'adresse réelle du site.

Champs spéciaux utilisés : `email` (adresse de réponse), `_subject` (objet du courriel), `_redirect` (page de confirmation), `_gotcha` (champ piège anti-robots, placé hors écran). Pour changer de service, il suffit de modifier l'adresse `action` et ces noms de champs.

## Contenu à compléter

Les textes provisoires sont écrits avec le raccourci `{% todo "…" %}`, qui s'affiche sur le site en surligné avec la mention **« [À compléter : …] »**. Pour les retrouver tous :

```sh
grep -rn "todo" src/
grep -rn "\[Nom de\|exemple.fr\|FORM_ID" src/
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

Les mêmes vérifications tournent à chaque envoi sur `master` (GitHub Actions). Elles ne remplacent pas un audit manuel RGAA.

## Choix d'accessibilité

- Langue déclarée (`lang="fr"`), titres de page uniques, hiérarchie de titres cohérente.
- Liens d'évitement vers le contenu et le menu ; régions `header`, `nav`, `main`, `footer`.
- Deux systèmes de navigation : menu principal et plan du site ; fil d'Ariane.
- Page courante, onglet sélectionné et état de l'interrupteur indiqués autrement que par la couleur seule.
- Focus toujours visible, contrastes vérifiés en thème clair et sombre, mode contraste élevé (`forced-colors`) pris en compte.
- Unités relatives, recomposition sans défilement horizontal à 320 px, respect de `prefers-reduced-motion`.
- Paramètres d'affichage : taille du texte et espacement du texte (critère RGAA 10.12).

## Mise en ligne

Déposer le contenu de `_site/` (y compris `.htaccess`, qui ajoute des en-têtes de sécurité sur les hébergements Apache comme OVH ou o2switch) à la racine web de l'hébergement (`www/` chez OVH, `public_html/` chez o2switch).
