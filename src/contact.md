---
title: Contact
description: Contacter le consultant pour un audit RGAA ou un accompagnement en accessibilité numérique.
permalink: /contact/
---

# Contact

<p class="chapo">Un projet d'audit, une question sur vos obligations ou un besoin d'accompagnement ? Écrivez-moi, je vous réponds sous {% todo "délai de réponse" %}.</p>

## <span class="icone-titre">{% include "icones/courriel.svg" %}</span>Formulaire de contact

<form class="formulaire" action="{{ site.formulaireContact.action }}" method="post" data-formulaire-contact>
  <input type="hidden" name="_redirect" value="{{ urlSite }}/contact/merci/">
  <input type="hidden" name="_subject" value="Nouveau message depuis le site">
  <div class="recapitulatif-erreurs" data-recapitulatif-erreurs hidden>
    <h2 tabindex="-1">Le formulaire contient des erreurs</h2>
    <ul></ul>
  </div>
  <p class="formulaire__aide">Les champs marqués d'un astérisque (<span aria-hidden="true">*</span>) sont obligatoires. Tous les autres champs sont facultatifs.</p>
  <div class="champ">
    <label for="nom" data-libelle="Nom">Nom <span class="obligatoire" aria-hidden="true">*</span></label>
    <p id="nom-aide" class="champ__aide">Format attendu : prénom et nom. Exemple : Marie Dupont.</p>
    <input type="text" id="nom" name="nom" autocomplete="name" required maxlength="200" aria-describedby="nom-aide nom-erreur" data-format="prénom et nom" data-exemple="Marie Dupont">
    <p id="nom-erreur" class="champ__erreur" hidden></p>
  </div>
  <div class="champ">
    <label for="courriel" data-libelle="Adresse électronique">Adresse électronique <span class="obligatoire" aria-hidden="true">*</span></label>
    <p id="courriel-aide" class="champ__aide">Format attendu : nom@domaine.fr. Exemple : marie.dupont@example.org.</p>
    <input type="email" id="courriel" name="email" autocomplete="email" required maxlength="200" aria-describedby="courriel-aide courriel-erreur" data-format="nom@domaine.fr" data-exemple="marie.dupont@example.org">
    <p id="courriel-erreur" class="champ__erreur" hidden></p>
  </div>
  <div class="champ">
    <label for="organisation">Organisation</label>
    <input type="text" id="organisation" name="organisation" autocomplete="organization" maxlength="200">
  </div>
  <div class="champ">
    <label for="objet">Objet de la demande</label>
    <select id="objet" name="objet">
      <option value="Audit RGAA">Audit RGAA</option>
      <option value="Accompagnement">Accompagnement</option>
      <option value="Autre demande">Autre demande</option>
    </select>
  </div>
  <div class="champ">
    <label for="message" data-libelle="Message">Message <span class="obligatoire" aria-hidden="true">*</span></label>
    <p id="message-aide" class="champ__aide">Format attendu : texte libre, 5 000 caractères au maximum. Exemple : Bonjour, je souhaite un devis pour l'audit RGAA de notre site.</p>
    <textarea id="message" name="message" rows="8" required maxlength="5000" aria-describedby="message-aide message-erreur" data-format="texte libre, 5 000 caractères au maximum" data-exemple="Bonjour, je souhaite un devis pour l'audit RGAA de notre site"></textarea>
    <p id="message-erreur" class="champ__erreur" hidden></p>
  </div>
  <div class="champ-piege" aria-hidden="true">
    <label for="gotcha">Ne pas remplir ce champ</label>
    <input type="text" id="gotcha" name="_gotcha" tabindex="-1" autocomplete="off">
  </div>
  <p><button type="submit" class="bouton">Envoyer le message</button></p>
</form>

Les informations saisies servent uniquement à répondre à votre demande. Voir les [mentions légales](/mentions-legales/#donnees-personnelles).

## <span class="icone-titre">{% include "icones/personne.svg" %}</span>Autres moyens de contact

<dl class="coordonnees">
  <dt>{% include "icones/courriel.svg" %}Courriel</dt>
  <dd>{% include "courriel.njk" %}</dd>
  <dt>{% include "icones/telephone.svg" %}Téléphone</dt>
  <dd>{% todo "numéro de téléphone, ou supprimer cette ligne" %}</dd>
  <dt>{% include "icones/localisation.svg" %}Zone d'intervention</dt>
  <dd>{% todo "ville ou région, intervention à distance possible ou non" %}</dd>
  <dt>{% include "icones/linkedin.svg" %}LinkedIn</dt>
  <dd><a href="{{ site.liens.linkedin }}">Profil LinkedIn de {{ site.nom }}</a></dd>
  <dt>{% include "icones/cv.svg" %}CV</dt>
  <dd><a href="{{ site.liens.cv }}" type="application/pdf">CV de {{ site.nom }} (PDF, consultable sur GitHub)</a></dd>
</dl>

## <span class="icone-titre">{% include "icones/euro.svg" %}</span>Pour une demande de devis

Pour préparer notre échange, vous pouvez préciser dans votre message :

- l'adresse du site ou de l'application web concernée ;
- le nombre approximatif de pages ou de gabarits ;
- votre contexte (obligation légale, refonte, demande d'un client…) ;
- l'échéance souhaitée.
