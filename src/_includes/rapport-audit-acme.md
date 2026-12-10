## Synthèse

La boutique en ligne d'ACME a été auditée en novembre 2026 selon le [RGAA 4.1.2](https://accessibilite.numerique.gouv.fr/), sur un échantillon de 10 pages, consultées sur ordinateur et sur téléphone.

- Taux de conformité global : 68,7 %
- Taux de conformité moyen (moyenne des pages) : 88,5 %
- Critères conformes : 46
- Critères non conformes : 21
- Critères non applicables : 39

Avec un taux global compris entre 50 % et 100 %, le site est partiellement conforme au RGAA. Les 8 non-conformités de priorité haute bloquent des parcours essentiels (recherche, menu, ajout au panier, navigation au clavier) : leur correction est la première étape recommandée.

## Contexte et périmètre

### Objectif

Mesurer la conformité de la boutique en ligne au RGAA, identifier les obstacles rencontrés par les personnes en situation de handicap et proposer un plan de correction priorisé. L'audit porte sur l'interface web, consultée dans un navigateur, sur ordinateur et sur téléphone.

### Échantillon

| Page | Titre | Adresse |
| --- | --- | --- |
| P01 | Accueil | https://acme.example/ |
| P02 | Recherche (résultats) | https://acme.example/recherche?q=agrafeuse |
| P03 | Liste de produits | https://acme.example/fournitures/ |
| P04 | Fiche produit | https://acme.example/produit/agrafeuse-pro-24 |
| P05 | Panier | https://acme.example/panier |
| P06 | Création de compte | https://acme.example/compte/creation |
| P07 | Contact | https://acme.example/contact |
| P08 | Mentions légales | https://acme.example/mentions-legales |
| P09 | Accessibilité | https://acme.example/accessibilite |
| P10 | Plan du site | https://acme.example/plan-du-site |

### Environnement de test

NVDA 2026.3 et Firefox ; JAWS 2026 et Chrome ; VoiceOver et Safari (macOS et iOS) ; TalkBack et Chrome (Android).

### Outils

Inspecteurs de code des navigateurs, [validateur HTML du W3C](https://validator.w3.org/nu/), analyseur de contraste de couleurs, extension axe DevTools, bookmarklets de vérification (titres, landmarks, alternatives).

### Méthode

Chaque critère du RGAA est évalué sur chaque page de l'échantillon, selon la [méthode technique officielle](https://accessibilite.numerique.gouv.fr/methode/). Un critère est non conforme dès qu'il l'est sur une page. Le détail figure dans la grille d'audit fournie avec ce rapport.

## Résultats

### Résultats par thématique

| Thématique | Conformes | Non conformes | Non applicables |
| --- | --- | --- | --- |
| 1. Images | 1 | 3 | 5 |
| 2. Cadres | 0 | 0 | 2 |
| 3. Couleurs | 1 | 2 | 0 |
| 4. Multimédia | 0 | 0 | 13 |
| 5. Tableaux | 4 | 0 | 4 |
| 6. Liens | 1 | 1 | 0 |
| 7. Scripts | 2 | 3 | 0 |
| 8. Éléments obligatoires | 5 | 2 | 3 |
| 9. Structuration de l’information | 2 | 1 | 1 |
| 10. Présentation de l’information | 9 | 3 | 2 |
| 11. Formulaires | 9 | 4 | 0 |
| 12. Navigation | 9 | 1 | 1 |
| 13. Consultation | 3 | 1 | 8 |

### Résultats par page

| Page | Titre | Conformes | Non conformes | Non applicables | Taux |
| --- | --- | --- | --- | --- | --- |
| P01 | Accueil | 56 | 11 | 39 | 83,6 % |
| P02 | Recherche (résultats) | 61 | 6 | 39 | 91,0 % |
| P03 | Liste de produits | 59 | 8 | 39 | 88,1 % |
| P04 | Fiche produit | 55 | 12 | 39 | 82,1 % |
| P05 | Panier | 58 | 9 | 39 | 86,6 % |
| P06 | Création de compte | 58 | 9 | 39 | 86,6 % |
| P07 | Contact | 60 | 7 | 39 | 89,6 % |
| P08 | Mentions légales | 62 | 5 | 39 | 92,5 % |
| P09 | Accessibilité | 62 | 5 | 39 | 92,5 % |
| P10 | Plan du site | 62 | 5 | 39 | 92,5 % |

## Non-conformités et recommandations

Les non-conformités sont classées par priorité, selon leur impact sur les utilisateurs et la fréquence des pages touchées.

### Priorité haute (8)

#### Critère 1.1 : Chaque image porteuse d’information a-t-elle une alternative textuelle ?

- Fiche officielle : [critère 1.1](https://accessibilite.numerique.gouv.fr/methode/criteres-et-tests/#1.1)
- Pages concernées : P01, P04, P05
- Personnes impactées : Personnes aveugles (lecteur d'écran), utilisateurs de commande vocale
- Constat : Les boutons-icônes « Rechercher » et « Panier » (images SVG) n'ont pas d'alternative textuelle.
- Recommandation : Ajouter un intitulé à chaque bouton-icône, par exemple avec aria-label="Rechercher", ou un texte masqué visuellement.

#### Critère 3.2 : Dans chaque page web, le contraste entre la couleur du texte et la couleur de son arrière-plan est-il suffisamment élevé (hors cas particuliers) ?

- Fiche officielle : [critère 3.2](https://accessibilite.numerique.gouv.fr/methode/criteres-et-tests/#3.2)
- Pages concernées : P03, P04, P05
- Personnes impactées : Personnes malvoyantes, daltoniennes, âgées ; tous en plein soleil sur téléphone
- Constat : Les prix barrés et les mentions de livraison sont en gris #999999 sur blanc (contraste 2,8:1).
- Recommandation : Utiliser une couleur offrant un contraste d'au moins 4,5:1, par exemple #595959.

#### Critère 7.1 : Chaque script est-il, si nécessaire, compatible avec les technologies d’assistance ?

- Fiche officielle : [critère 7.1](https://accessibilite.numerique.gouv.fr/methode/criteres-et-tests/#7.1)
- Pages concernées : Toutes
- Personnes impactées : Personnes aveugles (lecteur d'écran)
- Constat : Le bouton du menu « Catégories » n'indique pas s'il est ouvert ou fermé.
- Recommandation : Appliquer le motif « disclosure » : élément button avec aria-expanded et aria-controls.

#### Critère 7.3 : Chaque script est-il contrôlable par le clavier et par tout dispositif de pointage (hors cas particuliers) ?

- Fiche officielle : [critère 7.3](https://accessibilite.numerique.gouv.fr/methode/criteres-et-tests/#7.3)
- Pages concernées : P01
- Personnes impactées : Personnes naviguant au clavier (handicap moteur, aveugles), utilisateurs de commande vocale
- Constat : Les flèches du carrousel de promotions ne sont pas atteignables au clavier (éléments div cliquables).
- Recommandation : Utiliser des éléments button natifs, focalisables et activables au clavier.

#### Critère 7.5 : Dans chaque page web, les messages de statut sont-ils correctement restitués par les technologies d’assistance ?

- Fiche officielle : [critère 7.5](https://accessibilite.numerique.gouv.fr/methode/criteres-et-tests/#7.5)
- Pages concernées : P04
- Personnes impactées : Personnes aveugles (lecteur d'écran)
- Constat : Le message « Produit ajouté au panier » n'est pas restitué par les lecteurs d'écran.
- Recommandation : Placer le message dans une zone role="status" présente dès le chargement de la page.

#### Critère 10.7 : Dans chaque page web, pour chaque élément recevant le focus, la prise de focus est-elle visible ?

- Fiche officielle : [critère 10.7](https://accessibilite.numerique.gouv.fr/methode/criteres-et-tests/#10.7)
- Pages concernées : Toutes
- Personnes impactées : Personnes naviguant au clavier (handicap moteur), personnes malvoyantes
- Constat : La feuille de styles supprime l'indication de focus (outline: none) sur les liens et boutons.
- Recommandation : Rétablir un indicateur de focus visible et suffisamment contrasté.

#### Critère 11.1 : Chaque champ de formulaire a-t-il une étiquette ?

- Fiche officielle : [critère 11.1](https://accessibilite.numerique.gouv.fr/methode/criteres-et-tests/#11.1)
- Pages concernées : Toutes
- Personnes impactées : Personnes aveugles, utilisateurs de commande vocale, personnes avec troubles cognitifs
- Constat : Le champ de recherche n'a pas d'étiquette : seul un texte indicatif (placeholder) est présent.
- Recommandation : Associer une étiquette au champ (label visible ou, à défaut, aria-label).

#### Critère 13.8 : Dans chaque page web, chaque contenu en mouvement ou clignotant est-il contrôlable par l’utilisateur ?

- Fiche officielle : [critère 13.8](https://accessibilite.numerique.gouv.fr/methode/criteres-et-tests/#13.8)
- Pages concernées : P01
- Personnes impactées : Personnes avec troubles de l'attention, aveugles (lecteur d'écran perturbé), malvoyantes (zoom)
- Constat : Le carrousel défile automatiquement sans possibilité de le mettre en pause.
- Recommandation : Ajouter un bouton « Pause » ou arrêter le défilement automatique.

### Priorité moyenne (9)

#### Critère 1.3 : Pour chaque image porteuse d’information ayant une alternative textuelle, cette alternative est-elle pertinente (hors cas particuliers) ?

- Fiche officielle : [critère 1.3](https://accessibilite.numerique.gouv.fr/methode/criteres-et-tests/#1.3)
- Pages concernées : Toutes
- Personnes impactées : Personnes aveugles (lecteur d'écran)
- Constat : Le logo a pour alternative « logo » au lieu du nom de la société.
- Recommandation : Remplacer par une alternative pertinente : « ACME – Accueil ».

#### Critère 3.3 : Dans chaque page web, les couleurs utilisées dans les composants d’interface ou les éléments graphiques porteurs d’informations sont-elles suffisamment contrastées (hors cas particuliers) ?

- Fiche officielle : [critère 3.3](https://accessibilite.numerique.gouv.fr/methode/criteres-et-tests/#3.3)
- Pages concernées : P02, P06, P07
- Personnes impactées : Personnes malvoyantes, daltoniennes, âgées
- Constat : Les bordures des champs de formulaire (#CCCCCC sur blanc, 1,6:1) sont peu visibles.
- Recommandation : Utiliser une bordure offrant un contraste d'au moins 3:1 avec le fond.

#### Critère 6.1 : Chaque lien est-il explicite (hors cas particuliers) ?

- Fiche officielle : [critère 6.1](https://accessibilite.numerique.gouv.fr/methode/criteres-et-tests/#6.1)
- Pages concernées : P01, P03
- Personnes impactées : Personnes aveugles (liste des liens), personnes avec troubles cognitifs
- Constat : Plusieurs liens « En savoir plus » mènent à des destinations différentes, sans contexte.
- Recommandation : Rendre chaque intitulé explicite, par exemple « En savoir plus sur la livraison gratuite ».

#### Critère 8.6 : Pour chaque page web ayant un titre de page, ce titre est-il pertinent ?

- Fiche officielle : [critère 8.6](https://accessibilite.numerique.gouv.fr/methode/criteres-et-tests/#8.6)
- Pages concernées : P04
- Personnes impactées : Personnes aveugles, personnes avec troubles cognitifs ou de l'attention
- Constat : Toutes les fiches produits ont le même titre de page : « ACME – Produit ».
- Recommandation : Inclure le nom du produit dans le titre : « Agrafeuse Pro 24 – ACME ».

#### Critère 9.1 : Dans chaque page web, l’information est-elle structurée par l’utilisation appropriée de titres ?

- Fiche officielle : [critère 9.1](https://accessibilite.numerique.gouv.fr/methode/criteres-et-tests/#9.1)
- Pages concernées : P04, P05
- Personnes impactées : Personnes aveugles (navigation par titres), personnes avec troubles cognitifs
- Constat : La page Panier n'a pas de titre de niveau 1 ; la fiche produit passe du niveau 1 au niveau 4.
- Recommandation : Ajouter un titre h1 sur chaque page et respecter la hiérarchie des niveaux.

#### Critère 10.11 : Pour chaque page web, les contenus peuvent-ils être présentés sans perte d’information ou de fonctionnalité et sans avoir recours soit à un défilement vertical pour une fenêtre ayant une hauteur de 256 px, soit à un défilement horizontal pour une fenêtre ayant une largeur de 320 px (hors cas particuliers) ?

- Fiche officielle : [critère 10.11](https://accessibilite.numerique.gouv.fr/methode/criteres-et-tests/#10.11)
- Pages concernées : P05
- Personnes impactées : Personnes malvoyantes utilisant le zoom, utilisateurs de téléphone
- Constat : À 320 px de large, le tableau du panier impose un défilement horizontal.
- Recommandation : Réorganiser le panier en liste sur petit écran, sans perte d'information.

#### Critère 11.10 : Dans chaque formulaire, le contrôle de saisie est-il utilisé de manière pertinente (hors cas particuliers) ?

- Fiche officielle : [critère 11.10](https://accessibilite.numerique.gouv.fr/methode/criteres-et-tests/#11.10)
- Pages concernées : P06, P07
- Personnes impactées : Personnes aveugles, daltoniennes, personnes avec troubles cognitifs
- Constat : Les champs obligatoires ne sont signalés que par un astérisque rouge, non expliqué.
- Recommandation : Indiquer en début de formulaire la signification de l'astérisque, et ajouter l'attribut required.

#### Critère 11.11 : Dans chaque formulaire, le contrôle de saisie est-il accompagné, si nécessaire, de suggestions facilitant la correction des erreurs de saisie ?

- Fiche officielle : [critère 11.11](https://accessibilite.numerique.gouv.fr/methode/criteres-et-tests/#11.11)
- Pages concernées : P06
- Personnes impactées : Personnes avec troubles cognitifs, personnes aveugles, tous les utilisateurs
- Constat : Les messages d'erreur ne précisent pas le format attendu (date de naissance, téléphone).
- Recommandation : Donner un exemple de format attendu dans le message d'erreur.

#### Critère 12.7 : Dans chaque page web, un lien d’évitement ou d’accès rapide à la zone de contenu principal est-il présent (hors cas particuliers) ?

- Fiche officielle : [critère 12.7](https://accessibilite.numerique.gouv.fr/methode/criteres-et-tests/#12.7)
- Pages concernées : Toutes
- Personnes impactées : Personnes naviguant au clavier (handicap moteur, aveugles)
- Constat : Aucun lien d'évitement ne permet d'accéder directement au contenu principal.
- Recommandation : Ajouter un lien « Aller au contenu » en début de page, visible au moins à la prise de focus.

### Priorité basse (4)

#### Critère 1.2 : Chaque image de décoration est-elle correctement ignorée par les technologies d’assistance ?

- Fiche officielle : [critère 1.2](https://accessibilite.numerique.gouv.fr/methode/criteres-et-tests/#1.2)
- Pages concernées : P01
- Personnes impactées : Personnes aveugles (lecteur d'écran)
- Constat : Les illustrations décoratives du bandeau d'accueil ont une alternative non vide (alt="bandeau").
- Recommandation : Utiliser alt="" pour les images de décoration.

#### Critère 8.2 : Pour chaque page web, le code source généré est-il valide selon le type de document spécifié ?

- Fiche officielle : [critère 8.2](https://accessibilite.numerique.gouv.fr/methode/criteres-et-tests/#8.2)
- Pages concernées : P03, P04
- Personnes impactées : Personnes utilisant une technologie d'assistance
- Constat : Le code contient des attributs id en double et des listes mal imbriquées.
- Recommandation : Corriger les erreurs de validation signalées par le validateur du W3C.

#### Critère 10.12 : Dans chaque page web, les propriétés d’espacement du texte peuvent-elles être redéfinies par l’utilisateur sans perte de contenu ou de fonctionnalité (hors cas particuliers) ?

- Fiche officielle : [critère 10.12](https://accessibilite.numerique.gouv.fr/methode/criteres-et-tests/#10.12)
- Pages concernées : P01, P04
- Personnes impactées : Personnes dyslexiques, malvoyantes
- Constat : Avec un espacement du texte augmenté, les libellés des boutons sont tronqués (hauteur fixe).
- Recommandation : Supprimer les hauteurs fixes et utiliser des unités relatives.

#### Critère 11.13 : La finalité d’un champ de saisie peut-elle être déduite pour faciliter le remplissage automatique des champs avec les données de l’utilisateur ?

- Fiche officielle : [critère 11.13](https://accessibilite.numerique.gouv.fr/methode/criteres-et-tests/#11.13)
- Pages concernées : P06
- Personnes impactées : Personnes avec handicap moteur ou troubles cognitifs (saisie facilitée)
- Constat : Les champs d'identité et d'adresse n'ont pas d'attribut autocomplete.
- Recommandation : Ajouter les valeurs autocomplete appropriées (given-name, family-name, email, street-address…).

## Suite à donner

1. Corriger les non-conformités de priorité haute, puis moyenne et basse.
2. Mettre à jour la déclaration d'accessibilité avec les résultats de cet audit.
3. Intégrer les points de contrôle correspondants dans la recette des futurs développements.
4. Réaliser un audit de contrôle sur le même échantillon après corrections.
