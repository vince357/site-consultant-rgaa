ACME s'engage à rendre ses sites internet, intranet, extranet et ses progiciels accessibles conformément à l'[article 47 de la loi n° 2005-102 du 11 février 2005](https://www.legifrance.gouv.fr/loda/id/JORFTEXT000000809647).

Cette déclaration d'accessibilité s'applique à la boutique en ligne https://acme.example/.

## État de conformité

La boutique en ligne https://acme.example/ est partiellement conforme avec le [référentiel général d'amélioration de l'accessibilité (RGAA), version 4.1.2](https://accessibilite.numerique.gouv.fr/), en raison des non-conformités énumérées ci-dessous.

## Résultats des tests

L'audit de conformité réalisé par Vincent de La Fonchais révèle que :

- 68,7 % des critères du RGAA version 4.1.2 sont respectés ;
- le taux moyen de conformité du service en ligne s'élève à 88,5 %.

## Contenus non accessibles

### Non-conformité

Liste des critères non respectés :

- [critère 1.1](https://accessibilite.numerique.gouv.fr/methode/criteres-et-tests/#1.1) : Les boutons-icônes « Rechercher » et « Panier » (images SVG) n'ont pas d'alternative textuelle.
- [critère 1.2](https://accessibilite.numerique.gouv.fr/methode/criteres-et-tests/#1.2) : Les illustrations décoratives du bandeau d'accueil ont une alternative non vide (alt="bandeau").
- [critère 1.3](https://accessibilite.numerique.gouv.fr/methode/criteres-et-tests/#1.3) : Le logo a pour alternative « logo » au lieu du nom de la société.
- [critère 3.2](https://accessibilite.numerique.gouv.fr/methode/criteres-et-tests/#3.2) : Les prix barrés et les mentions de livraison sont en gris #999999 sur blanc (contraste 2,8:1).
- [critère 3.3](https://accessibilite.numerique.gouv.fr/methode/criteres-et-tests/#3.3) : Les bordures des champs de formulaire (#CCCCCC sur blanc, 1,6:1) sont peu visibles.
- [critère 6.1](https://accessibilite.numerique.gouv.fr/methode/criteres-et-tests/#6.1) : Plusieurs liens « En savoir plus » mènent à des destinations différentes, sans contexte.
- [critère 7.1](https://accessibilite.numerique.gouv.fr/methode/criteres-et-tests/#7.1) : Le bouton du menu « Catégories » n'indique pas s'il est ouvert ou fermé.
- [critère 7.3](https://accessibilite.numerique.gouv.fr/methode/criteres-et-tests/#7.3) : Les flèches du carrousel de promotions ne sont pas atteignables au clavier (éléments div cliquables).
- [critère 7.5](https://accessibilite.numerique.gouv.fr/methode/criteres-et-tests/#7.5) : Le message « Produit ajouté au panier » n'est pas restitué par les lecteurs d'écran.
- [critère 8.2](https://accessibilite.numerique.gouv.fr/methode/criteres-et-tests/#8.2) : Le code contient des attributs id en double et des listes mal imbriquées.
- [critère 8.6](https://accessibilite.numerique.gouv.fr/methode/criteres-et-tests/#8.6) : Toutes les fiches produits ont le même titre de page : « ACME – Produit ».
- [critère 9.1](https://accessibilite.numerique.gouv.fr/methode/criteres-et-tests/#9.1) : La page Panier n'a pas de titre de niveau 1 ; la fiche produit passe du niveau 1 au niveau 4.
- [critère 10.7](https://accessibilite.numerique.gouv.fr/methode/criteres-et-tests/#10.7) : La feuille de styles supprime l'indication de focus (outline: none) sur les liens et boutons.
- [critère 10.11](https://accessibilite.numerique.gouv.fr/methode/criteres-et-tests/#10.11) : À 320 px de large, le tableau du panier impose un défilement horizontal.
- [critère 10.12](https://accessibilite.numerique.gouv.fr/methode/criteres-et-tests/#10.12) : Avec un espacement du texte augmenté, les libellés des boutons sont tronqués (hauteur fixe).
- [critère 11.1](https://accessibilite.numerique.gouv.fr/methode/criteres-et-tests/#11.1) : Le champ de recherche n'a pas d'étiquette : seul un texte indicatif (placeholder) est présent.
- [critère 11.10](https://accessibilite.numerique.gouv.fr/methode/criteres-et-tests/#11.10) : Les champs obligatoires ne sont signalés que par un astérisque rouge, non expliqué.
- [critère 11.11](https://accessibilite.numerique.gouv.fr/methode/criteres-et-tests/#11.11) : Les messages d'erreur ne précisent pas le format attendu (date de naissance, téléphone).
- [critère 11.13](https://accessibilite.numerique.gouv.fr/methode/criteres-et-tests/#11.13) : Les champs d'identité et d'adresse n'ont pas d'attribut autocomplete.
- [critère 12.7](https://accessibilite.numerique.gouv.fr/methode/criteres-et-tests/#12.7) : Aucun lien d'évitement ne permet d'accéder directement au contenu principal.
- [critère 13.8](https://accessibilite.numerique.gouv.fr/methode/criteres-et-tests/#13.8) : Le carrousel défile automatiquement sans possibilité de le mettre en pause.

### Dérogations pour charge disproportionnée

Aucune.

### Contenus non soumis à l'obligation d'accessibilité

Aucun.

## Établissement de cette déclaration d'accessibilité

Cette déclaration a été établie le 1er décembre 2026 (date fictive).

### Technologies utilisées pour la réalisation du site

- HTML
- CSS
- JavaScript
- WAI-ARIA

### Environnement de test

Les vérifications de restitution de contenus ont été réalisées sur la base des combinaisons suivantes de navigateurs web et de lecteurs d'écran :

- NVDA 2026.3 et Firefox
- JAWS 2026 et Chrome
- VoiceOver et Safari (macOS et iOS)
- TalkBack et Chrome (Android)

### Outils pour évaluer l'accessibilité

- Inspecteurs de code des navigateurs
- [Validateur HTML du W3C](https://validator.w3.org/nu/)
- Analyseur de contraste de couleurs
- Extension axe DevTools

### Pages du site ayant fait l'objet de la vérification de conformité

- Accueil : https://acme.example/
- Recherche (résultats) : https://acme.example/recherche?q=agrafeuse
- Liste de produits : https://acme.example/fournitures/
- Fiche produit : https://acme.example/produit/agrafeuse-pro-24
- Panier : https://acme.example/panier
- Création de compte : https://acme.example/compte/creation
- Contact : https://acme.example/contact
- Mentions légales : https://acme.example/mentions-legales
- Accessibilité : https://acme.example/accessibilite
- Plan du site : https://acme.example/plan-du-site

## Retour d'information et contact

Si vous n'arrivez pas à accéder à un contenu ou à un service, vous pouvez contacter le responsable de la boutique en ligne pour être orienté vers une alternative accessible ou obtenir le contenu sous une autre forme :

- formulaire de contact : https://acme.example/contact (adresse fictive) ;
- adresse postale : ACME, Service accessibilité, 1 rue de l'Exemple, 75000 Paris (adresse fictive).

## Voies de recours

Si vous constatez un défaut d'accessibilité vous empêchant d'accéder à un contenu ou une fonctionnalité du site, que vous nous le signalez et que vous ne parvenez pas à obtenir une réponse de notre part, vous êtes en droit de faire parvenir vos doléances ou une demande de saisine au Défenseur des droits.

Plusieurs moyens sont à votre disposition :

- écrire un message au Défenseur des droits via le [formulaire en ligne](https://formulaire.defenseurdesdroits.fr/) ;
- contacter le délégué du Défenseur des droits dans votre région ([site du Défenseur des droits](https://www.defenseurdesdroits.fr/)) ;
- envoyer un courrier par la poste (gratuit, ne pas mettre de timbre) : Défenseur des droits, Libre réponse 71120, 75342 Paris CEDEX 07.
