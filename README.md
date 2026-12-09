# site-consultant-rgaa

Site professionnel d'un consultant et auditeur en accessibilité numérique (RGAA).

Site statique généré avec [Eleventy](https://www.11ty.dev/) : HTML et CSS uniquement, sans JavaScript côté visiteur, sans cookie ni outil de mesure d'audience.

## Pages

| Page | Fichier |
| --- | --- |
| Accueil | `src/index.md` |
| Offre | `src/offre.md` |
| Méthode d'audit | `src/methode.md` |
| Contact | `src/contact.md` |
| Mentions légales | `src/mentions-legales.md` |
| Déclaration d'accessibilité | `src/accessibilite.md` |
| Plan du site | `src/plan-du-site.md` |

Le gabarit commun (en-tête, menu, liens d'évitement, fil d'Ariane, pied de page) est dans `src/_includes/base.njk`. Le nom du site, le menu et les liens de pied de page sont dans `src/_data/site.json`. Les styles sont dans `src/assets/css/style.css`.

## Contenu à compléter

Les textes provisoires sont écrits avec le raccourci `{% todo "…" %}`, qui s'affiche sur le site en surligné avec la mention **« [À compléter : …] »**. Pour les retrouver tous :

```sh
grep -rn "todo" src/
grep -rn "\[Nom de" src/
```

Avant la mise en ligne, aucun de ces marqueurs ne doit subsister. Pensez aussi à mettre à jour l'état de conformité dans la déclaration d'accessibilité **et** dans le pied de page (`src/_data/site.json`).

## Développement

Prérequis : Node.js 20 ou plus.

```sh
npm install
npm start          # serveur local avec rechargement : http://localhost:8080
npm run build      # génère le site dans _site/
npm run check      # build + validation HTML + tests d'accessibilité automatisés
```

`npm run check` enchaîne :

- **html-validate** avec les règles recommandées et d'accessibilité ;
- **axe-core** sur chaque page, en thème clair et sombre (règles WCAG A et AA) ;
- un contrôle d'absence de défilement horizontal à 320 px de large.

Les mêmes vérifications tournent sur chaque pull request (GitHub Actions). Elles ne remplacent pas un audit manuel RGAA.

## Choix d'accessibilité

- Langue déclarée (`lang="fr"`), titres de page uniques, hiérarchie de titres cohérente.
- Liens d'évitement vers le contenu et le menu ; régions `header`, `nav`, `main`, `footer`.
- Deux systèmes de navigation : menu principal et plan du site ; fil d'Ariane.
- Page courante indiquée par `aria-current="page"` et par un soulignement épais (pas par la couleur seule).
- Focus toujours visible, contrastes vérifiés en thème clair et sombre, mode contraste élevé (`forced-colors`) pris en compte.
- Unités relatives, recomposition sans défilement horizontal à 320 px, respect de `prefers-reduced-motion`.

## Mise en ligne

Le dossier `_site/` peut être publié sur n'importe quel hébergement statique (GitHub Pages, Netlify, OVH, etc.). L'hébergement reste à choisir.
