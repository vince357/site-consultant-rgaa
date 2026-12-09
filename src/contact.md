---
title: Contact
description: Contacter le consultant pour un audit RGAA, un accompagnement ou une formation en accessibilité numérique.
permalink: /contact/
---

# Contact

<p class="chapo">Un projet d'audit, une question sur vos obligations ou un besoin de formation ? Écrivez-moi, je vous réponds sous {% todo "délai de réponse" %}.</p>

## Formulaire de contact

<form class="formulaire" action="{{ site.formulaireContact.action }}" method="post" data-formulaire-contact>
  <input type="hidden" name="_redirect" value="{{ site.url }}/contact/merci/">
  <input type="hidden" name="_subject" value="Nouveau message depuis le site">
  <div class="recapitulatif-erreurs" data-recapitulatif-erreurs hidden>
    <h2 tabindex="-1">Le formulaire contient des erreurs</h2>
    <ul></ul>
  </div>
  <p class="formulaire__aide">Les champs marqués d'un astérisque (<span aria-hidden="true">*</span>) sont obligatoires. Tous les autres champs sont facultatifs.</p>
  <div class="champ">
    <label for="nom" data-libelle="Nom">Nom <span class="obligatoire" aria-hidden="true">*</span></label>
    <input type="text" id="nom" name="nom" autocomplete="name" required maxlength="200" aria-describedby="nom-erreur">
    <p id="nom-erreur" class="champ__erreur" hidden></p>
  </div>
  <div class="champ">
    <label for="courriel" data-libelle="Adresse électronique">Adresse électronique <span class="obligatoire" aria-hidden="true">*</span></label>
    <p id="courriel-aide" class="champ__aide">Format attendu : nom@domaine.fr</p>
    <input type="email" id="courriel" name="email" autocomplete="email" required maxlength="200" aria-describedby="courriel-aide courriel-erreur">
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
      <option value="Formation ou sensibilisation">Formation ou sensibilisation</option>
      <option value="Autre demande">Autre demande</option>
    </select>
  </div>
  <div class="champ">
    <label for="message" data-libelle="Message">Message <span class="obligatoire" aria-hidden="true">*</span></label>
    <textarea id="message" name="message" rows="8" required maxlength="5000" aria-describedby="message-erreur"></textarea>
    <p id="message-erreur" class="champ__erreur" hidden></p>
  </div>
  <div class="champ-piege" aria-hidden="true">
    <label for="gotcha">Ne pas remplir ce champ</label>
    <input type="text" id="gotcha" name="_gotcha" tabindex="-1" autocomplete="off">
  </div>
  <p><button type="submit" class="bouton">Envoyer le message</button></p>
</form>

Les informations saisies servent uniquement à répondre à votre demande. Voir les [mentions légales](/mentions-legales/#donnees-personnelles).

## Autres moyens de contact

<dl class="coordonnees">
  <dt>Courriel</dt>
  <dd>{% todo "adresse électronique, sous forme de lien mailto" %}</dd>
  <dt>Téléphone</dt>
  <dd>{% todo "numéro de téléphone, ou supprimer cette ligne" %}</dd>
  <dt>Zone d'intervention</dt>
  <dd>{% todo "ville ou région, intervention à distance possible ou non" %}</dd>
  <dt>Réseaux</dt>
  <dd>{% todo "lien vers un profil professionnel, ou supprimer cette ligne" %}</dd>
</dl>

## Pour une demande de devis

Pour préparer notre échange, vous pouvez préciser dans votre message :

- l'adresse du site ou le nom de l'application concernée ;
- le nombre approximatif de pages ou de gabarits ;
- votre contexte (obligation légale, refonte, demande d'un client…) ;
- l'échéance souhaitée.
