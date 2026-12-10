---
title: Méthode d'audit
description: Les étapes d'un audit de conformité RGAA, de la définition de l'échantillon à la déclaration d'accessibilité.
permalink: /methode/
---

# Méthode d'audit RGAA

<p class="chapo">Une démarche rigoureuse et transparente, fondée sur la méthodologie officielle du RGAA.</p>

## <span class="icone-titre">{% include "icones/livre.svg" %}</span>Le référentiel

Le [RGAA (Référentiel général d'amélioration de l'accessibilité)]({{ site.liens.rgaa }}) est le référentiel français d'évaluation de l'accessibilité numérique. Sa version 4.1.2, en vigueur, comporte [106 critères]({{ site.liens.criteresRgaa }}) répartis en 13 thématiques (images, cadres, couleurs, multimédia, tableaux, liens, scripts, éléments obligatoires, structuration, présentation, formulaires, navigation, consultation).

La version 5 du RGAA, alignée sur les [WCAG 2.2]({{ site.liens.wcag22 }}) (en anglais), a été annoncée par la DINUM fin 2026. {% todo "mettre à jour ce paragraphe lors de la publication officielle du RGAA 5" %}

## <span class="icone-titre">{% include "icones/liste.svg" %}</span>Les étapes de l'audit

<ol class="etapes">
  <li>
    <h3><span class="icone-titre">{% include "icones/cible.svg" %}</span>Cadrage</h3>
    <p>Définition du périmètre (sites et applications web, versions ordinateur et mobile), de l'environnement de test (navigateurs et technologies d'assistance) et de l'échantillon de pages : pages obligatoires (accueil, contact, mentions légales, accessibilité, plan du site…), parcours clés et pages représentatives des différents gabarits.</p>
  </li>
  <li>
    <h3><span class="icone-titre">{% include "icones/audit.svg" %}</span>Évaluation</h3>
    <p>Test de chaque critère applicable sur chaque page de l'échantillon, en combinant outils automatiques, inspection du code et tests manuels avec lecteurs d'écran, navigation au clavier et consultation sur téléphone.</p>
  </li>
  <li>
    <h3><span class="icone-titre">{% include "icones/document.svg" %}</span>Rapport</h3>
    <p>Calcul du taux de conformité, description de chaque non-conformité, de son impact pour les utilisateurs et de la correction recommandée, avec une priorisation. Voir un exemple de <a href="/exemples/grille-audit/">grille d'audit</a> et de <a href="/exemples/rapport-audit/">rapport d'audit</a>.</p>
  </li>
  <li>
    <h3><span class="icone-titre">{% include "icones/restitution.svg" %}</span>Restitution</h3>
    <p>Présentation des résultats aux équipes, réponses aux questions et définition d'un plan d'action.</p>
  </li>
  <li>
    <h3><span class="icone-titre">{% include "icones/declaration.svg" %}</span>Déclaration d'accessibilité</h3>
    <p>Rédaction de la déclaration à publier sur votre site, selon le <a href="{{ site.liens.declarationRgaa }}">modèle officiel</a>. <a href="/exemples/declaration-accessibilite/">Voir un exemple de déclaration</a>.</p>
  </li>
</ol>

## <span class="icone-titre">{% include "icones/navigateur.svg" %}</span>Environnement de test

Les tests couvrent l'ordinateur et le téléphone, toujours dans un navigateur web : par exemple NVDA avec Firefox et JAWS avec Chrome sur Windows, VoiceOver avec Safari sur macOS et sur iPhone, TalkBack avec Chrome sur Android. L'environnement exact est fixé avec vous lors du cadrage. {% todo "confirmer les combinaisons navigateurs / technologies d'assistance et outils utilisés" %}
